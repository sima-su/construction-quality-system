"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, Plus, TrendingUp, TrendingDown, Loader2, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface CostRecord {
    id: string;
    type: string;
    category: string;
    description: string;
    amount: number;
    occurredAt: string;
    project: { id: string; name: string };
}

interface CostStats {
    type: string;
    _sum: { amount: number | null };
    _count: number;
}

const typeConfig: Record<string, { label: string; color: string }> = {
    LOSS: { label: "质量损失", color: "text-red-600" },
    PREVENTION: { label: "预防成本", color: "text-blue-600" },
    APPRAISAL: { label: "鉴定成本", color: "text-purple-600" },
    INTERNAL_FAILURE: { label: "内部故障", color: "text-orange-600" },
    EXTERNAL_FAILURE: { label: "外部故障", color: "text-red-600" },
};

export default function CostPage() {
    const [items, setItems] = useState<CostRecord[]>([]);
    const [stats, setStats] = useState<CostStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeType, setActiveType] = useState("all");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = activeType !== "all" ? `?type=${activeType}` : "";
            const res = await fetch(`/api/cost${params}&pageSize=20`);
            const data = await res.json();
            if (res.ok) {
                setItems(data.data || []);
                setStats(data.stats || []);
            }
        } catch (error) {
            console.error("Failed to fetch:", error);
        } finally {
            setLoading(false);
        }
    }, [activeType]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const totalAmount = stats.reduce((sum, s) => sum + (s._sum.amount || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-emerald-500" />
                        成本管理
                    </h2>
                    <p className="text-muted-foreground mt-1">质量成本损失统计与分析</p>
                </div>
                <Link href="/dashboard/cost/new">
                    <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                        <Plus className="w-4 h-4 mr-2" />
                        新增成本记录
                    </Button>
                </Link>
            </div>

            {/* 统计卡片 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm opacity-80">总成本</p>
                                <p className="text-2xl font-bold">¥{totalAmount.toLocaleString()}</p>
                            </div>
                            <DollarSign className="w-10 h-10 opacity-50" />
                        </div>
                    </CardContent>
                </Card>

                {stats.slice(0, 3).map((stat) => (
                    <Card key={stat.type}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">{typeConfig[stat.type]?.label || stat.type}</p>
                                    <p className="text-xl font-bold">¥{(stat._sum.amount || 0).toLocaleString()}</p>
                                    <p className="text-xs text-muted-foreground">{stat._count} 条记录</p>
                                </div>
                                {stat.type === "LOSS" ? (
                                    <TrendingDown className="w-8 h-8 text-red-500" />
                                ) : (
                                    <TrendingUp className="w-8 h-8 text-green-500" />
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* 成本记录列表 */}
            <Tabs value={activeType} onValueChange={setActiveType}>
                <TabsList>
                    <TabsTrigger value="all">全部</TabsTrigger>
                    <TabsTrigger value="LOSS">质量损失</TabsTrigger>
                    <TabsTrigger value="PREVENTION">预防成本</TabsTrigger>
                    <TabsTrigger value="APPRAISAL">鉴定成本</TabsTrigger>
                </TabsList>

                <TabsContent value={activeType} className="mt-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">成本记录</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                                </div>
                            ) : items.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">暂无成本记录</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>类型</TableHead>
                                            <TableHead>分类</TableHead>
                                            <TableHead>描述</TableHead>
                                            <TableHead>项目</TableHead>
                                            <TableHead className="text-right">金额</TableHead>
                                            <TableHead>发生日期</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    <span className={typeConfig[item.type]?.color}>{typeConfig[item.type]?.label || item.type}</span>
                                                </TableCell>
                                                <TableCell>{item.category}</TableCell>
                                                <TableCell className="max-w-[200px] truncate">{item.description}</TableCell>
                                                <TableCell>{item.project?.name}</TableCell>
                                                <TableCell className="text-right font-medium">¥{item.amount.toLocaleString()}</TableCell>
                                                <TableCell>{format(new Date(item.occurredAt), "yyyy-MM-dd", { locale: zhCN })}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
