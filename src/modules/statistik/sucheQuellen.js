// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L4 — LES SOURCES DE RECHERCHE DU CONTROLLING.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Tout vient de ce que
//  StatistikBereich calcule déjà (useStatistik, useRentabilitaet, et la MÊME
//  liste de Zuordnung que l'écran : `kostenZuordnungListe`, passée ici) :
//  rien de neuf n'est lu, rien n'est écrit.
//    Baustellen       → « Rentabilität je Baustelle », la ligne ;
//    Kosten-Zuordnung → « Kosten-Zuordnung », la carte (offen ou entschieden) ;
//    Eigene Kosten    → « Kostenmodell », la carte.
// ============================================================
import { ohneText } from "./quellenGelesen1224.js"; import { euro as euroFmt } from "../../lib/format.js";
const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const euro = (n) => (n == null || n === "" || Number.isNaN(+n) ? "" : euroFmt(n));

/**
 * @param zeilen        rentab.res.zeilen (une ligne par Baustelle)
 * @param zuordnung     la liste de l'écran Kosten-Zuordnung (kostenZuordnungListe)
 * @param eigeneKosten  st.eigeneKosten
 * @param label         { kosten(kp), kategorie(k), status(s) } — les libellés de l'écran
 * @param oeffnen       (view, schluessel) => void
 */
export function controllingSuchQuellen({ zeilen, zuordnung, eigeneKosten, label = {}, oeffnen, ohneLohn = false } = {}) {   // mod-statistik 15c (11.11.2026) : `ohneLohn` — profil sans Lohn : le Gewinn d'un résultat de recherche le dit
  const L = { kosten: (kp) => s(kp && (kp.bezeichnung || kp.label)), kategorie: (k) => s(k), status: (x) => s(x), ...label };
  const geh = (view, k) => { if (oeffnen) oeffnen(view, k); };
  return [
    {
      id: "baustelle", titel: "Baustellen (Rentabilität)",
      lesen: () => liste(zeilen).filter((r) => r && s(r.baustelle)),
      felder: (r) => [r.baustelle, r.kunde, r.anr, r.defizit ? "Defizit" : ""],
      zeile: (r) => ({ titel: s(r.baustelle), art: r.defizit ? "Defizit" : "", bezug: [s(r.kunde), r.gewinn != null ? "Gewinn " + euro(r.gewinn) + (r.ohne ? ` (${ohneText(r)})` : ohneLohn ? " (ohne Lohn)" : "") : ""].filter(Boolean).join(" · ") }),
      schluessel: (r) => "baustelle:" + s(r.baustelle),
      oeffnen: (r) => geh("rentab", "baustelle:" + s(r.baustelle)),
    },
    {
      id: "zuordnung", titel: "Kosten-Zuordnung",
      lesen: () => liste(zuordnung).filter((kp) => kp && s(kp.id)),
      felder: (kp) => [L.kosten(kp), kp.bezeichnung, L.kategorie(kp.kategorie), kp.vorschlag && kp.vorschlag.label, kp.zielBaustelle, kp.baustelle, euro(kp.betrag), L.status(kp.status)],
      zeile: (kp) => ({ titel: L.kosten(kp), art: L.status(kp.status), bezug: [euro(kp.betrag), kp.vorschlag && s(kp.vorschlag.label), tagDe(kp.datum)].filter(Boolean).join(" · ") }),
      schluessel: (kp) => "zuordnung:" + s(kp.id),
      oeffnen: (kp) => geh("statzuord", "zuordnung:" + s(kp.id)),
    },
    {
      id: "eigene", titel: "Eigene Kosten",
      lesen: () => liste(eigeneKosten).filter((k) => k && s(k.id) && !k.deletedAt),
      felder: (k) => [L.kosten(k), k.bezeichnung, L.kategorie(k.kategorie), k.notiz, k.baustelle],
      zeile: (k) => ({ titel: L.kosten(k), art: L.kategorie(k.kategorie), bezug: euro(k.satzModus === "satz" ? k.satz : k.betrag) }),
      schluessel: (k) => "eigene:" + s(k.id),
      oeffnen: (k) => geh("statkosten", "eigene:" + s(k.id)),
    },
  ];
}
