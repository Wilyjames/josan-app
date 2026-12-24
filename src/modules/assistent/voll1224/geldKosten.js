// JOSAN HANDELN 12 (24.12.2026) — « Ordne die offenen Kosten zu. » : les propositions de l'écran Kosten-Zuordnung sont acceptées après le « Ja », par sa porte
// (statistikRepository.zuordnungenEntscheiden). Un mois clos retient ses coûts : la porte le dit. Un coût sans chantier trouvé reste ouvert.
import { txt, klein, orteIm, nein, RUECKNAHME, stand } from "../handelnBueroHilfe.js";
import { euro, betragIm, kurz, wer } from "./geldHilfe.js";

export const KOSTEN_TUER = Object.freeze({ ZUORDNEN: "kostenZuordnen" });
const NICHT = "Die Kosten sind nicht ganz gelesen. Es wird nichts zugeordnet.";
const repo = async () => (await import("../../statistik/repository.js")).statistikRepository;
async function kosten() {
  const { statistikDatenLaden } = await import("../../statistik/hooks.js"); const st = await statistikDatenLaden();
  return st && Array.isArray(st.alleKosten) && !Object.keys(st.ungelesen || {}).length ? st : null;
}
/** Ce que la source dit de ces coûts : un montant ou un chantier changé depuis la carte se voit. */
const marke = (alle, ids) => JSON.stringify(alle.filter((k) => k && ids.some((id) => id === String(k.id) || id.startsWith(`${k.id}`))).map((k) => [String(k.id), k.betrag ?? null, k.baustelle ?? null, k.zielAnr ?? null, k.datum ?? null]).sort((a, b) => a[0].localeCompare(b[0])));

async function kostenLesen(o) {
  const st = await (o.lesen.kosten ? o.lesen.kosten() : kosten()); const data = o.welt && o.welt.data; if (!st || !data || !Array.isArray(data.weeks)) return { halt: NICHT };
  const [{ kostenZuordnungListe, kostenPositionLabel }, { unterkunftBelegungenAufloesen }, { allEinsaetze }] = await Promise.all([import("../../statistik/logic.js"), import("../../statistik/sammler.js"), import("../../../lib/woche.js")]);
  const eins = allEinsaetze(data); const baustellen = [...new Set(eins.map((e) => `${txt(e.baustelle)}|${txt(e.anr)}`))].map((k) => { const [baustelle, anr] = k.split("|"); return { baustelle, anr }; }).filter((b) => b.baustelle && b.baustelle !== "—");
  const alle = kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(st.alleKosten, eins), decisions: st.zuordnungen, einstellungen: st.einstellungen, baustellen }).filter((x) => x.status === "vorschlag" && !x.nichtUmlegen);
  if (!alle.length) return { halt: "Es gibt keine offenen Kosten. Alles ist zugeordnet." };
  const ort = orteIm(o.welt).find((x) => klein(o.satz).includes(klein(x))) || null; const fremd = /\b(?:für|von|auf|der\s+baustelle)\s+(\p{Lu}[\p{L}\d-]+)/u.exec(o.satz); if (!ort && fremd && !/^(?:Baustellen?|Kosten|Alle|Heute)$/u.test(fremd[1])) return { halt: `Wily findet „${fremd[1]}“ nicht auf den Baustellen. Schreib den Namen bitte so wie im Plan.` };
  const betrag = betragIm(o.satz); if (Number.isNaN(betrag)) return { halt: "Bitte nur einen Betrag nennen." };
  const gewollt = alle.filter((x) => (!ort || klein(x.zielBaustelle) === klein(ort)) && (betrag == null || Number(x.betrag) === betrag)); const frage = (x) => !!(x.vorschlag && x.vorschlag.offen); const l = gewollt.filter((x) => !frage(x)); const ohne = gewollt.filter(frage);
  const je = new Map(); for (const x of l) { const n = x.zielBaustelle || "auf alle Baustellen verteilt"; const y = je.get(n) || { n: 0, s: 0 }; y.n += 1; y.s += Number(x.betrag) || 0; je.set(n, y); }
  const zeilen = [["Kosten", String(l.length)], ["Zusammen", euro(l.reduce((s, x) => s + (Number(x.betrag) || 0), 0))], ...[...je].slice(0, 8).map(([n, y]) => [n, `${y.n}, zusammen ${euro(y.s)}`]), ...(je.size > 8 ? [["Weitere Baustellen", String(je.size - 8)]] : [])];
  const offen = ohne.length ? [`Bleibt offen, weil keine Baustelle gefunden ist: ${kurz(ohne.map((x) => `${kostenPositionLabel(x)} ${euro(x.betrag)}`), 5)}`] : [];
  if (!l.length) return { halt: ohne.length ? "Für diese Kosten gibt es keinen Vorschlag. Bitte in der Kosten-Zuordnung selbst wählen." : "Dazu findet Wily keine offenen Kosten.", offen };
  const pos = l.map((x) => ({ id: String(x.id), datum: x.datum || null, kategorie: x.kategorie || null }));
  return { zeilen, offen: [...offen, "Wily übernimmt nur die Vorschläge der App. Eine andere Baustelle wählst du in der Kosten-Zuordnung.", "Kosten aus einem abgeschlossenen Monat bleiben, wie sie sind."],
    schritt: { porte: KOSTEN_TUER.ZUORDNEN, args: { pos, marke: marke(st.alleKosten, pos.map((x) => x.id)), ...wer(o) }, text: l.length === 1 ? "Den Vorschlag für diese Kosten übernehmen" : `Die Vorschläge für ${l.length} Kosten übernehmen` } };
}
export const KOSTEN_GESTEN = Object.freeze([{ id: "kosten-zuordnen", titel: "Kosten zuordnen", auftrag: "aufgabe-zuweisen", ansichten: ["statzuord"], recht: ["kosten"], re: /^(?:bitte\s+)?(?:ordne?\b.*\bkosten\b.*\bzu\b|(?:übernimm|bestätige?|nimm)\b.*\bkosten(?:\b|-?vorschl))/iu, lesen: kostenLesen }]);

const felder = (pos) => ({ daten: Object.fromEntries(pos.map((x) => [x.id, x.datum])), kategorien: Object.fromEntries(pos.map((x) => [x.id, x.kategorie])) });
const zuordnungen = async () => { const s = await stand("state:statistik", {}); return s ? s.zuordnungen || {} : null; };
export const kostenTueren = () => ({
  [KOSTEN_TUER.ZUORDNEN]: async ({ pos = [], marke: alt, profil, von } = {}) => {
    const [st, z] = await Promise.all([kosten(), zuordnungen()]); if (!st || !z) return nein("nicht_gelesen", NICHT); const ids = pos.map((x) => x.id);
    if (ids.every((id) => z[id] && z[id].status === "bestaetigt")) return { ok: true, ids: [], hinweis: "Diese Kosten sind schon zugeordnet." };
    if (ids.some((id) => z[id] && z[id].status && z[id].status !== "vorschlag") || marke(st.alleKosten, ids) !== alt) return nein("geaendert", "Die Kosten haben sich seit der Karte geändert. Es wurde nichts zugeordnet.");
    const r = await (await repo()).zuordnungenEntscheiden({ kostenIds: ids, status: "bestaetigt", akteur: von, drole: profil, grund: "", ...felder(pos) }); const neu = r.entschieden.map((x) => x.kostenId); const zu = r.gesperrt || [];
    if (!neu.length) return nein("gesperrt", zu.length ? zu[0].grund : "Es wurde nichts zugeordnet."); const nach = (await zuordnungen()) || {};
    return { ok: true, ids: neu, ts: Object.fromEntries(neu.map((id) => [id, (nach[id] || {}).ts || null])), hinweis: [`Zugeordnet: ${neu.length}`, zu.length ? `Nicht geändert, weil der Monat abgeschlossen ist: ${zu.length}` : "", r.serverOffen ? `Vom Server noch nicht bestätigt: ${r.serverOffen.length}` : ""].filter(Boolean).join(" · ") };
  },
  kostenZurueck: async ({ pos = [], profil, ergebnis, von } = {}) => {
    const ids = (ergebnis && ergebnis.ids) || []; if (!ids.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Kosten waren schon zugeordnet."); const z = await zuordnungen(); if (!z) return nein("nicht_gelesen", NICHT);
    if (ids.some((id) => !z[id] || z[id].status !== "bestaetigt" || (z[id].ts || null) !== ergebnis.ts[id])) return nein("geaendert", "Die Zuordnung wurde inzwischen geändert. Es wird nichts überschrieben.");
    const r = await (await repo()).zuordnungenZuruecksetzen({ kostenIds: ids, akteur: von, drole: profil, grund: RUECKNAHME, ...felder(pos) }); return (r.gesperrt || []).length ? nein("teilweise", r.gesperrt[0].grund) : { ok: true };
  },
});
