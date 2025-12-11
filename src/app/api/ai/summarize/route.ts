import { NextResponse } from "next/server"
import { auth } from "@/lib/auth-helper"
import { z } from "zod"

const summarizeSchema = z.object({
    text: z.string().min(1),
})

export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await req.json()
        const { text } = summarizeSchema.parse(body)

        // Check if API keys are available
        const openAiKey = process.env.OPENAI_API_KEY
        const googleAiKey = process.env.GOOGLE_AI_API_KEY

        let summary = ""

        if (openAiKey) {
            // Use OpenAI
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
                            content: "You are a helpful assistant that summarizes task descriptions into concise summaries."
                        },
                        {
                            role: "user",
                            content: `Summarize this task description in 2-3 sentences: ${text}`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 150,
                }),
            })

            if (!response.ok) {
                throw new Error("OpenAI API error")
            }

            const data = await response.json()
            summary = data.choices[0].message.content
        } else if (googleAiKey) {
            // Use Google AI (Gemini)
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
                                text: `Summarize this task description in 2-3 sentences: ${text}`
                            }]
                        }],
                    }),
                }
            )

            if (!response.ok) {
                throw new Error("Google AI API error")
            }

            const data = await response.json()
            summary = data.candidates[0].content.parts[0].text
        } else {
            // Fallback: Simple summarization
            const sentences = text.split('.').filter(s => s.trim().length > 0)
            summary = sentences.slice(0, 2).join('.') + '.'

            if (summary.length > 200) {
                summary = summary.substring(0, 200) + '...'
            }
        }

        return NextResponse.json({ summary })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid input", details: error.issues },
                { status: 400 }
            )
        }

        console.error("Summarize error:", error)
        return NextResponse.json(
            { error: "Failed to summarize text" },
            { status: 500 }
        )
    }
}
