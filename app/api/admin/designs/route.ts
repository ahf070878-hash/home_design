import { basename, extname } from "node:path";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { isAdminMutationAuthorized } from "@/lib/admin-auth";
import { mediaAssetExists } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const designSelect = {
  id: true, code: true, name: true, type: true, style: true,
  minLandWidthM: true, minLandLengthM: true, floors: true, bedrooms: true, bathrooms: true,
  blueprintPrice: true, baseRab: true, mainImageUrl: true, mediaPackageName: true,
  mediaPackageCaption: true, galleryImageUrls: true, isActive: true, createdAt: true, updatedAt: true,
} satisfies Prisma.DesignSelect;

type DesignResult = Prisma.DesignGetPayload<{ select: typeof designSelect }>;

function serializeDesign(design: DesignResult) {
  return {
    ...design,
    minLandWidthM: Number(design.minLandWidthM),
    minLandLengthM: Number(design.minLandLengthM),
    blueprintPrice: Number(design.blueprintPrice),
    baseRab: Number(design.baseRab),
  };
}

function mediaFileName(value: unknown) {
  if (typeof value !== "string") return null;
  const prefix = value.startsWith("/api/media/") ? "/api/media/" : value.startsWith("/uploads/media/") ? "/uploads/media/" : null;
  if (!prefix) return null;
  try {
    const fileName = decodeURIComponent(value.slice(prefix.length));
    if (!fileName || fileName.startsWith(".") || basename(fileName) !== fileName || !IMAGE_EXTENSIONS.has(extname(fileName).toLowerCase())) return null;
    return fileName;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) throw new Error(`${label} wajib diisi dan maksimal ${maxLength} karakter.`);
  return value.trim();
}

function finiteNumber(value: unknown, label: string, minimum: number, integer = false) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < minimum || (integer && !Number.isInteger(value))) {
    throw new Error(`${label} harus berupa angka${integer ? " bulat" : ""} minimal ${minimum}.`);
  }
  return value;
}

export async function GET() {
  const designs = await prisma.design.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }], select: designSelect });
  return NextResponse.json({ designs: designs.map(serializeDesign) }, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(request: Request) {
  if (!isAdminMutationAuthorized(request)) return NextResponse.json({ error: "Sesi atau token admin tidak valid." }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || typeof body.id !== "string" || !body.id) return NextResponse.json({ error: "Desain tidak valid." }, { status: 400 });

  const data: Prisma.DesignUpdateInput = {};
  try {
    if ("code" in body) {
      const code = requiredText(body.code, "Kode desain", 40);
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(code)) throw new Error("Kode desain hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.");
      data.code = code;
    }
    if ("name" in body) data.name = requiredText(body.name, "Nama desain", 100);
    if ("style" in body) data.style = requiredText(body.style, "Gaya arsitektur", 80);
    if ("type" in body) data.type = finiteNumber(body.type, "Tipe bangunan", 1, true);
    if ("minLandWidthM" in body) data.minLandWidthM = finiteNumber(body.minLandWidthM, "Lebar tanah", 1);
    if ("minLandLengthM" in body) data.minLandLengthM = finiteNumber(body.minLandLengthM, "Panjang tanah", 1);
    if ("floors" in body) data.floors = finiteNumber(body.floors, "Jumlah lantai", 1, true);
    if ("bedrooms" in body) data.bedrooms = finiteNumber(body.bedrooms, "Jumlah kamar tidur", 0, true);
    if ("bathrooms" in body) data.bathrooms = finiteNumber(body.bathrooms, "Jumlah kamar mandi", 0, true);
    if ("blueprintPrice" in body) data.blueprintPrice = finiteNumber(body.blueprintPrice, "Harga blueprint", 0);
    if ("baseRab" in body) data.baseRab = finiteNumber(body.baseRab, "Estimasi RAB", 0);
    if ("mediaPackageName" in body) data.mediaPackageName = body.mediaPackageName === null || body.mediaPackageName === "" ? null : requiredText(body.mediaPackageName, "Nama paket", 80);
    if ("mediaPackageCaption" in body) data.mediaPackageCaption = body.mediaPackageCaption === null || body.mediaPackageCaption === "" ? null : requiredText(body.mediaPackageCaption, "Caption paket", 240);
    if ("isActive" in body) {
      if (typeof body.isActive !== "boolean") throw new Error("Status publikasi tidak valid.");
      data.isActive = body.isActive;
    }
    if ("mainImageUrl" in body) {
      const fileName = mediaFileName(body.mainImageUrl);
      if (!fileName) throw new Error("Pilih gambar dari Pustaka Aset.");
      if (!await mediaAssetExists(fileName)) return NextResponse.json({ error: "File media tidak ditemukan." }, { status: 404 });
      data.mainImageUrl = body.mainImageUrl as string;
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Data desain tidak valid." }, { status: 400 });
  }

  if (Object.keys(data).length === 0) return NextResponse.json({ error: "Tidak ada perubahan desain untuk disimpan." }, { status: 400 });

  try {
    const design = await prisma.design.update({ where: { id: body.id }, data, select: designSelect });
    return NextResponse.json({ design: serializeDesign(design) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Kode desain sudah digunakan." }, { status: 409 });
    return NextResponse.json({ error: "Desain tidak ditemukan." }, { status: 404 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminMutationAuthorized(request)) return NextResponse.json({ error: "Sesi atau token admin tidak valid." }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || typeof body.id !== "string" || !body.id) return NextResponse.json({ error: "Desain tidak valid." }, { status: 400 });

  try {
    const orderCount = await prisma.designOrder.count({ where: { designId: body.id } });
    if (orderCount > 0) return NextResponse.json({ error: "Desain sudah dipakai dalam pesanan dan tidak dapat dihapus. Tarik publikasinya agar tidak tampil di katalog." }, { status: 409 });
    await prisma.design.delete({ where: { id: body.id } });
    return NextResponse.json({ deletedId: body.id });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json({ error: "Desain masih terhubung ke data lain dan tidak dapat dihapus. Tarik publikasinya sebagai gantinya." }, { status: 409 });
    }
    return NextResponse.json({ error: "Desain tidak ditemukan." }, { status: 404 });
  }
}
