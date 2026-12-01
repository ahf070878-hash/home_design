import { CircleUserRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { connection } from "next/server";
import { AdminRole, Prisma } from "@/generated/prisma/client";
import { AdminConsole, adminStyles } from "@/components/admin-console";
import { AdminKpi, AdminStatus, EmptyTableRow } from "@/components/admin-data";
import { formatAdminDate } from "@/lib/admin-format";
import { prisma } from "@/lib/prisma";
import { AdminUserManager } from "@/components/admin-user-manager";

const roleLabels: Record<AdminRole, string> = {
  ADMIN: "Administrator",
  EDITOR: "Konten & katalog",
  OPERATIONS: "Operasional",
  CUSTOMER_SERVICE: "Layanan customer",
  FINANCE: "Keuangan",
};

export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  await connection();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const where: Prisma.AdminUserWhereInput = query ? { OR: [
    { displayName: { contains: query, mode: "insensitive" } },
    { email: { contains: query, mode: "insensitive" } },
  ] } : {};
  const [total, active, admins, users] = await Promise.all([
    prisma.adminUser.count(),
    prisma.adminUser.count({ where: { isActive: true } }),
    prisma.adminUser.count({ where: { role: "ADMIN", isActive: true } }),
    prisma.adminUser.findMany({ where, take: 100, orderBy: { createdAt: "desc" } }),
  ]);

  return <AdminConsole activeSection="users">
    <div className={adminStyles.pageHeader}><div><p className={adminStyles.overline}>Akses dan peran internal</p><h1>Data user</h1><p>Kelola akun tim yang memiliki akses ke Admin Console, terpisah dari akun customer.</p></div><span className={adminStyles.storageState}>Maksimal 100 hasil</span></div>
    <section className={adminStyles.kpiGrid} aria-label="Ringkasan user internal">
      <AdminKpi icon={<CircleUserRound size={18}/>} label="Total user" value={total} note="Akun internal admin"/>
      <AdminKpi icon={<ShieldCheck size={18}/>} label="Aktif" value={active} note="Dapat masuk ke console"/>
      <AdminKpi icon={<LockKeyhole size={18}/>} label="Administrator" value={admins} note="Memiliki akses penuh"/>
    </section>
    <AdminUserManager />
    <section className={adminStyles.dataPanel}>
      <div className={adminStyles.panelHeading}><div><h2>Daftar user internal</h2><p>Akun ini digunakan untuk mengelola konten, keuangan, dan operasional.</p></div></div>
      <form className={adminStyles.filterBar} method="get"><label><span>Cari</span><input name="q" defaultValue={query} placeholder="Nama atau email"/></label><button className={adminStyles.primaryButton} type="submit">Terapkan filter</button>{query && <a className={adminStyles.secondaryButton} href="/users">Reset</a>}</form>
      <div className={adminStyles.tableWrap}><table className={adminStyles.dataTable}><thead><tr><th>User</th><th>Email</th><th>Peran</th><th>Status</th><th>Login terakhir</th><th>Dibuat</th></tr></thead><tbody>
        {users.length ? users.map((user) => <tr key={user.id}><td><strong>{user.displayName}</strong><small>{user.id.slice(0, 8)}</small></td><td>{user.email}</td><td>{roleLabels[user.role]}</td><td><AdminStatus label={user.isActive ? "Aktif" : "Nonaktif"} tone={user.isActive ? "success" : "danger"}/></td><td>{user.lastLoginAt ? formatAdminDate(user.lastLoginAt) : "Belum pernah"}</td><td>{formatAdminDate(user.createdAt)}</td></tr>) : <EmptyTableRow colSpan={6}>Tidak ada user internal yang cocok.</EmptyTableRow>}
      </tbody></table></div>
    </section>
  </AdminConsole>;
}
