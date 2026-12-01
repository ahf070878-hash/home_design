export const OTP_DELIVERY_SETTING_KEY = "otp_delivery";

export type OtpDeliverySettings = {
  emailEnabled: boolean;
  emailFrom: string;
  whatsappEnabled: boolean;
  wahaBaseUrl: string;
  wahaSession: string;
  whatsappSenderLabel: string;
};

export const DEFAULT_OTP_DELIVERY_SETTINGS: OtpDeliverySettings = {
  emailEnabled: true,
  emailFrom: "",
  whatsappEnabled: false,
  wahaBaseUrl: "",
  wahaSession: "default",
  whatsappSenderLabel: "Wujud Rumah",
};

const text = (value: unknown, fallback: string, max = 240) => typeof value === "string" ? value.trim().slice(0, max) : fallback;

export function parseOtpDeliverySettings(value: unknown): OtpDeliverySettings {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const baseUrl = text(source.wahaBaseUrl, "");
  const safeUrl = baseUrl && /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(baseUrl) ? baseUrl.replace(/\/$/, "") : "";
  return {
    emailEnabled: source.emailEnabled !== false,
    emailFrom: text(source.emailFrom, "", 254),
    whatsappEnabled: source.whatsappEnabled === true,
    wahaBaseUrl: safeUrl,
    wahaSession: text(source.wahaSession, "default", 80) || "default",
    whatsappSenderLabel: text(source.whatsappSenderLabel, "Wujud Rumah", 80) || "Wujud Rumah",
  };
}

export function emailFromFor(settings: OtpDeliverySettings) {
  return settings.emailFrom || process.env.EMAIL_FROM?.trim() || "";
}
