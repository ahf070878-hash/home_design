import Link from "next/link";
import { CircleUserRound, LandPlot, LockKeyhole, ShieldCheck } from "lucide-react";
import { connection } from "next/server";
import { OtpStatus, Prisma } from "@/generated/prisma/client";
import { AdminConsole, adminStyles } from "@/components/admin-console";
import { AdminKpi, AdminStatus, EmptyTableRow } from "@/components/admin-data";
import { formatAdminDate, otpStatusLabels } from "@/lib/admin-format";
import { prisma } from "@/lib/prisma";

const allowedStatuses = new Set<string>(Object.values(OtpStatus));
function otpTone(status: OtpStatus) { return status === "VERIFIED" ? "success" as const : status === "LOCKED" ? "danger" as const : "warning" as const; }

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  await connection();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const status = typeof params.status === "string" && allowedStatuses.has(params.status) ? params.status as OtpStatus : undefined;
  const where: Prisma.UserWhereInput = { ...(status ? { otpStatus: status } : {}), ...(query ? { OR: [
    { fullName: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }, { buildLocation: { contains: query, mode: "insensitive" } },
  ] } : {}) };
  const [total, verified, pending, locked, customers] = await Promise.all([
    prisma.user.count(), prisma.user.count({ where: { otpStatus: "VERIFIED" } }), prisma.user.count({ where: { otpStatus: "PENDING" } }), prisma.user.count({ where: { otpStatus: "LOCKED" } }),
    prisma.user.findMany({ where, take: 100, orderBy: { createdAt: "desc" }, include: { _count: { select: { lands: true, orders: true, notifications: true } } } }),
  ]);
  return <AdminConsole activeSection="customers">
    <div className={adminStyles.pageHeader}><div><p className={adminStyles.overline}>Pelanggan dan pembelian</p><h1>Data customer</h1><p>Customer yang telah mendaftar dan menyelesaikan verifikasi OTP email.</p></div><span className={adminStyles.storageState}>Maksimal 100 hasil</span></div>
    <section className={adminStyles.kpiGrid} aria-label="Ringkasan customer"><AdminKpi icon={<CircleUserRound size={18}/>} label="Total customer" value={total} note="Akun customer yang tersimpan"/><AdminKpi icon={<ShieldCheck size={18}/>} label="Terverifikasi" value={verified} note="OTP email berhasil diverifikasi"/><AdminKpi icon={<LandPlot size={18}/>} label="Menunggu OTP" value={pending} note="Belum menyelesaikan verifikasi"/><AdminKpi icon={<LockKeyhole size={18}/>} label="Terkunci" value={locked} note="Memerlukan pemeriksaan manual"/></section>
    <section className={adminStyles.dataPanel}><div className={adminStyles.panelHeading}><div><h2>Daftar customer</h2><p>Data akun tersimpan setelah verifikasi email selesai.</p></div></div><form className={adminStyles.filterBar} method="get"><label><span>Cari</span><input name="q" defaultValue={query} placeholder="Nama, email, atau lokasi"/></label><label><span>Status OTP</span><select name="status" defaultValue={status ?? ""}><option value="">Semua status</option>{Object.values(OtpStatus).map((value) => <option key={value} value={value}>{otpStatusLabels[value]}</option>)}</select></label><button className={adminStyles.primaryButton} type="submit">Terapkan filter</button>{(query || status) && <Link className={adminStyles.secondaryButton} href="/customers">Reset</Link>}</form><div className={adminStyles.tableWrap}><table className={adminStyles.dataTable}><thead><tr><th>Customer</th><th>Email</th><th>Lokasi bangun</th><th>Status OTP</th><th>Lahan</th><th>Pesanan</th><th>Notifikasi</th><th>Bergabung</th></tr></thead><tbody>{customers.length ? customers.map((customer) => <tr key={customer.id}><td><strong>{customer.fullName}</strong><small>{customer.id.slice(0, 8)}</small></td><td>{customer.email ?? "—"}</td><td>{customer.buildLocation}</td><td><AdminStatus label={otpStatusLabels[customer.otpStatus]} tone={otpTone(customer.otpStatus)}/></td><td>{customer._count.lands}</td><td>{customer._count.orders}</td><td>{customer._count.notifications}</td><td>{formatAdminDate(customer.createdAt)}</td></tr>) : <EmptyTableRow colSpan={8}>Belum ada customer yang terdaftar.</EmptyTableRow>}</tbody></table></div></section>
  </AdminConsole>;
}
