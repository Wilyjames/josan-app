// A4 (25.12.2026) — LE TANKBELEG À PLUSIEURS TEILE, dit à Wily ou réglé dans le Zwilling : « Gib den Beleg von Max frei » décide tous les Teile qui attendent, puis ferme le Beleg ;
//  « Gib Teil 2 … frei », « Lehn Teil 2 … ab, unscharf » n'en décident qu'un. Les mêmes portes et la même garde que l'écran (Teilbelege.jsx) : chaque pièce se regarde avant. Rien ne part vers Lexoffice.
import { txt, nein, RUECKNAHME } from "../handelnBueroHilfe.js"; import { schreiben } from "./rsLesen.js"; import { euro } from "./geldHilfe.js";

const ORD = ["erst", "zweit", "dritt", "viert", "fünft", "sechst"], TEIL = /(?:^|\s)(?:(?:de[nr]|vo[mn])\s+)?(?:teil(?:beleg)?\s*(\d{1,2})(?!\d)|(\d{1,2})\.\s*teil(?:beleg)?|(erst|zweit|dritt|viert|fünft|sechst)e[nrs]?\s+teil(?:beleg)?)(?!\p{L})(?:\s+(?=vo[mn]\s))?/iu;
/** « Teil 2 », « 2. Teil », « den zweiten Teilbeleg » → { nr, rest } ; rien de tel : nr null. */
export function teilIm(satz) { const m = TEIL.exec(txt(satz)); return m ? { nr: Number(m[1] || m[2]) || ORD.indexOf(m[3].toLowerCase()) + 1, rest: txt(satz).replace(m[0], " ").replace(/\s+/gu, " ").replace(/^((?:bitte\s+)?\p{L}+)\s+vom\s/iu, "$1 den ").trim() } : { nr: null, rest: txt(satz) }; }
export const hatTeile = (b) => Array.isArray(b && b.teile) && b.teile.length > 0;
const STAND = { eingereicht: "wartet", geprueft: "geprüft", abgelehnt: "abgelehnt" }, wartende = (b) => b.teile.filter((t) => t.status === "eingereicht"), dateien = (l) => l.flatMap((t) => t.dateien || []), merk = (b) => `teile:${b.id}`;
export const teilZeilen = (b) => b.teile.map((t, i) => [`Teil ${i + 1}`, `${t.betrag == null ? "ohne Betrag" : euro(t.betrag)}, ${STAND[t.status] || t.status}`]);

/** Ce qui serait décidé : { schritt, zeilen, offen } ou { halt }. `nr` : un seul Teil ; `frag` part quand une pièce n'est pas encore vue. */
export async function teilePlan({ b, wer, stand, nr = null, ablehnen = false, grund = null, betrag = null }) {
  const { ungesehen } = await import("../../kraftstoff/belegAnsehen1224.jsx"), zeilen = teilZeilen(b), t = nr ? b.teile[nr - 1] : null;
  if (nr && !t) return { halt: `Der Beleg von ${wer} hat nur ${b.teile.length} Teile.`, zeilen }; if (nr && t.status !== "eingereicht") return { halt: `Teil ${nr} ist schon ${STAND[t.status] || t.status}. Ändern geht beim Kraftstoff.`, zeilen };
  if (!nr && ablehnen) return { halt: `Der Beleg von ${wer} hat ${b.teile.length} Teile. Welcher Teil ist nicht in Ordnung?`, zeilen, welche: b.teile.flatMap((x, i) => (x.status === "eingereicht" ? [i + 1] : [])) };
  if (!nr && betrag != null) return { halt: `Der Beleg von ${wer} hat ${b.teile.length} Teile. Sag bitte auch, für welchen Teil dieser Betrag gilt.`, zeilen };
  const l = nr ? [t] : wartende(b), ohne = ablehnen ? null : l.find((x) => x.betrag == null && betrag == null); if (ohne) return { halt: `Teil ${b.teile.indexOf(ohne) + 1} hat keinen Betrag. Sag ihn bitte dazu.`, zeilen };
  const summe = l.reduce((n, x) => n + (betrag ?? (+x.betrag || 0)), 0), neu = ungesehen({ id: merk(b), dateien: dateien(l) }).length, was = nr ? `Teil ${nr}` : l.length ? `${l.length === 1 ? "einen Teil" : `${l.length} Teile`}` : "";
  const frag = neu ? { titel: ablehnen ? "Teil ablehnen?" : "Beleg freigeben?", text: `${wer}${nr ? `, Teil ${nr}` : ""}, ${euro(ablehnen ? +t.betrag || 0 : summe)}`, details: ablehnen ? `Grund: ${grund.grund}` : `Freigegeben ${l.length === 1 ? "wird" : "werden"} ${euro(summe)}.`, okLabel: ablehnen ? "Ablehnen" : "Freigeben", gefahr: ablehnen } : null;
  return { zeilen, frag, schritt: nr ? { porte: "tankbelegTeilEntscheiden", args: { belegId: b.id, teilId: t.id, stand, frag, ...(ablehnen ? { ablehnen: true, grund: grund.grund, kommentar: grund.kommentar || "" } : { betrag }) }, text: `${was} vom Beleg von ${wer} ${ablehnen ? `ablehnen: ${grund.grund}` : `mit ${euro(summe)} freigeben`}` }
    : { porte: "tankbelegTeileFreigeben", args: { belegId: b.id, stand, frag }, text: l.length ? `Beim Beleg von ${wer} ${was} mit ${euro(summe)} freigeben und den Beleg abschließen` : `Den Beleg von ${wer} abschließen` },
    offen: ablehnen ? [`${wer} bekommt eine Nachricht mit dem Grund. Die anderen Teile bleiben.`, "Ändern lässt sich das danach nur beim Kraftstoff."] : nr ? ["Die anderen Teile bleiben, wie sie sind.", "Ändern lässt sich das danach nur beim Kraftstoff."] : b.teile.some((x) => x.status === "abgelehnt") ? ["Ein abgelehnter Teil zählt nicht mit."] : [] };
}

/** `belegJetzt(id, stand)` et `bild(a)` : la relecture de rsKraftBelege.js. */
export const teileTueren = ({ belegJetzt, bild, repo }) => {
  const sehen = async (b, l, frag) => { const M = await import("../../kraftstoff/belegAnsehen1224.jsx"), beleg = { id: merk(b), dateien: dateien(l) }; if (!M.ungesehen(beleg).length) return null; if (!frag) return nein("nicht_gesehen", "Sieh dir den Beleg bitte zuerst an."); const r = await M.belegAnsehen({ beleg, name: `Tankbeleg ${frag.text}`, frag }); return r.ok ? null : nein(r.code, r.text); };
  return {
    tankbelegTeileFreigeben: async ({ belegId, stand, frag, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, stand); if (x.zu) return x.zu; if (!hatTeile(x.b)) return nein("geaendert", "Dieser Beleg hat keine Teile mehr."); const l = wartende(x.b), zu = await sehen(x.b, l, frag); if (zu) return zu; const wer = { bearbeiter: von, rolle, schreibRechte };
      return schreiben(async () => { const R = await repo(); let fertig = false; for (const t of l) fertig = !!(await R.belegTeilPruefen({ belegId, teilId: t.id, ...wer })).abschluss; if (!fertig) await R.belegAbschliessen({ belegId, ...wer }); const y = await belegJetzt(belegId); return !y.zu && y.b.status === "geprueft" ? { ok: true, stand: bild(y.a) } : y.zu || nein("nicht_da", "Das ist beim Kraftstoff nicht angekommen. Sieh bitte dort nach."); }); },
    tankbelegTeileFreigebenZurueck: async ({ belegId, ergebnis, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, (ergebnis || {}).stand || "?"); if (x.zu) return x.zu; return schreiben(async () => { await (await repo()).pruefungWiederOeffnen({ belegId, grund: RUECKNAHME, bearbeiter: von, rolle, schreibRechte }); return { ok: true }; }); },
    tankbelegTeilEntscheiden: async ({ belegId, teilId, stand, frag, ablehnen, grund, kommentar, betrag, profil: rolle, schreibRechte, von } = {}) => { const x = await belegJetzt(belegId, stand); if (x.zu) return x.zu; const t = (x.b.teile || []).find((y) => y.id === teilId); if (!t || t.status !== "eingereicht") return nein("entschieden", "Dieser Teil ist inzwischen entschieden."); const zu = await sehen(x.b, [t], frag); if (zu) return zu; const wer = { bearbeiter: von, rolle, schreibRechte };
      return schreiben(async () => { const R = await repo(); if (ablehnen) await R.belegTeilAblehnen({ belegId, teilId, grund, kommentar, ...wer }); else await R.belegTeilPruefen({ belegId, teilId, betragFinal: betrag ?? null, ...wer }); return { ok: true }; }); },
  };
};
