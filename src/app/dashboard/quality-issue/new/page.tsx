"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Upload, MapPin } from "lucide-react";
import Link from "next/link";

export default function NewQualityIssuePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        type: "",
        severity: "MEDIUM",
        description: "",
        location: "",
        projectId: "", // 实际应从项目列表选择
        images: [] as string[],
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title || !formData.type || !formData.description) {
            toast.error("请填写必填项：标题、类型、问题描述");
            return;
        }

        // 开发阶段：如果没有项目ID，使用模拟ID
        const submitData = {
            ...formData,
            projectId: formData.projectId || "demo-project-id",
        };

        setLoading(true);
        try {
            const res = await fetch("/api/quality-issue", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submitData),
            });

            if (res.ok) {
                toast.success("质量问题已创建");
                router.push("/dashboard/quality-issue");
            } else {
                const data = await res.json();
                toast.error(data.error || "创建失败");
            }
        } catch {
            toast.error("网络错误，请重试");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            {/* 页面标题 */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/quality-issue">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold">新建质量问题</h2>
                    <p className="text-muted-foreground">记录现场发现的质量问题</p>
                </div>
            </div>

            {/* 表单 */}
            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle>问题信息</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {/* 问题标题 */}
                        <div className="space-y-2">
                            <Label htmlFor="title">问题标题 *</Label>
                            <Input
                                id="title"
                                placeholder="简要描述问题，如：3#楼外墙渗水"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        {/* 类型和严重程度 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>问题类型 *</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) => setFormData({ ...formData, type: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="选择问题类型" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="INSPECTION">项目质量巡检</SelectItem>
                                        <SelectItem value="LEAKAGE_CRACK">渗漏裂排查</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>严重程度</Label>
                                <Select
                                    value={formData.severity}
                                    onValueChange={(v) => setFormData({ ...formData, severity: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="LOW">低 - 轻微问题</SelectItem>
                                        <SelectItem value="MEDIUM">中 - 一般问题</SelectItem>
                                        <SelectItem value="HIGH">高 - 严重问题</SelectItem>
                                        <SelectItem value="CRITICAL">严重 - 重大隐患</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* 问题位置 */}
                        <div className="space-y-2">
                            <Label htmlFor="location">问题位置</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    id="location"
                                    placeholder="如：3#楼 5层 501室 北侧外墙"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        {/* 问题描述 */}
                        <div className="space-y-2">
                            <Label htmlFor="description">问题描述 *</Label>
                            <Textarea
                                id="description"
                                placeholder="详细描述问题情况、发现时间、影响范围等"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                            />
                        </div>

                        {/* 图片上传 */}
                        <div className="space-y-2">
                            <Label>问题照片</Label>
                            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
                                <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                                <p className="text-sm text-muted-foreground">
                                    点击或拖拽上传照片
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    支持 JPG、PNG 格式，单张不超过 5MB
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* 提交按钮 */}
                <div className="flex justify-end gap-3 mt-6">
                    <Link href="/dashboard/quality-issue">
                        <Button type="button" variant="outline">
                            取消
                        </Button>
                    </Link>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                提交中...
                            </>
                        ) : (
                            "提交问题"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
