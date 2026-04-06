import { ButtonHTMLAttributes } from "react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost"
  size?: "sm" | "md" | "lg"
}

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center font-sans font-medium rounded-btn transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"

  const variants = {
    primary: "bg-terracotta hover:bg-terracotta-hover text-white",
    secondary: "border border-terracotta text-terracotta bg-transparent hover:bg-terracotta/5",
    ghost: "text-terracotta bg-transparent hover:bg-terracotta/5",
  }

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
  }

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
