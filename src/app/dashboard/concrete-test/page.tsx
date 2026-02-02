"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FlaskConical, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ConcreteTest {
    id: string;
    location: string;
    testDate: string;
    reboundValue: number;
    strength: number | null;
    designStrength: string;
    result: string;
}

// 模拟数据
const mockData: ConcreteTest[] = [
    { id: "1", location: "3#楼 5层 柱子", testDate: "2026-01-28", reboundValue: 42.5, strength: 38.2, designStrength: "C35", result: "合格" },
    { id: "2", location: "3#楼 6层 梁", testDate: "2026-01-27", reboundValue: 38.0, strength: 33.5, designStrength: "C30", result: "合格" },
    { id: "3", location: "5#楼 地下室 底板", testDate: "2026-01-25", reboundValue: 35.0, strength: 28.5, designStrength: "C30", result: "待复查" },
];

export default function ConcreteTestPage() {
    const [tests] = useState<ConcreteTest[]>(mockData);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        location: "",
        testDate: new Date().toISOString().split("T")[0],
        reboundValue: "",
        designStrength: "C30",
        result: "",
    });

    const handleSubmit = async () => {
        setLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("混凝土检测记录已保存");
        setLoading(false);
        setShowForm(false);
        setFormData({ location: "", testDate: new Date().toISOString().split("T")[0], reboundValue: "", designStrength: "C30", result: "" });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <FlaskConical className="w-6 h-6 text-cyan-500" />
                        混凝土检测
                    </h2>
                    <p className="text-muted-foreground mt-1">混凝土回弹记录管理</p>
                </div>
                <Button onClick={() => setShowForm(!showForm)} className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600">
                    <Plus className="w-4 h-4 mr-2" />
                    新增检测记录
                </Button>
            </div>

            {showForm && (
                <Card>
                    <CardHeader>
                        <CardTitle>新增回弹检测记录</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>检测位置 *</Label>
                                <Input placeholder="如：3#楼 5层 柱子" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>检测日期</Label>
                                <Input type="date" value={formData.testDate} onChange={(e) => setFormData({ ...formData, testDate: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>设计强度等级</Label>
                                <Input placeholder="如：C30" value={formData.designStrength} onChange={(e) => setFormData({ ...formData, designStrength: e.target.value })} />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>回弹值 *</Label>
                                <Input type="number" step="0.1" placeholder="输入回弹值" value={formData.reboundValue} onChange={(e) => setFormData({ ...formData, reboundValue: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>检测结论</Label>
                                <Textarea placeholder="输入检测结论" value={formData.result} onChange={(e) => setFormData({ ...formData, result: e.target.value })} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setShowForm(false)}>取消</Button>
                            <Button onClick={handleSubmit} disabled={loading}>
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                保存记录
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">检测记录列表</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>检测位置</TableHead>
                                <TableHead>检测日期</TableHead>
                                <TableHead>设计强度</TableHead>
                                <TableHead>回弹值</TableHead>
                                <TableHead>推定强度</TableHead>
                                <TableHead>结论</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tests.map((test) => (
                                <TableRow key={test.id}>
                                    <TableCell className="font-medium">{test.location}</TableCell>
                                    <TableCell>{test.testDate}</TableCell>
                                    <TableCell>{test.designStrength}</TableCell>
                                    <TableCell>{test.reboundValue}</TableCell>
                                    <TableCell>{test.strength ? `${test.strength} MPa` : "-"}</TableCell>
                                    <TableCell>
                                        <span className={test.result === "合格" ? "text-green-600" : "text-orange-600"}>{test.result}</span>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
