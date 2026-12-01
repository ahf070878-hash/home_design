/**
 * WAHA-compatible WhatsApp gateway for Wujud Rumah.
 * Adapted from the Petugas Sholat gateway: Baileys auth is persisted on disk,
 * reconnects automatically, and exposes the small WAHA API surface used here.
 */
import makeWASocket, { Browsers, DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import express from "express";
import qrcode from "qrcode";
import qrcodeTerminal from "qrcode-terminal";
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT ?? "3010", 10);
const apiKey = process.env.WAHA_API_KEY?.trim();
const qrAccessToken = process.env.WAHA_QR_ACCESS_TOKEN?.trim();
const session = process.env.WAHA_SESSION?.trim() || "wujudrumah";
const authDirectory = process.env.WAHA_AUTH_DIR?.trim() || path.join(directory, "auth");

if (!apiKey || apiKey.length < 24) throw new Error("WAHA_API_KEY minimal 24 karakter wajib diisi.");
if (!qrAccessToken || qrAccessToken.length < 24) throw new Error("WAHA_QR_ACCESS_TOKEN minimal 24 karakter wajib diisi.");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "10mb" }));

let socket = null;
let status = "STOPPED";
let qrDataUrl = null;
let account = null;
let reconnectTimer = null;

function authorized(request) {
  return request.header("x-api-key") === apiKey;
}

function qrAuthorized(request) {
  return request.query.token === qrAccessToken || authorized(request);
}

function clearReconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = null;
}

async function startSession() {
  clearReconnect();
  status = "STARTING";
  qrDataUrl = null;
  const { state, saveCreds } = await useMultiFileAuthState(authDirectory);
  const { version } = await fetchLatestBaileysVersion();
  socket = makeWASocket({
    version,
    auth: state,
    browser: Browsers.ubuntu("Wujud Rumah"),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
    logger: { trace() {}, debug() {}, info() {}, warn() {}, error() {}, child() { return this; } },
  });

  socket.ev.on("creds.update", saveCreds);
  socket.ev.on("connection.update", async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      status = "SCAN_QR_CODE";
      qrcodeTerminal.generate(qr, { small: true });
      qrDataUrl = await qrcode.toDataURL(qr).catch(() => null);
    }
    if (connection === "open") {
      status = "WORKING";
      qrDataUrl = null;
      account = socket?.user ?? null;
      console.log("WhatsApp session connected.");
    }
    if (connection !== "close") return;
    account = null;
    const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
    if (reason === DisconnectReason.loggedOut) {
      status = "STOPPED";
      socket = null;
      try { rmSync(authDirectory, { recursive: true, force: true }); } catch {}
      console.warn("WhatsApp session logged out; scan the QR again.");
      return;
    }
    status = "STARTING";
    socket = null;
    reconnectTimer = setTimeout(() => startSession().catch(error => {
      status = "FAILED";
      console.error("Reconnect failed:", error.message);
    }), reason === DisconnectReason.restartRequired ? 1_000 : 5_000);
  });
}

function sessionPayload() {
  return { name: session, status, me: account, config: { webhooks: [] } };
}

app.get("/health", (_, response) => response.status(status === "FAILED" ? 503 : 200).json({ ok: status !== "FAILED", status }));

app.get("/api/sessions/:requestedSession", (request, response) => {
  if (!authorized(request)) return response.status(401).json({ error: "Unauthorized" });
  if (request.params.requestedSession !== session) return response.status(404).json({ error: "Session tidak ditemukan." });
  response.json(sessionPayload());
});

app.post("/api/sessions/:requestedSession/start", async (request, response) => {
  if (!authorized(request)) return response.status(401).json({ error: "Unauthorized" });
  if (request.params.requestedSession !== session) return response.status(404).json({ error: "Session tidak ditemukan." });
  if (status !== "WORKING" && status !== "STARTING" && status !== "SCAN_QR_CODE") await startSession();
  response.json(sessionPayload());
});

app.get("/api/qr", (request, response) => {
  if (!qrAuthorized(request)) return response.status(401).type("text/plain").send("Unauthorized");
  response.set("Cache-Control", "no-store");
  if (status !== "SCAN_QR_CODE" || !qrDataUrl) {
    return response.type("html").send(`<meta http-equiv="refresh" content="3"><main><h3>Status: ${status}</h3><p>Menunggu QR atau sesi WhatsApp sudah tersambung.</p></main>`);
  }
  return response.type("html").send(`<main style="font-family:system-ui;text-align:center;padding:2rem"><h2>Hubungkan WhatsApp Wujud Rumah</h2><p>WhatsApp → Perangkat tertaut → Tautkan perangkat.</p><img alt="QR WhatsApp" src="${qrDataUrl}" style="width:300px;max-width:100%"><p>QR kedaluwarsa dalam sekitar 60 detik.</p></main>`);
});

app.post("/api/sendText", async (request, response) => {
  if (!authorized(request)) return response.status(401).json({ error: "Unauthorized" });
  const chatId = typeof request.body?.chatId === "string" ? request.body.chatId.trim() : "";
  const text = typeof request.body?.text === "string" ? request.body.text.trim() : "";
  if (!chatId || !text) return response.status(400).json({ error: "chatId dan text wajib diisi." });
  if (status !== "WORKING" || !socket) return response.status(422).json({ error: `Session belum siap: ${status}` });
  try {
    const message = await socket.sendMessage(chatId, { text });
    response.json({ ok: true, messageId: message?.key?.id });
  } catch (error) {
    console.error("Unable to send WhatsApp message:", error.message);
    response.status(502).json({ error: "Pesan WhatsApp gagal dikirim." });
  }
});

app.post("/api/sessions/:requestedSession/logout", async (request, response) => {
  if (!authorized(request)) return response.status(401).json({ error: "Unauthorized" });
  if (request.params.requestedSession !== session) return response.status(404).json({ error: "Session tidak ditemukan." });
  clearReconnect();
  try { await socket?.logout(); } catch {}
  socket = null;
  account = null;
  qrDataUrl = null;
  status = "STOPPED";
  try { rmSync(authDirectory, { recursive: true, force: true }); } catch {}
  response.json({ name: session, status, message: "Sesi dihapus. Scan QR ulang diperlukan." });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`WAHA Wujud Rumah listening on ${port}`);
  startSession().catch(error => { status = "FAILED"; console.error(error); });
});
