import { cn } from "@/lib/utils";

interface BarChartProps {
  data: { label: string; value: number; tone?: "sage" | "peach" | "serene" | "sun" }[];
  unit?: string;
  max?: number;
  height?: number;
  className?: string;
}

const toneClass = {
  sage: "bg-sage",
  peach: "bg-peach",
  serene: "bg-serene",
  sun: "bg-sun",
} as const;

export function BarChart({
  data,
  unit = "",
  max,
  height = 160,
  className,
}: BarChartProps) {
  const computedMax = max ?? Math.max(...data.map((d) => d.value), 1) * 1.15;

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex items-stretch gap-2"
        style={{ height }}
        role="img"
        aria-label="Çubuk grafik"
      >
        {data.map((item) => {
          const ratio = Math.min(item.value / computedMax, 1);
          const tone = item.tone ?? "sage";
          return (
            <div
              key={item.label}
              className="flex flex-1 flex-col gap-2"
            >
              <div className="flex flex-1 items-end">
                <div
                  className={cn(
                    "w-full rounded-t-md transition-all",
                    toneClass[tone]
                  )}
                  style={{ height: `${ratio * 100}%`, minHeight: "4px" }}
                  title={`${item.value}${unit}`}
                />
              </div>
              <span className="text-center text-[11px] font-medium text-ink/50">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
