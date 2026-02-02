import prisma from "./prisma";
import { encryptObject } from "./crypto";

export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "VIEW";

interface AuditLogParams {
    userId: string;
    action: AuditAction;
    entity: string;
    entityId: string;
    changes?: object;
    ip?: string;
    userAgent?: string;
}

/**
 * 记录操作日志
 */
export async function logAudit({
    userId,
    action,
    entity,
    entityId,
    changes,
    ip,
    userAgent,
}: AuditLogParams): Promise<void> {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                entity,
                entityId,
                changes: changes ? encryptObject(changes) : null,
                ip,
                userAgent,
            },
        });
    } catch (error) {
        console.error("Failed to create audit log:", error);
    }
}

/**
 * 获取操作日志
 */
export async function getAuditLogs(options: {
    userId?: string;
    entity?: string;
    entityId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    pageSize?: number;
}) {
    const {
        userId,
        entity,
        entityId,
        startDate,
        endDate,
        page = 1,
        pageSize = 20,
    } = options;

    const where: Record<string, unknown> = {};

    if (userId) where.userId = userId;
    if (entity) where.entity = entity;
    if (entityId) where.entityId = entityId;
    if (startDate || endDate) {
        where.createdAt = {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
        };
    }

    const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
            where,
            include: {
                user: {
                    select: { id: true, name: true, phone: true },
                },
            },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * pageSize,
            take: pageSize,
        }),
        prisma.auditLog.count({ where }),
    ]);

    return {
        logs,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}
