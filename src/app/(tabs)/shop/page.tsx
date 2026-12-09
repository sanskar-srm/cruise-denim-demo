import { CatalogView } from "../catalog-view";
import { CommerceFrame } from "../commerce";

export default function ShopPage() {
  return <CommerceFrame wide><h1>Shop all styles</h1><CatalogView /></CommerceFrame>;
}
