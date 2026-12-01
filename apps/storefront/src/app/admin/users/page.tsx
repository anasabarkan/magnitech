import Link from "next/link";
import CreateAdminForm from "./create-admin-form";

export const dynamic = "force-dynamic";

export default function AdminUsersPage() {
  return <main className="page-wrap admin-page admin-user-page">
    <div className="shop-top"><div><p className="overline">MAGNITECH · ACCESS CONTROL</p><h1>Create an<br/><em>Admin.</em></h1></div><Link className="text-button" href="/admin">← Back to admin</Link></div>
    <p className="login-copy">Create a named Admin account stored in D1. Only the deployment super admin can create additional Admin accounts.</p>
    <CreateAdminForm />
  </main>;
}
