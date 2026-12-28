import { SITE } from "../../data/site";
import { useCart } from "../../lib/cart";

export function ModeToggle() {
  const { mode, setMode } = useCart();
  if (!SITE.delivery) return null;
  return (
    <div className="mode" role="group" aria-label="Pickup or delivery">
      {(["pickup", "delivery"] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
          {m === "pickup" ? "Pickup" : "Delivery"}
        </button>
      ))}
    </div>
  );
}
