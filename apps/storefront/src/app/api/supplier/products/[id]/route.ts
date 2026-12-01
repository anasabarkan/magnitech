import { getDatabase } from "@/lib/d1";
import { isSameOrigin } from "@/lib/auth";
import { getProductColumns, productFromBody } from "@/lib/product-records";
import { requireApprovedSupplier } from "@/lib/supplier-auth";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  const access = await requireApprovedSupplier(request);
  if ("response" in access) return access.response;
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });
  const { id } = await context.params;
  const db = await getDatabase();
  if (!db) return Response.json({ error: "Supplier database is unavailable." }, { status: 503 });
  const columns=await getProductColumns(db);
  if(!columns.has("wholesaler_id")||!columns.has("status"))return Response.json({error:"Supplier product moderation is not installed on this D1 database. Apply the non-destructive supplier schema migration first."},{status:503});
  const owned = await db.prepare("SELECT id FROM products WHERE id=? AND wholesaler_id=? AND status IN ('pending_review','rejected','archived') LIMIT 1").bind(id,access.user.wholesalerId).all<{id:string}>();
  if (!owned.results?.length) return Response.json({error:"This product cannot be edited."},{status:404});
  try {
    const product=productFromBody(await request.json());
    const supplierPriceColumn=columns.has("supplier_price_cents")?"supplier_price_cents":"supplier_price",priceColumn=columns.has("price_cents")?"price_cents":"price";
    const supplierPrice=columns.has("supplier_price_cents")?Math.round(product.supplierPrice*100):product.supplierPrice,price=columns.has("price_cents")?Math.round(product.price*100):product.price;
    const statements=[db.prepare(`UPDATE products SET name=?,slug=?,description=?,category=?,${supplierPriceColumn}=?,${priceColumn}=?,in_stock=?,featured=0,published=0,specs=?,status='pending_review',rejection_reason=NULL,reviewed_by=NULL,reviewed_at=NULL WHERE id=? AND wholesaler_id=?`)
      .bind(product.name,product.slug,product.description,product.category,supplierPrice,price,Number(product.inStock),JSON.stringify(product.specs),id,access.user.wholesalerId),
      db.prepare("DELETE FROM product_images WHERE product_id=?").bind(id)];
    product.images.forEach((image,position)=>statements.push(db.prepare("INSERT INTO product_images (id,product_id,image_url,position) VALUES (?,?,?,?)").bind(crypto.randomUUID(),id,image,position)));
    await db.batch(statements);
    return Response.json({id,status:"pending"},{headers:{"Cache-Control":"no-store"}});
  } catch(error) { const message=error instanceof Error?error.message:"Could not update product.";return Response.json({error:message},{status:/Invalid product/.test(message)?400:409}); }
}
