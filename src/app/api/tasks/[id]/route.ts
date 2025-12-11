import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth-helper"
import { z } from "zod"

const taskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    priority: z.enum(["Low", "Medium", "High"]),
    status: z.enum(["Todo", "In Progress", "Done"]),
    deadline: z.string().optional(),
    assignedToId: z.string().optional(),
})

// GET /api/tasks/[id]
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                assignedTo: { select: { id: true, name: true, email: true } },
            },
        })

        if (!task) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 })
        }

        // Check access
        if (
            session.user.role !== "admin" &&
            task.createdById !== session.user.id &&
            task.assignedToId !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        return NextResponse.json(task)
    } catch (error) {
        console.error("Get task error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}

// PUT /api/tasks/[id]
export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        const existingTask = await prisma.task.findUnique({
            where: { id },
        })

        if (!existingTask) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 })
        }

        // Check access
        if (
            session.user.role !== "admin" &&
            existingTask.createdById !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        const body = await req.json()
        const data = taskSchema.parse(body)

        const task = await prisma.task.update({
            where: { id },
            data: {
                ...data,
                deadline: data.deadline ? new Date(data.deadline) : null,
            },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                assignedTo: { select: { id: true, name: true, email: true } },
            },
        })

        return NextResponse.json(task)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid input", details: error.issues },
                { status: 400 }
            )
        }

        console.error("Update task error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}

// DELETE /api/tasks/[id]
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        const existingTask = await prisma.task.findUnique({
            where: { id },
        })

        if (!existingTask) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 })
        }

        // Check access
        if (
            session.user.role !== "admin" &&
            existingTask.createdById !== session.user.id
        ) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }

        await prisma.task.delete({
            where: { id },
        })

        return NextResponse.json({ message: "Task deleted successfully" })
    } catch (error) {
        console.error("Delete task error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
