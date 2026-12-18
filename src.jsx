import React, { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
function saved(key, initial) {
  const [v, set] = use(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  }, [v]);
  return [v, set];
}
createRoot(document.getElementById("root")).render(<App />);
import {
  AudioLines,
  ShoppingBag,
  ArrowUpRight,
  Plus,
  Minus,
  X,
  ArrowRight,
  Search,
  Check,
} from "lucide-react";
const products = [
  [1, "Tempo One", "Watches", 179],
  [2, "Instant Mini", "Cameras", 129],
  [3, "Studio Pro", "Audio", 249],
  [7, "Canvas 11", "Computing", 649],
  [6, "Pulse Buds", "Audio", 89],
  [8, "Book Air", "Computing", 1199],
  [0, "Arc Wireless", "Audio", 199],
];
const price = (n) => "$" + n.toLocaleString("en-US");
function App() {
  const [bag, set] = saved("current.bag", {}),
    [cat, category] = use("All"),
    [q, query] = use(""),
    [page, show] = use(null),
    [order, sort] = use("Featured");
  const list = products
    .filter(
      ([i, n, c]) =>
        (cat === "All" || cat === c) &&
        (n + " " + c).toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      order === "Featured"
        ? 0
        : (a[3] - b[3]) * (order === "Lowest price" ? 1 : -1),
    );
  const items = products.filter(([i]) => bag[i] > 0),
    total = items.reduce((s, [i, , , p]) => s + p * bag[i], 0);
  function change(i, n) {
    set({ ...bag, [i]: Math.max(0, (bag[i] || 0) + n) });
    show("Your bag");
  }
  useEffect(() => {
    const f = (e) => {
      if (e.key === "Escape") show(null);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  return (
    <main>
      <header>
        <strong>
          <AudioLines size={30} /> current
        </strong>
        <label>
          <Search size={17} />
          <input
            type="search"
            placeholder="Search products"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </label>
        <button className="bag" onClick={() => show("Your bag")}>
          <ShoppingBag size={17} /> Bag (
          {Object.values(bag).reduce((a, b) => a + b, 0)})
        </button>
      </header>
      {!q && (
        <section>
          <small>01 / 07　•　AUDIO</small>
          <h1>
            Turn up
            <br />
            the quiet.
          </h1>
          <p>Arc Wireless　 /　 $199</p>
          <button className="bag" onClick={() => change(0, 1)}>
            Add to bag <ArrowUpRight size={17} />
          </button>
        </section>
      )}
      <nav>
        <h2>{q ? "Results" : "Shop all"}</h2>
        <select
          aria-label="Sort"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          {["Featured", "Lowest price", "Highest price"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </nav>
      <div className="cats">
        {["All", ...new Set(products.map((p) => p[2]))].map((t) => (
          <button
            key={t}
            className={cat === t ? "bag" : ""}
            onClick={() => category(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <article>
        {list.map(([i, n, c, p]) => (
          <div key={i}>
            <img src={"img/" + i + ".jpg"} alt={n} />
            <button aria-label={"Add " + n} onClick={() => change(i, 1)}>
              <Plus />
            </button>
            <small>{c}</small>
            <nav>
              <b>{n}</b>
              {price(p)}
            </nav>
          </div>
        ))}
      </article>
      {!list.length && (
        <p>
          No products found.{" "}
          <button
            onClick={() => {
              query("");
              category("All");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      <footer>Current　/　Store demo · Sample products and prices</footer>
      {page && (
        <div className="mask" onClick={() => show(null)}>
          <aside
            role="dialog"
            aria-label={page}
            onClick={(e) => e.stopPropagation()}
          >
            <nav>
              <h2>{page}</h2>
              <button aria-label="Close" onClick={() => show(null)}>
                <X />
              </button>
            </nav>
            {page === "Your bag" &&
              (!items.length ? (
                <p>Your bag is empty.</p>
              ) : (
                items.map(([i, n, c, p]) => (
                  <div key={i} className="row">
                    <img alt="" src={"img/" + i + ".jpg"} />
                    <div>
                      <b>{n}</b>
                      <nav>
                        <button
                          aria-label="Decrease"
                          onClick={() => change(i, -1)}
                        >
                          <Minus size={16} />
                        </button>
                        {bag[i]}
                        <button
                          aria-label="Increase"
                          onClick={() => change(i, 1)}
                        >
                          <Plus size={16} />
                        </button>
                      </nav>
                    </div>
                    <b>{price(p * bag[i])}</b>
                  </div>
                ))
              ))}
            {total > 0 && (
              <>
                <nav>
                  <b>Total</b>
                  <b>{price(total)}</b>
                </nav>
                {page === "Your bag" ? (
                  <button className="bag" onClick={() => show("Checkout")}>
                    Checkout <ArrowRight />
                  </button>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      set({});
                      show("Demo complete");
                    }}
                  >
                    <p>Test data only. No charges or deliveries.</p>
                    <input
                      required
                      aria-label="Name"
                      placeholder="Sample name"
                      maxLength="70"
                      pattern=".*\S.*"
                    />
                    <input
                      required
                      type="email"
                      placeholder="name@example.com"
                    />
                    <select aria-label="Delivery">
                      <option>Standard delivery · Free</option>
                      <option>Store pickup · Free</option>
                    </select>
                    <button className="bag">Place demo order</button>
                  </form>
                )}
              </>
            )}
            {page === "Demo complete" && (
              <>
                <Check size={44} />
                <p>Order simulated. No payment was taken.</p>
                <button className="bag" onClick={() => show(null)}>
                  Continue shopping
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
