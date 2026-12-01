"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { useT } from "@/i18n/client";

const blankProduct = (): Product => ({
  id: "", name: "", slug: "", description: "", category: "Computing", images: [],
  supplierPrice: 0, price: 0, inStock: true, featured: false, published: false, specs: {},
});

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function AdminPage() {
  const t = useT();
  const { setProducts: setStoreProducts } = useStore();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [superAdmin, setSuperAdmin] = useState(false);
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [specsText, setSpecsText] = useState("{}");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const loadProducts = useCallback(async () => {
    const response = await fetch("/api/admin/products", { cache: "no-store" });
    if (response.status === 401) { setAuthenticated(false); return; }
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not load products");
    setProducts(body);
    setStoreProducts(body.filter((product: Product) => product.published));
    setAuthenticated(true);
  }, [setStoreProducts]);

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then(async (body) => {
        if (body.authenticated) { setSuperAdmin(body.superAdmin === true); await loadProducts(); }
        else setAuthenticated(false);
      })
      .catch(() => { setAuthenticated(false); setNotice("Could not connect to the admin service."); });
  }, [loadProducts]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Sign in failed");
      setPassword(""); setSuperAdmin(true); await loadProducts();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Sign in failed"); }
    finally { setBusy(false); }
  }

  async function signOut() {
    // Also revokes the D1 account session, if any (see DELETE /api/admin/session).
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false); setSuperAdmin(false); setProducts([]);
  }

  function openEditor(product: Product) {
    setEditing({ ...product, images: [...product.images], specs: { ...product.specs } });
    setSpecsText(JSON.stringify(product.specs, null, 2)); setNotice("");
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    setBusy(true); setNotice("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    let specs: Record<string, string>;
    try {
      const parsed: unknown = JSON.parse(specsText);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || Object.values(parsed).some((value) => typeof value !== "string")) throw new Error();
      specs = parsed as Record<string, string>;
    } catch { setNotice(t("Specifications must be a JSON object with text values.")); setBusy(false); return; }
    const payload: Product = {
      ...editing,
      name,
      slug: String(form.get("slug")).trim() || slugify(name),
      description: String(form.get("description")),
      category: String(form.get("category")),
      supplierPrice: Number(form.get("supplierPrice")),
      price: Number(form.get("price")),
      images: String(form.get("images")).split(/\n|,/).map((item) => item.trim()).filter(Boolean),
      inStock: form.get("inStock") === "on",
      featured: form.get("featured") === "on",
      published: form.get("published") === "on",
      specs,
    };
    try {
      const response = await fetch(payload.id ? `/api/admin/products/${encodeURIComponent(payload.id)}` : "/api/admin/products", {
        method: payload.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save product");
      await loadProducts(); setEditing(null); setNotice(t("Product saved to D1."));
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not save product"); }
    finally { setBusy(false); }
  }

  async function togglePublished(product: Product) {
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...product, published: !product.published }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not update publication");
      await loadProducts(); setNotice(product.published ? t("Product unpublished.") : t("Product published."));
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update publication"); }
    finally { setBusy(false); }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(t("Delete “{name}” permanently?", { name: product.name }))) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not delete product");
      await loadProducts(); setNotice(t("Product deleted from D1."));
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not delete product"); }
    finally { setBusy(false); }
  }

  if (authenticated === null) return <main className="page-wrap admin-page"><p role="status">{t("Loading admin workspace…")}</p></main>;
  if (!authenticated) return <main className="page-wrap admin-page admin-login">
    <p className="overline">{t("MAGNITECH ADMIN")}</p><h1>{t("Sign in")}<span className="title-period">.</span></h1>
    <p>{t("Sign in with the deployment super admin, or use an Admin account created from D1.")}</p>
    <form className="checkout-form" onSubmit={signIn}>
      <label className="wide">{t("Admin password")}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
      <button className="button dark-button wide" disabled={busy}>{busy ? t("Signing in…") : t("Sign in")}</button>
    </form>
    {notice && <p className="notice error" role="alert">{t(notice)}</p>}
    <p className="auth-switch">{t("Have an Admin account?")} <a href="/login?redirect=%2Fadmin">{t("Sign in with your Admin account")}</a></p>
  </main>;

  return <main className="page-wrap admin-page">
    <div className="shop-top"><div><p className="overline">{t("D1 PRODUCT CATALOG")}</p><h1>{t("Product")}<br/><em>{t("management.")}</em></h1></div>
      <div className="admin-actions"><a className="text-button" href="/root">{t("D1 schema")}</a>{superAdmin&&<a className="button dark-button" href="/admin/admins">{t("Manage admins")}</a>}<a className="button dark-button" href="/admin/suppliers">{t("Review resellers")}</a><a className="button dark-button" href="/admin/products">{t("Review product proposals")}</a><button className="button dark-button" onClick={() => openEditor(blankProduct())}>+ {t("Add product")}</button><button className="text-button" onClick={signOut}>{t("Sign out")}</button></div>
    </div>
    <div className="local-banner">{t("Changes are saved directly to the Cloudflare D1 catalog.")}</div>
    {notice && <p className="notice" role="status">{t(notice)}</p>}
    {products.length === 0 ? <p className="notice">{t("No products in D1 yet. Add your first product.")}</p> : <div className="admin-table">
      <div className="admin-row admin-head"><span>{t("PRODUCT")}</span><span>{t("CATEGORY")}</span><span>{t("SUPPLIER")}</span><span>{t("SELLING")}</span><span>{t("MARGIN")}</span><span>{t("STATUS")}</span><span>{t("ACTIONS")}</span></div>
      {products.map((product) => <div className="admin-row" key={product.id}>
        <div className="admin-product"><span><b>{product.name}</b><small>/{product.slug}</small></span></div>
        <span>{t(product.category)}</span><span>{formatPrice(product.supplierPrice)}</span><span>{formatPrice(product.price)}</span>
        <span>{formatPrice(product.price - product.supplierPrice)} <small>({product.price ? Math.round((product.price - product.supplierPrice) / product.price * 100) : 0}%)</small></span>
        <span className={product.published ? "status-live" : "status-draft"}>{product.published ? t("Published") : t("Draft")}</span>
        <div className="row-actions"><button disabled={busy} onClick={() => openEditor(product)}>{t("Edit")}</button><button disabled={busy} onClick={() => void togglePublished(product)}>{product.published ? t("Unpublish") : t("Publish")}</button><button disabled={busy} className="delete-action" onClick={() => void deleteProduct(product)}>{t("Delete")}</button></div>
      </div>)}
    </div>}
    {editing && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
      <section className="edit-modal"><div className="modal-title"><div><p className="overline">{t("PRODUCT DETAILS")}</p><h2>{editing.id ? t("Edit product") : t("New product")}</h2></div><button onClick={() => setEditing(null)} aria-label={t("Close")}>×</button></div>
        <form className="form-grid" onSubmit={saveProduct}>
          <label>{t("Product name")}<input name="name" defaultValue={editing.name} required maxLength={160}/></label>
          <label>{t("Slug")}<input name="slug" defaultValue={editing.slug} maxLength={180}/></label>
          <label>{t("Category")}<input name="category" defaultValue={editing.category} required maxLength={80}/></label>
          <label>{t("Supplier price (€)")}<input name="supplierPrice" type="number" min="0" step="0.01" defaultValue={editing.supplierPrice} required/></label>
          <label>{t("Selling price (€)")}<input name="price" type="number" min="0" step="0.01" defaultValue={editing.price} required/></label>
          <div className="margin-box">{t("Expected margin")} <b>{formatPrice(editing.price - editing.supplierPrice)}</b></div>
          <label className="wide">{t("Description")}<textarea name="description" rows={3} defaultValue={editing.description} maxLength={5000}/></label>
          <label className="wide">{t("Image URLs")} <span>{t("(one HTTP(S) URL per line)")}</span><textarea name="images" rows={3} defaultValue={editing.images.join("\n")}/></label>
          <label className="wide">{t("Specifications")} <span>{t("(JSON object with text values)")}</span><textarea rows={4} value={specsText} onChange={(event) => setSpecsText(event.target.value)}/></label>
          <label className="check"><input name="inStock" type="checkbox" defaultChecked={editing.inStock}/> {t("In stock")}</label>
          <label className="check"><input name="featured" type="checkbox" defaultChecked={editing.featured}/> {t("Featured")}</label>
          <label className="check"><input name="published" type="checkbox" defaultChecked={editing.published}/> {t("Published")}</label>
          <div className="wide modal-buttons"><button type="button" className="text-button" onClick={() => setEditing(null)}>{t("Cancel")}</button><button type="submit" className="button dark-button" disabled={busy}>{busy ? t("Saving…") : t("Save to D1")}</button>
</div>
        </form>
      </section>
    </div>}
  </main>;
}
