import Image from "next/image";
import { Sparkles } from "lucide-react";
import type { Announcement } from "@/lib/data";

export function AnnouncementTicker({ announcements }: { announcements: Announcement[] }) {
  const active = announcements.filter((item) => item.active);
  if (active.length === 0) return null;
  const loop = [...active, ...active, ...active];

  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-black/45 py-2 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#08090b] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#08090b] to-transparent" />
      <div className="ticker-track flex w-max items-center gap-4 text-sm font-semibold text-white/82 hover:[animation-play-state:paused]">
        {loop.map((item, index) => {
          const content = <AnnouncementItem item={item} />;
          return (
            <div className="flex items-center gap-4" key={`${item.id}-${index}`}>
              {item.link ? <a href={item.link} target="_blank" className="block transition hover:-translate-y-0.5">{content}</a> : content}
              <span className="h-1 w-1 rounded-full bg-[#ffcc00]/55" />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function AnnouncementItem({ item }: { item: Announcement }) {
  if (item.image) {
    return (
      <div className={`group relative h-16 w-56 overflow-hidden rounded-lg border bg-[#121315] shadow-[0_12px_32px_rgba(0,0,0,.24)] sm:h-[72px] sm:w-72 ${item.featured ? "border-[#ffcc00]/35" : "border-white/10"}`}>
        <Image src={item.image} alt={item.title || item.text || "Promocion Mi Moto San Vicente"} fill sizes="288px" className="object-cover transition duration-500 group-hover:scale-105" unoptimized={item.image.startsWith("data:")} />
        {(item.title || item.text) && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-6">
            {item.title && <p className="text-xs font-black uppercase tracking-[0.12em] text-[#ffcc00]">{item.title}</p>}
            {item.text && <p className="line-clamp-1 text-xs font-bold text-white">{item.text}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <span className={`inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border bg-white/[0.035] px-4 shadow-[0_10px_28px_rgba(0,0,0,.18)] ${item.featured ? "border-[#ffcc00]/30 text-[#ffcc00]" : "border-white/10"}`}>
      <span className="grid size-5 place-items-center rounded-full border border-[#ffcc00]/25 bg-[#ffcc00]/10 text-[#ffcc00]">
        {item.icon ? <span className="text-[11px]">{item.icon}</span> : <Sparkles className="size-3" />}
      </span>
      {item.title ? `${item.title}: ` : ""}{item.text}
    </span>
  );
}
