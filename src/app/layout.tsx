import type { Metadata, Viewport } from "next";
import { Archivo_Black, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles.css";
import { PortfolioProvider } from "@/context/PortfolioContext";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = "https://harsharma.online";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6e7e9" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Harsh — .NET Developer Portfolio",
  description:
    "Harsh is a .NET Developer building efficient, scalable web applications with C#, .NET, MySQL and Next.js. See selected work, skills and certification.",
  authors: [{ name: "Harsh" }],
  keywords: ["Harsh", ".NET Developer", "C#", "MySQL", "Next.js", "Full Stack Developer", "Portfolio"],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Harsh — .NET Developer Portfolio",
    description:
      "Harsh is a .NET Developer building efficient, scalable web applications with C#, .NET, MySQL and Next.js.",
    url: SITE_URL,
    siteName: "Harsh Portfolio",
    type: "website",
    images: [
      {
        url: "/harsh-portrait.webp",
        width: 960,
        height: 960,
        alt: "Harsh — .NET Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Harsh — .NET Developer Portfolio",
    description:
      "Harsh is a .NET Developer building efficient, scalable web applications with C#, .NET, MySQL and Next.js.",
    images: ["/harsh-portrait.webp"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Harsh",
  jobTitle: ".NET Developer",
  url: SITE_URL,
  email: "mailto:hs9675873737@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Rampur",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
  },
  knowsAbout: ["C#", ".NET", "ASP.NET Core", "MySQL", "Next.js", "HTML", "CSS", "Git"],
  sameAs: [
    "https://github.com/Harsharma96",
    "https://www.linkedin.com/in/harsh-sharma-65382a24a/",
    "https://x.com/HarshDot_",
    "https://peerlist.io/harsharma",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-accent="sunset"
      suppressHydrationWarning
      className={`dark ${archivoBlack.variable} ${jetbrainsMono.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("harsh_theme");if(t==="light"){document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");}document.documentElement.dataset.accent="sunset";}catch(e){}})();`,
          }}
        />
        <link
          rel="preload"
          as="image"
          type="image/webp"
          imageSrcSet="/harsh-portrait-280.webp 280w, /harsh-portrait-480.webp 480w, /harsh-portrait-720.webp 720w, /harsh-portrait.webp 960w"
          imageSizes="(max-width: 479px) 152px, (max-width: 639px) 180px, (max-width: 1023px) 48vw, 460px"
          fetchPriority="high"
        />
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Summary" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-foreground selection:text-background">
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
