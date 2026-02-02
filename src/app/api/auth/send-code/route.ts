import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateVerificationCode } from "@/lib/crypto";
import SMSClient from "@/lib/sms";

export async function POST(request: Request) {
    try {
        const { phone } = await request.json();

        if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
            return NextResponse.json(
                { error: "请输入有效的手机号" },
                { status: 400 }
            );
        }

        // 生成6位验证码
        const code = generateVerificationCode(6);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5分钟后过期

        // 保存验证码
        await prisma.verificationCode.create({
            data: {
                phone,
                code,
                expiresAt,
            },
        });

        // 发送短信
        if (process.env.NODE_ENV === "development" && (!process.env.SMS_ACCESS_KEY_ID)) {
            console.log(`[DEV] 验证码: ${code}`);
            return NextResponse.json({
                success: true,
                message: "验证码已发送 (Mock)",
                devCode: code,
            });
        }

        // 调用真实短信服务
        await SMSClient.sendVerificationCode(phone, code);

        return NextResponse.json({
            success: true,
            message: "验证码已发送",
        });
    } catch (error) {
        console.error("Send verification code error:", error);
        return NextResponse.json(
            { error: "发送验证码失败，请重试" },
            { status: 500 }
        );
    }
}
