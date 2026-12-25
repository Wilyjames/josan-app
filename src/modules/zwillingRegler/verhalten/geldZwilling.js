// ============================================================
//  Z1 · F5b (13.12.2026) — GELD · CONTROLLING (concept ch. 6 : « Kosten-Zuordnung vorgeschlagen. » · « Kosten je
//  Baustelle, gemessen und vorhergesagt. » · « Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. » ·
//  « Defizite mit ihrer Ursache in der Kette. »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  UNE AUTORITÉ PAR CHIFFRE — rien n'est recalculé ici :
//   · la file de Zuordnung = `kostenZuordnungListe` (statistik/logic.js), la MÊME liste que l'écran ;
//   · les Kosten/Erlös d'une Baustelle = les lignes de `useRentabilitaet` (StatistikBereich), `kostenJeTag` et
//     `herkunft` compris ; les positions de la Verwaltung = `vw.kostenPositionen` ;
//   · les Einsatztage = le plan (`allEinsaetze`), Einsätze qui comptent (`wirk.zaehlt`).
//  LA PRÉVISION est une PROJECTION, et elle le dit : ce qui a été mesuré par Einsatztag (jusqu'à aujourd'hui) ×
//  les Einsatztage planifiés des 8 semaines qui viennent. Sans jour mesuré : « nicht gemessen », aucune prévision.
//  AUCUN montant de paie : la colonne Lohn n'est jamais lue seule ni montrée ; une position de catégorie Lohn est
//  écartée des listes de coûts.
// ============================================================
import { LUECKE_TEXT, nichtAllesGeladen, zahlenUngewiss, QUELLE } from "../../../lib/planUngelesen.js"; import { prozent } from "../../../lib/format.js"; import { fehltWeil, ohneAus, ohneText } from "../../statistik/quellenGelesen1224.js"; import { kostenPositionLabel, KOSTEN_QUELLE_WORT } from "../../statistik/logic.js"; import { wirtschaftBefund1215, defizitBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js";

export const PROGNOSE_TAGE = 56;
const LOHN = /lohn|gehalt|paie/i;
const plusTage = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); if (Number.isNaN(d.getTime())) return ""; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const iso = (x) => String(x || "").slice(0, 10);
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
export const eur0 = (n) => `${Math.round(+n || 0).toLocaleString("de-DE")}\u00a0€`;   // espace insécable : « 6 % » et « 3.600 € » ne se coupent jamais
const pct = (x) => `${Math.round((+x || 0) * 100)}\u00a0%`;
const zahl = (x) => (Number.isFinite(+x) ? +x : 0);
const median = (xs) => { const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); if (!s.length) return 0; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const ORDNUNG = { rot: 0, orange: 1, info: 2, ok: 3 };
const sortiert = (zeilen) => zeilen.sort((a, b) => (ORDNUNG[a.ton] - ORDNUNG[b.ton]) || ((b._w || 0) - (a._w || 0))).map(({ _w, ...z }) => z);

/** Les Einsatztage du plan, par Baustelle : { mess: Map(bs → Set(jour ≤ bis)), plan: Map(bs → Set(heute < jour ≤ heute+56)) }.
 *  einsaetze : [{ baustelle, datum (ISO), zaehlt }] — un Einsatz storniert (zaehlt false) ne compte pas. */
export function einsatzTage(einsaetze = [], { von = "", bis = "", heute = "" } = {}) {
  const mess = new Map(), plan = new Map();
  const ende = plusTage(heute, PROGNOSE_TAGE);
  const add = (m, b, t) => { if (!m.has(b)) m.set(b, new Set()); m.get(b).add(t); };
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    const b = String((e && e.baustelle) || "").trim(), t = iso(e && e.datum);
    if (!b || b === "—" || !t || (e && e.zaehlt === false)) continue;
    if ((!von || t >= von) && t <= bis) add(mess, b, t);
    if (heute && t > heute && t <= ende) add(plan, b, t);
  }
  return { mess, plan };
}
const anzahl = (m, b) => (m.get(b) ? m.get(b).size : 0);

// ------------------------------------------------------------------------------------------------
//  1) statzuord — « Kosten-Zuordnung vorgeschlagen. »
// ------------------------------------------------------------------------------------------------
const betragText = (kp) => (kp && kp.satzModus === "satz" ? `${eur0(kp.satz)} je ${kp.einheit === "einsatz" ? "Einsatz" : "Einsatztag"}` : eur0(kp && kp.betrag));

/** Les Vorschläge encore ouverts de la file (même liste que l'écran) : ceux sans Baustelle d'abord, puis les plus anciens. */
export function zuordnungBefund({ liste = [], heute = "" } = {}) {
  const offen = (Array.isArray(liste) ? liste : []).filter((kp) => kp && kp.status === "vorschlag" && !kp.nichtUmlegen && !LOHN.test(String(kp.kategorie || "")));
  const ohneZiel = offen.filter((kp) => kp.vorschlag && kp.vorschlag.offen);
  const fest = offen.filter((kp) => kp.satzModus !== "satz").reduce((s, kp) => s + zahl(kp.betrag), 0);
  const zeilen = sortiert(offen.map((kp) => {
    const v = kp.vorschlag || {};
    const alt = heute && iso(kp.datum) ? tageZwischen(iso(kp.datum), heute) : 0;
    const ton = v.offen ? "rot" : alt > 14 ? "orange" : "info";
    const ziel = kp.zielBaustelle ? `Vorschlag: ${kp.zielBaustelle}` : `Vorschlag: ${v.label || "Umlage"}`;
    return {
      key: kp.id || `${kp.bezeichnung}|${kp.datum}`, _w: v.offen ? 1e9 + zahl(kp.betrag) : alt,
      tag: kurz(kp.datum) || "ohne Datum", klein: alt > 14 ? `wartet seit ${alt} Tagen` : "",
      wer: kostenPositionLabel(kp), was: betragText(kp),
      grund: v.offen ? (v.label || "Direkt gewünscht — Baustelle fehlt") : ziel,
      warum: [
        v.offen ? "Das Kostenmodell will diese Kategorie direkt auf eine Baustelle buchen, aber keine Baustelle passt." : kp.zielBaustelle ? "Das Kostenmodell bucht diese Kategorie direkt auf die genannte Baustelle." : "Das Kostenmodell legt diese Kategorie auf alle Baustellen um.",
        ...(kp.quelle ? [`Quelle: ${KOSTEN_QUELLE_WORT[kp.quelle] || kp.quelle}`] : []),
        "Bestätigen, ändern oder ablehnen in der Liste „Vorschläge“ auf dieser Seite.",
      ],
      ton,
    };
  }));
  return {
    titel: offen.length ? `${offen.length} Kosten-Zuordnung${offen.length === 1 ? "" : "en"} vorgeschlagen${ohneZiel.length ? ` — ${ohneZiel.length} ohne Baustelle` : " — zur Bestätigung"}` : "Alle Kostenpositionen sind zugeordnet",
    ruhig: !offen.length,
    ruhigText: "Alle Kostenpositionen sind zugeordnet",
    ruhigSub: "Kein Vorschlag wartet auf eine Entscheidung.",
    sub: "Der Vorschlag folgt dem eingestellten Kostenmodell: direkt auf die genannte Baustelle, sonst in die Umlage. Entschieden wird in der Liste „Vorschläge“ auf dieser Seite.",
    zahlen: [
      { n: offen.length, text: "Vorschläge offen", ton: offen.length ? "orange" : "ok" },
      { n: ohneZiel.length, text: "ohne Baustelle", ton: ohneZiel.length ? "rot" : "ok" },
      { n: eur0(fest), text: "Festbeträge offen", ton: "info" },
    ],
    zeilen,
    listeLabel: "Offene Vorschläge",
  };
}

// ------------------------------------------------------------------------------------------------
//  2) statkosten / kosten — « Kosten je Baustelle, gemessen und vorhergesagt. »
// ------------------------------------------------------------------------------------------------
/** Les positions directes derrière les lignes de la Rentabilität (`herkunft`), sans Lohn ni estimation. */
export function postenAusHerkunft(zeilen = [], kp = null) {   // `kp` : die Position dazu (geldTeile1224.js)
  const out = [];
  for (const z of Array.isArray(zeilen) ? zeilen : []) for (const h of (z && z.herkunft) || []) {
    if (!h || h.quelle === "schaetzung" || LOHN.test(String(h.kategorie || "")) || LOHN.test(String(h.spalte || ""))) continue;
    out.push({ baustelle: z.baustelle, datum: iso(h.datum), betrag: zahl(h.betrag), ...(kp ? kp(h) : {}) });
  }
  return out;
}
/** Les positions de la Verwaltung qui nomment leur Baustelle (sans Lohn). */
export function postenAusVerwaltung(kostenPositionen = [], kp = null) {
  return (Array.isArray(kostenPositionen) ? kostenPositionen : [])
    .filter((k) => k && String(k.baustelle || "").trim() && !LOHN.test(String(k.kategorie || "")) && !k.geloescht)
    .map((k) => ({ baustelle: String(k.baustelle).trim(), datum: iso(k.datum), betrag: zahl(k.betrag), ...(kp ? kp(k) : {}) }));
}

/**
 * Kosten je Baustelle : gemessen (positions datées [von, heute]) et vorhergesagt (Kosten je gemessenem Einsatztag ×
 * Einsatztage geplant dans les 8 semaines). `quelle` dit d'où viennent les euros, à l'écran.
 */
export function kostenBefund({ posten = [], einsaetze = [], heute = "", von = "", quelle = "Kostenpositionen" } = {}) {
  const { mess, plan } = einsatzTage(einsaetze, { von, bis: heute, heute });
  const vor14 = plusTage(heute, -14);
  const bs = new Map();
  const zeile = (b) => { if (!bs.has(b)) bs.set(b, { gem: 0, letzte: 0 }); return bs.get(b); };
  for (const p of Array.isArray(posten) ? posten : []) {
    const b = String((p && p.baustelle) || "").trim(), t = iso(p && p.datum);
    if (!b || !t || t > heute || (von && t < von)) continue;
    const r = zeile(b); r.gem += zahl(p.betrag); if (t > vor14) r.letzte += zahl(p.betrag);
  }
  for (const b of plan.keys()) zeile(b);
  const liste = [...bs].map(([b, r]) => {
    const mt = anzahl(mess, b), pt = anzahl(plan, b);
    const satz = mt && r.gem > 0 ? r.gem / mt : null;
    return { b, ...r, mt, pt, satz, prog: satz != null ? satz * pt : null };
  }).filter((x) => x.gem > 0 || x.pt > 0);
  const med = median(liste.filter((x) => x.satz != null).map((x) => x.satz));
  const genug = liste.filter((x) => x.satz != null).length >= 3;
  let auffaellig = 0;
  const zeilen = sortiert(liste.map((x) => {
    const warum = [`Gemessen ${kurz(von)}–${kurz(heute)}: ${eur0(x.gem)} an ${x.mt} Einsatztag${x.mt === 1 ? "" : "en"}.`, `Geplant: ${x.pt} Einsatztag${x.pt === 1 ? "" : "e"} in den nächsten 8 Wochen.`];
    let ton = "ok", grund;
    const luecke = !x.pt && nichtAllesGeladen(QUELLE.plan);   // MA-3 23.12 : ein nicht gelesener Plan ist nicht « 0 Tage geplant »
    if (luecke) { ton = "info"; grund = LUECKE_TEXT; warum[1] = LUECKE_TEXT; }
    else if (x.satz != null && x.pt > 0 && genug && med > 0 && x.satz > 2 * med) { ton = "rot"; grund = `${eur0(x.satz)} je Einsatztag — mehr als doppelt so viel wie der Schnitt (${eur0(med)})`; }
    else if (x.letzte > 0 && x.pt === 0) { ton = "orange"; grund = `Kosten laufen weiter (${eur0(x.letzte)} in 14 Tagen), aber kein Einsatztag geplant`; }
    else if (x.pt > 0 && x.satz == null) { ton = "info"; grund = x.gem > 0 ? "Kosten ohne gemessenen Einsatztag — keine Prognose" : "Noch keine Kosten gebucht — Kosten mit dieser Baustelle erfassen, dann kommt die Prognose"; }
    else if (x.satz != null) grund = `Prognose aus ${eur0(x.satz)} je Einsatztag × ${x.pt} ${x.pt === 1 ? "geplanter Tag" : "geplante Tage"}`;
    else grund = "Kein Einsatztag geplant — keine Prognose";
    if (ton === "rot" || ton === "orange") auffaellig += 1;
    return {
      key: x.b, _w: x.prog || x.gem, tag: luecke ? "–" : String(x.pt), klein: x.pt === 1 ? "Tag geplant" : "Tage geplant", wer: x.b,
      was: `gemessen ${eur0(x.gem)} · ${x.prog != null ? `Prognose ${eur0(x.prog)}` : x.gem > 0 ? "Prognose braucht einen Einsatztag" : "noch keine Kosten eingetragen"}`, grund, warum, ton,
    };
  }));
  const gem = liste.reduce((s, x) => s + x.gem, 0), prog = liste.reduce((s, x) => s + (x.prog || 0), 0);
  // C2 23.12 : keine Baustelle mit Prognose = « noch nicht möglich », kein falsches « 0 € » (dieselben Worte wie fzKostenBefund)
  const geplant = liste.filter((x) => x.pt > 0), mitProg = geplant.filter((x) => x.prog != null).length, ohneProg = geplant.length > 0 && !mitProg;
  const teilProg = mitProg > 0 && mitProg < geplant.length ? ` (${mitProg} von ${geplant.length} Baustellen)` : "";
  return {
    titel: auffaellig ? `${auffaellig} Baustelle${auffaellig === 1 ? "" : "n"} mit auffälligen Kosten` : `Kosten je Baustelle: ${eur0(gem)} gemessen, ${ohneProg ? "Prognose noch nicht möglich" : `${eur0(prog)} vorhergesagt${teilProg}`}`,
    ruhig: !liste.length,
    ruhigText: "Keine Kosten mit Baustelle gemessen und kein Einsatztag geplant",
    ruhigSub: "Sobald eine Position eine Baustelle nennt, erscheint hier ihre Prognose.",
    sub: `Gemessen ${kurz(von)}–${kurz(heute)} (${quelle}). Prognose aus den gemessenen Kosten je Einsatztag × den geplanten Einsatztagen der nächsten 8 Wochen.`,
    zahlen: [
      { n: eur0(gem), text: "gemessen", ton: "info" },
      { n: ohneProg ? "–" : eur0(prog), text: ohneProg ? "Prognose 8 Wochen: noch keine Kosten eingetragen" : `Prognose 8 Wochen${teilProg}`, ton: "info" },
      { n: auffaellig, text: "auffällig", ton: auffaellig ? "rot" : "ok" },
    ],
    zeilen,
    listeLabel: "Baustellen nach Prognose",
  };
}

// ------------------------------------------------------------------------------------------------
//  3) rentab — « Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt. »
// ------------------------------------------------------------------------------------------------
/** Les Kosten d'une ligne jusqu'à `bis` (jours de `kostenJeTag`, sans jour compris). */
export function kostenBis(z, bis) {
  const k = (z && z.kostenJeTag) || null;
  if (!k) return zahl(z && z.kosten);
  return Object.entries(k).reduce((s, [t, b]) => (!t || t <= bis ? s + zahl(b) : s), 0);
}

/** 23.12.2026 — la somme du travail déposée par période (`mitLohnkosten`) entre dans `kosten`, pas dans `kostenJeTag` : « gemessen » l'oubliait
 *  et montrait un gain là où « Defizite » dit une perte. Le reste sans jour compte ici sous "" (même invariant que `kostenBewegungen`, statistik/wirtschaft.js).
 *  Une seule règle pour deux appelants : le Planspiel (ville-module-ln-geld) et le Controlling (GeldZwilling.jsx, clé fix:controlling_jahreslohn_1223). */
export function mitSummeOhneTag(z) {
  if (!z || !z.kostenJeTag) return z;
  const ct = (x) => Math.round(zahl(x) * 100), rest = ct(z.kosten) - Object.values(z.kostenJeTag).reduce((s, x) => s + ct(x), 0);
  return rest ? { ...z, kostenJeTag: { ...z.kostenJeTag, "": (ct(z.kostenJeTag[""]) + rest) / 100 } } : z;
}

export function wirtschaftBefund({ zeilen = [], einsaetze = [], heute = "", von = "", bis = "", ohneLohn = false, zeitWort = "im gewählten Zeitraum" } = {}) {
  const ende = bis && bis < heute ? bis : heute, stand = ende < heute ? `bis ${kurz(ende)}` : "bis heute";   // le tableau de la Rentabilität dit « mit Plan » : deux montants, deux noms
  const { mess, plan } = einsatzTage(einsaetze, { von, bis: ende, heute });
  let minus = 0, gemGewinn = 0, progGewinn = 0; const ohneX = ohneAus(ohneLohn ? (zeilen || []).map((z) => (z && z.ohne ? { ...z, ohne: z.ohne.filter((k) => k !== "lohn") } : z)) : zeilen), ohne = ohneText(ohneX), mitOhne = (s) => (ohne ? `${s}, ${ohne}` : s);   // 24.12. : eine nicht gelesene Kostenquelle ist keine 0
  const rows = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.baustelle && z.baustelle !== "—").map((z) => {
    const b = z.baustelle, mt = anzahl(mess, b), pt = anzahl(plan, b);
    const kosten = kostenBis(z, ende), erloes = zahl(z.erloes);
    const kSatz = mt ? kosten / mt : null, eSatz = mt ? erloes / mt : null;
    const prog = mt && erloes > 0 ? (eSatz - kSatz) * pt : null;
    const progMarge = mt && erloes > 0 ? Math.round(((eSatz - kSatz) / eSatz) * 1000) / 10 : null;
    if (!z.lohnkostenFehlen && erloes > 0) gemGewinn += erloes - kosten;
    if (prog != null && !z.lohnkostenFehlen) progGewinn += prog;
    let ton = "ok", grund;
    const luecke = !pt && nichtAllesGeladen(QUELLE.plan), offen = erloes <= 0 && zahlenUngewiss();   // MA-3 23.12 : nicht gelesen ist nicht « 0 € », nicht « kein Erlös »
    if (luecke || offen) { ton = "info"; grund = LUECKE_TEXT; }
    else if (pt > 0 && prog != null && prog < 0 && !z.lohnkostenFehlen) { ton = "rot"; minus += 1; grund = `Prognose: ${eur0(prog)} in 8 Wochen (${pt} ${pt === 1 ? "geplanter Tag" : "geplante Tage"})`; }
    else if (pt > 0 && erloes <= 0 && kosten > 0) { ton = "orange"; grund = "Kosten laufen, kein Erlös zugeordnet — keine Prognose"; }
    else if (pt > 0 && z.lohnkostenFehlen) { ton = "info"; grund = "Lohn nicht hinterlegt — Prognose wäre zu hoch"; }
    else if (pt > 0 && !mt) { ton = "info"; grund = "Noch kein Einsatztag gelaufen — die Prognose kommt nach dem ersten"; }
    else if (prog != null) grund = `Prognose ${eur0(prog)} · Marge ${prozent(progMarge)}`;
    else grund = pt ? "Keine Prognose" : "Kein Einsatztag geplant";
    return {
      key: b, _w: Math.abs(prog || 0), tag: luecke ? "–" : String(pt), klein: pt === 1 ? "Tag geplant" : "Tage geplant", wer: b,
      was: (erloes > 0 ? `${stand}: ${eur0(erloes - kosten)} · Marge ${prozent(((erloes - kosten) / erloes) * 100)}` : offen ? `${stand}: noch nicht vollständig gelesen` : `${stand}: Kosten ${eur0(kosten)}, kein Erlös`) + (z.ohne ? ` · ${ohneText(z)}` : ""),
      grund, ton,
      warum: luecke || offen ? [LUECKE_TEXT] : [
        `Gemessen bis ${kurz(ende)}: ${mt} Einsatztag${mt === 1 ? "" : "e"}, Erlös ${eur0(erloes)}, Kosten ${eur0(kosten)}${z.ohne ? ` (${ohneText(z)})` : ""}.`,
        ...(mt ? [`Je Einsatztag: Erlös ${eur0(eSatz)} − Kosten ${eur0(kSatz)}.`] : []),
        `Geplant: ${pt} Einsatztag${pt === 1 ? "" : "e"} in den nächsten 8 Wochen.`,
      ],
    };
  });
  const relevant = rows.filter((r) => r.ton !== "ok" || Number(r.tag) > 0), mitErloes = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.baustelle && z.baustelle !== "—" && zahl(z.erloes) > 0 && !z.lohnkostenFehlen).length;   // 25.12. : die Summe zählt nur diese, und sagt es
  return wirtschaftBefund1215({
    titel: minus ? `${minus} Baustelle${minus === 1 ? "" : "n"} laut Prognose im Minus` : !progGewinn && zahlenUngewiss() ? "Prognose der nächsten 8 Wochen: noch nicht vollständig gelesen" : `Prognose der nächsten 8 Wochen: ${mitOhne(`${eur0(progGewinn)} Gewinn`)}`,
    ruhig: !rows.length,
    ruhigText: `Keine Baustelle mit Aktivität ${zeitWort}`,
    sub: `Gemessen ${zeitWort} ${stand}, ohne die Schichten danach und ohne Kosten, die zu keiner Baustelle gehören. Prognose aus Erlös und Kosten je gemessenem Einsatztag × den geplanten Einsatztagen der nächsten 8 Wochen.${ohneLohn ? " Ohne Lohnkosten — dieses Profil sieht sie nicht." : ""}${ohne ? ` Gerechnet ${ohne}: ${fehltWeil(ohneX)}.` : ""}`,
    zahlen: [
      { n: eur0(gemGewinn), text: mitOhne(`Gewinn ${stand}${mitErloes && mitErloes < rows.length ? `, nur ${mitErloes} von ${rows.length} Baustellen mit Erlös` : ""}`), ton: gemGewinn < 0 ? "rot" : "info" },
      { n: eur0(progGewinn), text: mitOhne("Prognose 8 Wochen"), ton: progGewinn < 0 ? "rot" : "info" },
      { n: minus, text: mitOhne("Prognose im Minus"), ton: minus ? "rot" : "ok" },
    ],
    zeilen: sortiert(relevant.length ? relevant : rows),
    listeLabel: "Baustellen nach Prognose",
  }, (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.baustelle && z.baustelle !== "—" && zahl(z.erloes) > 0).length, rows.length);
}

// ------------------------------------------------------------------------------------------------
//  4) defizit — « Defizite mit ihrer Ursache in der Kette. »
// ------------------------------------------------------------------------------------------------
const POSTEN = [["kraftstoff", "Kraftstoff"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["kfz", "Kfz"], ["sonstigeRest", "Sonstige"], ["pauschalUmlage", "Pauschal-Umlage"]];

/** La cause d'un déficit, cherchée dans la chaîne Plan → Einsatz → Kosten → Rechnung. */
export function defizitUrsache(z, { erloesJeTag = 0, anteil = {} } = {}) {
  const tage = zahl(z.tage), eT = tage ? zahl(z.erloes) / tage : 0;
  if (erloesJeTag > 0 && tage > 0 && eT < 0.8 * erloesJeTag)
    return { glied: "Erlös", text: `Erlös je Einsatztag ${eur0(eT)} — Schnitt ${eur0(erloesJeTag)}`, warum: "Der Erlös je Tag liegt unter dem der übrigen Baustellen: Preis, LV oder nicht abgerechnete Leistung prüfen." };
  const k = zahl(z.kosten);
  let best = null;
  if (k > 0) for (const [key, label] of POSTEN) {
    const s = zahl(z[key]) / k, d = s - zahl(anteil[key]);
    if (d > 0.05 && (!best || d > best.d)) best = { key, label, s, d };
  }
  if (best) return { glied: best.label, text: `${best.label} ${pct(best.s)} der Kosten — Schnitt ${pct(anteil[best.key])}`, warum: `${best.label} trägt einen größeren Teil der Kosten als auf den übrigen Baustellen.` };
  return { glied: "Einsatz", text: "Kein Sachkosten-Posten auffällig — Einsatzstunden gegen den Erlös prüfen", warum: "Weder der Erlös je Tag noch ein Sachkosten-Posten weicht vom Schnitt ab." };
}

export function defizitBefund({ zeilen = [] } = {}) {
  const alle = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.baustelle && z.baustelle !== "—");
  const gesund = alle.filter((z) => !z.defizit && zahl(z.erloes) > 0 && zahl(z.tage) > 0);
  const erloesJeTag = gesund.length ? gesund.reduce((s, z) => s + zahl(z.erloes), 0) / gesund.reduce((s, z) => s + zahl(z.tage), 0) : 0;
  const basis = alle.filter((z) => !z.defizit && zahl(z.kosten) > 0);
  const anteil = Object.fromEntries(POSTEN.map(([key]) => [key, basis.length ? basis.reduce((s, z) => s + zahl(z[key]) / zahl(z.kosten), 0) / basis.length : 0]));
  const defizite = alle.filter((z) => z.defizit && !z.lohnkostenFehlen);
  const ohneErloes = zahlenUngewiss() ? [] : alle.filter((z) => z.erloesFehlt);   // MA-3 23.12 : nicht gelesene Rechnungen fehlen nicht
  const ohneLohn = alle.filter((z) => z.lohnkostenFehlen && zahl(z.erloes) > 0);
  const verlust = defizite.reduce((s, z) => s + zahl(z.gewinn), 0);
  const zeilenRoh = [
    ...defizite.map((z) => {
      const u = defizitUrsache(z, { erloesJeTag, anteil });
      return { key: z.baustelle, _w: -zahl(z.gewinn), tag: u.glied, klein: "Glied der Kette", wer: z.baustelle,
        was: `Verlust ${eur0(z.gewinn)}${z.marge != null ? ` · Marge ${prozent(z.marge)}` : ""}`, grund: `Ursache: ${u.text}`,
        warum: [u.warum, "Kette: Plan → Einsatz → Kosten → Rechnung."], ton: "rot" };
    }),
    ...ohneErloes.map((z) => ({ key: `e|${z.baustelle}`, _w: zahl(z.kosten), tag: "Rechnung", klein: "Glied der Kette", wer: z.baustelle,
      was: `Kosten ${eur0(z.kosten)}, kein Erlös`, grund: "Ursache: keine Rechnung zugeordnet — Kosten ohne Erlös",
      warum: ["Ohne Erlös ist die Baustelle nicht im Minus, sondern unvollständig: die Rechnung fehlt in der Kette."], ton: "orange" })),
    ...ohneLohn.map((z) => ({ key: `l|${z.baustelle}`, _w: 0, tag: "Lohn", klein: "Glied der Kette", wer: z.baustelle,
      was: "Lohn nicht hinterlegt", grund: "Ursache offen: ohne Lohn lässt sich ein Defizit nicht bewerten",
      warum: ["Für diese Baustelle ist kein Lohn hinterlegt — Gewinn und Marge wären zu hoch."], ton: "info" })),
  ];
  return defizitBefund1215({
    titel: defizite.length ? `${defizite.length} Baustelle${defizite.length === 1 ? "" : "n"} im Minus — mit Ursache in der Kette` : ohneErloes.length ? `Kein Defizit — ${ohneErloes.length} Baustelle${ohneErloes.length === 1 ? "" : "n"} ohne Erlös` : "Keine Baustelle im Minus",
    ruhig: !zeilenRoh.length,
    ruhigText: "Keine Baustelle im Minus im gewählten Zeitraum",
    ruhigSub: "Jede Baustelle mit Kosten hat auch ihren Erlös.",
    sub: "Die Ursache wird in der Kette Plan → Einsatz → Kosten → Rechnung gesucht: zuerst der Erlös je Einsatztag, dann der Kostenposten, der über dem Schnitt der übrigen Baustellen liegt.",
    zahlen: [
      { n: defizite.length, text: "im Minus", ton: defizite.length ? "rot" : "ok" },
      { n: eur0(Math.abs(verlust)), text: "Verlust gesamt", ton: verlust < 0 ? "rot" : "ok" },
      { n: ohneErloes.length, text: "Erlös fehlt", ton: ohneErloes.length ? "orange" : "ok" },
    ],
    zeilen: sortiert(zeilenRoh),
    listeLabel: "Defizite mit Ursache",
  }, alle.filter((z) => zahl(z.erloes) > 0).length, ohneErloes.length);
}
