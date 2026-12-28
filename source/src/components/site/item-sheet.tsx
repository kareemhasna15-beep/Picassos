import { useState, type FormEvent } from "react";
import { colorOf, type MenuItem } from "../../data/menu";
import { money, unitPrice, useCart } from "../../lib/cart";
import { asset } from "../../lib/asset";
import { Minus, Plus } from "./icons";
import { Sheet } from "./sheet";

export function ItemSheet({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { add } = useCart();
  const [size, setSize] = useState(item.sizes?.[0]?.label);
  const [choice, setChoice] = useState(item.choice?.options[0]);
  const [extras, setExtras] = useState<string[]>([]);
  const [toppings, setToppings] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);
  const total = unitPrice(item, size, extras) * qty;
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function submit(e: FormEvent) {
    e.preventDefault();
    add({ id: item.id, qty, size, choice, extras, toppings, note: note.trim() || undefined });
    onClose();
  }

  return (
    <Sheet label={item.name} onClose={onClose} className="sheet-item">
      <form onSubmit={submit} className="item-form">
        <div className={`item-photo paper-${colorOf(item.id)}`}>
          <img src={asset(`img/menu/${item.id}.webp`)} alt={item.name} width={640} height={640} />
        </div>
        <div className="item-info">
          <h2>{item.name}</h2>
          {item.desc && <p className="item-desc">{item.desc}</p>}

          {item.sizes && (
            <fieldset>
              <legend>Size</legend>
              <div className="opts opts-size">
                {item.sizes.map((s) => (
                  <label key={s.label} className="opt">
                    <input type="radio" name="size" checked={size === s.label} onChange={() => setSize(s.label)} />
                    <span>
                      {s.label}
                      <b>{money(s.price)}</b>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {item.choice && (
            <fieldset>
              <legend>{item.choice.label}</legend>
              <div className="opts">
                {item.choice.options.map((o) => (
                  <label key={o} className="opt">
                    <input type="radio" name="choice" checked={choice === o} onChange={() => setChoice(o)} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {item.toppings && (
            <fieldset>
              <legend>{item.toppings.label}</legend>
              <div className="opts">
                {item.toppings.options.map((o) => (
                  <label key={o} className="opt">
                    <input
                      type="checkbox"
                      checked={toppings.includes(o)}
                      onChange={() => setToppings((t) => toggle(t, o))}
                    />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {item.extras && (
            <fieldset>
              <legend>Add</legend>
              <div className="opts">
                {item.extras.map((x) => (
                  <label key={x.label} className="opt">
                    <input
                      type="checkbox"
                      checked={extras.includes(x.label)}
                      onChange={() => setExtras((t) => toggle(t, x.label))}
                    />
                    <span>
                      {x.label}
                      <b>{x.price ? `+${money(x.price)}` : "Free"}</b>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label className="field">
            <span>Note for the kitchen (optional)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder="No onions, please" />
          </label>
        </div>
        <div className="item-bar">
          <div className="stepper">
            <button type="button" aria-label="One less" disabled={qty < 2} onClick={() => setQty((q) => q - 1)}>
              <Minus />
            </button>
            <output aria-live="polite">{qty}</output>
            <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(50, q + 1))}>
              <Plus />
            </button>
          </div>
          <button className="add-btn">
            Add to order <b>{money(total)}</b>
          </button>
        </div>
      </form>
    </Sheet>
  );
}
