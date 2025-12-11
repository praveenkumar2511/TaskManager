import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/password'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting database seed...')

    // Create admin user
    const adminPassword = await hashPassword('admin123')
    const admin = await prisma.user.upsert({
        where: { email: 'admin@taskmanager.com' },
        update: {},
        create: {
            email: 'admin@taskmanager.com',
            password: adminPassword,
            name: 'Admin User',
            role: 'admin',
        },
    })
    console.log('✅ Created admin user:', admin.email)

    // Create regular user
    const userPassword = await hashPassword('user123')
    const user = await prisma.user.upsert({
        where: { email: 'user@taskmanager.com' },
        update: {},
        create: {
            email: 'user@taskmanager.com',
            password: userPassword,
            name: 'Regular User',
            role: 'user',
        },
    })
    console.log('✅ Created regular user:', user.email)

    // Create sample tasks
    const tasks = [
        {
            title: 'Setup development environment',
            description: 'Install Node.js, PostgreSQL, and configure the project dependencies',
            priority: 'High',
            status: 'Done',
            deadline: new Date('2024-12-15'),
            createdById: admin.id,
            assignedToId: user.id,
        },
        {
            title: 'Design database schema',
            description: 'Create comprehensive database schema with User and Task models, including all necessary relationships',
            priority: 'High',
            status: 'Done',
            deadline: new Date('2024-12-16'),
            createdById: admin.id,
            assignedToId: user.id,
        },
        {
            title: 'Implement authentication',
            description: 'Set up NextAuth with credential provider for secure user authentication',
            priority: 'High',
            status: 'In Progress',
            deadline: new Date('2024-12-20'),
            createdById: admin.id,
            assignedToId: user.id,
        },
        {
            title: 'Create API endpoints',
            description: 'Build RESTful API endpoints for task CRUD operations with proper validation',
            priority: 'Medium',
            status: 'In Progress',
            deadline: new Date('2024-12-22'),
            createdById: admin.id,
        },
        {
            title: 'Build dashboard UI',
            description: 'Design and implement dashboard with task statistics and overview',
            priority: 'Medium',
            status: 'Todo',
            deadline: new Date('2024-12-25'),
            createdById: user.id,
            assignedToId: user.id,
        },
        {
            title: 'Integrate AI features',
            description: 'Add AI-powered task description generation and summarization capabilities',
            priority: 'Low',
            status: 'Todo',
            deadline: new Date('2024-12-28'),
            createdById: user.id,
        },
        {
            title: 'Write documentation',
            description: 'Create comprehensive README with setup instructions and deployment guide',
            priority: 'Medium',
            status: 'Todo',
            deadline: new Date('2024-12-30'),
            createdById: admin.id,
            assignedToId: user.id,
        },
    ]

    for (const taskData of tasks) {
        await prisma.task.create({ data: taskData })
    }
    console.log(`✅ Created ${tasks.length} sample tasks`)

    console.log('🎉 Seed completed successfully!')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error('❌ Seed failed:', e)
        await prisma.$disconnect()
        process.exit(1)
    })
