import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SITE } from "../../data/site";
import { MENU } from "../../data/menu";
import { money, useCart } from "../../lib/cart";
import { asset } from "../../lib/asset";
import { CartSheet } from "./cart-sheet";
import { Bars, Phone } from "./icons";
import { Sheet } from "./sheet";

export function Header({ solid = false }: { solid?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className={`top ${solid ? "top-solid" : ""}`}>
      <a className="chip" href={SITE.phoneHref}>
        <Phone width={19} height={19} />
        <span>Call</span>
      </a>
      <Link to="/" className="chip chip-logo" aria-label="Picasso's Pizza, home">
        <img src={asset("img/logo.webp")} alt="Picasso's, Italian cuisine since 1992" width={900} height={496} />
      </Link>
      <button type="button" className="chip chip-menu" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Bars />
      </button>
      {open && (
        <Sheet label="Navigation" onClose={close} className="sheet-nav">
          <nav aria-label="Main">
            <Link to="/order" onClick={close} className="nav-big">
              Order now
            </Link>
            {MENU.map((c) => (
              <Link key={c.id} to="/order" hash={c.id} onClick={close}>
                {c.name}
              </Link>
            ))}
            <Link to="/" hash="visit" onClick={close}>
              Find us
            </Link>
          </nav>
          <a className="nav-call" href={SITE.phoneHref}>
            Call {SITE.phoneDisplay}
          </a>
        </Sheet>
      )}
    </header>
  );
}

/** `prompt` keeps an "Order now" button in reach once the hero has scrolled away. */
export function OrderBar({ prompt = false }: { prompt?: boolean }) {
  const { count, total } = useCart();
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);
  useEffect(() => {
    const hero = prompt ? document.querySelector(".hero") : null;
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, [prompt]);
  return (
    <>
      {count === 0 && past && (
        <div className="order-bar">
          <Link to="/order">Order now</Link>
        </div>
      )}
      {count > 0 && (
        <div className="order-bar">
          <button type="button" onClick={() => setOpen(true)}>
            <span className="order-count">{count}</span>
            View order
            <b>{money(total)}</b>
          </button>
        </div>
      )}
      {open && <CartSheet onClose={() => setOpen(false)} />}
    </>
  );
}

export function Band({ words, className }: { words: string[]; className: string }) {
  const run = Array.from({ length: 4 }, () => words).flat();
  return (
    <div className={`band ${className}`} aria-hidden="true">
      <div className="band-run">
        {[0, 1].map((k) => (
          <span key={k}>
            {run.map((w, i) => (
              <i key={i}>{w}</i>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <Band words={["Picasso's Pizza", "Order now"]} className="band-foot" />
      <div className="wrap foot-in">
        <img src={asset("img/logo.webp")} alt="Picasso's" width={900} height={496} loading="lazy" />
        <nav aria-label="Footer">
          <Link to="/order">Order now</Link>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
            Directions
          </a>
          <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
        </nav>
        <p>Food photos are illustrative. Prices are in US dollars.</p>
      </div>
    </footer>
  );
}
