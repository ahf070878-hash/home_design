"use client";

import { FormEvent, useState } from "react";
import { UserPlus } from "lucide-react";
import { adminStyles } from "./admin-console";

const roles = [
  { value: "EDITOR", label: "Konten & katalog", note: "Kelola teks situs, media, dan produk desain." },
  { value: "OPERATIONS", label: "Operasional", note: "Kelola katalog, aset, dan data customer." },
  { value: "CUSTOMER_SERVICE", label: "Layanan customer", note: "Lihat dan tindak lanjuti data customer." },
  { value: "FINANCE", label: "Keuangan", note: "Akses ringkasan pembayaran dan keuangan." },
  { value: "ADMIN", label: "Administrator", note: "Akses penuh, termasuk konektor dan pengaturan akun." },
] as const;

export function AdminUserManager() {
  const [status, setStatus] = useState<string>("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setIsSubmitting(true);
    const form = event.currentTarget;
    const fields = new FormData(form);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      const body = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) throw new Error(body?.error || "Akun internal tidak dapat dibuat.");
      form.reset();
      setIsError(false);
      setStatus("Akun internal berhasil dibuat. Daftar user akan dimuat ulang.");
      window.setTimeout(() => window.location.reload(), 800);
    } catch (error) {
      setIsError(true);
      setStatus(error instanceof Error ? error.message : "Akun internal tidak dapat dibuat.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <section className={adminStyles.settingsGrid} aria-label="Tambah user internal">
    <form className={adminStyles.formCard} onSubmit={createUser}>
      <div className={adminStyles.cardHeader}><h2><UserPlus size={18}/>Tambah user internal</h2><p>Buat akun khusus staf. Akun customer tidak pernah dibuat dari halaman ini.</p></div>
      <div className={adminStyles.controlGrid}>
        <div className={adminStyles.field}><label htmlFor="internal-name">Nama</label><input id="internal-name" name="displayName" required maxLength={100} autoComplete="name" placeholder="Nama staf"/></div>
        <div className={adminStyles.field}><label htmlFor="internal-email">Email kantor</label><input id="internal-email" name="email" required type="email" maxLength={254} autoComplete="email" placeholder="nama@wujudrumah.com"/></div>
      </div>
      <div className={adminStyles.controlGrid}>
        <div className={adminStyles.field}><label htmlFor="internal-password">Password sementara</label><input id="internal-password" name="password" required type="password" minLength={12} maxLength={128} autoComplete="new-password" placeholder="Minimal 12 karakter"/><small>Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol.</small></div>
        <div className={adminStyles.field}><label htmlFor="internal-role">Peran</label><select id="internal-role" name="role" defaultValue="EDITOR">{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select><small>{roles.map((role) => `${role.label}: ${role.note}`).join(" ")}</small></div>
      </div>
      <div className={adminStyles.actions}><button className={adminStyles.primaryButton} type="submit" disabled={isSubmitting}>{isSubmitting ? "Membuat akun…" : "Buat akun internal"}</button></div>
      {status && <p className={`${adminStyles.status} ${isError ? adminStyles.error : adminStyles.success}`} role="status">{status}</p>}
    </form>
    <aside className={adminStyles.previewCard}><p className={adminStyles.previewLabel}>Matriks akses</p><h3>Hak akses minimum</h3><p>Berikan peran paling sempit yang cukup untuk pekerjaan staf. Administrator hanya untuk pemilik atau pengelola sistem.</p><span>Pengaturan konektor dan manajemen user hanya untuk Administrator.</span></aside>
  </section>;
}
