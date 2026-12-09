"use client";

import { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { attachRackMotion } from "./rack-motion";
import GlassSurface from "./react-bits/GlassSurface";
import FlexCarousel from "./react-bits/FlexCarousel";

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
const featuredProducts = [products[1], products[0], products[8], products[2], products[3]];
const featuredSlides = featuredProducts.map(item => ({
  src: `/cruise/${item.id}-feature.webp`,
  alt: `${item.name} in ${item.color}`,
  title: item.name,
}));

function Icon({ name }: { name: "bag" | "left" | "right" | "close" | "home" | "rack" | "grid" }) {
  const paths = {
    bag: "M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3",
    left: "m14 6-6 6 6 6",
    right: "m10 6 6 6-6 6",
    close: "m6 6 12 12M18 6 6 18",
    home: "m3 10 9-7 9 7v10H3Zm6 10v-6h6v6",
    rack: "M10 7a2 2 0 1 1 4 0c0 1-2 2-2 3v1m0 0-8 5a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2Z",
    grid: "M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z",
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const rotationInterval = 4;

function FeaturedCarousel({ onQuickShop, dialogOpen }: {
  onQuickShop: (item: Product) => void;
  dialogOpen: boolean;
}) {
  const [ready, setReady] = useState(false);
  const fallback = useRef<HTMLDivElement>(null);
  const autoplay = !dialogOpen;

  useEffect(() => {
    const track = fallback.current;
    if (ready || !autoplay || !track || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.intersectionRatio < .5) return;
      timer = window.setInterval(() => {
        if (motion.matches || document.hidden || track.matches(":hover, :active, :focus-within")) return;
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
        const distance = (track.firstElementChild?.getBoundingClientRect().width ?? track.clientWidth) + 12;
        track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + distance, behavior: atEnd ? "instant" : "smooth" });
      }, rotationInterval * 1000);
    }, { threshold: .5 });
    observer.observe(track);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [autoplay, ready]);

  return (
    <div className="featured-stage">
      <div className="featured-webgl" aria-hidden={!ready} inert={!ready}>
        <FlexCarousel items={featuredSlides} preset="ribbon" intro="none" cardHeight={0.91}
          gap={16} radius={12} bend={0.25} dispersion={0.22} squeeze={0.07}
          captions={false} captureWheel={false} focusOnClick={false}
          autoplay={autoplay} interval={rotationInterval} onReady={setReady}
          onSelect={index => onQuickShop(featuredProducts[index])} />
      </div>
      {!ready && <div className="featured-fallback" ref={fallback} role="group" aria-label="Featured products">
        {featuredProducts.map((item, index) => (
          <button type="button" key={item.id} aria-label={`Quick shop ${item.name}`} onClick={() => onQuickShop(item)}>
            <img src={featuredSlides[index].src} alt={featuredSlides[index].alt} width="560" height="680" fetchPriority={index === 0 ? "high" : "auto"} />
          </button>
        ))}
      </div>}
      <h1 id="hero-title">Denim in rotation</h1>
    </div>
  );
}

const mobileDestinations = [
  { id: "home", label: "Home", icon: "home" },
  { id: "collection", label: "Arrivals", icon: "rack" },
  { id: "all-styles", label: "Shop", icon: "grid" },
] as const;

function MobileTabs({ mobile, glassReady, count, openBag }: {
  mobile: boolean;
  glassReady: boolean;
  count: number;
  openBag: () => void;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!mobile) return;
    const update = () => {
      const visible = mobileDestinations.findLastIndex(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 110);
      setCurrent(Math.max(0, visible));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [mobile]);

  return createElement(mobile && glassReady ? "liquid-glass" : "div", {
    className: "shop-glass-scene mobile-tabs-scene",
    ...(mobile && glassReady ? { backdrop: "/cruise/mobile-tab-glass.webp" } : {}),
  },
    <nav className="mobile-tabs-layout" aria-label="Mobile shop navigation">
      <div className="mobile-tabs" {...{ glass: "" }}>
        <span className="mobile-tab-indicator" aria-hidden="true" style={{ translate: `${100 * current}% 0` }} {...{ glass: "" }} />
        {mobileDestinations.map(({ id, label, icon }, index) => (
          <a href={`#${id}`} key={id} aria-current={current === index ? "location" : undefined}>
            <Icon name={icon} /><span>{label}</span>
          </a>
        ))}
      </div>
      <button className="mobile-bag-tab" type="button" {...{ glass: "" }} aria-label={`Shopping bag, ${count} items`} onClick={openBag}>
        <span className="mobile-bag-icon"><Icon name="bag" />{count > 0 && <span className="mobile-bag-count" aria-hidden="true">{count}</span>}</span>
        <span>Bag</span>
      </button>
    </nav>,
  );
}

function ClothingRack({ items, onQuickShop }: { items: readonly Product[]; onQuickShop: (item: Product) => void }) {
  const initialIndex = items.length > 3 ? 2 : Math.min(1, items.length - 1);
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

function ProductCard({ item, glassReady, onQuickShop }: {
  item: Product;
  glassReady: boolean;
  onQuickShop: (item: Product) => void;
}) {
  const card = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  const backdrop = `/cruise/${item.id}-card.webp`;
  const useRefraction = glassReady && inView;

  useEffect(() => {
    if (!glassReady || !card.current) return;
    // Each upgraded card owns a WebGL context. Release it as the card scrolls away.
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .35), { threshold: .35 });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, [glassReady]);

  const summary = (
    <span className="product-summary liquid-glass" {...(useRefraction ? { glass: "" } : {})}>
      <strong>{item.name}</strong>
      <span className="amount">{currency.format(item.price)}</span>
      <span>{item.color}</span>
    </span>
  );

  return (
    <button ref={card} type="button" className="product-card" onClick={() => onQuickShop(item)}>
      {createElement(useRefraction ? "liquid-glass" : "span", {
        className: "product-scene",
        ...(useRefraction ? { backdrop } : {}),
      },
        <img className="product-photo" src={backdrop} alt="" width="560" height="880" loading="lazy" />,
        summary,
      )}
    </button>
  );
}

export default function Storefront() {
  const [category, setCategory] = useState<Category>("All");
  const [product, setProduct] = useState<Product>(products[0]);
  const [size, setSize] = useState("");
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagReady, setBagReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [glassReady, setGlassReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 699.98px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window && "ResizeObserver" in window && "customElements" in window)) return;
    const reducedTransparency = window.matchMedia("(prefers-reduced-transparency: reduce)");
    let mounted = true;

    async function loadGlass() {
      if (reducedTransparency.matches) {
        setGlassReady(false);
        return;
      }
      try {
        await import("@zerowing/liquid-glass");
        if (mounted) setGlassReady(!reducedTransparency.matches);
      } catch { /* Keep the CSS glass if the enhancement cannot load. */ }
    }

    void loadGlass();
    reducedTransparency.addEventListener("change", loadGlass);
    return () => {
      mounted = false;
      reducedTransparency.removeEventListener("change", loadGlass);
    };
  }, []);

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
  const desktopGlass = glassReady && !mobile;

  return (
    <>
      <header className="site-header">
        <a className="wordmark mobile-wordmark" href="#home"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a>
        {createElement(desktopGlass ? "liquid-glass" : "div", {
          className: "shop-glass-scene desktop-nav-scene",
          ...(desktopGlass ? { backdrop: "/cruise/tab-glass.webp", dim: ".24" } : {}),
        },
          <div className="header-panes">
            <div className="header-pill" {...{ glass: "" }}>
              <a className="wordmark" href="#home"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a>
              <nav id="shop-navigation" className="header-links" aria-label="Shop categories">
                {categories.map(option => (
                  <a key={option} href="#collection" aria-current={option === category ? "true" : undefined} onClick={() => setCategory(option)}>
                    {option === "All" ? "New arrivals" : option}
                  </a>
                ))}
              </nav>
            </div>
            <button type="button" className="icon-button bag-button" {...{ glass: "" }} aria-label={`Shopping bag, ${count} items`} onClick={() => setPanel("bag")}><Icon name="bag" /><span>{count}</span></button>
          </div>,
        )}
      </header>

      <main className="store">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <FeaturedCarousel onQuickShop={showProduct} dialogOpen={panel !== null} />
        </section>

        <section id="collection" className="collection" aria-labelledby="collection-title">
          <div className="collection-heading">
            <div className="collection-title">
              <h2 id="collection-title">New arrivals</h2>
              <a href="#all-styles">View products</a>
            </div>
            <div className="category-filter" role="group" aria-label="Filter by category">
              {categories.map(option => <button key={option} aria-pressed={option === category} onClick={() => setCategory(option)}>{option === "All" ? "All styles" : option}</button>)}
            </div>
          </div>
          <div className="rack-section" id="rack">
            <ClothingRack key={category} items={visible} onQuickShop={showProduct} />
          </div>
          <section className="catalog" id="all-styles" aria-labelledby="catalog-title">
            <h3 id="catalog-title">{category === "All" ? "Shop all styles" : `Shop ${category.toLowerCase()}`}</h3>
            <div className="product-grid">
              {visible.map(item => (
                <ProductCard key={item.id} item={item} glassReady={glassReady} onQuickShop={showProduct} />
              ))}
            </div>
          </section>
        </section>
      </main>

      <footer className="footer"><a className="wordmark" href="#"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a><a href="#">Back to top</a></footer>

      <MobileTabs mobile={mobile} glassReady={glassReady} count={count} openBag={() => setPanel("bag")} />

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
