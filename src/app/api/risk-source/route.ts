import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取风险源列表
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
        const type = searchParams.get("type");
        const projectId = searchParams.get("projectId");

        const where: Record<string, unknown> = {};
        if (status) where.status = status;
        if (type) where.type = type;
        if (projectId) where.projectId = projectId;

        const [riskSources, total] = await Promise.all([
            prisma.riskSource.findMany({
                where,
                include: {
                    project: { select: { id: true, name: true, code: true } },
                    createdBy: { select: { id: true, name: true, phone: true } },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.riskSource.count({ where }),
        ]);

        return NextResponse.json({
            data: riskSources,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        });
    } catch (error) {
        console.error("Get risk sources error:", error);
        return NextResponse.json({ error: "获取风险源列表失败" }, { status: 500 });
    }
}

// 创建风险源
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const body = await request.json();
        const {
            projectId,
            type,
            title,
            content,
            severity,
            checkDate,
            attachments,
        } = body;

        if (!projectId || !type || !title || !content) {
            return NextResponse.json(
                { error: "项目、类型、标题和内容为必填项" },
                { status: 400 }
            );
        }

        const riskSource = await prisma.riskSource.create({
            data: {
                projectId,
                type,
                title,
                content,
                severity: severity || "MEDIUM",
                checkDate: checkDate ? new Date(checkDate) : null,
                attachments: attachments || [],
                createdById: session.user.id,
            },
            include: {
                project: { select: { id: true, name: true } },
                createdBy: { select: { id: true, name: true } },
            },
        });

        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "RiskSource",
            entityId: riskSource.id,
            changes: { title, type, severity },
        });

        return NextResponse.json({ data: riskSource }, { status: 201 });
    } catch (error) {
        console.error("Create risk source error:", error);
        return NextResponse.json({ error: "创建风险源失败" }, { status: 500 });
    }
}
