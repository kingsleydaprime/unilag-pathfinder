import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const title = "UNILAG Pathfinder";
const description = "Dijkstra's algorithm on a custom map of the UNILAG campus. Pick two points and watch it find the shortest path.";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["Dijkstra's algorithm", "shortest path", "pathfinding", "UNILAG", "University of Lagos", "campus map"],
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
