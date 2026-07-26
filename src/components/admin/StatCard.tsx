import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    label: string;
    isPositive: boolean;
  };
  colorTheme?: "blue" | "violet" | "emerald" | "amber" | "rose";
  className?: string;
}

const themeStyles = {
  blue: "from-blue-500/10 via-blue-500/5 to-transparent border-blue-500/20 hover:border-blue-500/40 icon-bg-blue-500/20 text-blue-500",
  violet: "from-violet-500/10 via-violet-500/5 to-transparent border-violet-500/20 hover:border-violet-500/40 icon-bg-violet-500/20 text-violet-500",
  emerald: "from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/20 hover:border-emerald-500/40 icon-bg-emerald-500/20 text-emerald-500",
  amber: "from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20 hover:border-amber-500/40 icon-bg-amber-500/20 text-amber-500",
  rose: "from-rose-500/10 via-rose-500/5 to-transparent border-rose-500/20 hover:border-rose-500/40 icon-bg-rose-500/20 text-rose-500",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  colorTheme = "blue",
  className,
}: StatCardProps) {
  const styles = themeStyles[colorTheme];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
        `bg-gradient-to-br ${styles.split("icon-bg")[0]}`,
        className
      )}
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl transition-all group-hover:scale-150" 
        style={{ backgroundImage: `linear-gradient(to bottom right, var(--${colorTheme}-500), transparent)` }} 
      />
      
      <div className="relative flex items-center justify-between z-10">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-4xl font-bold tracking-tight">{value}</p>
        </div>
        <div className={cn(
          "flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg",
          styles.match(/icon-bg-([^\s]+)/)?.[1] ? `bg-${styles.match(/icon-bg-([^\s]+)/)?.[1].replace("bg-", "")}` : "bg-primary/10"
        )}>
          <Icon className={cn("h-7 w-7 drop-shadow-md", styles.match(/text-([^\s]+)/)?.[0])} />
        </div>
      </div>
      
      {(description || trend) && (
        <div className="relative mt-4 flex items-center text-sm z-10">
          {trend && (
            <span
              className={cn(
                "mr-2 font-medium px-2 py-0.5 rounded-full text-xs",
                trend.isPositive ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
              )}
            >
              {trend.isPositive ? "+" : "-"}{Math.abs(trend.value)}%
            </span>
          )}
          <span className="text-muted-foreground font-medium">
            {trend?.label || description}
          </span>
        </div>
      )}
    </div>
  );
}
