import { NextResponse } from "next/server"
import { auth } from "@/lib/auth-helper"
import { z } from "zod"

const generateSchema = z.object({
    title: z.string().min(1),
    context: z.string().optional(),
})

export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await req.json()
        const { title, context } = generateSchema.parse(body)

        const openAiKey = process.env.OPENAI_API_KEY
        const googleAiKey = process.env.GOOGLE_AI_API_KEY

        let description = ""

        const prompt = context
            ? `Generate a detailed task description for: "${title}". Context: ${context}`
            : `Generate a detailed task description for: "${title}"`

        if (openAiKey) {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${openAiKey}`,
                },
                body: JSON.stringify({
                    model: "gpt-3.5-turbo",
                    messages: [
                        {
                            role: "system",
                            content: "You are a helpful assistant that generates detailed task descriptions for project management."
                        },
                        {
                            role: "user",
                            content: prompt
                        }
                    ],
                    temperature: 0.8,
                    max_tokens: 250,
                }),
            })

            if (!response.ok) {
                throw new Error("OpenAI API error")
            }

            const data = await response.json()
            description = data.choices[0].message.content
        } else if (googleAiKey) {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${googleAiKey}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }],
                    }),
                }
            )

            if (!response.ok) {
                throw new Error("Google AI API error")
            }

            const data = await response.json()
            description = data.candidates[0].content.parts[0].text
        } else {
            // Fallback: Template-based generation
            description = `This task involves ${title.toLowerCase()}. Key objectives include planning, execution, and completion of the specified work. Ensure to follow best practices and coordinate with team members as needed.`
        }

        return NextResponse.json({ description })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid input", details: error.issues },
                { status: 400 }
            )
        }

        console.error("Generate error:", error)
        return NextResponse.json(
            { error: "Failed to generate description" },
            { status: 500 }
        )
    }
}
