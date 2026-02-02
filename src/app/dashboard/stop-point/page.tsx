"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StopCircle, Plus, Eye, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface StopPoint {
    id: string;
    name: string;
    level: number;
    type: string;
    status: string;
    plannedDate: string;
    actualDate: string | null;
    project: { id: string; name: string };
    createdBy: { id: string; name: string };
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PLANNED: { label: "已计划", variant: "secondary" },
    IN_PROGRESS: { label: "进行中", variant: "default" },
    PASSED: { label: "验收通过", variant: "outline" },
    FAILED: { label: "验收不通过", variant: "destructive" },
};

export default function StopPointPage() {
    const [items, setItems] = useState<StopPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("1");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/stop-point?level=${activeTab}&pageSize=20`);
            const data = await res.json();
            if (res.ok) setItems(data.data || []);
        } catch (error) {
            console.error("Failed to fetch:", error);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <StopCircle className="w-6 h-6 text-purple-500" />
                        一二级停止点
                    </h2>
                    <p className="text-muted-foreground mt-1">检查验收计划与记录管理</p>
                </div>
                <Link href="/dashboard/stop-point/new">
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                        <Plus className="w-4 h-4 mr-2" />
                        新增停止点
                    </Button>
                </Link>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="1">一级停止点</TabsTrigger>
                    <TabsTrigger value="2">二级停止点</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">{activeTab === "1" ? "一级" : "二级"}停止点列表</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                                </div>
                            ) : items.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">暂无停止点记录</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>名称</TableHead>
                                            <TableHead>项目</TableHead>
                                            <TableHead>计划日期</TableHead>
                                            <TableHead>实际日期</TableHead>
                                            <TableHead>状态</TableHead>
                                            <TableHead className="text-right">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">{item.name}</TableCell>
                                                <TableCell>{item.project?.name}</TableCell>
                                                <TableCell>{format(new Date(item.plannedDate), "yyyy-MM-dd", { locale: zhCN })}</TableCell>
                                                <TableCell>{item.actualDate ? format(new Date(item.actualDate), "yyyy-MM-dd", { locale: zhCN }) : "-"}</TableCell>
                                                <TableCell>
                                                    <Badge variant={statusConfig[item.status]?.variant || "default"}>
                                                        {statusConfig[item.status]?.label || item.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Link href={`/dashboard/stop-point/${item.id}`}>
                                                        <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                                                    </Link>
                                                </TableCell>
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
