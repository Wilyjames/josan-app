// Teil « bau » (script d'origine : ausfuhr/s2.js) : les maisons de la ville, une par domaine et une par métier. Livre BAU :
//   { <domaene> | "profil/<métier>": { art, ms, m: le bâtiment dessiné ou null, alt: les angaben de l'intérieur } | { fehler } }.
// Après un changement, seuls les lieux touchés sont relus (hilfe/orte.js) ; les autres gardent leur réponse, avec l'heure de leur lecture.
// Un lieu qui ne se lit pas garde sa raison (`fehler`), les autres restent ; si aucun ne se lit, le Teil entier est en échec.
// Une clé tombée (la copie de l'appareil) ne touche que les lieux qui en dépendent : ils gardent leur dernière bonne réponse avec `fehlt` (les mots) et `seit`
// (l'heure de leur lecture), ou disent « nicht gelesen » (hilfe/luecke.js) ; ils sont relus dès que la clé revient.
import { buendel, innenLeser, grundVon, GLEICHZEITIG } from "../hilfe/innenLauf.js";
import { zuLesen } from "../hilfe/orte.js";
import { fallenFuer, gehalten, istGlocke, worteFuer, davorVon } from "../hilfe/luecke.js";
import { gleicherWert } from "../vergleich.js";

/** Les lieux, dans l'ordre de la page. Le test compare cette liste à celle de l'app : un lieu nouveau y manque → rouge. */
export const DOMAENEN = ["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "projekte", "berichte", "finanzen", "verwaltung", "qm", "antraege", "kommunikation", "signale", "sakra", "zwilling"];
export const PROFILE = ["einsatzleiter", "chefin", "projektmanager", "statistiker", "master", "teamleiter", "lnb", "verwaltung", "qm", "fuhrpark", "unterkunft", "fahrgemeinschaft", "material", "kraftstoff", "mitarbeiter", "lohn"];
const ORTE = [...DOMAENEN.map((d) => [d, { domaene: d, ziel: null }]), ...PROFILE.map((p) => ["profil/" + p, { domaene: "profil", ziel: p }])];

export const VOLL_MS = 600000;
const NAMEN = ORTE.map(([n]) => n);
/** Un BAU → ce avec quoi il a été lu. Faible : oublié avec lui. */
const WORAUS = new WeakMap();
const schlecht = (o) => !o || !!o.fehler || o.art === "fehler" || !!o.fehlt;
/** Les Signale de la personne connectée, en une empreinte ; null = pas lus (les maisons sont alors relues). */
async function glockeVon(K) {
  try { const M = await import("../../../planspiel1215/host/innenMeldungen1220.js"), wer = M.sitzungsWer(K.profil); return wer && M.innenMeldungenAn() ? JSON.stringify(await M.innenMeldungenLesen(wer)) : "aus"; } catch { return null; }
}

const angaben = (m) => ({ titel: m.titel, stand: m.stand, n: (m.objekte || []).length, ng: m.nichtGelesen, ablaeufe: m.ablaeufe, signale: m.signale, links: m.links });

export const teil = {
  name: "bau", braucht: ["I", "IQ", "Q"], liefert: ["BAU"],
  gern: ["AS"],   // l'état de l'app lu avant : sans lui, l'Einsatzleitung dit « Bestätigt: nicht gelesen »
  // Paie : la lecture de Finanzen passe par `ohnePaie` (innenW3Lesen1222.js) ; seule la somme déposée par Baustelle (lohnkosten) est lue, avec le droit aux coûts.
  // relevé par Postgres pendant la lecture (scripts/planspiel-direkt-1223/kern-bank.mjs), plus les tables où vivent les clés lues
  // uhr : une Schicht finie devient passée sans qu'aucune table ne change (C4-ABNAHME-3, M2)
  tabellen: ["uhr", "anschlag_kv_eintraege", "antraege_kv_eintraege", "arbeitsunfaelle", "ausgangsdokumente", "baustellen_kv_hinweise", "bestaetigung_kv_eintraege", "chat_kv_nachrichten", "dateien_kv_eintraege", "dokumentationen", "dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", "durchfuehrung_kv_eintraege", "event_log", "fahrgemeinschaft_kv_eintraege", "fahrzeuge", "fuhrpark_kv_eintraege", "ist_zeiten", "kraftstoff_kv_eintraege", "kraftstoff_wochen", "ln_kv_nachweise", "lohnkosten_kv_perioden", "ma_kv_qualis", "material_kv_eintraege", "notifications", "netz_motor_aktionen", "netz_motor_einstellungen", "netz_motor_uhr", "netz_motor_vorgaenge", "netz_signal_regler", "notification_quittungen", "personalakte_kv_dokumente", "plan_bloecke", "plan_wochen", "planung_kv_eintraege", "qm_kv_eintraege", "rechnung_kv_eintraege", "rest_kv_eintraege", "schicht_bestaetigungen", "schicht_zeilen", "schichten", "statistik_kv_eintraege", "tagesbericht_einstellungen", "tagesbericht_erinnerungen", "tagesbericht_fenster", "tagesbericht_funktionen", "tagesbericht_personen", "tagesbericht_tage", "tagesbericht_zuordnungen", "unterkunft_kv_eintraege", "wochenplan_versand", "zeitbefunde", "zwilling_anker", "zwilling_auftraege", "zwilling_fakten", "zwilling_katalog", "zwilling_profil_traeger", "zwilling_vertretung", "zwilling_vertretung_recht",
    // le temps réel de l'app annonce la CLÉ changée (app_state_signal), pas la table
    "app_state#app:stammdaten", "app_state#plan:index", "app_state#plan:week:*", "app_state#state:anschlaege", "app_state#state:antraege", "app_state#state:anwesen", "app_state#state:auditmappen", "app_state#state:baustellenfotos", "app_state#state:buero", "app_state#state:buerokonfig", "app_state#state:conf", "app_state#state:conf2", "app_state#state:dateien_status", "app_state#state:datencenter", "app_state#state:dispomsgs", "app_state#state:dokumentationen", "app_state#state:dokumente", "app_state#state:durchfuehrung", "app_state#state:erloeszuordnung", "app_state#state:fahrgemeinschaft", "app_state#state:fahrgemeinschaft_probleme", "app_state#state:fahrgemeinschaft_vorschlaege", "app_state#state:fahrgemeinschaften", "app_state#state:finanzen", "app_state#state:fuelreq", "app_state#state:fuelwk", "app_state#state:fuhrpark", "app_state#state:hinweise", "app_state#state:ist", "app_state#state:kundenkataloge", "app_state#state:ln", "app_state#state:lohnkosten", "app_state#state:material", "app_state#state:msgs", "app_state#state:nachtraege", "app_state#state:nachweis", "app_state#state:nichtkonformitaeten", "app_state#state:notifstatus", "app_state#state:notifv2", "app_state#state:personalakte", "app_state#state:projekte", "app_state#state:qualis", "app_state#state:rechnreg", "app_state#state:rechnungzuordnung", "app_state#state:sonstige_antraege", "app_state#state:statistik", "app_state#state:statistik_befunde", "app_state#state:statistik_entscheidungen", "app_state#state:statistik_wirtschaftregeln", "app_state#state:tankbelegzuordnung", "app_state#state:unterkunft", "app_state#state:unterkunft_probleme", "app_state#state:unterkunft_vertraege", "app_state#state:unterkunft_zahlungen", "app_state#state:unterkunft_zuordnungen", "app_state#state:verwaltung", "app_state#state:wa", "app_state#state:wa_ohne", "app_state#state:zeitbefunde"],
  async rechne(K, { geaendert = null, alt = null, gefallen = () => [], luecke = () => {} } = {}) {
    const [lesen, glocke] = await Promise.all([innenLeser(K), glockeVon(K)]);
    const jetzt = { IQ: K.IQ, Q: K.Q, AS: K.werte.get("AS"), tor: K.spuren.get("quellen"), glocke, heute: K.heute, profil: K.profil }, vor = alt && WORAUS.get(alt.BAU);
    // l'heure fait vieillir les maisons (« seit 2 Std. », une nuit finie) : tout est relu, mais au plus toutes les 10 minutes, elle sonne chaque minute
    const uhr = !!geaendert && geaendert.includes("uhr"), alt10 = !!vor && K.jetzt - vor.voll >= VOLL_MS, grund = geaendert && geaendert.filter((y) => y !== "uhr");
    const nur = vor && !(uhr && alt10) && vor.heute === jetzt.heute && vor.profil === jetzt.profil && (vor.IQ === jetzt.IQ || gleicherWert(vor.IQ, jetzt.IQ))
      ? zuLesen(NAMEN, { geaendert: grund, schlecht: NAMEN.filter((n) => schlecht(alt.BAU[n])), glocke: glocke == null || glocke !== vor.glocke, tor: vor.tor !== jetzt.tor || vor.AS !== jetzt.AS, leitstand: vor.Q !== jetzt.Q }) : null;
    jetzt.voll = nur ? vor.voll : K.jetzt;
    const orte = nur ? ORTE.filter(([n]) => nur.includes(n)) : ORTE;
    const werte = await buendel(orte, GLEICHZEITIG, async ([, ref]) => {
      const t = Date.now();
      try {
        const r = await lesen(ref);
        return { art: r && r.art, ms: Date.now() - t, m: (r && r.modell && r.modell.modell1222) || null, alt: r && r.modell ? angaben(r.modell) : null };
      } catch (e) { return { fehler: grundVon(e) }; }
    });
    const neu = Object.fromEntries(orte.map(([n], i) => [n, werte[i]])), BAU = Object.fromEntries(NAMEN.map((n) => [n, neu[n] || alt.BAU[n]]));
    // chaque lieu lu à l'instant : l'heure de ce passage ; les autres gardent la leur
    const quelle = alt ? alt.BAU : davorVon(K, "BAU").wert, her = quelle && WORAUS.get(quelle), gilt = !!her && her.heute === jetzt.heute && her.profil === jetzt.profil, tot = gefallen();
    jetzt.am = { ...(nur ? vor.am : {}), ...Object.fromEntries(orte.map(([n]) => [n, K.jetzt])) };
    const weg = !tot.length || tot[0] === "*" ? [] : orte.map(([n]) => [n, fallenFuer(n, tot)]).filter(([n, keys]) => keys.length && BAU[n].art !== "verweigert");
    for (const [n, keys] of weg) { BAU[n] = gehalten({ keys, davor: gilt ? quelle[n] : null, am: gilt && her.am ? her.am[n] : null, gilt }); jetzt.am[n] = BAU[n].seit ?? null; }
    // les Signale manquent partout : dit par chaque maison relue, et relues dès que la cloche revient
    if (tot.some(istGlocke)) { jetzt.glocke = null; for (const [n] of orte) if (BAU[n].m && !BAU[n].fehlt && n !== "sakra") BAU[n] = { ...BAU[n], ohne: ["Signale"] }; }
    // rien de frais : le Teil échoue comme avant, avec la clé tombée pour raison (lauf.js)
    if (tot.length && NAMEN.every((n) => schlecht(BAU[n]) || !BAU[n].art)) return { BAU };
    if (tot.length && tot[0] !== "*") { const seit = NAMEN.map((n) => BAU[n].seit).filter((x) => x != null); luecke(tot, { worte: worteFuer(tot), seit: seit.length ? Math.min(...seit) : null }); }
    if (NAMEN.every((n) => schlecht(BAU[n]) || !BAU[n].art)) throw new Error("kein Ort gelesen: " + (BAU[NAMEN[0]].fehler || "nicht gelesen"));
    // le moteur garde l'ancien objet s'il est égal au nouveau : il vient alors de la même lecture. S'il diffère, il garde sa provenance (passage abandonné → relu)
    WORAUS.set(BAU, jetzt); if (alt && gleicherWert(alt.BAU, BAU)) WORAUS.set(alt.BAU, jetzt);
    return { BAU };
  },
};
