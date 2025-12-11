import { redirect } from "next/navigation"
import { auth } from "@/lib/auth-helper"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Clock, AlertCircle, ListTodo } from "lucide-react"

export default async function DashboardPage() {
    const session = await auth()

    if (!session || !session.user) {
        redirect("/login")
    }

    // Get task statistics
    const userId = session.user.id
    const isAdmin = session.user.role === "admin"

    const where = isAdmin
        ? {}
        : {
            OR: [
                { createdById: userId },
                { assignedToId: userId },
            ],
        }

    const [totalTasks, todoTasks, inProgressTasks, doneTasks] = await Promise.all([
        prisma.task.count({ where }),
        prisma.task.count({ where: { ...where, status: "Todo" } }),
        prisma.task.count({ where: { ...where, status: "In Progress" } }),
        prisma.task.count({ where: { ...where, status: "Done" } }),
    ])

    const stats = [
        {
            title: "Total Tasks",
            value: totalTasks,
            icon: ListTodo,
            description: "All tasks",
            color: "text-blue-600",
        },
        {
            title: "To Do",
            value: todoTasks,
            icon: Clock,
            description: "Pending tasks",
            color: "text-yellow-600",
        },
        {
            title: "In Progress",
            value: inProgressTasks,
            icon: AlertCircle,
            description: "Active tasks",
            color: "text-orange-600",
        },
        {
            title: "Completed",
            value: doneTasks,
            icon: CheckCircle2,
            description: "Finished tasks",
            color: "text-green-600",
        },
    ]

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back, {session.user.name || session.user.email}!
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon
                    return (
                        <Card key={stat.title}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    {stat.title}
                                </CardTitle>
                                <Icon className={`h-4 w-4 ${stat.color}`} />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <p className="text-xs text-muted-foreground">
                                    {stat.description}
                                </p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>
                        Get started by creating a new task or viewing all tasks
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                    <a
                        href="/tasks"
                        className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                        View All Tasks
                    </a>
                </CardContent>
            </Card>
        </div>
    )
}
