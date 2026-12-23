// Teil « bau » (script d'origine : ausfuhr/s2.js) : les maisons de la ville, une par domaine et une par métier. Livre BAU :
//   { <domaene> | "profil/<métier>": { art, ms, m: le bâtiment dessiné ou null, alt: les angaben de l'intérieur } | { fehler } }.
// Un lieu qui ne se lit pas garde sa raison (`fehler`), les autres restent ; si aucun ne se lit, le Teil entier est en échec.
import { buendel, innenLeser, grundVon, GLEICHZEITIG, tankZeuge } from "../hilfe/innenLauf.js";

/** Les lieux, dans l'ordre de la page. Le test compare cette liste à celle de l'app : un lieu nouveau y manque → rouge. */
export const DOMAENEN = ["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "projekte", "berichte", "finanzen", "verwaltung", "qm", "antraege", "kommunikation", "signale", "sakra", "zwilling"];
export const PROFILE = ["einsatzleiter", "chefin", "projektmanager", "statistiker", "master", "teamleiter", "lnb", "verwaltung", "qm", "fuhrpark", "unterkunft", "fahrgemeinschaft", "material", "kraftstoff", "mitarbeiter", "lohn"];
const ORTE = [...DOMAENEN.map((d) => [d, { domaene: d, ziel: null }]), ...PROFILE.map((p) => ["profil/" + p, { domaene: "profil", ziel: p }])];

/** Les maisons dont les chiffres viennent des coûts de la Statistik (host/innenW3Lesen1222.js : ergebnisse, wirtschaft, kostenOffen). */
export const KOSTEN_HAEUSER = ["finanzen", "profil/chefin", "profil/statistiker"];

const angaben = (m) => ({ titel: m.titel, stand: m.stand, n: (m.objekte || []).length, ng: m.nichtGelesen, ablaeufe: m.ablaeufe, signale: m.signale, links: m.links });

export const teil = {
  name: "bau", braucht: ["I", "IQ", "Q"], liefert: ["BAU"],
  // Paie : la lecture de Finanzen passe par `ohnePaie` (innenW3Lesen1222.js) ; seule la somme déposée par Baustelle (lohnkosten) est lue, avec le droit aux coûts.
  // relevé par Postgres pendant la lecture (scripts/planspiel-direkt-1223/kern-bank.mjs), plus les tables où vivent les clés lues
  tabellen: ["anschlag_kv_eintraege", "antraege_kv_eintraege", "arbeitsunfaelle", "ausgangsdokumente", "baustellen_kv_hinweise", "bestaetigung_kv_eintraege", "chat_kv_nachrichten", "dateien_kv_eintraege", "dokumentationen", "dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", "durchfuehrung_kv_eintraege", "event_log", "fahrgemeinschaft_kv_eintraege", "fahrzeuge", "fuhrpark_kv_eintraege", "ist_zeiten", "kraftstoff_kv_eintraege", "kraftstoff_wochen", "ln_kv_nachweise", "lohnkosten_kv_perioden", "ma_kv_qualis", "material_kv_eintraege", "notifications", "netz_motor_aktionen", "netz_motor_einstellungen", "netz_motor_uhr", "netz_motor_vorgaenge", "netz_signal_regler", "notification_quittungen", "personalakte_kv_dokumente", "plan_bloecke", "plan_wochen", "planung_kv_eintraege", "qm_kv_eintraege", "rechnung_kv_eintraege", "rest_kv_eintraege", "schicht_bestaetigungen", "schicht_zeilen", "schichten", "statistik_kv_eintraege", "tagesbericht_einstellungen", "tagesbericht_erinnerungen", "tagesbericht_fenster", "tagesbericht_funktionen", "tagesbericht_personen", "tagesbericht_tage", "tagesbericht_zuordnungen", "unterkunft_kv_eintraege", "wochenplan_versand", "zeitbefunde", "zwilling_anker", "zwilling_auftraege", "zwilling_fakten", "zwilling_katalog", "zwilling_profil_traeger", "zwilling_vertretung", "zwilling_vertretung_recht",
    // le temps réel de l'app annonce la CLÉ changée (app_state_signal), pas la table
    "app_state#app:stammdaten", "app_state#plan:index", "app_state#plan:week:*", "app_state#state:anschlaege", "app_state#state:antraege", "app_state#state:anwesen", "app_state#state:auditmappen", "app_state#state:azkeinstellungen", "app_state#state:azkkorrektur", "app_state#state:baustellenfotos", "app_state#state:buero", "app_state#state:buerokonfig", "app_state#state:conf", "app_state#state:conf2", "app_state#state:dateien_status", "app_state#state:datencenter", "app_state#state:dokumentationen", "app_state#state:dokumente", "app_state#state:durchfuehrung", "app_state#state:erloeszuordnung", "app_state#state:fahrgemeinschaft", "app_state#state:fahrgemeinschaft_probleme", "app_state#state:fahrgemeinschaft_vorschlaege", "app_state#state:fahrgemeinschaften", "app_state#state:finanzen", "app_state#state:fuelreq", "app_state#state:fuelwk", "app_state#state:fuhrpark", "app_state#state:hinweise", "app_state#state:ist", "app_state#state:kundenkataloge", "app_state#state:ln", "app_state#state:lohnkosten", "app_state#state:material", "app_state#state:msgs", "app_state#state:nachtraege", "app_state#state:nachweis", "app_state#state:nichtkonformitaeten", "app_state#state:notifstatus", "app_state#state:notifv2", "app_state#state:personalakte", "app_state#state:projekte", "app_state#state:qualis", "app_state#state:rechnreg", "app_state#state:rechnungzuordnung", "app_state#state:sonstige_antraege", "app_state#state:statistik", "app_state#state:statistik_befunde", "app_state#state:statistik_entscheidungen", "app_state#state:statistik_wirtschaftregeln", "app_state#state:tankbelegzuordnung", "app_state#state:unterkunft", "app_state#state:unterkunft_probleme", "app_state#state:unterkunft_vertraege", "app_state#state:unterkunft_zahlungen", "app_state#state:unterkunft_zuordnungen", "app_state#state:verwaltung", "app_state#state:wa", "app_state#state:wa_ohne", "app_state#state:zeitbefunde"],
  // les lecteurs des maisons demandent eux-mêmes si les Tankanfragen sont tombées (host/innenQuellen1220.js#ohneLeseFehler) et disent « nicht gelesen » :
  // une seule clé tombée ne fige plus les 34 maisons. Clé de ces lecteurs éteinte : ils ne demandent rien, alors tout le Teil est refusé (tankZeuge).
  kopieSelbst: ["state:fuelreq"],
  // (lohnkosten : la somme déposée par Baustelle, sans personne ; ni taux, ni Konfig, ni Sonderfälle ne sont lus)
  async rechne(K) {
    const tankGefallen = tankZeuge(K), lesen = await innenLeser(K);
    const werte = await buendel(ORTE, GLEICHZEITIG, async ([, ref]) => {
      const t = Date.now();
      try {
        const r = await lesen(ref);
        return { art: r && r.art, ms: Date.now() - t, m: (r && r.modell && r.modell.modell1222) || null, alt: r && r.modell ? angaben(r.modell) : null };
      } catch (e) { return { fehler: grundVon(e) }; }
    });
    const tank = await tankGefallen();
    // ces maisons comptent aussi les coûts, et la Statistik ne dit pas que ses Tankanfragen sont vieilles : « nicht gelesen », jamais un demi-compte
    if (tank) for (const h of KOSTEN_HAEUSER) werte[ORTE.findIndex(([n]) => n === h)] = { fehler: "Tankanfragen: nicht gelesen" };
    if (werte.every((w) => w.fehler || w.art === "fehler")) throw new Error("kein Ort gelesen: " + (werte[0].fehler || "nicht gelesen"));
    return { BAU: Object.fromEntries(ORTE.map(([name], i) => [name, werte[i]])) };
  },
};
