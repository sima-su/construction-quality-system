import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取成本记录列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) return NextResponse.json({ error: "未授权" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "10");
        const type = searchParams.get("type");
        const projectId = searchParams.get("projectId");

        const where: Record<string, unknown> = {};
        if (type) where.type = type;
        if (projectId) where.projectId = projectId;

        const [items, total] = await Promise.all([
            prisma.costRecord.findMany({
                where,
                include: {
                    project: { select: { id: true, name: true, code: true } },
                    createdBy: { select: { id: true, name: true } },
                },
                orderBy: { occurredAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.costRecord.count({ where }),
        ]);

        // 统计汇总
        const stats = await prisma.costRecord.groupBy({
            by: ["type"],
            _sum: { amount: true },
            _count: true,
        });

        return NextResponse.json({ data: items, total, page, pageSize, totalPages: Math.ceil(total / pageSize), stats });
    } catch (error) {
        console.error("Get cost records error:", error);
        return NextResponse.json({ error: "获取成本记录失败" }, { status: 500 });
    }
}

// 创建成本记录
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) return NextResponse.json({ error: "未授权" }, { status: 401 });

        const body = await request.json();
        const { projectId, type, category, description, amount, occurredAt } = body;

        if (!projectId || !type || !category || !description || amount === undefined) {
            return NextResponse.json({ error: "项目、类型、分类、描述和金额为必填项" }, { status: 400 });
        }

        const item = await prisma.costRecord.create({
            data: { projectId, type, category, description, amount: parseFloat(amount), occurredAt: occurredAt ? new Date(occurredAt) : new Date(), createdById: session.user.id },
            include: { project: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } } },
        });

        await logAudit({ userId: session.user.id, action: "CREATE", entity: "CostRecord", entityId: item.id, changes: { type, category, amount } });
        return NextResponse.json({ data: item }, { status: 201 });
    } catch (error) {
        console.error("Create cost record error:", error);
        return NextResponse.json({ error: "创建成本记录失败" }, { status: 500 });
    }
}
