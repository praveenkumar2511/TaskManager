import Link from "next/link"
import { auth } from "@/lib/auth-helper"
import { Button } from "@/components/ui/button"
import { LogOut, LayoutDashboard, ListTodo } from "lucide-react"

export default async function Navbar() {
    const session = await auth()

    return (
        <nav className="border-b bg-background">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/dashboard" className="text-xl font-bold">
                        TaskManagerX
                    </Link>
                    {session && (
                        <div className="hidden md:flex items-center gap-4">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Link>
                            <Link
                                href="/tasks"
                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <ListTodo className="h-4 w-4" />
                                Tasks
                            </Link>
                        </div>
                    )}
                </div>

                {session && (
                    <div className="flex items-center gap-4">
                        <div className="text-sm">
                            <p className="font-medium">{session.user?.name || session.user?.email}</p>
                            <p className="text-xs text-muted-foreground capitalize">{(session.user as any)?.role}</p>
                        </div>
                        <form action="/api/auth/signout" method="POST">
                            <Button variant="outline" size="sm" type="submit">
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </form>
                    </div>
                )}
            </div>
        </nav>
    )
}
