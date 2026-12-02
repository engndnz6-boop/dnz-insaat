"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";

/** Projeler listesi + uygulama türüne göre filtre */
export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("Tümü");
  const categories = useMemo(
    () => ["Tümü", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))],
    [projects]
  );
  const items = filter === "Tümü" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      {categories.length > 2 ? (
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Uygulama türü">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                filter === c
                  ? "border-brand-navy bg-brand-navy text-white"
                  : "border-brand-navy/20 bg-white text-brand-navy hover:border-brand-navy"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      {items.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-black/15 p-10 text-center text-brand-mist">
          Bu kategoride henüz proje yok.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </>
  );
}
