import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取停止点列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "10");
        const status = searchParams.get("status");
        const level = searchParams.get("level");

        const where: Record<string, unknown> = {};
        if (status) where.status = status;
        if (level) where.level = parseInt(level);

        const [stopPoints, total] = await Promise.all([
            prisma.stopPoint.findMany({
                where,
                include: {
                    project: { select: { id: true, name: true, code: true } },
                    createdBy: { select: { id: true, name: true } },
                },
                orderBy: { plannedDate: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.stopPoint.count({ where }),
        ]);

        return NextResponse.json({ data: stopPoints, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
    } catch (error) {
        console.error("Get stop points error:", error);
        return NextResponse.json({ error: "获取停止点列表失败" }, { status: 500 });
    }
}

// 创建停止点
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) return NextResponse.json({ error: "未授权" }, { status: 401 });

        const body = await request.json();
        const { projectId, type, level, name, description, plannedDate, checkItems } = body;

        if (!projectId || !type || !level || !name || !plannedDate) {
            return NextResponse.json({ error: "项目、类型、级别、名称和计划日期为必填项" }, { status: 400 });
        }

        const stopPoint = await prisma.stopPoint.create({
            data: { projectId, type, level, name, description, plannedDate: new Date(plannedDate), checkItems, createdById: session.user.id },
            include: { project: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } } },
        });

        await logAudit({ userId: session.user.id, action: "CREATE", entity: "StopPoint", entityId: stopPoint.id, changes: { name, level, type } });
        return NextResponse.json({ data: stopPoint }, { status: 201 });
    } catch (error) {
        console.error("Create stop point error:", error);
        return NextResponse.json({ error: "创建停止点失败" }, { status: 500 });
    }
}
