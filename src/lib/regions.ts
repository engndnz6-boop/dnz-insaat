/**
 * Yerel SEO bölge sayfaları. İçerik, mağazanın gerçekten verdiği hizmetlerden ve
 * Gölbaşı konumundan türetilir; sevkiyat süresi/ücreti gibi doğrulanmamış vaat YOKTUR.
 * Yeni bölge eklerken yalnızca gerçekten hizmet verilen yerleri ve o yere özgü doğru bilgiyi yazın.
 */
export type Region = {
  slug: string;
  name: string;
  /** "Ankara Gölbaşı" gibi sayfa başlığında geçen tam ad */
  full: string;
  intro: string;
  detail: string;
};

export const regions: Region[] = [
  {
    slug: "golbasi",
    name: "Gölbaşı",
    full: "Gölbaşı / Ankara",
    intro:
      "DNZ İnşaat Malzemeleri, Gölbaşı Karşıyaka Mahallesi'ndeki mağazasından alçıpan, profil, asma tavan ve yapı malzemeleri satışı yapar.",
    detail:
      "Mağazamıza gelerek ürünleri yerinde görebilir, metrajınızı birlikte çıkarabilir ve toplu alımlar için yazılı fiyat teklifi alabilirsiniz. Gölbaşı ve çevresindeki konut, ofis, okul ve dükkân işlerinde malzemeyle birlikte uygulama desteği de verilir.",
  },
  {
    slug: "ankara",
    name: "Ankara",
    full: "Ankara",
    intro:
      "Ankara genelindeki müteahhit, usta ve kurumlar için alçıpan, galvaniz profil ve asma tavan malzemelerinde toplu fiyat teklifi hazırlıyoruz.",
    detail:
      "Merkezimiz Gölbaşı'ndadır. Şantiyenizin bulunduğu ilçeye sevkiyat için malzeme listenizi ve adresinizi WhatsApp'tan ya da telefonla iletin; miktara ve konuma göre planlama yapıp bilgi veririz.",
  },
];

export const regionBySlug = (slug: string) => regions.find((r) => r.slug === slug);
