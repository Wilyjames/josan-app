// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LE BÂTIMENT des domaines Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft et Material
//  (CONTRAT-INNEN-1222, précision du Chef 09:08Z). Module PUR. La même forme que les domaines W1 (_raeume.js) et W3 (_w3.js) :
//   · achse.stufen = les pièces dans l'ordre du travail { id, name, raum: { name, moebel, wort }, leer } ; `leer` = pourquoi la pièce est
//     vide, ou ce qui n'est pas lu ; null si elle est occupée ;
//   · achse.gaenge = les couloirs { von, nach, art: weiter | direkt | zurueck, name? } ; eingang / ausgang = les bâtiments voisins ;
//   · objekt.tuer = { nach, name, grund, wer } : la porte fermée devant laquelle un objet BLOQUÉ est arrêté ; sinon null ;
//   · inhalte = les Abläufe, les signaux et les gestes de l'intérieur d'aujourd'hui, chacun dans la pièce de son étape.
//  Un plan : { raeume: [{ id, name, moebel, wort, leer, quellen }], tuer, zurueck, eingang, ausgang, ablauf, signal } ; `quellen` = les mots de
//  `nichtGelesen` qui rendent la pièce aveugle ; `ablauf` et `signal` = [[motif, pièce]…], le dernier motif prend tout.
//  Pour le dessin du socle (_vertrag.js, bild/) : stufen[].moebel et text, objekt.kurz (la deuxième ligne de l'étiquette : la première
//  condition qui arrête), objekt.fragen (les cinq questions, plus les nuits, les places, la semaine et ce qui est posé chez l'objet), antwort.
//  Meubles nommés : schalter, schreibtisch, besprechung, tafel, regal, tresor, postfach, pult, bett, parkplatz.
// ============================================================
import { txt, liste, istObj } from "./_hilfeW2.js";
import { istStueck } from "./_belegeW2.js";

/** Le meuble nommé → celui que le socle sait dessiner. */
const FORM = Object.freeze({ schalter: "schalter", schreibtisch: "buero", besprechung: "buero", tafel: "tafel", regal: "regal", tresor: "akten", postfach: "akten", pult: "telefon", bett: "betten", parkplatz: "hof" });
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const HOECHSTENS = 12;   // au-delà, le nombre ; la liste entière reste sous « Alle bisherigen Angaben »
const tagDe = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;
const mitNamen = (l) => (l.length ? `: ${l.join(", ")}` : "");
const PLATZ = Object.freeze({ fahrer: "Fahrer", leer: "Fahrer fehlt", zugesagt: "zugesagt", wartet: "Mitfahrer", frei: "frei", zuviel: "zu viel", abwesend: "abwesend" });
/** Les questions de la fiche : les cinq du contrat, puis ce que seul cet objet sait dire. */
function fragenVon(o, id) {
  const f = o.fuenf, gruppe = id.startsWith("bestand:"), aus = gruppe ? [] : [["Was ist geplant?", f.geplant], ["Was ist erledigt?", f.getan], ["Welche Nachweise gibt es?", f.beweise], ["Was fehlt?", f.fehlt]].map(([frage, a]) => ({ frage, antwort: [a || "nicht gelesen"] }));
  if (o.naechte) aus.push({ frage: "Welche Nächte?", antwort: o.naechte.map((n) => `${tagDe(n.tag)}: ${n.zustand === "zu" ? "nicht nutzbar" : n.zustand === "doppelt" ? "doppelt belegt" : n.zustand}${mitNamen(n.namen)}`) });
  if (o.plaetze) aus.push({ frage: "Wer sitzt wo?", antwort: o.plaetze.map((p, i) => `Platz ${i + 1}: ${PLATZ[p.zustand]}${mitNamen(p.name ? [p.name] : [])}`) });
  if (o.woche && o.woche.some((w) => w.zustand)) aus.push({ frage: "Wer fährt an welchem Tag?", antwort: o.woche.map((w) => `${tagDe(w.tag)}: ${w.name || w.zustand || "nicht gelesen"}`) });
  const T = liste(o.teile);
  if (T.length) aus.push({ frage: gruppe ? "Was steht hier?" : "Was liegt dabei?", antwort: [...T.slice(0, HOECHSTENS).map((t) => [t.name, t.grund, t.stand].filter(Boolean).join(" · ")), ...(T.length > HOECHSTENS ? [`und ${T.length - HOECHSTENS} weitere`] : [])] });
  return aus;
}
const kurzVon = (o, plan) => (o.zustand === "blockiert" || o.zustand === "offen" ? (o.zustand === "offen" && (plan.kurz || {})[o.stufe]) || (o.bedingungen.find((b) => b.zustand === o.zustand) || {}).name || null : null);
function antwortVon(objekte, nichtGelesen) {
  const n = (z) => objekte.filter((o) => o.zustand === z).length, b = n("blockiert"), f = n("offen"), offen = f ? `${f} ${f === 1 ? "Sache ist" : "Sachen sind"} noch offen` : "";
  if (!objekte.length) return nichtGelesen.length ? "Hier ist noch nicht alles gelesen" : "Hier wartet nichts";
  return b ? `An ${b} ${b === 1 ? "Stelle" : "Stellen"} geht es nicht weiter${offen && `, ${offen}`}` : offen || "Alles läuft";
}

const zahlOderNull = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const link = (v) => (/^\//.test(txt(v)) ? txt(v) : null);
const raumFuer = (tafel, id, da) => { const r = (tafel.find(([re]) => re.test(txt(id))) || [])[1]; return da.has(r) ? r : [...da][0]; };

/** Les Abläufe, signaux et gestes d'aujourd'hui, chacun une fois, dans une pièce. */
export function heutigeInhalte(alt, plan, da) {
  if (!istObj(alt) || alt.verweigert === true || !da.size) return [];
  const aus = [], ort = new Map(), dazu = (art, id, name, stufe, mehr) => aus.push({ id: `${art}:${id}`, art, name: txt(name), stufe, stand: null, anzahl: null, links: [], ziel: null, ...mehr });
  for (const a of liste(alt.ablaeufe).filter(istObj)) {
    const s = raumFuer(plan.ablauf, a.ablaufId, da), schritte = liste(a.schritte).filter(istObj);
    dazu("ablauf", txt(a.ablaufId), a.name, s, { anzahl: zahlOderNull(a.laufend), links: liste(a.objekte), schritte: schritte.map((x) => ({ nr: x.nr, name: txt(x.titel), offen: zahlOderNull(x.offen) })) });
    for (const x of schritte) if (!ort.has(txt(x.titel))) ort.set(txt(x.titel), s);
  }
  for (const g of liste(alt.signale).filter(istObj)) if (txt(g.code)) dazu("signal", txt(g.code), g.titel, raumFuer(plan.signal, g.code, da), { anzahl: zahlOderNull(g.anzahl), links: liste(g.objekte) });
  for (const g of liste(alt.gesten).filter(istObj)) if (txt(g.gesteId)) dazu("geste", txt(g.gesteId), g.titel, ort.get(txt(g.titel)) || [...da][0], { ziel: link(g.link), links: liste(g.fuer) });
  return aus;
}

/** Le modèle d'un domaine rendu comme un bâtiment. `nur` = les pièces que la personne peut ouvrir (absent : toutes). */
export function gebaeude(M, { plan, alt = null, nur = null }) {
  const T = plan.raeume.filter((r) => !nur || nur.includes(r.id)), da = new Set(T.map((r) => r.id)), name = new Map(T.map((r) => [r.id, r.name]));
  const besetzt = new Set(M.objekte.map((o) => o.stufe)), blind = new Set(M.nichtGelesen);
  const danach = (id) => { const z = (plan.tuer || {})[id]; return da.has(z) ? z : (T[T.findIndex((r) => r.id === id) + 1] || {}).id || null; };
  const stufen = T.map((r) => {
    const fehlt = r.quellen.filter((q) => blind.has(q));
    return { id: r.id, name: r.name, moebel: FORM[r.moebel], text: r.text || null, raum: { name: r.name, moebel: r.moebel, wort: r.wort }, leer: besetzt.has(r.id) ? null : fehlt.length ? `${fehlt.join(", ")}: nicht gelesen.` : r.leer };
  });
  const gaenge = [
    ...T.slice(1).map((r, i) => ({ von: T[i].id, nach: r.id, art: "weiter" })),
    ...Object.entries(plan.tuer || {}).filter(([von, nach]) => da.has(von) && da.has(nach) && T.findIndex((r) => r.id === nach) > T.findIndex((r) => r.id === von) + 1).map(([von, nach]) => ({ von, nach, art: "direkt" })),
    ...liste(plan.zurueck).filter(([von, nach]) => da.has(von) && da.has(nach)).map(([von, nach, wort]) => ({ von, nach, art: "zurueck", name: wort })),
  ];
  const objekte = M.objekte.map((o) => {
    const nach = o.zustand === "blockiert" ? danach(o.stufe) : null;
    const kurz = o.kurz || kurzVon(o, plan);
    return { ...o, kurz: plan.mitTag && o.tag ? `${TAGE[new Date(`${o.tag}T00:00:00Z`).getUTCDay()]} · ${kurz || o.grund}` : kurz, fragen: fragenVon(o, o.id), tuer: o.zustand !== "blockiert" ? null : { nach, name: nach ? `Tür zu ${name.get(nach)}` : `Ausgang zu ${plan.ausgang.name}`, grund: o.grund, wer: o.verantwortlich } };
  });
  return { ...M, antwort: antwortVon(M.objekte.filter((o) => !istStueck(o)), M.nichtGelesen), achse: { art: "fluss", stufen, gaenge }, objekte, eingang: { ...plan.eingang }, ausgang: { ...plan.ausgang }, inhalte: heutigeInhalte(alt, plan, da) };
}
/** Une pièce : son id, son nom, son meuble (forme et mot), ce qui s'y fait, ce qu'elle dit vide, les sources qui la remplissent. */
export const raum = (id, name, moebel, wort, text, leer, ...quellen) => Object.freeze({ id, name, moebel, wort, text, leer, quellen: Object.freeze(quellen) });
