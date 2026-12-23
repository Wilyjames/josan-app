// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — L'ENTRÉE DU MORCEAU (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Clé planspiel:plan_konzept_1222.
//  ablaeufeLesen(quellen, stand, { heute, profil, freitext }) → le modèle complet, PUR (aucune lecture, aucune écriture, aucune horloge).
//   quellen (lectures existantes ; chacune peut manquer = null) :
//     modelle, dossiers, netzVerlauf, draehte, meinZwilling   ← host/quellen.js, déjà lues par la ville
//     messung, kettenDossiers                                ← ./laden.js (netz_messung, state:ketten)
//   stand : l'état commun (stunde/) — les Schichten donnent les heures ; absent : les heures sont « nicht gelesen ».
//  → { heute, kopf, modelle[53], funktionen[], wege[], punkte[], orte[], ketten[10], links[], fristen, vergleich, stunden, nichtGelesen[] }
// ============================================================
import { modelleBauen, funktionsWege } from "./modelle.js";
import { traegerAus } from "./traeger.js";
import { dossiersLesen } from "./dossiers.js";
import { kettenBauen, linksBauen } from "./netz.js";
import { fristenVergleich, traegerVergleich } from "./vergleich.js";
import { kopfBauen } from "./kopf.js";
import { stundenSumme } from "./stunden.js";
import { ZEILEN, RATTACHEMENT_VORSCHLAG } from "./rattachement.js";

export { ereignisse } from "./ereignisse.js";
export { linksJe } from "./netz.js";
export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";

const da = (v) => (v && !v.fehler ? v : null);
const listeAus = (v) => (Array.isArray(v) ? v : v && Array.isArray(v.zeilen) ? v.zeilen : null);

/** Les lignes du tableau §5 avec leurs points et leur retard en heures ; une Schicht y est comptée une fois. */
function orteBauen(modelle, punkte, stand) {
  const extra = [...new Map((punkte || []).filter((p) => p.ort && !ZEILEN.some((z) => z.key === p.ort.zeile)).map((p) => [p.ort.zeile, { key: p.ort.zeile, label: p.ort.zeileLabel, glieder: [], bedingung: p.ort.bedingung, ablaeufe: [] }])).values()];
  const ohne = (punkte || []).some((p) => !p.ort) ? [{ key: "ohne", label: "Ohne Platz in der Kette", glieder: [], bedingung: null, ablaeufe: [] }] : [];
  return [...ZEILEN, ...extra, ...ohne].map((z) => {
    const l = punkte ? punkte.filter((p) => (p.ort ? p.ort.zeile : "ohne") === z.key) : null, haengt = l ? l.filter((p) => p.zustand !== "gruen") : null;
    const s = haengt ? stundenSumme(haengt, stand) : null;
    const fehlt = !stand ? null : z.bedingung ? (stand.bedingungen.find((b) => b.key === z.bedingung) || {}).messung?.abstandStunden ?? null
      : z.glieder.length ? stand.glieder.filter((g) => z.glieder.includes(g.nr)).reduce((a, g) => (a == null || g.verlustStunden == null ? null : a + g.verlustStunden), 0) : null;
    return { key: z.key, label: z.label, glieder: z.glieder, bedingung: z.bedingung, vorschlag: RATTACHEMENT_VORSCHLAG && z.ablaeufe.length > 0, modelle: z.ablaeufe.map((id) => modelle.je.get(id)), punkte: l,
      laeuft: l ? l.length : null, haengt: haengt ? haengt.length : null, verzugStunden: haengt && !haengt.length ? 0 : s ? s.wert : null, ohneStunden: s ? s.ohne : null, fehlendeStunden: fehlt,
      zustand: !l ? null : l.some((p) => p.zustand === "rot") ? "rot" : haengt.length ? "orange" : l.length ? "gruen" : "leer" };
  });
}

export function ablaeufeLesen(quellen = {}, stand = null, { heute, profil = null, freitext = false, quelleText, jaHaengt = false } = {}) {
  const q = quellen || {}, verlauf = da(q.netzVerlauf), messung = da(q.messung), dossiers = da(q.dossiers);
  const modelle = modelleBauen({ modelle: listeAus(da(q.modelle)), stufen: verlauf ? verlauf.stufen : null, funktionNamen: q.funktionNamen || null });
  const traeger = traegerAus(verlauf, heute), ketten = kettenBauen();
  const D = dossiersLesen({ dossiers, kettenDossiers: listeAus(da(q.kettenDossiers)), ketten: new Map(ketten.map((k) => [k.code, k])), modelle, traeger, stand, heute, profil, freitext, jaHaengt, profilBesetzt: q.profilBesetzt || null, funktionNamen: q.funktionNamen || null });
  const punkte = D.punkte, haengt = punkte ? punkte.filter((p) => p.zustand !== "gruen") : null;
  const nichtGelesen = [...modelle.nichtGelesen, ...D.nichtGelesen];
  if (!stand) nichtGelesen.push({ quelle: "Stunden der Woche", text: "Stunden der Woche nicht gelesen: der Verzug steht nur in Werktagen." });
  if (!messung) nichtGelesen.push({ quelle: "Messung", text: "Gemessene Dauer des Netzes nicht gelesen." });
  if (!verlauf) nichtGelesen.push({ quelle: "Netz", text: "Was der Zwilling gerade macht: nicht gelesen." });
  const summe = haengt ? stundenSumme(haengt, stand) : null;
  return {
    heute, gelesen: D.gelesen, kopf: kopfBauen(punkte, { profil, meinZwilling: q.meinZwilling, verlauf, heute, modelle }),
    modelle: modelle.modelle, wege: funktionsWege(modelle.modelle), punkte, orte: orteBauen(modelle, punkte, stand), ketten, links: linksBauen({ draehte: listeAus(da(q.draehte)), ...(quelleText ? { quelleText } : {}) }),
    fristen: fristenVergleich(modelle.modelle, { messung, dossiers }), vergleich: traegerVergleich(punkte, { traeger, messung, stand }),
    stunden: { verzug: haengt && !haengt.length ? 0 : summe ? summe.wert : null, ohne: summe ? summe.ohne : null, gruende: summe ? summe.gruende : [] }, nichtGelesen,
  };
}
