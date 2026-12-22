// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LE BÂTIMENT DES LIEUX SANS FICHIER À EUX (clé planspiel:innen_modell_1222) : l'Autopilot (« Eingestellt »,
//  « Getan »), les Quartiere, un Ablauf seul. PUR. Ordre de COORD2, 22.12 : « aucun ne doit rester une liste ». Rien n'est calculé : les objets sont
//  ceux de la vue d'hier, avec leur état et leurs valeurs ; ils se tiennent dans la pièce de leur état, un ordre à son pas de l'Ablauf. Les pièces
//  vont de ce qui est arrêté à ce qui va bien. La vue d'hier reste, entière, derrière « Alle bisherigen Angaben ».
// ============================================================
import { txt, liste, istObj } from "../_innen.js";
import { WERT_TEXT, label, wertText } from "../ansicht/InnenAnsicht.jsx";

const NG = "nicht gelesen", RAEUME = 9;
const ART = Object.freeze({ schicht: "schicht", fahrzeug: "fahrzeug", haus: "bett", artikel: "material", auftrag: "auftrag", schritt: "schritt", ablauf: "ablauf", bereich: "bereich", katalogzeile: "ablauf", funktion: "funktion", regler: "bereich" });
const ROT = /nicht möglich|abgelaufen|überfällig|fehlt|gesperrt|fehler|defekt|storniert/i, WARTET = /offen|wartet|werkstatt|zu bestätigen|knapp|teilweise|fällig|vorschlag|einspruchsfrist|nicht belegt/i, OHNE = /nicht (gelesen|gemessen)|inaktiv/i;
/** « Stopp: teilweise gestoppt » → « teilweise gestoppt ». */
const wort = (o) => txt(o.zustandText || o.zustand).replace(/^[^:]{1,20}: /, "").replace(/ \(.*\)$/, "").replace(/^1 Auftrag\/Aufträge/, "1 Auftrag").replace("Auftrag/Aufträge", "Aufträge") || NG;
const gross = (t) => t.replace(/^./, (c) => c.toUpperCase());
export function zustandVon(t) {
  if (OHNE.test(t)) return "ohne";
  if (/kein|nichts/i.test(t)) return "ok";
  if (ROT.test(t) || /(^|[^e] )gestoppt/i.test(t)) return "blockiert";
  return WARTET.test(t) ? "offen" : "ok";
}
const RANG = { blockiert: 0, offen: 1, ohne: 2, ok: 3 };
const MOEBEL = { blockiert: "schalter", offen: "buero", ohne: "fach", ok: "regal" };

function objekt(o, stufe, da) {
  const w = wort(o), z = zustandVon(w), werte = Object.entries(istObj(o.werte) ? o.werte : {}).filter(([, v]) => v != null && v !== "").map(([k, v]) => ({ id: k, name: `${label(WERT_TEXT, k)}: ${wertText(k, v)}`, zustand: v === NG ? "ohne" : "ok" }));
  const frist = istObj(o.werte) && /^\d{4}-\d{2}-\d{2}$/.test(txt(o.werte.einspruchBis)) ? wertText("tag", o.werte.einspruchBis) : null;
  return { id: txt(o.id), art: ART[o.art] || "pruefung", name: txt(o.titel) || "Eintrag", stufe, zustand: z, grund: gross(w), kurz: w, unter: null, bild: {}, verantwortlich: istObj(o.werte) && o.werte.traeger && o.werte.traeger !== NG ? wertText("traeger", o.werte.traeger) : ART[o.art] === "bereich" ? "Geschäftsführung" : null, frist, stunden: null, links: liste(o.nachbarn).filter((x) => da.has(x)), bedingungen: werte, gesten: [],
    fuenf: { geplant: null, getan: o.stand && o.stand !== NG ? `Stand: ${wertText("tag", o.stand)}` : null, beweise: null, fehlt: z === "ok" ? "Nichts" : gross(w) } };
}
const mitNachbarn = (innen) => { const m = new Map(); for (const l of liste(innen.links)) if (istObj(l)) for (const [a, b] of [[l.von, l.nach], [l.nach, l.von]]) m.set(a, [...(m.get(a) || []), b]); return liste(innen.objekte).filter((o) => istObj(o) && txt(o.id)).map((o) => ({ ...o, nachbarn: m.get(o.id) || [] })); };
const inhalteVon = (innen, stufe) => [["ablauf", innen.ablaeufe], ["signal", innen.signale], ["geste", innen.gesten]].flatMap(([art, l]) => liste(l).filter(istObj).map((x, i) => ({ id: `${art}:${txt(x.id || x.code || x.ablaufId || x.gesteId)}:${i}`, art, name: txt(x.name || x.titel), stufe, stand: null, anzahl: typeof x.anzahl === "number" ? x.anzahl : typeof x.laufend === "number" ? x.laufend : null, links: [], ziel: null }))).filter((x) => x.name);
const bauen = (titel, frage, stufen, objekte, inhalte, innen, mehr = {}) => ({ titel, frage, achse: { art: "fluss", stufen: stufen.map((s) => ({ text: null, leer: "gerade leer", ...s, inhalte: inhalte.filter((x) => x.stufe === s.id) })) }, objekte, inhalte,
  nichtGelesen: [...new Set(liste(innen.nichtGelesen).map((x) => (typeof x === "string" ? x : txt(x && x.text))).map((t) => t.replace(/[:]? ?nicht gelesen.*$/i, "").replace(/\.$/, "")).filter(Boolean))], ...mehr });

/** Un Ablauf : ses pas sont les pièces ; ce qui attend se tient à son pas. */
function ablaufWeg(innen) {
  const alle = mitNachbarn(innen), S = alle.filter((o) => o.art === "schritt"); if (!S.length) return null;
  const da = new Set(alle.map((o) => o.id)), gehoert = new Map(liste(innen.links).filter((l) => l && l.art === "schritt").map((l) => [l.von, l.nach]));
  const stufen = S.map((s, i) => ({ id: `raum:${s.id}`, name: s.titel.replace(/^\d+\. /, ""), moebel: ["buero", "schalter", "runde", "akten"][i % 4], leer: s.zustand === NG ? "Stand nicht gelesen" : "kein Auftrag offen", text: istObj(s.werte) && s.werte.traeger && s.werte.traeger !== NG ? `Macht: ${wertText("traeger", s.werte.traeger)}.` : null }));
  const objekte = alle.filter((o) => o.art !== "woche" && o.art !== "ablauf").map((o) => { const x = objekt(o.art === "schritt" ? { ...o, titel: o.titel.replace(/^\d+\. /, "") } : o, `raum:${o.art === "schritt" ? o.id : gehoert.get(o.id) || S[0].id}`, da), s = S.find((y) => `raum:${y.id}` === x.stufe); return x.verantwortlich || !s || !istObj(s.werte) || !s.werte.traeger || s.werte.traeger === NG ? x : { ...x, verantwortlich: wertText("traeger", s.werte.traeger) }; });
  return bauen(txt(innen.titel) || "Ablauf", "Wo steht dieser Ablauf?", stufen, objekte, inhalteVon(innen, stufen[0].id), innen);
}
/** Un lieu quelconque : une pièce par état, de l'arrêté au bon ; trop d'états : une pièce par sorte d'état. */
function zustandWeg(innen, titel, frage) {
  const alle = mitNachbarn(innen), da = new Set(alle.map((o) => o.id)), je = new Map(), grob = new Set(alle.map(wort)).size > RAEUME;
  const GROB = { blockiert: "Kommt nicht weiter", offen: "Noch offen", ohne: "Ohne Stand", ok: "In Ordnung" };
  for (const o of alle) { const w = wort(o), z = zustandVon(w), name = grob ? GROB[z] : gross(w); if (!je.has(name)) je.set(name, z); }
  const stufen = [...je].sort((a, b) => RANG[a[1]] - RANG[b[1]] || a[0].localeCompare(b[0], "de")).map(([name, z]) => ({ id: `raum:${name}`, name, moebel: MOEBEL[z] }));
  if (!stufen.length) stufen.push({ id: "raum:leer", name: titel, moebel: "buero", leer: liste(innen.nichtGelesen).length ? "Stand nicht gelesen" : "gerade leer" });
  const objekte = alle.map((o) => { const w = wort(o); return objekt(o, `raum:${grob ? GROB[zustandVon(w)] : gross(w)}`, da); });
  return bauen(titel, frage, stufen, objekte, inhalteVon(innen, stufen[0].id), innen);
}
/** L'ensemble (Autopilot, Quartiere) : une pièce par quartier, avec tout ce qui s'y tient. */
function quartiereWeg(R, titel, frage) {
  const Q = liste(R.quartiere).filter((q) => istObj(q) && q.darf !== false && istObj(q.innen) && !q.innen.verweigert); if (!Q.length) return null;
  const moebel = ["tafel", "hof", "betten", "regal", "akten", "fach"], stufen = Q.map((q, i) => ({ id: `raum:${q.id}`, name: q.titel, moebel: moebel[i % moebel.length], leer: q.fehlt ? "Stand nicht gelesen" : "gerade leer" }));
  const objekte = Q.flatMap((q) => { const alle = mitNachbarn(q.innen), da = new Set(alle.map((o) => o.id)); return alle.map((o) => ({ ...objekt(o, `raum:${q.id}`, da) })); });
  return bauen(titel, frage, stufen, objekte, Q.flatMap((q) => inhalteVon(q.innen, `raum:${q.id}`)), { nichtGelesen: Q.flatMap((q) => liste(q.innen.nichtGelesen)) });
}
const FRAGE = { "quartier:eingestellt": "Was darf der Zwilling allein?", "quartier:getan": "Was hat der Zwilling getan?" };

/** @returns { modell1222, pfad: titre du niveau choisi ou null } ou null (rien à dessiner : la vue d'hier). */
export function allgemeinWeg(innen, { auswahl = null, filter = null } = {}) {
  if (!istObj(innen) || innen.verweigert || innen.unbekannt || innen.paie) return null;
  let M = null, wahl = null;
  if (Array.isArray(innen.quartiere)) {
    wahl = auswahl ? innen.quartiere.find((q) => q.id === auswahl) : null;
    if (wahl && (wahl.darf === false || !istObj(wahl.innen) || wahl.innen.verweigert)) return null;
    M = wahl ? zustandWeg(wahl.innen, txt(wahl.titel), FRAGE[wahl.id] || "Was steht hier an?") : quartiereWeg(innen, txt(innen.titel) || "Quartiere", innen.domaene === "zentrale" ? "Was ist eingestellt, was ist getan?" : "Steht die Woche, von Haus zu Haus?");
  } else if (innen.domaene === "ablauf") M = ablaufWeg(innen);
  if (!M || new Set(M.objekte.map((o) => o.id)).size !== M.objekte.length) return null;
  const e = istObj(filter) ? txt(filter.element) : "", start = [e, e.replace(/^ap\./, "bereich:")].find((x) => M.objekte.some((o) => o.id === x)) || null;
  const kw = istObj(innen.stand) && /^\d{4}-W\d{2}$/.test(txt(innen.stand.kw)) ? innen.stand.kw : null;
  const n = liste(innen.weiter).find((x) => istObj(x) && txt(x.id) && txt(x.titel));   // un Ablauf mène au suivant
  const nach = n ? { titel: txt(n.titel), ziel: `ablauf:${txt(n.id)}` } : innen.domaene === "quartiere" ? { titel: "Wochenplan", ziel: "innen:wochenplan" } : { titel: "Der Zwilling", ziel: "innen:zwilling" };
  return { modell1222: { ...M, start, kw, ausgang: { name: nach.titel, domaene: nach.ziel === "innen:wochenplan" ? "wochenplan" : "zwilling" }, ort: { schluessel: `${txt(innen.domaene)}:${wahl ? wahl.id : txt(innen.ablaufId)}`, titel: M.titel, von: null, nach } }, pfad: wahl ? txt(wahl.titel) : null };
}
