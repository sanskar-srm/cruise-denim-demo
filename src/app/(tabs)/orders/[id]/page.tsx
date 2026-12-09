import { OrdersView } from "../../commerce";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrdersView orderId={id} />;
}
