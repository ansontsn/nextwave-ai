// 故事主線「小安的夏末」：時間軸、事件對話、存檔、案件與地圖之間的切換、尾聲結算
import { $, $$, esc, IC } from "./util.js";
import { createMap, LOCS, dateOf } from "./map.js";
import { startCase, caseItems } from "./engine.js";
import { NPC, cameo } from "./npc.js";
import { mini, docHtml } from "./docs.js";

const SAVE = "lawgame-v2-save";
const START_MONEY = 8000, TOTAL = 46;

/* ===== 時間軸 =====
   kind：talk = 對話事件；phone = 手機通知（到了那天自動跳出）；case = 進入完整案件；finale = 尾聲 */
const TL = [
  { id: "prologue", day: 1, loc: "uni", npc: "senior", kind: "talk", tod: "day", todLabel: "白天・開學第一天", title: "學姊的法律筆記本", teaser: "法律服務社在擺攤，學姊招手要你過去。", goal: "去大學找學姊",
    lines: [
      { who: "nar", t: "開學第一天，法律服務社的攤位前，一個學姊朝你招手。" },
      { who: "npc", t: "學弟，你在外面租房子、晚上還在打工對吧？這本法律筆記本送你。" },
      { who: "npc", t: "記住一件事：遇到麻煩，先留證據，再找人問。把資料整理好再去，免費諮詢 15 分鐘就夠用。" },
      { who: "npc", t: "地圖上墨綠色名牌的地方，都是可以求助的：區公所、勞工局、法院、律師事務所。" }],
    choices: [{ t: "收下筆記本，謝謝學姊", r: [{ who: "npc", t: "有事就來大學找我。祝你這學期順順利利！" }],
      teach: { h: "先留證據，再找人問", t: "對話紀錄、照片、收據都是證據。用文字溝通，會比口頭講更有保障。" } }] },

  { id: "intrude", day: 3, loc: "home", npc: "landlord", kind: "talk", tod: "dusk", todLabel: "傍晚・下課後", title: "誰進了我的房間？", teaser: "下課回家，房間好像有人進來過。", goal: "下課了，回家看看",
    montage: ["開學第一週，課排得很滿。"],
    lines: [
      { who: "nar", t: "下課回到租屋處，你發現書桌上的東西被移動過，垃圾桶也被清空了。" },
      { who: "nar", t: "桌上壓著一張紙條：「幫你換了燈泡。林」" },
      { who: "me", t: "房東沒說一聲就進來了？" },
      { who: "nar", t: "你走進浴室，發現牆角又在滲水，壁癌比上個月更大片了。" }],
    q: "你要怎麼做？",
    choices: [
      { t: "拍下房間現況，用 LINE 請房東以後先通知，順便報修浴室漏水", fx: { repaired: 1 },
        r: [{ who: "me", t: "（傳 LINE）房東您好，今天回家發現您進了房間，以後進房前請先通知我。另外浴室牆壁一直滲水，附上照片，麻煩找人來修。" },
            { who: "npc", t: "好啦，下次會先講。漏水我再找人看看。" }],
        teach: { h: "房東不能隨便進房", t: "租約期間，房間由房客使用。房東未經同意進入，可能構成侵入住居（刑法第 306 條）。用文字把事實和要求寫清楚，紀錄就會留下來。" },
        item: { c: "deposit", k: "lineS", cap: "這段 LINE 對話會一直留在你的手機裡" } },
      { t: "直接打電話罵房東", fx: { angry: 1 },
        r: [{ who: "me", t: "（電話）你憑什麼隨便進我房間！" },
            { who: "npc", t: "房子是我的，我進去看看不行嗎？你講話客氣一點！" },
            { who: "nar", t: "電話被掛斷了。氣消了以後你才想到：剛剛什麼都沒留下，浴室漏水也忘了講。" }],
        teach: { h: "吵架不會留下紀錄", t: "口頭爭執很難當證據，還會讓之後的協商更困難。比較好的做法是冷靜下來，用文字寫清楚事實和要求。" } },
      { t: "算了，不想跟房東吵", fx: {},
        r: [{ who: "nar", t: "你把紙條丟進垃圾桶，告訴自己沒什麼大不了。浴室的漏水，也就這樣擱著了。" }],
        teach: { h: "沉默也有代價", t: "沒有通知房東修繕，之後壁癌變嚴重，房東可能說是你弄壞的。發現問題就用文字通知，是保護自己最簡單的方法。" } }] },

  { id: "overtime", day: 5, loc: "tea", npc: "boss", kind: "talk", tod: "night", todLabel: "夜晚・22:00 打烊", title: "打烊後的盤點", teaser: "店長說今天打烊後要盤點。", goal: "晚上去茶語時光上班",
    lines: [
      { who: "nar", t: "晚上十點，茶語時光打烊了。你正準備打卡下班。" },
      { who: "npc", t: "大家先別走，今天要盤點，大概弄到十一點半。" },
      { who: "npc", t: "不算錢喔，大家都這樣，幫忙一下。" },
      { who: "nar", t: "同事阿哲看了你一眼，聳聳肩。" }],
    q: "你要怎麼做？",
    choices: [
      { t: "留下來，但先記下時間，並在群組問「盤點算加班嗎？」", fx: { ot: 1 },
        r: [{ who: "me", t: "（在排班群組）盤點算加班嗎？" },
            { who: "npc", t: "不算啦，大家都這樣，幫忙一下。" },
            { who: "nar", t: "你在 23:32 打卡，順手把群組訊息截圖。阿哲小聲說：「我也有記，下次一起問。」" }],
        teach: { h: "盤點也是工作時間", t: "雇主要求留下來做的事，都算工作時間；超過正常工時就要給加班費（勞基法第 24、32 條）。記下時間、留下訊息，之後才有辦法主張。" },
        item: { c: "wage", k: "ot", cap: "已存進證據：8/21 無薪盤點的群組紀錄" } },
      { t: "說明自己有事，準時下班", fx: {},
        r: [{ who: "me", t: "店長，我今天有事，先走了。" }, { who: "npc", t: "……好啦，隨便你。" },
            { who: "nar", t: "店長臉色不太好看，但你準時打卡下班了。" }],
        teach: { h: "可以拒絕不給錢的加班", t: "延長工時要雇主和勞工都同意，而且一定要給加班費。拒絕時最好也留下文字紀錄，避免之後被說是曠職。" } },
      { t: "默默留下來做完", fx: {},
        r: [{ who: "nar", t: "你一路盤點到快十二點，回家時腿都痠了。這一個半小時，沒有留下任何紀錄。" }],
        teach: { h: "沒有紀錄，就很難要回來", t: "盤點也是工作時間，應該給加班費。可是沒有打卡、沒有訊息，之後想主張就很困難。" } }] },

  { id: "quit", day: 20, loc: "tea", npc: "boss", kind: "talk", tod: "day", todLabel: "白天・下午", title: "我要離職", teaser: "你決定 9/27 是最後一班，要先跟店長說。", goal: "去茶語時光告訴店長要離職",
    montage: ["兩個星期過去了。", "你抽到學校宿舍的床位，決定月底搬出去，打工也做到 9/27。"],
    lines: [
      { who: "nar", t: "下午的茶語時光沒什麼客人，店長在櫃台後面算帳。" },
      { who: "me", t: "（做到 9/27 的話，今天就要先講。）" }],
    q: "你要怎麼告訴店長？",
    choices: [
      { t: "當面講完，再用 LINE 傳一次「我做到 9/27」", fx: { notice: 1 },
        r: [{ who: "me", t: "店長，我做到 9/27 最後一班喔，等一下也傳 LINE 跟您說一聲。" }, { who: "npc", t: "好啦知道了。" }],
        teach: { h: "離職要預告，也要留紀錄", t: "不定期契約的勞工離職要提前預告：做滿三個月、未滿一年，要提前 10 天（勞基法第 15、16 條）。用文字講，之後就不怕被說「臨時說要走」。" },
        item: { c: "wage", k: "notice", cap: "已存進證據：9/5 離職預告訊息" } },
      { t: "當面講一聲就好", fx: {},
        r: [{ who: "me", t: "店長，我做到 9/27 最後一班喔。" }, { who: "npc", t: "嗯。" },
            { who: "nar", t: "店長頭也沒抬。這段對話，沒有留下任何紀錄。" }],
        teach: { h: "口頭講，之後很難證明", t: "離職要提前預告（勞基法第 15、16 條）。口頭說過，萬一店長之後否認，你就很難證明自己有提早講。" } }] },

  { id: "payday", day: 27, loc: null, npc: "phone", kind: "phone", tod: "day", todLabel: "白天", title: "薪水沒入帳", goal: "查看手機通知",
    montage: ["9/10 是發薪日……"],
    lines: [
      { who: "nar", t: "9/10 發薪日，8 月的薪水沒有入帳。你傳 LINE 問店長，隔了兩天才收到回覆。" }],
    docs: [{ c: "wage", k: "paylog" }, { c: "wage", k: "deduct" }],
    q: "你盯著螢幕看了很久。18,400 元，是你一整個月的生活費。",
    choices: [
      { t: "先把這則訊息截圖存起來", fx: { saved: 1 },
        r: [{ who: "nar", t: "你把對話截圖，備份到雲端。手還在發抖，但至少證據留住了。" }],
        teach: { h: "雇主不能直接扣薪抵賠償", t: "工資應該全額直接給付（勞基法第 22 條），雇主不得預扣工資當作違約金或賠償（第 26 條）。就算店長認為你害店裡缺人，也要另外主張，不能直接扣薪。" },
        item: { c: "wage", k: "deduct", cap: "已存進證據：店長「薪水當賠償」訊息" } },
      { t: "氣到不想看，直接關掉手機", fx: {},
        r: [{ who: "nar", t: "你把手機丟到床上。對話還在，只是你不想再看到它。" }],
        teach: { h: "雇主不能直接扣薪抵賠償", t: "工資應該全額直接給付（勞基法第 22 條），雇主不得預扣工資當作違約金或賠償（第 26 條）。這則訊息是重要證據，記得存下來。" } }] },

  { id: "wage", day: 42, loc: "tea", npc: "boss", kind: "case", c: "wage", tod: "night", todLabel: "夜晚・最後一班", title: "最後一班", teaser: "今天是你在茶語時光的最後一班。22:00 打烊後，店長會收回員工證。", goal: "最後一班：下班前把證據蒐集好",
    montage: ["日子一天一天過去。", "今天，是你在茶語時光的最後一班。"] },

  { id: "deposit", day: 45, loc: "home", npc: "landlord", kind: "case", c: "deposit", tod: "dusk", todLabel: "傍晚・17:10", title: "退租日", teaser: "房東傳 LINE：「壁癌要重新油漆，押金全扣。」18:00 他會來收鑰匙。", goal: "退租日：18:00 前把證據蒐集好",
    montage: ["退租日到了。"] },

  { id: "finale", day: 46, loc: null, kind: "finale", tod: "day", todLabel: "十月的第一天", title: "小安的夏末", goal: "九月結束了",
    montage: ["九月結束了。"] }
];

/* ===== 存檔 ===== */
const fresh = () => ({ step: 0, day: 1, money: START_MONEY, flags: {}, results: {} });
let ST = fresh();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    if (!Number.isInteger(s?.step) || !TL[s.step]) return null;
    const restored = fresh();
    restored.step = s.step;
    for (const k of ["repaired", "angry", "ot", "notice", "saved"]) {
      if (s.flags?.[k] === 1 || s.flags?.[k] === true) restored.flags[k] = 1;
    }
    // 舊版可能已入帳，卻仍停在該案；依已完成的案件重建餘額與下一個事件。
    for (const [i, ev] of TL.entries()) {
      if (i > restored.step || ev.kind !== "case") continue;
      const r = s.results?.[ev.c];
      if (!r || !Number.isSafeInteger(r.net) || typeof r.name !== "string" || typeof r.k !== "string" || typeof r.route !== "string") {
        restored.step = i;
        break;
      }
      restored.results[ev.c] = r;
      restored.money += r.net;
      if (restored.step === i) restored.step++;
    }
    restored.day = TL[restored.step].day;
    return restored;
  } catch { return null; }
}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(ST)); } catch (e) { } };
const clearSave = () => { try { localStorage.removeItem(SAVE); } catch (e) { } };

/* ===== 地圖 ===== */
const map = createMap({ onEvent: loc => { const ev = TL[ST.step]; if (ev && ev.loc === loc) runStep(ev); } });
const mapUI = $("#map-ui");

function enterStep() {
  const ev = TL[ST.step];
  mapUI.inert = !ev.loc;
  map.setState({ day: ST.day, total: TOTAL, money: ST.money, goal: ev.goal, tod: ev.tod, todLabel: ev.todLabel, events: ev.loc ? { [ev.loc]: { npc: ev.npc, t: ev.title, p: ev.teaser } } : {} });
  if (!ev.loc) setTimeout(() => runStep(ev), 500);
}
async function advance(delay = 0) {
  mapUI.inert = true;
  const ev = TL[++ST.step];
  ST.day = ev.day;
  save();
  if (delay) await new Promise(resolve => setTimeout(resolve, delay));
  await map.dayCut(ev.day, ev.montage || []);
  enterStep();
}
function runStep(ev) {
  mapUI.inert = true;
  if (ev.kind === "talk" || ev.kind === "phone") return talk(ev);
  if (ev.kind === "case") return runCase(ev);
  if (ev.kind === "finale") return finale();
}

/* ===== 對話事件 ===== */
const sceneEl = $("#scene");
function vignette(loc, w, h) {
  const l = LOCS.find(x => x.k === loc), s = .9, W = 1672, H = 941;
  if (!l) return "";
  return `background-image:url(assets/map/city.webp);background-size:${W * s}px ${H * s}px;background-position:${w / 2 - l.x / 100 * W * s}px ${h / 2 - (l.y / 100 * H + 60) * s}px`;
}
function lineHtml(ev, L) {
  if (L.who === "nar") return `<p class="nar">${esc(L.t)}</p>`;
  const id = L.who === "me" ? "me" : ev.npc;
  return `<div class="say ${L.who === "me" ? "me" : ""}">${cameo(id)}<div><b>${esc(NPC[id].n)}</b><p>${esc(L.t)}</p></div></div>`;
}
const docCard = (it, cap) => `<button class="gain" data-zoom="${it.c}:${it.k}">${mini(caseItems(it.c)[it.k], 120)}<span><small>EVIDENCE · 證據</small><b>${esc(caseItems(it.c)[it.k].t)}</b>${cap ? `<em>${esc(cap)}</em>` : ""}</span></button>`;

function talk(ev) {
  const d = dateOf(ST.day), place = ev.loc ? LOCS.find(x => x.k === ev.loc).n : "手機";
  sceneEl.innerHTML = `<div class="sc-card paper" role="dialog" aria-modal="true" aria-label="${esc(ev.title)}">
    <div class="sc-vig ${ev.loc ? "" : "phone"}" style="${ev.loc ? vignette(ev.loc, 640, 200) : ""}"><span>DAY ${String(ST.day).padStart(2, "0")} · ${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）· ${esc(place)}</span></div>
    <div class="sc-body"><h2>${esc(ev.title)}</h2><div class="sc-log" id="sclog"></div><div class="sc-act" id="scact"></div></div></div>`;
  sceneEl.classList.add("show");
  sceneEl.inert = false;
  const log = $("#sclog"), act = $("#scact");
  let i = 0;
  const add = html => { log.insertAdjacentHTML("beforeend", html); const last = log.lastElementChild; last.classList.add("in"); last.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const next = () => {
    if (i < ev.lines.length) { add(lineHtml(ev, ev.lines[i++])); if (i === 1 && ev.docs) add(`<div class="docs">${ev.docs.map(x => docCard(x)).join("")}</div>`); act.innerHTML = `<button class="cta" id="cont"><span>繼續</span>${IC("caret-right")}</button>`; $("#cont").onclick = next; $("#cont").focus({ preventScroll: true }); return; }
    if (ev.q) add(`<p class="q">${esc(ev.q)}</p>`);
    act.innerHTML = `<div class="choices">${ev.choices.map((c, j) => `<button class="choice" data-j="${j}"><span class="ct"><b>${esc(c.t)}</b></span>${IC("arrow-right")}</button>`).join("")}</div>`;
    $$("#scact .choice").forEach(b => b.onclick = () => choose(ev.choices[+b.dataset.j]));
  };
  const choose = c => {
    act.innerHTML = "";
    if (ev.choices.length > 1) add(`<div class="picked">${IC("check")}${esc(c.t)}</div>`);
    let k = 0;
    const step = () => {
      if (k < c.r.length) { add(lineHtml(ev, c.r[k++])); setTimeout(step, 700); return; }
      if (c.teach) add(`<div class="teach"><small>LAW NOTE · 法律小教室</small><b>${esc(c.teach.h)}</b><p>${esc(c.teach.t)}</p></div>`);
      if (c.item) add(`<div class="docs">${docCard(c.item, c.item.cap)}</div>`);
      act.innerHTML = `<button class="cta" id="done"><span>完成</span>${IC("check")}</button>`;
      $("#done").onclick = () => { Object.assign(ST.flags, c.fx || {}); sceneEl.inert = true; sceneEl.classList.remove("show"); advance(); };
      $("#done").focus({ preventScroll: true });
    };
    step();
  };
  log.onclick = e => { const z = e.target.closest("[data-zoom]"); if (z) zoomDoc(z.dataset.zoom); };
  next();
}
function zoomDoc(ref) {
  const [c, k] = ref.split(":"), it = caseItems(c)[k];
  const dlg = document.createElement("dialog"); dlg.className = "sheet";
  dlg.innerHTML = `<div><div class="grab"></div><p class="eyebrow">Evidence · 證據</p><h2>${esc(it.t)}</h2><div class="docview">${docHtml(it)}</div><button class="btn ghost" style="width:100%;margin-top:8px">關閉</button></div>`;
  document.body.appendChild(dlg); dlg.showModal();
  dlg.onclose = () => dlg.remove(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  dlg.querySelector("button").onclick = () => dlg.close();
}

/* ===== 完整案件：在地圖上方打開案件視窗 ===== */
const caseEl = $("#casewin");
const showCase = () => { mapUI.inert = true; caseEl.classList.add("show"); caseEl.inert = false; };
const hideCase = () => { caseEl.classList.remove("show"); caseEl.inert = true; };
function runCase(ev) {
  const f = ST.flags, inv = [];
  if (ev.c === "wage") { if (f.ot) inv.push("ot"); if (f.notice) inv.push("notice"); if (f.saved) inv.push("deduct"); }
  if (ev.c === "deposit" && f.repaired) inv.push("lineS");
  const scroller = caseEl.querySelector(".case-scroll");
  showCase(); scroller.scrollTop = 0;
  startCase(ev.c, {
    flags: f, inv, skipWait: Object.values(ST.results).some(r => r.route !== "abuse"), scroller,
    pickChannel: (S, choose) => {
      hideCase();
      mapUI.inert = false;
      map.pick({ eyebrow: "Counsel · 找人諮詢", title: "要去哪裡問？", sub: "走到亮起來的地方。免費資源時間有限，準備好再去。",
        options: S.chans.filter(c => c.loc).map(c => ({ loc: c.loc, k: c.k, t: c.t, d: `${c.tag}・${c.d}` })),
        extra: [{ k: "abuse", t: "每個免費管道都跑一遍" }] })
        .then(k => { showCase(); choose(k); });
    },
    pickRoute: (S, choose) => {
      hideCase();
      mapUI.inert = false;
      map.pick({ eyebrow: "Decision · 最終抉擇", title: "你要怎麼做？", sub: "走去對的地方，就是你的決定。",
        options: S.routes.filter(r => r.loc).map(r => ({ loc: r.loc, k: r.k, t: r.t, d: r.d })),
        no: "這件事不在這裡處理。" })
        .then(k => { showCase(); choose(k); });
    },
    onEnd: r => {
      hideCase();
      ST.results[ev.c] = r; ST.money += r.net; map.money(ST.money);
      advance(900);
    }
  });
}

/* ===== 尾聲 ===== */
const CASE_NAME = { wage: "欠薪案", deposit: "押金案" };
function titleOf() {
  const R = Object.values(ST.results), ks = R.map(r => r.k), good = ["full", "med", "report"];
  if (ks.some(k => k === "counter" || k === "theft")) return ["衝動的小安", "生氣很正常，可是情緒發洩會讓你失去籌碼。下次先把證據存好，再把怒氣交給程序。"];
  if (ks.length && ks.every(k => k === "quit")) return ["沉默的房客", "很多人都在這一步選擇放棄。其實調解是免費的，帶著證據去，常常比你想的更有機會。"];
  if (ks.includes("abuse")) return ["跑遍免費諮詢的人", "免費資源很珍貴。帶著整理好的資料去一次，比沒準備跑五次更有用。"];
  if (ks.length && ks.every(k => good.includes(k))) return ["證據達人", "你在出事之前就開始留紀錄，這是最難、也最有用的一步。學姊為你驕傲。"];
  return ["還在學習的大二生", "有些地方差一點。回頭看看前幾天的選擇，早一點留下文字紀錄，結果會很不一樣。"];
}
function finale() {
  const [title, word] = titleOf(), F = ST.flags;
  const rows = Object.entries(ST.results).map(([c, r]) => `<span>${CASE_NAME[c]}｜${esc(r.name)}</span><span class="${r.net < 0 ? "neg" : ""}">${r.net < 0 ? "−" : "+"}${Math.abs(r.net).toLocaleString()}</span>`).join("");
  const habits = [["Day 3", "用 LINE 要求房東事先通知，並報修漏水", F.repaired], ["Day 5", "記下無薪盤點的時間與訊息", F.ot], ["Day 20", "用文字預告離職", F.notice], ["Day 27", "把扣薪訊息截圖存證", F.saved]];
  sceneEl.innerHTML = `<div class="sc-card paper finale" role="dialog" aria-modal="true" aria-label="尾聲">
    <div class="sc-body">
      <span class="eyebrow-s">Epilogue · 尾聲</span><h2>小安的夏末</h2>
      <div class="badge"><small>你的稱號</small><b>${esc(title)}</b></div>
      <div class="say">${cameo("senior")}<div><b>學姊</b><p>${esc(word)}</p></div></div>
      <h3>存款結算</h3>
      <div class="ledger-t"><span>開學時的存款</span><span>${START_MONEY.toLocaleString()}</span>${rows}<span class="tot">九月底的存款</span><span class="tot">NT$ ${ST.money.toLocaleString()}</span></div>
      <h3>你的好習慣</h3>
      <ul class="habits">${habits.map(([d, t, ok]) => `<li class="${ok ? "ok" : ""}"><i>${ok ? "✓" : "—"}</i><small>${d}</small>${esc(t)}</li>`).join("")}</ul>
      <p class="mute">交通事故、網購糾紛兩條事件線即將推出。</p>
      <div class="row2"><button class="cta" id="again"><span>重新開始</span>${IC("arrow-counter-clockwise")}</button></div>
    </div></div>`;
  sceneEl.classList.add("show");
  sceneEl.inert = false;
  $("#again").onclick = () => { clearSave(); location.reload(); };
}

/* ===== 標題畫面 ===== */
function title() {
  const s = load();
  $("#title").innerHTML = `<div class="tt-card paper">
    <span class="eyebrow-s">NextWave AI 法創黑客松</span>
    <h1>法律闖關</h1><p class="tt-sub">小安的夏末</p>
    <p class="tt-lead">大二生小安在學校附近租房子、晚上在飲料店打工。<br>接下來的 45 天，生活裡的小事會不會變成大麻煩，取決於你現在的每個選擇。</p>
    <div class="tt-btns">
      ${s && s.step > 0 ? `<button class="cta" id="tt-cont"><span>繼續・DAY ${String(s.day).padStart(2, "0")}</span>${IC("arrow-right")}</button><button class="ghost-btn" id="tt-new">重新開始</button>`
        : `<button class="cta" id="tt-new"><span>開始遊戲</span>${IC("arrow-right")}</button>`}
    </div>
    <p class="tt-foot">約 15 分鐘・建議使用電腦・示範用的虛構案例，不構成法律意見</p></div>`;
  const begin = () => { const el = $("#title"); el.inert = true; el.classList.add("gone"); setTimeout(() => el.remove(), 700); enterStep(); };
  $("#tt-new").onclick = () => { clearSave(); ST = fresh(); save(); begin(); };
  const c = $("#tt-cont"); if (c) c.onclick = () => { ST = { ...fresh(), ...s }; begin(); };
}

hideCase();
title();
