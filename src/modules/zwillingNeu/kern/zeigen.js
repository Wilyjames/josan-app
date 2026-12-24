// ZWILLING NEU — APRÈS « ÖFFNEN », LA CHOSE SOUS LES YEUX (réception C4-ABNAHME-3, 23.12.2026).
// L'app garde la hauteur de la page quittée : « Neues TÜV-Datum eintragen » ouvrait la liste 3169 px trop bas. Ici : l'écran ouvert commence en haut,
// puis la ligne qui porte le mot de la carte (Kennzeichen, Baustelle, Person) vient au milieu. Rien de trouvé : la page reste en haut.
// La personne touche, roule ou tape : on arrête, la page ne bouge plus toute seule. Rien n'est lu ailleurs, rien n'est écrit.
export const ZEIGEN_FRIST = 10000, RUHE = 1500, AUF_NACH = 1500, ERST_GENAU = 600, KOPF = 96;   // un <details> ne s'ouvre que si rien de visible ne porte le mot, la page déjà là
const ZEILE = "[data-such-key], tr, li, article, [role='row'], [role='listitem']", STILL = "nav, header, option, script, style, template, [data-anker='josan-band'], [aria-hidden='true'], [data-josan-knopf]", GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
const glatt = (x) => String(x ?? "").replace(/\s+/g, " ").trim().toLowerCase();

const WAGEN = /(?:^|[^\p{L}])((?:[A-ZÄÖÜ]{1,3}-[A-ZÄÖÜ]{1,2} ?\d{1,4}|Bus \d+)(?!\d))/gu;   /* kein Lookbehind : iOS vor 16.4 */   // un cas de véhicule porte son nom dans son titre
/** Les mots qui désignent la chose, du plus précis au plus large ; une tâche se retrouve par son titre. Une carte protégée n'a ni lieu ni personne : aucun mot ; un Schichttausch se retrouve par sa clé (`such`, liste.js). */
export function sucheVon(e) {
  const wo = String((e && e.wo) || "").replace(/^zuerst: /, "").replace(/, bis [^,]*$/, "").replace(/ und \d+ weitere(?:[rs]? .*)?$/, ""), wagen = Array.from(String((e && e.was) || "").matchAll(WAGEN), (m) => m[1]), titel = e && e.art === "aufgabe" ? [String(e.was || "")] : [], alle = [...titel, wo, ...wagen, ...wo.split(/,\s+|\s+·\s+/), (e && e.person) || ""].map((x) => x.trim()).filter((x) => glatt(x).length >= 3);
  return mitPerson(e, wo, [...new Set(alle)].slice(0, 5));
}
/** Une carte qui nomme une personne ET un lieu : d'abord la ligne qui porte les deux. Sur un écran de personnes, le lieu seul montrerait quelqu'un d'autre de la même Baustelle : là, la personne ou rien. */
const LEUTE = new Set(["dokumente", "medizinisch", "schulungen", "bestaetigungen", "urlaubverw", "abwesenheiten", "fzfuehrerschein", "stamm"]);
function mitPerson(e, wo, mote) {
  const wer = String((e && e.person) || "").trim(); if (!mote.includes(wer) || !wo || glatt(wo) === glatt(wer)) return mote;
  return [[wer, wo], ...(LEUTE.has(e.ziel && e.ziel.view) ? [wer] : mote)];
}

/** Un mot entier : « Bus 1 » ne se pose pas sur « Bus 12 ». */
const traegt = (text, mot) => { for (let i = text.indexOf(mot); i >= 0; i = text.indexOf(mot, i + 1)) if (!/[\p{L}\p{N}]/u.test(text[i - 1] || " ") && !/[\p{L}\p{N}]/u.test(text[i + mot.length] || " ")) return true; return false; };

/** Vraiment dans la page : ni caché, ni collé à l'écran (barre du bas, feuille fermée) — là, faire défiler ne montre rien. La cellule du nom, collée au bord de son tableau, compte : sa ligne défile. */
function zuSehen(el) {
  if (!el.getClientRects().length || (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))) return false;
  const stil = el.ownerDocument.defaultView.getComputedStyle; for (let x = el; x; x = x.parentElement) { const c = stil(x); if (c.position === "fixed" || (c.position === "sticky" && !(c.top === "auto" && c.bottom === "auto"))) return false; }   // collée sur le côté seulement (la colonne des noms d'un tableau) : elle défile avec la page
  return true;
}

/** Rangé dans des <details> fermés dont le titre, lui, se voit : on peut les ouvrir. → ces details, ou [] */
function zugeklappt(el) {
  const l = []; for (let d = el.closest("details:not([open])"); d; d = d.parentElement && d.parentElement.closest("details:not([open])")) l.push(d);
  return l.length && zuSehen(l[l.length - 1]) ? l : [];
}

/** La ligne qui porte le premier mot trouvé ; visible d'abord, une ligne de liste avant un titre ; sinon, avec `auf`, celle qu'un <details> fermé cache : il s'ouvre. */
export function zeileMit(wurzel, mote, auf = false) {
  if (!wurzel) return null;
  const doc = wurzel.ownerDocument || wurzel;
  for (const [mot, ...auch] of mote.map((m) => [].concat(m).map(glatt))) {   // un couple [personne, lieu] : la même ligne porte les deux
    const lauf = doc.createTreeWalker(wurzel, 4); let sonst = null, zu = null;
    for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
      const el = n.parentElement; if (!el || !traegt(glatt(n.data), mot) || el.closest(STILL)) continue;
      if (auch.length) { const z = el.closest(ZEILE); if (!z || !auch.every((m) => traegt(glatt(z.innerText), m))) continue; }
      if (!zuSehen(el)) { if (!zu && zugeklappt(el).length) zu = el; continue; }
      const zeile = el.closest(ZEILE); if (zeile) return zeile; if (!sonst) sonst = el;
    }
    if (sonst) return sonst;
    if (zu && auf) { for (const d of zugeklappt(zu)) d.open = true; return zu.closest(ZEILE) || zu; }
  }
  return null;
}

const VORRANG = 3000;   // l'objet lui-même peut arriver après les autres lignes : jusque-là, un mot (le nom d'une personne qui a trois demandes) ne prend pas sa place
/** L'objet que la carte nomme par sa clé : `data-such-key` (celle de la recherche), sinon `data-anker` ou le numéro d'un Antrag. Une ligne rangée dans un <details> fermé s'ouvre. */
export function stelleVon(doc, such) {
  const q = (x) => `"${String(x).replace(/["\\]/g, "\\$&")}"`;   // Urlaub und Krankmeldung (App.jsx) tragen ihre Nummer in data-id
  for (const k of such) for (const el of doc.querySelectorAll([`[data-such-key=${q(k)}]`, `[data-anker=${q(k)}]`, ...(/^antrag:/.test(k) ? [`.antrag-row[data-id=${q(k.slice(7))}]`] : [])].join(","))) {
    const da = zuSehen(el) || (!!el.matches && el.matches("input, textarea") && el.getClientRects().length > 0), zu = da ? [] : zugeklappt(el); if (!zu.length && !da) continue;   // ein Feld im geöffneten Kasten : am Telefon liegt er über der Seite
    for (const d of zu) d.open = true; return el.closest("[data-such-key], .antrag-row") || el;
  }
  return null;
}

/** La hauteur du cadre qui défile autour de la ligne ; la page elle-même : sans limite. */
function rahmenHoehe(el) {
  const stil = el.ownerDocument.defaultView.getComputedStyle, body = el.ownerDocument.body;
  for (let x = el.parentElement; x && x !== body && x !== body.parentElement; x = x.parentElement) if (/auto|scroll/.test(stil(x).overflowY) && x.scrollHeight > x.clientHeight) return x.clientHeight;
  return Infinity;
}

const KARTEN = ".zn-zeile, .zn-karte, .lgn-ursachen";   // Mein Zwilling, la Lage
let laufend = null;
/** @param von  l'adresse d'avant l'ouverture : un lien avec une semaine change l'adresse tout de suite, avant l'appel ; sans `von`, on croirait n'être jamais parti
 *  @param mote  les mots de la carte (peut être vide) ; @param such  les clés de l'objet lui-même, avant tout mot ; @param ort  l'ancre de l'endroit : la ligne se cherche dedans, sinon c'est l'endroit lui-même ; pas dans la page : les mots seuls ;
 *  @param falten  ouvre ce qui est replié autour de cette ancre ; @param sonst  l'endroit que la règle connaît (ENTSCHEIDUNG_ANKER), seulement si rien d'autre n'est trouvé ; @param anker  l'app se pose elle-même sur un endroit : on ne remonte pas ; @param stelle  le nom d'un data-anker : sa carte, avec son titre, reste sous les yeux, sous l'en-tête, tant que la page grandit ; à appeler juste après l'ouverture. → la fonction qui arrête */
export function zeigen(mote, { fenster = globalThis.window, anker = false, stelle = null, such = [], sonst = [], ort = null, falten = null, von = null, frist = ZEIGEN_FRIST, ruhe = RUHE } = {}) {
  if (laufend) laufend(); if (!fenster || !fenster.document || !fenster.document.body) return () => {};
  const doc = fenster.document, start = von || fenster.location.pathname, t0 = Date.now(); let oben = !!anker, seit = 0, el = null, rang = Infinity, uhr = null, gefaltet = false, geholt = false;   // rang : le mot qui a trouvé la ligne, 0 = le plus précis
  const halt = () => { fenster.clearInterval(uhr); for (const g of GESTEN) fenster.removeEventListener(g, halt, true); if (laufend === halt) laufend = null; };
  const schritt = () => {
    const t = Date.now(); if (t - t0 > frist || (seit && t - seit > ruhe)) { halt(); return; }
    if (stelle) {
      const a = doc.querySelector(`[data-anker="${stelle}"]`), z = a && (a.closest(".mx-card, .sec") || a), r = z && z.getClientRects().length ? z.getBoundingClientRect() : null, h = fenster.innerHeight; if (!r || (r.top >= KOPF * .7 && r.top < h * .4)) return;
      const y = fenster.scrollY; fenster.scrollBy({ top: r.top - KOPF, behavior: "instant" }); if (!seit || Math.abs(fenster.scrollY - y) > 1) seit = t; return;   // tout en bas de la page : plus rien ne bouge, c'est calme
    }
    if (fenster.location.pathname === start || doc.querySelector(KARTEN)) return;   // les cartes sont encore là : l'écran demandé n'est pas monté
    if (!oben) { oben = true; fenster.scrollTo({ top: 0, behavior: "instant" }); }
    // la liste se remplit au-dessus de la ligne : la même ligne se repose tant que la page n'est pas calme
    // un mot plus large (la personne) peut être là avant le plus précis (la Baustelle) : il attend un instant, et le plus précis le remplace dès qu'il arrive
    if (!el || !el.isConnected) { el = null; rang = Infinity; }
    const wurzel = doc.querySelector("main") || doc.body, orte = ort ? [...wurzel.querySelectorAll("[data-anker]")].filter((x) => x.getAttribute("data-anker") === ort) : []; let neu = el;
    if (orte.length && !gefaltet) { gefaltet = true; if (falten) falten(ort); }
    // l'objet est derrière un choix de l'écran (la rôle, dans les droits) : l'écran le fait lui-même, dès qu'il est là
    if (such.length && falten && !geholt && rang > -1) geholt = falten(such[0]) > 0;
    // l'objet lui-même (rang -1) passe avant tout mot, et le remplace s'il arrive après
    if (rang > -1 && such.length) { const z = stelleVon(doc, such); if (z) { neu = z; rang = -1; } }
    const frei = !such.length || t - t0 >= VORRANG;
    if (frei) for (let i = 0; i < mote.length && i < rang && (!i || t - t0 > ERST_GENAU); i++) { const auf = !el && t - t0 > AUF_NACH, z = (orte.length ? orte : [wurzel]).reduce((a, w) => a || zeileMit(w, [mote[i]], auf), null); if (z) { neu = z; rang = i; break; } }
    if (!neu && frei && orte.length && (!mote.length || t - t0 > ERST_GENAU)) { const o = orte.find(zuSehen); if (o) { neu = o; rang = mote.length; } }
    if (!neu && sonst.length && t - t0 >= VORRANG) { neu = stelleVon(doc, sonst); if (neu) rang = mote.length; }
    if (!neu) return;
    const r = neu.getBoundingClientRect(), h = fenster.innerHeight; if (neu === el && r.top >= 0 && r.top < h * .8) return;
    if (neu !== el) { seit = t; neu.setAttribute("data-suchziel", "an"); fenster.setTimeout(() => neu.removeAttribute("data-suchziel"), 2600); if (rang === -1 && neu.matches && neu.matches("input, textarea")) try { neu.focus({ preventScroll: true }); } catch { /* gesperrt */ } } el = neu;   // die Sache ist ein Feld : der Cursor steht darin
    // plus haute que son cadre (une liste qui défile dans sa carte) : par le haut, le nom d'abord, avec un peu d'air
    const hoch = r.height > Math.min(h, rahmenHoehe(neu)) * .8; if (hoch && !parseFloat(fenster.getComputedStyle(neu).scrollMarginTop)) { neu.style.scrollMarginTop = "1rem"; fenster.setTimeout(() => { neu.style.scrollMarginTop = ""; }, 2600); }
    neu.scrollIntoView({ block: hoch ? "start" : "center", behavior: "instant" });
  };
  for (const g of GESTEN) fenster.addEventListener(g, halt, { capture: true, passive: true });
  uhr = fenster.setInterval(schritt, 120); laufend = halt; return halt;
}
