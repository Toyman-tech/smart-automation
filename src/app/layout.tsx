import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Industrial IoT Predictive Maintenance | SCADA Dashboard",
  description:
    "Real-time industrial motor telemetry, remote SCADA control, and Isolation Forest predictive anomaly diagnostics.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('scada-theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    var root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-scada-bg font-sans text-slate-900 antialiased selection:bg-emerald-500/30 selection:text-emerald-900 dark:text-slate-100 dark:selection:text-emerald-200">
        <ThemeProvider>
          <div className="scada-grid-bg min-h-screen">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
