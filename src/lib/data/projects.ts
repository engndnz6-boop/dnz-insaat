import type { Project } from "@/lib/types";

const seed: Project[] = [
  {
    id: "p1",
    title: "Ofis Alçıpan Asma Tavan + Işık Bandı",
    location: "İstanbul",
    category: "Ofis",
    beforeImage:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80",
    description:
      "Eski düz tavan; alçıpan asma tavan ve çevre LED ışık bandı ile yenilendi.",
  },
  {
    id: "p2",
    title: "Mağaza Clip-in Asma Tavan",
    location: "İstanbul",
    category: "Mağaza",
    beforeImage:
      "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=900&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&q=80",
    description:
      "Açık tesisat görünümü; clip-in metal asma tavan panelleriyle kapatıldı.",
  },
  {
    id: "p3",
    title: "Konut Bölme Duvar & Karolam Tavan",
    location: "İstanbul",
    category: "Konut",
    beforeImage:
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=80",
    description:
      "Açık plan alan; alçıpan bölme duvar ve karolam asma tavan ile bölümlendi.",
  },
];

/** Örnek kayıtlar: sitede "Örnek" rozetiyle gösterilir; gerçek veri gelince kullanılmaz */
export const projects: Project[] = seed.map((p) => ({ ...p, demo: true }));
