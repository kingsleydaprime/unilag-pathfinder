import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const title = "UNILAG Pathfinder";
const description = "Find the shortest walk between any two points on the UNILAG campus, and watch the search happen.";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["UNILAG", "University of Lagos", "campus map", "walking directions", "Dijkstra"],
  openGraph: {
    title,
    description,
    url: "https://unilag-pathfinder.vercel.app",
    siteName: title,
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#eef4ef", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
