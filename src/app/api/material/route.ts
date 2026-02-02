import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { logAudit } from "@/lib/audit-log";

// 获取物料列表
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const materials = await prisma.material.findMany({
            orderBy: { name: "asc" },
        });

        return NextResponse.json({ data: materials });
    } catch (error) {
        console.error("Get materials error:", error);
        return NextResponse.json({ error: "获取物料列表失败" }, { status: 500 });
    }
}

// 创建物料
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: "未授权" }, { status: 401 });
        }

        const body = await request.json();
        const { name, unit, spec, category } = body;

        if (!name || !unit) {
            return NextResponse.json({ error: "物料名称和单位为必填项" }, { status: 400 });
        }

        const material = await prisma.material.create({
            data: { name, unit, spec, category },
        });

        await logAudit({
            userId: session.user.id,
            action: "CREATE",
            entity: "Material",
            entityId: material.id,
            changes: { name, unit },
        });

        return NextResponse.json({ data: material }, { status: 201 });
    } catch (error) {
        console.error("Create material error:", error);
        return NextResponse.json({ error: "创建物料失败" }, { status: 500 });
    }
}
