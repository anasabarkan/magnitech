import SupplierRequests from "../supplier-requests";

export const dynamic = "force-dynamic";

export default function AdminSuppliersPage() {
  return <main className="page-wrap admin-page"><div className="shop-top"><div><p className="overline">PARTNER ACCESS · REVIEW</p><h1>Supplier<br/><em>requests.</em></h1></div><a className="text-button" href="/admin">← Back to admin</a></div><SupplierRequests/></main>;
}
