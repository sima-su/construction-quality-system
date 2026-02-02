"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Package,
    Truck,
    ClipboardCheck,
    LineChart,
    Plus,
    Loader2,
    FileText,
    History,
    Calendar,
    MapPin
} from "lucide-react";
import { toast } from "sonner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { MaterialEntryDialog } from "@/components/material/entry-dialog";
import { MaterialCreateDialog } from "@/components/material/material-dialog";
import { MaterialUsageDialog } from "@/components/material/usage-dialog";
import { SupplierCreateDialog } from "@/components/material/supplier-dialog";

export default function MaterialManagementPage() {
    const [activeTab, setActiveTab] = useState("inventory");
    const [loading, setLoading] = useState(true);
    const [inventory, setInventory] = useState<any[]>([]);
    const [entries, setEntries] = useState<any[]>([]);
    const [usages, setUsages] = useState<any[]>([]);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === "inventory") {
                const res = await fetch("/api/material/inventory");
                const data = await res.json();
                if (res.ok) setInventory(data.data || []);
            } else if (activeTab === "entry-records") {
                const res = await fetch("/api/material/entry");
                const data = await res.json();
                if (res.ok) setEntries(data.data || []);
            } else if (activeTab === "usage-stats") {
                const res = await fetch("/api/material/usage");
                const data = await res.json();
                if (res.ok) setUsages(data.data || []);
            }
        } catch (error) {
            toast.error("网络请求失败");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Package className="w-6 h-6 text-blue-500" />
                        材料管理
                    </h2>
                    <p className="text-muted-foreground mt-1">进场验收、入库台账及用量统计</p>
                </div>
                <div className="flex gap-3">
                    <SupplierCreateDialog onSuccess={fetchData} />
                    <MaterialCreateDialog onSuccess={fetchData} />
                    <div className="w-px h-8 bg-slate-200 mx-1" />
                    <MaterialUsageDialog onSuccess={fetchData} />
                    <MaterialEntryDialog onSuccess={fetchData} />
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="inventory" className="gap-2">
                        <Truck className="w-4 h-4" />
                        物资台账
                    </TabsTrigger>
                    <TabsTrigger value="entry-records" className="gap-2">
                        <History className="w-4 h-4" />
                        验收清单
                    </TabsTrigger>
                    <TabsTrigger value="usage-stats" className="gap-2">
                        <LineChart className="w-4 h-4" />
                        用量明细
                    </TabsTrigger>
                </TabsList>

                {/* 库存台账 */}
                <TabsContent value="inventory" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">实时库存台账</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                </div>
                            ) : inventory.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground">
                                    暂无库存记录，请先进行材料进场验收
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>物料名称</TableHead>
                                            <TableHead>规格型号</TableHead>
                                            <TableHead>供应商</TableHead>
                                            <TableHead className="text-right">当前库存</TableHead>
                                            <TableHead>单位</TableHead>
                                            <TableHead>更新时间</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {inventory.map((item: any) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">{item.material.name}</TableCell>
                                                <TableCell>{item.material.spec || "-"}</TableCell>
                                                <TableCell>{item.supplier.name}</TableCell>
                                                <TableCell className="text-right font-bold text-blue-600">
                                                    {item.balance.toLocaleString()}
                                                </TableCell>
                                                <TableCell>{item.material.unit}</TableCell>
                                                <TableCell className="text-slate-500 text-sm">
                                                    {format(new Date(item.updatedAt), "yyyy-MM-dd", { locale: zhCN })}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* 进场验收清单 */}
                <TabsContent value="entry-records">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">材料进场验收记录</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                </div>
                            ) : entries.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground">
                                    暂无进场验收记录
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>单据号/送货单</TableHead>
                                            <TableHead>物资名称</TableHead>
                                            <TableHead>供应商</TableHead>
                                            <TableHead className="text-right">验收数量</TableHead>
                                            <TableHead>验收人</TableHead>
                                            <TableHead>进场日期</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {entries.map((entry: any) => (
                                            <TableRow key={entry.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="w-4 h-4 text-slate-400" />
                                                        <span className="font-mono text-xs">{entry.billNumber || "未提供单号"}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-medium">{entry.material.name}</TableCell>
                                                <TableCell>{entry.supplier.name}</TableCell>
                                                <TableCell className="text-right font-medium text-green-600">
                                                    +{entry.quantity} {entry.material.unit}
                                                </TableCell>
                                                <TableCell>{entry.createdBy?.name}</TableCell>
                                                <TableCell className="text-slate-500 text-sm">
                                                    {format(new Date(entry.entryDate), "yyyy-MM-dd", { locale: zhCN })}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* 用量明细 */}
                <TabsContent value="usage-stats">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">物料领用消耗记录</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                </div>
                            ) : usages.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground">
                                    暂无领用消耗记录
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>领用日期</TableHead>
                                            <TableHead>物资名称</TableHead>
                                            <TableHead className="text-right">领用数量</TableHead>
                                            <TableHead>使用部位</TableHead>
                                            <TableHead>领用人</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {usages.map((usage: any) => (
                                            <TableRow key={usage.id}>
                                                <TableCell className="text-slate-500 text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4" />
                                                        {format(new Date(usage.usageDate), "yyyy-MM-dd", { locale: zhCN })}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-medium">{usage.material.name}</TableCell>
                                                <TableCell className="text-right font-medium text-red-600">
                                                    -{usage.quantity} {usage.material.unit}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2 text-slate-600">
                                                        <MapPin className="w-4 h-4" />
                                                        {usage.location || "未标明"}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{usage.createdBy?.name}</TableCell>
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
