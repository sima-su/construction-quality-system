import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 获取库存台账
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

        const inventory = await prisma.materialInventory.findMany({
            where,
            include: {
                material: true,
                supplier: true,
            },
            orderBy: [
                { material: { name: "asc" } },
                { balance: "desc" },
            ],
        });

        return NextResponse.json({ data: inventory });
    } catch (error) {
        console.error("Get inventory error:", error);
        return NextResponse.json({ error: "获取库存台账失败" }, { status: 500 });
    }
}
