"use client";

import { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { attachRackMotion } from "./rack-motion";
import { categories, currency, productImage, products, type Category, type Product } from "./catalog";
import { CatalogView, CategoryFilter } from "./catalog-view";
import { useShop } from "./shop-state";

const FlexCarousel = dynamic(() => import("./react-bits/FlexCarousel"), { ssr: false });
const featuredProducts = products.filter(item => item.directory || item.id === "wide-jean" || item.id === "wash-hoodie");
const featuredSlides = featuredProducts.map(item => ({
  src: productImage(item, item.directory ? item.id : `${item.id}-feature`),
  alt: `${item.name} in ${item.color}`,
  title: item.name,
}));

function Icon({ name }: { name: "bag" | "left" | "right" | "close" | "home" | "rack" | "grid" | "search" }) {
  const paths = {
    bag: "M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3",
    left: "m14 6-6 6 6 6",
    right: "m10 6 6 6-6 6",
    close: "m6 6 12 12M18 6 6 18",
    home: "m3 10 9-7 9 7v10H3Zm6 10v-6h6v6",
    rack: "M10 7a2 2 0 1 1 4 0c0 1-2 2-2 3v1m0 0-8 5a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2Z",
    grid: "M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z",
    search: "M16 11a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-1.5 3.5L20 20",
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
            <img src={featuredSlides[index].src} alt={featuredSlides[index].alt} width="560" height="680" fetchPriority={index === 0 ? "high" : "auto"} loading={index > 1 ? "lazy" : "eager"} decoding="async" />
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

function MobileTabs({ mobile, glassReady, count }: {
  mobile: boolean;
  glassReady: boolean;
  count: number;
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
      <Link className="mobile-bag-tab" href="/cart" {...{ glass: "" }} aria-label={`Shopping bag, ${count} items`}>
        <span className="mobile-bag-icon"><Icon name="bag" />{count > 0 && <span className="mobile-bag-count" aria-hidden="true">{count}</span>}</span>
        <span>Bag</span>
      </Link>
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
      <div className="rack-toolbar">
        <div className="rack-caption" aria-live="polite" aria-atomic="true">
          <strong>{selected.name}</strong>
          <span>{selected.color} · <span className="amount">{currency.format(selected.price)}</span></span>
        </div>
        <button className="primary" onClick={() => onQuickShop(selected)}>Quick shop</button>
      </div>
      {items.length > 1 && <p className="rack-help">Swipe or drag to browse</p>}
    </div>
  );
}

export default function Storefront() {
  const [category, setCategory] = useState<Category>("All");
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState("");
  const [glassReady, setGlassReady] = useState(false);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const { ready: bagReady, count, changeQuantity } = useShop();
  const router = useRouter();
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
    if (product && !dialog.current?.open) dialog.current?.showModal();
  }, [product]);

  function showProduct(item: Product) {
    setProduct(item);
    setSize("");
  }

  const rackItems = products.filter(item => !item.directory && (category === "All" || category === item.category));
  const desktopGlass = glassReady && mobile === false;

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
                <Link className="header-search" href="/shop" aria-label="Search products"><Icon name="search" /></Link>
              </nav>
            </div>
            <Link href="/cart" className="icon-button bag-button" {...{ glass: "" }} aria-label={`Shopping bag, ${count} items`}><Icon name="bag" /><span>{count}</span></Link>
          </div>,
        )}
      </header>

      <main className="store">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <FeaturedCarousel onQuickShop={showProduct} dialogOpen={product !== null} />
        </section>

        <section id="collection" className="collection" aria-labelledby="collection-title">
          <div className="collection-heading">
            <div className="collection-title">
              <h2 id="collection-title">New arrivals</h2>
              <Link href="/shop">Browse & search</Link>
            </div>
            <CategoryFilter category={category} onChange={setCategory} />
          </div>
          {rackItems.length > 0 && <div className="rack-section" id="rack">
            <ClothingRack key={category} items={rackItems} onQuickShop={showProduct} />
          </div>}
          <section className="catalog" id="all-styles" aria-labelledby="catalog-title">
            <h3 id="catalog-title">{category === "All" ? "Shop all styles" : `Shop ${category.toLowerCase()}`}</h3>
            <CatalogView category={category} />
          </section>
        </section>
      </main>

      <footer className="footer"><a className="wordmark" href="#home"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</a><Link href="/orders">Track an order</Link></footer>

      <MobileTabs mobile={mobile === true} glassReady={glassReady} count={count} />

      <dialog ref={dialog} className="drawer" aria-label={product?.name ?? "Quick shop"}
        onClose={() => setProduct(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="drawer-inner">
          <div className="drawer-top">{product && <span className="eyebrow">{product.category}</span>}
            <button className="icon-button" aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
          {product && <>
            <img className="drawer-image" src={productImage(product)} alt={`${product.name} in ${product.color}`} width="560" height="680" />
            <h2>{product.name}</h2><p className="price"><span className="amount">{currency.format(product.price)}</span> · {product.color}</p><p>{product.description}</p>
            <fieldset><legend>Select size</legend><div className="sizes">{product.sizes.map(option => <label key={option}><input type="radio" name="size" checked={size === option} onChange={() => setSize(option)} /><span>{option}</span></label>)}</div></fieldset>
            <button className="primary full" disabled={!bagReady || !size} onClick={() => { changeQuantity(product.id, size, 1); dialog.current?.close(); router.push("/cart"); }}>Add to bag</button>
            <Link className="drawer-details" href={`/products/${product.id}`} onClick={() => dialog.current?.close()}>View full product details</Link>
          </>}
        </div>
      </dialog>
    </>
  );
}
