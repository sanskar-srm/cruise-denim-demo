"use client";

import Link from "next/link";
import { useState } from "react";
import { categories, currency, productImage, searchProducts, type Category } from "./catalog";

export function CategoryFilter({ category, onChange }: { category: Category; onChange: (category: Category) => void }) {
  return <div className="category-filter" role="group" aria-label="Filter by category">
    {categories.map(option => (
      <button type="button" key={option} aria-pressed={option === category} onClick={() => onChange(option)}>
        {option === "All" ? "All styles" : option}
      </button>
    ))}
  </div>;
}

export function CatalogView({ category: selected }: { category?: Category }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const results = searchProducts(query, selected ?? category);

  return <>
    <div className="catalog-tools">
      <form className="catalog-search" role="search" onSubmit={event => event.preventDefault()}>
        <label htmlFor="product-search">Search products</label>
        <div className="search-field">
          <input type="search" id="product-search" placeholder="Try ‘navy polo’ or ‘wide leg’" value={query} onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" onClick={() => setQuery("")}>Clear</button>}
        </div>
      </form>
      {selected === undefined && <CategoryFilter category={category} onChange={setCategory} />}
      <p className="catalog-result" role="status">{results.length} {results.length === 1 ? "product" : "products"}</p>
    </div>
    {results.length > 0 ? <div className="product-grid">
      {results.map(item => (
        <Link className="product-card" href={`/products/${item.id}`} prefetch={false} key={item.id}>
          <span className="product-scene">
            <img className="product-photo" src={productImage(item, `${item.id}-card`)} alt="" width="560" height="880" loading="lazy" decoding="async" />
            <span className="product-summary liquid-glass">
              <strong>{item.name}</strong>
              <span className="amount">{currency.format(item.price)}</span>
              <span>{item.color}</span>
            </span>
          </span>
        </Link>
      ))}
    </div> : <div className="empty-state"><h2>No products found</h2><p>Try a product name, colour, or a different category.</p></div>}
  </>;
}
