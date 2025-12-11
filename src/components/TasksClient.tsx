"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Filter, Pencil, Trash2, Sparkles, Wand2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

interface Task {
    id: string
    title: string
    description: string | null
    priority: string
    status: string
    deadline: string | null
    createdBy: { id: string; name: string | null; email: string }
    assignedTo: { id: string; name: string | null; email: string } | null
    createdAt: string
    updatedAt: string
}

interface TasksClientProps {
    user: {
        id: string
        email: string
        name?: string | null
        role: string
    }
}

export default function TasksClient({ user }: TasksClientProps) {
    const [tasks, setTasks] = useState<Task[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("")
    const [priorityFilter, setPriorityFilter] = useState("")
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    // Modal states
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Todo",
        deadline: "",
    })

    // AI states
    const [aiLoading, setAiLoading] = useState(false)

    // Fetch tasks
    const fetchTasks = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: "10",
            })
            if (searchTerm) params.append("search", searchTerm)
            if (statusFilter) params.append("status", statusFilter)
            if (priorityFilter) params.append("priority", priorityFilter)

            const response = await fetch(`/api/tasks?${params}`)
            const data = await response.json()

            if (response.ok) {
                setTasks(data.tasks)
                setTotalPages(data.pagination.totalPages)
            }
        } catch (error) {
            console.error("Error fetching tasks:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [page, statusFilter, priorityFilter])

    const handleSearch = () => {
        setPage(1)
        fetchTasks()
    }

    // Create task
    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                setIsCreateModalOpen(false)
                setFormData({
                    title: "",
                    description: "",
                    priority: "Medium",
                    status: "Todo",
                    deadline: "",
                })
                fetchTasks()
            }
        } catch (error) {
            console.error("Error creating task:", error)
        }
    }

    // Update task
    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedTask) return

        try {
            const response = await fetch(`/api/tasks/${selectedTask.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                setIsEditModalOpen(false)
                setSelectedTask(null)
                fetchTasks()
            }
        } catch (error) {
            console.error("Error updating task:", error)
        }
    }

    // Delete task
    const handleDeleteTask = async () => {
        if (!selectedTask) return

        try {
            const response = await fetch(`/api/tasks/${selectedTask.id}`, {
                method: "DELETE",
            })

            if (response.ok) {
                setIsDeleteModalOpen(false)
                setSelectedTask(null)
                fetchTasks()
            }
        } catch (error) {
            console.error("Error deleting task:", error)
        }
    }

    // AI: Generate description
    const handleGenerateDescription = async () => {
        if (!formData.title) return

        setAiLoading(true)
        try {
            const response = await fetch("/api/ai/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: formData.title }),
            })

            const data = await response.json()
            if (response.ok) {
                setFormData({ ...formData, description: data.description })
            }
        } catch (error) {
            console.error("Error generating description:", error)
        } finally {
            setAiLoading(false)
        }
    }

    // AI: Summarize description
    const handleSummarize = async () => {
        if (!formData.description) return

        setAiLoading(true)
        try {
            const response = await fetch("/api/ai/summarize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: formData.description }),
            })

            const data = await response.json()
            if (response.ok) {
                setFormData({ ...formData, description: data.summary })
            }
        } catch (error) {
            console.error("Error summarizing:", error)
        } finally {
            setAiLoading(false)
        }
    }

    const openEditModal = (task: Task) => {
        setSelectedTask(task)
        setFormData({
            title: task.title,
            description: task.description || "",
            priority: task.priority,
            status: task.status,
            deadline: task.deadline ? task.deadline.split("T")[0] : "",
        })
        setIsEditModalOpen(true)
    }

    const openDeleteModal = (task: Task) => {
        setSelectedTask(task)
        setIsDeleteModalOpen(true)
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "High": return "destructive"
            case "Medium": return "default"
            case "Low": return "secondary"
            default: return "outline"
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Done": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
            case "In Progress": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100"
            case "Todo": return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100"
            default: return ""
        }
    }

    return (
        <div className="space-y-6">
            {/* Filters and Search */}
            <Card className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 flex gap-2">
                        <Input
                            placeholder="Search tasks..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                        <Button onClick={handleSearch} variant="outline">
                            <Search className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex gap-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value)
                                setPage(1)
                            }}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">All Status</option>
                            <option value="Todo">Todo</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={(e) => {
                                setPriorityFilter(e.target.value)
                                setPage(1)
                            }}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">All Priority</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>

                        <Button onClick={() => setIsCreateModalOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            New Task
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Tasks Table */}
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Deadline</TableHead>
                            <TableHead>Assigned To</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : tasks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground">
                                    No tasks found
                                </TableCell>
                            </TableRow>
                        ) : (
                            tasks.map((task) => (
                                <TableRow key={task.id}>
                                    <TableCell className="font-medium">{task.title}</TableCell>
                                    <TableCell>
                                        <Badge variant={getPriorityColor(task.priority) as any}>
                                            {task.priority}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {task.deadline ? new Date(task.deadline).toLocaleDateString() : "-"}
                                    </TableCell>
                                    <TableCell>
                                        {task.assignedTo?.name || task.assignedTo?.email || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openEditModal(task)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openDeleteModal(task)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 p-4 border-t">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Previous
                        </Button>
                        <span className="text-sm">
                            Page {page} of {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </Card>

            {/* Create Modal */}
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Create New Task</DialogTitle>
                        <DialogDescription>
                            Fill in the details for your new task
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateTask}>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleGenerateDescription}
                                        disabled={aiLoading || !formData.title}
                                    >
                                        <Wand2 className="h-4 w-4 mr-2" />
                                        Generate
                                    </Button>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <div className="space-y-2">
                                    <textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleSummarize}
                                        disabled={aiLoading || !formData.description}
                                    >
                                        <Sparkles className="h-4 w-4 mr-2" />
                                        AI Summarize
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="priority">Priority</Label>
                                    <select
                                        id="priority"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>

                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Todo">Todo</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Done">Done</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="deadline">Deadline</Label>
                                <Input
                                    id="deadline"
                                    type="date"
                                    value={formData.deadline}
                                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                />
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Create Task</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Task</DialogTitle>
                        <DialogDescription>
                            Update the task details
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdateTask}>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="edit-title">Title *</Label>
                                <Input
                                    id="edit-title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="edit-description">Description</Label>
                                <div className="space-y-2">
                                    <textarea
                                        id="edit-description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleSummarize}
                                        disabled={aiLoading || !formData.description}
                                    >
                                        <Sparkles className="h-4 w-4 mr-2" />
                                        AI Summarize
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-priority">Priority</Label>
                                    <select
                                        id="edit-priority"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>

                                <div>
                                    <Label htmlFor="edit-status">Status</Label>
                                    <select
                                        id="edit-status"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Todo">Todo</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Done">Done</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="edit-deadline">Deadline</Label>
                                <Input
                                    id="edit-deadline"
                                    type="date"
                                    value={formData.deadline}
                                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                />
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Update Task</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Modal */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Task</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this task? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteTask}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
