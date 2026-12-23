"use strict";

/* =========================================================
   1. 데이터 (나중에 데이터베이스 표로 옮길 부분)
   ========================================================= */

// 상품 표: category = 크기 등급, weight = 무게(kg)
const PRODUCTS = [
  { id: 1, name: "블루베리 특 2kg",  category: "특", price: 52000,  stock: 30, weight: 2,  image: "img/product1.jpg", desc: "가장 굵은 알만 담은 2kg입니다. 씻어서 그대로 먹기 좋아요." },
  { id: 2, name: "블루베리 특 4kg",  category: "특", price: 99000,  stock: 20, weight: 4,  image: "img/product2.jpg", desc: "굵은 알을 온 가족이 나눠 먹기 좋은 무게입니다." },
  { id: 3, name: "블루베리 특 6kg",  category: "특", price: 144000, stock: 12, weight: 6,  image: "img/product3.jpg", desc: "굵은 알을 넉넉하게 담았습니다. 이웃과 나누기에도 좋아요." },
  { id: 4, name: "블루베리 상 2kg",  category: "상", price: 42000,  stock: 40, weight: 2,  image: "img/product4.jpg", desc: "알 크기와 가격이 모두 무난해 처음 고르기 좋은 2kg입니다." },
  { id: 5, name: "블루베리 상 4kg",  category: "상", price: 80000,  stock: 25, weight: 4,  image: "img/product5.jpg", desc: "간식으로도, 요거트에 올려 먹기에도 좋은 크기입니다." },
  { id: 6, name: "블루베리 상 8kg",  category: "상", price: 152000, stock: 10, weight: 8,  image: "img/product6.jpg", desc: "매일 챙겨 먹는 집에 알맞은 무게입니다. 남으면 얼려 두세요." },
  { id: 7, name: "블루베리 중 6kg",  category: "중", price: 90000,  stock: 18, weight: 6,  image: "img/product7.jpg", desc: "작은 알이 가득해 주스나 스무디로 갈아 마시기 좋아요." },
  { id: 8, name: "블루베리 중 10kg", category: "중", price: 142000, stock: 8,  weight: 10, image: "img/product8.jpg", desc: "잼이나 청을 한 번에 많이 만들 때 알맞은 무게입니다." }
];

// 상품 분류 표
const CATEGORIES = [
  { name: "특", title: "가장 굵은 알", desc: "그대로 먹을 때, 선물할 때" },
  { name: "상", title: "중간 크기 알", desc: "간식, 요거트, 샐러드에" },
  { name: "중", title: "작은 알",     desc: "주스, 잼, 청을 만들 때" }
];

// 무게 표 (kg)
const WEIGHTS = [2, 4, 6, 8, 10];

// 회원 등급 표: minSpent = 지금까지 결제한 금액 기준(원), rate = 적립률(%)
const MEMBER_LEVELS = [
  { id: 1, name: "씨앗", minSpent: 0,      rate: 1 },
  { id: 2, name: "새싹", minSpent: 100000, rate: 3 },
  { id: 3, name: "꽃",   minSpent: 300000, rate: 5 },
  { id: 4, name: "열매", minSpent: 600000, rate: 7 }
];

// 가입 축하 포인트
const JOIN_POINT = 3000;


/* =========================================================
   2. 저장소 (지금은 브라우저, 나중에는 데이터베이스)
   저장 이름: users(회원), orders(주문), points(포인트 내역),
             carts(장바구니), sold(팔린 수량), session(로그인한 회원 번호)
   ========================================================= */
const memory = {};   // 브라우저 저장이 막혀 있을 때 대신 쓰는 곳

function load(key, empty) {
  try {
    const text = localStorage.getItem("berryfarm_" + key);
    if (text !== null) return JSON.parse(text);
  } catch (e) { /* 저장이 막힌 브라우저 */ }
  return key in memory ? JSON.parse(memory[key]) : empty;
}

function save(key, value) {
  const text = JSON.stringify(value);
  try {
    localStorage.setItem("berryfarm_" + key, text);
    delete memory[key];
  } catch (e) {
    memory[key] = text;
  }
}


/* =========================================================
   3. 자주 쓰는 도구
   ========================================================= */
const $ = (selector) => document.querySelector(selector);
const won = (n) => n.toLocaleString("ko-KR") + "원";
const point = (n) => n.toLocaleString("ko-KR") + "P";
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const dateText = (iso) => new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const toInt = (value) => parseInt(String(value).replace(/[^0-9]/g, ""), 10) || 0;

let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("on"), 2600);
}

// 입력칸 아래에 오류 안내를 보여주고, 첫 번째 오류 칸으로 이동
function showErrors(form, errors) {
  form.querySelectorAll(".error").forEach((el) => el.remove());
  form.querySelectorAll("[aria-invalid]").forEach((el) => {
    el.removeAttribute("aria-invalid");
    el.removeAttribute("aria-describedby");
  });
  const names = Object.keys(errors);
  names.forEach((name) => {
    const input = form.elements[name];
    const p = document.createElement("p");
    p.className = "error";
    p.id = input.id + "Error";
    p.textContent = errors[name];
    input.closest(".field").append(p);
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", p.id);
  });
  if (names.length) form.elements[names[0]].focus();
  return names.length > 0;
}


/* =========================================================
   4. 회원, 등급, 포인트
   ========================================================= */
function currentUser() {
  const id = load("session", null);
  return id === null ? null : load("users", []).find((u) => u.id === id) || null;
}

// 비밀번호는 그대로 저장하지 않고 되돌릴 수 없는 값으로 바꿔 저장
async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ":" + password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

const totalSpent = (userId) => load("orders", []).filter((o) => o.userId === userId).reduce((sum, o) => sum + o.total, 0);
const pointBalance = (userId) => load("points", []).filter((p) => p.userId === userId).reduce((sum, p) => sum + p.amount, 0);
const levelOf = (spent) => MEMBER_LEVELS.filter((l) => spent >= l.minSpent).pop();
const myLevel = () => { const u = currentUser(); return u ? levelOf(totalSpent(u.id)) : MEMBER_LEVELS[0]; };
const earnPoint = (amount, level) => Math.floor(amount * level.rate / 100);
const nextId = (rows) => rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;

function addPoint(userId, amount, reason) {
  const rows = load("points", []);
  rows.push({ id: nextId(rows), userId, amount, reason, date: new Date().toISOString() });
  save("points", rows);
}

function startSession(user) {
  // 로그인 전에 담은 상품을 회원 장바구니로 옮김
  const guestCart = getCart();
  save("session", user.id);
  if (guestCart.length) {
    const cart = getCart();
    guestCart.forEach((g) => {
      const same = cart.find((c) => c.productId === g.productId);
      if (same) same.qty += g.qty; else cart.push(g);
    });
    setCart(cart);
    const carts = load("carts", {});
    delete carts.guest;
    save("carts", carts);
  }
}

// 로그인 뒤 돌아갈 화면 (이 쇼핑몰 안의 주소만 허용)
function goNext() {
  const next = route().params.get("next") || "";
  location.hash = next.startsWith("#/") ? next : "#/mypage";
}

let authBusy = false;   // 버튼을 두 번 눌러도 한 번만 처리
async function onSignup(event) {
  event.preventDefault();
  if (authBusy) return;
  const form = event.target;
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const errors = {};
  if (!name) errors.name = "이름을 입력하세요.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "이메일을 name@example.com 형태로 입력하세요.";
  else if (load("users", []).some((u) => u.email === email)) errors.email = "이미 가입한 이메일입니다. 로그인하세요.";
  if (password.length < 8) errors.password = "비밀번호를 8자 이상 입력하세요.";
  if (password !== form.elements.password2.value) errors.password2 = "비밀번호가 서로 다릅니다. 다시 입력하세요.";
  if (showErrors(form, errors)) return;

  authBusy = true;
  try {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
    const passwordHash = await hashPassword(password, salt);
    const users = load("users", []);
    const user = { id: nextId(users), name, email, salt, passwordHash, phone: "", address: "", joinedAt: new Date().toISOString() };
    users.push(user);
    save("users", users);
    addPoint(user.id, JOIN_POINT, "가입 축하");
    startSession(user);
    form.reset();
    toast(`가입했습니다. ${point(JOIN_POINT)}를 드렸어요.`);
    goNext();
  } catch (e) {
    toast("가입하지 못했습니다. https로 시작하는 주소에서 다시 열어 주세요.");
  } finally {
    authBusy = false;
  }
}

async function onLogin(event) {
  event.preventDefault();
  if (authBusy) return;
  const form = event.target;
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const errors = {};
  if (!email) errors.email = "이메일을 입력하세요.";
  if (!password) errors.password = "비밀번호를 입력하세요.";
  if (showErrors(form, errors)) return;

  authBusy = true;
  try {
    const user = load("users", []).find((u) => u.email === email);
    if (!user || user.passwordHash !== await hashPassword(password, user.salt)) {
      showErrors(form, { password: "이메일 또는 비밀번호가 맞지 않습니다." });
      return;
    }
    startSession(user);
    form.reset();
    toast(`${user.name}님, 로그인했습니다.`);
    goNext();
  } catch (e) {
    toast("로그인하지 못했습니다. https로 시작하는 주소에서 다시 열어 주세요.");
  } finally {
    authBusy = false;
  }
}

function logout() {
  save("session", null);
  toast("로그아웃했습니다.");
  location.hash = "#/";
}


/* =========================================================
   5. 재고와 장바구니
   ========================================================= */
const stockOf = (product) => Math.max(0, product.stock - (load("sold", {})[product.id] || 0));

const cartOwner = () => { const u = currentUser(); return u ? "user" + u.id : "guest"; };

// 장바구니를 읽을 때 없어진 상품은 빼고, 수량은 재고를 넘지 않게 맞춤
function getCart() {
  return (load("carts", {})[cartOwner()] || []).filter((c) => findProduct(c.productId));
}
function setCart(cart) {
  const carts = load("carts", {});
  carts[cartOwner()] = cart
    .map((c) => ({ productId: c.productId, qty: Math.min(c.qty, stockOf(findProduct(c.productId))) }))
    .filter((c) => c.qty > 0);
  save("carts", carts);
  updateHeader();
}

function addToCart(id, qty) {
  const product = findProduct(id);
  const cart = getCart();
  const row = cart.find((c) => c.productId === product.id);
  const already = row ? row.qty : 0;
  const stock = stockOf(product);
  if (already + qty > stock) {
    toast(already ? `재고가 ${stock}개라 더 담을 수 없습니다. 이미 ${already}개 담았어요.` : `재고가 ${stock}개 남았습니다.`);
    return;
  }
  if (row) row.qty += qty; else cart.push({ productId: product.id, qty });
  setCart(cart);
  toast(`${product.name} ${qty}개를 장바구니에 담았습니다.`);
}

function changeCartQty(id, qty) {
  const cart = getCart();
  const row = cart.find((c) => c.productId === id);
  if (!row) return;
  const stock = stockOf(findProduct(id));
  if (qty > stock) toast(`재고가 ${stock}개 남았습니다.`);
  row.qty = clamp(qty, 1, Math.max(1, stock));
  setCart(cart);
  renderCart();
}

const sumItems = (items) => items.reduce((sum, i) => sum + findProduct(i.productId).price * i.qty, 0);


/* =========================================================
   6. 화면 그리기
   ========================================================= */
function cardHtml(p) {
  const soldOut = stockOf(p) === 0;
  return `<article class="card">
    <a class="card-link" href="#/product?id=${p.id}">
      <img src="${p.image}" alt="${p.name} 상품 사진" width="900" height="900" loading="lazy">
      <h3>${p.name}</h3>
      <p class="price">${won(p.price)}</p>
      <p class="unit">1kg에 ${won(Math.round(p.price / p.weight))}</p>
    </a>
    <button type="button" class="btn btn-line" data-add="${p.id}" aria-label="${p.name} 장바구니 담기" ${soldOut ? "disabled" : ""}>${soldOut ? "품절" : "장바구니 담기"}</button>
  </article>`;
}

function qtyHtml(id, qty, max, name) {
  return `<div class="qty" data-qty-id="${id}" data-max="${max}">
    <button type="button" data-step="-1" aria-label="${name} 수량 줄이기" ${qty <= 1 ? "disabled" : ""}>−</button>
    <input type="text" inputmode="numeric" value="${qty}" aria-label="${name} 수량" maxlength="3">
    <button type="button" data-step="1" aria-label="${name} 수량 늘리기" ${qty >= max ? "disabled" : ""}>+</button>
  </div>`;
}

function updateHeader() {
  const user = currentUser();
  $("#userLink").textContent = user ? "마이페이지" : "로그인";
  $("#userLink").href = user ? "#/mypage" : "#/login";
  $("#cartCount").textContent = getCart().reduce((sum, c) => sum + c.qty, 0);
}

/* ----- 첫 화면 ----- */
function renderHome() {
  $("#sizePick").innerHTML = CATEGORIES.map((c) => `
    <a href="#/products?cat=${c.name}">
      <span class="ball ball-${c.name}">${c.name}</span>
      <div><strong>${c.title}</strong><p>${c.desc}</p></div>
    </a>`).join("");
  $("#weightPick").innerHTML = WEIGHTS.map((w) => `<a href="#/products?kg=${w}">${w}kg</a>`).join("");
  $("#homeProducts").innerHTML = PRODUCTS.filter((p) => p.weight <= 4).map(cardHtml).join("");

  const user = currentUser();
  $("#bandTitle").textContent = user ? `${user.name}님, ${point(pointBalance(user.id))} 있어요` : `가입하면 ${point(JOIN_POINT)}를 바로 드려요`;
  $("#bandText").textContent = user
    ? `지금은 ${myLevel().name} 등급이라 결제 금액의 ${myLevel().rate}%가 쌓입니다.`
    : `살 때마다 등급에 따라 ${MEMBER_LEVELS.map((l) => l.rate + "%").join(", ")}가 쌓입니다.`;
  $("#bandLink").textContent = user ? "마이페이지" : "회원가입";
  $("#bandLink").href = user ? "#/mypage" : "#/signup";
}

/* ----- 상품 목록, 검색, 분류 ----- */
function listUrl(changes) {
  const params = new URLSearchParams(route().params);
  Object.entries(changes).forEach(([key, value]) => value ? params.set(key, value) : params.delete(key));
  const text = params.toString();
  return "#/products" + (text ? "?" + text : "");
}

function renderProducts(params) {
  const cat = params.get("cat") || "";
  const kg = Number(params.get("kg")) || 0;
  const q = (params.get("q") || "").trim();
  const sort = params.get("sort") || "";
  const words = q.toLowerCase().replace(/(\d+)\s*(kg|킬로그램|킬로|키로)/g, " $1kg ").split(/\s+/).filter(Boolean);

  const list = PRODUCTS.filter((p) => {
    const tokens = p.name.toLowerCase().split(" ");
    return (!cat || p.category === cat) && (!kg || p.weight === kg) &&
      words.every((w) => /^\d+(kg)?$/.test(w) ? p.weight === parseInt(w, 10) : tokens.some((t) => t.includes(w)));
  });
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "unit") list.sort((a, b) => a.price / a.weight - b.price / b.weight);

  const chip = (key, value, now, label) => `<button type="button" data-${key}="${value}" aria-pressed="${value === now}">${label}</button>`;
  $("#catChips").innerHTML = chip("cat", "", cat, "전체") + CATEGORIES.map((c) => chip("cat", c.name, cat, c.name)).join("");
  $("#kgChips").innerHTML = chip("kg", 0, kg, "전체") + WEIGHTS.map((w) => chip("kg", w, kg, w + "kg")).join("");
  $("#listTitle").textContent = q ? `‘${q}’ 검색 결과` : "전체 상품";
  $("#listCount").textContent = `상품 ${list.length}개`;
  $("#sortSelect").value = sort;
  $("#productList").innerHTML = list.length
    ? list.map(cardHtml).join("")
    : `<div class="empty"><p>조건에 맞는 상품이 없습니다. 다른 크기나 무게를 골라 보세요.</p><a class="btn" href="#/products">전체 상품 보기</a></div>`;
}

/* ----- 상품 상세 ----- */
let detailQty = 1;
function renderDetail(params) {
  const p = findProduct(params.get("id"));
  if (!p) {
    $("#productDetail").innerHTML = `<div class="empty"><p>찾는 상품이 없습니다.</p><a class="btn" href="#/products">전체 상품 보기</a></div>`;
    return;
  }
  document.title = `${p.name} | 베리팜`;
  const stock = stockOf(p);
  detailQty = clamp(detailQty, 1, Math.max(1, stock));
  const level = myLevel();
  const same = PRODUCTS.filter((x) => x.category === p.category);
  const total = p.price * detailQty;
  $("#productDetail").innerHTML = `<div class="detail">
    <img src="${p.image}" alt="${p.name} 상품 사진" width="900" height="900">
    <div>
      <h1>${p.name}</h1>
      <p class="price">${won(p.price)}</p>
      <p class="desc">${p.desc}</p>
      <dl class="info">
        <div><dt>크기</dt><dd>${p.category} (${CATEGORIES.find((c) => c.name === p.category).title})</dd></div>
        <div><dt>1kg 가격</dt><dd>${won(Math.round(p.price / p.weight))}</dd></div>
        <div><dt>무게</dt><dd class="chips">${same.map((x) => `<a href="#/product?id=${x.id}" ${x.id === p.id ? 'aria-current="true"' : ""}>${x.weight}kg</a>`).join("")}</dd></div>
        <div><dt>재고</dt><dd>${stock ? stock + "개" : "품절"}</dd></div>
        <div><dt>적립</dt><dd>${point(earnPoint(total, level))} (${level.name} 등급 ${level.rate}%)</dd></div>
      </dl>
      <div class="buy-row" id="detailQty">${qtyHtml(p.id, detailQty, stock, p.name)}<strong>${won(total)}</strong></div>
      <div class="buy-btns">
        <button type="button" class="btn btn-line" id="detailAdd" ${stock ? "" : "disabled"}>장바구니 담기</button>
        <button type="button" class="btn" id="detailBuy" ${stock ? "" : "disabled"}>바로 구매</button>
      </div>
    </div>
  </div>`;
}

/* ----- 장바구니 ----- */
function renderCart() {
  setCart(getCart());   // 재고가 줄었으면 수량을 맞춤
  const cart = getCart();
  if (!cart.length) {
    $("#cartBox").innerHTML = `<div class="empty"><p>장바구니가 비어 있습니다.</p><a class="btn" href="#/products">블루베리 고르기</a></div>`;
    return;
  }
  const total = sumItems(cart);
  $("#cartBox").innerHTML = `<div class="two-col">
    <div>${cart.map((c) => {
      const p = findProduct(c.productId);
      return `<article class="cart-item">
        <a href="#/product?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${p.image}" alt="" width="900" height="900"></a>
        <div class="cart-name"><h2><a href="#/product?id=${p.id}">${p.name}</a></h2><p class="unit">${won(p.price)}</p></div>
        ${qtyHtml(p.id, c.qty, stockOf(p), p.name)}
        <div class="cart-side"><strong>${won(p.price * c.qty)}</strong><br><button type="button" class="text-btn" data-remove="${p.id}" aria-label="${p.name} 삭제">삭제</button></div>
      </article>`;
    }).join("")}</div>
    <aside class="summary">
      <h2>합계</h2>
      <dl>
        <div><dt>상품 수</dt><dd>${cart.reduce((s, c) => s + c.qty, 0)}개</dd></div>
        <div><dt>전체 무게</dt><dd>${cart.reduce((s, c) => s + findProduct(c.productId).weight * c.qty, 0)}kg</dd></div>
        <div class="total"><dt>결제할 금액</dt><dd id="cartTotal">${won(total)}</dd></div>
      </dl>
      <a class="btn btn-full" href="#/checkout">주문하기</a>
      ${currentUser() ? "" : '<p class="small">주문하려면 로그인이 필요합니다. 담은 상품은 그대로 남아요.</p>'}
    </aside>
  </div>`;
}

/* ----- 체험 결제 ----- */
// 바로 구매면 그 상품만, 아니면 장바구니 전체
function checkoutItems() {
  const [id, qty] = (route().params.get("buy") || "").split("-").map(Number);
  const product = findProduct(id);
  if (product && qty > 0) return [{ productId: id, qty: Math.floor(qty) }];
  return getCart();
}

function renderCheckout() {
  const user = currentUser();
  if (!route().params.get("buy")) setCart(getCart());
  const items = checkoutItems();
  if (!items.length) { location.replace("#/cart"); return; }
  const form = $("#checkoutForm");
  showErrors(form, {});
  form.elements.name.value = user.name;
  form.elements.phone.value = user.phone;
  form.elements.address.value = user.address;
  form.elements.memo.value = "";
  form.elements.point.value = "0";
  renderSummary();
}

const maxPoint = (items) => Math.max(0, Math.min(pointBalance(currentUser().id), sumItems(items)));

function renderSummary() {
  const items = checkoutItems();
  const subtotal = sumItems(items);
  const max = maxPoint(items);
  const input = $("#coPoint");
  const used = clamp(toInt(input.value), 0, max);
  if (input.value !== "" && input.value !== String(used)) input.value = used;
  const level = myLevel();
  $("#coPointMax").textContent = `(${point(max)}까지)`;
  $("#checkoutSummary").innerHTML = `<h2>주문 상품</h2>
    <ul class="lines">${items.map((i) => { const p = findProduct(i.productId); return `<li><span>${p.name} × ${i.qty}</span><span>${won(p.price * i.qty)}</span></li>`; }).join("")}</ul>
    <dl>
      <div><dt>상품 금액</dt><dd>${won(subtotal)}</dd></div>
      <div><dt>포인트 사용</dt><dd>${used ? "−" : ""}${point(used)}</dd></div>
      <div class="total"><dt>결제할 금액</dt><dd id="payTotal">${won(subtotal - used)}</dd></div>
      <div><dt>쌓일 포인트</dt><dd>${point(earnPoint(subtotal - used, level))} (${level.rate}%)</dd></div>
    </dl>
    <button class="btn btn-full" type="submit">체험 결제하기</button>`;
}

function onCheckout(event) {
  event.preventDefault();
  if (route().name !== "checkout") return;   // 이미 처리한 주문은 다시 받지 않음
  const user = currentUser();
  if (!user) { render(); return; }
  const form = event.target;
  const items = checkoutItems();
  const receiver = {
    name: form.elements.name.value.trim(),
    phone: form.elements.phone.value.trim(),
    address: form.elements.address.value.trim(),
    memo: form.elements.memo.value.trim()
  };
  const errors = {};
  if (!receiver.name) errors.name = "받는 분 이름을 입력하세요.";
  if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(receiver.phone)) errors.phone = "휴대폰 번호를 010-0000-0000 형태로 입력하세요.";
  if (!receiver.address) errors.address = "주소를 입력하세요.";
  if (showErrors(form, errors)) return;

  const short = items.find((i) => i.qty > stockOf(findProduct(i.productId)));
  if (!items.length || short) {
    toast(short ? `${findProduct(short.productId).name} 재고가 부족합니다. 수량을 줄여 주세요.` : "주문할 상품이 없습니다.");
    return;
  }

  // 주문 저장
  const subtotal = sumItems(items);
  const usedPoint = clamp(toInt(form.elements.point.value), 0, maxPoint(items));
  const total = subtotal - usedPoint;
  const level = myLevel();
  const orders = load("orders", []);
  const order = {
    id: nextId(orders), userId: user.id, date: new Date().toISOString(), status: "체험 결제 완료",
    items: items.map((i) => { const p = findProduct(i.productId); return { productId: p.id, name: p.name, price: p.price, qty: i.qty }; }),
    subtotal, usedPoint, total, earnedPoint: earnPoint(total, level), levelName: level.name, rate: level.rate, receiver
  };
  orders.push(order);
  save("orders", orders);

  // 재고 줄이기, 포인트 쓰고 쌓기
  const sold = load("sold", {});
  items.forEach((i) => { sold[i.productId] = (sold[i.productId] || 0) + i.qty; });
  save("sold", sold);
  if (usedPoint) addPoint(user.id, -usedPoint, `주문 ${order.id}번에 사용`);
  if (order.earnedPoint) addPoint(user.id, order.earnedPoint, `주문 ${order.id}번 적립`);

  // 다음 주문 때 쓰도록 연락처와 주소 기억
  const users = load("users", []);
  Object.assign(users.find((u) => u.id === user.id), { phone: receiver.phone, address: receiver.address });
  save("users", users);

  if (!route().params.get("buy")) setCart([]);
  location.replace("#/done?id=" + order.id);
}

function orderHtml(o) {
  return `<ul class="lines">${o.items.map((i) => `<li><span>${esc(i.name)} × ${i.qty}</span><span>${won(i.price * i.qty)}</span></li>`).join("")}</ul>
    <dl>
      <div><dt>포인트 사용</dt><dd>${o.usedPoint ? "−" : ""}${point(o.usedPoint)}</dd></div>
      <div><dt>결제 금액</dt><dd><strong>${won(o.total)}</strong></dd></div>
      <div><dt>쌓인 포인트</dt><dd>${point(o.earnedPoint)} (${o.levelName} ${o.rate}%)</dd></div>
      <div><dt>받는 분</dt><dd>${esc(o.receiver.name)}, ${esc(o.receiver.phone)}</dd></div>
      <div><dt>주소</dt><dd>${esc(o.receiver.address)}</dd></div>
      ${o.receiver.memo ? `<div><dt>배송 메모</dt><dd>${esc(o.receiver.memo)}</dd></div>` : ""}
    </dl>`;
}

function renderDone(params) {
  const user = currentUser();
  const order = load("orders", []).find((o) => o.id === Number(params.get("id")) && o.userId === user.id);
  if (!order) { location.replace("#/mypage"); return; }
  $("#doneBox").innerHTML = `<div class="done">
    <h1 class="page-title">주문을 남겼습니다</h1>
    <p class="lead">주문 번호는 ${order.id}번입니다. 체험 결제라 실제로 돈은 나가지 않았어요.</p>
    <div class="summary order">${orderHtml(order)}</div>
    <div class="done-btns"><a class="btn btn-line" href="#/products">상품 더 보기</a><a class="btn" href="#/mypage">주문 내역 보기</a></div>
  </div>`;
}

/* ----- 마이페이지 ----- */
function renderMypage() {
  const user = currentUser();
  const spent = totalSpent(user.id);
  const level = levelOf(spent);
  const next = MEMBER_LEVELS.find((l) => l.minSpent > spent);
  const percent = next ? (spent - level.minSpent) / (next.minSpent - level.minSpent) * 100 : 100;
  const orders = load("orders", []).filter((o) => o.userId === user.id).reverse();
  const points = load("points", []).filter((p) => p.userId === user.id).reverse();

  $("#mypageBox").innerHTML = `
    <div class="my-head"><h1 class="page-title">${esc(user.name)}님</h1><button type="button" class="text-btn" id="logoutBtn">로그아웃</button></div>
    <div class="my-status">
      <div>회원 등급<span class="big">${level.name}, ${level.rate}% 적립</span>
        <div class="bar"><i style="width:${percent}%"></i></div>
        ${next ? `${won(next.minSpent - spent)} 더 결제하면 ${next.name} 등급 (${next.rate}%)` : "가장 높은 등급입니다."}
      </div>
      <div>쓸 수 있는 포인트<span class="big" id="myPoint">${point(pointBalance(user.id))}</span>지금까지 결제한 금액 ${won(spent)}</div>
    </div>
    <div class="my-cols">
      <div><h2 class="sub-title">주문 내역</h2><div class="my-list">${orders.length ? orders.map((o) => `
        <details class="order"><summary><strong>${esc(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ""}, ${won(o.total)}</strong>
          <span class="unit">${dateText(o.date)}, 주문 ${o.id}번, ${o.status}</span></summary>
          <div class="order-body">${orderHtml(o)}</div></details>`).join("") : '<p class="none">아직 주문이 없습니다. <a href="#/products">블루베리 고르기</a></p>'}</div></div>
      <div><h2 class="sub-title">포인트 내역</h2><div class="my-list">${points.map((p) => `
        <div class="point-row"><span>${esc(p.reason)}<span class="unit">${dateText(p.date)}</span></span><b class="${p.amount > 0 ? "plus" : ""}">${p.amount > 0 ? "+" : "−"}${point(Math.abs(p.amount))}</b></div>`).join("")}</div></div>
    </div>`;
}

/* ----- 회원 혜택 ----- */
function renderBenefit() {
  const user = currentUser();
  $("#benefitLead").textContent = `가입하면 ${point(JOIN_POINT)}를 바로 드리고, 살 때마다 등급에 따라 포인트가 쌓입니다.`;
  $("#levelTable").innerHTML = `<thead><tr><th scope="col">등급</th><th scope="col">지금까지 결제한 금액</th><th scope="col">적립률</th></tr></thead>
    <tbody>${MEMBER_LEVELS.map((l) => {
      const mine = user && myLevel().id === l.id;
      return `<tr class="${mine ? "mine" : ""}"><th scope="row">${l.name}${mine ? '<span class="mine-tag">내 등급</span>' : ""}</th><td>${l.minSpent ? won(l.minSpent) + " 이상" : "가입하면 바로"}</td><td class="rate">${l.rate}%</td></tr>`;
    }).join("")}</tbody>`;
}


/* =========================================================
   7. 화면 이동 (주소의 # 뒤를 보고 알맞은 화면을 보여줌)
   ========================================================= */
const VIEWS = {
  home:     { draw: renderHome },
  products: { draw: renderProducts, title: "상품 목록" },
  product:  { draw: renderDetail,   title: "상품 상세" },
  cart:     { draw: renderCart,     title: "장바구니" },
  checkout: { draw: renderCheckout, title: "체험 결제", member: true },
  done:     { draw: renderDone,     title: "주문 완료", member: true },
  mypage:   { draw: renderMypage,   title: "마이페이지", member: true },
  benefit:  { draw: renderBenefit,  title: "회원 혜택" },
  login:    { draw: () => prepareAuth("#loginForm"),  title: "로그인",   guest: true },
  signup:   { draw: () => prepareAuth("#signupForm"), title: "회원가입", guest: true }
};

function route() {
  const [path, query] = location.hash.replace(/^#\/?/, "").split("?");
  return { name: VIEWS[path] ? path : "home", params: new URLSearchParams(query || "") };
}

function prepareAuth(form) {
  showErrors($(form), {});
  const next = route().params.get("next");
  const tail = next ? "?next=" + encodeURIComponent(next) : "";
  $("#toSignup").href = "#/signup" + tail;
  $("#toLogin").href = "#/login" + tail;
  $("#joinPointText").textContent = point(JOIN_POINT);
}

let lastView = "";
function render() {
  if (location.hash === "#main") { $("#main").focus(); return; }
  const { name, params } = route();
  const view = VIEWS[name];
  const user = currentUser();
  if (view.member && !user) { location.replace("#/login?next=" + encodeURIComponent(location.hash)); return; }
  if (view.guest && user) { location.replace("#/mypage"); return; }

  document.querySelectorAll(".view").forEach((el) => { el.hidden = el.dataset.view !== name; });
  document.title = view.title ? `${view.title} | 베리팜` : "베리팜 | 블루베리 전문 쇼핑몰";
  view.draw(params);
  updateHeader();
  $("#searchInput").value = name === "products" ? params.get("q") || "" : "";

  const cat = params.get("cat") || "";
  document.querySelectorAll("#navLinks a").forEach((a) => {
    const [path, query] = a.getAttribute("href").replace("#/", "").split("?");
    const on = path === name && (new URLSearchParams(query || "").get("cat") || "") === cat;
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });

  const now = name + (params.get("id") || "");
  if (now !== lastView) {
    window.scrollTo(0, 0);
    if (lastView) $("#main").focus({ preventScroll: true });
  }
  lastView = now;
}


/* =========================================================
   8. 첫 화면 슬라이드 (6초마다 교차)
   ========================================================= */
const SLIDE_TIME = 6000;
let slideNow = 0;
let slideTimer = null;

function showSlide(index) {
  const slides = document.querySelectorAll(".slide");
  slideNow = (index + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle("on", i === slideNow));
  document.querySelectorAll("#dots button").forEach((b, i) => b.setAttribute("aria-current", i === slideNow));
}
function playSlide() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => showSlide(slideNow + 1), SLIDE_TIME);
  $("#pauseBtn").textContent = "멈춤";
}
function pauseSlide() {
  clearInterval(slideTimer);
  slideTimer = null;
  $("#pauseBtn").textContent = "재생";
}
function startSlider() {
  $("#dots").innerHTML = Array.from(document.querySelectorAll(".slide"), (s, i) => `<button type="button" data-slide="${i}" aria-label="${i + 1}번째 사진 보기"></button>`).join("");
  showSlide(0);
  playSlide();
}


/* =========================================================
   9. 누르기, 입력 처리
   ========================================================= */
document.addEventListener("click", (event) => {
  const el = event.target.closest("button");
  if (!el) return;
  const d = el.dataset;

  if (d.add) addToCart(d.add, 1);
  else if (d.remove) {
    const id = Number(d.remove);
    setCart(getCart().filter((c) => c.productId !== id));
    renderCart();
    toast(`${findProduct(id).name}을 뺐습니다.`);
  }
  else if (d.cat !== undefined) location.hash = listUrl({ cat: d.cat });
  else if (d.kg !== undefined) location.hash = listUrl({ kg: Number(d.kg) });
  else if (d.step) {
    const box = el.closest(".qty");
    setQty(box, toInt(box.querySelector("input").value) + Number(d.step));
    // 다시 그린 뒤에도 같은 버튼에 초점 유지
    const again = document.querySelector(`.view:not([hidden]) .qty[data-qty-id="${box.dataset.qtyId}"] [data-step="${d.step}"]`);
    if (again && !again.disabled) again.focus();
  }
  else if (d.slide) {
    showSlide(Number(d.slide));
    if (slideTimer) playSlide();
  }
  else if (el.id === "pauseBtn") slideTimer ? pauseSlide() : playSlide();
  else if (el.id === "detailAdd") addToCart(route().params.get("id"), detailQty);
  else if (el.id === "detailBuy") location.hash = `#/checkout?buy=${Number(route().params.get("id"))}-${detailQty}`;
  else if (el.id === "useAllPoint") { $("#coPoint").value = maxPoint(checkoutItems()); renderSummary(); }
  else if (el.id === "logoutBtn") logout();
});

function setQty(box, value) {
  if (route().name === "cart") { changeCartQty(Number(box.dataset.qtyId), value); return; }
  const max = Number(box.dataset.max);
  if (value > max) toast(`재고가 ${max}개 남았습니다.`);
  detailQty = clamp(value, 1, Math.max(1, max));
  renderDetail(route().params);
}

document.addEventListener("change", (event) => {
  const box = event.target.closest(".qty");
  if (box) setQty(box, toInt(event.target.value));
  if (event.target.id === "sortSelect") location.hash = listUrl({ sort: event.target.value });
});

$("#coPoint").addEventListener("input", renderSummary);
$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const q = $("#searchInput").value.trim();
  location.hash = "#/products" + (q ? "?q=" + encodeURIComponent(q) : "");
});
$("#signupForm").addEventListener("submit", onSignup);
$("#loginForm").addEventListener("submit", onLogin);
$("#checkoutForm").addEventListener("submit", onCheckout);

window.addEventListener("hashchange", () => { detailQty = 1; render(); });
window.addEventListener("storage", () => { if (route().name === "checkout") updateHeader(); else render(); });   // 다른 탭에서 바뀐 내용 반영

startSlider();
render();
