import { getDatabase } from "@/lib/d1";
import { isSameOrigin } from "@/lib/auth";
import { getProductColumns, normalizeProduct, productFromBody, type DbProductRow } from "@/lib/product-records";
import { requireApprovedSupplier } from "@/lib/supplier-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await requireApprovedSupplier(request);
  if ("response" in access) return access.response;
  const db = await getDatabase();
  if (!db) return Response.json({ error: "Supplier database is unavailable." }, { status: 503 });
  const { results = [] } = await db.prepare(`SELECT p.*,i.image_url FROM products p LEFT JOIN product_images i ON i.product_id=p.id
    WHERE p.wholesaler_id=? ORDER BY i.position ASC`).bind(access.user.wholesalerId).all<DbProductRow & { image_url: string | null }>();
  const grouped = new Map<string, ReturnType<typeof normalizeProduct>>();
  for (const row of results) {
    let product = grouped.get(row.id);
    if (!product) { product = normalizeProduct(row); grouped.set(row.id, product); }
    else if (row.image_url) product.images.push(row.image_url);
  }
  return Response.json([...grouped.values()], { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const access = await requireApprovedSupplier(request);
  if ("response" in access) return access.response;
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });
  const db = await getDatabase();
  if (!db) return Response.json({ error: "Supplier database is unavailable." }, { status: 503 });
  try {
    const product = productFromBody(await request.json());
    product.id = crypto.randomUUID(); product.published = false; product.featured = false; product.status = "pending_review"; product.wholesalerId = access.user.wholesalerId ?? null;
    const columns = await getProductColumns(db);
    if (!columns.has("wholesaler_id") || !columns.has("status")) return Response.json({ error: "Supplier product moderation is not installed on this D1 database. Apply the non-destructive supplier schema migration first." }, { status: 503 });
    const supplierPriceColumn = columns.has("supplier_price_cents") ? "supplier_price_cents" : "supplier_price";
    const priceColumn = columns.has("price_cents") ? "price_cents" : "price";
    const supplierPrice = columns.has("supplier_price_cents") ? Math.round(product.supplierPrice * 100) : product.supplierPrice;
    const price = columns.has("price_cents") ? Math.round(product.price * 100) : product.price;
    const fields=["id","name","slug","description","category",supplierPriceColumn,priceColumn,"in_stock","featured","published","specs","wholesaler_id","status"];
    const values:unknown[]=[product.id,product.name,product.slug,product.description,product.category,supplierPrice,price,Number(product.inStock),0,0,JSON.stringify(product.specs),access.user.wholesalerId,"pending_review"];
    const statements = [db.prepare(`INSERT INTO products (${fields.join(",")}) VALUES (${fields.map(()=>"?").join(",")})`).bind(...values)];
    product.images.forEach((image,position)=>statements.push(db.prepare("INSERT INTO product_images (id,product_id,image_url,position) VALUES (?,?,?,?)").bind(crypto.randomUUID(),product.id,image,position)));
    await db.batch(statements);
    return Response.json(product,{status:201,headers:{"Cache-Control":"no-store"}});
  } catch (error) {
    const message=error instanceof Error?error.message:"Could not submit product.";
    return Response.json({error:message},{status:/Invalid product/.test(message)?400:409});
  }
}
