// ============================================================
//  06.11.2026 · PAIE-RÉELLE — LE HARNAIS D'UN CAS SYNTHÉTIQUE.
//
//  Un « Fall » décrit UNE personne INVENTÉE et UN mois, dans les termes d'une
//  fiche de paie (Lohnnachweis) : contrat, Grundlohn, Zusatz par code, Schichten
//  (date, von, bis, code), absences. `rejoueFall` le fait passer par les MÊMES
//  portes que le Schirm (`lohnVoll` par Schicht, `nachweisMonat` pour le mois)
//  et rend les champs de la fiche, pour qu'un banc les compare un par un.
//
//  AUCUNE DONNÉE RÉELLE ICI, NI DANS UN Fall : noms, taux et heures inventés.
// ============================================================
import { normSd, lohnVoll, netMinutes, statusWirkung } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const WIRK = statusWirkung("Erfolgreich");

/** Le lundi (ISO, UTC) de la semaine d'un jour local. */
const montag = (d) => { const wd = (d.getDay() + 6) % 7; const m = new Date(d); m.setDate(d.getDate() - wd);
  return new Date(Date.UTC(m.getFullYear(), m.getMonth(), m.getDate())).toISOString(); };

/**
 * @param {object} fall
 *  - name, vertrag (p. ex. "vollzeit_168"), grundlohn (€/h), zusaetze ({ "150": 1 } €/h par code)
 *  - monat "YYYY-MM"
 *  - schichten : [{ datum: "YYYY-MM-DD", von: "HH:MM", bis: "HH:MM", fn: "100 SI" }]
 *  - kategorien : [{ kuerzel: "Krank"|"Urlaub"|"Feiertag"|"UP", datum, stunden }]
 *  - sd : Stammdaten en plus (règles, Stichtage) — fusionnées par-dessus le défaut
 *  - azkVormonat, sollStunden : comme `nachweisMonat`
 * @returns les champs de la fiche : heures, Grundlohn, Zuschläge (h et €), VMA, total, et le détail par Schicht.
 */
export function rejoueFall(fall) {
  const ma = { id: "pr-fall", name: fall.name || "PR-Erfunden", vertrag: fall.vertrag || "vollzeit_168" };
  const sd = normSd({ mitarbeiter: [ma], loehne: { [ma.id]: { std: fall.grundlohn, ...(fall.zusaetze ? { zusaetze: fall.zusaetze } : {}) } },
    funktionsZusaetze: {}, ...(fall.sd || {}) });
  const einsaetze = (fall.schichten || []).map((s, i) => {
    const d = new Date(s.datum + "T00:00:00");
    return { id: `pr-${i}`, name: ma.name, funktion: s.fn || "100 SI", von: s.von, bis: s.bis, net: netMinutes(s.von, s.bis, d),
      date: d, monday: montag(d), tag: (d.getDay() + 6) % 7, status: "Erfolgreich", wirk: WIRK, baustelle: s.baustelle || "PR-Baustelle" };
  });
  const jeSchicht = einsaetze.map((e) => {
    const L = lohnVoll(sd, e, e.date, null);
    const h = (f) => R2(L.zu.list.filter(f).reduce((s, x) => s + x.h, 0));
    return { datum: fall.schichten[einsaetze.indexOf(e)].datum, netStd: R2(L.net / 60), rate: L.rate, grund: R2(L.grund),
      uez: h((x) => x.typ === "ueberstunden"), zuEur: R2(L.zu.sum), zu: L.zu.list.map((x) => ({ name: x.name, h: R2(x.h), proz: x.proz, eur: R2(x.eur) })) };
  });
  const nw = nachweisMonat({ monat: fall.monat, name: ma.name, sd, einsaetze, kategorien: fall.kategorien || [],
    azkVormonat: fall.azkVormonat || 0, ...(fall.sollStunden != null ? { sollStunden: fall.sollStunden } : {}) });
  const lk = nw.lohnkosten;
  const zu = (k) => ({ stunden: R2(lk.zuschlaege[k] && lk.zuschlaege[k].stunden), summe: R2(lk.zuschlaege[k] && lk.zuschlaege[k].summe),
    prozent: lk.zuschlaege[k] ? lk.zuschlaege[k].prozent : null });
  return {
    grundlohn: { stunden: lk.grundlohn.stunden, satz: lk.grundlohn.satz, summe: lk.grundlohn.summe },
    funktionen: Object.fromEntries(Object.entries(lk.funktionen || {}).map(([k, v]) => [k, { stunden: v.stunden, summe: v.summe }])),
    uez: zu("uez"), nz: zu("nz"), sz: zu("sz"), fz: zu("fz"),
    vma: { tage: lk.vmaAusgezahltTage, satz: lk.vmaSatz, summe: lk.vmaAusgezahlt },
    stdUndZulagen: lk.stdUndZulagen,
    kategorien: lk.kategorien,
    jeSchicht,
    roh: nw,
  };
}
