"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, LogOut, Settings, User, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
} from "lucide-react";

interface HeaderProps {
    user: {
        id: string;
        name: string;
        phone: string;
        role: string;
    };
}

const menuItems = [
    { title: "仪表盘", href: "/dashboard", icon: LayoutDashboard },
    { title: "风险源管理", href: "/dashboard/risk-source", icon: AlertTriangle },
    { title: "一二级停止点", href: "/dashboard/stop-point", icon: StopCircle },
    { title: "质量问题", href: "/dashboard/quality-issue", icon: ClipboardCheck },
    { title: "预验收", href: "/dashboard/pre-acceptance", icon: FileCheck2 },
    { title: "成本管理", href: "/dashboard/cost", icon: Wallet },
    { title: "满意度调查", href: "/dashboard/satisfaction", icon: MessageSquare },
    { title: "混凝土检测", href: "/dashboard/concrete-test", icon: FlaskConical },
    { title: "文档管理", href: "/dashboard/documents", icon: FileText },
];

const roleMap: Record<string, string> = {
    ADMIN: "管理员",
    MANAGER: "项目经理",
    ENGINEER: "工程师",
    WORKER: "施工人员",
};

export function Header({ user }: HeaderProps) {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between h-full px-4 md:px-6">
                {/* 移动端菜单 */}
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="lg:hidden">
                            <Menu className="w-5 h-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-64 p-0">
                        <div className="h-16 flex items-center px-4 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                    <Building2 className="w-5 h-5 text-white" />
                                </div>
                                <span className="font-bold text-lg">质量管理</span>
                            </div>
                        </div>
                        <nav className="p-3 space-y-1">
                            {menuItems.map((item) => {
                                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                                            isActive
                                                ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                                                : "text-slate-600 hover:bg-slate-100"
                                        )}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span>{item.title}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </SheetContent>
                </Sheet>

                {/* 页面标题 */}
                <div className="hidden lg:block">
                    <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        {menuItems.find((item) =>
                            pathname === item.href ||
                            (item.href !== "/dashboard" && pathname.startsWith(item.href))
                        )?.title || "仪表盘"}
                    </h1>
                </div>

                {/* 右侧操作区 */}
                <div className="flex items-center gap-2 md:gap-4">
                    {/* 通知 */}
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                    </Button>

                    {/* 用户菜单 */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="gap-2 px-2">
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-xs">
                                        {user.name.slice(0, 2)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="hidden md:block text-left">
                                    <p className="text-sm font-medium">{user.name}</p>
                                    <p className="text-xs text-muted-foreground">{roleMap[user.role] || user.role}</p>
                                </div>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem>
                                <User className="w-4 h-4 mr-2" />
                                个人信息
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings className="w-4 h-4 mr-2" />
                                设置
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => signOut({ callbackUrl: "/login" })}
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                退出登录
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
