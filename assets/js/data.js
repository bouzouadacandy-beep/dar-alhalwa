/* ==========================================================================
   دار الحلوى — ملف الإعدادات
   كلشي كيتبدل من هنا: سمية المحل، التيليفون، مدن التوصيل، والأثمنة.
   ما كاينش حتى شي ثمن ولا سمية فـ index.html ولا فـ app.js.
   ========================================================================== */

const SHOP = {
  /* سمية المحل — كتبان فالهيدر، فالهيرو، فالعنوان، وفالفوتر */
  name: "دار الحلوى",

  /* الجملة اللي تحت السمية */
  tagline: "حلويات تقليدية مغربية، بالطلب المسبق",

  /* جملة الطلب المسبق */
  preorderNote: "كلشي بالطلب المسبق",

  /* التيليفون — بدّلو من هنا وكافي */
  phoneDisplay: "0676047175",      // كيف كيبان فالموقع
  phoneDial: "+212676047175",      // رابط الاتصال
  whatsapp: "212676047175",        // رقم واتساب بلا + (باش توصل الرسالة)

  /* رابط الموقع (الكانونيك) — للبحث، ماشي للزوار */
  siteUrl: "https://bouzouadacandy-beep.github.io/dar-alhalwa/",

  /* الرابط اللي كيتصيفط للزوار فواتساب — خاصو يكون رابط خدام.
     ملي يبدا daralhalwa.on.ma كيخدم، بدّل هاد السطر لـ "https://daralhalwa.on.ma/" */
  orderLink: "https://bouzouadacandy-beep.github.io/dar-alhalwa/",

  currency: "درهم",

  /* مدن التوصيل */
  deliveryTowns: ["الرباط", "سلا", "الصخيرات", "تمارة"],
  deliveryNote: "ثمن التوصيل كيتحدد حسب العنوان",

  paymentNote: "الدفع عند التسليم ولا عند الاستلام من المحل. ما كاينش الدفع أونلاين.",
};

/* --------------------------------------------------------------------------
   المنتوجات
   - price:   الثمن بالدرهم (رقم فقط، بلا "درهم")
   - unit:    الوحدة: الكيلو / الصينية / العلبة
   - confirm: true = الثمن مازال خاصو تأكيد من عند صاحب المحل
              (اللائحة كاملة مكتوبة حتى فـ README.md)
   - img:     سمية الصورة فـ assets/img/ — بدّل الصورة بنفس السمية وكافي
   - group:   "core" = الأساسية / "more" = حلويات أخرى
   -------------------------------------------------------------------------- */
const PRODUCTS = [
  /* ===== الأساسية ===== */
  {
    id: "briouat-louz",
    group: "core",
    name: "بريوات باللوز",
    desc: "مثلثات رقيقة معمورة باللوز، مقلية ومغمسة فالعسل، بالسمسم.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/briouat-louz.jpg",
  },
  {
    id: "almond-sweets",
    group: "core",
    name: "حلويات اللوز",
    desc: "حلويات باللوز مغطاة باللوز المقطع والسكر، لكل مناسبة.",
    price: 170,          // ✅ ثمن مؤكد (حلويات اللوز)
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/almond-sweets.jpg",
  },
  {
    id: "briouat-kefta",
    group: "core",
    name: "بريوات بالكفتة",
    desc: "بريوات بالكفتة معمورة ومقلية، بالسمسم، كتقدم سخونة.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/briouat-kefta.jpg",
  },
  {
    id: "mhancha-louz",
    group: "core",
    name: "محنشة باللوز",
    desc: "ملفوفة على شكل حنش باللوز، بالعسل واللوز المحمص والقرفة.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/mhancha-louz.jpg",
  },
  {
    id: "fekkas",
    group: "core",
    name: "فقاص باللوز والسمسم",
    desc: "شرائح رقاق مقرمشة باللوز والسمسم، أحسن حاجة مع أتاي.",
    price: 120,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/fekkas.jpg",
  },
  {
    id: "bastilla-hout",
    group: "core",
    name: "بسطيلة بالحوت",
    desc: "بسطيلة بالحوت واللوز، كتتحضر على الطلب وماشي دايمة.",
    price: 1200,         // ✅ ثمن مؤكد
    unit: "الصينية",     // ✅ الوحدة مؤكدة
    confirm: false,
    badge: "حسب الطلب",
    img: "assets/img/bastilla-hout.jpg",
  },
  {
    id: "bastilla-louz",
    group: "core",
    name: "بسطيلة باللوز",
    desc: "بسطيلة باللوز والقرفة، كتتحضر على الطلب.",
    price: 700,          // ✅ ثمن مؤكد
    unit: "الصينية",     // ✅ الوحدة مؤكدة
    confirm: false,
    badge: "حسب الطلب",
    img: "assets/img/bastilla-louz.jpg",
  },

  /* ===== حلويات أخرى ===== */
  {
    id: "kaab-ghzal",
    group: "more",
    name: "كعب غزال",
    desc: "هلال اللوز بالنقشة، بالما زهر، كيذوب فالفم.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/kaab-ghzal.jpg",
  },
  {
    id: "ghriba",
    group: "more",
    name: "غريبة",
    desc: "حلوة مدورة كتطرشق من فوق، بالسكر واللوز.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/ghriba.jpg",
  },
  {
    id: "chebakia",
    group: "more",
    name: "شباكية",
    desc: "شباكية معسلة بالسمسم، مقرمشة من برا وطرية من داخل.",
    price: 120,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/chebakia.jpg",
  },
  {
    id: "mqroute",
    group: "more",
    name: "مقروط",
    desc: "مقروط بالتمر واللوز، معسل ومرشوش بالسمسم.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/mqroute.jpg",
  },
  {
    id: "sellou",
    group: "more",
    name: "سلو",
    desc: "سلو باللوز والسمسم والدقيق المحمص، بالعسل والقرفة.",
    price: 90,           // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/sellou.jpg",
  },
  {
    id: "ghriouch",
    group: "more",
    name: "غريوش",
    desc: "غريوش باللوز والسمسم، مضفور ومعسل.",
    price: 120,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/ghriouch.jpg",
  },
  {
    id: "sfiha-louz",
    group: "more",
    name: "صفيحة باللوز",
    desc: "صفيحة باللوز مقطعة مربعات، باللوز المحمص فوقها.",
    price: 170,          // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/sfiha-louz.jpg",
    alt: "صفيحة باللوز — التصويرة قريباً",
  },
  {
    id: "warqa",
    group: "more",
    name: "ورقة البسطيلة",
    desc: "ورقة البسطيلة بجودة عالية، للبريوات والبسطيلة.",
    price: 40,           // ✅ ثمن مؤكد
    unit: "الكيلو",
    confirm: false,
    img: "assets/img/warqa.jpg",
    alt: "ورقة البسطيلة — التصويرة قريباً",
  },
  {
    id: "gift-box",
    group: "more",
    name: "علبة الهدايا",
    desc: "علبة فيها تشكيلة من الحلويات، كتصلح للعيد والمناسبات.",
    price: 200,          // ✅ ثمن مؤكد
    unit: "العلبة",
    confirm: false,
    img: "assets/img/gift-box.jpg",
    alt: "علبة الهدايا — التصويرة قريباً",
  },
];

/* --------------------------------------------------------------------------
   التصنيفات (الأزرار اللي فوق الحلويات)
   كل تصنيف عندو لائحة id ديال المنتوجات. المنتوج اللي ماكاينش هناك كيبان غير
   فـ «الكل».
   -------------------------------------------------------------------------- */
const CATEGORIES = [
  { id: "all", label: "الكل", ids: null },
  { id: "louz", label: "حلويات اللوز", ids: ["briouat-louz", "almond-sweets", "mhancha-louz", "kaab-ghzal", "sfiha-louz", "sellou"] },
  { id: "bastilla", label: "بسطيلة", ids: ["bastilla-hout", "bastilla-louz", "warqa"] },
  { id: "atay", label: "مع أتاي", ids: ["fekkas", "ghriba", "ghriouch", "mqroute", "chebakia"] },
  { id: "malha", label: "مالحة", ids: ["briouat-kefta"] },
  { id: "hadaya", label: "هدايا", ids: ["gift-box"] },
];
