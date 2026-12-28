# Picasso's Pizza

Website for Picasso's Pizza in Helaley, Saida: a landing page, the full menu with prices, and ordering through WhatsApp.

There is no backend. The cart lives in the visitor's browser, and checkout opens WhatsApp with the order already written out.

Live at https://kareemhasna15-beep.github.io/Picassos/

## How this repository is laid out

- `source/` is the site you edit.
- `index.html`, `order.html`, `assets/`, `img/` and `fonts/` in the top folder are the finished site. GitHub Pages publishes these. They are generated, so do not edit them by hand.

## Edit and publish

Needs Node 22.12 or newer.

```bash
cd source
npm install
npm run dev      # local preview while editing
npm run pages    # rebuild the finished site in the top folder
```

Then commit and push. GitHub Pages updates within a minute or two.

## Use another address

**Your own domain on Vercel:** import this repository and deploy. `vercel.json` already has the settings.

**Any other host:** run `npm run build` inside `source` and upload `source/dist/client` to the root of the domain.

After changing the address, set `url` in `source/src/data/site.ts`. The WhatsApp share preview uses it.

## Change things

| What | Where |
| --- | --- |
| Phone, WhatsApp number, address, hours, delivery on or off | `source/src/data/site.ts` |
| Dishes, prices, sizes and extras | `source/src/data/menu.ts` |
| Dish photos | `source/public/img/menu/` (`name.webp` at 640px and `name-s.webp` at 340px) |
| Landing page | `source/src/routes/index.tsx` |
| Order page | `source/src/routes/order.tsx` |
| Colours and layout | `source/src/site.css` |

## Credits

Food photos in `source/public/img/menu`, `pizza.webp`, `slice.webp`, `toppings.webp` and `og.jpg` are AI-generated illustrations. The cheese strands (`cheese.webp`, `cheese-roots.webp`) are drawn by `source/scripts/cheese.py`. Fonts are Dela Gothic One and Schibsted Grotesk, both under the SIL Open Font License (see `source/public/fonts`).
