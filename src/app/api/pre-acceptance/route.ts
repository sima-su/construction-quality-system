import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取预验收列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) return NextResponse.json({ error: "未授权" }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "10");
        const type = searchParams.get("type");
        const status = searchParams.get("status");

        const where: Record<string, unknown> = {};
        if (type) where.type = type;
        if (status) where.status = status;

        const [items, total] = await Promise.all([
            prisma.preAcceptance.findMany({
                where,
                include: {
                    project: { select: { id: true, name: true, code: true } },
                    createdBy: { select: { id: true, name: true } },
                },
                orderBy: { plannedDate: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.preAcceptance.count({ where }),
        ]);

        return NextResponse.json({ data: items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
    } catch (error) {
        console.error("Get pre-acceptance error:", error);
        return NextResponse.json({ error: "获取预验收列表失败" }, { status: 500 });
    }
}

// 创建预验收
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) return NextResponse.json({ error: "未授权" }, { status: 401 });

        const body = await request.json();
        const { projectId, type, name, description, plannedDate } = body;

        if (!projectId || !type || !name || !plannedDate) {
            return NextResponse.json({ error: "项目、类型、名称和计划日期为必填项" }, { status: 400 });
        }

        const item = await prisma.preAcceptance.create({
            data: { projectId, type, name, description, plannedDate: new Date(plannedDate), createdById: session.user.id },
            include: { project: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } } },
        });

        await logAudit({ userId: session.user.id, action: "CREATE", entity: "PreAcceptance", entityId: item.id, changes: { name, type } });
        return NextResponse.json({ data: item }, { status: 201 });
    } catch (error) {
        console.error("Create pre-acceptance error:", error);
        return NextResponse.json({ error: "创建预验收失败" }, { status: 500 });
    }
}
