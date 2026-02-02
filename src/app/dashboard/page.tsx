import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    AlertTriangle,
    ClipboardCheck,
    FileCheck2,
    StopCircle,
    TrendingUp,
    TrendingDown,
    Activity,
} from "lucide-react";

// 模拟数据（后续接入真实数据库）
const stats = [
    {
        title: "风险源待处理",
        value: "12",
        change: "+2",
        trend: "up",
        icon: AlertTriangle,
        color: "from-orange-500 to-amber-500",
    },
    {
        title: "停止点待验收",
        value: "5",
        change: "-1",
        trend: "down",
        icon: StopCircle,
        color: "from-purple-500 to-pink-500",
    },
    {
        title: "质量问题待整改",
        value: "8",
        change: "+3",
        trend: "up",
        icon: ClipboardCheck,
        color: "from-red-500 to-rose-500",
    },
    {
        title: "本月预验收",
        value: "3",
        change: "0",
        trend: "neutral",
        icon: FileCheck2,
        color: "from-blue-500 to-cyan-500",
    },
];

const recentIssues = [
    { id: 1, title: "3#楼外墙渗水问题", status: "RECTIFYING", severity: "HIGH", time: "2小时前" },
    { id: 2, title: "地下室裂缝问题", status: "OPEN", severity: "CRITICAL", time: "4小时前" },
    { id: 3, title: "5#楼阳台防水层破损", status: "REVIEWING", severity: "MEDIUM", time: "1天前" },
    { id: 4, title: "楼梯间混凝土蜂窝", status: "RESOLVED", severity: "LOW", time: "2天前" },
];

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    OPEN: { label: "待处理", variant: "destructive" },
    RECTIFYING: { label: "整改中", variant: "default" },
    REVIEWING: { label: "待复核", variant: "secondary" },
    RESOLVED: { label: "已解决", variant: "outline" },
};

const severityMap: Record<string, string> = {
    LOW: "text-green-600",
    MEDIUM: "text-yellow-600",
    HIGH: "text-orange-600",
    CRITICAL: "text-red-600",
};

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            {/* 欢迎区域 */}
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                    欢迎回来 👋
                </h2>
                <p className="text-muted-foreground mt-1">
                    这是您的质量管理工作台，今天有 <span className="text-blue-600 font-medium">5</span> 项待办事项
                </p>
            </div>

            {/* 统计卡片 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="overflow-hidden">
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-bold">{stat.value}</span>
                                        <div
                                            className={`flex items-center text-xs font-medium ${stat.trend === "up"
                                                    ? "text-red-600"
                                                    : stat.trend === "down"
                                                        ? "text-green-600"
                                                        : "text-slate-500"
                                                }`}
                                        >
                                            {stat.trend === "up" ? (
                                                <TrendingUp className="w-3 h-3 mr-0.5" />
                                            ) : stat.trend === "down" ? (
                                                <TrendingDown className="w-3 h-3 mr-0.5" />
                                            ) : (
                                                <Activity className="w-3 h-3 mr-0.5" />
                                            )}
                                            {stat.change}
                                        </div>
                                    </div>
                                </div>
                                <div
                                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}
                                >
                                    <stat.icon className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* 内容区域 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 最新质量问题 */}
                <Card className="lg:col-span-2">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5 text-blue-500" />
                            最新质量问题
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {recentIssues.map((issue) => (
                                <div
                                    key={issue.id}
                                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${severityMap[issue.severity]?.replace("text-", "bg-")}`} />
                                        <div>
                                            <p className="font-medium text-sm">{issue.title}</p>
                                            <p className="text-xs text-muted-foreground">{issue.time}</p>
                                        </div>
                                    </div>
                                    <Badge variant={statusMap[issue.status]?.variant || "default"}>
                                        {statusMap[issue.status]?.label || issue.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 快捷操作 */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">快捷操作</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <QuickAction
                            icon={ClipboardCheck}
                            label="新建质量问题"
                            href="/dashboard/quality-issue/new"
                            color="from-blue-500 to-cyan-500"
                        />
                        <QuickAction
                            icon={AlertTriangle}
                            label="上报风险源"
                            href="/dashboard/risk-source/new"
                            color="from-orange-500 to-amber-500"
                        />
                        <QuickAction
                            icon={StopCircle}
                            label="停止点验收"
                            href="/dashboard/stop-point"
                            color="from-purple-500 to-pink-500"
                        />
                        <QuickAction
                            icon={FileCheck2}
                            label="预验收记录"
                            href="/dashboard/pre-acceptance/new"
                            color="from-green-500 to-emerald-500"
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function QuickAction({
    icon: Icon,
    label,
    href,
    color,
}: {
    icon: React.ElementType;
    label: string;
    href: string;
    color: string;
}) {
    return (
        <a
            href={href}
            className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
        >
            <div
                className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow group-hover:scale-105 transition-transform`}
            >
                <Icon className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium text-sm">{label}</span>
        </a>
    );
}
