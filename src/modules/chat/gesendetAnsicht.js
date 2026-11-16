// MA v22 · « Gesendet » — ce que le collaborateur a envoyé, en 3 étapes
// (Gesendet → In Bearbeitung → Ergebnis ; 1re étape « Gesendet », décision de Proprietaire 08.11). Modèle pur : aucune horloge, aucune écriture.
// « In Bearbeitung » n'existe QUE si le serveur a déjà un statut intermédiaire
// (in_pruefung, pruefung, rueckfrage, kollege) — rien n'est inventé côté client.
import { statusWort } from "../gemeinsam/statusWort.js";   // T27 : LA table ; « In Bearbeitung » reste le mot de l'étape 1 (décision du 08.11)
import { feiertageFuerJahr } from "../../lib/lohn.js";   // P005-01 (11.11) : jours ouvrés MOINS les fériés, comme le compte (urlaubVerbuchen)

// Les 9 statuts canoniques (ANTRAG_TIMELINE_WORT) + les deux mots hérités (eingereicht, in_pruefung).
// Étape 0 = Gesendet ; étape 1 = encore entre des mains (le mot du serveur, ou « In Bearbeitung »
// pour pruefung) ; étape 2 = le résultat, avec le mot du serveur — rien n'est inventé côté client.
const ZWISCHEN = { pruefung: "In Bearbeitung", in_pruefung: "In Bearbeitung", kollege: statusWort("kollege"), rueckfrage: statusWort("rueckfrage") };
const ERGEBNIS = {
  genehmigt: statusWort("genehmigt"), abgelehnt: statusWort("abgelehnt"),
  abgezogen: statusWort("abgezogen"), umgesetzt: statusWort("umgesetzt"), entfallen: statusWort("entfallen"),
  erledigt: "Erledigt", storniert: statusWort("storniert"), uebernommen: "Übernommen",
};
const TITEL = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", vorschuss: "Vorschuss", korr: "Korrektur", korrektur: "Korrektur", tausch: "Tauschanfrage", gespraech: "Mitarbeitergespräch", sonstige: "Sonstiger Antrag" };   // audit 10.11 Urlaub M5 : « gespraech » s'affichait en mot brut

const norm = (s) => String(s || "").trim().toLowerCase();
export const schritt = (status) => {
  const s = norm(status);
  if (ERGEBNIS[s]) return { st: 2, res: ERGEBNIS[s], mitte: null };
  if (ZWISCHEN[s]) return { st: 1, res: null, mitte: ZWISCHEN[s] };
  return { st: 0, res: null, mitte: null };
};
const isoUtc = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
/** Lu–ve du von au bis (bis vide = un jour) SANS les fériés (ceux de la maison si `sd`, sinon fédéraux) ; null si rien ne se compte. */
export function urlaubArbeitstage(von, bis, sd = null) {
  const a = isoUtc(von), b = isoUtc(bis || von); if (!a || !b || b < a) return null;
  const eigene = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [], fer = new Set(); let n = 0;
  for (let j = a.getUTCFullYear(); j <= b.getUTCFullYear() && j - a.getUTCFullYear() < 5; j++) for (const f of feiertageFuerJahr(eigene, j, sd)) fer.add(String(f).slice(0, 10));
  for (let d = new Date(a), i = 0; d <= b && i < 1000; d.setUTCDate(d.getUTCDate() + 1), i++) if (d.getUTCDay() % 6 !== 0 && !fer.has(d.toISOString().slice(0, 10))) n++;
  return n;
}
const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
/* AUDIT2-1113 A2-ma-13 : « gesendet am » = le jour de BERLIN de l'instant d'envoi (erstellt est un ISO UTC : 00:40 Berlin le 13.11 */ /* = 23:40Z le 12.11). Une date seule (« 2026-11-13 ») reste telle quelle. */ const sendeTag = (iso) => { const t = String(iso || ""); if (!/T\d{2}:\d{2}/.test(t)) return datum(t); const d = new Date(t); if (isNaN(d.getTime())) return datum(t); return datum(d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })); }; 

export function gesendetKarte(a, sd = null) {
  const { st, res, mitte } = schritt(a.status);
  const von = datum(a.von), bis = datum(a.bis);
  const zeitraum = von && bis && von !== bis ? `${von} – ${bis}` : von || "";
  return {
    id: a.id,
    titel: TITEL[norm(a.typ)] || (a.typ ? String(a.typ) : "Antrag"),
    zeile: zeitraum,
    // audit 10.11.2026 · Urlaub M5 : deux congés en attente étaient indiscernables (« Urlaubsantrag · An Verwaltung ·
    // Gesendet » sans dates). La période, les jours ouvrés (lun–ven, comme l'Antrag) et le jour d'envoi se lisent sur la carte.
    tage: norm(a.typ) === "urlaub" && a.von ? urlaubArbeitstage(a.von, a.bis, sd) : null,   // P005-01 : 21.12.–04.01. = 9, pas 11 (25.12, 01.01)
    schritte: ["Gesendet", mitte || "In Bearbeitung", res || "Ergebnis"],   // V-09 (rev-chat) : sans résultat, l'étape reste neutre ; « Erledigt » se lisait « réglé »
    st,
    abgelehnt: res === statusWort("abgelehnt"),
    // le motif d'un refus, tel que le serveur l'a gardé (Dispo : bearbeitungNotiz ; collègue d'un tausch : kollegeGrund ;
    // Urlaub/Krank/Sonstige/Gespräch : entscheidGrund, posé par abwesenheitTor.entscheiden — FIX-TEAM 09.11, défaut APRÈS-A).
    // Jamais `grund` : pour Sonstige il porte au dépôt le texte du MA, qui se lirait comme un motif.
    grund: res === statusWort("abgelehnt") || norm(a.status) === "rueckfrage" ? (String(a.bearbeitungNotiz || a.kollegeGrund || a.entscheidGrund || "").trim() || null) : null,
    am: sendeTag(a.erstellt || a.ts),
  };
}

export function gesendetAnsicht(antraege, istEigener, sd = null) {
  return (antraege || [])
    .filter((a) => a && !a.deletedAt && istEigener(a))
    .sort((a, b) => String(b.erstellt || b.ts || "").localeCompare(String(a.erstellt || a.ts || "")))
    .map((a) => gesendetKarte(a, sd));
}
