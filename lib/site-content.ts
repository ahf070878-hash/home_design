import type { Prisma } from "@/generated/prisma/client";

export const SITE_CONTENT_SETTING_KEY = "site_content";

export type SiteContent = {
  navigation: {
    utilityTagline: string;
    searchPlaceholder: string;
    searchButton: string;
    accountButton: string;
    startButton: string;
    allDesigns: string;
    smallTypes: string;
    mediumTypes: string;
    largeTypes: string;
    styles: string;
    about: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    submitButton: string;
    popularLabel: string;
  };
  valuePropositions: Array<{ title: string; description: string }>;
  styleSection: {
    eyebrow: string;
    title: string;
    allDesignsLabel: string;
    descriptions: string[];
  };
  catalog: {
    eyebrow: string;
    title: string;
    description: string;
  };
  decision: {
    eyebrow: string;
    title: string;
    description: string;
    button: string;
    steps: Array<{ title: string; description: string }>;
  };
  footer: {
    tagline: string;
    meta: string;
  };
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  navigation: {
    utilityTagline: "Paket desain siap bangun untuk lahan Indonesia",
    searchPlaceholder: "Cari type, gaya, atau luas",
    searchButton: "Cari",
    accountButton: "Masuk / Daftar",
    startButton: "Mulai dari lahan",
    allDesigns: "Semua desain",
    smallTypes: "Type 36–45",
    mediumTypes: "Type 50–72",
    largeTypes: "Type 75–120",
    styles: "Gaya rumah",
    about: "Tentang paket desain",
  },
  hero: {
    eyebrow: "Katalog paket desain rumah siap bangun",
    title: "Temukan desain yang benar-benar muat di lahan Anda.",
    description: "Jelajahi denah, fasad, spesifikasi, dan estimasi RAB. Masukkan ukuran lahan agar setiap desain menunjukkan kecocokan yang sebenarnya.",
    submitButton: "Temukan desain",
    popularLabel: "Populer:",
  },
  valuePropositions: [
    { title: "Mulai dari lahan", description: "Hasil sesuai ukuran nyata" },
    { title: "Dokumen lengkap", description: "DED, DWG, BOM, dan RAB" },
    { title: "Langkah 1–7 bebas login", description: "Pilihan tersimpan selama proses" },
    { title: "Biaya transparan", description: "Material tidak masuk checkout" },
  ],
  styleSection: {
    eyebrow: "Jelajahi berdasarkan gaya",
    title: "Rumah untuk cara hidup Anda.",
    allDesignsLabel: "Lihat semua desain",
    descriptions: [
      "Teduh, terbuka, dan cocok untuk iklim Indonesia.",
      "Ruang efisien dengan garis arsitektur yang bersih.",
      "Hangat, tenang, dan fokus pada fungsi sehari-hari.",
      "Karakter lokal dengan kenyamanan masa kini.",
    ],
  },
  catalog: {
    eyebrow: "Katalog Wujud Rumah",
    title: "Desain rumah pilihan.",
    description: "Semua desain tetap ditampilkan. Jika tidak muat, Anda akan melihat kekurangan lebar atau panjang dan jalur adaptasinya.",
  },
  decision: {
    eyebrow: "Dari pilihan menjadi bangunan",
    title: "Satu alur, tanpa biaya yang disamarkan.",
    description: "Pilih desain dan material sebagai spesifikasi. Checkout hanya mencakup paket blueprint serta adaptasi custom bila diperlukan.",
    button: "Mulai dari ukuran lahan",
    steps: [
      { title: "Ukur dan cocokkan", description: "Masukkan lebar, panjang, serta lokasi pembangunan." },
      { title: "Pilih dan bandingkan", description: "Tinjau maksimal tiga type, fasad, denah, dan estimasi RAB." },
      { title: "Bayar dan bangun", description: "Dapatkan file kerja serta voucher QR material setelah pembayaran." },
    ],
  },
  footer: {
    tagline: "Bangun dari keputusan yang bisa diperiksa.",
    meta: "Blueprint marketplace · Wujud Rumah · 2026",
  },
};

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
}
function text(record: JsonRecord, key: string, fallback: string, maxLength = 500) {
  const value = record[key];
  if (typeof value !== "string") return fallback;
  const normalized = value.trim();
  return normalized && normalized.length <= maxLength ? normalized : fallback;
}

function parsePairs(value: unknown, defaults: Array<{ title: string; description: string }>) {
  const items = Array.isArray(value) ? value : [];
  return defaults.map((fallback, index) => {
    const item = asRecord(items[index]);
    return {
      title: text(item, "title", fallback.title, 120),
      description: text(item, "description", fallback.description, 300),
    };
  });
}

export function parseSiteContent(value: Prisma.JsonValue | unknown): SiteContent {
  const root = asRecord(value);
  const navigation = asRecord(root.navigation);
  const hero = asRecord(root.hero);
  const styleSection = asRecord(root.styleSection);
  const catalog = asRecord(root.catalog);
  const decision = asRecord(root.decision);
  const footer = asRecord(root.footer);
  const descriptions = Array.isArray(styleSection.descriptions) ? styleSection.descriptions : [];

  return {
    navigation: {
      utilityTagline: text(navigation, "utilityTagline", DEFAULT_SITE_CONTENT.navigation.utilityTagline, 160),
      searchPlaceholder: text(navigation, "searchPlaceholder", DEFAULT_SITE_CONTENT.navigation.searchPlaceholder, 100),
      searchButton: text(navigation, "searchButton", DEFAULT_SITE_CONTENT.navigation.searchButton, 40),
      accountButton: text(navigation, "accountButton", DEFAULT_SITE_CONTENT.navigation.accountButton, 60),
      startButton: text(navigation, "startButton", DEFAULT_SITE_CONTENT.navigation.startButton, 60),
      allDesigns: text(navigation, "allDesigns", DEFAULT_SITE_CONTENT.navigation.allDesigns, 60),
      smallTypes: text(navigation, "smallTypes", DEFAULT_SITE_CONTENT.navigation.smallTypes, 60),
      mediumTypes: text(navigation, "mediumTypes", DEFAULT_SITE_CONTENT.navigation.mediumTypes, 60),
      largeTypes: text(navigation, "largeTypes", DEFAULT_SITE_CONTENT.navigation.largeTypes, 60),
      styles: text(navigation, "styles", DEFAULT_SITE_CONTENT.navigation.styles, 60),
      about: text(navigation, "about", DEFAULT_SITE_CONTENT.navigation.about, 80),
    },
    hero: {
      eyebrow: text(hero, "eyebrow", DEFAULT_SITE_CONTENT.hero.eyebrow, 120),
      title: text(hero, "title", DEFAULT_SITE_CONTENT.hero.title, 180),
      description: text(hero, "description", DEFAULT_SITE_CONTENT.hero.description),
      submitButton: text(hero, "submitButton", DEFAULT_SITE_CONTENT.hero.submitButton, 60),
      popularLabel: text(hero, "popularLabel", DEFAULT_SITE_CONTENT.hero.popularLabel, 40),
    },
    valuePropositions: parsePairs(root.valuePropositions, DEFAULT_SITE_CONTENT.valuePropositions),
    styleSection: {
      eyebrow: text(styleSection, "eyebrow", DEFAULT_SITE_CONTENT.styleSection.eyebrow, 120),
      title: text(styleSection, "title", DEFAULT_SITE_CONTENT.styleSection.title, 180),
      allDesignsLabel: text(styleSection, "allDesignsLabel", DEFAULT_SITE_CONTENT.styleSection.allDesignsLabel, 80),
      descriptions: DEFAULT_SITE_CONTENT.styleSection.descriptions.map((fallback, index) => typeof descriptions[index] === "string" && descriptions[index].trim() && descriptions[index].length <= 300 ? descriptions[index].trim() : fallback),
    },
    catalog: {
      eyebrow: text(catalog, "eyebrow", DEFAULT_SITE_CONTENT.catalog.eyebrow, 120),
      title: text(catalog, "title", DEFAULT_SITE_CONTENT.catalog.title, 180),
      description: text(catalog, "description", DEFAULT_SITE_CONTENT.catalog.description),
    },
    decision: {
      eyebrow: text(decision, "eyebrow", DEFAULT_SITE_CONTENT.decision.eyebrow, 120),
      title: text(decision, "title", DEFAULT_SITE_CONTENT.decision.title, 180),
      description: text(decision, "description", DEFAULT_SITE_CONTENT.decision.description),
      button: text(decision, "button", DEFAULT_SITE_CONTENT.decision.button, 80),
      steps: parsePairs(decision.steps, DEFAULT_SITE_CONTENT.decision.steps),
    },
    footer: {
      tagline: text(footer, "tagline", DEFAULT_SITE_CONTENT.footer.tagline, 180),
      meta: text(footer, "meta", DEFAULT_SITE_CONTENT.footer.meta, 180),
    },
  };
}

