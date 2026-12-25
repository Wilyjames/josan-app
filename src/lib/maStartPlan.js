// ============================================================
//  r363.2 · K3-MA-START-PLAN (30.10.2026, Punkt 21, Koordinator #20 6523654296) —
//  DER MITARBEITER ÖFFNET SEINE APP AUF DEM PLAN.
//
//  Vorgabe des Inhabers : « Wenn der Mitarbeiter seine App öffnet, ist das
//  erste Fenster der Plan, mit der aktuellen KW, und die Baustelle des Tages
//  steht im Vordergrund. »
//
//  Vorher : der Reiter des MA war « heute » (App.jsx l.19543), oder der
//  Reiter aus der Adresse /ma/<reiter> (App.jsx l.19556, beim Neuladen der
//  zuletzt gewählte). Die PWA startet auf « / » (manifest start_url).
//
//  Was dieses Modul tut, OHNE App.jsx :
//    ① Startreiter : sobald das Profil « mitarbeiter » gelesen ist
//       (AuthGate → maStartVorladen), und nur solange KEINE MA-Oberfläche
//       steht (Kaltstart, nach dem Login ; nie beim Token-Refresh mitten in
//       der Arbeit), wird die Adresse « / », « /ma » oder « /ma/<reiter> »
//       zu « /ma/plan » (replaceState, kein neuer Verlaufseintrag). App.jsx
//       liest sie im ersten Rendu (l.19556) und öffnet « plan » ; die Schale
//       (ma/MaSchlank.jsx) zeigt denselben Reiter an. Ein Deep-Link (andere
//       Route, ?Suche, #Anker) bleibt unberührt.
//    ② KW : App.jsx stellt die Woche schon auf heute (weekIndexForDate).
//    ③ Die Baustelle des Tages : beim ersten Erscheinen des Plans wird die
//       heutige Schicht (sonst die nächste dieser KW) oben in den Blick
//       gerollt und aufgeblitzt (dieselbe Klasse « mcard-flash » wie der
//       Deep-Link der Glocke, App.jsx l.20506). Einmal je Start ; jede Geste
//       des Mitarbeiters davor (Tippen, Wischen, Taste) oder ein anderer
//       Reiter beendet die Wache : nie gegen seinen Finger rollen.
//  « Heute » nach Europe/Berlin (Intl), nicht nach der Uhr des Geräts.
//  Kein Recht, keine Lesung, kein Speicher-Schlüssel. Nur Adresse und Blick.
//  Bank : src/__tests__/k3-ma-start-plan.test.js ; scripts/r363/ma-start-plan-bank.mjs
// ============================================================

// r363.8 · MA-START-HEUTE (Auftrag Inhaber 02.11.) : « le compte des
// Mitarbeiter s'ouvre sur l'accueil » — der Start-Reiter ist wieder « heute »
// (die Sakra-Mappe, der Empfang des Mitarbeiters). Der Plan bleibt einen Tipp
// daneben, und ③ (die Baustelle des Tages in den Blick rollen) wirkt
// unverändert, sobald er den Plan öffnet.
export const MA_START_REITER = "plan";   // 03.11.2026 (Inhaber) : « quand le collaborateur ouvre l'application, il doit directement tomber sur son planning » — wieder der Plan (r363.2), Heute bleibt einen Tipp daneben
export const MA_START_ADRESSE = "/ma/" + MA_START_REITER;
const WACHE_MS = 60000;
/** Die Tageskarten : der alte Plan (.mdays) und der von heute (maDesign2/plan/Plan.jsx, .mx-pl-days). MA-TELEFON 25.12 : seit dem neuen Plan fand die Wache nichts mehr. */
const KARTEN = '.mdays .mcard[id],.mx-pl-days [id^="mcard-"]';

/** Die Startadresse für diesen Ort, oder null (Deep-Link / schon dort). */
export function startAdresseFuer(ort) {
  if (!ort) return null;
  if (ort.search || ort.hash) return null;
  const p = String(ort.pathname || "/");
  if (!/^\/?$|^\/ma\/?$|^\/ma\/[a-z]+\/?$/.test(p)) return null;
  return p === MA_START_ADRESSE ? null : MA_START_ADRESSE;
}

/** Wochentag von heute in Europe/Berlin, Montag = 0 … Sonntag = 6. */
export function berlinWochentag(jetzt = new Date()) {
  const kurz = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "short" }).format(jetzt);
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(kurz);
}

/** Aus den Karten-IDs (`mcard-<block>-<tag>`, App.jsx l.20900, tag = Wochentag)
 *  die der heutigen Schicht, sonst die der nächsten dieser Woche, sonst null. */
export function fokusKarte(ids, heute) {
  let best = null; let bestTag = 99;
  for (const id of ids || []) {
    const m = /^mcard-.+-(\d)$/.exec(String(id || ""));
    if (!m) continue;
    const t = Number(m[1]);
    if (t >= heute && t < bestTag) { best = id; bestTag = t; }
  }
  return best;
}

/** Steht schon eine MA-Oberfläche (App oder Schale) ? Dann ist es kein Start. */
function maSteht(doc) {
  return !!(doc && doc.querySelector && doc.querySelector('[data-anker="ma-tabbar"]'));
}

let wache = null;

/** Rollt einmal die Baustelle des Tages nach oben, sobald der Plan steht. */
export function planFokusScharf({ win = typeof window !== "undefined" ? window : null, jetzt = () => new Date() } = {}) {
  const doc = win && win.document;
  if (!doc || typeof win.MutationObserver !== "function" || wache) return false;
  const GESTEN = ["pointerdown", "touchstart", "wheel", "keydown"];
  let beob = null; let uhr = null;
  const aus = () => {
    if (beob) beob.disconnect();
    if (uhr) clearTimeout(uhr);
    for (const g of GESTEN) win.removeEventListener(g, aus, true);
    wache = null;
  };
  const pruefen = () => {
    if ((win.location && win.location.pathname) !== MA_START_ADRESSE) { if (maSteht(doc)) aus(); return; }
    const karten = doc.querySelectorAll(KARTEN);
    if (!karten.length) return;
    const id = fokusKarte([...karten].map((k) => k.id), berlinWochentag(jetzt()));
    aus();
    const el = id && doc.getElementById(id);
    if (!el) return;
    const tag = (el.closest && el.closest(".mday,.mx-pd")) || el;
    const kopf = doc.querySelector(".maapp .mx-top"); if (kopf && tag.style) tag.style.scrollMarginTop = `${Math.round(kopf.getBoundingClientRect().height) + 12}px`;   // la tête reste en haut : le jour se pose dessous
    try { tag.scrollIntoView({ block: "start", behavior: "instant" }); } catch { /* altes WebView : ohne Rollen */ }
    el.classList.add("mcard-flash");
    setTimeout(() => el.classList.remove("mcard-flash"), 1800);
  };
  beob = new win.MutationObserver(pruefen);
  beob.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
  for (const g of GESTEN) win.addEventListener(g, aus, { capture: true, passive: true });
  uhr = setTimeout(aus, WACHE_MS);
  wache = { aus };
  pruefen();
  return true;
}

/** Vom gelesenen Profil (lib/maStartVorladen.js) : true = Start auf dem Plan gestellt. */
export function maStartPlan(role, { win = typeof window !== "undefined" ? window : null } = {}) {
  if (role !== "mitarbeiter" || !win || !win.history || maSteht(win.document)) return false;
  const ziel = startAdresseFuer(win.location);
  if (ziel) { try { win.history.replaceState(win.history.state, "", ziel); } catch { return false; } }
  else if ((win.location && win.location.pathname) !== MA_START_ADRESSE) return false;   // Deep-Link : unberührt
  planFokusScharf({ win });
  return true;
}

/** Für die Bänke. */
export function _maStartPlanVergessen() { if (wache) wache.aus(); wache = null; }

// ============================================================
//  H6 · W2-k 01-B1 c (Audit 30.10.2026) — CE QUI NE SERT QU'À « HEUTE » ATTEND QUE LE SALARIÉ SOIT LÀ.
//  Depuis le point 21, le démarrage du salarié EST le plan ; il n'a pas besoin
//  d'écran paresseux (MaPlan se rend sans faul()). Les quatre chunks et les têtes
//  de catalogue de la vue « Heute » (lib/maStartVorladen.js) partaient pourtant au
//  milieu du démarrage et lui prenaient la ligne, les connexions et le CPU.
//  `wennMaSteht(fn)` appelle `fn` une fois, dès que les onglets du salarié sont
//  debout et qu'aucun écran de démarrage ne reste (au plus tard après 30 s) :
//  après quoi le tap sur « Heute » est aussi rapide qu'avant.
//  Règle PURE : aucun interrupteur ici, aucun réseau, aucun React. C'est son
//  APPELANT (lib/maStartVorladen.js) qui décide, derrière `perf:ma_heute_wartet`.
//  Banc : src/__tests__/perf-h6-1114/h6-ma-heute-wartet.test.js
// ============================================================
export const MA_HEUTE_SCHALTER = "perf:ma_heute_wartet";
export function wennMaSteht(fn, { win = typeof window !== "undefined" ? window : null, spaetestens = 30000 } = {}) {
  const doc = win && win.document;
  if (!doc || typeof win.MutationObserver !== "function") { fn(); return false; }
  const steht = () => maSteht(doc) && !(doc.querySelector && doc.querySelector(".boot"));
  if (steht()) { fn(); return false; }
  let fertig = false; let uhr = null;
  const beob = new win.MutationObserver(() => { if (steht()) los(); });
  const los = () => { if (fertig) return; fertig = true; beob.disconnect(); clearTimeout(uhr); setTimeout(fn, 0); };
  beob.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
  uhr = setTimeout(los, spaetestens);
  return true;
}
