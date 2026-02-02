"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AlertTriangle,
    Plus,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface RiskSource {
    id: string;
    title: string;
    type: string;
    status: string;
    severity: string;
    content: string;
    createdAt: string;
    project: { id: string; name: string; code: string };
    createdBy: { id: string; name: string };
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDING: { label: "待处理", variant: "destructive" },
    PROCESSING: { label: "处理中", variant: "default" },
    RESOLVED: { label: "已解决", variant: "secondary" },
    CLOSED: { label: "已关闭", variant: "outline" },
};

const typeConfig: Record<string, string> = {
    MONTHLY_LIST: "月度风险源清单",
    SELF_CHECK: "自查自纠报告",
    DIVISION_REEVALUATION: "事业部风险源再评价",
    DIVISION_DIAGNOSIS: "事业部质量诊断报告",
};

const severityConfig: Record<string, { label: string; color: string }> = {
    LOW: { label: "低", color: "text-green-600 bg-green-50" },
    MEDIUM: { label: "中", color: "text-yellow-600 bg-yellow-50" },
    HIGH: { label: "高", color: "text-orange-600 bg-orange-50" },
    CRITICAL: { label: "严重", color: "text-red-600 bg-red-50" },
};

export default function RiskSourcePage() {
    const [items, setItems] = useState<RiskSource[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                pageSize: "10",
            });
            if (typeFilter && typeFilter !== "all") params.append("type", typeFilter);

            const res = await fetch(`/api/risk-source?${params}`);
            const data = await res.json();

            if (res.ok) {
                setItems(data.data || []);
                setTotalPages(data.totalPages || 1);
                setTotal(data.total || 0);
            }
        } catch (error) {
            console.error("Failed to fetch:", error);
        } finally {
            setLoading(false);
        }
    }, [page, typeFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const filteredItems = items.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <AlertTriangle className="w-6 h-6 text-orange-500" />
                        风险源管理
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        共 <span className="font-medium text-orange-600">{total}</span> 条记录
                    </p>
                </div>
                <Link href="/dashboard/risk-source/new">
                    <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                        <Plus className="w-4 h-4 mr-2" />
                        新增风险源
                    </Button>
                </Link>
            </div>

            {/* 筛选栏 */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="搜索风险源标题..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="类型筛选" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">全部类型</SelectItem>
                                {Object.entries(typeConfig).map(([key, label]) => (
                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 数据表格 */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">风险源列表</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            暂无风险源记录
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>风险源标题</TableHead>
                                        <TableHead>类型</TableHead>
                                        <TableHead>严重程度</TableHead>
                                        <TableHead>状态</TableHead>
                                        <TableHead>创建人</TableHead>
                                        <TableHead>创建时间</TableHead>
                                        <TableHead className="text-right">操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredItems.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <p className="font-medium">{item.title}</p>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">{typeConfig[item.type] || item.type}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${severityConfig[item.severity]?.color}`}>
                                                    {severityConfig[item.severity]?.label || item.severity}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusConfig[item.status]?.variant || "default"}>
                                                    {statusConfig[item.status]?.label || item.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{item.createdBy?.name || "-"}</TableCell>
                                            <TableCell>
                                                {format(new Date(item.createdAt), "MM-dd HH:mm", { locale: zhCN })}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Link href={`/dashboard/risk-source/${item.id}`}>
                                                    <Button variant="ghost" size="sm">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* 分页 */}
                            <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                <p className="text-sm text-muted-foreground">
                                    第 {page} 页，共 {totalPages} 页
                                </p>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
