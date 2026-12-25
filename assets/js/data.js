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

  /* رابط الموقع (الكانونيك) */
  siteUrl: "https://dar-alhalwa.on.ma",

  currency: "درهم",

  /* مدن التوصيل */
  deliveryTowns: ["الرباط", "سلا", "الصخيرات", "تمارة"],
  deliveryNote: "ثمن التوصيل كيتحدد حسب العنوان",

  /* ⚠️⚠️ خاصك تعمر هاد السطر: ثمن التوصيل فكل مدينة */
  deliveryZones: "ثمن التوصيل حسب المدينة: (خاصك تكتبه هنا)",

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
    note: "خاص الطلب قبل 24 ساعة (⚠️ المدة خاصها تأكيد)",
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
    note: "خاص الطلب قبل 24 ساعة (⚠️ المدة خاصها تأكيد)",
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
    confirm: false,
    img: "assets/img/chebakia.jpg",
  },
  {
    confirm: false,
    img: "assets/img/mqroute.jpg",
  },
  {
    confirm: false,
    img: "assets/img/sellou.jpg",
  },
  {
    confirm: false,
    img: "assets/img/ghriouch.jpg",
  },
  {
    id: "sfiha-louz",
    group: "more",
    name: "صفيحة باللوز",
    desc: "صفيحة باللوز مقطعة مربعات، باللوز المحمص فوقها.",
    price: 170,          // ⚠️ ما تأكدش — بدّلو
    unit: "الكيلو",
    confirm: true,
    img: "assets/img/sfiha-louz.jpg",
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
  },
  {
    confirm: false,
    img: "assets/img/gift-box.jpg",
  },
];
