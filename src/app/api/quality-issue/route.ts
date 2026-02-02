import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取质量问题列表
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
        const severity = searchParams.get("severity");
        const projectId = searchParams.get("projectId");

        const where: Record<string, unknown> = {};
        if (status) where.status = status;
        if (type) where.type = type;
        if (severity) where.severity = severity;
        if (projectId) where.projectId = projectId;

        const [issues, total] = await Promise.all([
            prisma.qualityIssue.findMany({
                where,
                include: {
                    project: { select: { id: true, name: true, code: true } },
                    assignee: { select: { id: true, name: true, phone: true } },
                    createdBy: { select: { id: true, name: true, phone: true } },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.qualityIssue.count({ where }),
        ]);

        return NextResponse.json({
            data: issues,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        });
    } catch (error) {
        console.error("Get quality issues error:", error);
        return NextResponse.json({ error: "获取质量问题列表失败" }, { status: 500 });
    }
}

// 创建质量问题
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
            description,
            location,
            images,
            severity,
            dueDate,
            assigneeId,
        } = body;

        // 验证必填字段
        if (!projectId || !type || !title || !description) {
            return NextResponse.json(
                { error: "项目、类型、标题和描述为必填项" },
                { status: 400 }
            );
        }

        const issue = await prisma.qualityIssue.create({
            data: {
                projectId,
                type,
                title,
                description,
                location,
                images: images || [],
                severity: severity || "MEDIUM",
                dueDate: dueDate ? new Date(dueDate) : null,
                assigneeId,
                status: assigneeId ? "ASSIGNED" : "OPEN",
                createdById: session.user.id,
            },
            include: {
                project: { select: { id: true, name: true } },
                assignee: { select: { id: true, name: true } },
                createdBy: { select: { id: true, name: true } },
            },
        });

        // 记录操作日志
        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "QualityIssue",
            entityId: issue.id,
            changes: { title, type, severity },
        });

        return NextResponse.json({ data: issue }, { status: 201 });
    } catch (error) {
        console.error("Create quality issue error:", error);
        return NextResponse.json({ error: "创建质量问题失败" }, { status: 500 });
    }
}
