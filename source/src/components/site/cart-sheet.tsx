import { useState, type FormEvent } from "react";
import { findItem } from "../../data/menu";
import { SITE } from "../../data/site";
import { asset } from "../../lib/asset";
import { lineDetails, lineTotal, money, orderMessage, useCart, type Customer } from "../../lib/cart";
import { Minus, Plus } from "./icons";
import { ModeToggle } from "./mode-toggle";
import { Sheet } from "./sheet";

export function CartSheet({ onClose }: { onClose: () => void }) {
  const { lines, total, mode, customer, setCustomer, setQty, clear } = useCart();
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const set = (k: keyof Customer) => (e: { target: { value: string } }) =>
    setCustomer({ ...customer, [k]: e.target.value });

  function send(e: FormEvent) {
    e.preventDefault();
    const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(orderMessage(lines, total, mode, customer))}`;
    setSentUrl(url);
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  }

  if (sentUrl) {
    return (
      <Sheet label="Order ready to send" onClose={onClose} className="sheet-cart">
        <div className="sent">
          <h2>One last tap.</h2>
          <p>
            Your order is written out in WhatsApp. Press send there, and Picasso's will reply to confirm it
            {mode === "delivery" ? " with the delivery fee and time." : " and tell you when to pick it up."}
          </p>
          <a className="wa-btn" href={sentUrl} target="_blank" rel="noopener noreferrer">
            Open WhatsApp again
          </a>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              clear();
              onClose();
            }}
          >
            I sent it, clear my order
          </button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet label="Your order" onClose={onClose} className="sheet-cart">
      <div className="cart">
        <h2>Your order</h2>
        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Nothing here yet. Pick something from the menu and it will show up here.</p>
            <button type="button" className="add-btn" onClick={onClose}>
              Back to the menu
            </button>
          </div>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => {
                const item = findItem(l.id);
                if (!item) return null;
                const d = lineDetails(l);
                return (
                  <li key={l.key}>
                    <img src={asset(`img/menu/${l.id}-s.webp`)} alt="" width={64} height={64} />
                    <div className="line-main">
                      <strong>{item.name}</strong>
                      {d && <span>{d}</span>}
                      {l.note && <span>Note: {l.note}</span>}
                      <div className="stepper stepper-s">
                        <button
                          type="button"
                          aria-label={l.qty > 1 ? `One less ${item.name}` : `Remove ${item.name}`}
                          onClick={() => setQty(l.key, l.qty - 1)}
                        >
                          <Minus width={16} height={16} />
                        </button>
                        <output>{l.qty}</output>
                        <button type="button" aria-label={`One more ${item.name}`} onClick={() => setQty(l.key, l.qty + 1)}>
                          <Plus width={16} height={16} />
                        </button>
                      </div>
                    </div>
                    <b className="line-price">{money(lineTotal(l))}</b>
                  </li>
                );
              })}
            </ul>
            <form onSubmit={send} className="checkout">
              <ModeToggle />
              <label className="field">
                <span>Name</span>
                <input required autoComplete="name" value={customer.name} onChange={set("name")} />
              </label>
              <label className="field">
                <span>Phone</span>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  minLength={7}
                  value={customer.phone}
                  onChange={set("phone")}
                />
              </label>
              {mode === "delivery" && (
                <label className="field">
                  <span>Delivery address</span>
                  <textarea
                    required
                    rows={2}
                    autoComplete="street-address"
                    placeholder="Street, building, floor"
                    value={customer.address}
                    onChange={set("address")}
                  />
                </label>
              )}
              <label className="field">
                <span>Anything else? (optional)</span>
                <input value={customer.note} onChange={set("note")} maxLength={200} />
              </label>
              <div className="total">
                <span>Total</span>
                <b>{money(total)}</b>
              </div>
              {mode === "delivery" && <p className="fine">The delivery fee is confirmed on WhatsApp.</p>}
              <button className="wa-btn">Send order on WhatsApp</button>
              <p className="fine">No online payment. You pay the restaurant directly.</p>
            </form>
          </>
        )}
      </div>
    </Sheet>
  );
}
