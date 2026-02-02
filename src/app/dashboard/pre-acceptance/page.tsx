"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileCheck2, Plus, Eye, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface PreAcceptance {
    id: string;
    name: string;
    type: string;
    status: string;
    plannedDate: string;
    actualDate: string | null;
    project: { id: string; name: string };
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDING: { label: "待验收", variant: "secondary" },
    IN_PROGRESS: { label: "验收中", variant: "default" },
    PASSED: { label: "通过", variant: "outline" },
    CONDITIONAL: { label: "有条件通过", variant: "default" },
    FAILED: { label: "未通过", variant: "destructive" },
};

const typeConfig: Record<string, string> = {
    DIVISION: "分部验收",
    UNIT: "单位验收",
    COMPLETION: "竣工验收",
};

export default function PreAcceptancePage() {
    const [items, setItems] = useState<PreAcceptance[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeType, setActiveType] = useState("DIVISION");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/pre-acceptance?type=${activeType}&pageSize=20`);
            const data = await res.json();
            if (res.ok) setItems(data.data || []);
        } catch (error) {
            console.error("Failed to fetch:", error);
        } finally {
            setLoading(false);
        }
    }, [activeType]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <FileCheck2 className="w-6 h-6 text-green-500" />
                        预验收管理
                    </h2>
                    <p className="text-muted-foreground mt-1">分部、单位、竣工验收预验收台账</p>
                </div>
                <Link href="/dashboard/pre-acceptance/new">
                    <Button className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                        <Plus className="w-4 h-4 mr-2" />
                        新增预验收
                    </Button>
                </Link>
            </div>

            <Tabs value={activeType} onValueChange={setActiveType}>
                <TabsList className="grid w-full max-w-lg grid-cols-3">
                    <TabsTrigger value="DIVISION">分部验收</TabsTrigger>
                    <TabsTrigger value="UNIT">单位验收</TabsTrigger>
                    <TabsTrigger value="COMPLETION">竣工验收</TabsTrigger>
                </TabsList>

                <TabsContent value={activeType} className="mt-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg">{typeConfig[activeType]}台账</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-green-500" />
                                </div>
                            ) : items.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">暂无预验收记录</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>验收名称</TableHead>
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
                                                    <Link href={`/dashboard/pre-acceptance/${item.id}`}>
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
