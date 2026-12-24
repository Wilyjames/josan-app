// ============================================================
//  23.12.2026 · lohn:vertrag_ab_datum_1223 — « JUST » OU « FAUX », sans nom ni montant (question de COORD2). Outil de mesure, PAS du code de l'app.
//  Il lit une sauvegarde de l'app (lib/backup.js, champ `keys`), calcule le mois deux fois par les portes de l'écran Lohn
//  (lnAbgleichVergleich) : la carte des clés d'aujourd'hui, puis la même avec cette clé allumée. Rien n'est écrit dans l'app.
//  Pour chaque ligne qui bouge, la règle de la fiche (docs/schalter/lohn-vertrag-ab-datum-1223.md) est rejugée ICI, à part du calcul :
//   · sans changement de contrat au milieu du mois, rien ne bouge ;
//   · le Feiertag suit le contrat du JOUR : sans Feiertag (lundi à vendredi) où ce contrat et celui de la fin du mois diffèrent, « abwesenheiten » ne bouge pas ;
//     s'il y en a, plus pour qui était Vollzeit ce jour-là, moins pour qui ne l'était pas encore ;
//   · la limite Minijob tombe seulement si le contrat n'était pas geringfügig le 1er et l'est à la fin : le Brutto monte ou reste, jamais moins ;
//   · sinon, à part le Feiertag, seul le compte AZK bouge, dans l'autre sens et jamais plus que lui (les heures d'un Feiertag comptent au compte) ;
//   · heures travaillées, Grundlohn, Zuschläge et VMA ne bougent jamais.
//  Ce qu'il NE juge PAS : combien d'heures doit un mois à deux contrats (question ouverte au Chef dans la fiche), ni le mois suivant.
//  À partir de janvier 2027, lohn:vertrag_anteilig_1223 partage le Soll entre deux contrats : les deux calculs la tiennent éteinte, le verdict ne parle que de cette clé-ci.
//  Pour de vraies données : voir le mode d'emploi en bas du banc src/modules/lohn/__tests__/p7-vertrag-ab-datum-urteil-1223.test.js.
// ============================================================
import { lnAbgleichVergleich } from "../../src/modules/lohn/lnAbgleichVergleich.js";
import { _readFromFuerBank } from "../../src/data/backendFlag.js";
import { feiertageFuerJahr } from "../../src/lib/lohn.js";

export const KEY = "lohn:vertrag_ab_datum_1223";
const ANTEILIG = "lohn:vertrag_anteilig_1223";
const R2 = (x) => Math.round((+x || 0) * 100) / 100, plus1 = (iso) => new Date(Date.parse(iso + "T12:00:00Z") + 864e5).toISOString().slice(0, 10);
const letzter = (monat) => new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0)).toISOString().slice(0, 10);
/** Le contrat d'un jour, relu ici sans la fonction de l'app : la première période qui finit ce jour-là ou après, sinon le contrat d'aujourd'hui. */
export function vertragDesTages(ma, iso) {
  const v = (Array.isArray(ma.vertragVerlauf) ? ma.vertragVerlauf : []).filter((e) => e && String(e.bis || "") >= iso).sort((a, b) => (a.bis < b.bis ? -1 : 1))[0];
  return String((v ? v.vertrag : ma.vertrag) || "");
}
const gering = (v) => v.startsWith("geringfuegig"), voll = (v) => v.startsWith("vollzeit");

/** → { urteil: "JUST" | "FAUX" | "UNKLAR" | "KEIN FALL", monat, wechsel, bewegt, unveraendert, ohneZeile, gleicherName, falsch } : des nombres, jamais un nom ni un montant. */
export function urteil({ keys = {}, karte = {}, monat, heute = null, feiertageVon = null } = {}) {
  const sd = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) }, leute = (sd.mitarbeiter || []).filter(Boolean);
  const tafel = (an) => { _readFromFuerBank({ ...karte, [ANTEILIG]: "aus", [KEY]: an ? "an" : "aus" });
    return new Map(lnAbgleichVergleich({ keys, monate: [monat], heute, bezahltAlt: "aus" }).zeilen.map((z) => [`${z.bereich}|${z.name}`, z])); };
  let vor, nach, feiertage;
  try { vor = tafel(false); nach = tafel(true); feiertage = (feiertageVon || (() => feiertageFuerJahr((sd.zuschlaege || {}).feiertage || [], +monat.slice(0, 4), sd)))().map((f) => String((f && f.datum) || f || "").slice(0, 10)).filter((d) => d.startsWith(monat) && ![0, 6].includes(new Date(d + "T12:00:00Z").getUTCDay())); }
  finally { _readFromFuerBank(null); }
  const aus = { urteil: "", monat, wechsel: 0, bewegt: 0, unveraendert: 0, ohneZeile: 0, gleicherName: 0, falsch: 0 }, ende = letzter(monat);
  const istMitten = (m) => (m.vertragVerlauf || []).some((e) => e && String(e.bis || "").startsWith(monat) && plus1(e.bis).startsWith(monat)), gesehen = new Set();
  for (const k of new Set([...vor.keys(), ...nach.keys()])) {
    const name = k.slice(k.indexOf("|") + 1), a = vor.get(k) || {}, n = nach.get(k) || {}, d = (f) => R2((n[f + "Neu"] || 0) - (a[f + "Neu"] || 0));
    const mit = leute.filter((m) => m.name === name), ma = mit.length === 1 ? mit[0] : null;
    const mitten = !!ma && istMitten(ma); gesehen.add(name);
    if (mit.length > 1 && mit.some(istMitten)) { aus.gleicherName++; continue; }   // deux personnes du même nom : la ligne ne dit pas laquelle
    const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"], bewegt = FELDER.some((f) => d(f) !== 0);
    if (mitten) { aus.wechsel++; if (bewegt) aus.bewegt++; else aus.unveraendert++; } else { if (bewegt) aus.falsch++; continue; }
    const vEnde = vertragDesTages(ma, ende), feier = feiertage.map((f) => vertragDesTages(ma, f)), mehr = feier.some((v) => voll(v) && !voll(vEnde)), weniger = feier.some((v) => !voll(v) && voll(vEnde));
    const grenze = !gering(vertragDesTages(ma, monat + "-01")) && gering(vEnde), rest = R2(d("brutto") - d("abwesenheiten"));
    const ok = (d("abwesenheiten") === 0 || (mehr && d("abwesenheiten") > 0) || (weniger && d("abwesenheiten") < 0)) && (grenze ? d("brutto") >= 0 && !weniger : rest === 0 || (rest * d("abwesenheiten") < 0 && Math.abs(rest) <= Math.abs(d("abwesenheiten")))) && rest === d("azk") && ["stunden", "grundlohn", "zuschlaege", "vma"].every((f) => d(f) === 0);
    if (!ok) aus.falsch++;
  }
  aus.ohneZeile = leute.filter((m) => istMitten(m) && !gesehen.has(m.name)).length;   // contrat changé, mais aucune paie ce mois : rien à juger
  aus.urteil = aus.falsch ? "FAUX" : aus.gleicherName ? "UNKLAR" : aus.wechsel ? "JUST" : "KEIN FALL";
  return aus;
}
