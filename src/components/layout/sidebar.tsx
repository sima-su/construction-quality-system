"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    Building2,
    LayoutDashboard,
    AlertTriangle,
    StopCircle,
    ClipboardCheck,
    FileCheck2,
    Wallet,
    MessageSquare,
    FlaskConical,
    FileText,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface SidebarProps {
    user: {
        id: string;
        name: string;
        phone: string;
        role: string;
    };
}

const menuItems = [
    {
        title: "仪表盘",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "风险源管理",
        href: "/dashboard/risk-source",
        icon: AlertTriangle,
    },
    {
        title: "一二级停止点",
        href: "/dashboard/stop-point",
        icon: StopCircle,
    },
    {
        title: "质量问题",
        href: "/dashboard/quality-issue",
        icon: ClipboardCheck,
    },
    {
        title: "预验收",
        href: "/dashboard/pre-acceptance",
        icon: FileCheck2,
    },
    {
        title: "成本管理",
        href: "/dashboard/cost",
        icon: Wallet,
    },
    {
        title: "满意度调查",
        href: "/dashboard/satisfaction",
        icon: MessageSquare,
    },
    {
        title: "混凝土检测",
        href: "/dashboard/concrete-test",
        icon: FlaskConical,
    },
    {
        title: "文档管理",
        href: "/dashboard/documents",
        icon: FileText,
    },
];

export function Sidebar({ user }: SidebarProps) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    const roleMap: Record<string, string> = {
        ADMIN: "管理员",
        MANAGER: "项目经理",
        ENGINEER: "工程师",
        WORKER: "施工人员",
    };

    return (
        <>
            {/* 移动端遮罩 */}
            <div className="lg:hidden fixed inset-0 z-40 bg-black/50 hidden" />

            {/* 侧边栏 */}
            <aside
                className={cn(
                    "fixed left-0 top-0 z-50 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 shadow-lg",
                    collapsed ? "w-16" : "w-64",
                    "hidden lg:block"
                )}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
                    <Link href="/dashboard" className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow">
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        {!collapsed && (
                            <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent whitespace-nowrap">
                                质量管理
                            </span>
                        )}
                    </Link>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7"
                        onClick={() => setCollapsed(!collapsed)}
                    >
                        {collapsed ? (
                            <ChevronRight className="w-4 h-4" />
                        ) : (
                            <ChevronLeft className="w-4 h-4" />
                        )}
                    </Button>
                </div>

                {/* 菜单 */}
                <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
                    {menuItems.map((item) => {
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard" && pathname.startsWith(item.href));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5 flex-shrink-0")} />
                                {!collapsed && <span>{item.title}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* 用户信息 */}
                <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-200 dark:border-slate-800">
                    <div
                        className={cn(
                            "flex items-center gap-3 p-2 rounded-lg bg-slate-100 dark:bg-slate-800",
                            collapsed && "justify-center"
                        )}
                    >
                        <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-xs">
                                {user.name.slice(0, 2)}
                            </AvatarFallback>
                        </Avatar>
                        {!collapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{roleMap[user.role] || user.role}</p>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
}
