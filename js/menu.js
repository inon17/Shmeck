// Menu data – edit prices/items here only. The page reads everything from this file.
// unit: "piece" = per piece, "kg" = per kilo (ordered in 0.5 kg steps), default = per unit.
window.MENU = {
  business: {
    name: "געשמאק של שבת!",
    whatsapp: "972532423366",          // international format, no + or leading 0
    phoneDisplay: "053-242-3366",
    city: "באר שבע",
    hamin: {
      when: "כל ליל חמישי · 20:00–00:00",
      where: "בית הכנסת רמב\"ם, רח' שאר ישוב 4, שכונה ה'"
    },
    kashrut: "כשר למהדרין"
  },

  sections: [
    {
      id: "hamin", group: "hamin", icon: "🍲",
      orderable: false,   // display only – sold on site Thursday night, no online ordering
      title: "החמין של ליל חמישי",
      subtitle: "צ'ולנט עשיר, מתבשל כל הלילה. בואו חמים, צאו שמחים.",
      image: "img/hero-cholent.jpg",
      items: [
        { id: "cholent-500", name: "צ'ולנט", size: "500 גר'", price: 35, img: "img/hero-cholent.jpg", tag: "הכי נמכר" },
        { id: "cholent-250", name: "צ'ולנט", size: "250 גר'", price: 25, img: "img/cholent-bowl.jpg" },
        { id: "kugel", name: "פרוסת קוגל", price: 7, img: "img/kugel.jpg" },
        { id: "roll", name: "לחמנית מזונות", price: 5, img: "img/challah.jpg" },
        { id: "egg", name: "תוספת ביצה", price: 2 },
        { id: "pickles-side", name: "חמוצים", price: 2 },
        { id: "soda", name: "פחית שתייה", price: 7 },
        { id: "water", name: "מים", price: 5 }
      ]
    },
    {
      id: "fish", group: "shabbat", icon: "🐟",
      title: "הדגים של שבת",
      subtitle: "מחיר לחתיכה",
      image: "img/fish-salmon.jpg",
      items: [
        { id: "salmon", name: "סלמון ברוטב ירוקים", price: 30, unit: "piece", img: "img/fish-salmon.jpg" },
        { id: "tilapia", name: "אמנון ברוטב", price: 18, unit: "piece", img: "img/fish-red.jpg" },
        { id: "tilapia-hot", name: "אמנון ברוטב חריף", price: 20, unit: "piece", spicy: true, img: "img/u-fish-hot.jpg" },
        { id: "tuna", name: "טונה ברוטב", price: 25, unit: "piece", img: "img/u-tuna.jpg" }
      ]
    },
    {
      id: "pots", group: "shabbat", icon: "🥘",
      title: "הסירים של שבת",
      subtitle: "מחיר לק\"ג · מזמינים בחצאי קילו",
      image: "img/beef-potatoes.jpg",
      items: [
        { id: "tongue", name: "לשון בקר ברוטב", price: 200, unit: "kg", img: "img/u-tongue.jpg" },
        { id: "slow-beef", name: "בשר בבישול ארוך עם תפוחי אדמה", price: 160, unit: "kg", img: "img/beef-potatoes.jpg" },
        { id: "shoulder", name: "צלי כתף ברוטב", price: 170, unit: "kg", img: "img/u-shoulder.jpg" },
        { id: "chicken-olives", name: "עוף עם זיתים ולימון כבוש", price: 100, unit: "kg", img: "img/chicken-lemon.jpg" }
      ]
    },
    {
      id: "smoker", group: "shabbat", icon: "🔥",
      title: "מהמעשנה באהבה",
      subtitle: "מחיר לק\"ג · מזמינים בחצאי קילו",
      image: "img/smoker.jpg",
      items: [
        { id: "smoked-steak", name: "סטייקים מהמעשנה", price: 190, unit: "kg", img: "img/smoker.jpg" },
        { id: "smoked-pargiot", name: "פרגיות במעשנה", price: 140, unit: "kg", img: "img/u-pargiot.jpg" }
      ]
    },
    {
      id: "sides", group: "shabbat", icon: "🍚",
      title: "תוספות חמות",
      subtitle: "מחיר לק\"ג · מזמינים בחצאי קילו",
      image: "img/rice.jpg",
      items: [
        { id: "couscous", name: "קוסקוס ביתי", price: 60, unit: "kg", img: "img/u-couscous.jpg" },
        { id: "rice", name: "אורז עם בצל וצנוברים", price: 70, unit: "kg", img: "img/rice.jpg" },
        { id: "couscous-sauce", name: "רוטב לקוסקוס", price: null, priceNote: "בתוספת תשלום", img: "img/u-couscous-sauce.jpg" }
      ]
    },
    {
      id: "salads", group: "shabbat", icon: "🥗", layout: "grid",
      title: "סלטים לשולחן השבת",
      subtitle: "כל סלט – חצי קילו · 30 ₪",
      image: "img/salads.jpg",
      items: [
        { id: "red-cabbage", name: "כרוב סגול במיונז", price: 30, img: "img/u-red-cabbage.jpg" },
        { id: "matbucha", name: "מטבוחה", price: 30, img: "img/u-matbucha.jpg" },
        { id: "egg-salad", name: "סלט ביצים עם מיונז", price: 30, option: "עם בצל מטוגן", img: "img/u-egg-salad.jpg" },
        { id: "greens-cranberry", name: "סלט ירוקים עם חמוציות", price: 30, img: "img/u-greens.jpg" },
        { id: "eggplant-mayo", name: "חציל במיונז", price: 30, img: "img/u-eggplant.jpg" },
        { id: "white-cabbage-nuts", name: "כרוב לבן עם חמוציות ופיצוחים", price: 30, img: "img/u-cabbage-nuts.jpg" },
        { id: "fried-hot-peppers", name: "פלפלים חריפים מטוגנים", price: 30, spicy: true, img: "img/u-hot-peppers.jpg" },
        { id: "coleslaw", name: "סלט כרוב לבן וגזר במיונז", price: 30, img: "img/u-coleslaw.jpg" },
        { id: "broccoli", name: "סלט ברוקולי", price: 30, img: "img/u-broccoli.jpg" },
        { id: "moroccan-carrot", name: "סלט גזר מרוקאי", price: 30, img: "img/u-carrot.jpg" },
        { id: "fried-eggplant", name: "חצילים מטוגנים", price: 30, img: "img/fried-eggplant.jpg" },
        { id: "beet", name: "סלט סלק", price: 30, img: "img/u-beet.jpg" },
        { id: "cherry-garlic", name: "סלט עגבניות שרי עם שום", price: 30, img: "img/u-cherry.jpg" },
        { id: "house-pickles", name: "חמוצי הבית", price: 30, img: "img/u-pickles.jpg" },
        { id: "sweet-potato", name: "סלט בטטה בסילאן ושומשום", price: 30, img: "img/u-sweet-potato.jpg" },
        { id: "potato-mayo", name: "סלט תפוחי אדמה במיונז", price: 30, img: "img/u-potato-salad.jpg" }
      ]
    }
  ],

  gallery: [
    { src: "img/platter.jpg", alt: "מגש נקניקים ודגים מעושנים" },
    { src: "img/shabbat-table.jpg", alt: "שולחן שבת ערוך עם סלטים" },
    { src: "img/pots-bowls.jpg", alt: "עוף ותבשילים בקערות" },
    { src: "img/fried-eggplant.jpg", alt: "חצילים מטוגנים ומטבוחה" },
    { src: "img/onion-salad.jpg", alt: "סלט בצל סגול טרי" },
    { src: "img/challah.jpg", alt: "חלות שומשום" },
    { src: "img/pepper-salad.jpg", alt: "סלט פלפלים צבעוני" },
    { src: "img/fish-red.jpg", alt: "דג ברוטב אדום" }
  ]
};
