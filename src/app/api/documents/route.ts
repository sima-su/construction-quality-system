import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { uploadToR2 } from "@/lib/r2";
import { logAudit } from "@/lib/audit-log";

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;
        const title = formData.get("title") as string;
        const type = formData.get("type") as any;
        const projectId = formData.get("projectId") as string;

        if (!file || !title || !type || !projectId) {
            return NextResponse.json({ error: "必填信息缺失" }, { status: 400 });
        }

        // 1. 将文件转换为 Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // 2. 生成 R2 存储路径 (Key)
        const timestamp = Date.now();
        const safeFileName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
        const key = `projects/${projectId}/documents/${timestamp}_${safeFileName}`;

        // 3. 上传到 R2
        const fileUrl = await uploadToR2(buffer, key, file.type);

        // 4. 保存记录到数据库
        const document = await prisma.document.create({
            data: {
                projectId,
                title,
                type,
                fileUrl,
                fileName: file.name,
                fileSize: file.size,
                createdById: session.user.id,
            },
        });

        // 5. 记录审计日志
        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "Document",
            entityId: document.id,
            changes: { title, fileName: file.name },
        });

        return NextResponse.json({ data: document }, { status: 201 });
    } catch (error: any) {
        console.error("Document upload error:", error);
        return NextResponse.json({ error: error.message || "上传失败" }, { status: 500 });
    }
}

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

        const documents = await prisma.document.findMany({
            where,
            include: {
                createdBy: { select: { name: true } },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ data: documents });
    } catch (error) {
        console.error("Get documents error:", error);
        return NextResponse.json({ error: "获取文档列表失败" }, { status: 500 });
    }
}
