import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取供应商列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const suppliers = await prisma.supplier.findMany({
            orderBy: { name: "asc" },
        });

        return NextResponse.json({ data: suppliers });
    } catch (error) {
        console.error("Get suppliers error:", error);
        return NextResponse.json({ error: "获取供应商列表失败" }, { status: 500 });
    }
}

// 创建供应商
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const body = await request.json();
        const { name, contact, phone, address } = body;

        if (!name) {
            return NextResponse.json({ error: "供应商名称为必填项" }, { status: 400 });
        }

        const supplier = await prisma.supplier.create({
            data: { name, contact, phone, address },
        });

        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "Supplier",
            entityId: supplier.id,
            changes: { name },
        });

        return NextResponse.json({ data: supplier }, { status: 201 });
    } catch (error) {
        console.error("Create supplier error:", error);
        return NextResponse.json({ error: "创建供应商失败" }, { status: 500 });
    }
}
