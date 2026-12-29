import { ArrowUp, Github, Linkedin } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <Link href="/#home" className="text-xl md:text-2xl font-bold text-primary">
              Software <span className="text-foreground">&</span> <span className="text-accent">Mobile Engineer</span>
            </Link>
            <p className="text-muted-foreground mt-2 text-sm">
              Building high-performance mobile, web, and full-stack solutions.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end">
            <div className="flex space-x-4 mb-4">
              <Link
                href="https://github.com/sufyankamil"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="h-5 w-5" />
                <span className="sr-only">GitHub</span>
              </Link>
              <Link
                href="https://www.linkedin.com/in/sufyankamil/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Linkedin className="h-5 w-5" />
                <span className="sr-only">LinkedIn</span>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Sufyan Kamil. All rights reserved.
            </p>
            {/* Larger screens have the floating button in ClientLayout */}
            <a href="#" className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium hover:text-primary lg:hidden">
              <ArrowUp className="h-4 w-4" aria-hidden="true" /> Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
