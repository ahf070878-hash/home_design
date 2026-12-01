"use client";

import { FormEvent, useRef, useState } from "react";
import { X } from "lucide-react";
import styles from "./admin-console.module.css";

const roles = [
  { value: "EDITOR", label: "Konten & katalog", note: "Kelola teks situs, media, dan produk desain." },
  { value: "OPERATIONS", label: "Operasional", note: "Kelola katalog, aset, dan data customer." },
  { value: "CUSTOMER_SERVICE", label: "Layanan customer", note: "Lihat dan tindak lanjuti data customer." },
  { value: "FINANCE", label: "Keuangan", note: "Akses ringkasan pembayaran dan keuangan." },
  { value: "ADMIN", label: "Administrator", note: "Akses penuh, termasuk konektor dan pengaturan akun." },
] as const;

export function AdminUserManager() {
  const dialogRef = useRef<HTMLDialogElement>(null);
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

  return <>
    <button className={styles.primaryButton} type="button" onClick={() => dialogRef.current?.showModal()}>Tambah user</button>
    <dialog className={styles.modal} ref={dialogRef} onClose={() => setStatus("")}>
      <form className={styles.modalCard} onSubmit={createUser}>
        <div className={styles.modalHeader}><div><h2>Tambah user internal</h2><p>Buat akun khusus staf.</p></div><button className={styles.compactButton} type="button" aria-label="Tutup" onClick={() => dialogRef.current?.close()}><X size={16}/></button></div>
      <div className={styles.controlGrid}>
        <div className={styles.field}><label htmlFor="internal-name">Nama</label><input id="internal-name" name="displayName" required maxLength={100} autoComplete="name" placeholder="Nama staf"/></div>
        <div className={styles.field}><label htmlFor="internal-email">Email kantor</label><input id="internal-email" name="email" required type="email" maxLength={254} autoComplete="email" placeholder="nama@wujudrumah.com"/></div>
      </div>
      <div className={styles.controlGrid}>
        <div className={styles.field}><label htmlFor="internal-password">Password sementara</label><input id="internal-password" name="password" required type="password" minLength={12} maxLength={128} autoComplete="new-password" placeholder="Minimal 12 karakter"/><small>Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol.</small></div>
        <div className={styles.field}><label htmlFor="internal-role">Peran</label><select id="internal-role" name="role" defaultValue="EDITOR">{roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select><small>{roles.map((role) => `${role.label}: ${role.note}`).join(" ")}</small></div>
      </div>
      <div className={styles.actions}><button className={styles.primaryButton} type="submit" disabled={isSubmitting}>{isSubmitting ? "Membuat akun…" : "Buat akun internal"}</button></div>
      {status && <p className={`${styles.status} ${isError ? styles.error : styles.success}`} role="status">{status}</p>}
      </form>
    </dialog>
  </>;
}
