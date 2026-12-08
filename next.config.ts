import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// La barra de comentarios de Vercel solo aparece en los previews.
const isPreview = process.env.VERCEL_ENV === "preview";

function directive(name: string, sources: string[], previewSources: string[] = []): string {
  return [name, ...sources, ...(isPreview ? previewSources : [])].join(" ");
}

// Sin nonces a propósito: obligarían a renderizar cada página en el servidor y el sitio es estático.
// Por eso script-src necesita 'unsafe-inline' (Next inserta scripts en línea en el HTML).
const csp = [
  "default-src 'self'",
  directive("script-src", ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])], ["https://vercel.live"]),
  directive("style-src", ["'self'", "'unsafe-inline'"], ["https://vercel.live"]),
  directive("img-src", ["'self'", "data:", "blob:"], ["https://vercel.live", "https://vercel.com"]),
  directive("font-src", ["'self'"], ["https://vercel.live", "https://assets.vercel.com"]),
  directive("connect-src", ["'self'"], ["https://vercel.live", "wss://ws-us3.pusher.com"]),
  isPreview ? "frame-src https://vercel.live" : "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
