import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import siteCss from "../site.css?url";
import { SITE } from "../data/site";
import { asset } from "../lib/asset";
import { CartProvider } from "../lib/cart";

const TITLE = "Picasso's Pizza, Saida | Italian cuisine since 1992";
const DESCRIPTION =
  "Pizza, pasta, wings and tacos in Helaley, Saida. See the full menu with prices and order on WhatsApp for pickup or delivery.";
// WhatsApp and Instagram previews need a full URL for the share image.
const SHARE_IMAGE = `${SITE.url}/img/og.jpg`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#C4202E" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: SHARE_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SHARE_IMAGE },
    ],
    links: [
      { rel: "preload", href: asset("fonts/dela.woff2"), as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
      { rel: "stylesheet", href: siteCss },
      { rel: "icon", href: asset("img/favicon.svg") },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: SITE.name,
          servesCuisine: "Italian",
          telephone: `+${SITE.whatsapp}`,
          foundingDate: "1992",
          image: SHARE_IMAGE,
          hasMenu: `${SITE.url}/order`,
          address: { "@type": "PostalAddress", streetAddress: "Helaley", addressLocality: "Saida", addressCountry: "LB" },
          geo: { "@type": "GeoCoordinates", latitude: 33.5570691, longitude: 35.372948 },
        }),
      },
    ],
  }),
  shellComponent: Shell,
  component: () => (
    <CartProvider>
      <Outlet />
    </CartProvider>
  ),
  notFoundComponent: NotFound,
  errorComponent: Failed,
});

function Shell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <main className="oops">
      <h1>That slice is gone.</h1>
      <p>This page does not exist, but the menu does.</p>
      <Link to="/order" className="cta-order">
        See the menu
      </Link>
    </main>
  );
}

function Failed({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="oops">
      <h1>This page did not load.</h1>
      <p>Try again, or call us on {SITE.phoneDisplay} to order.</p>
      <button
        type="button"
        className="cta-order"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </main>
  );
}
