// ============================================================
//  C4-PROGNOSE (23.12.2026) — LES PRÉVISIONS DATÉES contre le résultat réel, à 7, 30 et 90 jours. PUR, sauf datiertLesen.
//  Clé `planspiel:prognose_datiert_1223` (AUS). Migration 20261222188100 : le serveur écrit une fois par semaine ce qu'il prévoit
//  et ce qu'il suppose ; ici on ne fait que lire et comparer. Une prévision n'est jamais montrée comme un fait, et une semaine
//  non mesurée ne devient jamais un 0 : la ligne dit combien de semaines manquent.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { GLIEDER } from "../stundenKette.js";

export const PROGNOSE_DATIERT = "planspiel:prognose_datiert_1223";
export const datiertAn = () => { try { return schalterAn(PROGNOSE_DATIERT) === true; } catch { return false; } };
export const HORIZONTE = Object.freeze([
  { tage: 7, wochen: 1, name: "7 Tage", text: "1 Woche" },
  { tage: 30, wochen: 4, name: "30 Tage", text: "4 Wochen (rund 30 Tage)" },
  { tage: 90, wochen: 13, name: "90 Tage", text: "13 Wochen (rund 90 Tage)" },
].map(Object.freeze));
/** La qualité se dit dès la première comparaison, avec leur nombre (ordre du Chef, 24.12.2026 : plus de minimum). */
export const MIN_VERGLEICHE = 1;

const R1 = (x) => Math.round(x * 10) / 10;
const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const mittel = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
export const datum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
export const zahl = (n) => String(R1(n)).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/, ".");
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const wochenWort = (n) => (n === 1 ? "1 Woche" : `${n} Wochen`);

export async function datiertLesen(sb) {
  const { data, error } = await sb.rpc("planspiel_prognose_datiert_lesen", {});
  if (error || !data || !Array.isArray(data.zeilen)) throw new Error((error && (error.message || error.code)) || "nicht gelesen");
  return data;
}

/** Les hypothèses d'une ligne, en phrases. */
export function annahmenSaetze(a, wochen) {
  const basis = Array.isArray(a && a.basis) ? a.basis : [], fehlend = Array.isArray(a && a.fehlend) ? a.fehlend : [];
  if (!basis.length) return ["Keine gemessene Woche lag vor."];
  return [
    `Grundlage: ${wochenWort(basis.length)}, gemessen von ${datum(basis[0][0])} bis ${datum(plus(basis[basis.length - 1][0], 6))}: ${basis.map((b) => zahl(b[1])).join(" · ")} Std.`,
    `Angenommen: Jede kommende Woche bringt so viele Stunden wie die Mitte dieser Wochen${wochen > 1 ? `, mal ${wochen}` : ""}.`,
    "Nicht berücksichtigt: Feiertage, neue Aufträge, Ausfälle und das, was schon geplant ist.",
    ...(fehlend.length ? [`Nicht gemessen und darum nicht mitgerechnet: ${fehlend.length === 1 ? "die Woche" : "die Wochen"} ab ${fehlend.map(datum).join(", ")}.`] : []),
  ];
}

function zeile(z) {
  const stunden = num(z.stunden), ist = num(z.ist), n = num(z.gemessen) || 0, abw = stunden != null && ist != null ? R1(ist - stunden) : null;
  const stand = stunden == null ? "keine_prognose" : ist != null ? "verglichen" : z.faellig ? "nicht_gemessen" : "offen";
  const basis = num(z.annahmen && z.annahmen.gelesen);
  // une seule semaine : le serveur rend « de 40 à 40 », ce n'est pas une fourchette ; la valeur se montre, la Spanne vient avec la deuxième
  const von = basis === 1 ? null : num(z.spanne_von), bis = basis === 1 ? null : num(z.spanne_bis), einfach = num(z.einfach), vergleichAb = plus(z.bis, 1);
  return {
    glied: z.glied, name: (GLIEDER.find((g) => g.nr === z.glied) || {}).label || `Bahnhof ${z.glied}`, stunden, von, bis, einfach, ist, abw, stand, gemessen: n, wochen: z.wochen, berichtigt: num(z.berichtigt) || 0, istAm: z.ist_am || null,
    inSpanne: abw == null || von == null ? null : ist >= von && ist <= bis, einfachAbw: ist == null || einfach == null ? null : R1(ist - einfach), vergleichAb, annahmen: annahmenSaetze(z.annahmen, z.wochen),
    basis,
    satz: stand === "keine_prognose" ? "Keine Vorhersage möglich: Es ist noch keine Woche gemessen."
      : stand === "offen" ? `Vergleich ab ${datum(vergleichAb)}`
        : stand === "nicht_gemessen" ? `Ergebnis unvollständig: ${n} von ${wochenWort(z.wochen)} gemessen`
          : abw === 0 ? "genau getroffen" : `${zahl(Math.abs(abw))} Std. ${abw < 0 ? "weniger" : "mehr"} als vorhergesagt`,
  };
}

/** → { heute, seit, horizonte: [{ tage, name, text, gespeichert, verglichen, guete, ersterVergleich, aufnahmen: [{ woche, am, von, bis, zeilen }] }] } */
export function datiertAuswerten(r) {
  const alle = r.zeilen;
  const horizonte = HORIZONTE.map((h) => {
    const je = new Map();
    for (const z of alle) if (z.horizont === h.tage) { if (!je.has(z.woche)) je.set(z.woche, { woche: z.woche, am: z.genommen_am, von: z.von, bis: z.bis, zeilen: [] }); je.get(z.woche).zeilen.push(zeile(z)); }
    const aufnahmen = [...je.values()].sort((a, b) => (a.woche < b.woche ? 1 : -1)), l = aufnahmen.flatMap((a) => a.zeilen), v = l.filter((z) => z.stand === "verglichen");
    // L'écart se dit en part de la prévision : les heures de 7 Bahnhöfe ne se mélangent pas. Une prévision de 0 n'a pas de part.
    const teil = v.filter((z) => z.stunden > 0 && z.einfach > 0), genug = new Set(aufnahmen.filter((a) => a.zeilen.some((z) => z.stand === "verglichen")).map((a) => a.woche)).size;
    const daneben = teil.length ? Math.round(mittel(teil.map((z) => Math.abs(z.abw) / z.stunden)) * 100) : null, einfach = teil.length ? Math.round(mittel(teil.map((z) => Math.abs(z.einfachAbw) / z.einfach)) * 100) : null;
    const guete = genug < MIN_VERGLEICHE ? null : { daneben, einfach, inSpanne: v.filter((z) => z.inSpanne).length, von: v.filter((z) => z.inSpanne != null).length };
    const erste = l.filter((z) => z.stand === "offen").map((z) => z.vergleichAb).sort()[0] || null;
    return { ...h, gespeichert: aufnahmen.length, verglichen: genug, guete, ersterVergleich: erste, aufnahmen,
      satz: !aufnahmen.length ? "Noch keine Vorhersage festgehalten."
        : guete ? `${genug === 1 ? "1 Vorhersage" : `${genug} Vorhersagen`} verglichen: im Mittel ${daneben == null ? "nicht berechenbar" : `${daneben} % daneben`}${einfach == null ? "" : ` (einfach „wie die letzte Woche“: ${einfach} %)`}${guete.von ? `, ${guete.inSpanne} von ${guete.von} Werten in der Spanne` : ""}.`
          : `Noch kein Ergebnis zum Vergleichen.${erste ? ` Erster Vergleich ab ${datum(erste)}.` : ""}` };
  });
  return { heute: r.heute, seit: alle.map((z) => z.genommen_am).sort()[0] || null, horizonte };
}
