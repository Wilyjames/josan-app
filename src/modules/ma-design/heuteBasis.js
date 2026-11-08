// La liste « déjà lue » de Heute (Schicht bestätigen, unterschreiben, LN, Kompass, Nachweise) :
// copie de LageMitarbeiter/Begruessung (lot smart : on lit, on ne touche pas).
import { tt } from "../../i18n.js";
import { ZU_ART } from "../../lib/sakra-mappe.js";

const kurzDatum = (iso) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d.getTime()) ? (iso || "") : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }); };
/** `lage` : lageMitarbeiter(...) ; `n` : startNaechste(lage, jetzt). Mêmes lignes, mêmes groupes que l'écran d'avant. */
export function heuteBasis({ lage = null, n = null, zurUnterschrift = null, lnFehlt = null, onPlan = null, onDimension = null, zeige = () => () => {} }) {
  const tun = [];
  const roh = lage && lage.naechste ? lage.naechste : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hHeute = hz.find((h) => h && h.id === "heute") || null;
  const hWoche = hz.find((h) => h && h.id === "woche") || null;
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  if (roh && roh.unbestaetigt) tun.push({ id: "bestaetigen", verb: "Schicht bestätigen", sub: [roh.baustelle, n ? n.wochentag : null].filter(Boolean).join(" · "), tuer: onPlan });
  const weitere = hWoche && hWoche.stand !== "nicht_gelesen" ? (hWoche.unbestaetigt || 0) - (roh && roh.unbestaetigt ? 1 : 0) : 0;
  if (weitere > 0) tun.push({ id: "weitere", verb: weitere === 1 ? "Weitere Schicht bestätigen" : "Schichten bestätigen", zahl: weitere > 1 ? weitere : null, sub: tt("Nächste 7 Tage"), tuer: onPlan });
  const zuListe = zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(zurUnterschrift.liste) ? zurUnterschrift.liste.filter((d) => d && d.art === ZU_ART.UNTERSCHREIBEN) : [];
  if (zuListe.length) tun.push({ id: "unterschreiben", verb: zuListe.length === 1 ? "Dokument zur Unterschrift" : "Dokumente zur Unterschrift", zahl: zuListe.length > 1 ? zuListe.length : null,
    sub: zuListe.map((d) => [tt(d.wort || "Dokument"), d.baustelle].filter(Boolean).join(" ")).slice(0, 2).join(" · "), tuer: zeige('[data-anker="sakra-mappe-zur-unterschrift"]') });
  if (Array.isArray(lnFehlt) && lnFehlt.length) tun.push({ id: "ln", verb: lnFehlt.length === 1 ? "Leistungsnachweis offen" : "Leistungsnachweise offen", zahl: lnFehlt.length > 1 ? lnFehlt.length : null,
    sub: [lnFehlt[0].baustelle, kurzDatum(lnFehlt[0].datum)].filter(Boolean).join(" · "), tuer: onPlan });
  if (hHeute && hHeute.kompass && hHeute.kompass.gelesen) for (const p of hHeute.kompass.punkte.slice(0, 3)) tun.push({ id: "k-" + p.id, verb: p.text || "", sub: p.baustelle || "", tuer: onPlan });
  if (hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && hMonat.nachweise.liste.length) {
    const l = hMonat.nachweise.liste; const d0 = l[0] && l[0].stueck ? l[0].stueck : {};
    tun.push({ id: "nachweise", verb: l.length === 1 ? "Nachweis erneuern" : "Nachweise erneuern", zahl: l.length > 1 ? l.length : null,
      sub: [d0.name, d0.gueltigBis ? `${tt("gültig bis")} ${d0.gueltigBis}` : null].filter(Boolean).join(" · "), tuer: typeof onDimension === "function" ? () => onDimension("vorschau") : null });
  }
  const GRUPPE = { unterschreiben: [0, "in der App"], ln: [0, "überfällig"], bestaetigen: [1, "diese Woche"], weitere: [1, "diese Woche"], nachweise: [2, "Frist"] };
  for (const z of tun) { const gr = GRUPPE[z.id] || [1, null]; z.g = gr[0]; if (!z.due && gr[1]) z.due = gr[1]; }
  return tun;
}

