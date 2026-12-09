import { notFound } from "next/navigation";
import { findProduct, products } from "../../catalog";
import { ProductDetail } from "../../commerce";

export function generateStaticParams() {
  return products.map(({ id }) => ({ id }));
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = findProduct(id);
  if (!product) notFound();
  return <ProductDetail key={id} product={product} />;
}
