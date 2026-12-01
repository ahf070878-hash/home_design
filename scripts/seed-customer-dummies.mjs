import { randomUUID } from "node:crypto";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL wajib diisi sebelum membuat data dummy customer.");

const customers = [
  { fullName: "Ayu Pratama", email: "ayu.pratama@example.com", buildLocation: "Bandung" },
  { fullName: "Raka Wibowo", email: "raka.wibowo@example.com", buildLocation: "Bekasi" },
  { fullName: "Nadia Putri", email: "nadia.putri@example.com", buildLocation: "Surabaya" },
];

const client = new Client({ connectionString });
await client.connect();

try {
  for (const customer of customers) {
    await client.query(
      `INSERT INTO users (id, full_name, email, build_location, otp_status, otp_verified_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'VERIFIED', NOW(), NOW(), NOW())
       ON CONFLICT (email) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         build_location = EXCLUDED.build_location,
         otp_status = 'VERIFIED',
         otp_verified_at = COALESCE(users.otp_verified_at, NOW()),
         updated_at = NOW()`,
      [randomUUID(), customer.fullName, customer.email, customer.buildLocation],
    );
  }
  console.log(`Data dummy customer siap: ${customers.length} akun.`);
} finally {
  await client.end();
}
