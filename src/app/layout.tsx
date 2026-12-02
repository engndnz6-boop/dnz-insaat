import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/lib/cart-context";
import { ProductsProvider } from "@/lib/products-context";
import { CatalogProvider } from "@/lib/catalog-context";
import { ImalatProvider } from "@/lib/imalat/context";
import { SiteSettingsProvider } from "@/lib/site-settings-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { MobileContactBar } from "@/components/layout/MobileContactBar";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { JsonLd } from "@/components/seo/JsonLd";
import { brand } from "@/lib/brand";
// Tek aile: Archivo (wdth ekseni başlıklarda geniş kesim için) — kendi sunucumuzdan
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#102B55",
};

const titleDefault =
  "DNZ İnşaat Malzemeleri | Alçıpan, Profil, Asma Tavan Ankara Gölbaşı";

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: titleDefault,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
  keywords: [...brand.keywords],
  authors: [{ name: brand.name }],
  creator: brand.name,
  publisher: brand.name,
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: brand.url,
    siteName: brand.name,
    title: titleDefault,
    description: brand.description,
    images: [
      {
        url: "/logo-dnz.png",
        width: 512,
        height: 512,
        alt: "DNZ İnşaat Malzemeleri",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: titleDefault,
    description: brand.description,
    images: ["/logo-dnz.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.png",
    apple: "/logo-dnz.png",
  },
  category: "construction materials",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="font-sans">
        <JsonLd />
        <ServiceWorkerRegister />
        <SiteSettingsProvider>
          <ProductsProvider>
            <CatalogProvider>
              <ImalatProvider>
                <CartProvider>
                  <Navbar />
                  <main className="min-h-[70vh]">{children}</main>
                  <Footer />
                  <WhatsAppFloat />
                  <MobileContactBar />
                </CartProvider>
              </ImalatProvider>
            </CatalogProvider>
          </ProductsProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
