import { createBlockStyle } from "./styles";
import { CmsDatabase, SiteBlock, SiteTemplate, TemplateId } from "./types";

// Clean inline SVG illustrations as crisp data-URIs so templates have zero broken images out of the box
function svgPlaceholder(bg: string, fg: string, accent: string, title: string, subtitle: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="540" viewBox="0 0 800 540">
    <rect width="800" height="540" fill="${bg}"/>
    <g opacity="0.14" stroke="${fg}" stroke-width="1">
      <line x1="0" y1="90" x2="800" y2="90"/><line x1="0" y1="180" x2="800" y2="180"/>
      <line x1="0" y1="270" x2="800" y2="270"/><line x1="0" y1="360" x2="800" y2="360"/>
      <line x1="0" y1="450" x2="800" y2="450"/>
      <line x1="160" y1="0" x2="160" y2="540"/><line x1="320" y1="0" x2="320" y2="540"/>
      <line x1="480" y1="0" x2="480" y2="540"/><line x1="640" y1="0" x2="640" y2="540"/>
    </g>
    <rect x="64" y="64" width="120" height="8" rx="4" fill="${accent}"/>
    <rect x="64" y="340" width="420" height="120" rx="12" fill="${fg}" opacity="0.06"/>
    <circle cx="620" cy="210" r="110" fill="${accent}" opacity="0.18"/>
    <circle cx="620" cy="210" r="56" fill="${accent}" opacity="0.88"/>
    <text x="64" y="210" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="${fg}">${title}</text>
    <text x="64" y="252" font-family="monospace" font-size="16" fill="${fg}" opacity="0.72">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_CMS_DB: CmsDatabase = {
  categories: [
    {
      id: "cat-furniture",
      slug: "furniture",
      name: { ru: "Мебель и свет", uz: "Mebel va yoritish" },
      kind: "product",
    },
    {
      id: "cat-ceramics",
      slug: "ceramics",
      name: { ru: "Керамика и декор", uz: "Keramika va dekor" },
      kind: "product",
    },
    {
      id: "cat-tech-news",
      slug: "tech-economy",
      name: { ru: "Технологии и экономика", uz: "Texnologiya va iqtisodiyot" },
      kind: "news",
    },
    {
      id: "cat-urban-news",
      slug: "urbanism",
      name: { ru: "Городская среда", uz: "Shahar muhiti" },
      kind: "news",
    },
  ],
  items: [
    {
      id: "item-lamp-samarqand",
      slug: "lampa-samarqand-01",
      categoryId: "cat-furniture",
      status: "published",
      title: {
        ru: "Настольная лампа «Самарканд 01»",
        uz: "«Samarqand 01» stol chirog'i",
      },
      summary: {
        ru: "Матовый алюминий, тёплый диммер 2700K, ручная сборка в Ташкенте.",
        uz: "Mat alyuminiy, iliq 2700K dimmer, Toshkentda qo'lda yig'ilgan.",
      },
      body: {
        ru: "Архитектурный светильник с мягким рассеиванием света для рабочего стола и гостиной. Корпус покрыт порошковой эмалью цвета тёплого известняка, шнур в тканевой оплётке, гарантия 3 года.",
        uz: "Ish stoli va mehmonxona uchun yumshoq yorug'lik tarqatuvchi me'moriy chiroq. Korpus issiq ohaktosh rangidagi kukunli emal bilan qoplangan, 3 yil kafolat.",
      },
      priceUzs: 1450000,
      badge: { ru: "Хит продаж", uz: "Ommabop" },
      image: svgPlaceholder("#F3EFE8", "#1A1917", "#C8552B", "SAMARQAND 01", "2700K • MATTE ALUMINUM"),
      createdAt: "2026-12-10T09:00:00.000Z",
    },
    {
      id: "item-chair-chinar",
      slug: "stul-chinar-oak",
      categoryId: "cat-furniture",
      status: "published",
      title: {
        ru: "Обеденный стул «Чинар» из массива дуба",
        uz: "Eman yog'ochidan «Chinor» stuli",
      },
      summary: {
        ru: "Гнутая спинка, льняная обивка молочного оттенка, выдерживает до 140 кг.",
        uz: "Egilgan suyanchiq, sut rangli zig'ir mato, 140 kg gacha chidamli.",
      },
      body: {
        ru: "Лёгкий и прочный стул скандинавской геометрии. Каждая деталь отшлифована вручную и покрыта натуральным маслом без запаха.",
        uz: "Skandinaviya geometriyasi asosida ishlangan yengil va mustahkam stul. Har bir qism qo'lda silliqlangan va tabiiy moy bilan qoplangan.",
      },
      priceUzs: 2890000,
      badge: { ru: "В наличии", uz: "Mavjud" },
      image: svgPlaceholder("#EDEBE6", "#1C1B19", "#2F5233", "CHINAR OAK", "SOLID OAK • NATURAL LINEN"),
      createdAt: "2026-12-12T10:30:00.000Z",
    },
    {
      id: "item-vase-rishton",
      slug: "vaza-rishton-mono",
      categoryId: "cat-ceramics",
      status: "published",
      title: {
        ru: "Керамическая ваза «Риштан Моно»",
        uz: "«Rishton Mono» sopol vazasi",
      },
      summary: {
        ru: "Каменная глина с минеральной глазурью цвета графит и терракота.",
        uz: "Grafit va terrakota mineral sirli tosh loydan yasalgan.",
      },
      body: {
        ru: "Совместная капсульная коллекция с мастерами Риштана. Переосмысление традиционной узбекской керамики в минималистичной форме.",
        uz: "Rishton ustalari bilan hamkorlikdagi kapsula kolleksiya. An'anaviy o'zbek kulolchiligining zamonaviy minimalistik talqini.",
      },
      priceUzs: 620000,
      badge: { ru: "Лимит", uz: "Cheklangan" },
      image: svgPlaceholder("#EFECE7", "#231F1D", "#B8522E", "RISHTON MONO", "STONEWARE • HAND THROWN"),
      createdAt: "2026-12-14T11:15:00.000Z",
    },
    {
      id: "item-news-fintech",
      slug: "it-park-eksport-2026",
      categoryId: "cat-tech-news",
      status: "published",
      title: {
        ru: "IT-экспорт Узбекистана вырос на 42% за год: разбор главных драйверов",
        uz: "O'zbekiston IT eksporti bir yilda 42% ga o'sdi: asosiy omillar tahlili",
      },
      summary: {
        ru: "Резиденты IT Park расширили присутствие в Европе и странах Залива, а доля продуктовых стартапов достигла рекорда.",
        uz: "IT Park rezidentlari Yevropa va Fors ko'rfazi bozorlarida kengaydi, mahsulot startaplari ulushi rekord darajaga yetdi.",
      },
      body: {
        ru: "По данным отраслевого обзора за 2026 год, ключевой вклад в рост внесли финтех-платформы, облачная логистика и экспорт инженерных команд. Средний чек зарубежных контрактов вырос почти вдвое.",
        uz: "2026-yilgi tarmoq hisobotiga ko'ra, o'sishga fintex platformalar, bulutli logistika va muhandislik jamoalari eksporti asosiy hissa qo'shdi.",
      },
      badge: { ru: "Аналитика", uz: "Tahlil" },
      image: svgPlaceholder("#F6F3EC", "#161616", "#B91C1C", "IT EXPORT +42%", "TOSHKENT JURNAL • 2026"),
      createdAt: "2026-12-18T08:00:00.000Z",
    },
    {
      id: "item-news-metro",
      slug: "novye-peshehodnye-ulicy-tashkenta",
      categoryId: "cat-urban-news",
      status: "published",
      title: {
        ru: "Как обновлённые тенистые бульвары меняют деловой центр Ташкента",
        uz: "Yangilangan soyali xiyobonlar Toshkent ishbilarmonlik markazini qanday o'zgartirmoqda",
      },
      summary: {
        ru: "Архитекторы показали итоги первого года программы «Прохладный город»: на 4 градуса ниже летом и +35% к трафику кофеен.",
        uz: "Me'morlar «Salqin shahar» dasturining birinchi yil natijalarini taqdim etdi: yozda 4 daraja salqinroq va qahvaxonalar trafigi +35%.",
      },
      body: {
        ru: "Реконструкция тротуаров с возвращением арычной системы и высадкой взрослых платанов сделала маршруты от метро до офисных кварталов комфортными даже в июле.",
        uz: "Ariq tizimini tiklash va chinor ko'chatlarini ekish orqali metrodan ofis kvartallarigacha piyoda yurish iyul oyida ham qulay bo'ldi.",
      },
      badge: { ru: "Репортаж", uz: "Reportaj" },
      image: svgPlaceholder("#F4F1EA", "#1B1B1B", "#1E40AF", "URBAN TASHKENT", "ARCHITECTURE & CLIMATE"),
      createdAt: "2026-12-19T14:20:00.000Z",
    },
  ],
};

export const STARTER_TEMPLATES: Record<TemplateId, SiteTemplate> = {
  news: {
    id: "news",
    name: { ru: "Новостной портал", uz: "Yangiliklar portali" },
    tagline: { ru: "Toshkent Jurnal — деловая и городская пресса", uz: "Toshkent Jurnal — ishbilarmonlik va shahar matbuoti" },
    category: { ru: "Медиа / Редакция", uz: "Media / Tahririyat" },
    palette: {
      surface: "#FAF8F3",
      surfaceAlt: "#F1ECE1",
      text: "#141413",
      muted: "#57534E",
      accent: "#B91C1C",
      accentContrast: "#FFFFFF",
      border: "#DCD5C7",
      headingFontFamily: "'Newsreader', Georgia, serif",
      bodyFontFamily: "'Manrope', sans-serif",
    },
    blocks: [
      {
        id: "news-hero",
        type: "hero",
        label: { ru: "Главная полоса", uz: "Asosiy sahifa" },
        style: createBlockStyle({
          paddingTop: 56,
          paddingBottom: 56,
          headingFont: "serif",
          headingSize: 52,
          fontWeight: 700,
          lineHeight: 1.08,
          borderWidth: 0,
          buttonRadius: 2,
          cardRadius: 4,
          layout: "text-left",
        }),
        content: {
          eyebrow: { ru: "ВЫПУСК №148 • ТАШКЕНТ", uz: "SON №148 • TOSHKENT" },
          heading: {
            ru: "Новая экономика Центральной Азии: кто строит инфраструктуру 2027 года",
            uz: "Markaziy Osiyoning yangi iqtisodiyoti: 2027-yil infratuzilmasini kim qurmoqda",
          },
          body: {
            ru: "Ежедневные расследования, экономические сводки и городские репортажи без информационного шума — на русском и узбекском языках.",
            uz: "Kundalik surishtiruvlar, iqtisodiy sharhlar va shahar reportajlari — o'zbek va rus tillarida ortiqcha shovqinsiz.",
          },
          buttonText: { ru: "Читать главный материал", uz: "Asosiy maqolani o'qish" },
          buttonHref: "#news-feed",
          secondaryButtonText: { ru: "Подписка на дайджест", uz: "Dayjestga obuna" },
          image: svgPlaceholder("#EDE7DA", "#141413", "#B91C1C", "TOSHKENT JURNAL", "ECONOMY • TECH • CULTURE"),
          imageAlt: { ru: "Обложка выпуска Toshkent Jurnal", uz: "Toshkent Jurnal soni muqovasi" },
        },
      },
      {
        id: "news-feed",
        type: "news",
        label: { ru: "Лента публикаций (CMS)", uz: "Maqolalar lentasi (CMS)" },
        style: createBlockStyle({
          theme: "warm",
          paddingTop: 56,
          paddingBottom: 64,
          columns: 2,
          gap: 28,
          headingFont: "serif",
          headingSize: 34,
          cardRadius: 4,
          buttonRadius: 2,
        }),
        content: {
          eyebrow: { ru: "ПОСЛЕДНИЕ МАТЕРИАЛЫ", uz: "SO'NGGI MAQOLALAR" },
          heading: { ru: "Главное за неделю", uz: "Haftaning asosiy mavzulari" },
          body: {
            ru: "Статьи автоматически подтягиваются из Мини-CMS. Каждая публикация получает отдельную страницу при экспорте.",
            uz: "Maqolalar Mini-CMS dan avtomatik yuklanadi. Eksportda har bir maqola alohida sahifaga aylanadi.",
          },
          cmsCategoryFilter: "all",
        },
      },
      {
        id: "news-stats",
        type: "stats",
        label: { ru: "Цифры редакции", uz: "Tahririyat raqamlari" },
        style: createBlockStyle({
          theme: "dark",
          paddingTop: 48,
          paddingBottom: 48,
          columns: 3,
          headingFont: "serif",
          headingSize: 30,
        }),
        content: {
          eyebrow: { ru: "РЕДАКЦИЯ В ЦИФРАХ", uz: "TAHRIRIYAT RAQAMLARDA" },
          heading: { ru: "Независимая аналитика каждый день", uz: "Har kuni mustaqil tahlil" },
          stats: [
            { id: "st-1", value: "280K+", label: { ru: "Читателей в месяц", uz: "Oylik o'quvchilar" } },
            { id: "st-2", value: "2 языка", label: { ru: "Синхронный выпуск RU / UZ", uz: "RU / UZ sinxron nashr" } },
            { id: "st-3", value: "06:30", label: { ru: "Утренний брифинг в почте", uz: "Ertalabki brifing vaqti" } },
          ],
        },
      },
      {
        id: "news-footer",
        type: "footer",
        label: { ru: "Подвал редакции", uz: "Tahririyat pastki qismi" },
        style: createBlockStyle({
          paddingTop: 32,
          paddingBottom: 32,
          borderWidth: 1,
          borderColor: "#DCD5C7",
        }),
        content: {
          copyright: {
            ru: "© 2026 Toshkent Jurnal. Ташкент, ул. Амира Темура, 44.",
            uz: "© 2026 Toshkent Jurnal. Toshkent, Amir Temur ko'chasi, 44.",
          },
        },
      },
    ],
  },

  shop: {
    id: "shop",
    name: { ru: "Интернет-магазин (UZS)", uz: "Onlayn do'kon (UZS)" },
    tagline: { ru: "Qora & Oq Home — мебель и керамика", uz: "Qora & Oq Home — mebel va keramika" },
    category: { ru: "E-Commerce", uz: "E-Commerce" },
    palette: {
      surface: "#FFFFFF",
      surfaceAlt: "#F5F4F0",
      text: "#141517",
      muted: "#60646C",
      accent: "#1F2937",
      accentContrast: "#FFFFFF",
      border: "#E5E4DF",
      headingFontFamily: "'Manrope', sans-serif",
      bodyFontFamily: "'Manrope', sans-serif",
    },
    blocks: [
      {
        id: "shop-hero",
        type: "hero",
        label: { ru: "Витрина коллекции", uz: "Kolleksiya vitrinasi" },
        style: createBlockStyle({
          theme: "warm",
          paddingTop: 72,
          paddingBottom: 72,
          headingSize: 48,
          fontWeight: 700,
          cardRadius: 16,
          buttonRadius: 999,
          layout: "text-left",
        }),
        content: {
          eyebrow: { ru: "ЗИМНЯЯ КОЛЛЕКЦИЯ 2026", uz: "QISHKI KOLLEKSIYA 2026" },
          heading: {
            ru: "Спокойные предметы для дома из дуба, льна и керамики",
            uz: "Eman, zig'ir va sopoldan uy uchun sokin buyumlar",
          },
          body: {
            ru: "Собственное производство в Ташкенте, прозрачные цены в UZS и бережная доставка за 24 часа.",
            uz: "Toshkentda o'z ishlab chiqarishimiz, UZS da shaffof narxlar va 24 soatda ehtiyotkor yetkazib berish.",
          },
          buttonText: { ru: "Смотреть каталог", uz: "Katalogni ko'rish" },
          buttonHref: "#shop-catalog",
          secondaryButtonText: { ru: "Шоурум на Ц-1", uz: "M-1 shourumi" },
          image: svgPlaceholder("#EFECE6", "#141517", "#C25934", "QORA & OQ HOME", "TASHKENT DESIGN STUDIO"),
          imageAlt: { ru: "Интерьер Qora & Oq Home", uz: "Qora & Oq Home interyeri" },
        },
      },
      {
        id: "shop-catalog",
        type: "catalog",
        label: { ru: "Каталог товаров в UZS (CMS)", uz: "UZS mahsulotlar katalogi (CMS)" },
        style: createBlockStyle({
          paddingTop: 64,
          paddingBottom: 64,
          columns: 3,
          gap: 24,
          headingSize: 34,
          cardRadius: 14,
          buttonRadius: 10,
        }),
        content: {
          eyebrow: { ru: "КАТАЛОГ • ЦЕНЫ В UZS", uz: "KATALOG • UZS NARXLAR" },
          heading: { ru: "Предметы в наличии", uz: "Mavjud mahsulotlar" },
          body: {
            ru: "Добавляйте новые товары, цены в UZS и фото WebP в Мини-CMS — витрина обновляется мгновенно.",
            uz: "Mini-CMS da yangi mahsulotlar, UZS narxlar va WebP rasmlarni qo'shing — vitrina darhol yangilanadi.",
          },
          cmsCategoryFilter: "all",
          showPrices: true,
        },
      },
      {
        id: "shop-benefits",
        type: "features",
        label: { ru: "Условия доставки и гарантии", uz: "Yetkazib berish va kafolat" },
        style: createBlockStyle({
          theme: "warm",
          paddingTop: 56,
          paddingBottom: 56,
          columns: 3,
          gap: 20,
          headingSize: 30,
          cardRadius: 12,
        }),
        content: {
          eyebrow: { ru: "СЕРВИС", uz: "XIZMAT" },
          heading: { ru: "Продуманная покупка без лишних шагов", uz: "Ortiqcha qadamlarsiz qulay xarid" },
          items: [
            {
              id: "b-1",
              title: { ru: "Оплата Payme, Click и Uzum", uz: "Payme, Click va Uzum orqali to'lov" },
              description: {
                ru: "Мгновенная оплата онлайн или рассрочка на 6 месяцев без переплат.",
                uz: "Onlayn tezkor to'lov yoki 6 oygacha foizsiz muddatli to'lov.",
              },
            },
            {
              id: "b-2",
              title: { ru: "Доставка по Ташкенту за 1 день", uz: "Toshkent bo'ylab 1 kunda yetkazish" },
              description: {
                ru: "Собственная служба доставки с подъёмом и распаковкой в квартире.",
                uz: "O'z yetkazib berish xizmatimiz uyingizgacha olib chiqib ochib beradi.",
              },
            },
            {
              id: "b-3",
              title: { ru: "Гарантия на фурнитуру 3 года", uz: "Furnituraga 3 yil kafolat" },
              description: {
                ru: "Используем массив дуба, порошковую сталь и проверенную керамику.",
                uz: "Eman yog'ochi, kukunli po'lat va sinovdan o'tgan sopoldan foydalanamiz.",
              },
            },
          ],
        },
      },
      {
        id: "shop-footer",
        type: "footer",
        label: { ru: "Подвал магазина", uz: "Do'kon pastki qismi" },
        style: createBlockStyle({
          paddingTop: 32,
          paddingBottom: 32,
          borderWidth: 1,
        }),
        content: {
          copyright: {
            ru: "© 2026 Qora & Oq Home. Ташкент • Ежедневно 10:00–21:00",
            uz: "© 2026 Qora & Oq Home. Toshkent • Har kuni 10:00–21:00",
          },
        },
      },
    ],
  },

  landing: {
    id: "landing",
    name: { ru: "Бизнес-лендинг", uz: "Biznes-lending" },
    tagline: { ru: "PayPulse UZ — платёжная платформа для B2B", uz: "PayPulse UZ — B2B to'lov platformasi" },
    category: { ru: "SaaS / Финтех", uz: "SaaS / Fintex" },
    palette: {
      surface: "#0F1115",
      surfaceAlt: "#171A21",
      text: "#F5F7FA",
      muted: "#9CA3AF",
      accent: "#E85D2A",
      accentContrast: "#FFFFFF",
      border: "#262B36",
      headingFontFamily: "'Manrope', sans-serif",
      bodyFontFamily: "'Manrope', sans-serif",
    },
    blocks: [
      {
        id: "land-hero",
        type: "hero",
        label: { ru: "Главный экран", uz: "Asosiy ekran" },
        style: createBlockStyle({
          theme: "dark",
          paddingTop: 88,
          paddingBottom: 80,
          alignX: "center",
          layout: "stacked",
          headingSize: 58,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: -0.03,
          buttonRadius: 10,
          bgGradient: "radial-gradient(circle at 50% 0%, rgba(232,93,42,0.22), transparent 55%)",
        }),
        content: {
          eyebrow: { ru: "B2B-ПЛАТЕЖИ ДЛЯ УЗБЕКИСТАНА", uz: "O'ZBEKISTON UCHUN B2B TO'LOVLAR" },
          heading: {
            ru: "Принимайте оплату от клиентов за 15 минут без сложной интеграции",
            uz: "Murakkab integratsiyasiz 15 daqiqada mijozlardan to'lov qabul qiling",
          },
          body: {
            ru: "Единый API для Uzcard, Humo, Visa и корпоративных счетов. Автоматическая фискализация и прозрачная аналитика в реальном времени.",
            uz: "Uzcard, Humo, Visa va korporativ hisoblar uchun yagona API. Avtomatik fiskalizatsiya va real vaqt tahlili.",
          },
          buttonText: { ru: "Подключить бесплатно", uz: "Bepul ulanish" },
          buttonHref: "#land-cta",
          secondaryButtonText: { ru: "Документация API", uz: "API hujjatlari" },
        },
      },
      {
        id: "land-stats",
        type: "stats",
        label: { ru: "Ключевые метрики", uz: "Asosiy ko'rsatkichlar" },
        style: createBlockStyle({
          theme: "dark",
          paddingTop: 40,
          paddingBottom: 40,
          columns: 4,
          gap: 20,
          borderWidth: 1,
          borderColor: "#262B36",
        }),
        content: {
          stats: [
            { id: "ls-1", value: "99.98%", label: { ru: "Аптайм платёжного шлюза", uz: "To'lov shlyuzi ishonchliligi" } },
            { id: "ls-2", value: "1.2%", label: { ru: "Единая комиссия для МСБ", uz: "Kichik biznes uchun komissiya" } },
            { id: "ls-3", value: "340 мс", label: { ru: "Средний ответ шлюза", uz: "O'rtacha javob vaqti" } },
            { id: "ls-4", value: "1 400+", label: { ru: "Компаний по всей стране", uz: "Mamlakat bo'ylab kompaniyalar" } },
          ],
        },
      },
      {
        id: "land-features",
        type: "features",
        label: { ru: "Возможности платформы", uz: "Platforma imkoniyatlari" },
        style: createBlockStyle({
          theme: "dark",
          paddingTop: 72,
          paddingBottom: 72,
          columns: 3,
          gap: 24,
          headingSize: 38,
          cardRadius: 16,
        }),
        content: {
          eyebrow: { ru: "АРХИТЕКТУРА", uz: "ARXITEKTURA" },
          heading: { ru: "Всё, что нужно финансовой команде", uz: "Moliya jamoasi uchun barcha vositalar" },
          items: [
            {
              id: "lf-1",
              title: { ru: "Мгновенные выплаты в UZS", uz: "UZS da tezkor o'tkazmalar" },
              description: {
                ru: "Выводите выручку на расчётный счёт в любом банке Узбекистана без задержек.",
                uz: "Tushumni O'zbekistondagi istalgan bank hisob raqamiga kechikishsiz o'tkazing.",
              },
            },
            {
              id: "lf-2",
              title: { ru: "Автоматические чеки ОФД", uz: "Avtomatik OFD cheklari" },
              description: {
                ru: "Фискальный QR-код формируется автоматически и отправляется покупателю.",
                uz: "Fiskal QR-kod avtomatik yaratiladi va xaridorga yuboriladi.",
              },
            },
            {
              id: "lf-3",
              title: { ru: "Защита от фрода 24/7", uz: "24/7 firibgarlikdan himoya" },
              description: {
                ru: "Скоринг подозрительных транзакций в реальном времени без ложных отказов.",
                uz: "Shubhali tranzaksiyalarni real vaqtda tekshirish va bloklash.",
              },
            },
          ],
        },
      },
      {
        id: "land-cta",
        type: "cta",
        label: { ru: "Финальный призыв", uz: "Yakuniy chaqiriq" },
        style: createBlockStyle({
          theme: "accent",
          paddingTop: 64,
          paddingBottom: 64,
          alignX: "center",
          borderRadius: 20,
          widthPercent: 94,
          marginBottom: 48,
          headingSize: 38,
          buttonRadius: 10,
        }),
        content: {
          eyebrow: { ru: "БЫСТРЫЙ СТАРТ", uz: "TEZKOR BOSHLA" },
          heading: { ru: "Запустите приём платежей уже сегодня", uz: "Bugunoq to'lov qabul qilishni boshlang" },
          body: {
            ru: "Оставьте заявку — менеджер подготовит тестовый мерчант и ключи за 30 минут.",
            uz: "Ariza qoldiring — menejer 30 daqiqada test kalitlarini tayyorlab beradi.",
          },
          buttonText: { ru: "Получить доступ в песочницу", uz: "Sinov muhitiga kirish" },
          buttonHref: "#land-hero",
        },
      },
    ],
  },

  corporate: {
    id: "corporate",
    name: { ru: "Корпоративный сайт", uz: "Korporativ sayt" },
    tagline: { ru: "ArchLine Bureau — архитектура и инженерия", uz: "ArchLine Bureau — me'morchilik va muhandislik" },
    category: { ru: "Услуги / B2B", uz: "Xizmatlar / B2B" },
    palette: {
      surface: "#F8F9FA",
      surfaceAlt: "#EEF0F3",
      text: "#111827",
      muted: "#4B5563",
      accent: "#0F4C81",
      accentContrast: "#FFFFFF",
      border: "#D6DCE5",
      headingFontFamily: "'Manrope', sans-serif",
      bodyFontFamily: "'Manrope', sans-serif",
    },
    blocks: [
      {
        id: "corp-hero",
        type: "hero",
        label: { ru: "Титульная секция", uz: "Titul bo'limi" },
        style: createBlockStyle({
          theme: "light",
          paddingTop: 72,
          paddingBottom: 72,
          headingSize: 48,
          fontWeight: 700,
          layout: "text-left",
          cardRadius: 4,
          buttonRadius: 4,
        }),
        content: {
          eyebrow: { ru: "ARCHLINE BUREAU • С 2016 ГОДА", uz: "ARCHLINE BUREAU • 2016-YILDAN BERI" },
          heading: {
            ru: "Проектируем коммерческие здания и технологичные кампусы под ключ",
            uz: "Tijorat binolari va texnologik kampuslarini to'liq loyihalaymiz",
          },
          body: {
            ru: "Полный цикл BIM-проектирования, авторского надзора и инженерной экспертизы для девелоперов Узбекистана и Казахстана.",
            uz: "O'zbekiston va Qozog'iston developerlari uchun to'liq BIM-loyihalash, mualliflik nazorati va muhandislik ekspertizasi.",
          },
          buttonText: { ru: "Обсудить проект", uz: "Loyihani muhokama qilish" },
          buttonHref: "#corp-cta",
          secondaryButtonText: { ru: "Портфолио объектов", uz: "Obyektlar portfeli" },
          image: svgPlaceholder("#E6EBF1", "#111827", "#0F4C81", "ARCHLINE BIM", "COMMERCIAL • INDUSTRIAL • URBAN"),
          imageAlt: { ru: "Архитектурный чертёж ArchLine", uz: "ArchLine me'moriy chizmasi" },
        },
      },
      {
        id: "corp-services",
        type: "features",
        label: { ru: "Направления услуг", uz: "Xizmat yo'nalishlari" },
        style: createBlockStyle({
          paddingTop: 64,
          paddingBottom: 64,
          columns: 3,
          gap: 24,
          headingSize: 34,
          cardRadius: 4,
        }),
        content: {
          eyebrow: { ru: "КОМПЕТЕНЦИИ", uz: "KOMPETENSIYALAR" },
          heading: { ru: "Три ключевых направления бюро", uz: "Byuroning uchta asosiy yo'nalishi" },
          items: [
            {
              id: "cs-1",
              title: { ru: "Архитектурная концепция", uz: "Me'moriy konsepsiya" },
              description: {
                ru: "Мастер-планирование участка, ТЭП и 3D-визуализация для инвестиционной защиты.",
                uz: "Hududni bosh rejalashtirish, texnik-iqtisodiy ko'rsatkichlar va 3D vizualizatsiya.",
              },
            },
            {
              id: "cs-2",
              title: { ru: "BIM-проектирование (LOD 400)", uz: "BIM-loyihalash (LOD 400)" },
              description: {
                ru: "Точная координация конструктива и инженерных сетей без коллизий на стройплощадке.",
                uz: "Qurilish maydonida xatolarsiz konstruktiv va muhandislik tarmoqlarini muvofiqlashtirish.",
              },
            },
            {
              id: "cs-3",
              title: { ru: "Технический заказчик", uz: "Texnik buyurtmachi" },
              description: {
                ru: "Сопровождение экспертизы, тендерная документация и контроль бюджета строительства.",
                uz: "Ekspertizadan o'tkazish, tender hujjatlari va qurilish byudjetini nazorat qilish.",
              },
            },
          ],
        },
      },
      {
        id: "corp-about",
        type: "text-media",
        label: { ru: "Методология работы", uz: "Ish metodologiyasi" },
        style: createBlockStyle({
          theme: "light",
          paddingTop: 64,
          paddingBottom: 64,
          layout: "media-left",
          headingSize: 34,
          cardRadius: 4,
          buttonRadius: 4,
        }),
        content: {
          eyebrow: { ru: "СТАНДАРТ КАЧЕСТВА", uz: "SIFAT STANDARTI" },
          heading: { ru: "Прозрачные сроки и фиксированная смета на каждом этапе", uz: "Har bir bosqichda aniq muddat va belgilangan smeta" },
          body: {
            ru: "Каждые две недели заказчик получает интерактивную 3D-модель и отчёт по инженерным решениям. Свыше 420 000 м² реализованных площадей.",
            uz: "Har ikki haftada buyurtmachi interaktiv 3D model va muhandislik yechimlari hisobotini oladi. 420 000 m² dan ortiq amalga oshirilgan maydon.",
          },
          buttonText: { ru: "Скачать профиль бюро", uz: "Byuro profilini yuklab olish" },
          image: svgPlaceholder("#DDE4EC", "#111827", "#0F4C81", "420 000 m²", "DELIVERED SINCE 2016"),
        },
      },
      {
        id: "corp-cta",
        type: "cta",
        label: { ru: "Запрос КП", uz: "Tijorat taklifi so'rovi" },
        style: createBlockStyle({
          theme: "dark",
          paddingTop: 56,
          paddingBottom: 56,
          alignX: "center",
          headingSize: 36,
          buttonRadius: 4,
        }),
        content: {
          eyebrow: { ru: "КОНТАКТЫ", uz: "ALOQA" },
          heading: { ru: "Нужна оценка сроков и стоимости проектирования?", uz: "Loyihalash muddati va narxini baholash kerakmi?" },
          body: {
            ru: "Отправьте ТЗ — подготовим предварительный расчёт и план-график в течение 2 рабочих дней.",
            uz: "Texnik topshiriqni yuboring — 2 ish kuni ichida dastlabki hisob-kitob va reja tayyorlaymiz.",
          },
          buttonText: { ru: "Запросить расчёт", uz: "Hisob-kitob so'rash" },
        },
      },
    ],
  },
};

export function createNewStandardBlock(type: SiteBlock["type"]): SiteBlock {
  const uid = `blk-${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case "hero":
      return {
        id: uid,
        type: "hero",
        label: { ru: "Обложка (Hero)", uz: "Muqova (Hero)" },
        style: createBlockStyle({ paddingTop: 72, paddingBottom: 72, headingSize: 46 }),
        content: {
          eyebrow: { ru: "НОВЫЙ РАЗДЕЛ", uz: "YANGI BO'LIM" },
          heading: { ru: "Выразительный заголовок вашего проекта", uz: "Loyihangizning ta'sirli sarlavhasi" },
          body: {
            ru: "Кликните прямо по этому тексту на холсте, чтобы отредактировать его, или настройте вёрстку в правом инспекторе.",
            uz: "Tahrirlash uchun ushbu matnga bosing yoki o'ng inspektorda dizaynni sozlang.",
          },
          buttonText: { ru: "Начать работу", uz: "Ishni boshlash" },
          image: svgPlaceholder("#EAECEF", "#14161A", "#E85D2A", "HERO MEDIA", "UPLOAD WEBP IN INSPECTOR"),
        },
      };
    case "features":
      return {
        id: uid,
        type: "features",
        label: { ru: "Сетка преимуществ", uz: "Afzalliklar to'ri" },
        style: createBlockStyle({ columns: 3, gap: 24, headingSize: 34 }),
        content: {
          eyebrow: { ru: "ПРЕИМУЩЕСТВА", uz: "AFZALLIKLAR" },
          heading: { ru: "Почему выбирают нас", uz: "Nega bizni tanlashadi" },
          items: [
            { id: `${uid}-1`, title: { ru: "Быстрый запуск", uz: "Tez ishga tushirish" }, description: { ru: "Готовая структура без лишней настройки.", uz: "Ortiqcha sozlamasiz tayyor tuzilma." } },
            { id: `${uid}-2`, title: { ru: "Адаптивный дизайн", uz: "Moslashuvchan dizayn" }, description: { ru: "Корректно выглядит на ПК, планшете и телефоне.", uz: "Kompyuter, planshet va telefonda aniq ko'rinadi." } },
            { id: `${uid}-3`, title: { ru: "Два языка RU / UZ", uz: "Ikki til RU / UZ" }, description: { ru: "Мгновенное переключение локализации.", uz: "Tilni bir zumda almashtirish." } },
          ],
        },
      };
    case "catalog":
      return {
        id: uid,
        type: "catalog",
        label: { ru: "Каталог товаров (CMS)", uz: "Mahsulotlar katalogi (CMS)" },
        style: createBlockStyle({ columns: 3, gap: 24, headingSize: 34 }),
        content: {
          eyebrow: { ru: "ВИТРИНА", uz: "VITRINA" },
          heading: { ru: "Популярные товары", uz: "Ommabop mahsulotlar" },
          cmsCategoryFilter: "all",
          showPrices: true,
        },
      };
    case "news":
      return {
        id: uid,
        type: "news",
        label: { ru: "Лента новостей (CMS)", uz: "Yangiliklar lentasi (CMS)" },
        style: createBlockStyle({ columns: 2, gap: 24, headingSize: 34 }),
        content: {
          eyebrow: { ru: "НОВОСТИ", uz: "YANGILIKLAR" },
          heading: { ru: "Свежие публикации", uz: "So'nggi nashrlar" },
          cmsCategoryFilter: "all",
        },
      };
    case "text-media":
      return {
        id: uid,
        type: "text-media",
        label: { ru: "Текст + Медиа", uz: "Matn + Media" },
        style: createBlockStyle({ layout: "media-left", headingSize: 34 }),
        content: {
          eyebrow: { ru: "О ПРОДУКТЕ", uz: "MAHSULOT HAQIDA" },
          heading: { ru: "Гибкая композиция блока", uz: "Moslashuvchan blok kompozitsiyasi" },
          body: {
            ru: "Меняйте расположение (Текст слева / Медиа слева / Столбцом), отступы и скругления в реальном времени.",
            uz: "Joylashuvni (Matn chapda / Media chapda / Ustun), bo'shliqlar va burchaklarni real vaqtda o'zgartiring.",
          },
          buttonText: { ru: "Подробнее", uz: "Batafsil" },
          image: svgPlaceholder("#EDEBE6", "#18181B", "#E85D2A", "MEDIA BLOCK", "16:10 ASPECT RATIO"),
        },
      };
    case "stats":
      return {
        id: uid,
        type: "stats",
        label: { ru: "Показатели и цифры", uz: "Ko'rsatkichlar va raqamlar" },
        style: createBlockStyle({ theme: "dark", columns: 3, paddingTop: 48, paddingBottom: 48 }),
        content: {
          eyebrow: { ru: "ЦИФРЫ", uz: "RAQAMLAR" },
          heading: { ru: "Результаты в фактах", uz: "Faktlardagi natijalar" },
          stats: [
            { id: `${uid}-s1`, value: "24/7", label: { ru: "Поддержка клиентов", uz: "Mijozlarni qo'llab-quvvatlash" } },
            { id: `${uid}-s2`, value: "100%", label: { ru: "Автономный экспорт", uz: "Mustaqil eksport" } },
            { id: `${uid}-s3`, value: "0.4 с", label: { ru: "Скорость загрузки", uz: "Yuklanish tezligi" } },
          ],
        },
      };
    case "cta":
      return {
        id: uid,
        type: "cta",
        label: { ru: "Призыв к действию (CTA)", uz: "Harakatga chaqiriq (CTA)" },
        style: createBlockStyle({ theme: "accent", alignX: "center", paddingTop: 56, paddingBottom: 56, headingSize: 36 }),
        content: {
          eyebrow: { ru: "СВЯЗАТЬСЯ", uz: "BOG'LANISH" },
          heading: { ru: "Готовы запустить проект?", uz: "Loyihani ishga tushirishga tayyormisiz?" },
          body: { ru: "Оставьте контакты и получите персональную презентацию.", uz: "Kontaktlaringizni qoldiring va shaxsiy taqdimot oling." },
          buttonText: { ru: "Оставить заявку", uz: "Ariza qoldirish" },
        },
      };
    default:
      return {
        id: uid,
        type: "footer",
        label: { ru: "Подвал (Footer)", uz: "Pastki qism (Footer)" },
        style: createBlockStyle({ paddingTop: 32, paddingBottom: 32, borderWidth: 1 }),
        content: {
          copyright: { ru: "© 2026 Forma Studio. Все права защищены.", uz: "© 2026 Forma Studio. Barcha huquqlar himoyalangan." },
        },
      };
  }
}
