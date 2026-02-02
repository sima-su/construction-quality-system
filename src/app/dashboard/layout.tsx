import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Toaster } from "@/components/ui/sonner";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    // 未登录用户重定向到登录页
    if (!session?.user) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* 侧边栏 */}
            <Sidebar user={session.user} />

            {/* 主内容区 */}
            <div className="lg:pl-64">
                <Header user={session.user} />
                <main className="p-4 md:p-6 lg:p-8">
                    {children}
                </main>
            </div>

            <Toaster position="top-right" />
        </div>
    );
}
