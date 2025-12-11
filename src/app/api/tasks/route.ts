import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth-helper"
import { z } from "zod"

const taskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
    status: z.enum(["Todo", "In Progress", "Done"]).default("Todo"),
    deadline: z.string().optional(),
    assignedToId: z.string().optional(),
})

// GET /api/tasks - List tasks with filtering
export async function GET(req: Request) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { searchParams } = new URL(req.url)
        const status = searchParams.get("status")
        const priority = searchParams.get("priority")
        const search = searchParams.get("search")
        const page = parseInt(searchParams.get("page") || "1")
        const limit = parseInt(searchParams.get("limit") || "10")
        const skip = (page - 1) * limit

        const where: any = {}

        // Role-based filtering
        if (session.user.role !== "admin") {
            where.OR = [
                { createdById: session.user.id },
                { assignedToId: session.user.id },
            ]
        }

        if (status) where.status = status
        if (priority) where.priority = priority
        if (search) {
            where.OR = [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ]
        }

        const [tasks, total] = await Promise.all([
            prisma.task.findMany({
                where,
                include: {
                    createdBy: { select: { id: true, name: true, email: true } },
                    assignedTo: { select: { id: true, name: true, email: true } },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.task.count({ where }),
        ])

        return NextResponse.json({
            tasks,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error("Get tasks error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}

// POST /api/tasks - Create task
export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await req.json()
        const data = taskSchema.parse(body)

        const task = await prisma.task.create({
            data: {
                ...data,
                deadline: data.deadline ? new Date(data.deadline) : null,
                createdById: session.user.id,
            },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                assignedTo: { select: { id: true, name: true, email: true } },
            },
        })

        return NextResponse.json(task, { status: 201 })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid input", details: error.issues },
                { status: 400 }
            )
        }

        console.error("Create task error:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
