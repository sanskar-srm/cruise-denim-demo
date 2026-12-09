"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createElement, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { currency, findProduct, productImage, type Product } from "./catalog";
import { orderSteps, orderTotal, useShop } from "./shop-state";

export function CommerceFrame({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { count } = useShop();
  return <>
    <header className="commerce-header">
      <Link href="/" className="wordmark"><img src="/cruise/brand-mark.webp" alt="" width="32" height="32" />Cruise Denims</Link>
      <nav aria-label="Store navigation">
        <Link href="/shop">Shop</Link>
        <Link href="/orders">Track order</Link>
        <Link href="/cart">Bag ({count})</Link>
      </nav>
    </header>
    <main className={wide ? "commerce-page commerce-wide" : "commerce-page"}>{children}</main>
  </>;
}

export function ProductDetail({ product }: { product: Product }) {
  const { ready, changeQuantity } = useShop();
  const [size, setSize] = useState("");
  const [alternate, setAlternate] = useState(false);
  const [glassReady, setGlassReady] = useState(false);
  const router = useRouter();
  const secondary = alternate ? product.alternate : undefined;
  const backdrop = productImage(product, `${product.id}-card`);
  const glass = glassReady && !secondary;

  useEffect(() => {
    if (!("IntersectionObserver" in window && "ResizeObserver" in window && "customElements" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-transparency: reduce)");
    let active = true;
    function update() {
      if (preference.matches) { setGlassReady(false); return; }
      void import("@zerowing/liquid-glass").then(() => {
        if (active) setGlassReady(!preference.matches);
      }).catch(() => {});
    }
    update();
    preference.addEventListener("change", update);
    return () => {
      active = false;
      preference.removeEventListener("change", update);
    };
  }, []);

  function addToBag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !product.sizes.includes(size)) return;
    changeQuantity(product.id, size, 1);
    router.push("/cart");
  }

  return <CommerceFrame wide>
    <Link className="commerce-back" href="/shop">← Back to shop</Link>
    <article className="detail-layout">
      <div className="detail-gallery">
        {secondary
          ? <img className="detail-alternate" src={productImage(product, secondary.file)} alt={`${product.name} — ${secondary.label.toLowerCase()}`} />
          : createElement(glass ? "liquid-glass" : "div", {
            className: "product-scene detail-scene",
            ...(glass ? { backdrop } : {}),
          },
            <img className="product-photo" src={backdrop} alt={`${product.name} in ${product.color}`} width="560" height="880" fetchPriority="high" />,
            <span className="product-summary liquid-glass" {...(glass ? { glass: "" } : {})}>
              <strong>{product.name}</strong><span>{product.color}</span>
            </span>,
          )}
        {product.alternate && <div className="photo-options" role="group" aria-label="Product photos">
          <button type="button" aria-pressed={!alternate} onClick={() => setAlternate(false)}>Front</button>
          <button type="button" aria-pressed={alternate} onClick={() => setAlternate(true)}>{product.alternate.label}</button>
        </div>}
      </div>
      <div className="detail-info">
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="detail-price amount">{currency.format(product.price)}</p>
        <p>{product.description}</p>
        <p><strong>Colour</strong> {product.color}</p>
        <form className="checkout-form" onSubmit={addToBag}>
          <fieldset><legend>Select size</legend><div className="sizes">
            {product.sizes.map(option => <label key={option}>
              <input type="radio" name="size" value={option} checked={size === option} onChange={() => setSize(option)} required />
              <span>{option}</span>
            </label>)}
          </div></fieldset>
          <button type="submit" className="primary" disabled={!ready || !size}>Add to bag</button>
        </form>
      </div>
    </article>
  </CommerceFrame>;
}

export function CartView() {
  const { bag, ready, subtotal, changeQuantity, removeItem } = useShop();
  return <CommerceFrame>
    <h1>Your bag</h1>
    {!ready ? <p role="status">Loading your bag…</p> : bag.length === 0 ? <div className="empty-state">
      <p>Your bag is empty.</p><Link className="primary" href="/shop">Browse products</Link>
    </div> : <>
      <ul className="checkout-items">
        {bag.map(item => {
          const product = findProduct(item.id);
          if (!product) return null;
          return <li key={`${item.id}-${item.size}`}>
            <Link href={`/products/${item.id}`} aria-label={product.name}><img src={productImage(product)} alt="" width="88" height="100" /></Link>
            <div className="checkout-item-info">
              <Link href={`/products/${item.id}`}><strong>{product.name}</strong></Link>
              <p>Size {item.size} · {product.color}</p>
              <div className="checkout-quantity">
                <div className="quantity">
                  <button type="button" aria-label={`Decrease quantity of ${product.name}, size ${item.size}`} disabled={item.quantity <= 1} onClick={() => changeQuantity(item.id, item.size, -1)}>−</button>
                  <output aria-label="Quantity">{item.quantity}</output>
                  <button type="button" aria-label={`Increase quantity of ${product.name}, size ${item.size}`} onClick={() => changeQuantity(item.id, item.size, 1)}>+</button>
                </div>
                <button className="text-button" type="button" onClick={() => removeItem(item.id, item.size)} aria-label={`Remove ${product.name}, size ${item.size}`}>Remove</button>
              </div>
            </div>
            <strong className="amount checkout-line-total">{currency.format(product.price * item.quantity)}</strong>
          </li>;
        })}
      </ul>
      <div className="commerce-summary">
        <p className="subtotal"><strong>Subtotal</strong><strong className="amount">{currency.format(subtotal)}</strong></p>
        <Link className="primary" href="/checkout">Continue to demo payment</Link>
        <Link className="commerce-back" href="/shop">Continue shopping</Link>
      </div>
    </>}
  </CommerceFrame>;
}

export function CheckoutView() {
  const { ready, bag, subtotal, placeOrder } = useShop();
  const [scenario, setScenario] = useState("approve");
  const [error, setError] = useState("");
  const router = useRouter();

  function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (scenario === "decline") {
      setError("The test payment was declined. Choose approval to try again.");
      return;
    }
    const order = placeOrder();
    if (order) router.replace(`/orders/${order.id}`);
  }

  return <CommerceFrame>
    <Link className="commerce-back" href="/cart">← Back to bag</Link>
    <h1>Demo payment</h1>
    <p>Run a test payment and create a simulated order. No card details or delivery address are required.</p>
    {!ready ? <p role="status">Loading your bag…</p> : bag.length === 0 ? <div className="empty-state">
      <p>Your bag is empty.</p><Link className="primary" href="/shop">Browse products</Link>
    </div> : <form className="checkout-form commerce-summary" onSubmit={pay}>
      <h2>Order summary</h2>
      <ul className="payment-items">{bag.map(item => {
        const product = findProduct(item.id);
        return product && <li key={`${item.id}-${item.size}`}><span>{product.name} · {item.size} × {item.quantity}</span><span className="amount">{currency.format(product.price * item.quantity)}</span></li>;
      })}</ul>
      <p className="subtotal"><strong>Demo total</strong><strong className="amount">{currency.format(subtotal)}</strong></p>
      <label htmlFor="test-payment">Payment outcome</label>
      <select id="test-payment" value={scenario} onChange={event => { setScenario(event.target.value); setError(""); }}>
        <option value="approve">Approve test payment</option>
        <option value="decline">Decline test payment</option>
      </select>
      {error && <p role="alert" className="payment-error">{error}</p>}
      <button className="primary" type="submit">Run demo payment</button>
    </form>}
  </CommerceFrame>;
}

export function OrdersView({ orderId }: { orderId?: string }) {
  const { ready, orders, advanceOrder } = useShop();
  const [lookup, setLookup] = useState("");
  const router = useRouter();
  const order = orders.find(item => item.id === orderId?.toUpperCase());

  function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lookup.trim()) router.push(`/orders/${encodeURIComponent(lookup.trim().toUpperCase())}`);
  }

  return <CommerceFrame>
    {orderId && <Link className="commerce-back" href="/orders">← All demo orders</Link>}
    <h1>Order tracking</h1>
    {!ready ? <p role="status">Loading orders…</p> : order ? <>
      <p className="order-id"><strong>{order.id}</strong> · {new Date(order.placedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
      <h2 aria-live="polite">{orderSteps[order.stage].label}</h2>
      <ol className="order-timeline">
        {orderSteps.map(({ label, detail }, index) => <li key={label} data-reached={index <= order.stage} aria-current={index === order.stage ? "step" : undefined}>
          <strong>{label}</strong><span>{detail}</span>
        </li>)}
      </ol>
      {order.stage < orderSteps.length - 1 && <button className="primary" type="button" onClick={() => advanceOrder(order.id)}>Advance demo status</button>}
      <div className="commerce-summary">
        <h2>Items</h2>
        <ul className="payment-items">{order.items.map(item => (
          <li key={`${item.id}-${item.size}`}><span>{item.name} · {item.size} × {item.quantity}</span><span>{currency.format(item.price * item.quantity)}</span></li>
        ))}</ul>
        <p className="subtotal"><strong>Demo total</strong><strong>{currency.format(orderTotal(order))}</strong></p>
      </div>
    </> : <>
      {orderId && <p role="status">Order {orderId} was not found in this browser.</p>}
      <form className="checkout-form order-lookup" onSubmit={track}>
        <label htmlFor="order-number">Order number</label>
        <input required id="order-number" placeholder="CD-XXXXXXXX" pattern="[Cc][Dd]-[A-Fa-f0-9]{8}"
          title="Enter CD- followed by eight letters or digits from the order confirmation"
          value={lookup} onChange={event => setLookup(event.target.value.trim())} />
        <button type="submit" className="primary">Track order</button>
      </form>
      <h2>Orders on this device</h2>
      {orders.length === 0 ? <p>No demo orders yet. <Link className="commerce-back" href="/shop">Browse products</Link></p> :
        <ul className="order-history">{orders.map(item => <li key={item.id}><Link href={`/orders/${item.id}`}><strong>{item.id}</strong><span>{orderSteps[item.stage].label}</span></Link></li>)}</ul>}
    </>}
  </CommerceFrame>;
}
