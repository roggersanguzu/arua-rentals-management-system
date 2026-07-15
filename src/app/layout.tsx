import type { Metadata, Viewport } from "next";
import { WhatsAppContact } from "@/components/shared/whatsapp-contact";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: {
    default: "Arua Rental Property Intelligence",
    template: "%s | Arua Rental",
  },
  description:
    "Arua Rental Property Intelligence helps property teams and residents manage homes, leases, payments, maintenance and trusted records.",
  applicationName: "Arua Rental Property Intelligence",
  authors: [{ name: "Arua Rental Property Intelligence" }],
  creator: "Arua Rental Property Intelligence",
  publisher: "Arua Rental Property Intelligence",
  category: "Property management",
  keywords: [
    "Arua rentals",
    "Uganda property management",
    "tenant portal",
    "lease management",
    "rent receipts",
    "rental housing",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_UG",
    url: "/",
    siteName: "Arua Rental Property Intelligence",
    title: "Arua Rental Property Intelligence",
    description:
      "Clear rental operations and resident services for properties in Arua.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arua Rental Property Intelligence",
    description:
      "Clear rental operations and resident services for properties in Arua.",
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
  icons: { icon: "/favicon.ico" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: "#1e3a8a",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
