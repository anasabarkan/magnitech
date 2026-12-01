"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { useI18n, useT } from "@/i18n/client";
import { intlLocale } from "@/i18n";

type Profile = { email: string; firstName: string; lastName: string; phone: string };

export function ProfileView() {
  const t = useT();
  const { setAuthenticatedUser } = useStore();
  const [profile, setProfile] = useState<Profile>({ email: "", firstName: "", lastName: "", phone: "" });
  const [busy, setBusy] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  useEffect(() => { void fetch("/api/account/profile", { cache: "no-store" }).then(async (response) => {
    const body = await response.json() as { error?: string; profile?: Profile };
    if (!response.ok) throw new Error(body.error ?? "Could not load your profile.");
    if (body.profile) setProfile(body.profile);
  }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load your profile.")).finally(() => setBusy(false)); }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
      const body = await response.json() as { error?: string; profile?: Profile };
      if (!response.ok) throw new Error(body.error ?? "Could not save your profile.");
      if (body.profile) setProfile(body.profile);
      setAuthenticatedUser((current) => current ? { ...current, firstName: profile.firstName, lastName: profile.lastName } : current);
      setMessage("Your profile has been saved.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save your profile."); }
    finally { setSaving(false); }
  }
  if (busy) return <p role="status">{t("Loading your profile…")}</p>;
  return <form className="account-form" onSubmit={save}><div className="auth-form-row"><label>{t("First name")}<input required maxLength={100} autoComplete="given-name" value={profile.firstName} onChange={(event) => setProfile({ ...profile, firstName: event.target.value })}/></label><label>{t("Last name")}<input required maxLength={100} autoComplete="family-name" value={profile.lastName} onChange={(event) => setProfile({ ...profile, lastName: event.target.value })}/></label></div><label>{t("Email")}<input value={profile.email} readOnly/></label><label>{t("Phone")}<input type="tel" maxLength={40} autoComplete="tel" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })}/></label>{error&&<p className="auth-error" role="alert">{t(error)}</p>}{message&&<p className="account-success" role="status">{t(message)}</p>}<button className="button dark-button" disabled={saving}>{saving?t("Saving…"):t("Save profile")}<span>↗</span></button></form>;
}

type Order = { id: string; reference: string; status: string; payment_status: string; currency: string; total_cents: number; created_at: string };
export function OrdersView() {
  const {t,locale}=useI18n();
  const [orders,setOrders]=useState<Order[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
  useEffect(()=>{void fetch("/api/account/orders",{cache:"no-store"}).then(async response=>{const body=await response.json() as {error?:string;orders?:Order[]};if(!response.ok)throw new Error(body.error??"Could not load your orders.");setOrders(body.orders??[])}).catch(reason=>setError(reason instanceof Error?reason.message:"Could not load your orders.")).finally(()=>setLoading(false))},[]);
  if(loading)return <p role="status">{t("Loading your orders…")}</p>;
  if(error)return <p className="auth-error" role="alert">{t(error)}</p>;
  if(!orders.length)return <div className="account-empty"><h2>{t("No orders yet.")}</h2><p>{t("Orders you place while signed in will appear here.")}</p><Link className="button dark-button" href="/shop">{t("Explore the shop")}<span>↗</span></Link></div>;
  return <div className="account-orders">{orders.map(order=><article key={order.id}><div><b>{order.reference}</b><span>{new Date(order.created_at).toLocaleDateString(intlLocale(locale))}</span></div><span className="account-order-status">{t(order.status.replaceAll("_"," "))}</span><b>{formatPrice(order.total_cents/100)}</b><small>{t("Payment: {status}",{status:t(order.payment_status.replaceAll("_"," "))})}</small></article>)}</div>;
}

type Address = { id: string; name: string; line: string; city: string; postal: string; country: string };
const ADDRESS_KEY="magnitech-addresses";
function readAddresses(): Address[] { try { const value: unknown=JSON.parse(localStorage.getItem(ADDRESS_KEY)??"[]");return Array.isArray(value)?value.filter((entry):entry is Address=>!!entry&&typeof entry==="object"&&typeof (entry as Address).id==="string"):[] } catch { return []; } }
export function AddressesView() {
  const t=useT();
  const [addresses,setAddresses]=useState<Address[]>([]),[ready,setReady]=useState(false),[message,setMessage]=useState("");
  useEffect(()=>{setAddresses(readAddresses());setReady(true)},[]);
  useEffect(()=>{if(ready)localStorage.setItem(ADDRESS_KEY,JSON.stringify(addresses))},[addresses,ready]);
  function save(event:React.FormEvent<HTMLFormElement>){event.preventDefault();const data=new FormData(event.currentTarget);const address:Address={id:crypto.randomUUID(),name:String(data.get("name")),line:String(data.get("line")),city:String(data.get("city")),postal:String(data.get("postal")),country:String(data.get("country"))};setAddresses(current=>[address,...current]);event.currentTarget.reset();setMessage("Address saved on this device.")}
  return <><form className="account-form" onSubmit={save}><h2>{t("Add an address")}</h2><label>{t("Full name")}<input name="name" autoComplete="name" required maxLength={120}/></label><label>{t("Street address")}<input name="line" autoComplete="street-address" required maxLength={250}/></label><div className="auth-form-row"><label>{t("City")}<input name="city" autoComplete="address-level2" required maxLength={100}/></label><label>{t("Postal code")}<input name="postal" autoComplete="postal-code" required maxLength={20}/></label></div><label>{t("Country")}<input name="country" autoComplete="country-name" required maxLength={100}/></label><button className="button dark-button">{t("Save address")}<span>↗</span></button>{message&&<p className="account-success" role="status">{t(message)}</p>}</form><div className="account-address-list">{addresses.map(address=><article key={address.id}><div><b>{address.name}</b><span>{address.line}</span><span>{address.postal} {address.city}, {address.country}</span></div><button type="button" onClick={()=>setAddresses(current=>current.filter(item=>item.id!==address.id))}>{t("Remove")}</button></article>)}{ready&&!addresses.length&&<p>{t("No saved addresses yet.")}</p>}</div><p className="account-storage-note">{t("Saved addresses are kept in this browser on this device.")}</p></>;
}

export function WishlistView() {
  const t=useT();
  const {wishlist,products,removeWishlist,add}=useStore();
  const items=products.filter(product=>wishlist.includes(product.id));
  if(!items.length)return <div className="account-empty"><h2>{t("Your wishlist is empty.")}</h2><p>{t("Save products here to find them again.")}</p><Link className="button dark-button" href="/shop">{t("Explore the shop")}<span>↗</span></Link></div>;
  return <div className="account-wishlist">{items.map(product=><article key={product.id}><Link className="account-wishlist-image" href={`/product/${product.slug}`}><Image src={product.images[0]} alt={product.name} fill sizes="120px"/></Link><div><Link href={`/product/${product.slug}`}><b>{product.name}</b></Link><span>{formatPrice(product.price)}</span><div><button onClick={()=>add(product.id)}>{t("Add to cart")}</button><button onClick={()=>removeWishlist(product.id)}>{t("Remove")}</button></div></div></article>)}</div>;
}

export function SettingsView() {
  const t=useT();
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
  async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setError("");setMessage("");const form=event.currentTarget;const data=new FormData(form);if(data.get("newPassword")!==data.get("confirmPassword")){setError("The new passwords do not match.");return}setBusy(true);try{const response=await fetch("/api/auth/password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({currentPassword:data.get("currentPassword"),newPassword:data.get("newPassword")})});const body=await response.json() as {error?:string};if(!response.ok)throw new Error(body.error??"Could not update your password.");form.reset();setMessage("Your password has been updated.")}catch(reason){setError(reason instanceof Error?reason.message:"Could not update your password.")}finally{setBusy(false)}}
  return <><p>{t("Update the password used to sign in to your MAGNITECH account.")}</p><form className="account-form" onSubmit={submit}><label>{t("Current password")}<input type="password" name="currentPassword" autoComplete="current-password" maxLength={128} required/></label><label>{t("New password")}<input type="password" name="newPassword" autoComplete="new-password" maxLength={128} required/></label><label>{t("Confirm new password")}<input type="password" name="confirmPassword" autoComplete="new-password" maxLength={128} required/></label>{error&&<p className="auth-error" role="alert">{t(error)}</p>}{message&&<p className="account-success" role="status">{t(message)}</p>}<button className="button dark-button" disabled={busy}>{busy?t("Saving…"):t("Update password")}
<span>↗</span></button></form></>;
}
