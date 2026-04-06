import { useEffect, useState } from "react"

export function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false
    return localStorage.getItem("triply-theme") === "dark" ||
      (!localStorage.getItem("triply-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches)
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add("dark")
      localStorage.setItem("triply-theme", "dark")
    } else {
      root.classList.remove("dark")
      localStorage.setItem("triply-theme", "light")
    }
  }, [isDark])

  return { isDark, toggle: () => setIsDark((d) => !d) }
}
