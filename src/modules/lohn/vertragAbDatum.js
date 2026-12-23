// ============================================================
//  23.12.2026 · P7-LOHN — lohn:vertrag_ab_datum_1223 : UN CHANGEMENT DE CONTRAT DIT À PARTIR DE QUAND.
//  Le clic sur la Vertragsart valait à partir du jour du clic. Le Soll du mois est celui du contrat de FIN de mois
//  (nachweis.js, L-B4) : préparer le 28.12 le Minijob de janvier jugeait tout décembre comme un Minijob — les
//  heures d'un mois entier partaient au compte AZK et le Feiertag n'était plus payé.
//  AN : l'écran demande « gültig ab », proposé au 1er du mois suivant ; un mois clos est refusé ; le Feiertag se
//  juge au contrat du JOUR et la limite Minijob ne vaut que si le contrat était déjà geringfügig le 1er.
//  AUS (défaut) : le jour du clic, comme hier. Fiche : docs/schalter/lohn-vertrag-ab-datum-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { maVertragAm } from "../../lib/vertrag.js";
import { istGeringfuegig } from "../../lib/lnOptimierung.js";

export const VERTRAG_AB_DATUM_SCHALTER = "lohn:vertrag_ab_datum_1223";
export const vertragAbDatumAn = () => { try { return schalterAn(VERTRAG_AB_DATUM_SCHALTER) === true; } catch { return false; } };

export const deutsch = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/** « TT.MM.JJJJ » ou « JJJJ-MM-TT » → ISO ; un jour qui n'existe pas → null. */
export function tagLesen(text) {
  const t = String(text || "").trim(), de = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t), iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  const [j, m, d] = de ? [+de[3], +de[2], +de[1]] : iso ? [+iso[1], +iso[2], +iso[3]] : [0, 0, 0];
  if (!j) return null;
  const x = new Date(Date.UTC(j, m - 1, d));
  return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? x.toISOString().slice(0, 10) : null;
}
export function ersterDesFolgemonats(heute) {
  return new Date(Date.UTC(+heute.slice(0, 4), +heute.slice(5, 7), 1)).toISOString().slice(0, 10);
}

/** Der Vertrag, der bis zum künftigen Wechsel noch läuft : `{ vertrag, bis }` oder null (nur AN). */
export function vertragNochBis(ma, heute) {
  if (!vertragAbDatumAn()) return null;
  const v = ((ma && ma.vertragVerlauf) || []).filter((e) => e && String(e.bis || "") >= heute).sort((a, b) => (a.bis < b.bis ? -1 : 1))[0];
  return v ? { vertrag: v.vertrag, bis: v.bis, text: deutsch(v.bis) } : null;
}

/** Die Minijob-Grenze eines Monats : AN nur, wenn der Vertrag schon am 1. geringfügig war ; AUS immer true. */
export const minijobSchonAmErsten = (ma, monat) => !vertragAbDatumAn() || istGeringfuegig(maVertragAm(ma, `${monat}-01`));
/** Der Vertrag, der den Feiertag beurteilt : AN der des TAGES, AUS der übergebene (Monatsende). */
export const maAmFeiertag = (ma, iso, monatsende) => (vertragAbDatumAn() ? maVertragAm(ma, iso) : monatsende);
