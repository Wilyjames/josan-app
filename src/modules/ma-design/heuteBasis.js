// La liste « déjà lue » de Heute (Schicht bestätigen, unterschreiben, LN, Kompass, Nachweise) :
// copie de LageMitarbeiter/Begruessung (lot smart : on lit, on ne touche pas).
import { tt } from "../../i18n.js";
import { ZU_ART } from "../../lib/sakra-mappe.js";

// « BS-014 » : le code de la Baustelle, comme les lignes de la palette (sans code : le nom entier).
const bsKurz = (b) => { const m = /\bBS-\d+\b/.exec(String(b || "")); return m ? m[0] : (b || ""); };
// « Fr., 06.11. » (heute-*.png).
const tagDatum = (iso) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d.getTime()) ? (iso || "") : `${d.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, ".")}, ${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }).replace(/\.?$/, ".")}`; };
/** `lage` : lageMitarbeiter(...) ; `n` : startNaechste(lage, jetzt). Mêmes lignes, mêmes groupes que l'écran d'avant. */
export function heuteBasis({ lage = null, n = null, zurUnterschrift = null, lnFehlt = null, onPlan = null, onDimension = null, zeige = () => () => {} }) {
  const tun = [];
  const roh = lage && lage.naechste ? lage.naechste : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hHeute = hz.find((h) => h && h.id === "heute") || null;
  const hWoche = hz.find((h) => h && h.id === "woche") || null;
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  // Une seule ligne, comme la palette (heute-*.png « Schichten bestätigen · 5 offen ») : la prochaine Schicht et les
  // autres de la semaine se confirment au même endroit (le Plan).
  const weitere = hWoche && hWoche.stand !== "nicht_gelesen" ? (hWoche.unbestaetigt || 0) - (roh && roh.unbestaetigt ? 1 : 0) : 0;
  const offenSchichten = (roh && roh.unbestaetigt ? 1 : 0) + Math.max(0, weitere);
  if (offenSchichten === 1 && roh && roh.unbestaetigt) tun.push({ id: "bestaetigen", verb: "Schicht bestätigen", sub: [bsKurz(roh.baustelle), n ? n.wochentag : null].filter(Boolean).join(" · "), tuer: onPlan });
  else if (offenSchichten > 0) tun.push({ id: "bestaetigen", verb: offenSchichten === 1 ? "Schicht bestätigen" : "Schichten bestätigen", sub: `${offenSchichten} ${tt("offen")}`, tuer: onPlan });
  const zuListe = zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(zurUnterschrift.liste) ? zurUnterschrift.liste.filter((d) => d && d.art === ZU_ART.UNTERSCHREIBEN) : [];
  if (zuListe.length) tun.push({ id: "unterschreiben", verb: zuListe.length === 1 ? "Dokument zur Unterschrift" : "Dokumente zur Unterschrift", zahl: zuListe.length > 1 ? zuListe.length : null,
    sub: zuListe.map((d) => [tt(d.wort || "Dokument"), bsKurz(d.baustelle)].filter(Boolean).join(" ")).slice(0, 2).join(" · "), tuer: zeige('[data-anker="sakra-mappe-zur-unterschrift"]') });
  if (Array.isArray(lnFehlt) && lnFehlt.length) tun.push({ id: "ln", verb: lnFehlt.length === 1 ? "Leistungsnachweis offen" : "Leistungsnachweise offen", zahl: lnFehlt.length > 1 ? lnFehlt.length : null,
    sub: [bsKurz(lnFehlt[0].baustelle), tagDatum(lnFehlt[0].datum), lnFehlt.length > 1 ? `+${lnFehlt.length - 1} ${tt("weitere")}` : null].filter(Boolean).join(" · "), tuer: onPlan });
  if (hHeute && hHeute.kompass && hHeute.kompass.gelesen) for (const p of hHeute.kompass.punkte.slice(0, 3)) tun.push({ id: "k-" + p.id, verb: p.text || "", sub: p.baustelle || "", tuer: onPlan });
  if (hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && hMonat.nachweise.liste.length) {
    const l = hMonat.nachweise.liste; const d0 = l[0] && l[0].stueck ? l[0].stueck : {};
    tun.push({ id: "nachweise", verb: l.length === 1 ? "Nachweis erneuern" : "Nachweise erneuern", zahl: l.length > 1 ? l.length : null,
      sub: [d0.name, d0.gueltigBis ? `${tt("gültig bis")} ${d0.gueltigBis}` : null].filter(Boolean).join(" · "), tuer: typeof onDimension === "function" ? () => onDimension("vorschau") : null });
  }
  const GRUPPE = { unterschreiben: [0, "in der App"], ln: [0, "überfällig"], bestaetigen: [1, "diese Woche"], nachweise: [2, "Frist"] };
  for (const z of tun) { const gr = GRUPPE[z.id] || [1, null]; z.g = gr[0]; if (!z.due && gr[1]) z.due = gr[1]; }
  return tun;
}

