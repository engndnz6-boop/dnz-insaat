import type { Project } from "@/lib/types";

/**
 * Örnek (demo) projeler: yalnızca hiç gerçek proje girilmemişken sitede
 * "Örnek görsel · DNZ işi değildir" rozetiyle görünür. Gerçek fotoğraflar
 * admin > Projeler bölümünden eklenir.
 */
const seed: Project[] = [
  {
    id: "demo-1",
    slug: "ornek-ofis-alcipan-asma-tavan",
    title: "Ofis Alçıpan Asma Tavan ve Işık Bandı",
    category: "Alçıpan asma tavan",
    city: "Ankara",
    district: "",
    description: "Örnek içerik: eski düz tavan, alçıpan asma tavan ve çevre ışık bandı ile yenilenir.",
    status: "Tamamlandı",
    cover: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    before: ["https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=80"],
    after: ["https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80"],
    gallery: ["https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80"],
    publishedAt: "2026-01-01T00:00:00.000Z",
    published: true,
    featured: true,
  },
  {
    id: "demo-2",
    slug: "ornek-magaza-clipin-asma-tavan",
    title: "Mağaza Clip-in Asma Tavan",
    category: "Clip-in asma tavan",
    city: "Ankara",
    district: "",
    description: "Örnek içerik: açık tesisat görünümü clip-in metal asma tavan panelleriyle kapatılır.",
    status: "Tamamlandı",
    cover: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
    before: ["https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=1200&q=80"],
    after: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80"],
    gallery: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80"],
    publishedAt: "2026-01-02T00:00:00.000Z",
    published: true,
    featured: true,
  },
  {
    id: "demo-3",
    slug: "ornek-konut-bolme-duvar-karolam",
    title: "Konut Bölme Duvar ve Karolam Tavan",
    category: "Alçıpan bölme duvar",
    city: "Ankara",
    district: "",
    description: "Örnek içerik: açık plan alan alçıpan bölme duvar ve karolam asma tavan ile bölümlenir.",
    status: "Tamamlandı",
    cover: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80",
    before: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80"],
    after: ["https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80"],
    gallery: ["https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80"],
    publishedAt: "2026-01-03T00:00:00.000Z",
    published: true,
    featured: true,
  },
];

export const projects: Project[] = seed.map((p) => ({ ...p, demo: true }));
