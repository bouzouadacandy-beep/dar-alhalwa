/* ==========================================================================
   حلويات الدار — app.js
   السلة، المجموع، ورسالة واتساب.
   ما كاينش هنا حتى شي ثمن ولا سمية محل: كلشي فـ data.js
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- أدوات صغيرة ---------- */
  var numberFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

  function money(n) {
    return numberFmt.format(Math.round(n * 100) / 100);
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  var byId = {};
  PRODUCTS.forEach(function (p) {
    byId[p.id] = p;
  });

  /* ---------- الحالة ---------- */
  var STORE_KEY = "halawiyat-cart-v1";
  var cart = []; // [{ id, qty }]

  function stepFor(p) {
    return p.unit === "الكيلو" ? 0.5 : 1;
  }

  function loadCart() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      cart = parsed.filter(function (row) {
        return row && byId[row.id] && row.qty > 0;
      });
    } catch (e) {
      cart = [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(cart));
    } catch (e) {
      /* التخزين مامسموحش (وضع خاص ولا sandbox): السلة كتبقى فالميموار */
    }
  }

  function cartCount() {
    return cart.reduce(function (n, row) {
      return n + row.qty;
    }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (sum, row) {
      return sum + byId[row.id].price * row.qty;
    }, 0);
  }

  function findRow(id) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) return cart[i];
    }
    return null;
  }

  function addToCart(id, qty) {
    var row = findRow(id);
    var p = byId[id];
    var step = stepFor(p);
    qty = Math.max(step, Math.round(qty / step) * step);
    if (row) {
      row.qty = Math.round((row.qty + qty) * 100) / 100;
    } else {
      cart.push({ id: id, qty: qty });
    }
    saveCart();
    renderCart();
  }

  function setQty(id, qty) {
    var row = findRow(id);
    if (!row) return;
    var step = stepFor(byId[id]);
    row.qty = Math.round(qty * 100) / 100;
    if (row.qty < step) {
      removeFromCart(id);
      return;
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(function (row) {
      return row.id !== id;
    });
    saveCart();
    renderCart();
  }

  /* ---------- رسالة واتساب ---------- */
  var UNIT_SHORT = { "الكيلو": "كغ", "الصينية": "صينية", "العلبة": "علبة" };

  function unitShort(unit) {
    return UNIT_SHORT[unit] || unit;
  }

  function buildOrderText(items, customer) {
    var lines = [];
    lines.push("طلبية جديدة من " + SHOP.name);
    lines.push("");

    items.forEach(function (item, i) {
      var unit = item.unit ? " " + unitShort(item.unit) : "";
      var qty = money(item.qty);
      lines.push(
        i + 1 + ". " + item.name + " (" + qty + unit + " × " + money(item.price) +
        " " + SHOP.currency + ") = " + money(item.qty * item.price) + " " + SHOP.currency
      );
    });

    lines.push("");
    lines.push("المجموع: " + money(items.reduce(function (s, it) {
      return s + it.price * it.qty;
    }, 0)) + " " + SHOP.currency);
    lines.push("");

    if (customer.name) lines.push("الاسم: " + customer.name);
    if (customer.phone) lines.push("الهاتف: " + customer.phone);
    if (customer.city) lines.push("المدينة: " + customer.city);
    if (customer.address) lines.push("العنوان: " + customer.address);
    if (customer.note) lines.push("ملاحظة: " + customer.note);

    lines.push("");
    lines.push(SHOP.preorderNote + ".");
    lines.push("الموقع: " + (SHOP.orderLink || SHOP.siteUrl));
    lines.push("الدفع عند التسليم ولا عند الاستلام من المحل.");
    return lines.join("\n");
  }

  function waUrl(text) {
    return "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(text);
  }

  /* ---------- إظهار الرقم ----------
     حتى بلاصة ما كتبين لا الرقم لا رابط واتساب قبل ما يضغط الزائر
     على «تواصل معانا». ومن بعد الضغط كيبقى ظاهر حتى لآخر الجلسة.
     ------------------------------------------------------------------ */
  var CONTACT_KEY = "halawiyat-contact-v1";
  var CONTACT_ASK = "السلام، بغيت نسول على الحلويات عند " + SHOP.name + ".";
  var contactOn = false;

  function contactSaved() {
    try {
      return window.sessionStorage.getItem(CONTACT_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setContact(on) {
    contactOn = !!on;
    if (contactOn) {
      try {
        window.sessionStorage.setItem(CONTACT_KEY, "1");
      } catch (e) {
        /* التخزين مامسموحش: كتبقى ظاهرة غير فهاد الصفحة */
      }
    }
    document.documentElement.classList.toggle("contact-on", contactOn);

    document.querySelectorAll("[data-phone-display]").forEach(function (n) {
      n.textContent = contactOn ? SHOP.phoneDisplay : "";
    });
    document.querySelectorAll("[data-wa-phone]").forEach(function (n) {
      if (!contactOn) {
        n.removeAttribute("href");
        return;
      }
      n.setAttribute("href", waUrl(n.getAttribute("data-wa-msg") || CONTACT_ASK));
      n.setAttribute("target", "_blank");
      n.setAttribute("rel", "noopener");
    });
    document.querySelectorAll("[data-tel]").forEach(function (n) {
      if (contactOn) n.setAttribute("href", "tel:" + SHOP.phoneDial);
      else n.removeAttribute("href");
    });
    document.querySelectorAll("[data-contact-open]").forEach(function (n) {
      n.hidden = contactOn;
    });
    document.querySelectorAll("[data-contact-live]").forEach(function (n) {
      n.hidden = !contactOn;
    });
  }

  /* ---------- قراءة الفورم ---------- */
  var form = $("#order-form");
  var cityOther = $("#f-city-other");
  var fields = {
    name: $("#f-name"),
    phone: $("#f-phone"),
    city: $("#f-city"),
    address: $("#f-address"),
    note: $("#f-note"),
  };
  var errors = {
    name: $("#e-name"),
    phone: $("#e-phone"),
    city: $("#e-city"),
    address: $("#e-address"),
  };

  function readCustomer() {
    return {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      city: fields.city.value === "__other" ? cityOther.value.trim() : fields.city.value.trim(),
      address: fields.address.value.trim(),
      note: fields.note.value.trim(),
    };
  }

  function phoneOk(value) {
    var digits = value.replace(/[^\d]/g, "");
    return digits.length >= 9 && digits.length <= 15;
  }

  function validate() {
    var c = readCustomer();
    var bad = [];

    function mark(key, ok) {
      var input = fields[key];
      var msg = errors[key];
      if (!msg) return;
      input.setAttribute("aria-invalid", ok ? "false" : "true");
      msg.hidden = ok;
      if (!ok) bad.push(input);
    }

    mark("name", c.name.length >= 2);
    mark("phone", phoneOk(c.phone));
    mark("city", c.city.length >= 2);
    mark("address", c.address.length >= 4);
    return bad;
  }

  function clearFieldError(input) {
    var key = input.name;
    if (!errors[key]) return;
    input.setAttribute("aria-invalid", "false");
    errors[key].hidden = true;
  }

  /* ---------- رسم كروت المنتوجات ---------- */
  function qtyControl(id, initial, small) {
    var step = stepFor(byId[id]);
    return (
      '<div class="qty' + (small ? " qty--sm" : "") + '" data-qty>' +
      '<button class="qty__btn" type="button" data-step="-1" aria-label="نقص">−</button>' +
      '<input class="qty__input" type="text" inputmode="decimal" value="' + initial +
      '" data-step="' + step + '" aria-label="الكمية" />' +
      '<button class="qty__btn" type="button" data-step="1" aria-label="زيد">+</button>' +
      "</div>"
    );
  }

  function productCard(p) {
    var card = document.createElement("article");
    card.className = "card";
    card.setAttribute("data-product", p.id);

    card.innerHTML =
      '<div class="card__media">' +
      '<picture>' +
      '<source type="image/webp" srcset="' + esc(p.img.replace(/\.jpg$/, ".webp")) + '" />' +
      '<img src="' + esc(p.img) + '" alt="' + esc(p.alt || p.name) + '" loading="lazy" decoding="async" width="1200" height="900" />' +
      "</picture>" +
      (p.badge ? '<span class="card__badge">' + esc(p.badge) + "</span>" : "") +
      "</div>" +
      '<div class="card__body">' +
      '<h4 class="card__name">' + esc(p.name) + "</h4>" +
      '<p class="card__desc">' + esc(p.desc) + "</p>" +
      (p.note ? '<p class="card__note">' + esc(p.note) + "</p>" : "") +
      '<div class="card__foot">' +
      '<p class="price"><span class="price__num">' + money(p.price) + "</span>" +
      '<span class="price__unit">' + SHOP.currency + " / " + esc(p.unit) + "</span></p>" +
      qtyControl(p.id, stepFor(p) === 0.5 ? "1" : "1", false) +
      "</div>" +
      '<button class="btn btn--add" type="button" data-add>زيد للطلبية</button>' +
      '<div class="card__contact">' +
      '<button class="card__ask" type="button" data-contact-open>تواصل معانا</button>' +
      '<span class="card__live" data-contact-live hidden>' +
      '<a data-wa-phone data-wa-msg="' +
      esc("السلام، بغيت نسول على " + p.name + " (" + money(p.price) + " " + SHOP.currency + " / " + p.unit + ") عند " + SHOP.name + ".") +
      '" href="#">واتساب <span data-phone-display></span></a>' +
      "</span>" +
      "</div>" +
      "</div>";

    var qtyBox = card.querySelector("[data-qty]");
    var qtyInput = qtyBox.querySelector(".qty__input");
    var step = stepFor(p);

    function bump(dir) {
      var current = parseFloat(qtyInput.value) || step;
      var next = Math.round((current + dir * step) * 100) / 100;
      qtyInput.value = money(Math.max(step, next));
    }

    qtyBox.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-step]");
      if (!btn) return;
      bump(parseInt(btn.getAttribute("data-step"), 10));
    });

    qtyInput.addEventListener("blur", function () {
      var v = parseFloat(qtyInput.value.replace(",", "."));
      if (!v || v < step) v = step;
      v = Math.round(v / step) * step;
      qtyInput.value = money(v);
    });

    card.querySelector("[data-add]").addEventListener("click", function () {
      var v = parseFloat(qtyInput.value.replace(",", "."));
      if (!v || v <= 0) v = step;
      addToCart(p.id, v);
      var btn = card.querySelector("[data-add]");
      btn.classList.add("is-added");
      btn.textContent = "تزادت للسلة";
      window.setTimeout(function () {
        btn.classList.remove("is-added");
        btn.textContent = "زيد للطلبية";
      }, 1400);
    });

    return card;
  }

  function renderProducts() {
    var core = $("#grid-core");
    var more = $("#grid-more");
    PRODUCTS.forEach(function (p) {
      var card = productCard(p);
      if (p.group === "core") core.appendChild(card);
      else more.appendChild(card);
    });
  }

  /* ---------- رسم السلة ---------- */
  var cartbar = $("#cartbar");
  var cartCountEl = $("#cart-count");
  var cartTotalEl = $("#cart-total");
  var sheetTotalEl = $("#sheet-total");
  var linesEl = $("#cart-lines");
  var emptyEl = $("#cart-empty");
  var totalRow = $("#cart-total-row");
  var sendWa = $("#send-wa");

  function renderCart() {
    linesEl.innerHTML = "";

    cart.forEach(function (row) {
      var p = byId[row.id];
      var li = document.createElement("li");
      li.className = "line";
      li.innerHTML =
        '<div class="line__info">' +
        '<span class="line__name">' + esc(p.name) + "</span>" +
        '<span class="line__unit">' + money(p.price) + " " + SHOP.currency + " / " + esc(p.unit) + "</span>" +
        "</div>" +
        '<div class="line__side">' +
        qtyControl(p.id, money(row.qty), true) +
        '<span class="line__sum">' + money(p.price * row.qty) + "</span>" +
        '<button class="line__del" type="button" data-del>حيد</button>' +
        "</div>";

      li.querySelector("[data-qty]").addEventListener("click", function (e) {
        var btn = e.target.closest("[data-step]");
        if (!btn) return;
        var step = stepFor(p);
        setQty(p.id, row.qty + parseInt(btn.getAttribute("data-step"), 10) * step);
      });

      var input = li.querySelector(".qty__input");
      input.addEventListener("change", function () {
        var v = parseFloat(input.value.replace(",", "."));
        var step = stepFor(p);
        if (!v || v < step) {
          removeFromCart(p.id);
          return;
        }
        setQty(p.id, Math.round(v / step) * step);
      });

      li.querySelector("[data-del]").addEventListener("click", function () {
        removeFromCart(p.id);
      });

      linesEl.appendChild(li);
    });

    var count = cartCount();
    var total = cartTotal();
    var hasItems = cart.length > 0;

    cartbar.hidden = !hasItems;
    emptyEl.hidden = hasItems;
    totalRow.hidden = !hasItems;

    cartCountEl.textContent = money(count);
    cartTotalEl.textContent = money(total);
    sheetTotalEl.textContent = money(total);

    updateWaLink();
  }

  var sendWaUrl = "";

  function updateWaLink() {
    var customer = readCustomer();
    var items = cart.map(function (row) {
      var p = byId[row.id];
      return { name: p.name, qty: row.qty, price: p.price, unit: p.unit };
    });
    var text = items.length ? buildOrderText(items, customer) : "السلام، بغيت نسول على الحلويات.";
    sendWaUrl = waUrl(text);
    if (sendWa.tagName === "A") sendWa.setAttribute("href", sendWaUrl);
  }

  /* ---------- اللوحة ---------- */
  var sheet = $("#sheet");
  var lastFocus = null;

  function openSheet() {
    if (!sheet.hidden) return;
    lastFocus = document.activeElement;
    sheet.hidden = false;
    document.body.classList.add("is-locked");
    var close = sheet.querySelector(".sheet__close");
    if (close) close.focus();
  }

  function closeSheet() {
    if (sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove("is-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- التشغيل ---------- */
  function initCitySelect() {
    var sel = fields.city;
    if (!sel) return;
    SHOP.deliveryTowns.forEach(function (town) {
      var opt = document.createElement("option");
      opt.value = town;
      opt.textContent = town;
      sel.appendChild(opt);
    });
    var other = document.createElement("option");
    other.value = "__other";
    other.textContent = "مدينة أخرى";
    sel.appendChild(other);

    sel.addEventListener("change", function () {
      var isOther = sel.value === "__other";
      cityOther.hidden = !isOther;
      if (isOther) cityOther.focus();
      else clearFieldError(sel);
    });
  }

  /* ---------- التصنيفات ---------- */
  function initChips() {
    var box = $("#chips");
    if (!box) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-product]"));

    CATEGORIES.forEach(function (cat, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (i === 0 ? " is-on" : "");
      btn.textContent = cat.label;
      btn.setAttribute("data-cat", cat.id);
      btn.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        box.querySelectorAll(".chip").forEach(function (c) {
          var on = c === btn;
          c.classList.toggle("is-on", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        applyCategory(cat);
      });
      box.appendChild(btn);
    });

    function applyCategory(cat) {
      cards.forEach(function (card) {
        var id = card.getAttribute("data-product");
        var show = !cat.ids || cat.ids.indexOf(id) !== -1;
        card.hidden = !show;
      });
      ["core", "more"].forEach(function (g) {
        var grid = document.getElementById("grid-" + g);
        var title = document.getElementById("group-" + g);
        if (!grid || !title) return;
        var any = Array.prototype.some.call(grid.children, function (c) {
          return !c.hidden;
        });
        title.hidden = !any;
      });
    }
  }

  function initTexts() {
    document.querySelectorAll("[data-shop-name]").forEach(function (n) {
      n.textContent = SHOP.name;
    });
    document.querySelectorAll("[data-shop-tagline]").forEach(function (n) {
      n.textContent = SHOP.tagline;
    });
    document.querySelectorAll("[data-currency]").forEach(function (n) {
      n.textContent = SHOP.currency;
    });
    document.querySelectorAll("[data-delivery-note]").forEach(function (n) {
      n.textContent = SHOP.deliveryNote;
    });
    document.querySelectorAll("[data-payment-note]").forEach(function (n) {
      n.textContent = SHOP.paymentNote;
    });
    document.querySelectorAll("[data-preorder]").forEach(function (n) {
      n.textContent = SHOP.preorderNote;
    });

    var towns = $("#towns");
    if (towns) {
      towns.innerHTML = "";
      (SHOP.deliveryTowns || []).forEach(function (town) {
        var li = document.createElement("li");
        li.textContent = town;
        towns.appendChild(li);
      });
    }

    document.title = SHOP.name + " — " + SHOP.tagline;

    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", SHOP.siteUrl + "/");
    document.querySelectorAll('meta[property="og:url"]').forEach(function (n) {
      n.setAttribute("content", SHOP.siteUrl + "/");
    });
    document.querySelectorAll('meta[property="og:site_name"]').forEach(function (n) {
      n.setAttribute("content", SHOP.name);
    });
    document.querySelectorAll("[data-site-url]").forEach(function (n) {
      n.textContent = SHOP.siteUrl.replace(/^https?:\/\//, "");
    });
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        SHOP.name + ": " + SHOP.tagline + ". التوصيل لـ" + (SHOP.deliveryTowns || []).join("، ") + ". الطلب عبر واتساب."
      );
    }
    $("#year").textContent = new Date().getFullYear();
  }

  function initEvents() {
    cartbar.addEventListener("click", openSheet);
    sheet.querySelectorAll("[data-close-sheet]").forEach(function (n) {
      n.addEventListener("click", closeSheet);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSheet();
    });

    Object.keys(fields).forEach(function (key) {
      fields[key].addEventListener("input", function () {
        clearFieldError(fields[key]);
        updateWaLink();
      });
    });

    document.addEventListener("click", function (e) {
      var open = e.target.closest("[data-contact-open]");
      if (open) setContact(true);
    });

    sendWa.addEventListener("click", function () {
      if (cart.length === 0) {
        openSheet();
        emptyEl.textContent = "السلة خاوية. زيد شي حلوة من فوق باش تصيفط الطلبية.";
        return;
      }
      var bad = validate();
      if (bad.length) {
        bad[0].focus();
        return;
      }
      setContact(true);
      updateWaLink();
      window.open(sendWaUrl, "_blank", "noopener");
    });
  }

  loadCart();
  initTexts();
  renderProducts();
  initChips();
  initCitySelect();
  initEvents();
  renderCart();
  setContact(contactSaved());

  /* للاختبار فقط */
  window.__shop = {
    buildOrderText: buildOrderText,
    cart: function () {
      return cart.slice();
    },
  };
})();
