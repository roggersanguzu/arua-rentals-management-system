import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { WhatsAppContact } from "@/components/shared/whatsapp-contact";
import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Arua Rental Management Software | Property Intelligence System",
    template: "%s | Arua Rental Management Software",
  },
  description:
    "Rental management software in Arua for property managers and landlords. Manage Ugandan rental operations, tenants, leases, rent, maintenance and reporting.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Rental management software",
  keywords: [
    "Rental Management Software Arua",
    "Rental Management Software in Arua",
    "Arua property management",
    "Arua rental software",
    "Arua Property Intelligence",
    "Uganda Rental Operations",
    "property management software Uganda",
    "landlord software Arua",
    "tenant management Arua",
    "rent collection software Uganda",
  ],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    locale: "en_UG",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Arua Rental Management Software | Property Intelligence System",
    description:
      "A complete property management system for rental operations, landlords and residents in Arua, Uganda.",
    images: [{ url: absoluteUrl("/images/arua-apartments-hero.png"), width: 1536, height: 1024, alt: "Arua rental management software for property operations in Uganda" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arua Rental Management Software",
    description:
      "Property intelligence for landlords and rental operations in Arua, Uganda.",
    images: [absoluteUrl("/images/arua-apartments-hero.png")],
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
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], shortcut: "/icon.svg" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: "#173f32",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('arua-rental-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        {children}
        <WhatsAppContact />
      </body>
    </html>
  );
}
