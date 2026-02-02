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
import { Loader2, MinusCircle, Package, MapPin, AlertTriangle } from "lucide-react";

interface UsageDialogProps {
    onSuccess: () => void;
    projectId?: string;
}

export function MaterialUsageDialog({ onSuccess, projectId }: UsageDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [inventory, setInventory] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        inventoryId: "", // 指向具体的 [项目+物料+供应商] 库存项
        quantity: "",
        location: "",
        usageDate: new Date().toISOString().split('T')[0],
    });

    const fetchInventory = async () => {
        try {
            const res = await fetch("/api/material/inventory");
            const data = await res.json();
            // 过滤掉余额为 0 的库存
            setInventory((data.data || []).filter((item: any) => item.balance > 0));
        } catch (error) {
            toast.error("加载库存数据失败");
        }
    };

    useEffect(() => {
        if (open) fetchInventory();
    }, [open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.inventoryId || !formData.quantity) {
            toast.error("物料和领用数量为必填项");
            return;
        }

        // 找到选中的库存项
        const selectedItem = inventory.find((item: any) => item.id === formData.inventoryId);
        if (!selectedItem) return;

        if (parseFloat(formData.quantity) > selectedItem.balance) {
            toast.error("领用数量不能大于当前库存余额");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/material/usage", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: selectedItem.projectId,
                    materialId: selectedItem.materialId,
                    supplierId: selectedItem.supplierId,
                    quantity: formData.quantity,
                    location: formData.location,
                    usageDate: formData.usageDate,
                }),
            });

            if (res.ok) {
                toast.success("物料领用登记成功");
                setOpen(false);
                onSuccess();
                setFormData({
                    inventoryId: "",
                    quantity: "",
                    location: "",
                    usageDate: new Date().toISOString().split('T')[0],
                });
            } else {
                const data = await res.json();
                toast.error(data.error || "领用失败");
            }
        } catch (error) {
            toast.error("网络请求失败");
        } finally {
            setLoading(false);
        }
    };

    const currentSelection = inventory.find((item: any) => item.id === formData.inventoryId);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary" className="gap-2">
                    <MinusCircle className="w-4 h-4 text-red-500" />
                    物料领用
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-red-500" />
                        物料领用登记 (出库)
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>选择库存物料 *</Label>
                        <Select
                            value={formData.inventoryId}
                            onValueChange={(v) => setFormData({ ...formData, inventoryId: v, quantity: "" })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="选择有余额的物料" />
                            </SelectTrigger>
                            <SelectContent>
                                {inventory.map((item: any) => (
                                    <SelectItem key={item.id} value={item.id}>
                                        {item.material.name} ({item.supplier.name}) - 余额: {item.balance} {item.material.unit}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {currentSelection && (
                            <p className="text-[10px] text-amber-600 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                最大可领用数量: {currentSelection.balance} {currentSelection.material.unit}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="use-quantity">领用数量 *</Label>
                            <Input
                                id="use-quantity"
                                type="number"
                                placeholder="数量"
                                max={currentSelection?.balance}
                                value={formData.quantity}
                                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="usage-date">领用日期</Label>
                            <Input
                                id="usage-date"
                                type="date"
                                value={formData.usageDate}
                                onChange={(e) => setFormData({ ...formData, usageDate: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">使用部位/原因</Label>
                        <Input
                            id="location"
                            placeholder="如：3号楼2层梁板, 临时支护"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
                        <Button type="submit" disabled={loading || !formData.inventoryId} className="bg-red-600 hover:bg-red-700">
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            确认出库
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
