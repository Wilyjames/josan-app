// Teil « bau » (script d'origine : ausfuhr/s2.js) : les maisons de la ville, une par domaine et une par métier. Livre BAU :
//   { <domaene> | "profil/<métier>": { art, ms, m: le bâtiment dessiné ou null, alt: les angaben de l'intérieur } | { fehler } }.
// Après un changement, seuls les lieux touchés sont relus (hilfe/orte.js) ; les autres gardent leur réponse, avec l'heure de leur lecture.
// Un lieu qui ne se lit pas garde sa raison (`fehler`), les autres restent ; si aucun ne se lit, le Teil entier est en échec.
// Une clé tombée (la copie de l'appareil) ne touche que les lieux qui en dépendent : ils gardent leur dernière bonne réponse avec `fehlt` (les mots) et `seit`
// (l'heure de leur lecture), ou disent « nicht gelesen » (hilfe/luecke.js) ; ils sont relus dès que la clé revient.
import { buendel, glockeTot, innenLeser, grundVon, vorlesen, GLEICHZEITIG, tankSelbst } from "../hilfe/innenLauf.js";
import { zuLesen } from "../hilfe/orte.js";
import { fallenFuer, gehalten, worteFuer, davorVon } from "../hilfe/luecke.js";
import { nurNebensache } from "../gefallen.js";
import { gleicherWert } from "../vergleich.js";
import { REST, WIRD } from "../oeffnen.js";

/** Les lieux, dans l'ordre de la page. Le test compare cette liste à celle de l'app : un lieu nouveau y manque → rouge. */
export const DOMAENEN = ["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "projekte", "berichte", "finanzen", "verwaltung", "qm", "antraege", "kommunikation", "signale", "sakra", "zwilling"];
export const PROFILE = ["einsatzleiter", "chefin", "projektmanager", "statistiker", "master", "teamleiter", "lnb", "verwaltung", "qm", "fuhrpark", "unterkunft", "fahrgemeinschaft", "material", "kraftstoff", "mitarbeiter", "lohn"];
const ORTE = [...DOMAENEN.map((d) => [d, { domaene: d, ziel: null }]), ...PROFILE.map((p) => ["profil/" + p, { domaene: "profil", ziel: p }])];

/** Les maisons dont les chiffres viennent des coûts de la Statistik (host/innenW3Lesen1222.js : ergebnisse, wirtschaft, kostenOffen). */
export const KOSTEN_HAEUSER = ["finanzen", "profil/chefin", "profil/statistiker"];
export const VOLL_MS = 600000;
/** Les maisons du premier temps d'une ouverture (oeffnen.js) : la semaine, les personnes, les chantiers et ce qui les porte. Les autres (argent, projets, Werkstatt) coûtent plus de la moitié du temps. */
export const FRUEH = ["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "berichte", "verwaltung", "qm", "antraege", "kommunikation", "signale", "sakra", "profil/einsatzleiter", "profil/teamleiter", "profil/master"];
const NAMEN = ORTE.map(([n]) => n);
/** Un BAU → ce avec quoi il a été lu. Faible : oublié avec lui. */
const WORAUS = new WeakMap();
const schlecht = (o) => !o || !!o.fehler || o.art === "fehler" || !!o.fehlt;
const angaben = (m) => ({ titel: m.titel, stand: m.stand, n: (m.objekte || []).length, ng: m.nichtGelesen, ablaeufe: m.ablaeufe, signale: m.signale, links: m.links });

/** Ces lieux (une partie d'ORTE) avec ce lecteur → { lieu: { art, ms, m, alt } | { fehler } }. */
export async function orteLesen(lesen, namen = NAMEN) {
  const orte = ORTE.filter(([n]) => namen.includes(n)), werte = await buendel(orte, GLEICHZEITIG, async ([, ref]) => {
    const t = Date.now();
    try {
      const r = await lesen(ref);
      return { art: r && r.art, ms: Date.now() - t, m: (r && r.modell && r.modell.modell1222) || null, alt: r && r.modell ? angaben(r.modell) : null };
    } catch (e) { return { fehler: grundVon(e) }; }
  });
  return Object.fromEntries(orte.map(([n], i) => [n, werte[i]]));
}
/** Une maison → le lecteur qui l'a lue, avec ses sources : « glocke » refait ses compteurs sans rien relire d'autre. Par maison, car BAU en garde d'un passage à l'autre. */
const LESER = new WeakMap();
export const leserVon = (o) => (o && LESER.get(o)) || null;
/** Cette maison dit-elle elle-même que les Tankanfragen (ou ce qui en vit) ne sont pas lues ? Sinon le trou se dit pour elle (`ohne`) : « Zwilling » perdait ses cas de Kraftstoff sans un mot. */
const sagtTank = (m) => /(Tankanfragen|Kraftstoff|Fahrten)[^"]{0,40}: nicht gelesen/.test(JSON.stringify(m));
/** Quand cette maison de ce BAU a été lue (ms), ou null. */
export const gelesenAm = (BAU, n) => ((WORAUS.get(BAU) || {}).am || {})[n] ?? null;
/** L'heure et la durée d'une lecture ne sont pas un changement : sans cela BAU n'était jamais « gleich », et tout ce qui en dépend repartait. */
const EGAL = ORTE.flatMap(([n]) => [`BAU.${n}.ms`, `BAU.${n}.alt.stand.gelesenAm`]);

export const teil = {
  name: "bau", braucht: ["I", "IQ", "Q"], liefert: ["BAU"],
  gern: ["AS"],   // l'état de l'app lu avant : sans lui, l'Einsatzleitung dit « Bestätigt: nicht gelesen »
  // Paie : la lecture de Finanzen passe par `ohnePaie` (innenW3Lesen1222.js) ; seule la somme déposée par Baustelle (lohnkosten) est lue, avec le droit aux coûts.
  // relevé par Postgres pendant la lecture (scripts/planspiel-direkt-1223/kern-bank.mjs), plus les tables où vivent les clés lues
  // uhr : une Schicht finie devient passée sans qu'aucune table ne change (C4-ABNAHME-3, M2)
  tabellen: ["uhr", REST, "anschlag_kv_eintraege", "antraege_kv_eintraege", "arbeitsunfaelle", "ausgangsdokumente", "baustellen_kv_hinweise", "bestaetigung_kv_eintraege", "chat_kv_nachrichten", "dateien_kv_eintraege", "dokumentationen", "dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", "durchfuehrung_kv_eintraege", "event_log", "fahrgemeinschaft_kv_eintraege", "fahrzeuge", "fuhrpark_kv_eintraege", "ist_zeiten", "kraftstoff_kv_eintraege", "kraftstoff_lexoffice_belege", "kraftstoff_wochen", "ln_kv_nachweise", "lohnkosten_kv_perioden", "ma_kv_qualis", "material_kv_eintraege", "netz_motor_aktionen", "netz_motor_einstellungen", "netz_motor_uhr", "netz_motor_vorgaenge", "netz_signal_regler", "personalakte_kv_dokumente", "plan_bloecke", "plan_wochen", "planung_kv_eintraege", "psa_quittungen", "qm_kv_eintraege", "rechnung_kv_eintraege", "rest_kv_eintraege", "schicht_bestaetigungen", "schicht_zeilen", "schichten", "statistik_kv_eintraege", "tagesbericht_einstellungen", "tagesbericht_erinnerungen", "tagesbericht_fenster", "tagesbericht_funktionen", "tagesbericht_personen", "tagesbericht_tage", "tagesbericht_zuordnungen", "unterkunft_kv_eintraege", "wochenplan_versand", "zeitbefunde", "zwilling_anker", "zwilling_auftraege", "zwilling_fakten", "zwilling_katalog", "zwilling_profil_traeger", "zwilling_vertretung", "zwilling_vertretung_recht",
    // le temps réel de l'app annonce la CLÉ changée (app_state_signal), pas la table
    "app_state#app:stammdaten", "app_state#plan:index", "app_state#plan:week:*", "app_state#state:anschlaege", "app_state#state:antraege", "app_state#state:anwesen", "app_state#state:auditmappen", "app_state#state:baustellenfotos", "app_state#state:buero", "app_state#state:buerokonfig", "app_state#state:conf", "app_state#state:conf2", "app_state#state:dateien_status", "app_state#state:datencenter", "app_state#state:dispomsgs", "app_state#state:distanzmatrix", "app_state#state:dokumentationen", "app_state#state:dokumente", "app_state#state:durchfuehrung", "app_state#state:erloeszuordnung", "app_state#state:fahrgemeinschaft", "app_state#state:fahrgemeinschaft_probleme", "app_state#state:fahrgemeinschaft_vorschlaege", "app_state#state:fahrgemeinschaften", "app_state#state:finanzen", "app_state#state:fuelreq", "app_state#state:fuelwk", "app_state#state:fuhrpark", "app_state#state:ist", "app_state#state:lnanfragen", "app_state#state:notation", "app_state#state:warueck", "app_state#state:kundenkataloge", "app_state#state:ln", "app_state#state:lohnkosten", "app_state#state:material", "app_state#state:msgs", "app_state#state:nachtraege", "app_state#state:nachweis", "app_state#state:nichtkonformitaeten", "app_state#state:personalakte", "app_state#state:projekte", "app_state#state:psaq", "app_state#state:qualis", "app_state#state:rechnreg", "app_state#state:rechnungzuordnung", "app_state#state:sonstige_antraege", "app_state#state:statistik", "app_state#state:statistik_befunde", "app_state#state:statistik_entscheidungen", "app_state#state:statistik_wirtschaftregeln", "app_state#state:tankbelegzuordnung", "app_state#state:unterkunft", "app_state#state:unterkunft_probleme", "app_state#state:unterkunft_vertraege", "app_state#state:unterkunft_zahlungen", "app_state#state:unterkunft_zuordnungen", "app_state#state:verwaltung", "app_state#state:wa", "app_state#state:wa_ohne", "app_state#state:zeitbefunde"],
  egal: EGAL,
  // la cloche n'est pas ici : un message ne refait que ses compteurs (Teil « glocke »)
  async rechne(K, { geaendert = null, alt = null, gefallen = () => [], luecke = () => {} } = {}) {
    if (!alt) vorlesen(K).catch(() => {});   // tout est à lire : ensemble
    const lesen = await innenLeser(K);
    const jetzt = { IQ: K.IQ, Q: K.Q, AS: K.werte.get("AS"), tor: K.spuren.get("quellen"), heute: K.heute, profil: K.profil }, vor = alt && WORAUS.get(alt.BAU);
    // l'heure fait vieillir les maisons (« seit 2 Std. », une nuit finie) : tout est relu, mais au plus toutes les 10 minutes, elle sonne chaque minute
    const uhr = !!geaendert && geaendert.includes("uhr"), alt10 = !!vor && K.jetzt - vor.voll >= VOLL_MS, grund = geaendert && geaendert.filter((y) => y !== "uhr" && y !== REST);
    const nur = vor && !(uhr && alt10) && vor.heute === jetzt.heute && vor.profil === jetzt.profil && (vor.IQ === jetzt.IQ || gleicherWert(vor.IQ, jetzt.IQ))
      ? zuLesen(NAMEN, { geaendert: grund, schlecht: NAMEN.filter((n) => schlecht(alt.BAU[n])), tor: vor.tor !== jetzt.tor || vor.AS !== jetzt.AS, leitstand: vor.Q !== jetzt.Q }) : null;
    jetzt.voll = nur ? vor.voll : K.jetzt;
    const nurDiese = Array.isArray(K.erst) ? K.erst : null, neu = await orteLesen(lesen, nurDiese ? (nur ? nur.filter((n) => nurDiese.includes(n)) : nurDiese) : K.erst === true ? FRUEH : nur || NAMEN);   // une liste (zwillingNeu) : seulement ces maisons, et après un changement seulement celles qu'il touche
    const BAU = Object.fromEntries(NAMEN.map((n) => [n, neu[n] || (K.erst === true || (nurDiese && !(nur && nurDiese.includes(n))) ? { fehler: WIRD, offen: true } : alt.BAU[n])]));
    for (const o of Object.values(neu)) LESER.set(o, lesen);
    // chaque lieu lu à l'instant : l'heure de ce passage ; les autres gardent la leur
    const quelle = alt ? alt.BAU : davorVon(K, "BAU").wert, her = quelle && WORAUS.get(quelle), gilt = !!her && her.heute === jetzt.heute && her.profil === jetzt.profil, tot = gefallen();
    jetzt.am = { ...(nur ? vor.am : {}), ...Object.fromEntries(Object.keys(neu).map((n) => [n, K.jetzt])) };
    const weg = !tot.length || tot[0] === "*" ? [] : Object.keys(neu).map((n) => [n, fallenFuer(n, tot)]).filter(([n, keys]) => keys.length && BAU[n].art !== "verweigert");
    // seules les Tankanfragen sont tombées, et rien d'avant à montrer : les lecteurs des maisons disent eux-mêmes ce trou (K7) ; sauf là où comptent aussi les coûts, jamais un demi-compte.
    // De même quand il ne manque que des photos, des dossiers ou des statistiques (gefallen.js#NEBENSACHE) : la maison se montre et nomme ce trou
    const selbst = weg.length > 0 && await tankSelbst(tot);
    for (const [n, keys] of weg) {
      const davor = gilt ? quelle[n] : null; if (!(davor && davor.m) && ((selbst && !KOSTEN_HAEUSER.includes(n)) || nurNebensache(teil, keys))) { if (BAU[n].m && !(selbst && sagtTank(BAU[n].m))) { BAU[n] = { ...BAU[n], ohne: worteFuer(keys) }; LESER.set(BAU[n], lesen); } continue; } BAU[n] = gehalten({ keys, davor, am: gilt && her.am ? her.am[n] : null, gilt }); jetzt.am[n] = BAU[n].seit ?? null;
      if (BAU[n].m && leserVon(davor)) LESER.set(BAU[n], leserVon(davor));   // « glocke » refait ses compteurs sur les sources de CETTE lecture
    }
    // la cloche est tombée : la maison « Signale » ne vit que d'elle et garde sa dernière lecture ; les autres le disent par le Teil « glocke »
    if (neu.signale && BAU.signale.art !== "verweigert") { const g = await glockeTot(); if (g.length) { const d = gilt ? quelle.signale : null; BAU.signale = gehalten({ keys: g, davor: d, am: gilt && her.am ? her.am.signale : null, gilt }); jetzt.am.signale = BAU.signale.seit ?? null; LESER.set(BAU.signale, lesen); } }
    // rien de frais : le Teil échoue comme avant, avec la clé tombée pour raison (lauf.js)
    if (tot.length && NAMEN.every((n) => schlecht(BAU[n]) || !BAU[n].art)) return { BAU };
    if (tot.length && tot[0] !== "*") { const seit = NAMEN.map((n) => BAU[n].seit).filter((x) => x != null); luecke(tot, { worte: worteFuer(tot), seit: seit.length ? Math.min(...seit) : null }); }
    if (NAMEN.every((n) => schlecht(BAU[n]) || !BAU[n].art)) throw new Error("kein Ort gelesen: " + (BAU[NAMEN[0]].fehler || "nicht gelesen"));
    // le moteur garde l'ancien objet s'il est égal au nouveau : il vient alors de la même lecture. S'il diffère, il garde sa provenance (passage abandonné → relu)
    WORAUS.set(BAU, jetzt); if (alt && gleicherWert(alt.BAU, BAU, EGAL, "BAU")) WORAUS.set(alt.BAU, jetzt);
    return { BAU };
  },
};
