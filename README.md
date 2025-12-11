# TaskManagerX - AI-Powered Task Management System

A full-stack Next.js application built for efficient task management with AI-powered features, role-based access control, and a modern UI.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure login/register with NextAuth (Credentials Provider)
- **Role-Based Access**: Admin and User roles with different permissions
- **Task CRUD Operations**: Create, Read, Update, Delete tasks
- **Advanced Filtering**: Search, filter by status/priority, pagination
- **Real-time Updates**: Dynamic task list with instant feedback

### AI Features
- **AI Task Description Generator**: Automatically generate detailed task descriptions from titles
- **AI Summarization**: Condense long task descriptions into concise summaries
- **Multiple AI Providers**: Support for OpenAI, Google AI (Gemini), with fallback

### Task Management
- **Priority Levels**: Low, Medium, High
- **Status Tracking**: Todo, In Progress, Done
- **Deadlines**: Date-based task deadlines
- **Task Assignment**: Assign tasks to team members
- **Statistics Dashboard**: Overview of task distribution and status

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS** (Utility-first styling)
- **Shadcn UI** (Beautiful component library)
- **Lucide React** (Icon set)

### Backend
- **Next.js API Routes**
- **NextAuth v5** (Authentication)
- **Prisma ORM** (Database management)
- **PostgreSQL** (Database)
- **Zod** (Input validation)
- **bcryptjs** (Password hashing)

### AI Integration
- OpenAI API (GPT-3.5-turbo)
- Google Generative AI (Gemini)
- Fallback logic for offline mode

## 📁 Project Structure

```
task-app/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Sample data seed
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/      # NextAuth endpoints
│   │   │   ├── register/  # User registration
│   │   │   ├── tasks/     # Task CRUD endpoints
│   │   │   └── ai/        # AI endpoints
│   │   ├── dashboard/     # Dashboard page
│   │   ├── tasks/         # Tasks management page
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   ├── layout.tsx     # Root layout
│   │   └── globals.css    # Global styles
│   ├── components/
│   │   ├── ui/            # Shadcn UI components
│   │   ├── Navbar.tsx     # Navigation bar
│   │   ├── Footer.tsx     # Footer with credits
│   │   └── TasksClient.tsx # Main tasks interface
│   ├── lib/
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── prisma.ts      # Prisma client
│   │   ├── password.ts    # Password utilities
│   │   └── utils.ts       # Utility functions
│   ├── types/
│   │   └── next-auth.d.ts # NextAuth type extensions
│   └── middleware.ts      # Route protection
├── .env.example           # Environment variables template
├── package.json
└── README.md
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js 20+ (recommended) or 18+
- PostgreSQL database
- npm or yarn

### 1. Clone and Install Dependencies

```bash
cd task-app
npm install
```

### 2. Database Setup

**Option A: Local PostgreSQL**
```bash
# Start PostgreSQL (varies by OS)
# Create database
createdb taskmanager
```

**Option B: Cloud Database (Recommended for Deployment)**
- Create a database on [Neon](https://neon.tech) or [Railway](https://railway.app)
- Copy the connection string

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-key-here"  # Generate with: openssl rand -base64 32

# Optional: AI API Keys (add at least one for AI features)
OPENAI_API_KEY="sk-..."                        # OpenAI API key
GOOGLE_AI_API_KEY="..."                        # Google AI (Gemini) API key
```

### 4. Database Migration and Seed

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database with sample data
npm run seed
```

**Default Users Created:**
- Admin: `admin@taskmanager.com` / `admin123`
- User: `user@taskmanager.com` / `user123`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📝 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/auth/signin` - Login (via NextAuth)
- `POST /api/auth/signout` - Logout

### Tasks
- `GET /api/tasks` - List tasks (with filters, search, pagination)
- `POST /api/tasks` - Create task
- `GET /api/tasks/[id]` - Get single task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### AI
- `POST /api/ai/generate` - Generate task description
- `POST /api/ai/summarize` - Summarize text

## 🎨 Features Walkthrough

### Dashboard
- View task statistics (Total, Todo, In Progress, Done)
- Quick navigation to task management
- User profile display

### Task Management
- **Search**: Real-time search across task titles and descriptions
- **Filter**: Filter by status (All, Todo, In Progress, Done) and priority (Low, Medium, High)
- **Create Task**: Modal form with AI-powered description generation
- **Edit Task**: Inline editing with AI summarization
- **Delete Task**: Confirmation dialog before deletion
- **Pagination**: Navigate through large task lists

### AI Features
1. **Generate Description**: Click "Generate" button next to title field
   - Automatically creates detailed description based on task title
   - Uses OpenAI or Google AI
2. **Summarize**: Click "AI Summarize" button
   - Condenses long descriptions into 2-3 key sentences

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure environment variables (copy from `.env`)
   - Deploy!

3. **Database**
   - For production, use [Neon](https://neon.tech) (serverless Postgres)
   - Update `DATABASE_URL` in Vercel environment variables
   - Run migrations: `npx prisma migrate deploy`

### Environment Variables for Production

```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXTAUTH_SECRET="your-production-secret"
OPENAI_API_KEY="sk-..."  # Optional
GOOGLE_AI_API_KEY="..."  # Optional
```

### Post-Deployment

```bash
# Run migrations on production database
npx prisma migrate deploy

# (Optional) Seed production database
npm run seed
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs with salt rounds = 12
- **SQL Injection Prevention**: Prisma ORM parameter binding
- **XSS Protection**: Next.js built-in sanitization
- **CSRF Protection**: NextAuth CSRF tokens
- **Route Protection**: Middleware-based authentication
- **Role-Based Access**: Admin/User permissions
- **Input Validation**: Zod schema validation
- **Error Handling**: Try-catch blocks with proper status codes

## 🎯 Scalability Considerations

- **Database Indexing**: Automatic indexes on foreign keys (Prisma)
- **Pagination**: Limit queries to 10 items per page
- **Caching**: Implement with Next.js ISR/SSR strategies
- **Rate Limiting**: Add rate limiting middleware for API routes
- **CDN**: Vercel Edge Network for static assets
- **Database Connection Pooling**: Prisma connection pooling

## 📊 Performance Optimization

- **React Server Components**: Default in Next.js 16 App Router
- **Selective Hydration**: Only interactive components are client-side
- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component
- **Font Optimization**: Next.js Font optimization with Inter

## 👤 Developer

**Praveen Kumar S**
- GitHub: [@praveenkumar2511](https://github.com/praveenkumar2511)
- LinkedIn: [praveenkumar2511](https://linkedin.com/in/praveenkumar2511)

## 📄 License

This project is built as an  interview assignment demonstrating full-stack development skills.

---

**Built with ❤️ using Next.js, TypeScript, Prisma, and Tailwind CSS**
