"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Building2, Phone, KeyRound, Loader2 } from "lucide-react";

export default function LoginPage() {
    const [phone, setPhone] = useState("");
    const [code, setCode] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isLogging, setIsLogging] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const router = useRouter();

    // 发送验证码
    const handleSendCode = async () => {
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            toast.error("请输入有效的手机号");
            return;
        }

        setIsSending(true);
        try {
            const res = await fetch("/api/auth/send-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("验证码已发送");
                // 开发模式显示验证码
                if (data.devCode) {
                    toast.info(`开发模式验证码: ${data.devCode}`, { duration: 10000 });
                }
                // 倒计时60秒
                setCountdown(60);
                const timer = setInterval(() => {
                    setCountdown((prev) => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                toast.error(data.error || "发送失败");
            }
        } catch {
            toast.error("网络错误，请重试");
        } finally {
            setIsSending(false);
        }
    };

    // 登录
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!/^1[3-9]\d{9}$/.test(phone)) {
            toast.error("请输入有效的手机号");
            return;
        }

        if (!code || code.length !== 6) {
            toast.error("请输入6位验证码");
            return;
        }

        setIsLogging(true);
        try {
            const result = await signIn("credentials", {
                phone,
                code,
                redirect: false,
            });

            if (result?.error) {
                toast.error("验证码错误或已过期");
            } else {
                toast.success("登录成功");
                router.push("/dashboard");
            }
        } catch {
            toast.error("登录失败，请重试");
        } finally {
            setIsLogging(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
            {/* 背景装饰 */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl" />
            </div>

            <Card className="w-full max-w-md shadow-2xl border-0 bg-white/95 backdrop-blur-sm dark:bg-slate-900/95">
                <CardHeader className="text-center space-y-4 pb-6">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                        <Building2 className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                            建筑工程质量管理系统
                        </CardTitle>
                        <CardDescription className="mt-2 text-muted-foreground">
                            使用手机号登录您的账户
                        </CardDescription>
                    </div>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* 手机号 */}
                        <div className="space-y-2">
                            <Label htmlFor="phone" className="text-sm font-medium">手机号</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="请输入手机号"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="pl-10 h-11"
                                    maxLength={11}
                                />
                            </div>
                        </div>

                        {/* 验证码 */}
                        <div className="space-y-2">
                            <Label htmlFor="code" className="text-sm font-medium">验证码</Label>
                            <div className="flex gap-3">
                                <div className="relative flex-1">
                                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="code"
                                        type="text"
                                        placeholder="请输入验证码"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                                        className="pl-10 h-11"
                                        maxLength={6}
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleSendCode}
                                    disabled={isSending || countdown > 0}
                                    className="h-11 px-4 min-w-[100px]"
                                >
                                    {isSending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : countdown > 0 ? (
                                        `${countdown}秒`
                                    ) : (
                                        "获取验证码"
                                    )}
                                </Button>
                            </div>
                        </div>

                        {/* 提交按钮 */}
                        <Button
                            type="submit"
                            disabled={isLogging}
                            className="w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium shadow-lg"
                        >
                            {isLogging ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    登录中...
                                </>
                            ) : (
                                "登 录"
                            )}
                        </Button>

                        {/* 开发模式提示 */}
                        <div className="text-center text-xs text-muted-foreground pt-2">
                            <p>开发模式下可使用验证码：<span className="font-mono text-blue-500">123456</span></p>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
