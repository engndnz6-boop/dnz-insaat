"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/types";
import { createEmptyProject } from "@/lib/projects";
import { fetchAdminProjects, saveAdminProjects } from "@/lib/projects-client";
import { ProjectForm } from "@/components/admin/ProjectForm";

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === "yeni";
  const [all, setAll] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const [fresh] = useState(() => createEmptyProject());

  useEffect(() => {
    fetchAdminProjects().then(setAll).catch((e) => setError(e instanceof Error ? e.message : "Yüklenemedi"));
  }, []);

  if (!all) return <p className="text-brand-mist">{error || "Yükleniyor…"}</p>;

  // Örnek (demo) kayıtlar gerçek proje eklenince listeden çıkar
  const real = all.filter((p) => !p.demo);
  const project = isNew ? fresh : real.find((p) => p.id === id);

  if (!project) {
    return (
      <div>
        <h1 className="section-title">Proje bulunamadı</h1>
        <Link href="/admin/projeler" className="btn-navy mt-6">Listeye dön</Link>
      </div>
    );
  }

  const onSave = async (p: Project) => {
    const next = isNew ? [p, ...real] : real.map((x) => (x.id === p.id ? p : x));
    await saveAdminProjects(next);
    router.push("/admin/projeler");
  };

  return (
    <div>
      <Link href="/admin/projeler" className="text-sm font-semibold text-brand-navy/70 hover:text-brand-navy">← Projeler</Link>
      <h1 className="font-display mb-6 mt-3 text-3xl text-brand-bone">{isNew ? "Yeni proje" : project.title}</h1>
      <ProjectForm initial={project} onSave={onSave} />
    </div>
  );
}
