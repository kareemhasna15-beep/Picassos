# Picasso's Pizza

Website for Picasso's Pizza in Helaley, Saida: a landing page, the full menu with prices, and ordering through WhatsApp.

There is no backend. The cart lives in the visitor's browser, and checkout opens WhatsApp with the order already written out.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev      # local preview while editing
npm run build    # finished static site in dist/client
```

## Put it online

**Vercel:** import this repository and deploy. `vercel.json` already has the settings.

**Any other host:** run `npm run build` and upload `dist/client`. The site expects to sit at the root of a domain, so a GitHub Pages address like `name.github.io/Picassos/` needs a custom domain.

After choosing the final domain, set `url` in `src/data/site.ts`. The WhatsApp share preview uses it.

## Change things

| What | Where |
| --- | --- |
| Phone, WhatsApp number, address, hours, delivery on or off | `src/data/site.ts` |
| Dishes, prices, sizes and extras | `src/data/menu.ts` |
| Dish photos | `public/img/menu/` (`name.webp` at 640px and `name-s.webp` at 340px) |
| Landing page | `src/routes/index.tsx` |
| Order page | `src/routes/order.tsx` |
| Colours and layout | `src/site.css` |

## Credits

Food photos in `public/img/menu`, `hero.webp`, `hero-m.webp` and `og.jpg` are AI-generated illustrations. Fonts are Dela Gothic One and Schibsted Grotesk, both under the SIL Open Font License (see `public/fonts`).
