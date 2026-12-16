import "./globals.css";

export const metadata = {
  title: "Nihao Melat | Import and export consultancy",
  description:
    "Sourcing, inspection, freight, customs and duties for importers and exporters moving goods between Asia, Europe and Africa.",
  openGraph: {
    title: "Nihao Melat | Import and export consultancy",
    description: "From factory floor to your door. One accountable trade desk in Warsaw.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-type="service">
      <head>
        <meta name="page-type" content="service" />
        <meta name="site-kind" content="other" />
        <meta name="theme-color" content="#eeeeee" />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href="/fonts/aime-600.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/aime-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
