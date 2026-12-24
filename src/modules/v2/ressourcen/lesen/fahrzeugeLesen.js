// ============================================================
//  V2 · R-C — LECTEUR FAHRZEUGE (lecture seule). Traduit l'état du Fuhrpark en Ressourcen et Zuteilungen du contrat.
//  Ce que l'app SAIT : `status` (verfuegbar/unterwegs/werkstatt/stillgelegt ; une panne passe le véhicule en
//  « werkstatt », clé business:fz_panne_werkstatt_1213), le TÜV (`fahrzeugNutzungssperre`), les places
//  (`sitzplaetze`), les Zuordnungen datées à une personne, les permis (`fuehrerscheinStatus`).
//  Ce que l'app NE SAIT PAS (→ rapport R-C, « données manquantes ») : une date de retour d'atelier, un calendrier de
//  réservation du véhicule à l'heure, la marque « réserve » et les chantiers où une réserve est admise, la location.
//  Les Zuordnungen sont à la journée : elles occupent le véhicule du jour `von` 00:00 au lendemain de `bis` 00:00.
// ============================================================
import { tagSegment, tagVon } from "../kernBruecke.js";
import { quelleLesen } from "./quelle.js";
import { werkzeugeNehmen } from "./werkzeuge.js"; import { ohneTuevDatumAn } from "../ohneTuevDatum1224.js"; import { mitFahrerPlatz } from "../plaetze1222.js";   // AU-4.2e : fix:v2_fahrzeug_plaetze_1222 (AUS : la valeur d'avant)

const text = (s) => String(s == null ? "" : s).trim();
const OFFEN = 9e12;   // pas de fin connue

/** État du Fuhrpark → { ressourcen, belegt }. `jetzt` (minutes) : la date du contrôle TÜV (fin du besoin le plus tardif). */
export function fahrzeugeAusApp({ fahrzeuge = [], zuordnungen = [], pruefBis = null } = {}, w = {}) {
  const tag = pruefBis != null ? new Date(pruefBis * 60000) : new Date();
  const ressourcen = (fahrzeuge || []).filter((f) => f && f.id).map((f) => ({
    typ: "fahrzeug", id: f.id,
    // l'app n'a pas de calendrier du véhicule : disponible tant que le statut le permet (le statut est jugé à part)
    verfuegbar: [{ von: 0, bis: OFFEN }],
    eigenschaften: {
      kennzeichen: text(f.kennzeichen) || f.id,
      status: text(f.status) || "verfuegbar",
      sperre: typeof w.fahrzeugNutzungssperre === "function" ? w.fahrzeugNutzungssperre(f, tag) : null,
      sitze: mitFahrerPlatz(typeof w.sitzplaetze === "function" ? w.sitzplaetze(f) : (Number(f.sitze) > 0 ? Number(f.sitze) : null)),
      ...(ohneTuevDatumAn() && !text(f.tuevBis) ? { ohneTuevDatum: true } : {}),
      reserve: null, zulaessigFuer: null, extern: false,
    },
  }));
  const belegt = (zuordnungen || []).filter((z) => z && z.fahrzeugId && text(z.von)).map((z) => ({
    ressourceId: z.fahrzeugId,
    engagementId: `fuhrpark-zuordnung:${z.id || `${z.fahrzeugId}|${z.von}`}`,
    personId: text(z.mitarbeiterId) || null,
    segment: { von: tagSegment(text(z.von).slice(0, 10)).von, bis: text(z.bis) ? tagSegment(text(z.bis).slice(0, 10)).bis : OFFEN },
    rolle: "zuordnung",
  }));
  return { ressourcen, belegt };
}

/** Les conducteurs possibles d'une équipe : [{ personId, fuehrerschein: "gueltig"|"ungueltig"|"unbekannt" }].
 *  `fuehrerscheine` : { [maId]: akte } ; `null` = non lu → « unbekannt ». */
export function fahrerAusApp({ personIds = [], fuehrerscheine = null, bis = null } = {}, w = {}) {
  const jetzt = bis != null ? new Date(bis * 60000) : new Date();
  return (personIds || []).map((id) => {
    if (!fuehrerscheine || typeof w.fuehrerscheinStatus !== "function") return { personId: id, fuehrerschein: "unbekannt" };
    const st = w.fuehrerscheinStatus(fuehrerscheine[id] || null, jetzt);
    return { personId: id, fuehrerschein: st && st.fahrbereit ? "gueltig" : "ungueltig" };
  });
}

/** Lecture complète : `laden` = { fahrzeuge, zuordnungen, fuehrerscheine } (fonctions async de l'appelant). */
export async function fahrzeugeLesen({ laden = {}, werkzeuge = null, pruefBis = null } = {}) {
  const w = werkzeugeNehmen(werkzeuge);
  const [f, z, fs] = await Promise.all([quelleLesen(laden.fahrzeuge), quelleLesen(laden.zuordnungen), quelleLesen(laden.fuehrerscheine)]);
  const roh = f.stand === "gelesen" ? fahrzeugeAusApp({ fahrzeuge: f.daten, zuordnungen: z.daten || [], pruefBis }, w) : null;
  return {
    fahrzeuge: roh ? roh.ressourcen : null,
    belegt: roh ? roh.belegt : [],
    fuehrerscheine: fs.daten,
    quellen: { fahrzeuge: f.stand, zuordnungen: z.stand, fuehrerscheine: fs.stand },
    gelesenAm: tagVon(Math.floor(Date.now() / 60000)),
  };
}
