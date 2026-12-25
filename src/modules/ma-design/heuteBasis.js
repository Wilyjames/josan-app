// La liste « déjà lue » de Heute (Schicht bestätigen, unterschreiben, LN, Kompass, Nachweise) :
// copie de LageMitarbeiter/Begruessung (lot smart : on lit, on ne touche pas).
import { tt } from "../../i18n.js";
import { ZU_ART } from "../../lib/sakra-mappe.js";

// « BS-014 » : le code de la Baustelle, comme les lignes de la palette (sans code : le nom entier).
const bsKurz = (b) => { const m = /\bBS-\d+\b/.exec(String(b || "")); return m ? m[0] : (b || ""); };
// « Fr., 06.11. » (heute-*.png).
const tagDatum = (iso) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d.getTime()) ? (iso || "") : `${d.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, ".")}, ${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }).replace(/\.?$/, ".")}`; };
/** Les LN manquants dans l'ordre de la ligne : refusés d'abord, puis du plus récent au plus ancien. */
export function lnReihenfolge(liste = []) {
  return [...(liste || [])].filter(Boolean)
    .sort((a, b) => ((b.status === "abgelehnt") - (a.status === "abgelehnt")) || String(b.datum || "").localeCompare(String(a.datum || "")));
}
/** `lage` : lageMitarbeiter(...) ; `n` : startNaechste(lage, jetzt). Mêmes lignes, mêmes groupes que l'écran d'avant. */
export function heuteBasis({ lage = null, n = null, zurUnterschrift = null, lnFehlt = null, onPlan = null, onSchicht = null, onDimension = null, zeige = () => () => {} }) {
  const tun = [];
  const roh = lage && lage.naechste ? lage.naechste : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hHeute = hz.find((h) => h && h.id === "heute") || null;
  const hWoche = hz.find((h) => h && h.id === "woche") || null;
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  // Une seule ligne, comme la palette (heute-*.png « Schichten bestätigen · 5 offen ») : la prochaine Schicht et les
  // autres de la semaine se confirment au même endroit (le Plan).
  // 2c (A, DÉCIDÉ (c)) : toutes les semaines publiées à venir (lage.bestaetigen), pas les seuls 7 jours ; repli sur
  // l'horizon « woche » pour une Lage qui ne porte pas encore ce compte.
  const alle = lage && lage.bestaetigen ? lage.bestaetigen : null;
  const weitere = hWoche && hWoche.stand !== "nicht_gelesen" ? (hWoche.unbestaetigt || 0) - (roh && roh.unbestaetigt ? 1 : 0) : 0;
  const offenSchichten = alle ? alle.unbestaetigt : (roh && roh.unbestaetigt ? 1 : 0) + Math.max(0, weitere);
  if (offenSchichten === 1 && roh && roh.unbestaetigt) tun.push({ id: "bestaetigen", verb: "Schicht bestätigen", sub: [bsKurz(roh.baustelle), n ? n.wochentag : null].filter(Boolean).join(" · "), tuer: onPlan, ...(alle ? { due: "ab heute" } : {}) });
  else if (offenSchichten > 0) {
    // « 5 offen · eine davon geändert » (heute-*.png) : les Schichten dont la confirmation ne vaut plus (lageMitarbeiter).
    const g = alle ? Math.min(alle.geaendert || 0, offenSchichten)
      : hWoche && hWoche.stand !== "nicht_gelesen" ? Math.min(hWoche.geaendert || 0, offenSchichten) : 0;
    const geaendert = g === 1 ? tt("eine davon geändert") : g > 1 ? `${g} ${tt("davon geändert")}` : null;
    tun.push({ id: "bestaetigen", verb: offenSchichten === 1 ? "Schicht bestätigen" : "Schichten bestätigen", anzahl: offenSchichten,
      sub: [`${offenSchichten} ${tt("offen")}`, geaendert].filter(Boolean).join(" · "), tuer: onPlan, ...(alle ? { due: "ab heute" } : {}) });   // P001-6 : le compte (c) couvre toutes les semaines à venir — jamais « diese Woche »
  }
  const zuListe = zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(zurUnterschrift.liste) ? zurUnterschrift.liste.filter((d) => d && d.art === ZU_ART.UNTERSCHREIBEN) : [];
  if (zuListe.length) tun.push({ id: "unterschreiben", verb: zuListe.length === 1 ? "Dokument zur Unterschrift" : "Dokumente zur Unterschrift", zahl: zuListe.length > 1 ? zuListe.length : null,
    sub: zuListe.map((d) => [tt(d.wort || "Dokument"), bsKurz(d.baustelle)].filter(Boolean).join(" ")).slice(0, 2).join(" · "), tuer: zeige('[data-anker="sakra-mappe-zur-unterschrift"]') });
  if (Array.isArray(lnFehlt) && lnFehlt.length) {
    // DÉCIDÉ (A, vaut en prod) : en tête le LN REFUSÉ — c'est un geste à faire —, puis les autres, du plus récent au
    // plus ancien (heute-*.png « BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere »).
    const l = lnReihenfolge(lnFehlt); const l0 = l[0];
    const wann = [tagDatum(l0.datum), l0.status === "abgelehnt" ? `${tt("abgelehnt")}${l0.motiv ? `: ${tt(l0.motiv)}` : ""}` : null].filter(Boolean).join(" ");
    tun.push({ id: "ln", bezug: l0.weekTag && l0.block != null && l0.tag != null ? { ln: `${l0.weekTag}|${l0.block}|${l0.tag}` } : null, verb: l.length === 1 ? "Leistungsnachweis offen" : "Leistungsnachweise offen", zahl: l.length > 1 ? l.length : null,
      // `seit` : la date que la ligne montre (A 08:54Z, « le plus ancien d'abord » dans aufgabenQuellen).
      sub: [bsKurz(l0.baustelle), wann, l.length > 1 ? `+${l.length - 1} ${tt("weitere")}` : null].filter(Boolean).join(" · "), seit: l0.datum || null, aeltester: l.map((x) => x.datum).filter(Boolean).sort()[0] || null,   // la feuille du Zwilling : ouvert depuis le plus ancien
      // V-20 (ba-01) : la ligne ouvre LA Schicht du LN qu'elle nomme (l0) (semaine, jour, Kasten : lnOffenFuerMa les porte), plus
      // seulement la semaine en cours ; sans Kasten connu, le Plan comme avant.
      tuer: onSchicht && l0.weekTag && l0.block != null && l0.tag != null ? () => onSchicht({ weekTag: l0.weekTag, block: l0.block, tag: l0.tag, abschnitt: "ln" }) : onPlan });
  }
  if (hHeute && hHeute.kompass && hHeute.kompass.gelesen && Array.isArray(hHeute.kompass.punkte)) for (const p of hHeute.kompass.punkte.slice(0, 3)) tun.push({ id: "k-" + p.id, verb: p.text || "", sub: p.baustelle || "", tuer: onPlan });
  if (hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && Array.isArray(hMonat.nachweise.liste) && hMonat.nachweise.liste.length) {   // revue 11.11 : lu sans liste → pas de ligne, pas d'exception
    const l = hMonat.nachweise.liste; const d0 = l[0] && l[0].stueck ? l[0].stueck : {};
    tun.push({ id: "nachweise", verb: l.length === 1 ? "Nachweis erneuern" : "Nachweise erneuern", zahl: l.length > 1 ? l.length : null,
      sub: [d0.name, d0.gueltigBis ? `${tt("gültig bis")} ${/^\d{4}-\d{2}-\d{2}/.test(d0.gueltigBis) ? `${d0.gueltigBis.slice(8, 10)}.${d0.gueltigBis.slice(5, 7)}.${d0.gueltigBis.slice(0, 4)}` : d0.gueltigBis}` : null].filter(Boolean).join(" · "), tuer: typeof onDimension === "function" ? () => onDimension("vorschau") : null });
  }
  const GRUPPE = { unterschreiben: [0, "in der App"], ln: [0, "überfällig"], bestaetigen: [1, "diese Woche"], nachweise: [2, "Frist"] };
  for (const z of tun) { const gr = GRUPPE[z.id] || [1, null]; z.g = gr[0]; if (!z.due && gr[1]) z.due = gr[1]; }
  return tun;
}

