import React from "react";

export function RetroWindow({
  title,
  badge,
  children,
  className = "",
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-[#D4D0C8] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-[2px_2px_0_#000000] ${className}`}
    >
      <div className="flex items-center justify-between bg-gradient-to-r from-[#000080] to-[#1084D0] px-2 py-1 text-white select-none">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] font-bold tracking-wider uppercase truncate">
            {title}
          </span>
          {badge && (
            <span className="bg-[#C0C0C0] text-black px-1 text-[9px] font-mono font-bold border border-t-white border-l-white border-r-[#404040] border-b-[#404040]">
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {["_", "□", "×"].map((sym) => (
            <span
              key={sym}
              className="w-4 h-3.5 bg-[#D4D0C8] text-black text-[9px] font-bold flex items-center justify-center border border-t-white border-l-white border-r-[#404040] border-b-[#404040] leading-none"
            >
              {sym}
            </span>
          ))}
        </div>
      </div>
      <div className="p-2.5 text-xs text-black">{children}</div>
    </section>
  );
}