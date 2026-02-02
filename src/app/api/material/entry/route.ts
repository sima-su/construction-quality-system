import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 创建进场验收记录并更新库存
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, materialId, supplierId, quantity, billNumber, attachments, entryDate } = body;

        if (!projectId || !materialId || !supplierId || !quantity) {
            return NextResponse.json({ error: "项目、物料、供应商和数量为必填项" }, { status: 400 });
        }

        // 使用事务处理进场验收和库存更新
        const result = await prisma.$transaction(async (tx) => {
            // 1. 创建进场记录
            const entry = await tx.materialEntry.create({
                data: {
                    projectId,
                    materialId,
                    supplierId,
                    quantity: parseFloat(quantity),
                    billNumber,
                    attachments: attachments || [],
                    entryDate: entryDate ? new Date(entryDate) : new Date(),
                    createdById: session.user.id,
                },
            });

            // 2. 更新或创建库存台账
            await tx.materialInventory.upsert({
                where: {
                    projectId_materialId_supplierId: {
                        projectId,
                        materialId,
                        supplierId,
                    },
                },
                update: {
                    balance: { increment: parseFloat(quantity) },
                },
                create: {
                    projectId,
                    materialId,
                    supplierId,
                    balance: parseFloat(quantity),
                },
            });

            return entry;
        });

        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "MaterialEntry",
            entityId: result.id,
            changes: { quantity, billNumber },
        });

        return NextResponse.json({ data: result }, { status: 201 });
    } catch (error) {
        console.error("Create material entry error:", error);
        return NextResponse.json({ error: "进场验收记录创建失败" }, { status: 500 });
    }
}

// 获取进场记录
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

        const entries = await prisma.materialEntry.findMany({
            where,
            include: {
                material: true,
                supplier: true,
                createdBy: { select: { name: true } },
            },
            orderBy: { entryDate: "desc" },
        });

        return NextResponse.json({ data: entries });
    } catch (error) {
        console.error("Get material entries error:", error);
        return NextResponse.json({ error: "获取进场记录失败" }, { status: 500 });
    }
}
