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
import { maVertragAm, vertragMitVolumen } from "../../lib/vertrag.js";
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

// ============================================================
//  A6 · 23.12.2026 — lohn:vertrag_anteilig_1223 : UN CONTRAT QUI CHANGE EN PLEIN MOIS. Entscheid (ordre du Chef du 23.12.,
//  22:43 ; prets/CHEF-2243-LOHN-UND-ALLES.md, point tranché par COORD4) : le Soll du mois se partage selon les jours de
//  travail de chaque contrat. Jours de travail = lundi à vendredi, Feiertage compris (un Feiertag payé compte aussi au Ist).
//  AUS (défaut) : le Soll du contrat de fin de mois pour le mois entier. Fiche : docs/schalter/lohn-vertrag-anteilig-1223.md
// ============================================================
export const VERTRAG_ANTEILIG_SCHALTER = "lohn:vertrag_anteilig_1223";
/** Erster Monat der Regel. Davor nie : ein schon geschlossener Monat behielte sein Geld, der Folgemonat zahlte aber weniger aus dem AZK. */
export const VERTRAG_ANTEILIG_AB = "2027-01";
export const vertragAnteiligAn = () => { try { return schalterAn(VERTRAG_ANTEILIG_SCHALTER) === true; } catch { return false; } };

/** Die Verträge eines Monats mit ihren Arbeitstagen : `[{ vertrag, label, stunden, tage, von, bis }]` ; ein einziger ohne Wechsel. */
export function vertragsAbschnitte(ma, monat, sd) {
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return [];
  const [j, m] = monat.split("-").map(Number), letzter = new Date(Date.UTC(j, m, 0)).getUTCDate(), aus = [];
  for (let d = 1; d <= letzter; d++) {
    const iso = `${monat}-${String(d).padStart(2, "0")}`, da = maVertragAm(ma, iso), id = String((da && da.vertrag) || ""), wt = new Date(Date.UTC(j, m - 1, d)).getUTCDay();
    let a = aus[aus.length - 1];
    if (!a || a.vertrag !== id) { const v = vertragMitVolumen(da, sd); a = { vertrag: id, label: v ? v.label : "", stunden: v ? v.stunden : null, tage: 0, von: iso, bis: iso }; aus.push(a); }
    a.bis = iso; if (wt >= 1 && wt <= 5) a.tage += 1;
  }
  return aus;
}
/** Der Vertrag des Monats : AN mit geteiltem Soll, wenn er im Monat wechselt. Sonst (AUS, kein Wechsel, dasselbe Soll, oder ein
 *  Abschnitt ohne bekanntes Soll) der übergebene Vertrag vom Monatsende, unverändert. */
export function vertragDesMonats(ma, monat, sd, monatsende) {
  if (!vertragAnteiligAn() || !(String(monat || "") >= VERTRAG_ANTEILIG_AB) || !monatsende || !((ma && ma.vertragVerlauf) || []).length) return monatsende;
  const teile = vertragsAbschnitte(ma, monat, sd), tage = teile.reduce((s, t) => s + t.tage, 0);
  if (teile.length < 2 || !tage || teile.some((t) => !(+t.stunden > 0)) || teile.every((t) => +t.stunden === +teile[0].stunden)) return monatsende;
  return { ...monatsende, stunden: Math.round((teile.reduce((s, t) => s + t.stunden * t.tage, 0) / tage) * 100) / 100, sollQuelle: "vertrag-anteilig", anteile: teile };
}
/** Der Vertrag, nach dem ein Monat gerechnet wird, wie im Nachweis : der vom Monatsende, bei einem Wechsel mitten im Monat mit geteiltem Soll. Ohne Monat : der von heute. */
export function vertragImMonat(ma, monat, sd) {
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return vertragMitVolumen(ma, sd);
  const [j, m] = monat.split("-").map(Number), ende = `${monat}-${String(new Date(Date.UTC(j, m, 0)).getUTCDate()).padStart(2, "0")}`;
  return vertragDesMonats(ma, monat, sd, vertragMitVolumen(maVertragAm(ma, ende), sd));
}
