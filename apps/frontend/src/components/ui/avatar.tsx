import * as React from "react"
import { cn } from "@/lib/utils"

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string | null
    alt?: string
    fallback?: string
    size?: "sm" | "md" | "lg"
}

const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-lg",
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({ className, src, alt, fallback, size = "md", ...props }, ref) => {
        const [hasError, setHasError] = React.useState(false)

        const initials = React.useMemo(() => {
            if (fallback) return fallback.slice(0, 2).toUpperCase()
            if (alt) {
                const parts = alt.split(" ")
                if (parts.length >= 2) {
                    return (parts[0][0] + parts[1][0]).toUpperCase()
                }
                return alt.slice(0, 2).toUpperCase()
            }
            return "?"
        }, [alt, fallback])

        return (
            <div
                ref={ref}
                className={cn(
                    "relative flex shrink-0 overflow-hidden rounded-full bg-muted",
                    sizeClasses[size],
                    className
                )}
                {...props}
            >
                {src && !hasError ? (
                    <img
                        src={src}
                        alt={alt || "Avatar"}
                        className="aspect-square h-full w-full object-cover"
                        onError={() => setHasError(true)}
                    />
                ) : (
                    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/80 to-primary font-medium text-primary-foreground">
                        {initials}
                    </span>
                )}
            </div>
        )
    }
)
Avatar.displayName = "Avatar"

export { Avatar }
