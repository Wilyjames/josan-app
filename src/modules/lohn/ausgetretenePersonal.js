// ============================================================
//  23.12.2026 · P7-LOHN — lohn:austritt_abwesenheit_1223 : LE DERNIER MOIS DE CELUI QUI EST PARTI.
//  Le registre `sd.austritte` « paie une dernière fois » (lib/stammdaten.js, S15) : les Einsätze d'un homme dont
//  la fiche est retirée restent payés. Ses Urlaub, Krank et Feiertag du même mois ne l'étaient plus — les cartes
//  de catégories ne parcouraient que les fiches vivantes — et une fiche retirée APRÈS la fin du mois faisait
//  perdre la retenue AZK de ce mois, versée ensuite une deuxième fois à la clôture du compte.
//  AN : pour un mois où il était encore là, il compte comme avec sa fiche, jusqu'au jour de sa sortie compris.
//  AUS (défaut) : `[]`, le calcul d'aujourd'hui. Un mois clos garde sa photo dans les deux cas.
//  Fiche : docs/schalter/lohn-austritt-abwesenheit-1223.md
// ============================================================
import { namensSchluessel } from "../../lib/format.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";
import { austritte, ausgeschiedenerStamm, austrittAbwesenheitAn } from "../../lib/stammdaten.js";

const tag = (v) => String(v || "").slice(0, 10);

/** Les sortis dont la sortie tombe au plus tôt dans `abMonat` (AAAA-MM), comme des fiches de chantier.
 *  Exclus : le Büro (gardé au registre), celui dont une fiche vivante porte le nom, celui qui n'a aucun Einsatz. */
export function ausgetretenesPersonal({ sd, abMonat, einsaetze = [] }) {
  if (!austrittAbwesenheitAn() || !abMonat) return [];
  const kandidaten = Object.entries(austritte(sd)).filter(([id, e]) => e && e.name && e.einsatzbereich !== "buero"
    && tag(e.datum).slice(0, 7) >= abMonat && ausgeschiedenerStamm(sd, id));
  if (!kandidaten.length) return [];
  const lebend = new Set(((sd && sd.mitarbeiter) || []).filter((m) => m && m.name).map((m) => namensSchluessel(m.name)));
  const imPlan = new Set((einsaetze || []).filter((e) => e && e.name).map((e) => namensSchluessel(e.name)));
  return kandidaten
    .filter(([, e]) => !lebend.has(namensSchluessel(e.name)) && imPlan.has(namensSchluessel(e.name)))
    .map(([id, e]) => ({ id, name: e.name, vertrag: e.vertrag || "", austritt: tag(e.datum), ausgeschieden: true,
      ...(e.eintritt ? { eintritt: e.eintritt } : {}), ...(Array.isArray(e.vertragVerlauf) && e.vertragVerlauf.length ? { vertragVerlauf: e.vertragVerlauf } : {}) }));
}

/** Le personnel de chantier d'un mois : les fiches vivantes, puis (clé AN) les sortis encore là ce mois-là. */
export const monatsPersonal = (sd, monat, einsaetze) => [...baustellenPersonal((sd && sd.mitarbeiter) || []), ...ausgetretenesPersonal({ sd, abMonat: monat, einsaetze })];

/** Aucun jour d'absence payé après la sortie. Une fiche vivante passe telle quelle. */
export const bisAustritt = (ma, kategorien) => (ma && ma.ausgeschieden && ma.austritt
  ? (kategorien || []).filter((k) => tag(k && k.datum) <= ma.austritt) : kategorien);
