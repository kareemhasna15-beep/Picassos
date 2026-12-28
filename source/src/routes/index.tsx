import { createFileRoute, Link } from "@tanstack/react-router";
import { MENU, colorOf, findItem } from "../data/menu";
import { SITE } from "../data/site";
import { money } from "../lib/cart";
import { asset } from "../lib/asset";
import { Band, Footer, Header, OrderBar } from "../components/site/chrome";
import { CheesePull } from "../components/site/cheese-pull";

export const Route = createFileRoute("/")({ component: Home });

const WALL = [
  "pepperoni-pizza",
  "bbq-chicken-pizza",
  "fettuccine-chicken-alfredo",
  "dynamite-shrimp-pizza",
  "chicken-tacos",
  "meat-lovers-pizza",
  "spaghetti-marinara",
  "margherita-pizza",
].flatMap((id) => findItem(id) ?? []);

const COVER: Record<string, string> = {
  appetizers: "chicken-wings",
  "giuseppe-pizza": "mexican-pizza",
  "picassos-pizza": "pepperoni-pizza",
  pasta: "spaghetti-marinara",
  mexican: "beef-tacos",
  salads: "chicken-caesar-salad",
  platters: "escalope-plate",
  drinks: "soft-drink",
};

function Home() {
  const pizzas = MENU.filter((c) => c.id.endsWith("pizza")).reduce((t, c) => t + c.items.length, 0);
  const own = findItem("make-your-own-pizza");
  return (
    <>
      <Header />
      <CheesePull />
      <main>
        <section className="hero">
          <div className="hero-paper" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="hero-in">
            <h1>
              Pizza worth <span>framing.</span>
            </h1>
            <p>Italian cuisine since 1992. Helaley, Saida.</p>
          </div>
          <div className="hero-cta">
            <Link to="/order" className="cta-order">
              Order now
            </Link>
            <a href="#visit" className="cta-find">
              Find us
            </a>
          </div>
          <div className="hero-plate">
            <img
              className="hero-pizza"
              src={asset("img/pizza.webp")}
              srcSet={`${asset("img/pizza-s.webp")} 880w, ${asset("img/pizza.webp")} 1200w`}
              sizes="(max-width: 760px) 60vw, 54vw"
              alt="Pepperoni pizza with one slice being pulled away by strands of cheese"
              width={1200}
              height={1200}
              fetchPriority="high"
            />
            <img className="hero-slice" src={asset("img/slice.webp")} alt="" width={540} height={604} fetchPriority="high" />
          </div>
        </section>

        <div className="bands">
          <Band words={["Pizza", "Pasta", "Wings", "Tacos", "Burritos", "Salads"]} className="band-butter" />
          <Band words={["Italian cuisine", "Since 1992"]} className="band-leaf" />
        </div>

        <section className="wall" data-cheese>
          <div className="wrap wall-head">
            <h2>{pizzas} pizzas, four sizes each.</h2>
            <p>
              From a plain Margherita to Dynamite Shrimp, with pasta, wings and tacos hanging right next to them. Start with
              one of these.
            </p>
          </div>
          <ul className="rail" aria-label="Suggested dishes" tabIndex={0}>
            {WALL.map((i) => (
              <li key={i.id}>
                <Link to="/order" search={{ item: i.id }} className="framed">
                  <span className={`frame paper-${colorOf(i.id)}`}>
                    <img src={asset(`img/menu/${i.id}.webp`)} alt="" width={640} height={640} loading="lazy" />
                  </span>
                  <span className="placard">
                    <strong>{i.name}</strong>
                    <span>{i.desc}</span>
                    <b>
                      {i.sizes ? "from " : ""}
                      {money(i.price)}
                    </b>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rooms" data-cheese>
          <div className="wrap">
            <h2>The whole menu</h2>
            <div className="room-grid">
              {MENU.map((c) => (
                <Link key={c.id} to="/order" hash={c.id} className={`room room-${c.id} paper-${c.color}`}>
                  <span className="room-text">
                    <strong>{c.name}</strong>
                    <span>
                      {c.items.length} {c.items.length === 1 ? "item" : "items"}, from{" "}
                      {money(Math.min(...c.items.map((i) => i.price)))}
                    </span>
                  </span>
                  <img src={asset(`img/menu/${COVER[c.id]}.webp`)} alt="" width={640} height={640} loading="lazy" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {own && (
          <section className="own" data-cheese>
            <div className="wrap own-in">
              <div className="own-pic">
                <img
                  src={asset("img/menu/make-your-own-pizza.webp")}
                  alt="A pizza in four quarters: vegetables, pepperoni, mortadella and hotdog"
                  width={640}
                  height={640}
                  loading="lazy"
                />
              </div>
              <div>
                <h2>Paint your own.</h2>
                <p>
                  Vegetables, pepperoni, mortadella, hotdog or sausage. You choose what goes on, we bring the tomato sauce and
                  mozzarella.
                </p>
                <Link to="/order" search={{ item: own.id }} className="cta-own">
                  Build a pizza from {money(own.price)}
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className="how" data-cheese>
          <div className="wrap how-in">
            <h2>Ordering takes a minute.</h2>
            <ol>
              <li>
                <strong>Fill your order</strong>
                <span>Choose sizes, cheese crust and extras. The total updates as you go.</span>
              </li>
              <li>
                <strong>{SITE.delivery ? "Pickup or delivery" : "Leave your name"}</strong>
                <span>Add your name and number{SITE.delivery ? ", and your address if we're coming to you" : ""}.</span>
              </li>
              <li>
                <strong>Send it on WhatsApp</strong>
                <span>The order is written for you. Press send and Picasso's confirms it in the chat.</span>
              </li>
            </ol>
          </div>
        </section>

        <section className="visit" id="visit" data-cheese>
          <div className="wrap visit-in">
            <figure>
              <img
                src={asset("img/pizza-room.webp")}
                alt="A slice lifted from a cheese pizza at Picasso's"
                width={590}
                height={400}
                loading="lazy"
              />
            </figure>
            <div>
              <h2>Come see it in person.</h2>
              <dl>
                <div>
                  <dt>Address</dt>
                  <dd>{SITE.address}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
                  </dd>
                </div>
                <div>
                  <dt>Hours</dt>
                  <dd>{SITE.hours}</dd>
                </div>
              </dl>
              <a className="cta-map" href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
            </div>
          </div>
        </section>
        <div className="landing" aria-hidden="true">
          <div className="landing-plate" data-cheese-end />
        </div>
      </main>
      <Footer />
      <OrderBar prompt />
    </>
  );
}
