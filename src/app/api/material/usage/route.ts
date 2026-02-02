import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 创建物料领用记录并更新库存
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, materialId, supplierId, quantity, usageDate, location } = body;

        if (!projectId || !materialId || !supplierId || !quantity) {
            return NextResponse.json({ error: "项目、物料、供应商和数量为必填项" }, { status: 400 });
        }

        // 使用事务处理领用和库存更新
        const result = await prisma.$transaction(async (tx) => {
            // 1. 检查库存是否足够
            const inventory = await tx.materialInventory.findUnique({
                where: {
                    projectId_materialId_supplierId: {
                        projectId,
                        materialId,
                        supplierId,
                    },
                },
            });

            if (!inventory || inventory.balance < parseFloat(quantity)) {
                throw new Error("库存不足，无法领用");
            }

            // 2. 创建领用记录
            const usage = await tx.materialUsage.create({
                data: {
                    projectId,
                    materialId,
                    quantity: parseFloat(quantity),
                    usageDate: usageDate ? new Date(usageDate) : new Date(),
                    location,
                    createdById: session.user.id,
                },
            });

            // 3. 更新库存台账
            await tx.materialInventory.update({
                where: {
                    projectId_materialId_supplierId: {
                        projectId,
                        materialId,
                        supplierId,
                    },
                },
                data: {
                    balance: { decrement: parseFloat(quantity) },
                },
            });

            return usage;
        });

        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "MaterialUsage",
            entityId: result.id,
            changes: { quantity, location },
        });

        return NextResponse.json({ data: result }, { status: 201 });
    } catch (error: any) {
        console.error("Create material usage error:", error);
        return NextResponse.json({ error: error.message || "物料领用记录创建失败" }, { status: 500 });
    }
}

// 获取领用记录
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get("projectId");

        const where: any = {};
        if (projectId) where.projectId = projectId;

        const usages = await prisma.materialUsage.findMany({
            where,
            include: {
                material: true,
                createdBy: { select: { name: true } },
            },
            orderBy: { usageDate: "desc" },
        });

        return NextResponse.json({ data: usages });
    } catch (error) {
        console.error("Get material usages error:", error);
        return NextResponse.json({ error: "获取领用记录失败" }, { status: 500 });
    }
}
