import { listCustomers } from "@/lib/admin";
import { requireAdminPage } from "@/lib/auth/session";
import { date, rupees } from "@/lib/format";

export default async function AdminCustomers() {
  await requireAdminPage();
  const customers = await listCustomers();

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Customers</h1>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Orders</th><th>Spent</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}{c.role === "admin" && <span className="ml-2 rounded-full bg-sand px-2 text-xs">admin</span>}</td>
                <td>{c.email}</td>
                <td>{date(c.joined)}</td>
                <td>{c.orders}</td>
                <td>{rupees(c.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {customers.length === 200 && <p className="text-sm">Showing the latest 200 accounts.</p>}
    </div>
  );
}
