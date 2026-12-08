"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { attachRackMotion } from "./rack-motion";
import GlassSurface from "./react-bits/GlassSurface";

const products = [
  { id: "wide-jean", name: "Wide Leg Jean", category: "Denim", color: "Vintage Blue", price: 2990, sizes: ["28", "30", "32", "34", "36"], description: "Wide leg denim with a vintage wash and fading through the front." },
  { id: "indigo-jacket", name: "Zip Denim Jacket", category: "Jackets", color: "Dark Indigo", price: 3490, sizes: ["S", "M", "L", "XL"], description: "Dark indigo denim with a pointed collar, zip front and patch pockets." },
  { id: "wash-hoodie", name: "Washed Denim Hoodie", category: "Hoodies", color: "Washed Black", price: 3290, sizes: ["S", "M", "L", "XL"], description: "Washed black denim with a tonal graphic and a front pouch pocket." },
  { id: "ivory-jean", name: "Ivory Wide Leg Jean", category: "Denim", color: "Ivory", price: 2890, sizes: ["28", "30", "32", "34", "36"], description: "Ivory denim with a wide, straight silhouette." },
  { id: "embroidered-jean", name: "Embroidered Panel Jean", category: "Denim", color: "Dark Blue", price: 3590, sizes: ["28", "30", "32", "34", "36"], description: "Wide leg indigo denim with a patterned outer leg panel." },
  { id: "ombre-jean", name: "Ombre Wide Leg Jean", category: "Denim", color: "Charcoal Fade", price: 3190, sizes: ["28", "30", "32", "34", "36"], description: "Black denim that fades to grey down the leg." },
  { id: "relaxed-jean", name: "Relaxed Blue Jean", category: "Denim", color: "Mid Blue", price: 2890, sizes: ["28", "30", "32", "34", "36"], description: "Relaxed blue denim with fading across the hips and thighs." },
  { id: "olive-set", name: "Olive Denim Set", category: "Sets", color: "Washed Olive", price: 5490, sizes: ["S", "M", "L", "XL"], description: "A matching denim jacket and jeans with contrast graphics." },
  { id: "red-jacket", name: "Graphic Zip Jacket", category: "Jackets", color: "Washed Red", price: 3690, sizes: ["S", "M", "L", "XL"], description: "A washed red zip jacket with contrast lettering." },
  { id: "stripe-jean", name: "Side Stripe Jean", category: "Denim", color: "Faded Grey", price: 3290, sizes: ["28", "30", "32", "34", "36"], description: "Loose grey denim with contrast stripes at the outer seams." },
  { id: "panel-jacket", name: "Contrast Panel Jacket", category: "Jackets", color: "Black", price: 3890, sizes: ["S", "M", "L", "XL"], description: "Black outerwear with light front panels and sleeve details." },
] as const;

const categories = ["All", "Denim", "Jackets", "Hoodies", "Sets"] as const;
type Product = (typeof products)[number];
type Category = (typeof categories)[number];
type BagItem = { id: Product["id"]; size: string; quantity: number };
type Panel = "product" | "bag" | null;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function Icon({ name }: { name: "bag" | "left" | "right" | "close" | "menu" }) {
  const paths = {
    bag: "M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3",
    left: "m14 6-6 6 6 6",
    right: "m10 6 6 6-6 6",
    close: "m6 6 12 12M18 6 6 18",
    menu: "M4 6h16M4 12h16M4 18h16",
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function ClothingRack({ items, onQuickShop }: { items: readonly Product[]; onQuickShop: (item: Product) => void }) {
  const initialIndex = items.length > 1 ? 1 : 0;
  const [active, setActive] = useState(initialIndex);
  const rail = useRef<HTMLDivElement>(null);
  const motion = useRef<ReturnType<typeof attachRackMotion> | null>(null);
  const selected = items[active];

  useLayoutEffect(() => {
    const track = rail.current;
    if (!track) return;
    const controller = attachRackMotion(track, initialIndex, setActive);
    motion.current = controller;
    return () => {
      controller.dispose();
      motion.current = null;
    };
  }, [initialIndex]);

  function moveRack(index: number) {
    motion.current?.moveTo(index);
  }

  return (
    <div className="rack">
      <div className="rack-stage">
        <div className="rack-rod" aria-hidden="true" />
        <div className="rack-spotlight" aria-hidden="true" />
        <div
          ref={rail}
          className="rack-track"
          aria-label="Hanging garments"
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const track = event.currentTarget;
            const focusedIndex = Array.from(track.children).indexOf(event.target as HTMLElement);
            const next = (focusedIndex < 0 ? active : focusedIndex) + (event.key === "ArrowLeft" ? -1 : 1);
            const garment = track.children[next] as HTMLButtonElement | undefined;
            garment?.focus({ preventScroll: true });
            moveRack(next);
          }}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              className="rack-item"
              data-position={index < active ? "left" : index > active ? "right" : "center"}
              aria-label={`Quick shop ${item.name}, ${currency.format(item.price)}`}
              onFocus={event => {
                if (event.currentTarget.matches(":focus-visible")) moveRack(index);
              }}
              onClick={() => onQuickShop(item)}
            >
              <img src={`/cruise/${item.id}-hanging.webp`} alt="" width="420" height="520" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
        {items.length > 1 && <div className="rack-controls" role="group" aria-label="Rack controls">
          <button className="icon-button liquid-glass" aria-label="Previous garment" disabled={active === 0} onClick={() => moveRack(active - 1)}><Icon name="left" /></button>
          <button className="icon-button liquid-glass" aria-label="Next garment" disabled={active === items.length - 1} onClick={() => moveRack(active + 1)}><Icon name="right" /></button>
        </div>}
      </div>
      <GlassSurface className="rack-toolbar" width="100%" height="auto" borderRadius={16}
        distortionScale={-12} redOffset={0} greenOffset={1} blueOffset={2} backgroundOpacity={.16}>
        <div className="rack-caption" aria-live="polite" aria-atomic="true">
          <strong>{selected.name}</strong>
          <span>{selected.color} · <span className="amount">{currency.format(selected.price)}</span></span>
        </div>
        <button className="primary" onClick={() => onQuickShop(selected)}>Quick shop</button>
      </GlassSurface>
      {items.length > 1 && <p className="rack-help">Swipe or drag to browse</p>}
    </div>
  );
}

export default function Storefront() {
  const [category, setCategory] = useState<Category>("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const [product, setProduct] = useState<Product>(products[0]);
  const [size, setSize] = useState("");
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagReady, setBagReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("offform-bag");
      if (saved) {
        const entries: unknown = JSON.parse(saved);
        if (Array.isArray(entries)) {
          setBag(entries.filter((item): item is BagItem =>
            item && products.some(p => p.id === item.id && p.sizes.some(option => option === item.size))
            && Number.isSafeInteger(item.quantity) && item.quantity > 0
          ));
        }
      }
    } catch { /* The demo can run with a temporary bag. */ }
    setBagReady(true);
  }, []);

  useEffect(() => {
    if (!bagReady) return;
    try { localStorage.setItem("offform-bag", JSON.stringify(bag)); } catch { /* Storage is optional. */ }
  }, [bag, bagReady]);

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    if (!panel && dialog.current?.open) dialog.current.close();
  }, [panel]);

  function showProduct(item: Product) {
    setProduct(item);
    setSize("");
    setPanel("product");
  }

  function changeQuantity(id: Product["id"], option: string, amount: number) {
    setBag(items => {
      const existing = items.find(item => item.id === id && item.size === option);
      if (!existing) return amount > 0 ? [...items, { id, size: option, quantity: amount }] : items;
      return items.map(item => item === existing ? { ...item, quantity: item.quantity + amount } : item)
        .filter(item => item.quantity > 0);
    });
  }

  const count = bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bag.reduce((sum, item) => sum + (products.find(p => p.id === item.id)?.price ?? 0) * item.quantity, 0);
  const visible = products.filter(item => category === "All" || category === item.category);

  return (
    <>
      <header className="site-header" data-menu-open={menuOpen} onKeyDown={event => {
        if (event.key !== "Escape" || !menuOpen) return;
        setMenuOpen(false);
        if (menuToggle.current?.offsetWidth) menuToggle.current.focus();
      }}>
        <GlassSurface className="header-pill" width="100%" height="auto" borderRadius={40}
          borderWidth={.11} distortionScale={-18} redOffset={0} greenOffset={2} blueOffset={4} saturation={1.2} backgroundOpacity={.64}>
          <a className="wordmark" href="#" onClick={() => setMenuOpen(false)}><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a>
          <button ref={menuToggle} type="button" className="icon-button menu-toggle" aria-controls="shop-navigation"
            aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(open => !open)}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <nav id="shop-navigation" className="header-links" aria-label="Shop categories">
            {categories.map(option => (
              <a key={option} href="#collection" aria-current={option === category ? "true" : undefined} onClick={() => {
                setCategory(option);
                setMenuOpen(false);
              }}>
                {option === "All" ? "New arrivals" : option}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-button bag-button" aria-label={`Shopping bag, ${count} items`} onClick={() => {
              setMenuOpen(false);
              setPanel("bag");
            }}><Icon name="bag" /><span>{count}</span></button>
          </div>
        </GlassSurface>
      </header>

      <main className="store">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Denim in<br />rotation</h1>
            <p>Wide leg jeans, dark indigo jackets and washed layers.</p>
            <div className="hero-actions">
              <a className="primary" href="#collection" onClick={() => setCategory("Denim")}>Shop jeans</a>
              <a className="hero-secondary" href="#collection" onClick={() => setCategory("Jackets")}>Shop jackets</a>
            </div>
          </div>
          <div className="hero-media">
            <img src="/cruise/campaign-jacket.webp" alt="Side profile of a model in a dark indigo zip jacket" width="658" height="1100" fetchPriority="high" />
            <img src="/cruise/campaign-jeans.webp" alt="Wide leg blue denim styled with white sneakers" width="738" height="990" />
          </div>
        </section>

        <section id="collection" className="collection" aria-labelledby="collection-title">
          <div className="collection-heading">
            <div className="collection-title">
              <h2 id="collection-title">New arrivals</h2>
              <a href="#rack">Browse the rack</a>
            </div>
            <div className="category-filter" role="group" aria-label="Filter by category">
              {categories.map(option => <button key={option} aria-pressed={option === category} onClick={() => setCategory(option)}>{option === "All" ? "All styles" : option}</button>)}
            </div>
          </div>
          <div className="product-grid">
            {visible.map(item => (
              <button className="product-card" key={item.id} onClick={() => showProduct(item)}>
                <div className="product-photo">
                  <img src={`/cruise/${item.id}.webp`} alt="" width="560" height="680" loading="lazy" />
                </div>
                <div className="product-summary">
                  <strong>{item.name}</strong>
                  <span className="amount">{currency.format(item.price)}</span>
                  <span>{item.color}</span>
                </div>
              </button>
            ))}
          </div>
          <div className="rack-section" id="rack">
            <h3>On the rack</h3>
            <ClothingRack key={category} items={visible} onQuickShop={showProduct} />
          </div>
        </section>
      </main>

      <footer className="footer"><a className="wordmark" href="#"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a><a href="#">Back to top</a></footer>

      <dialog ref={dialog} className="drawer" aria-label={panel === "product" ? product.name : "Shopping bag"}
        onClose={() => setPanel(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="drawer-inner">
          <div className="drawer-top">{panel === "product" && <span className="eyebrow">{product.category}</span>}
            <button className="icon-button" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
          {panel === "product" && <>
            <img className="drawer-image" src={`/cruise/${product.id}.webp`} alt={`${product.name} in ${product.color}`} width="560" height="680" />
            <h2>{product.name}</h2><p className="price"><span className="amount">{currency.format(product.price)}</span> · {product.color}</p><p>{product.description}</p>
            <fieldset><legend>Select size</legend><div className="sizes">{product.sizes.map(option => <label key={option}><input type="radio" name="size" checked={size === option} onChange={() => setSize(option)} /><span>{option}</span></label>)}</div></fieldset>
            <button className="primary full" disabled={!size} onClick={() => { changeQuantity(product.id, size, 1); setPanel("bag"); }}>Add to bag</button>
          </>}
          {panel === "bag" && <>
            <h2>Your bag</h2>
            {bag.length === 0 ? <p>Your bag is empty.</p> : <ul className="bag-items">
              {bag.map(item => {
                const detail = products.find(candidate => candidate.id === item.id);
                if (!detail) return null;
                return <li key={item.id + item.size}>
                  <img src={`/cruise/${item.id}.webp`} alt="" width="76" height="76" />
                  <div><strong>{detail.name}</strong><p>Size {item.size} · <span className="amount">{currency.format(detail.price)}</span></p>
                    <div className="quantity"><button aria-label={`Decrease quantity of ${detail.name}, size ${item.size}`} onClick={() => changeQuantity(item.id, item.size, -1)}>−</button><output>{item.quantity}</output><button aria-label={`Increase quantity of ${detail.name}, size ${item.size}`} onClick={() => changeQuantity(item.id, item.size, 1)}>+</button></div>
                  </div>
                </li>;
              })}
            </ul>}
            {!!count && <p className="subtotal"><strong>Subtotal</strong><strong className="amount">{currency.format(subtotal)}</strong></p>}
            <button className="primary full" onClick={() => dialog.current?.close()}>Continue shopping</button>
          </>}
        </div>
      </dialog>
    </>
  );
}
