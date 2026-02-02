import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LoginLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    // 已登录用户重定向到仪表板
    if (session?.user) {
        redirect("/dashboard");
    }

    return <>{children}</>;
}
