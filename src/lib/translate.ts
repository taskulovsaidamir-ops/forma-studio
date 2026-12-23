import { LocalizedText } from "./types";

const RU_TO_UZ_DICT: Record<string, string> = {
  "добро пожаловать": "Xush kelibsiz",
  "подробнее": "Batafsil",
  "купить": "Sotib olish",
  "заказать": "Buyurtma berish",
  "связаться": "Bog'lanish",
  "начать": "Boshlash",
  "каталог": "Katalog",
  "новости": "Yangiliklar",
  "услуги": "Xizmatlar",
  "контакты": "Aloqa",
  "о нас": "Biz haqimizda",
  "цена": "Narxi",
  "акция": "Aksiya",
  "скидка": "Chegirma",
  "новинка": "Yangilik",
  "главная": "Bosh sahifa",
  "получить консультацию": "Maslahat olish",
  "оставить заявку": "Ariza qoldirish",
  "специальное предложение": "Maxsus taklif",
  "быстрая доставка": "Tezkor yetkazib berish",
};

const WORD_RU_TO_UZ: Record<string, string> = {
  новый: "yangi",
  новая: "yangi",
  новое: "yangi",
  новые: "yangi",
  проект: "loyiha",
  сайт: "sayt",
  бизнес: "biznes",
  доставка: "yetkazib berish",
  бесплатно: "bepul",
  быстро: "tez",
  качество: "sifat",
  гарантия: "kafolat",
  ташкент: "Toshkent",
  узбекистан: "O'zbekiston",
  товар: "mahsulot",
  товары: "mahsulotlar",
  магазин: "do'kon",
  команда: "jamoa",
  решение: "yechim",
  решения: "yechimlar",
  сервис: "xizmat",
  клиентов: "mijozlar",
  клиенты: "mijozlar",
  для: "uchun",
  и: "va",
  в: "da",
  на: "ga",
  с: "bilan",
  от: "dan",
  до: "gacha",
  без: "siz",
  ваш: "sizning",
  ваша: "sizning",
  вашего: "sizning",
  наш: "bizning",
  наша: "bizning",
  купить: "sotib olish",
  заказать: "buyurtma berish",
  подробнее: "batafsil",
  узнать: "bilish",
  больше: "ko'proq",
  сейчас: "hozir",
  сегодня: "bugun",
  лучший: "eng yaxshi",
  лучшие: "eng yaxshi",
  современный: "zamonaviy",
  профессиональный: "professional",
  дизайн: "dizayn",
  блок: "blok",
  заголовок: "sarlavha",
  описание: "tavsif",
  кнопка: "tugma",
};

const WORD_EN_TO_RU: Record<string, string> = {
  welcome: "Добро пожаловать",
  "get started": "Начать работу",
  "learn more": "Подробнее",
  "buy now": "Купить сейчас",
  "contact us": "Связаться с нами",
  "sign up": "Регистрация",
  pricing: "Тарифы",
  features: "Возможности",
  about: "О компании",
  products: "Товары",
};

const WORD_EN_TO_UZ: Record<string, string> = {
  welcome: "Xush kelibsiz",
  "get started": "Ishni boshlash",
  "learn more": "Batafsil",
  "buy now": "Hozir sotib olish",
  "contact us": "Biz bilan bog'lanish",
  "sign up": "Ro'yxatdan o'tish",
  pricing: "Tariflar",
  features: "Imkoniyatlar",
  about: "Kompaniya haqida",
  products: "Mahsulotlar",
};

function hasCyrillic(text: string): boolean {
  return /[А-Яа-яЁё]/.test(text);
}

function translateRuToUzOffline(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (RU_TO_UZ_DICT[lower]) return RU_TO_UZ_DICT[lower];

  let matchedWords = 0;
  const tokens = trimmed.split(/(\s+|[.,!?;:—–-]+)/);
  const translated = tokens
    .map((tok) => {
      const key = tok.toLowerCase();
      if (WORD_RU_TO_UZ[key]) {
        matchedWords++;
        const rep = WORD_RU_TO_UZ[key];
        if (tok[0] && tok[0] === tok[0].toUpperCase() && tok[0] !== tok[0].toLowerCase()) {
          return rep.charAt(0).toUpperCase() + rep.slice(1);
        }
        return rep;
      }
      return tok;
    })
    .join("");

  if (matchedWords > 0 && translated !== trimmed) {
    return translated;
  }
  return `${trimmed} (UZ)`;
}

export function autoLocalizeText(raw: string, autoTranslate: boolean): LocalizedText {
  const clean = raw.trim();
  if (!clean) return { ru: "", uz: "" };
  if (!autoTranslate) {
    return { ru: clean, uz: "" };
  }

  const lower = clean.toLowerCase();
  if (WORD_EN_TO_RU[lower] && WORD_EN_TO_UZ[lower]) {
    return { ru: WORD_EN_TO_RU[lower], uz: WORD_EN_TO_UZ[lower] };
  }

  if (hasCyrillic(clean)) {
    return {
      ru: clean,
      uz: translateRuToUzOffline(clean),
    };
  }

  // Assume Latin (UZ or EN)
  return {
    ru: `${clean} (RU)`,
    uz: clean,
  };
}

/**
 * Extract data-field="..." elements from raw HTML and build LocalizedText map.
 */
export function extractDataFieldsFromHtml(
  html: string,
  autoTranslate: boolean,
  providedFields?: Record<string, string | LocalizedText>
): Record<string, LocalizedText> {
  const fields: Record<string, LocalizedText> = {};
  const regex = /<([a-zA-Z0-9-]+)([^>]*?)\bdata-field=["']([^"']+)["']([^>]*)>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    const fieldName = match[3].trim();
    const innerText = match[5].replace(/<[^>]+>/g, "").trim();
    if (fieldName && !fields[fieldName]) {
      fields[fieldName] = autoLocalizeText(innerText || fieldName, autoTranslate);
    }
  }

  if (providedFields) {
    for (const [k, v] of Object.entries(providedFields)) {
      if (typeof v === "string") {
        fields[k] = autoLocalizeText(v, autoTranslate);
      } else if (v && typeof v === "object") {
        const ru = v.ru ?? "";
        const uz = v.uz || (autoTranslate && ru ? translateRuToUzOffline(ru) : "");
        fields[k] = { ru, uz };
      }
    }
  }

  return fields;
}

/**
 * Substitute data-field inner contents with localized text for rendering or export.
 */
export function renderChromeHtmlWithFields(
  html: string,
  fields: Record<string, LocalizedText>,
  lang: "ru" | "uz"
): string {
  return html.replace(
    /(<[a-zA-Z0-9-]+[^>]*?\bdata-field=["']([^"']+)["'][^>]*>)([\s\S]*?)(<\/[a-zA-Z0-9-]+>)/gi,
    (full, openTag, fieldName, originalInner, closeTag) => {
      const entry = fields[fieldName];
      if (!entry) return full;
      const val = (entry[lang] || entry.ru || entry.uz || originalInner).trim();
      const escaped = val
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `${openTag}${escaped}${closeTag}`;
    }
  );
}
