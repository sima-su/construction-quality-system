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
    ClipboardCheck,
    Plus,
    Search,
    Filter,
    Eye,
    ChevronLeft,
    ChevronRight,
    Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface QualityIssue {
    id: string;
    title: string;
    type: string;
    status: string;
    severity: string;
    location: string | null;
    createdAt: string;
    project: { id: string; name: string; code: string };
    assignee: { id: string; name: string } | null;
    createdBy: { id: string; name: string };
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    OPEN: { label: "待处理", variant: "destructive" },
    ASSIGNED: { label: "已分配", variant: "default" },
    RECTIFYING: { label: "整改中", variant: "secondary" },
    REVIEWING: { label: "待复核", variant: "outline" },
    RESOLVED: { label: "已解决", variant: "outline" },
    CLOSED: { label: "已关闭", variant: "outline" },
};

const typeConfig: Record<string, string> = {
    INSPECTION: "质量巡检",
    LEAKAGE_CRACK: "渗漏裂排查",
};

const severityConfig: Record<string, { label: string; color: string }> = {
    LOW: { label: "低", color: "text-green-600 bg-green-50" },
    MEDIUM: { label: "中", color: "text-yellow-600 bg-yellow-50" },
    HIGH: { label: "高", color: "text-orange-600 bg-orange-50" },
    CRITICAL: { label: "严重", color: "text-red-600 bg-red-50" },
};

export default function QualityIssuePage() {
    const [issues, setIssues] = useState<QualityIssue[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    const fetchIssues = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                pageSize: "10",
            });
            if (statusFilter && statusFilter !== "all") params.append("status", statusFilter);
            if (typeFilter && typeFilter !== "all") params.append("type", typeFilter);

            const res = await fetch(`/api/quality-issue?${params}`);
            const data = await res.json();

            if (res.ok) {
                setIssues(data.data || []);
                setTotalPages(data.totalPages || 1);
                setTotal(data.total || 0);
            }
        } catch (error) {
            console.error("Failed to fetch issues:", error);
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter, typeFilter]);

    useEffect(() => {
        fetchIssues();
    }, [fetchIssues]);

    const filteredIssues = issues.filter((issue) =>
        issue.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <ClipboardCheck className="w-6 h-6 text-blue-500" />
                        质量问题管理
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        共 <span className="font-medium text-blue-600">{total}</span> 条记录
                    </p>
                </div>
                <Link href="/dashboard/quality-issue/new">
                    <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                        <Plus className="w-4 h-4 mr-2" />
                        新建问题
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
                                    placeholder="搜索问题标题..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-[130px]">
                                    <SelectValue placeholder="状态筛选" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">全部状态</SelectItem>
                                    {Object.entries(statusConfig).map(([key, { label }]) => (
                                        <SelectItem key={key} value={key}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-[130px]">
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
                    </div>
                </CardContent>
            </Card>

            {/* 数据表格 */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">问题列表</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                    ) : filteredIssues.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            暂无质量问题记录
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto -mx-4 md:mx-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>问题标题</TableHead>
                                            <TableHead className="hidden md:table-cell">类型</TableHead>
                                            <TableHead>严重程度</TableHead>
                                            <TableHead>状态</TableHead>
                                            <TableHead className="hidden lg:table-cell">负责人</TableHead>
                                            <TableHead className="hidden sm:table-cell">创建时间</TableHead>
                                            <TableHead className="text-right">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredIssues.map((issue) => (
                                            <TableRow key={issue.id}>
                                                <TableCell className="max-w-[150px] md:max-w-none">
                                                    <div className="truncate md:whitespace-normal">
                                                        <p className="font-medium truncate">{issue.title}</p>
                                                        {issue.location && (
                                                            <p className="text-xs text-muted-foreground truncate">{issue.location}</p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell">{typeConfig[issue.type] || issue.type}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${severityConfig[issue.severity]?.color}`}>
                                                        {severityConfig[issue.severity]?.label || issue.severity}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={statusConfig[issue.status]?.variant || "default"} className="whitespace-nowrap">
                                                        {statusConfig[issue.status]?.label || issue.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="hidden lg:table-cell">{issue.assignee?.name || "-"}</TableCell>
                                                <TableCell className="hidden sm:table-cell">
                                                    {format(new Date(issue.createdAt), "MM-dd", { locale: zhCN })}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Link href={`/dashboard/quality-issue/${issue.id}`}>
                                                        <Button variant="ghost" size="sm">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* 分页 */}
                            <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                <p className="text-sm text-muted-foreground">
                                    第 {page} 页，共 {totalPages} 页
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page <= 1}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page >= totalPages}
                                        onClick={() => setPage(page + 1)}
                                    >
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
