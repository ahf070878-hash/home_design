import type { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { BadgeDollarSign, ChevronDown, House, Image, KeyRound, LayoutDashboard, LibraryBig, LockKeyhole, LogOut, Palette, Settings, Type, Users } from "lucide-react";
import styles from "./admin-console.module.css";
import { ADMIN_SESSION_COOKIE, readAdminSessionToken, type AdminRole } from "@/lib/admin-auth";

type AdminSection = "dashboard" | "settings" | "media" | "products" | "finance" | "customers" | "users";

const sectionLabels: Record<AdminSection, string> = {
  dashboard: "Ringkasan operasional",
  settings: "Setting",
  media: "Pengelolaan aset",
  products: "Produk dan desain",
  finance: "Keuangan dan pembayaran",
  customers: "Data customer",
  users: "Data user internal",
};

export async function AdminConsole({ children, activeSection = "settings" }: { children: ReactNode; activeSection?: AdminSection }) {
  const session = readAdminSessionToken((await cookies()).get(ADMIN_SESSION_COOKIE)?.value);
  const role: AdminRole = session?.role ?? "EDITOR";
  const canEditContent = role === "ADMIN" || role === "EDITOR";
  const canManageCatalog = canEditContent || role === "OPERATIONS";
  const canViewFinance = role === "ADMIN" || role === "FINANCE";
  const canViewCustomers = role === "ADMIN" || role === "OPERATIONS" || role === "CUSTOMER_SERVICE";
  const isAdmin = role === "ADMIN";
  return <div className={styles.console}>
    <aside className={styles.sidebar}>
      <div className={styles.identity}><span className={styles.mark}>HB</span><div><strong>HuniBangun</strong><small>Admin Console</small></div></div>
      <nav className={styles.navigation} aria-label="Navigasi admin">
        <p>Workspace</p>
        <Link className={activeSection === "dashboard" ? styles.activeItem : undefined} href="/admin" aria-current={activeSection === "dashboard" ? "page" : undefined}><LayoutDashboard size={18}/>Ringkasan</Link>
        {canEditContent && <details className={styles.navGroup} open={activeSection === "settings"}>
          <summary className={activeSection === "settings" ? styles.activeItem : undefined}><Settings size={18}/><span>Setting</span><ChevronDown className={styles.navChevron} size={16}/></summary>
          <div className={styles.subNavigation} aria-label="Submenu setting">
            <Link href="/pengaturan#konektor"><KeyRound size={15}/>Verifikasi &amp; konektor</Link>
            <Link href="/pengaturan#konten"><Type size={15}/>Konten &amp; teks</Link>
            <Link href="/pengaturan#hero"><Image size={15}/>Media hero</Link>
            <Link href="/pengaturan#tipografi"><Palette size={15}/>Tipografi &amp; warna</Link>
          </div>
        </details>}
        {canManageCatalog && <Link className={activeSection === "media" ? styles.activeItem : undefined} href="/media" aria-current={activeSection === "media" ? "page" : undefined}><LibraryBig size={18}/>Pustaka aset</Link>}
        {canManageCatalog && <Link className={activeSection === "products" ? styles.activeItem : undefined} href="/products" aria-current={activeSection === "products" ? "page" : undefined}><House size={18}/>Produk &amp; desain</Link>}
        {canViewFinance && <Link className={activeSection === "finance" ? styles.activeItem : undefined} href="/finance" aria-current={activeSection === "finance" ? "page" : undefined}><BadgeDollarSign size={18}/>Keuangan</Link>}
        {canViewCustomers && <Link className={activeSection === "customers" ? styles.activeItem : undefined} href="/customers" aria-current={activeSection === "customers" ? "page" : undefined}><Users size={18}/>Data customer</Link>}
        {isAdmin && <details className={styles.navGroup} open={activeSection === "users"}>
          <summary className={activeSection === "users" ? styles.activeItem : undefined}><Users size={18}/><span>Data user</span><ChevronDown className={styles.navChevron} size={16}/></summary>
          <div className={styles.subNavigation} aria-label="Submenu data user">
            <Link href="/users"><Users size={15}/>Daftar user</Link>
            <Link href="/users/roles"><LockKeyhole size={15}/>Matriks role</Link>
          </div>
        </details>}
      </nav>
      <div className={styles.security}><LockKeyhole size={17}/><div><strong>Permukaan terpisah</strong><small>Admin · port 3016</small></div></div>
    </aside>
    <div className={styles.workspace}>
      <header className={styles.topbar}><div><Settings size={17}/><span>{sectionLabels[activeSection]}</span></div><div className={styles.topbarActions}><span className={styles.environment}><i/>Role {role}</span><form action="/api/admin/auth/logout" method="post"><button type="submit"><LogOut size={15}/>Keluar</button></form></div></header>
      <main className={styles.content}>{children}</main>
    </div>
  </div>;
}

export { styles as adminStyles };
