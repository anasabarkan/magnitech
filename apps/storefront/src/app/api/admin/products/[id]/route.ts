import { requireAdmin, sameOrigin } from "@/lib/admin-auth";
import { getDatabase } from "@/lib/d1";
import { getProductColumns, productFromBody } from "@/lib/product-records";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const { id } = await context.params;
    const db = await getDatabase();
    if (!db) return Response.json({ error: "D1 binding MAGHITECH_DB is not configured" }, { status: 503 });
    const product = productFromBody(await request.json());
    const columns = await getProductColumns(db);
    const supplierPriceColumn = columns.has("supplier_price_cents") ? "supplier_price_cents" : "supplier_price";
    const priceColumn = columns.has("price_cents") ? "price_cents" : "price";
    const supplierPrice = columns.has("supplier_price_cents") ? Math.round(product.supplierPrice * 100) : product.supplierPrice;
    const price = columns.has("price_cents") ? Math.round(product.price * 100) : product.price;
    const updates = ["name=?","slug=?","description=?","category=?",`${supplierPriceColumn}=?`,`${priceColumn}=?`,"in_stock=?","featured=?","published=?","specs=?"];
    const values:unknown[]=[product.name,product.slug,product.description,product.category,supplierPrice,price,Number(product.inStock),Number(product.featured),Number(product.published),JSON.stringify(product.specs)];
    if(columns.has("status")){updates.push("status=?");values.push(product.published?"approved":"draft")}
    values.push(id);
    const statements = [db.prepare(`UPDATE products SET ${updates.join(",")} WHERE id=?`).bind(...values),
      db.prepare("DELETE FROM product_images WHERE product_id=?").bind(id)];
    product.images.forEach((url, position) => statements.push(db.prepare("INSERT INTO product_images (id,product_id,image_url,position) VALUES (?,?,?,?)").bind(crypto.randomUUID(), id, url, position)));
    await db.batch(statements);
    const { results } = await db.prepare("SELECT id FROM products WHERE id=?").bind(id).all<{ id: string }>();
    if (!results?.length) return Response.json({ error: "Product not found" }, { status: 404 });
    return Response.json({ ...product, id }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof Error && error.message.startsWith("Invalid product") ? 400 : 409;
    return Response.json({ error: error instanceof Error ? error.message : "Could not update product" }, { status });
  }
}

export async function DELETE(request: Request, context: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const { id } = await context.params;
    const db = await getDatabase();
    if (!db) return Response.json({ error: "D1 binding MAGHITECH_DB is not configured" }, { status: 503 });
    await db.prepare("DELETE FROM products WHERE id=?").bind(id).run();
    return Response.json({ deleted: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not delete product" }, { status: 500 });
  }
}
