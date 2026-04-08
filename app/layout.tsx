import { Geist, JetBrains_Mono, Raleway } from "next/font/google"

import "./globals.css"
import { CharacterProvider } from "@/components/character-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const ralewayHeading = Raleway({
  subsets: ["latin"],
  variable: "--font-heading",
})

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontSans.variable,
        "font-mono",
        jetbrainsMono.variable,
        ralewayHeading.variable
      )}
    >
      <body className="min-h-svh bg-background bg-[radial-gradient(circle_at_top,rgba(165,121,58,0.16),transparent_34%),linear-gradient(180deg,rgba(255,249,236,0.92),rgba(243,231,211,0.96))] text-foreground dark:bg-[radial-gradient(circle_at_top,rgba(153,101,35,0.14),transparent_26%),linear-gradient(180deg,rgba(32,28,24,0.96),rgba(16,14,12,1))]">
        <ThemeProvider>
          <CharacterProvider>{children}</CharacterProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
