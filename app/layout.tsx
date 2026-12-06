import "./globals.css"
import AnimationWrapper from "../components/AnimationWrapper"
import ThemeStyle from "../components/ThemeStyle"
import { metadata } from "./metadata"

export { metadata }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <ThemeStyle />
        <AnimationWrapper>{children}</AnimationWrapper>
      </body>
    </html>
  )
}