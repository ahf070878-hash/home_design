import { ShieldCheck } from "lucide-react";
import { AdminConsole, adminStyles } from "@/components/admin-console";

const roles = [
  ["Administrator", "Akses penuh: akun staf, konektor, konten, katalog, customer, dan keuangan."],
  ["Konten & katalog", "Mengelola teks situs, media, dan produk desain."],
  ["Operasional", "Mengelola katalog, aset, dan data customer."],
  ["Layanan customer", "Melihat data customer untuk tindak lanjut layanan."],
  ["Keuangan", "Mengakses ringkasan pembayaran dan keuangan."],
] as const;

export default function UserRolesPage() {
  return <AdminConsole activeSection="users">
    <div className={adminStyles.pageHeader}><div><p className={adminStyles.overline}>Akses dan peran internal</p><h1>Matriks role</h1><p>Gunakan hak akses paling minimum yang sesuai dengan pekerjaan staf.</p></div></div>
    <section className={adminStyles.dataPanel}>
      <div className={adminStyles.panelHeading}><div><h2>Hak akses per role</h2><p>Pengaturan konektor dan pengelolaan akun internal hanya tersedia bagi Administrator.</p></div><ShieldCheck size={22}/></div>
      <div className={adminStyles.tableWrap}><table className={adminStyles.dataTable}><thead><tr><th>Role</th><th>Akses</th></tr></thead><tbody>{roles.map(([role, access]) => <tr key={role}><td><strong>{role}</strong></td><td>{access}</td></tr>)}</tbody></table></div>
    </section>
  </AdminConsole>;
}
