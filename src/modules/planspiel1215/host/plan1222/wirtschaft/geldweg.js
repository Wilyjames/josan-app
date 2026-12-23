// ============================================================
//  PLANSPIEL · WIRTSCHAFT P2 (compte 4, 22.12.2026 ; AU-4.2k) — LE CHEMIN DE L'ARGENT, UN BÂTIMENT DE SIX PIÈCES :
//  Vertrag → Geplant → Gebunden → Erbracht → Abweichung → Bilanz (contrat lesen/innen/modell1222/_vertrag.js). PUR.
//  Une carte de projet (wirtschaftModell1222.js) se tient une fois dans chaque pièce, avec SON montant ou le nom de ce qui manque ; sa
//  fiche montre ses six étapes à la suite. Aucun montant recalculé ici : Kosten, Erlös, Budget et Defizit viennent des cartes, Gebunden de
//  gebunden.js. Une pièce n'additionne que les montants connus et dit combien manquent. Le mot « Defizit » : seulement du verdict de l'app.
// ============================================================
import { euro, deDatum } from "../../../lesen/innen/modell1222/domaenen/_w3.js";
import { stundenDe } from "../../../../projekte/projektPremium.js";
import { NICHT_ERFASST } from "./gebunden.js";

export const RAEUME = Object.freeze([
  { id: "vertrag", name: "Vertrag", moebel: "akten", text: "Hier steht, was der Kunde bestellt hat: Leistungsverzeichnis und genehmigte Nachträge.", frage: "Was ist vereinbart?" },
  { id: "geplant", name: "Geplant", moebel: "tafel", text: "Hier steht das Budget des Projekts und die geplanten Stunden.", frage: "Was soll es kosten?" },
  { id: "gebunden", name: "Gebunden", moebel: "regal", text: "Hier steht, was schon fest zugesagt ist, aber noch nicht in den Kosten: Mieten bis zum Ende des Vertrags.", frage: "Was ist schon versprochen?" },
  { id: "erbracht", name: "Erbracht", moebel: "fach", text: "Hier steht, was das Projekt bisher gekostet hat und welche Leistung nachgewiesen ist.", frage: "Was ist getan und bezahlt?" },
  { id: "abweichung", name: "Abweichung", moebel: "pult", text: "Hier werden Kosten und Budget verglichen, einmal bis heute und einmal mit allem, was gebunden ist.", frage: "Wo weichen wir ab?" },
  { id: "bilanz", name: "Bilanz", moebel: "tresor", text: "Hier steht das Ergebnis: Erlös minus Kosten.", frage: "Was bleibt übrig?" },
].map(Object.freeze));

const liste = (x) => (Array.isArray(x) ? x : []);
const key = (v) => String(v ?? "").trim().toLowerCase();
const ct = (n) => Math.round((+n || 0) * 100);
const R = (n) => Math.round(n * 100) / 100;
const WEG = { ok: "ja", offen: "offen", blockiert: "nein", ohne: "ng" };
const viele = (n, e, m) => `${n.toLocaleString("de-DE")} ${n === 1 ? e : m}`;

/** Ce qui est engagé pour une carte : { betrag (connu), posten, offen } ; une Baustelle partagée appartient à SA carte, pas au projet. */
export function gebundenFuer(k, G) {
  const geteilt = new Set(liste(k.geteilt).map(key)), orte = new Set([...liste(k.projektBaustellen), ...liste(k.baustellen)].map(key).filter((b) => b && !geteilt.has(b)));
  const hier = (p) => p.baustelle && orte.has(key(p.baustelle)), posten = G.posten.filter(hier);
  return { betrag: posten.reduce((s, p) => s + ct(p.betrag), 0) / 100, posten, offen: G.offen.filter(hier) };
}

/** Les six étapes d'une carte : { id, betrag | null, kurz, zustand, grund, fehlt: [mots], getan } */
export function stufenVon(k, G, quellen = {}) {
  const v = k.vertrag, K = k.kosten, B = k.budget && k.budget.soll > 0 ? k.budget : null, g = G ? gebundenFuer(k, G) : null, gNg = G ? G.nichtGelesen : ["Unterkunft", "Material"], projekt = k.art === "projekt";
  const s = [], dazu = (id, o) => s.push({ id, betrag: null, fehlt: [], getan: null, grund: o.kurz, ...o });
  // ① Vertrag
  if (!projekt) dazu("vertrag", { zustand: "offen", kurz: k.projekte > 1 ? "Projekt unklar" : "Kein Projekt", grund: k.projekte > 1 ? `Diese Baustelle gehört zu ${k.projekte} Projekten` : "Für diese Baustelle ist kein Projekt angelegt", fehlt: ["Projekt mit Vertrag"] });
  else if (!v || v.gesamt == null) dazu("vertrag", { zustand: "ohne", kurz: "nicht gelesen", fehlt: ["Vertrag: nicht gelesen"] });
  else if (!(v.gesamt > 0)) dazu("vertrag", { zustand: "offen", kurz: "Vertragswert fehlt", grund: "Kein Vertragswert eingetragen", fehlt: ["Vertragswert"] });
  else dazu("vertrag", { zustand: "ok", betrag: v.gesamt, kurz: euro(v.gesamt), getan: [v.lv != null && `Leistungsverzeichnis ${euro(v.lv)}, ${viele(v.positionen, "Position", "Positionen")}`, v.nachtrag > 0 && `genehmigte Nachträge ${euro(v.nachtrag)}`, k.nachtraege && k.nachtraege.offen > 0 && `noch nicht genehmigt ${euro(k.nachtraege.offen)}`].filter(Boolean).join(", ") || null });
  // ② Geplant
  const std = v && v.stundenSoll > 0 ? `${stundenDe(v.stundenSoll)} geplant` : null;
  if (B) dazu("geplant", { zustand: "ok", betrag: B.soll, kurz: euro(B.soll), getan: [`Budget ${euro(B.soll)}`, std].filter(Boolean).join(", ") });
  else dazu("geplant", { zustand: "offen", kurz: "Budget fehlt", grund: projekt ? "Im Projekt ist kein Budget eingetragen" : "Ohne Projekt gibt es kein Budget", fehlt: ["Budget"], getan: std });
  // ③ Gebunden
  const gVoll = !!g && !gNg.length && !g.offen.length, gText = g ? g.posten.map((p) => `${p.was} bis ${deDatum(p.bis)}: ${euro(p.betrag)}`) : [];
  dazu("gebunden", { betrag: g && (g.posten.length || gVoll) ? g.betrag : null, zustand: !g || (gNg.length && !g.posten.length && !g.offen.length) ? "ohne" : gVoll ? "ok" : "offen",
    kurz: !g ? "nicht gelesen" : g.posten.length ? `${gVoll ? "" : "ab "}${euro(g.betrag)}` : g.offen.length ? `${g.offen[0].fehlt} fehlt` : gNg.length ? "nicht gelesen" : "keine Miete offen",
    grund: gVoll ? null : [...(g ? g.offen.map((o) => `${o.was}: ${o.fehlt} fehlt`) : []), ...gNg.map((n) => `${n}: nicht gelesen`)].join(". "), fehlt: [...(g ? g.offen.map((o) => `${o.fehlt} (${o.was})`) : []), ...gNg.map((n) => `${n}: nicht gelesen`)], getan: gText.join(". ") || null });
  // ④ Erbracht : les coûts, et la prestation prouvée
  const kVoll = !!K && K.betrag != null, luecken = k.urteil ? k.urteil.vollstaendigkeit.luecken.map((l) => l.text) : [], nw = !v || v.verbraucht == null ? null : v.abgerechnet ? `Nachgewiesen über Leistungsnachweis und Rechnung: ${euro(v.verbraucht)}` : `Aus dem Wochenplan: ${euro(v.verbraucht)}, noch nicht nachgewiesen`;
  const nichts = !liste(k.baustellen).length, kNg = quellen.Kosten === false;
  if (kVoll) dazu("erbracht", { zustand: "ok", betrag: K.betrag, kurz: euro(K.betrag), getan: [`Kosten ${euro(K.betrag)}`, nw].filter(Boolean).join(". ") });
  else if (K) dazu("erbracht", { zustand: "offen", kurz: `ab ${euro(K.bekannt)}`, mindestens: K.bekannt, grund: "Die Kosten sind nicht vollständig", fehlt: luecken.length ? luecken : ["vollständige Kosten"], getan: [`Bekannt sind ${euro(K.bekannt)}`, nw].filter(Boolean).join(". ") });
  else dazu("erbracht", { zustand: "ohne", kurz: liste(k.geteilt).length ? "nicht zuzuordnen" : kNg ? "nicht gelesen" : nichts ? "noch nichts gebucht" : "nicht gelesen", fehlt: liste(k.geteilt).length ? luecken : kNg ? ["Kosten: nicht gelesen"] : [], getan: nw });
  // ⑤ Abweichung : aujourd'hui, puis avec ce qui est engagé
  const heute = B && kVoll ? R(K.betrag - B.soll) : null, mit = heute != null && gVoll ? R(heute + g.betrag) : null, urteil = mit != null ? mit : heute;
  const wort = (n) => (n > 0 ? `${euro(n)} über Budget` : `${euro(-n)} frei`);
  // des coûts incomplets peuvent DÉJÀ dépasser le budget : c'est sûr, et dit « mindestens »
  const schonUeber = B && K && !kVoll && K.bekannt > B.soll ? R(K.bekannt - B.soll) : null;
  if (heute != null) dazu("abweichung", { zustand: urteil > 0 ? "blockiert" : "ok", betrag: urteil, kurz: urteil > 0 ? `${euro(urteil)} zu viel` : wort(urteil), grund: urteil > 0 ? (heute > 0 ? wort(heute) : `Mit allem, was gebunden ist: ${wort(mit)}`) : null, getan: [`Bis heute: ${wort(heute)}`, mit != null ? `mit Gebundenem: ${wort(mit)}` : "mit Gebundenem: nicht berechenbar"].join(", "), fehlt: mit == null ? ["alles, was gebunden ist"] : [] });
  else if (schonUeber != null) dazu("abweichung", { zustand: "blockiert", kurz: `ab ${euro(schonUeber)} zu viel`, grund: `Schon die bekannten Kosten liegen ${euro(schonUeber)} über dem Budget`, getan: `Bis heute: mindestens ${euro(schonUeber)} über Budget`, fehlt: ["vollständige Kosten"] });
  else dazu("abweichung", { zustand: !K && !B ? "ohne" : "offen", kurz: "nicht berechenbar", grund: "Kosten und Budget lassen sich nicht vergleichen", fehlt: [!B && "Budget", !kVoll && "vollständige Kosten"].filter(Boolean) });
  // ⑥ Bilanz : le verdict de l'app
  const U = k.urteil, e = k.erloes, eText = e ? `Erlös ${euro(e.betrag)} (${e.basis === "fakturiert" ? "gestellte Rechnungen" : "eingegangenes Geld"})` : null;
  if (!U) dazu("bilanz", { zustand: "ohne", kurz: "noch nichts gebucht", fehlt: [], getan: eText });
  else dazu("bilanz", { zustand: U.urteil === "defizit_bestaetigt" ? "blockiert" : U.urteil === "kein_defizit" && k.ergebnis != null ? "ok" : "offen", betrag: k.ergebnis, kurz: k.ergebnis != null ? euro(k.ergebnis) : "Ergebnis unbekannt", grund: [U.wort, k.ergebnis != null && euro(k.ergebnis)].filter(Boolean).join(": "), fehlt: luecken, getan: eText });
  return s;
}

const NAME = Object.fromEntries(RAEUME.map((r) => [r.id, r.name]));
function objekteVon(k, G, quellen, geste) {
  const S = stufenVon(k, G, quellen), weg = S.map((s) => ({ name: NAME[s.id], zustand: WEG[s.zustand], text: s.kurz })), ids = S.map((s) => `${s.id}:${k.id}`), S1 = (id) => S.find((s) => s.id === id), nr = Object.fromEntries(S.map((s) => [s.id, s]));
  return S.map((s) => ({
    id: `${s.id}:${k.id}`, art: k.art === "projekt" ? "projekt" : "baustelle", name: `${NAME[s.id]}: ${k.titel}`, schild: k.titel, stufe: s.id, zustand: s.zustand, kurz: s.kurz, unter: `${NAME[s.id]} · ${s.kurz}`, grund: s.grund || s.kurz,
    verantwortlich: s.zustand === "ok" || s.zustand === "ohne" ? null : s.id === "bilanz" || s.id === "abweichung" ? "Geschäftsführung" : s.id === "erbracht" ? "Statistik und Rechnung" : "Projektleitung", frist: null, stunden: null, links: ids.filter((x) => x !== `${s.id}:${k.id}`), tuer: null, bild: {}, anzahl: 1, weg, betrag: s.betrag,
    bedingungen: s.fehlt.map((t, i) => ({ id: `f${i}`, name: t, zustand: /nicht gelesen/.test(t) ? "ohne" : "offen" })),
    fuenf: { geplant: [S1("vertrag").betrag != null && `Vertrag ${nr.vertrag.kurz}`, nr.geplant.betrag != null && `Budget ${nr.geplant.kurz}`].filter(Boolean).join(", ") || "Vertragswert und Budget fehlen", getan: s.getan || (s.id === "abweichung" || s.id === "bilanz" ? "Noch nicht berechenbar" : "Noch nichts"), beweise: S1("erbracht").getan || "Noch keine", fehlt: s.fehlt.join(". ") || "Nichts" },
    gesten: s.zustand === "ok" ? [] : [geste(s.id, k)].filter(Boolean), inhalte: [] }));
}

/** Le bâtiment. `bild` : wirtschaftBild ; `G` : gebundenLesen ou null ; `geste(stufe, karte)` : l'écran où agir, ou null. */
export function geldwegModell({ bild, G = null, geste = () => null }) {
  const karten = [...liste(bild.projekte), ...liste(bild.ohneProjekt)], objekte = karten.flatMap((k) => objekteVon(k, G, bild.quellen || {}, geste));
  // ce qui est engagé sans carte (aucune Baustelle nommée, ou une Baustelle encore sans rien) : montré, jamais perdu
  if (G) {
    const zu = new Set(karten.flatMap((k) => { const g = gebundenFuer(k, G); return [...g.posten, ...g.offen]; })), p = G.posten.filter((x) => !zu.has(x)), o = G.offen.filter((x) => !zu.has(x)), betrag = p.reduce((s, x) => s + ct(x.betrag), 0) / 100;
    if (p.length || o.length) objekte.push({ id: "gebunden:rest", art: "beleg", name: "Gebunden: ohne Projekt", schild: "Ohne Projekt", stufe: "gebunden", zustand: "offen", kurz: p.length ? euro(betrag) : `${o[0].fehlt} fehlt`, unter: "Gebunden, keinem Projekt zugeordnet", grund: "Keinem Projekt zugeordnet", verantwortlich: "Statistik und Rechnung", frist: null, stunden: null, links: [], tuer: null, bild: {}, anzahl: 1, weg: null, betrag: p.length ? betrag : null, bedingungen: [], gesten: [],
      fuenf: { geplant: "Kein Projekt", getan: p.map((x) => `${x.was} bis ${deDatum(x.bis)}: ${euro(x.betrag)}`).join(". ") || "Noch nichts", beweise: "Mietvertrag", fehlt: ["Zuordnung zu einem Projekt", ...o.map((x) => `${x.fehlt} (${x.was})`)].join(". ") }, inhalte: [] });
  }
  const gelesen = Array.isArray(bild.projekte);
  const stufen = RAEUME.map((r) => {
    const l = objekte.filter((o) => o.stufe === r.id), mit = l.filter((o) => o.betrag != null), ohne = l.length - mit.length, summe = mit.reduce((s, o) => s + ct(o.betrag), 0) / 100;
    const zuViel = r.id === "abweichung" ? l.filter((o) => o.zustand === "blockiert").length : 0, betrag = !mit.length ? (zuViel ? `${zuViel} über Budget` : null) : r.id === "abweichung" ? (summe > 0 ? `${euro(summe)} über Budget` : `${euro(-summe)} frei`) : euro(summe);
    return { ...r, zeile: !l.length ? (gelesen ? "noch kein Projekt" : "nicht gelesen") : [betrag, ohne - (mit.length ? 0 : zuViel) > 0 && (betrag ? `${ohne - (mit.length ? 0 : zuViel)} ohne Betrag` : viele(ohne, "Projekt ohne Betrag", "ohne Betrag"))].filter(Boolean).join(", "), leer: gelesen ? "noch kein Projekt" : "nicht gelesen", leerSatz: gelesen ? "Noch ist kein Projekt angelegt." : "Die Projekte wurden nicht gelesen.",
      inhalte: r.id === "gebunden" ? [{ id: "ng", art: "sonst", name: NICHT_ERFASST, stand: "in der App nicht erfasst" }, { id: "tank", art: "sonst", name: "Genehmigtes Tankgeld", stand: "steht schon in den Kosten" }] : [] };
  });
  const z = (id, w) => objekte.filter((o) => o.stufe === id && o.zustand === w).length, ueber = z("abweichung", "blockiert"), minus = z("bilanz", "blockiert"), unbekannt = objekte.filter((o) => o.stufe === "bilanz" && o.betrag == null).length;
  const J = liste(bild.jahre), jahre = J.length > 1 ? `${J[0]} bis ${J[J.length - 1]}` : J[0] || null;   // l'intérieur voisin compte le mois montré : sans la période, deux chiffres justes se contredisent
  const teile = [minus && `${viele(minus, "Defizit", "Defizite")} bestätigt`, ueber && `${ueber} über Budget`, unbekannt && `${viele(unbekannt, "Ergebnis", "Ergebnisse")} unbekannt`].filter(Boolean);
  return { frage: "Wo steht unser Geld?", antwort: !gelesen ? "Die Projekte sind nicht gelesen" : !karten.length ? "Noch kein Projekt" : teile.join(", ") || "Alle Projekte im Rahmen", detail: karten.length ? `${viele(liste(bild.projekte).length, "Projekt", "Projekte")}${liste(bild.ohneProjekt).length ? `, ${viele(liste(bild.ohneProjekt).length, "Baustelle", "Baustellen")} ohne eigenes Projekt` : ""}${jahre ? `. Kosten und Erlös aus ${jahre} zusammen, nicht nur aus diesem Monat` : ""}` : null,
    achse: { art: "fluss", stufen }, objekte, nichtGelesen: [...Object.entries(bild.quellen || {}).filter(([, ok]) => !ok).map(([n]) => n), ...(G ? G.nichtGelesen : ["Gebundenes"])], nichtFrei: [], ohneZahl: [{ name: NICHT_ERFASST, grund: "in der App nicht erfasst" }] };
}
