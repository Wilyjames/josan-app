// ============================================================
//  PROJEKTIERUNG · LE STRECKENBAND DE TOUT LE CHANTIER (calcul pur)
//
//  blattPlan.js dessine UNE feuille par voie avertie ; le Lageplan se dessine
//  à la main. Ici : le schéma d'ensemble, fabriqué sans aucune saisie à partir
//  de `modell` (plan lu) et `plan` (résultat de planen()) — axe des km, toutes
//  les voies en lignes parallèles, Arbeitsstelle, Warnbereich, Annäherungs-
//  strecken des deux côtés, points d'enclenchement, Warngeber, Zentrale,
//  postes, Feste Absperrung, Sh 2, Betriebsstelle, légende et échelle.
//
//  Ce fichier ne trace rien : il rend une liste d'éléments (linie, rect, poly,
//  kreis, text) indépendante du support. streckenbandSvg.js en fait une chaîne
//  SVG, streckenbandPdf.js des pages A3 paysage.
//
//  Trois partis pris, dits sur le dessin lui-même :
//    · l'échelle n'est PAS linéaire quand les Annäherungsstrecken écraseraient
//      l'Arbeitsstelle : chaque tronçon a sa propre échelle, la coupure d'axe
//      est marquée (//) et une phrase le dit. Font foi : les km et les longueurs
//      écrits, jamais une mesure prise sur le dessin ;
//    · rien ne repose sur la couleur seule : chaque état de voie a son trait,
//      chaque objet sa forme, les surfaces ont des hachures (impression N/B) ;
//    · ce que le plan ne dit pas (place des Warngeber et de la Zentrale, sens
//      des circulations, limite de Betriebsstelle) est dessiné comme
//      proposition et ressort en Hinweis — jamais en supposition silencieuse.
// ============================================================
import { kmZahl } from "./regeln.js";
import { GLEIS_STATUS, gleisStatus, kmText } from "./schema.js";
import { istEntwurf } from "./ausgabeStatus.js";
import { warngeberStandorte } from "./aufstellplan.js";

/** Textes des Hinweise (clé = code), à étaler par l'intégrateur. */
export const STRECKENBAND_TEXT = Object.freeze({
  streckenband_km_fehlt: "Das Streckenband kann nicht gezeichnet werden: Die Kilometer der Arbeitsstelle fehlen.",
  streckenband_nicht_massstaeblich: "Das Streckenband ist nicht maßstäblich: Die Annäherungsstrecken sind verkürzt gezeichnet (Achsbruch). Maßgebend sind die eingetragenen Kilometer und Längen.",
  streckenband_warngeber_lage_vorschlag: "Die Standorte der Warngeber im Streckenband sind ein Vorschlag (gleichmäßig im Warnbereich verteilt). Die Sicherungsaufsicht legt sie vor Ort fest.",
  streckenband_zentrale_lage_vorschlag: "Der Standort der Zentrale ist im Dossier nicht eingetragen: Im Streckenband steht sie in der Mitte der Warngeberkette (Vorschlag).",
  streckenband_fahrtrichtung_nicht_im_plan: "Der Sicherungsplan nennt die Fahrtrichtung je Gleis nicht: Das Streckenband zeigt Fahrten aus beiden Richtungen.",
  streckenband_bstgrenze_nicht_im_plan: "Die Kilometer der Betriebsstellengrenzen stehen nicht im Sicherungsplan: Das Streckenband nennt nur die Betriebsstelle, keine Grenze.",
  streckenband_mehrere_seiten: (h) => `Das Streckenband ist auf ${h.seiten != null ? h.seiten : "mehrere"} Seiten geteilt, weil die Arbeitsstelle ${h.laengeM != null ? `${h.laengeM} m` : "sehr"} lang ist.`,
});

export const STRECKENBAND = Object.freeze({ breite: 1150, namenBreite: 250, gleisAbstand: 36, meterJeSeite: 2000, seitenMax: 12 });

const STATUS_WORT = Object.freeze({
  gewarnt: "befahren, Warnung", gesperrt: "gesperrt", feste_absperrung: "befahren, Feste Absperrung",
  absperrposten: "befahren, Absperrposten", unklar: "nicht festgelegt",
});
const KUERZEL = Object.freeze({ handschalter: "HFE", technisch: "TD", posten: "Sipo", offen: "Einschaltung offen" });
const POSTEN_WORT = Object.freeze({ zwischenposten: "Zwischenposten", innenposten: "Sipo", ueberwachungsposten: "Überwachungsposten", aussenposten: "Außenposten" });

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund = (x) => Math.round(x * 100) / 100;
const schaetzen = (t, size, fett) => String(t).length * size * (fett ? 0.56 : 0.52);
const meterWort = (m) => `${String(Math.round(m)).replace(".", ",")} m`;

/**
 * Évitement simple : les étiquettes sont triées par x ; chacune prend la
 * première rangée (« bahn ») où elle ne touche pas la précédente. Quand toutes
 * les rangées sont prises, elle est poussée à droite dans la moins encombrée.
 * @param {Array<{x:number, breite:number}>} etiketten  x = centre voulu
 * @returns les mêmes, avec `x` (centre retenu) et `bahn` (0 = la plus proche)
 */
export function ausweichen(etiketten, { abstand = 4, bahnen = 3, links = -Infinity } = {}) {
  const ende = [];
  const aus = new Array(etiketten.length);
  const folge = etiketten.map((e, i) => ({ e, i })).sort((a, b) => a.e.x - b.e.x || a.i - b.i);
  for (const { e, i } of folge) {
    let l = Math.max(e.x - e.breite / 2, links);
    let bahn = ende.findIndex((r) => r + abstand <= l);
    if (bahn < 0) {
      if (ende.length < bahnen) { bahn = ende.length; ende.push(-Infinity); } else {
        bahn = ende.indexOf(Math.min(...ende));
        l = ende[bahn] + abstand;
      }
    }
    ende[bahn] = l + e.breite;
    aus[i] = { ...e, x: l + e.breite / 2, bahn };
  }
  return aus;
}

/**
 * L'échelle le long de la voie, en trois tronçons : avant l'Arbeitsstelle,
 * l'Arbeitsstelle, après. Linéaire si l'Arbeitsstelle garde au moins un quart
 * de la largeur ; sinon elle reçoit 40 % et les deux côtés se partagent le reste.
 */
export function skala(kmMin, aK, aG, kmMax, x0, x1, absteigend = false) {
  const L = Math.max(0, aK - kmMin);
  const A = Math.max(0, aG - aK);
  const R = Math.max(0, kmMax - aG);
  const T = L + A + R;
  const W = x1 - x0;
  const linear = T === 0 || (L === 0 && R === 0) || A / T >= 0.25;
  let wL; let wA; let wR;
  if (linear) { wL = T ? (W * L) / T : 0; wA = T ? (W * A) / T : W; wR = W - wL - wA; } else {
    wA = A > 0 ? 0.4 * W : 0.08 * W;
    const rest = W - wA;
    if (L > 0 && R > 0) wL = Math.min(Math.max((rest * L) / (L + R), 0.2 * W), rest - 0.2 * W);
    else wL = L > 0 ? rest : 0;
    wR = rest - wL;
  }
  const roh = (km) => {
    if (km <= aK) return L > 0 ? x0 + ((km - kmMin) / L) * wL : x0 + wL;
    if (km <= aG) return A > 0 ? x0 + wL + ((km - aK) / A) * wA : x0 + wL + wA / 2;
    return R > 0 ? x0 + wL + wA + ((km - aG) / R) * wR : x0 + wL + wA;
  };
  const x = (km) => rund(absteigend ? x0 + x1 - roh(km) : roh(km));
  const teil = (name, kmVon, kmBis, breite) => ({ name, kmVon, kmBis, breite: rund(breite), mProPt: breite > 0 ? ((kmBis - kmVon) * 1000) / breite : null });
  const abschnitte = [teil("vor", kmMin, aK, wL), teil("arbeitsstelle", aK, aG, wA), teil("nach", aG, kmMax, wR)];
  // La coupure d'axe se marque au milieu de chaque tronçon raccourci.
  const bruch = linear ? [] : abschnitte.filter((a) => a.name !== "arbeitsstelle" && a.breite > 0).map((a) => (a.kmVon + a.kmBis) / 2);
  return { x, linear, abschnitte, bruch };
}

/** Combien de pages pour ce chantier : une par tranche d'Arbeitsstelle (2 km par défaut). */
export function seitenZahl(modell, optionen = {}) {
  const b = arbeitsBereich(modell);
  if (!b) return 1;
  const je = istZahl(optionen.meterJeSeite) && optionen.meterJeSeite > 0 ? optionen.meterJeSeite : STRECKENBAND.meterJeSeite;
  return Math.min(STRECKENBAND.seitenMax, Math.max(1, Math.ceil(((b.gross - b.klein) * 1000) / je - 1e-9)));
}

function bereichVon(a) {
  const v = kmZahl(a.kmVon);
  const b = kmZahl(a.kmBis);
  return v == null || b == null ? null : [Math.min(v, b), Math.max(v, b)];
}

/** L'étendue du chantier : les Abschnitt 1, élargis aux voies du plan. */
function arbeitsBereich(modell) {
  const stellen = ((modell && modell.abschnitte1) || []).map((a) => ({ a, b: bereichVon(a) })).filter((s) => s.b);
  const gleise = ((modell && modell.gleise) || []).map(bereichVon).filter(Boolean);
  const alle = [...stellen.map((s) => s.b), ...gleise];
  if (!alle.length) return null;
  return { klein: Math.min(...alle.map((b) => b[0])), gross: Math.max(...alle.map((b) => b[1])), stellen: stellen.length ? stellen : [{ a: {}, b: [Math.min(...gleise.map((b) => b[0])), Math.max(...gleise.map((b) => b[1]))] }] };
}

/** Hachures à 45° coupées au cadre : des traits, pour ne dépendre d'aucun motif du support. */
function schraffur(x, y, w, h, schritt, kreuz, mehr) {
  const aus = [];
  for (let d = -h + schritt / 2; d < w; d += schritt) {
    for (const auf of kreuz ? [true, false] : [true]) {
      let xa = x + d; let ya = auf ? y + h : y; let xb = x + d + h; let yb = auf ? y : y + h;
      if (xa < x) { ya += (auf ? -1 : 1) * (x - xa); xa = x; }
      if (xb > x + w) { yb += (auf ? 1 : -1) * (xb - (x + w)); xb = x + w; }
      if (xb - xa > 0.3) aus.push({ t: "linie", x1: rund(xa), y1: rund(ya), x2: rund(xb), y2: rund(yb), breite: 0.5, ...mehr });
    }
  }
  return aus;
}

/**
 * @param {object} modell     plan lu corrigé (siplaModell + corrections)
 * @param {object} plan       résultat de planen()
 * @param {object} optionen   { planKmAbsteigend, zentraleKm, kettenBeginnKm, status, breite, seiten, messen } — aucune saisie propre
 * @returns {{breite:number, hoehe:number, seiten:number, fensterBreite:number, bandX:number, elemente:Array,
 *   skala:object, massstabText:string, hinweise:Array<{code:string}>} | {fehler:string, elemente:[], hinweise:Array}}
 */
export function streckenband(modell, plan, optionen = {}) {
  const opt = optionen || {};
  const messen = typeof opt.messen === "function" ? opt.messen : schaetzen;
  const ber = arbeitsBereich(modell);
  if (!ber) return { fehler: "km_fehlt", elemente: [], hinweise: [{ code: "streckenband_km_fehlt" }] };
  const gleiseM = (modell && modell.gleise) || [];
  const blaetter = (plan && plan.blaetter) || [];
  const weitere = (plan && plan.weitere) || {};
  const tabelle = (plan && plan.tabelle31) || [];
  const absteigend = opt.planKmAbsteigend === true;
  const seiten = Math.max(1, Math.floor(opt.seiten || 1));
  const codes = new Set();
  const hinweise = [];
  const melden = (code, mehr = {}) => { if (!codes.has(code)) { codes.add(code); hinweise.push({ code, ...mehr }); } };
  const schluessel = (g) => `${g.art}${g.nr}`;

  // ── Les objets, avec leur km ──
  const sperr = (weitere.sperrsignale || []).filter((s) => !s.fehler);
  const fas = ((plan && plan.festeAbsperrungen) || []).filter((f) => !f.fehler && istZahl(f.kmVon) && istZahl(f.kmBis));
  const postenplaene = (weitere.postenplaene || []).filter((p) => !p.fehler && Array.isArray(p.posten));
  const alleKm = [ber.klein, ber.gross];
  for (const b of blaetter) for (const s of [b.links, b.rechts]) if (s && istZahl(s.beginnKm)) alleKm.push(s.beginnKm);
  for (const s of sperr) for (const x of s.signale || []) if (istZahl(x.km)) alleKm.push(x.km);
  for (const f of fas) alleKm.push(f.kmVon, f.kmBis);
  for (const p of postenplaene) for (const x of p.posten) if (istZahl(x.km)) alleKm.push(x.km);
  for (const b of blaetter) for (const p of b.fahrwegPunkte || []) if (istZahl(p.beginnKm)) alleKm.push(p.beginnKm);
  // La Zentrale peut être hors du chantier : le dessin s'étend jusqu'à elle.
  const zentraleVon = (b) => (istZahl(b.zentraleKm) ? b.zentraleKm : kmZahl(opt.zentraleKm));
  for (const b of blaetter) if (b.blattArt === "warnsystem" && zentraleVon(b) != null) alleKm.push(zentraleVon(b));
  const kmMin = Math.min(...alleKm);
  const kmMax = Math.max(...alleKm);

  // ── La mise en page ──
  const seitenBreite = istZahl(opt.breite) ? opt.breite : STRECKENBAND.breite;
  const bandX = STRECKENBAND.namenBreite + 14;
  const fensterBreite = seitenBreite - bandX - 10;
  const breite = bandX + seiten * fensterBreite + 10;
  const x0 = bandX + 26;
  const x1 = bandX + seiten * fensterBreite - 26;
  const sk = skala(kmMin, ber.klein, ber.gross, kmMax, x0, x1, absteigend);
  const X = sk.x;
  if (!sk.linear) melden("streckenband_nicht_massstaeblich");

  const el = [];
  const etiketten = [];
  const benutzt = new Set();
  const push = (e) => { el.push(e); return e; };
  const linie = (x1_, y1, x2, y2, mehr = {}) => push({ t: "linie", x1: rund(x1_), y1: rund(y1), x2: rund(x2), y2: rund(y2), breite: 0.8, farbe: "schwarz", ...mehr });
  const rect = (x, y, w, h, mehr = {}) => push({ t: "rect", x: rund(x), y: rund(y), w: rund(w), h: rund(h), rand: 0.8, farbe: "schwarz", fill: null, ...mehr });
  const poly = (punkte, mehr = {}) => push({ t: "poly", punkte: punkte.map(([px, py]) => [rund(px), rund(py)]), x: rund(punkte.reduce((s, p) => s + p[0], 0) / punkte.length), rand: 0.8, farbe: "schwarz", fill: "schwarz", ...mehr });
  const kreis = (x, y, r, mehr = {}) => push({ t: "kreis", x: rund(x), y: rund(y), r, rand: 0.9, farbe: "schwarz", fill: "weiss", ...mehr });
  const text = (wert, x, y, mehr = {}) => { const s = String(wert ?? ""); return s ? push({ t: "text", text: s, x: rund(x), y: rund(y), size: 7, fett: false, anker: "l", farbe: "schwarz", ...mehr }) : null; };
  const kurz = (s, max, size, fett) => { let k = String(s || ""); if (messen(k, size, fett) <= max) return k; while (k.length > 1 && messen(`${k}…`, size, fett) > max) k = k.slice(0, -1); return `${k}…`; };
  const etikett = (zeile, x, wert, mehr = {}) => etiketten.push({ zeile, x, text: wert, size: 6.2, ...mehr });
  // Les formes : une par sorte d'objet, pour que le noir et blanc suffise.
  const dreieck = (x, y, mehr) => poly([[x, y - 7], [x - 5, y + 2], [x + 5, y + 2]], mehr);
  const raute = (x, y, mehr) => poly([[x, y - 5], [x + 4, y], [x, y + 5], [x - 4, y]], { fill: "weiss", ...mehr });
  const quadrat = (x, y, mehr) => rect(x - 4, y - 4, 8, 8, { fill: "weiss", rand: 1.1, ...mehr });
  const sh2 = (x, y, mehr) => { rect(x - 5, y - 9, 10, 6, { fill: "rot", rand: 1, ...mehr }); linie(x, y - 3, x, y + 3, { breite: 1, ...mehr, haupt: false }); };
  const zentraleForm = (x, y, mehr) => { rect(x - 9, y - 5, 18, 10, { fill: "hell", rand: 1.1, ...mehr }); text("Z", x, y + 2.6, { size: 7.5, fett: true, anker: "m", rolle: "zentrale" }); };
  const bruchForm = (x, y, mehr) => { rect(x - 4, y - 5, 8, 10, { fill: "weiss", rand: 0, rolle: "bruch", fest: false }); linie(x - 4, y + 5, x - 1, y - 5, { breite: 1, rolle: "bruch", ...mehr }); linie(x + 1, y + 5, x + 4, y - 5, { breite: 1, rolle: "bruch" }); };

  // ── Rangées (y vers le bas) ──
  const gleise = gleiseM.map((g, i) => ({ g, key: schluessel(g), name: g.name || schluessel(g), status: gleisStatus(tabelle[i]), b: bereichVon(g) }));
  const warnBlaetter = blaetter.filter((b) => b.blattArt === "warnsystem" && b.warngeber);
  const kopfY = 46;                                    // bande de la Betriebsstelle
  const zentraleY = 74;
  const wgY0 = 92;
  const wgReihen = Math.min(3, warnBlaetter.length);
  const stelleEtikettY = wgY0 + Math.max(1, wgReihen) * 12 + 12;
  const gY0 = stelleEtikettY + 26;
  const ohneAgl = !gleise.some((z) => z.g.art === "agl");
  gleise.forEach((z, i) => { z.y = gY0 + i * STRECKENBAND.gleisAbstand; });
  const reihen = gleise.length + (ohneAgl ? 1 : 0);
  const nebenY = gY0 + gleise.length * STRECKENBAND.gleisAbstand;
  const untenY = gY0 + Math.max(0, reihen - 1) * STRECKENBAND.gleisAbstand + 20;
  const asY0 = untenY + 18;
  const achseY = asY0 + Math.max(1, blaetter.length) * 18 + 10;
  const legendeY = achseY + 46;
  const gleisVon = (name) => gleise.find((z) => z.name === name || z.key === name);

  // ── Titre et phrase d'échelle (fixes sur chaque page) ──
  const nr = (modell && modell.kopf && modell.kopf.nummer) || "";
  text(`Streckenband zum Sicherungsplan Nr. ${nr}`.trim(), 8, 16, { size: 11, fett: true, fest: true, rolle: "titel" });
  const entwurf = istEntwurf(opt.status);
  if (entwurf) text("ENTWURF – nicht geprüft", seitenBreite - 8, 16, { size: 10, fett: true, anker: "r", farbe: "rot", fest: true, rolle: "entwurf" });
  const richtungText = absteigend ? "Kilometrierung auf dem Plan absteigend (großer km links)." : "Kilometrierung aufsteigend (kleiner km links).";
  const massstabText = sk.linear
    ? `Längs einheitlicher Maßstab. ${richtungText} Maßgebend sind die eingetragenen Kilometer und Längen.`
    : `NICHT MASSSTÄBLICH: Die Annäherungsstrecken sind verkürzt gezeichnet, der Achsbruch ist mit // markiert. Der Maßstabsbalken gilt nur für die Arbeitsstelle. ${richtungText} Maßgebend sind die eingetragenen Kilometer und Längen.`;
  text(kurz(massstabText, seitenBreite - 16, 7.5, !sk.linear), 8, 30, { size: 7.5, fett: !sk.linear, fest: true, rolle: "massstab_text" });

  // ── Betriebsstelle : ce que l'Abschnitt 1 nomme ; la limite seulement entre deux Abschnitt qui diffèrent ──
  rect(x0 - 16, kopfY - 9, x1 - x0 + 32, 12, { fill: "hell", rand: 0.5, rolle: "betriebsstelle_band" });
  const ortWort = (a) => (a.ort === "bahnhof" ? `Bahnhof ${a.betriebsstelle || ""}`.trim() : a.ort === "freie_strecke" ? `Freie Strecke${a.strecke ? ` · ${a.strecke}` : ""}` : a.betriebsstelle || a.strecke || "");
  const orte = ber.stellen.map((s) => ({ wort: ortWort(s.a), b: s.b })).sort((p, q) => p.b[0] - q.b[0]);
  let grenzen = 0;
  orte.forEach((o, i) => {
    const vor = orte[i - 1];
    if (vor && vor.wort === o.wort) return;
    if (o.wort) text(kurz(o.wort, 330, 6.5, true), (X(o.b[0]) + X(o.b[1])) / 2, kopfY, { size: 6.5, fett: true, anker: "m", rolle: "betriebsstelle", haupt: true });
    if (vor) {
      const km = (vor.b[1] + o.b[0]) / 2;
      linie(X(km), kopfY - 12, X(km), achseY, { breite: 1.2, strich: "strichpunkt", rolle: "bstgrenze", haupt: true, km });
      etikett("achse", X(km), `Grenze Betriebsstelle km ${kmText(km)}`, { rolle: "bstgrenze", km });
      benutzt.add("bstgrenze");
      grenzen += 1;
    }
  });
  if (!grenzen) melden("streckenband_bstgrenze_nicht_im_plan");

  // ── L'Arbeitsstelle : surface hachurée sur les voies de travail ──
  const aglY = gleise.filter((z) => z.g.art === "agl").map((z) => z.y);
  const stelleOben = (aglY.length ? Math.min(...aglY) : nebenY) - 10;
  const stelleUnten = (aglY.length ? Math.max(...aglY) : nebenY) + 10;
  for (const s of ber.stellen) {
    const xa = Math.min(X(s.b[0]), X(s.b[1]));
    const w = Math.max(3, Math.abs(X(s.b[1]) - X(s.b[0])));
    rect(xa, stelleOben, w, stelleUnten - stelleOben, { fill: "rosa", farbe: "rot", rand: 1.2, rolle: "arbeitsstelle", haupt: true, kmVon: s.b[0], kmBis: s.b[1] });
    for (const h of schraffur(xa, stelleOben, w, stelleUnten - stelleOben, 7, false, { farbe: "rot", rolle: "arbeitsstelle_schraffur" })) push(h);
    const laenge = Math.round((s.b[1] - s.b[0]) * 1000);
    etikett("stelle", xa + w / 2, `Arbeitsstelle km ${kmText(s.b[0])} – ${kmText(s.b[1])} (${meterWort(laenge)})${ohneAgl ? " · neben dem Gleis" : ""}`, { rolle: "arbeitsstelle", size: 7, fett: true, farbe: "rot" });
  }
  if (ohneAgl) text("Arbeitsstelle neben dem Gleis", 8, nebenY + 2.5, { size: 7, fett: true, farbe: "rot", fest: true, rolle: "gleisname" });
  benutzt.add("arbeitsstelle");

  // ── Les voies : une ligne par voie ; l'état vaut entre ses km ──
  const STRICH = { gewarnt: { breite: 2.6 }, gesperrt: { breite: 2.6, strich: "strich", farbe: "dunkelgrau" }, feste_absperrung: { breite: 2.6 }, absperrposten: { breite: 2.6, strich: "punkt" }, unklar: { breite: 1.4, strich: "strichpunkt", farbe: "grau" } };
  let richtungFehlt = false;
  for (const z of gleise) {
    linie(x0 - 16, z.y, x1 + 16, z.y, { breite: 0.7, farbe: "dunkelgrau", rolle: "gleis_achse", gleis: z.key });
    const a = z.b ? Math.min(X(z.b[0]), X(z.b[1])) : x0;
    const e = z.b ? Math.max(X(z.b[0]), X(z.b[1])) : x1;
    linie(a, z.y, e, z.y, { ...STRICH[z.status], rolle: "gleis", haupt: true, gleis: z.key, status: z.status });
    benutzt.add(`gleis_${z.status}`);
    const offen = z.status !== GLEIS_STATUS.GESPERRT;
    const v = istZahl(z.g.vArbeitKmh) ? `v ${z.g.vArbeitKmh} km/h` : "v —";
    const zul = istZahl(z.g.vZulKmh) ? ` (zul. ${z.g.vZulKmh})` : "";
    const fahrten = z.g.fahrten === true ? "Fahrten: ja" : z.g.fahrten === false ? "Fahrten: nein" : "Fahrten: —";
    text(kurz(z.name, STRECKENBAND.namenBreite - 4, 7, true), 8, z.y - 1.5, { size: 7, fett: true, fest: true, rolle: "gleisname", gleis: z.key });
    text(kurz(`${z.g.art === "agl" ? "Arbeitsgleis" : "Nachbargleis"} · ${STATUS_WORT[z.status]} · ${v}${zul} · ${fahrten}`, STRECKENBAND.namenBreite - 4, 6, false), 8, z.y + 6.5, { size: 6, fest: true, rolle: "gleistext", gleis: z.key, farbe: "dunkelgrau" });
    // Le sens : le plan ne le porte pas par voie ; une voie ouverte avec circulations reçoit une flèche à chaque bout.
    if (offen && z.g.fahrten === true) {
      poly([[x0 - 22, z.y - 4], [x0 - 14, z.y], [x0 - 22, z.y + 4]], { rolle: "richtung", haupt: true, gleis: z.key });
      poly([[x1 + 22, z.y - 4], [x1 + 14, z.y], [x1 + 22, z.y + 4]], { rolle: "richtung", haupt: true, gleis: z.key });
      richtungFehlt = true;
      benutzt.add("richtung");
    }
  }
  if (richtungFehlt) melden("streckenband_fahrtrichtung_nicht_im_plan");

  // ── Par feuille : Warnbereich, Annäherungsstrecken, points d'enclenchement ──
  blaetter.forEach((b, i) => {
    const L = b.links; const R = b.rechts;
    if (!L || !R || !istZahl(L.km) || !istZahl(R.km)) return;
    const y = asY0 + i * 18;
    const ziel = gleisVon((b.schutzgleise || [])[0]);
    const posten = b.blattArt === "postenplan";
    const kuerzel = posten ? KUERZEL.posten : KUERZEL[b.einschaltArt] || KUERZEL.offen;
    // Le Warnbereich : trait double sous les voies, rappelé par deux traits de rappel.
    const wa = X(L.km); const we = X(R.km);
    linie(wa, y - 1.5, we, y - 1.5, { breite: 1, rolle: "warnbereich", haupt: true, kmVon: Math.min(L.km, R.km), kmBis: Math.max(L.km, R.km) });
    linie(wa, y + 1.5, we, y + 1.5, { breite: 1, rolle: "warnbereich" });
    for (const xg of [wa, we]) linie(xg, (ziel ? ziel.y : gY0) + 4, xg, achseY, { breite: 0.4, strich: "strich", farbe: "dunkelgrau", rolle: "hilfslinie" });
    etikett(`as${i}`, (wa + we) / 2, `Warnbereich ${meterWort(Math.abs(R.km - L.km) * 1000)}`, { rolle: "warnbereich", yBasis: y - 4, fett: true });
    benutzt.add("warnbereich");
    for (const [s, innen] of [[L, wa], [R, we]]) {
      if (!istZahl(s.beginnKm)) continue;
      const xb = X(s.beginnKm);
      linie(xb, y, innen, y, { breite: 1, farbe: "blau", strich: "strich", rolle: "annaeherung", haupt: true, meter: s.annaeherungsstreckeM, km: s.beginnKm });
      for (const xe of [xb, innen]) linie(xe, y - 4, xe, y + 4, { breite: 1, farbe: "blau", rolle: "annaeherung_ende" });
      const platz = Math.max(20, Math.abs(innen - xb) - 6);
      const wort = [`Annäherungsstrecke ${s.annaeherungsstreckeM} m`, `AS ${s.annaeherungsstreckeM} m`].find((w) => messen(w, 6.2, false) <= platz) || `AS ${s.annaeherungsstreckeM} m`;
      etikett(`as${i}`, (xb + innen) / 2, wort, { rolle: "annaeherung", yBasis: y - 4, farbe: "blau", meter: s.annaeherungsstreckeM });
      linie(xb, (ziel ? ziel.y : gY0), xb, achseY, { breite: 0.4, strich: "strich", farbe: "dunkelgrau", rolle: "hilfslinie" });
      const gy = ziel ? ziel.y : gY0;
      if (posten) kreis(xb, gy, 5, { rolle: "einschaltpunkt", haupt: true, km: s.beginnKm, art: "posten" });
      else dreieck(xb, gy, { rolle: "einschaltpunkt", haupt: true, km: s.beginnKm, art: b.einschaltArt || "offen", fill: b.einschaltArt === "handschalter" ? "schwarz" : "weiss" });
      etikett(ziel ? `g_${ziel.key}` : "stelle", xb, `${kuerzel} km ${kmText(s.beginnKm)}`, { rolle: "einschaltpunkt", km: s.beginnKm, yBasis: gy - 10 });
      etikett("achse", xb, `km ${kmText(s.beginnKm)}`, { rolle: "marke", km: s.beginnKm, fett: true });
      benutzt.add(posten ? "einschalt_posten" : b.einschaltArt === "technisch" ? "einschalt_td" : b.einschaltArt === "handschalter" ? "einschalt_hfe" : "einschalt_offen");
    }
    // Les itinéraires par aiguilles : chacun son point d'enclenchement, comme sur la feuille.
    for (const p of b.fahrwegPunkte || []) {
      if (!istZahl(p.beginnKm)) continue;
      const gy = ziel ? ziel.y : gY0;
      dreieck(X(p.beginnKm), gy, { rolle: "einschaltpunkt", haupt: true, km: p.beginnKm, art: b.einschaltArt || "offen", fahrweg: p.fahrweg, fill: b.einschaltArt === "handschalter" ? "schwarz" : "weiss" });
      etikett(ziel ? `g_${ziel.key}` : "stelle", X(p.beginnKm), `${kuerzel} ${p.vonNach || p.name || ""} km ${kmText(p.beginnKm)}`.replace(/\s+/g, " "), { rolle: "einschaltpunkt", km: p.beginnKm, yBasis: gy - 10 });
    }
    benutzt.add("annaeherung");
  });

  // ── Warngeber et Zentrale (proposition : le plan ne donne pas leurs km) ──
  const gezeigteZentralen = new Set();
  warnBlaetter.forEach((b, i) => {
    const n = b.warngeber.gesamt;
    if (!istZahl(n) || n < 1 || !istZahl(b.kmKlein) || !istZahl(b.kmGross)) return;
    const y = wgY0 + Math.min(i, 2) * 12;
    // Les mêmes places que l'Aufstellplan (chantier mobile : la chaîne à sa première position, au petit km).
    const orte = warngeberStandorte(b.kmKlein, b.kmGross, n, b.warngeber.abstandM, kmZahl(opt.kettenBeginnKm));
    if (orte.fehler) return;
    const kms = orte.standorteKm;
    const mitte = (kms[0] + kms[n - 1]) / 2;
    for (const km of kms) raute(X(km), y, { rolle: "warngeber", haupt: true, km, vorschlag: true });
    etikett("wg", X(mitte), `${n} Warngeber, alle ${String(orte.schrittM).replace(".", ",")} m · km ${kmText(kms[0])} – ${kmText(kms[n - 1])}${b.wanderndeBaustelle ? " (wandert mit)" : ""}`, { rolle: "warngeber", yBasis: wgY0 + Math.max(1, wgReihen) * 12 - 2, richtung: 1 });
    melden("streckenband_warngeber_lage_vorschlag");
    const fest = zentraleVon(b);
    const zKm = fest != null ? fest : Math.round(mitte * 1000) / 1000;
    if (!gezeigteZentralen.has(zKm)) {
      gezeigteZentralen.add(zKm);
      zentraleForm(X(zKm), zentraleY, { rolle: "zentrale", haupt: true, km: zKm, vorschlag: fest == null });
      etikett("zentrale", X(zKm), `Zentrale km ${kmText(zKm)}${fest == null ? " (Vorschlag)" : ""}`, { rolle: "zentrale", km: zKm, yBasis: zentraleY - 8 });
      if (fest == null) melden("streckenband_zentrale_lage_vorschlag");
    }
    benutzt.add("warngeber"); benutzt.add("zentrale");
  });

  // ── Postes (plan de postes), Absperrposten, Feste Absperrung, Sh 2 ──
  for (const p of postenplaene) {
    const ziel = gleisVon(((p.blatt && p.blatt.schutzgleise) || [])[0]) || gleise[0];
    if (!ziel) continue;
    for (const x of p.posten) {
      if (x.funktion === "aussenposten" || !istZahl(x.km)) continue;   // l'Außenposten est déjà le point d'enclenchement
      kreis(X(x.km), ziel.y, 4, { rolle: "posten", haupt: true, km: x.km, funktion: x.funktion, fill: x.vorschlag ? "weiss" : "schwarz" });
      etikett(`g_${ziel.key}`, X(x.km), `${POSTEN_WORT[x.funktion] || "Posten"} km ${kmText(x.km)}`, { rolle: "posten", km: x.km, yBasis: ziel.y - 10 });
      benutzt.add("posten");
    }
  }
  for (const a of weitere.absperrposten || []) {
    const ziel = gleisVon(a.gleis);
    if (!ziel || a.fehler) continue;
    const km = ziel.b ? (ziel.b[0] + ziel.b[1]) / 2 : (ber.klein + ber.gross) / 2;
    quadrat(X(km), ziel.y, { rolle: "absperrposten", haupt: true, km, anzahl: a.anzahl ?? null });
    etikett(`g_${ziel.key}`, X(km), `Absperrposten${istZahl(a.anzahl) ? ` × ${a.anzahl}` : ""}`, { rolle: "absperrposten", yBasis: ziel.y - 10 });
    benutzt.add("absperrposten");
  }
  for (const f of fas) {
    const ziel = gleisVon(f.gleis);
    if (!ziel) continue;
    // Du côté de l'Arbeitsstelle : au-dessus de la voie si le chantier est plus haut sur le dessin.
    const oben = (stelleOben + stelleUnten) / 2 < ziel.y;
    const xa = Math.min(X(f.kmVon), X(f.kmBis));
    const w = Math.max(3, Math.abs(X(f.kmBis) - X(f.kmVon)));
    const y = oben ? ziel.y - 8 : ziel.y + 3;
    rect(xa, y, w, 5, { fill: "weiss", rand: 0.8, rolle: "fa", haupt: true, kmVon: f.kmVon, kmBis: f.kmBis, gleis: f.gleis });
    for (const h of schraffur(xa, y, w, 5, 4, true, { rolle: "fa_schraffur" })) push(h);
    etikett(`g_${ziel.key}`, xa + w / 2, `Feste Absperrung ${meterWort(f.gesamtM)} · km ${kmText(f.kmVon)} – ${kmText(f.kmBis)}`, { rolle: "fa", yBasis: ziel.y - 10 });
    benutzt.add("fa");
  }
  for (const s of sperr) {
    const ziel = gleisVon(s.gleis);
    if (!ziel) continue;
    for (const x of s.signale || []) {
      if (!istZahl(x.km)) continue;
      sh2(X(x.km), ziel.y, { rolle: "sh2", haupt: true, km: x.km, gleis: s.gleis });
      etikett(`g_${ziel.key}`, X(x.km), `Sh 2 km ${kmText(x.km)}`, { rolle: "sh2", km: x.km, yBasis: ziel.y - 11 });
      benutzt.add("sh2");
    }
  }

  // ── L'axe des km ──
  linie(x0 - 16, achseY, x1 + 16, achseY, { breite: 1, rolle: "achse", haupt: true });
  const marken = [...new Set([ber.klein, ber.gross, ...ber.stellen.flatMap((s) => s.b)])];
  for (const km of marken) etikett("achse", X(km), `km ${kmText(km)}`, { rolle: "marke", km });
  for (const km of sk.bruch) { bruchForm(X(km), achseY, { haupt: true, km }); for (const z of gleise) bruchForm(X(km), z.y, {}); }
  if (sk.bruch.length) benutzt.add("bruch");
  // Barre d'échelle : vaut pour le tronçon de l'Arbeitsstelle.
  const kern = sk.abschnitte[1];
  if (kern.mProPt) {
    const stufe = [10, 20, 50, 100, 200, 500, 1000, 2000].find((m) => m / kern.mProPt >= 50) || 2000;
    const w = Math.min(stufe / kern.mProPt, 300);
    const by = legendeY + 4;
    const bx = seitenBreite - 20 - w;
    linie(bx, by, bx + w, by, { breite: 1.4, fest: true, rolle: "massstab_balken", haupt: true, meter: stufe });
    for (const xe of [bx, bx + w]) linie(xe, by - 4, xe, by + 4, { breite: 1.4, fest: true, rolle: "massstab_balken" });
    text(`${stufe} m${sk.linear ? "" : " (nur Arbeitsstelle)"}`, bx + w / 2, by - 6, { size: 6.5, anker: "m", fest: true, rolle: "massstab_balken" });
  }

  // ── Étiquettes : chaque rangée évite les chevauchements ──
  const gruppen = new Map();
  for (const e of etiketten) { if (!gruppen.has(e.zeile)) gruppen.set(e.zeile, []); gruppen.get(e.zeile).push(e); }
  const BASIS = { achse: { y: achseY + 13, richtung: 1, bahnen: 3 }, stelle: { y: stelleEtikettY, richtung: -1, bahnen: 2 }, wg: { y: wgY0, richtung: 1, bahnen: 2 }, zentrale: { y: zentraleY - 8, richtung: -1, bahnen: 2 } };
  for (const [zeile, liste] of gruppen) {
    const basis = BASIS[zeile] || { y: liste[0].yBasis, richtung: -1, bahnen: 2 };
    // Deux marques au même km sur l'axe : une seule étiquette.
    const einmal = zeile === "achse" ? liste.filter((e, i) => liste.findIndex((f) => f.text === e.text) === i) : liste;
    const gelegt = ausweichen(einmal.map((e) => ({ ...e, breite: messen(e.text, e.size, e.fett === true) })), { bahnen: basis.bahnen, links: bandX });
    for (const e of gelegt) {
      const y = (zeile === "achse" || zeile === "stelle" || !istZahl(e.yBasis) ? basis.y : e.yBasis) + (e.richtung || basis.richtung) * e.bahn * (e.size + 1.6);
      text(e.text, e.x, y, { size: e.size, anker: "m", fett: e.fett === true, farbe: e.farbe || "schwarz", rolle: `etikett_${e.rolle}`, etikett: true, breite: rund(e.breite), bahn: e.bahn, zeile, km: e.km });
      if (zeile === "achse" && istZahl(e.km)) linie(X(e.km), achseY - 4, X(e.km), achseY + 4, { breite: 0.9, rolle: "marke", haupt: true, km: e.km });
    }
  }

  // ── Légende (fixe, sur chaque page) : seulement ce qui est dessiné ──
  const EINTRAEGE = [
    ["gleis_gewarnt", "Gleis befahren, Warnung", (x, y) => linie(x - 10, y, x + 10, y, { breite: 2.6, fest: true })],
    ["gleis_gesperrt", "Gleis gesperrt (gestrichelt)", (x, y) => linie(x - 10, y, x + 10, y, { ...STRICH.gesperrt, fest: true })],
    ["gleis_feste_absperrung", "Gleis befahren, Feste Absperrung", (x, y) => linie(x - 10, y, x + 10, y, { breite: 2.6, fest: true })],
    ["gleis_absperrposten", "Gleis befahren, Absperrposten (gepunktet)", (x, y) => linie(x - 10, y, x + 10, y, { ...STRICH.absperrposten, fest: true })],
    ["gleis_unklar", "Gleis: Verfahren nicht festgelegt", (x, y) => linie(x - 10, y, x + 10, y, { ...STRICH.unklar, fest: true })],
    ["arbeitsstelle", "Arbeitsstelle (schraffiert)", (x, y) => { rect(x - 10, y - 4, 20, 8, { fill: "rosa", farbe: "rot", fest: true }); for (const h of schraffur(x - 10, y - 4, 20, 8, 5, false, { farbe: "rot", fest: true })) push(h); }],
    ["warnbereich", "Warnbereich (Doppellinie)", (x, y) => { linie(x - 10, y - 1.5, x + 10, y - 1.5, { breite: 1, fest: true }); linie(x - 10, y + 1.5, x + 10, y + 1.5, { breite: 1, fest: true }); }],
    ["annaeherung", "Annäherungsstrecke mit Länge", (x, y) => { linie(x - 10, y, x + 10, y, { breite: 1, farbe: "blau", strich: "strich", fest: true }); linie(x - 10, y - 4, x - 10, y + 4, { farbe: "blau", fest: true }); linie(x + 10, y - 4, x + 10, y + 4, { farbe: "blau", fest: true }); }],
    ["einschalt_offen", "Einschaltpunkt, Einschaltung noch nicht festgelegt", (x, y) => dreieck(x, y + 2, { fest: true, fill: "weiss" })],
    ["einschalt_hfe", "Einschaltpunkt HFE (Handschalter)", (x, y) => dreieck(x, y + 2, { fest: true })],
    ["einschalt_td", "Einschaltpunkt TD (technische Detektion)", (x, y) => dreieck(x, y + 2, { fill: "weiss", fest: true })],
    ["einschalt_posten", "Außenposten am Beginn der Annäherungsstrecke", (x, y) => kreis(x, y, 5, { fest: true })],
    ["warngeber", "Warngeber (Standort: Vorschlag)", (x, y) => raute(x, y, { fest: true })],
    ["zentrale", "Zentrale", (x, y) => rect(x - 9, y - 5, 18, 10, { fill: "hell", rand: 1.1, fest: true })],
    ["posten", "Sicherungsposten (hohl: Vorschlag)", (x, y) => kreis(x, y, 4, { fest: true })],
    ["absperrposten", "Absperrposten", (x, y) => quadrat(x, y, { fest: true })],
    ["fa", "Feste Absperrung (Kreuzschraffur)", (x, y) => { rect(x - 10, y - 2.5, 20, 5, { fill: "weiss", fest: true }); for (const h of schraffur(x - 10, y - 2.5, 20, 5, 4, true, { fest: true })) push(h); }],
    ["sh2", "Sh 2 (Schutzhalt)", (x, y) => sh2(x, y + 4, { fest: true })],
    ["bstgrenze", "Grenze der Betriebsstelle", (x, y) => linie(x, y - 5, x, y + 5, { breite: 1.2, strich: "strichpunkt", fest: true })],
    ["richtung", "Fahrten aus beiden Richtungen (Richtung nicht im Plan)", (x, y) => poly([[x - 4, y - 4], [x + 4, y], [x - 4, y + 4]], { fest: true })],
    ["bruch", "Achsbruch: Abschnitt verkürzt gezeichnet", (x, y) => { linie(x - 4, y + 5, x - 1, y - 5, { breite: 1, fest: true }); linie(x + 1, y + 5, x + 4, y - 5, { breite: 1, fest: true }); }],
  ].filter(([k]) => benutzt.has(k));
  text("Legende", 8, legendeY, { size: 7.5, fett: true, fest: true, rolle: "legende_titel" });
  const spalten = 4;
  const spalteB = (seitenBreite - 16 - 330) / spalten;
  EINTRAEGE.forEach(([k, wort, form], i) => {
    const lx = 8 + (i % spalten) * spalteB;
    const ly = legendeY + 16 + Math.floor(i / spalten) * 14;
    form(lx + 12, ly - 2.5);
    text(kurz(wort, spalteB - 34, 6.5, false), lx + 28, ly, { size: 6.5, fest: true, rolle: "legende", haupt: true, legende: k });
  });
  const hoehe = legendeY + 16 + Math.ceil(EINTRAEGE.length / spalten) * 14 + 6;
  if (seiten > 1) melden("streckenband_mehrere_seiten", { seiten, laengeM: Math.round((ber.gross - ber.klein) * 1000) });

  return { breite, hoehe, seiten, seitenBreite, fensterBreite, bandX, elemente: el, skala: { linear: sk.linear, abschnitte: sk.abschnitte, bruch: sk.bruch, absteigend }, massstabText, legende: EINTRAEGE.map(([k, wort]) => ({ schluessel: k, text: wort })), hinweise };
}

/** Coupe un trait à la fenêtre [a, b] le long de x. */
function linieKappen(e, a, b) {
  if (Math.max(e.x1, e.x2) < a || Math.min(e.x1, e.x2) > b) return null;
  if (e.x1 === e.x2) return e;
  const y = (x) => e.y1 + ((e.y2 - e.y1) * (x - e.x1)) / (e.x2 - e.x1);
  const k = (x) => Math.min(b, Math.max(a, x));
  const nx1 = k(e.x1); const nx2 = k(e.x2);
  return { ...e, x1: nx1, y1: rund(y(nx1)), x2: nx2, y2: rund(y(nx2)) };
}

/**
 * Découpe le ruban en pages de même largeur : la colonne des noms, le titre et
 * la légende reviennent sur chaque page ; le ruban glisse d'une fenêtre par page.
 * @returns {Array<{nr:number, von:number, breite:number, hoehe:number, elemente:Array}>}
 */
export function seitenTeilen(band) {
  if (!band || band.fehler) return [];
  const aus = [];
  for (let i = 0; i < band.seiten; i += 1) {
    const a = band.bandX + i * band.fensterBreite;
    const b = a + band.fensterBreite;
    const dx = -i * band.fensterBreite;
    const letzte = i === band.seiten - 1;
    const elemente = [];
    for (const e of band.elemente) {
      if (e.fest) { elemente.push(e); continue; }
      if (e.t === "linie") { const k = linieKappen(e, a, b); if (k) elemente.push({ ...k, x1: rund(k.x1 + dx), x2: rund(k.x2 + dx) }); } else if (e.t === "rect") {
        const xa = Math.max(a, e.x); const xb = Math.min(b, e.x + e.w);
        if (xb - xa > 0) elemente.push({ ...e, x: rund(xa + dx), w: rund(xb - xa) });
      } else if (e.x >= a && (e.x < b || (letzte && e.x <= b + 40))) {
        elemente.push(e.t === "poly" ? { ...e, x: rund(e.x + dx), punkte: e.punkte.map(([px, py]) => [rund(px + dx), py]) } : { ...e, x: rund(e.x + dx) });
      }
    }
    if (band.seiten > 1) {
      elemente.push({ t: "text", text: `Seite ${i + 1} von ${band.seiten}`, x: band.seitenBreite / 2, y: 16, size: 9, fett: true, anker: "m", farbe: "schwarz", rolle: "seite" });
      if (!letzte) elemente.push({ t: "text", text: `weiter auf Seite ${i + 2}`, x: band.seitenBreite - 8, y: 42, size: 7, fett: false, anker: "r", farbe: "dunkelgrau", rolle: "fortsetzung" });
    }
    aus.push({ nr: i + 1, von: band.seiten, breite: band.seitenBreite, hoehe: band.hoehe, elemente });
  }
  return aus;
}
