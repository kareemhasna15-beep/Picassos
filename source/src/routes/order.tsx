import { createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MENU, findItem } from "../data/menu";
import { money } from "../lib/cart";
import { asset } from "../lib/asset";
import { Footer, Header, OrderBar } from "../components/site/chrome";
import { Close, Plus, Search } from "../components/site/icons";
import { ItemSheet } from "../components/site/item-sheet";
import { ModeToggle } from "../components/site/mode-toggle";

export const Route = createFileRoute("/order")({
  validateSearch: (s: Record<string, unknown>): { item?: string } =>
    typeof s.item === "string" ? { item: s.item } : {},
  head: () => ({
    meta: [
      { title: "Order online | Picasso's Pizza, Saida" },
      { name: "description", content: "See the full Picasso's Pizza menu with prices and send your order on WhatsApp." },
    ],
  }),
  component: Order,
});

function Order() {
  const { item: itemId } = Route.useSearch();
  const navigate = useNavigate({ from: "/order" });
  const [q, setQ] = useState("");
  const [active, setActive] = useState(MENU[0].id);
  const tabs = useRef<HTMLDivElement>(null);
  // The page is built as static HTML, so ?item= is only read once it is running in the browser.
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  const item = live && itemId ? findItem(itemId) : undefined;
  const term = q.trim().toLowerCase();
  const shown = MENU.map((c) => ({
    ...c,
    items: term ? c.items.filter((i) => `${i.name} ${i.desc} ${c.name}`.toLowerCase().includes(term)) : c.items,
  })).filter((c) => c.items.length);

  const open = (id?: string) =>
    navigate({ search: id ? { item: id } : {}, replace: !id, resetScroll: false, hashScrollIntoView: false });

  // Jumping to a category always shows it, even if a search was hiding it.
  const hash = useLocation({ select: (l) => l.hash });
  useEffect(() => {
    if (!hash) return;
    setQ("");
    const id = window.setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 60);
    return () => window.clearTimeout(id);
  }, [hash]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    document.querySelectorAll(".cat").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [term]);

  useEffect(() => {
    const row = tabs.current;
    const tab = row?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  return (
    <>
      <Header solid />
      <main className="order">
        <div className="wrap order-head">
          <h1>What are you having?</h1>
          <div className="order-tools">
            <ModeToggle />
            <label className="search">
              <Search />
              <input
                type="search"
                placeholder="Search the menu"
                aria-label="Search the menu"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {q && (
                <button type="button" onClick={() => setQ("")} aria-label="Clear search">
                  <Close width={18} height={18} />
                </button>
              )}
            </label>
          </div>
        </div>

        <nav className="tabs" aria-label="Menu categories">
          <div className="tabs-row" ref={tabs}>
            {shown.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                data-cat={c.id}
                aria-current={active === c.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  document.getElementById(c.id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
                }}
              >
                {c.name}
              </a>
            ))}
          </div>
        </nav>

        <div className="wrap cats">
          {shown.length === 0 && (
            <p className="none">Nothing matches "{q}". Try a topping or a dish, like shrimp, chicken or tacos.</p>
          )}
          {shown.map((c) => (
            <section key={c.id} id={c.id} className="cat" aria-labelledby={`h-${c.id}`}>
              <h2 id={`h-${c.id}`}>{c.name}</h2>
              <div className="grid">
                {c.items.map((i) => (
                  <button type="button" key={i.id} className="dish" onClick={() => open(i.id)}>
                    <span className={`dish-pic paper-${c.color}`}>
                      <img
                        src={asset(`img/menu/${i.id}-s.webp`)}
                        srcSet={`${asset(`img/menu/${i.id}-s.webp`)} 340w, ${asset(`img/menu/${i.id}.webp`)} 640w`}
                        sizes="(max-width: 760px) 46vw, 280px"
                        alt=""
                        width={340}
                        height={340}
                        loading="lazy"
                      />
                      <span className="dish-add">
                        <Plus />
                      </span>
                    </span>
                    <span className="dish-name">{i.name}</span>
                    {i.desc && <span className="dish-desc">{i.desc}</span>}
                    <span className="dish-price">
                      {i.sizes ? "from " : ""}
                      {money(i.price)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
      <OrderBar />
      {item && <ItemSheet key={item.id} item={item} onClose={() => open()} />}
    </>
  );
}
