import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import prisma from "./prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Credentials({
            name: "phone",
            credentials: {
                phone: { label: "手机号", type: "tel" },
                code: { label: "验证码", type: "text" },
            },
            async authorize(credentials) {
                if (!credentials?.phone || !credentials?.code) {
                    return null;
                }

                const phone = credentials.phone as string;
                const code = credentials.code as string;

                // 开发模式：使用固定验证码 123456
                if (process.env.NODE_ENV === "development" && code === "123456") {
                    let user = await prisma.user.findUnique({
                        where: { phone },
                    });

                    if (!user) {
                        user = await prisma.user.create({
                            data: {
                                phone,
                                name: `用户${phone.slice(-4)}`,
                                role: "WORKER",
                            },
                        });
                    }

                    return {
                        id: user.id,
                        name: user.name,
                        phone: user.phone,
                        role: user.role,
                    };
                }

                // 生产模式：验证真实验证码
                const verification = await prisma.verificationCode.findFirst({
                    where: {
                        phone,
                        code,
                        used: false,
                        expiresAt: { gt: new Date() },
                    },
                    orderBy: { createdAt: "desc" },
                });

                if (!verification) {
                    return null;
                }

                // 标记验证码已使用
                await prisma.verificationCode.update({
                    where: { id: verification.id },
                    data: { used: true },
                });

                // 查找或创建用户
                let user = await prisma.user.findUnique({
                    where: { phone },
                });

                if (!user) {
                    user = await prisma.user.create({
                        data: {
                            phone,
                            name: `用户${phone.slice(-4)}`,
                            role: "WORKER",
                        },
                    });
                }

                return {
                    id: user.id,
                    name: user.name,
                    phone: user.phone,
                    role: user.role,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.phone = user.phone;
                token.role = user.role;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.phone = token.phone as string;
                session.user.role = token.role as string;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
    },
});

// 类型扩展
declare module "next-auth" {
    interface User {
        phone?: string;
        role?: string;
    }

    interface Session {
        user: {
            id: string;
            name: string;
            phone: string;
            role: string;
        };
    }
}
