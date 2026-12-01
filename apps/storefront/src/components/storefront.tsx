"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useStore } from "./store-provider";
import { LanguageSwitcher, useT } from "@/i18n/client";

export function Header(){
  const {cart,notice,dismissNotice,user,authLoading,logout}=useStore();
  const router=useRouter();
  const t=useT();
  const [cartOpen,setCartOpen]=useState(false);
  const [accountOpen,setAccountOpen]=useState(false);
  const [accountBusy,setAccountBusy]=useState(false);
  const [accountError,setAccountError]=useState("");
  const accountRef=useRef<HTMLDivElement>(null);
  const path=usePathname();
  const count=Object.values(cart).reduce((total,quantity)=>total+quantity,0);
  useEffect(()=>{document.body.classList.remove("menu-open");setCartOpen(false);setAccountOpen(false)},[path]);
  useEffect(()=>{if(!accountOpen)return;const close=(event:MouseEvent)=>{if(!accountRef.current?.contains(event.target as Node))setAccountOpen(false)};const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setAccountOpen(false)};document.addEventListener("mousedown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",escape)}},[accountOpen]);
  useEffect(()=>{if(!notice)return;const timeout=window.setTimeout(dismissNotice,2600);return()=>window.clearTimeout(timeout)},[notice,dismissNotice]);
  return <>
    <div className="announcement">{t("FREE SHIPPING ON ORDERS OVER")} <span>€55</span></div>
    <header className="header">
      <Link className="wordmark header-brand" href="/" aria-label={t("MAGNITECH home")}><svg className="brand-symbol" viewBox="0 0 76 52" aria-hidden="true"><path d="M6 40 18 10c2-5 8-6 11-1l9 18 10-18c3-5 9-4 11 1l12 30c2 5-1 9-5 10-4 1-7-1-9-5L50 30 43 45c-2 5-8 7-12 3l-4-3-7-15-7 15c-2 4-6 6-10 4-4-1-6-5-4-9Z"/></svg><span>MAGNI<strong>TECH</strong></span><i>®</i></Link>
      <nav aria-label={t("Main navigation")}>
        <Link className={path==="/"?"active":""} href="/">{t("Home")}</Link><Link className={path==="/shop"?"active":""} href="/shop">{t("Shop")}</Link><Link href="/#collections">{t("Collections")}</Link><Link href="/contact">{t("Contact")}</Link>
      </nav>
      <div className="head-right">
        <form className="header-search" action="/shop"><input name="q" aria-label={t("Search products")} placeholder={t("Search products...")}/><button aria-label={t("Submit search")}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 5 5"/></svg></button></form>
        <LanguageSwitcher/>
        <ThemeToggle/>
        <div className="account-control" ref={accountRef}>
          <button className="account-button" aria-label={user?t("Open account menu"):t("Open account options")} aria-haspopup="dialog" aria-expanded={accountOpen} onClick={()=>{setAccountError("");setAccountOpen(value=>!value)}}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.7-4 3.2-6 7.5-6s6.8 2 7.5 6"/></svg></button>
          {accountOpen&&<section className="account-popover" aria-label={t("Account menu")}>
            {authLoading?<p className="account-loading" role="status">{t("Checking your account…")}</p>:user?<>
              <b>{user.firstName?.trim()?t("Welcome, {name}!",{name:user.firstName.trim()}):t("Welcome!")}</b>
              <p className="account-user-email">{user.email}</p>
              <nav className="account-menu" aria-label={t("Account links")}>
                <Link href="/account/profile" onClick={()=>setAccountOpen(false)}>{t("My Profile")} <span>↗</span></Link>
                <Link href="/account/orders" onClick={()=>setAccountOpen(false)}>{t("My Orders")} <span>↗</span></Link>
                <Link href="/account/addresses" onClick={()=>setAccountOpen(false)}>{t("My Addresses")} <span>↗</span></Link>
                <Link href="/account/wishlist" onClick={()=>setAccountOpen(false)}>{t("My Wishlist")} <span>↗</span></Link>
                <Link href="/account/settings" onClick={()=>setAccountOpen(false)}>{t("Account Settings")} <span>↗</span></Link>
              </nav>
              {accountError&&<p className="auth-error" role="alert">{t(accountError)}</p>}
              <button className="account-logout" disabled={accountBusy} onClick={async()=>{setAccountBusy(true);setAccountError("");try{await logout();setAccountOpen(false);router.replace("/");router.refresh()}catch(error){setAccountError(error instanceof Error?error.message:"Could not sign out.")}finally{setAccountBusy(false)}}}>{accountBusy?t("Signing out…"):t("Log Out")}</button>
            </>:<><b>{t("Welcome back!")}</b><Link className="account-email" href="/login">✉&nbsp; {t("Continue with email")}</Link><p className="account-signup">{t("New here?")} <Link href="/register">{t("Create an account")}</Link></p></>}
          </section>}
        </div>
        {count>0&&<button className="cart-link" onClick={()=>setCartOpen(true)} aria-label={t("Open shopping cart, {count} items",{count})} aria-haspopup="dialog" aria-expanded={cartOpen}>{t("Shopping Cart")} <span>{count}</span></button>}
        <button className="mobile-menu" aria-label={t("Open navigation")} onClick={()=>document.body.classList.toggle("menu-open")}>☰</button>
      </div>
    </header>
    {notice&&<div className="cart-toast" role="status"><span aria-hidden="true">✓</span>{t(notice)}<button onClick={dismissNotice} aria-label={t("Dismiss notification")}>×</button></div>}
    <CartDrawer open={cartOpen} onClose={()=>setCartOpen(false)}/>
  </>;
}

function ThemeToggle(){const t=useT();const [dark,setDark]=useState(false);useEffect(()=>{const saved=localStorage.getItem("magnitech-theme")==="dark";setDark(saved);document.documentElement.dataset.theme=saved?"dark":"light"},[]);return <button className="theme-toggle" aria-label={dark?t("Switch to light theme"):t("Switch to dark theme")} onClick={()=>{const next=!dark;setDark(next);document.documentElement.dataset.theme=next?"dark":"light";localStorage.setItem("magnitech-theme",next?"dark":"light")}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={dark?"M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z":"M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"}/></svg></button>}

function CartDrawer({open,onClose}:{open:boolean;onClose:()=>void}){
  const {cart,products,quantity,remove}=useStore();
  const t=useT();
  const items=products.filter(product=>cart[product.id]);
  const count=items.reduce((total,product)=>total+cart[product.id],0);
  const subtotal=items.reduce((total,product)=>total+product.price*cart[product.id],0);
  useEffect(()=>{if(!open)return;const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")onClose()};document.addEventListener("keydown",onKey);document.body.classList.add("cart-drawer-open");return()=>{document.removeEventListener("keydown",onKey);document.body.classList.remove("cart-drawer-open")}},[open,onClose]);
  if(!open)return null;
  return <div className="cart-drawer-layer" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <header><div><p className="overline">{t("YOUR SELECTION")}</p><h2 id="cart-drawer-title">{t("Shopping Cart")} <span>({count})</span></h2></div><button className="cart-drawer-close" onClick={onClose} aria-label={t("Close shopping cart")}>×</button></header>
      {items.length===0?<div className="cart-drawer-empty"><span aria-hidden="true">＋</span><h3>{t("Your shopping cart is empty.")}</h3><Link className="button dark-button" href="/shop" onClick={onClose}>{t("Continue Shopping")}<span>↗</span></Link></div>:<>
        <div className="cart-drawer-items">{items.map(product=><article className="cart-drawer-item" key={product.id}>
          <Link className="cart-drawer-image" href={`/product/${product.slug}`} onClick={onClose}><Image src={product.images[0]} alt={product.name} fill sizes="84px"/></Link>
          <div className="cart-drawer-product"><Link href={`/product/${product.slug}`} onClick={onClose}>{product.name}</Link><span>{t(product.category)}</span><div className="cart-drawer-quantity"><button onClick={()=>quantity(product.id,-1)} aria-label={t("Decrease {name} quantity",{name:product.name})}>−</button><span>{cart[product.id]}</span><button onClick={()=>quantity(product.id,1)} aria-label={t("Increase {name} quantity",{name:product.name})} disabled={cart[product.id]>=99}>+</button></div></div>
          <div className="cart-drawer-price"><b>{formatPrice(product.price*cart[product.id])}</b><button onClick={()=>remove(product.id)} aria-label={t("Remove {name} from cart",{name:product.name})}>{t("Remove")}</button></div>
        </article>)}</div>
        <div className="cart-drawer-summary"><div><span>{t("Subtotal")}</span><b>{formatPrice(subtotal)}</b></div><div><span>{t("Delivery")}</span><span>{subtotal>=55?t("Free"):t("Confirmed with your order")}</span></div><div className="cart-drawer-total"><b>{t("Order request total")}</b><b>{formatPrice(subtotal)}</b></div><Link className="button cart-checkout-button" href="/checkout" onClick={onClose}>{t("Proceed to Checkout")}<span>↗</span></Link><p>{t("Payment is arranged separately after we confirm your order request.")}</p></div>
      </>}
    </aside>
  </div>;
}

const brands=["amazon","google","microsoft","apple","samsung","meta","intel","dell","adobe","sony","lenovo","hp"];
export function BrandMarquee(){const t=useT();return <section className="brand-showcase" aria-label={t("Technology brands")}><p>{t("TRUSTED BY INDUSTRY LEADERS")}</p><div className="brand-track">{[0,1].map(copy=><div className="brand-group" key={copy} aria-hidden={copy===1}>{brands.map(name=><Image key={name} src={`/brands/${name}.svg`} alt={copy===0?t("{brand} logo",{brand:`${name[0].toUpperCase()}${name.slice(1)}`}):""} width={120} height={32} loading="eager"/> )}</div>)}</div></section>}
export function Footer(){const t=useT();return <footer className="footer"><div><Link className="wordmark" href="/">MAGNI<span>TECH</span><i>®</i></Link><p>{t("Technology, thoughtfully chosen.")}<br/>{t("Everyday tools made to work beautifully.")}</p></div><div><b>{t("Explore")}</b><Link href="/shop">{t("All products")}</Link><Link href="/contact">{t("Contact")}</Link></div><div><b>{t("Information")}</b><Link href="/legal">{t("Privacy & terms")}</Link><span>{t("Shipping & returns")}</span><span>© Magnitech 2026</span></div><div className="foot-note">{t("A quieter kind of")}<br/><em>{t("upgrade.")}</em></div></footer>}
export function ProductCard({product}:{product:Product}){const t=useT();const {add,wishlist,toggleWishlist}=useStore();const saved=wishlist.includes(product.id);return <article className="product-card"><Link href={`/product/${product.slug}`} className="product-photo"><Image src={product.images[0]} alt={product.name} fill sizes="(max-width:680px) 50vw, (max-width:1000px) 33vw, 25vw"/><span className="photo-tag">{product.inStock?t("READY TO SHIP"):t("COMING BACK SOON")}</span></Link><div className="product-under"><Link href={`/product/${product.slug}`}><h3>{product.name}</h3></Link><div className="product-card-actions"><button className="wishlist-toggle" aria-label={saved?t("Remove {name} from wishlist",{name:product.name}):t("Add {name} to wishlist",{name:product.name})} aria-pressed={saved} onClick={()=>toggleWishlist(product.id)}>{saved?"♥":"♡"}</button><button className="quick-add" onClick={()=>add(product.id)} aria-label={t("Add {name} to cart",{name:product.name})}>+</button></div><div><span>{t(product.category)}</span><strong>{formatPrice(product.price)}</strong></div></div></article>}
export function ProductGrid({items}:{items:Product[]}){const t=useT();return items.length?<div className="product-grid">{items.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty"><h3>{t("No products found")}</h3><p>{t("Try another search or category.")}</p></div>}
export function Shop(){const t=useT();const {products}=useStore();const [cat,setCat]=useState("All products"),[query,setQuery]=useState(""),[sort,setSort]=useState("featured");useEffect(()=>{setQuery(new URLSearchParams(window.location.search).get("q")??"")},[]);const categories=["All products",...Array.from(new Set(products.filter(p=>p.published).map(p=>p.category)))];const visible=useMemo(()=>products.filter(p=>p.published&&(cat==="All products"||p.category===cat)&&`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==="price-low"?a.price-b.price:sort==="price-high"?b.price-a.price:sort==="name"?a.name.localeCompare(b.name):Number(b.featured)-Number(a.featured)),[products,cat,query,sort]);return <main className="page-wrap"><div className="shop-top"><div><p className="overline">{t("THE MAGNITECH EDIT")}</p><h1>{t("Technology that")}<br/><em>{t("fits your everyday.")}</em></h1></div><p className="shop-intro">{t("Considered essentials for work, play and everything in between. Find the right piece for your daily rhythm.")}</p></div><div className="shop-controls"><div className="chips">{categories.map(c=><button key={c} onClick={()=>setCat(c)} className={cat===c?"chosen":""}>{t(c)}</button>)}</div><div className="filter-controls"><label className="search"><span>⌕</span><input placeholder={t("Search the edit")} value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label={t("Sort products")} value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">{t("Featured")}</option><option value="price-low">{t("Price: low to high")}</option><option value="price-high">{t("Price: high to low")}</option><option value="name">{t("Name")}</option></select></div></div><p className="result-count">{t("Showing {count} pieces",{count:visible.length})}</p>
<ProductGrid items={visible}/></main>}
