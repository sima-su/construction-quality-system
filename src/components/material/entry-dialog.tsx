"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, Package, Truck, Camera } from "lucide-react";

interface EntryDialogProps {
    onSuccess: () => void;
    projectId?: string;
}

export function MaterialEntryDialog({ onSuccess, projectId }: EntryDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [materials, setMaterials] = useState<any[]>([]);
    const [suppliers, setSuppliers] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        materialId: "",
        supplierId: "",
        quantity: "",
        billNumber: "",
        entryDate: new Date().toISOString().split('T')[0],
    });

    const fetchBaseData = async () => {
        try {
            const [matRes, supRes] = await Promise.all([
                fetch("/api/material"),
                fetch("/api/material/supplier")
            ]);
            const matData = await matRes.json();
            const supData = await supRes.json();
            setMaterials(matData.data || []);
            setSuppliers(supData.data || []);
        } catch (error) {
            toast.error("加载物料或供应商信息失败");
        }
    };

    useEffect(() => {
        if (open) fetchBaseData();
    }, [open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.materialId || !formData.supplierId || !formData.quantity) {
            toast.error("请填写必填项");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/material/entry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    projectId: projectId || "demo-project-id", // 实际应从上下文获取
                }),
            });

            if (res.ok) {
                toast.success("材料进场记录提交成功");
                setOpen(false);
                onSuccess();
                setFormData({
                    materialId: "",
                    supplierId: "",
                    quantity: "",
                    billNumber: "",
                    entryDate: new Date().toISOString().split('T')[0],
                });
            } else {
                const data = await res.json();
                toast.error(data.error || "提交失败");
            }
        } catch (error) {
            toast.error("网络请求失败");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 gap-2">
                    <Truck className="w-4 h-4" />
                    进场验收
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-500" />
                        材料进场验收
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>选择物料 *</Label>
                            <Select
                                value={formData.materialId}
                                onValueChange={(v) => setFormData({ ...formData, materialId: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="选择物料" />
                                </SelectTrigger>
                                <SelectContent>
                                    {materials.map((m: any) => (
                                        <SelectItem key={m.id} value={m.id}>{m.name} ({m.spec || "无规格"})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>选择供应商 *</Label>
                            <Select
                                value={formData.supplierId}
                                onValueChange={(v) => setFormData({ ...formData, supplierId: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="选择供应商" />
                                </SelectTrigger>
                                <SelectContent>
                                    {suppliers.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="quantity">验收数量 *</Label>
                            <Input
                                id="quantity"
                                type="number"
                                placeholder="进场总数"
                                value={formData.quantity}
                                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="billNumber">送货单号</Label>
                            <Input
                                id="billNumber"
                                placeholder="单号或车牌"
                                value={formData.billNumber}
                                onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="entryDate">进场日期</Label>
                        <Input
                            id="entryDate"
                            type="date"
                            value={formData.entryDate}
                            onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>现场照片</Label>
                        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer bg-slate-50">
                            <Camera className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                            <p className="text-xs text-slate-500">点击上传卸货或点验照片 (支持多个)</p>
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    提交中...
                                </>
                            ) : (
                                "确认入库"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
