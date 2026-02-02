import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

interface RouteContext {
    params: Promise<{ id: string }>;
}

// 获取单个质量问题
export async function GET(request: NextRequest, context: RouteContext) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const { id } = await context.params;

        const issue = await prisma.qualityIssue.findUnique({
            where: { id },
            include: {
                project: { select: { id: true, name: true, code: true } },
                assignee: { select: { id: true, name: true, phone: true } },
                createdBy: { select: { id: true, name: true, phone: true } },
            },
        });

        if (!issue) {
            return NextResponse.json({ error: "质量问题不存在" }, { status: 404 });
        }

        return NextResponse.json({ data: issue });
    } catch (error) {
        console.error("Get quality issue error:", error);
        return NextResponse.json({ error: "获取质量问题失败" }, { status: 500 });
    }
}

// 更新质量问题
export async function PATCH(request: NextRequest, context: RouteContext) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const { id } = await context.params;
        const body = await request.json();

        const existingIssue = await prisma.qualityIssue.findUnique({
            where: { id },
        });

        if (!existingIssue) {
            return NextResponse.json({ error: "质量问题不存在" }, { status: 404 });
        }

        // 处理状态变更逻辑
        const updateData: Record<string, unknown> = { ...body };

        // 如果状态变更为已解决，记录解决时间
        if (body.status === "RESOLVED" && existingIssue.status !== "RESOLVED") {
            updateData.resolvedAt = new Date();
        }

        // 如果分配了负责人，状态变为已分配
        if (body.assigneeId && !existingIssue.assigneeId) {
            updateData.status = "ASSIGNED";
        }

        const issue = await prisma.qualityIssue.update({
            where: { id },
            data: updateData,
            include: {
                project: { select: { id: true, name: true } },
                assignee: { select: { id: true, name: true } },
                createdBy: { select: { id: true, name: true } },
            },
        });

        // 记录操作日志
        await logAudit({
            userId: session.user.id,
            action: "UPDATE",
            entity: "QualityIssue",
            entityId: issue.id,
            changes: body,
        });

        return NextResponse.json({ data: issue });
    } catch (error) {
        console.error("Update quality issue error:", error);
        return NextResponse.json({ error: "更新质量问题失败" }, { status: 500 });
    }
}

// 删除质量问题
export async function DELETE(request: NextRequest, context: RouteContext) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        // 检查权限（只有管理员和项目经理可以删除）
        if (!["ADMIN", "MANAGER"].includes(session.user.role)) {
            return NextResponse.json({ error: "无权限删除" }, { status: 403 });
        }

        const { id } = await context.params;

        await prisma.qualityIssue.delete({
            where: { id },
        });

        // 记录操作日志
        await logAudit({
            userId: session.user.id,
            action: "DELETE",
            entity: "QualityIssue",
            entityId: id,
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete quality issue error:", error);
        return NextResponse.json({ error: "删除质量问题失败" }, { status: 500 });
    }
}
