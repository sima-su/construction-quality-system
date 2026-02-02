"use client";

import { useState } from "react";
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
import { Loader2, Upload, FileText } from "lucide-react";

interface UploadDialogProps {
    onSuccess: () => void;
    projectId?: string;
}

export function DocumentUploadDialog({ onSuccess, projectId }: UploadDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState("");
    const [type, setType] = useState("");

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            if (!title) setTitle(e.target.files[0].name.split(".")[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title || !type) {
            toast.error("请完善文档信息并选择文件");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("title", title);
            formData.append("type", type);
            formData.append("projectId", projectId || "demo-project-id");

            const res = await fetch("/api/documents", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                toast.success("文档上传成功");
                setOpen(false);
                onSuccess();
                setFile(null);
                setTitle("");
                setType("");
            } else {
                const data = await res.json();
                toast.error(data.error || "上传失败");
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
                <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 gap-2">
                    <Upload className="w-4 h-4" />
                    上传文档
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-500" />
                        上传新文档
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="doc-title">文档标题 *</Label>
                        <Input
                            id="doc-title"
                            placeholder="请输入文档显示名称"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>文档分类 *</Label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger>
                                <SelectValue placeholder="请选择分类" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="DRAWING">图纸</SelectItem>
                                <SelectItem value="CHANGE_NOTICE">变更通知</SelectItem>
                                <SelectItem value="TECH_DISCLOSURE">技术交底</SelectItem>
                                <SelectItem value="QUALITY_TALK">一把手讲质量</SelectItem>
                                <SelectItem value="OTHER">其他</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="doc-file">选择文件 *</Label>
                        <Input
                            id="doc-file"
                            type="file"
                            onChange={handleFileChange}
                            className="cursor-pointer"
                        />
                        {file && (
                            <p className="text-[10px] text-muted-foreground mt-1">
                                已选择: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                            </p>
                        )}
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
                        <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            开始上传
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
