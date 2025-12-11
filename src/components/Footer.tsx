import Link from "next/link"
import { Github, Linkedin } from "lucide-react"

export default function Footer() {
    return (
        <footer className="border-t mt-auto bg-background">
            <div className="container mx-auto px-4 py-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                        <p className="font-medium">Praveen Kumar S</p>
                        <p className="text-xs">Full-Stack Developer</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link
                            href="http://github.com/praveenkumar2511"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Github className="h-5 w-5" />
                            GitHub
                        </Link>
                        <Link
                            href="https://www.linkedin.com/in/praveen-kumar-senthil-4a843b118"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Linkedin className="h-5 w-5" />
                            LinkedIn
                        </Link>
                    </div>

                    <div className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} TaskManagerX. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    )
}
