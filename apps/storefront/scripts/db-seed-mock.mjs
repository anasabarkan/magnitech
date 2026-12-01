// Remplit la base D1 LOCALE avec des données fictives pour prévisualiser le site
// avant déploiement. Ne touche jamais la base distante.
// Usage : npm run db:seed:mock
//
// Comptes de test créés (mot de passe commun : Mock1234!) :
//   admin@mock.local      -> administrateur
//   client@mock.local     -> client avec 3 commandes
//   fournisseur@mock.local-> fournisseur validé (TechNova Distribution)
//   audio@mock.local      -> fournisseur validé (SoundHub Wholesale)
//   attente@mock.local    -> demande fournisseur en attente
//   refuse@mock.local     -> demande fournisseur refusée
//
// Toutes les lignes ont un id préfixé "mock-" : relancer le script les remplace
// sans toucher aux autres données locales.
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const PASSWORD = "Mock1234!";
const ITERATIONS = 600_000; // doit correspondre à PASSWORD_ITERATIONS dans src/lib/auth.ts

const b64url = (bytes) => Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
async function hash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return { salt: b64url(salt), hash: b64url(new Uint8Array(bits)) };
}
const q = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const insert = (table, row) => `INSERT OR REPLACE INTO ${table} (${Object.keys(row).join(", ")}) VALUES (${Object.values(row).map(q).join(", ")});`;

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=85`;

// ---------- Utilisateurs ----------
const users = [
  { id: "mock-user-admin", email: "admin@mock.local", first_name: "Alice", last_name: "Admin", role: "admin" },
  { id: "mock-user-client", email: "client@mock.local", first_name: "Camille", last_name: "Martin", phone: "+33 6 12 34 56 78", role: "customer" },
  { id: "mock-user-sup1", email: "fournisseur@mock.local", first_name: "Karim", last_name: "Benali", role: "customer" },
  { id: "mock-user-sup2", email: "audio@mock.local", first_name: "Léa", last_name: "Dubois", role: "customer" },
  { id: "mock-user-sup3", email: "attente@mock.local", first_name: "Hugo", last_name: "Petit", role: "customer" },
  { id: "mock-user-sup4", email: "refuse@mock.local", first_name: "Nora", last_name: "Lemoine", role: "customer" },
];

const suppliers = [
  { id: "mock-sup-technova", user_id: "mock-user-sup1", business_name: "TechNova Distribution", legal_name: "TechNova SARL", contact_name: "Karim Benali", phone: "+33 1 23 45 67 89", address: "12 rue de l'Innovation, 75011 Paris", status: "active", reviewed_by: "mock-user-admin", reviewed_at: "2026-10-02 10:00:00", created_at: "2026-09-28 09:12:00" },
  { id: "mock-sup-soundhub", user_id: "mock-user-sup2", business_name: "SoundHub Wholesale", legal_name: "SoundHub SAS", contact_name: "Léa Dubois", phone: "+33 4 56 78 90 12", address: "8 quai Perrache, 69002 Lyon", status: "active", reviewed_by: "mock-user-admin", reviewed_at: "2026-10-15 14:30:00", created_at: "2026-10-12 16:40:00" },
  { id: "mock-sup-gadgetpro", user_id: "mock-user-sup3", business_name: "GadgetPro Import", legal_name: "GadgetPro EURL", contact_name: "Hugo Petit", phone: "+33 5 11 22 33 44", address: "3 allée des Pins, 33000 Bordeaux", status: "pending", created_at: "2026-11-27 11:05:00" },
  { id: "mock-sup-lowcost", user_id: "mock-user-sup4", business_name: "LowCost Electronics", legal_name: null, contact_name: "Nora Lemoine", phone: "+33 3 99 88 77 66", address: "45 avenue Foch, 67000 Strasbourg", status: "rejected", reviewed_by: "mock-user-admin", reviewed_at: "2026-11-20 09:00:00", rejection_reason: "SIRET manquant et documents incomplets.", created_at: "2026-11-18 08:20:00" },
];

// ---------- Produits ----------
// price / supplier_price en euros (format de la base existante).
const products = [
  { id: "mock-p-01", name: "Nova Pro Laptop 14\"", category: "Computing", supplier_price: 640, price: 999, featured: 1, sup: "mock-sup-technova", status: "approved", image: img("1496181133206-80ce9b88a853"), description: "Ultraportable 14 pouces, écran 2.8K, 16 Go de RAM et autonomie d'une journée complète.", specs: { Processeur: "8 cœurs", Mémoire: "16 Go", Stockage: "1 To SSD" } },
  { id: "mock-p-02", name: "Nova 27\" 4K Monitor", category: "Computing", supplier_price: 210, price: 349, featured: 1, sup: "mock-sup-technova", status: "approved", image: img("1527443224154-c4a3942d3acf"), description: "Moniteur 4K IPS calibré en usine, USB-C 90 W et pied réglable.", specs: { Dalle: "IPS 4K", Connectique: "USB-C / HDMI", Taille: "27 pouces" } },
  { id: "mock-p-03", name: "Pulse Earbuds", category: "Audio", supplier_price: 35, price: 79, featured: 1, sup: "mock-sup-soundhub", status: "approved", image: img("1590658268037-6bf12165a8df"), description: "Écouteurs sans fil à réduction de bruit active, boîtier de charge sans fil.", specs: { Autonomie: "30 heures", Bluetooth: "5.3", Étanchéité: "IPX4" } },
  { id: "mock-p-04", name: "Bass Tower Speaker", category: "Audio", supplier_price: 120, price: 229, featured: 0, sup: "mock-sup-soundhub", status: "approved", in_stock: 0, image: img("1545454675-3531b543be5d"), description: "Enceinte colonne 120 W pour le salon, connectée Wi-Fi et Bluetooth.", specs: { Puissance: "120 W", Connexion: "Wi-Fi / Bluetooth", Finition: "Noyer" } },
  { id: "mock-p-05", name: "Nova Tablet 11", category: "Smart devices", supplier_price: 260, price: 429, featured: 0, sup: "mock-sup-technova", status: "approved", image: img("1544244015-0df4b3ffc6b0"), description: "Tablette 11 pouces 120 Hz, idéale pour la prise de notes et le streaming.", specs: { Écran: "11\" 120 Hz", Stockage: "256 Go", Stylet: "Compatible" } },
  // En attente de validation (non publiés)
  { id: "mock-p-06", name: "Nova Webcam 4K", category: "Accessories", supplier_price: 48, price: 109, featured: 0, sup: "mock-sup-technova", status: "pending_review", published: 0, image: img("1587826080692-f439cd0b70da"), description: "Webcam 4K avec autofocus et micro double à réduction de bruit.", specs: { Résolution: "4K 30 ips", Micro: "Stéréo", Fixation: "Universelle" } },
  { id: "mock-p-07", name: "Studio Headphones X2", category: "Audio", supplier_price: 70, price: 149, featured: 0, sup: "mock-sup-soundhub", status: "pending_review", published: 0, image: img("1484704849700-f032a568e944"), description: "Casque de studio fermé, réponse neutre pour le mixage.", specs: { Impédance: "32 Ω", Câble: "Détachable", Poids: "280 g" } },
  // Refusé
  { id: "mock-p-08", name: "Chargeur 200 W générique", category: "Accessories", supplier_price: 9, price: 25, featured: 0, sup: "mock-sup-technova", status: "rejected", published: 0, rejection_reason: "Certification CE non fournie.", image: img("1583863788434-e58a36330cf0"), description: "Chargeur USB-C 4 ports.", specs: { Puissance: "200 W" } },
];

// ---------- Commandes ----------
const findP = (id) => products.find((p) => p.id === id);
const orders = [
  { id: "mock-o-1", reference: "MG-MOCK-0001", status: "delivered", payment_status: "paid", created_at: "2026-10-20 15:32:00", shipping: 0, lines: [["mock-p-01", 1], ["mock-p-03", 2]] },
  { id: "mock-o-2", reference: "MG-MOCK-0002", status: "shipped", payment_status: "paid", created_at: "2026-11-24 10:11:00", shipping: 590, lines: [["mock-p-02", 1]] },
  { id: "mock-o-3", reference: "MG-MOCK-0003", status: "request_received", payment_status: "unpaid", created_at: "2026-11-30 18:47:00", shipping: 590, lines: [["mock-p-05", 1], ["mock-p-03", 1]] },
];

// ---------- Génération SQL ----------
const sql = [
  "PRAGMA foreign_keys = OFF;",
  "DELETE FROM order_items WHERE id LIKE 'mock-%';",
  "DELETE FROM vendor_orders WHERE id LIKE 'mock-%';",
  "DELETE FROM orders WHERE id LIKE 'mock-%';",
  "DELETE FROM product_images WHERE id LIKE 'mock-%';",
  "DELETE FROM products WHERE id LIKE 'mock-%';",
  "DELETE FROM wholesaler_profiles WHERE id LIKE 'mock-%';",
  "DELETE FROM users WHERE id LIKE 'mock-%';",
];

for (const u of users) {
  const { salt, hash: h } = await hash(PASSWORD);
  sql.push(insert("users", { id: u.id, email: u.email, first_name: u.first_name, last_name: u.last_name, phone: u.phone ?? null, role: u.role, is_active: 1, password_salt: salt, password_hash: h, email_verified_at: "2026-09-01 00:00:00" }));
}
for (const s of suppliers) sql.push(insert("wholesaler_profiles", { reviewed_by: null, reviewed_at: null, rejection_reason: null, ...s }));
for (const p of products) {
  sql.push(insert("products", {
    id: p.id, name: p.name, slug: p.id.replace("mock-p-", "mock-") + "-" + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    description: p.description, category: p.category, supplier_price: p.supplier_price, price: p.price,
    in_stock: p.in_stock ?? 1, featured: p.featured, published: p.published ?? 1, specs: JSON.stringify(p.specs),
    wholesaler_id: p.sup, status: p.status, reviewed_by: p.status === "pending_review" ? null : "mock-user-admin",
    reviewed_at: p.status === "pending_review" ? null : "2026-11-01 12:00:00", rejection_reason: p.rejection_reason ?? null,
  }));
  sql.push(insert("product_images", { id: `mock-img-${p.id}`, product_id: p.id, image_url: p.image, position: 0 }));
}
const client = users[1];
for (const o of orders) {
  const bySupplier = new Map();
  for (const [pid, qty] of o.lines) {
    const p = findP(pid);
    if (!bySupplier.has(p.sup)) bySupplier.set(p.sup, []);
    bySupplier.get(p.sup).push({ p, qty });
  }
  const subtotal = o.lines.reduce((sum, [pid, qty]) => sum + findP(pid).price * 100 * qty, 0);
  sql.push(insert("orders", {
    id: o.id, reference: o.reference, user_id: client.id, customer_email: client.email, customer_first_name: client.first_name,
    customer_last_name: client.last_name, customer_phone: client.phone, status: o.status, payment_status: o.payment_status, currency: "EUR",
    subtotal_cents: subtotal, shipping_cents: o.shipping, discount_cents: 0, total_cents: subtotal + o.shipping,
    shipping_full_name: `${client.first_name} ${client.last_name}`, shipping_address_line1: "24 rue des Lilas", shipping_postal_code: "75020",
    shipping_city: "Paris", shipping_country_code: "FR", created_at: o.created_at, updated_at: o.created_at,
  }));
  let n = 0;
  for (const [supId, items] of bySupplier) {
    n += 1;
    const vo = `mock-vo-${o.id.slice(7)}-${n}`;
    const voStatus = { delivered: "delivered", shipped: "shipped", request_received: "pending" }[o.status];
    sql.push(insert("vendor_orders", { id: vo, order_id: o.id, wholesaler_profile_id: supId, seller_name_snapshot: suppliers.find((s) => s.id === supId).business_name, status: voStatus, subtotal_cents: items.reduce((s, { p, qty }) => s + p.price * 100 * qty, 0), shipping_cents: 0, created_at: o.created_at, updated_at: o.created_at }));
    items.forEach(({ p, qty }, i) => {
      sql.push(insert("order_items", { id: `${vo}-item-${i + 1}`, vendor_order_id: vo, product_id: p.id, product_name_snapshot: p.name, product_slug_snapshot: p.id, unit_price_cents: p.price * 100, quantity: qty, line_total_cents: p.price * 100 * qty }));
    });
  }
}
sql.push("PRAGMA foreign_keys = ON;");

mkdirSync(".wrangler", { recursive: true });
const file = ".wrangler/mock-seed.sql";
writeFileSync(file, sql.join("\n") + "\n");
console.log(`> ${sql.length} requêtes écrites dans ${file}, import dans la base locale…`);
execSync(`npx wrangler d1 execute maghitech-db --local --file=${file} --yes`, { stdio: "inherit" });
console.log("\nDonnées fictives chargées. Lance `npm run dev` puis ouvre http://localhost:3000");
