"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Star, Send, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function SatisfactionPage() {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        respondentName: "",
        respondentType: "",
        overallScore: 8,
        qualityScore: 8,
        serviceScore: 8,
        comments: "",
    });

    const handleSubmit = async () => {
        setLoading(true);
        // 模拟提交
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("满意度调查已提交，感谢您的反馈！");
        setLoading(false);
        setFormData({ respondentName: "", respondentType: "", overallScore: 8, qualityScore: 8, serviceScore: 8, comments: "" });
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-pink-500" />
                    满意度调查
                </h2>
                <p className="text-muted-foreground mt-1">收集业主、监理等各方满意度反馈</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>填写满意度问卷</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>您的姓名</Label>
                            <Input
                                placeholder="请输入姓名"
                                value={formData.respondentName}
                                onChange={(e) => setFormData({ ...formData, respondentName: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>您的身份</Label>
                            <Input
                                placeholder="如：业主代表、监理工程师"
                                value={formData.respondentType}
                                onChange={(e) => setFormData({ ...formData, respondentType: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <RatingField
                            label="整体满意度"
                            value={formData.overallScore}
                            onChange={(v) => setFormData({ ...formData, overallScore: v })}
                        />
                        <RatingField
                            label="工程质量评价"
                            value={formData.qualityScore}
                            onChange={(v) => setFormData({ ...formData, qualityScore: v })}
                        />
                        <RatingField
                            label="服务态度评价"
                            value={formData.serviceScore}
                            onChange={(v) => setFormData({ ...formData, serviceScore: v })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>意见与建议</Label>
                        <Textarea
                            placeholder="请输入您的意见和建议..."
                            rows={4}
                            value={formData.comments}
                            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                        />
                    </div>

                    <Button onClick={handleSubmit} disabled={loading} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600">
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        提交问卷
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

function RatingField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <span className="text-sm font-medium text-muted-foreground">{value}/10</span>
            </div>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                        key={n}
                        type="button"
                        onClick={() => onChange(n)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${n <= value ? "bg-gradient-to-br from-pink-500 to-rose-500 text-white" : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                            }`}
                    >
                        {n <= value ? <Star className="w-4 h-4 fill-current" /> : <Star className="w-4 h-4" />}
                    </button>
                ))}
            </div>
        </div>
    );
}
