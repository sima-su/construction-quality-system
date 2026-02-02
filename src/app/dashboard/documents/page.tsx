"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Eye, Download, Search, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { DocumentUploadDialog } from "@/components/documents/upload-dialog";

const typeConfig: Record<string, { label: string; color: string }> = {
    DRAWING: { label: "图纸", color: "bg-blue-100 text-blue-700" },
    CHANGE_NOTICE: { label: "变更通知", color: "bg-orange-100 text-orange-700" },
    TECH_DISCLOSURE: { label: "技术交底", color: "bg-green-100 text-green-700" },
    QUALITY_TALK: { label: "一把手讲质量", color: "bg-purple-100 text-purple-700" },
    OTHER: { label: "其他", color: "bg-gray-100 text-gray-700" },
};

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeType, setActiveType] = useState("all");

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/documents");
            const data = await res.json();
            if (res.ok) {
                setDocuments(data.data || []);
            } else {
                toast.error(data.error || "获取文档失败");
            }
        } catch (error) {
            toast.error("网络错误");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const filteredDocs = documents.filter((doc) => {
        const matchSearch = doc.title.toLowerCase().includes(search.toLowerCase());
        const matchType = activeType === "all" || doc.type === activeType;
        return matchSearch && matchType;
    });

    const formatFileSize = (bytes: number) => {
        if (!bytes) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <FileText className="w-6 h-6 text-indigo-500" />
                        文档管理
                    </h2>
                    <p className="text-muted-foreground mt-1">图纸、变更通知、技术交底文档管理</p>
                </div>
                <DocumentUploadDialog onSuccess={fetchDocuments} />
            </div>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex-1 min-w-[200px] relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input placeholder="搜索文档..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs value={activeType} onValueChange={setActiveType}>
                <TabsList>
                    <TabsTrigger value="all">全部</TabsTrigger>
                    <TabsTrigger value="DRAWING">图纸</TabsTrigger>
                    <TabsTrigger value="CHANGE_NOTICE">变更通知</TabsTrigger>
                    <TabsTrigger value="TECH_DISCLOSURE">技术交底</TabsTrigger>
                    <TabsTrigger value="QUALITY_TALK">一把手讲质量</TabsTrigger>
                </TabsList>

                <TabsContent value={activeType} className="mt-4">
                    <Card>
                        <CardHeader className="pb-3 text-sm font-medium text-muted-foreground flex flex-row items-center justify-between">
                            <span>文档列表</span>
                            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        </CardHeader>
                        <CardContent>
                            {!loading && filteredDocs.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">暂无文档</div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>文档名称</TableHead>
                                            <TableHead>类型</TableHead>
                                            <TableHead>文件名</TableHead>
                                            <TableHead>大小</TableHead>
                                            <TableHead>版本</TableHead>
                                            <TableHead>上传人</TableHead>
                                            <TableHead>上传日期</TableHead>
                                            <TableHead className="text-right">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredDocs.map((doc) => (
                                            <TableRow key={doc.id} className={loading ? "opacity-30" : ""}>
                                                <TableCell className="font-medium">{doc.title}</TableCell>
                                                <TableCell>
                                                    <Badge className={typeConfig[doc.type]?.color}>{typeConfig[doc.type]?.label}</Badge>
                                                </TableCell>
                                                <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate">{doc.fileName}</TableCell>
                                                <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                                                <TableCell>V{doc.version}</TableCell>
                                                <TableCell>{doc.createdBy?.name || "未知"}</TableCell>
                                                <TableCell>{format(new Date(doc.createdAt), "yyyy-MM-dd")}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                                                <Eye className="w-4 h-4" />
                                                            </a>
                                                        </Button>
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <a href={doc.fileUrl} download={doc.fileName}>
                                                                <Download className="w-4 h-4" />
                                                            </a>
                                                        </Button>
                                                    </div>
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
