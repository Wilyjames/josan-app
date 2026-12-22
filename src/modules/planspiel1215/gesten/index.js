// ============================================================
//  Planspiel 1215 · H2 GESTEN — le tableau des réglages pour l'hôte H1.
//  Chaque réglage de la maquette V23 (onglet « Einstellen » : Probe, puis « Ja, so einstellen ») = un geste EXISTANT de l'app :
//  même fonction front, même RPC, mêmes droits, même Verlauf. Aucune fonction serveur neuve, aucune écriture directe.
//  Lohn, Machbarkeit et Lexoffice n'ont pas d'adaptateur : ils restent gris (GRAU).
// ============================================================
import * as soll from "./soll.js";
import * as selbst from "./selbst.js";
import * as fristen from "./fristen.js";
import * as vertretung from "./vertretung.js";
import * as netz from "./netzSteuerung.js";
import * as autonomie from "./autonomie.js";
import { LEITUNG, NUR_LESEN } from "./rechte.js";

export { LEITUNG, NUR_LESEN };

export const GESTEN = Object.freeze([
  Object.freeze({ id: soll.ID, name: "Ziel der Stunden", technisch: "zwilling_soll (gesamt · glied:2–7) · geste ersetzen / bestaetigen / zuruecksetzen",
    datei: "src/modules/zwillingRegler/leitstand/laden.js", funktion: "leitstandPorten().sollSetzen", rpc: ["zwilling_leitstand_soll_setzen"],
    verlauf: "logEreignis « zwilling_soll » (App) + Journal des Servers",
    rechte: Object.freeze({ profile: LEITUNG, recht: soll.RECHT, gelesenAus: "zwilling_soll_lesen → darf_regeln", server: "zwilling_darf_regeln (42501)" }),
    maquette: Object.freeze(["soll.gesamt", "soll.glied.2", "soll.glied.3", "soll.glied.4", "soll.glied.5", "soll.glied.7", "soll.geste.ersetzen", "soll.geste.bestaetigen", "soll.geste.zuruecksetzen", "soll.geste.enger", "soll.geste.einstellen_ziel", "soll.gesamt.setzen"]),
    darf: soll.darf, probe: soll.probe, ja: soll.ja, neinText: soll.neinText }),
  Object.freeze({ id: selbst.ID, name: "Wie selbstständig", technisch: "zwilling_selbststaendigkeit (global · Bereich) · Stufe 1–5",
    datei: "src/modules/zwillingRegler/selbst/selbst.js", funktion: "selbstPorten().setzen", rpc: ["zwilling_selbststaendigkeit_setzen"],
    verlauf: "zwilling_regler_verlauf (art autonomie), vom Server geschrieben",
    rechte: Object.freeze({ profile: selbst.PROFILE, recht: selbst.RECHT, gelesenAus: "zwilling_selbststaendigkeit_lesen → darf", server: "zwilling_regler_leitung = 'chefin' (42501) — nur die Geschäftsführung" }),
    maquette: Object.freeze(["selbst.global", "selbst.ja", "selbst.bereich.planung", "selbst.bereich.terrain", "selbst.bereich.leistung", "selbst.bereich.projekte", "selbst.bereich.geld", "selbst.bereich.ressourcen", "selbst.bereich.konformitaet", "selbst.bereich.kommunikation", "selbst.bereich.ablaeufe", "selbst.bereich.zentral"]),
    darf: selbst.darf, probe: selbst.probe, ja: selbst.ja, neinText: selbst.neinText }),
  Object.freeze({ id: fristen.ID, name: "Fristen", technisch: "zwilling_frist (art · element · portee · wert · einheit)",
    datei: "src/modules/zwillingRegler/etape7/stand.js", funktion: "reglerPorten().fristSetzen", rpc: ["zwilling_frist_setzen"],
    verlauf: "logEreignis « zwilling_frist » (App) + Journal des Servers",
    rechte: Object.freeze({ profile: LEITUNG, recht: fristen.RECHT, gelesenAus: "zwilling_regler_lesen → darf_regeln", server: "zwilling_regler_leitung (42501)" }),
    maquette: Object.freeze(["frist.geste.speichern", "frist.geste.entfernen", "frist.form.sorte", "frist.form.element", "frist.form.reichweite", "frist.form.profil", "frist.form.projekt", "frist.form.wert", "frist.form.einheit"]),
    darf: fristen.darf, probe: fristen.probe, ja: fristen.ja, neinText: fristen.neinText }),
  Object.freeze({ id: vertretung.ID, name: "Vertretung", technisch: "zwilling_vertretung (profil → vertretung)",
    datei: "src/modules/zwillingRegler/laden.js", funktion: "vertretungSetzen", rpc: ["zwilling_vertretung_setzen"],
    verlauf: "logEreignis « zwilling_vertretung » (App) + Journal des Servers",
    rechte: Object.freeze({ profile: LEITUNG, recht: vertretung.RECHT, gelesenAus: "zwilling_regler_lesen → darf_regeln", server: "zwilling_darf_regeln (42501)" }),
    maquette: Object.freeze(["profil.<profil>.vertretung", "profil.vertretung.alle_vorschlaege"]),
    darf: vertretung.darf, probe: vertretung.probe, ja: vertretung.ja, neinText: vertretung.neinText }),
  Object.freeze({ id: netz.ID, name: "Netz steuern", technisch: "netz_motor_einstellungen · Grund → Simulieren → Übernehmen",
    datei: "src/modules/tagesbericht/netzVorschlaege.js", funktion: "steuerungRepository.simulationMelden + steuerungRepository.anwenden",
    rpc: ["netz_steuerung_simulation_melden", "netz_steuerung_anwenden"],
    verlauf: "neue Version mit Grund (netz_motor_einstellungen_verlauf), vom Server geschrieben",
    rechte: Object.freeze({ profile: LEITUNG, recht: netz.RECHT, gelesenAus: "Leitung des Netzes (AblaufVerwaltung leitung / NetzVorschlaege darfEntscheiden)", server: "netz_steuerung_leitung → netz_motor_leitung (42501), netz_steuerung_an (55000)" }),
    maquette: Object.freeze(["netz.steuerung.entwurf_grund", "netz.steuerung.simulieren", "netz.steuerung.uebernehmen"]),
    darf: netz.darf, probe: netz.probe, ja: netz.ja, neinText: netz.neinText }),
  // REPRISE 16.12. (Chefin) : la Stufe d'UNE ligne du catalogue, depuis la fiche d'un signal ou d'une ligne du catalogue
  Object.freeze({ id: autonomie.ID, name: "Wie selbstständig bei diesem Signal", technisch: "zwilling_autonomie (Zeile des Katalogs) · Stufe 1–5",
    datei: "src/modules/zwillingRegler/etape7/stand.js", funktion: "reglerPorten().autonomieSetzen", rpc: ["zwilling_autonomie_setzen"],
    verlauf: "zwilling_regler_verlauf (art autonomie), vom Server geschrieben + logEreignis « zwilling_autonomie » (App)",
    rechte: Object.freeze({ profile: autonomie.PROFILE, recht: autonomie.RECHT, gelesenAus: "zwilling_autonomie_lesen → darf_autonomie", server: "zwilling_regler_leitung = 'chefin' (42501) — nur die Geschäftsführung" }),
    maquette: Object.freeze(["autonomie.<katalogId>"]),
    darf: autonomie.darf, probe: autonomie.probe, ja: autonomie.ja, neinText: autonomie.neinText }),
]);

export const LOHN_SATZ = "Lohn bleibt außen: hier wird nichts eingestellt und nichts durchgespielt.";
export const MACHBAR_SATZ = "Die Machbarkeit prüft und entscheidet ein Mensch in der App. Hier wird sie nicht durchgespielt.";
export const LEXOFFICE_SATZ = "Lexoffice läuft nie automatisch: ein Mensch löst es in der App aus.";

/** Gris : visibles, jamais réglables, jamais joués. Aucun adaptateur. */
export const GRAU = Object.freeze([
  Object.freeze({ id: "lohn", name: "Lohn", satz: LOHN_SATZ }),
  Object.freeze({ id: "machbarkeit", name: "Machbarkeit", satz: MACHBAR_SATZ }),
  Object.freeze({ id: "lexoffice", name: "Lexoffice", satz: LEXOFFICE_SATZ }),
]);

const NACH_ID = new Map(GESTEN.map((g) => [g.id, g]));
export const geste = (id) => NACH_ID.get(id) || null;

/**
 * La clé d'un réglage de la maquette (stadt/einstellungen-*.json, `key`) → { geste } | { grau } | null (pas réglable ici).
 * Lohn, Machbarkeit, Lexoffice et le maillon 6 restent gris ; le maillon 1 (contrat) n'est pas réglable.
 */
export function zuordnen(key) {
  const k = String(key || "");
  if (/lohn|paie/i.test(k)) return { grau: GRAU[0] };
  if (/machbar/i.test(k)) return { grau: GRAU[1] };
  if (/lexoffice|autopilot\.domaene\.geld/i.test(k)) return { grau: GRAU[2] };
  if (k === "soll.glied.6") return { grau: GRAU[0] };   // Glied 6 : statut de la Freigabe, proche de la paie
  if (soll.bedingungZiel(k)) return { geste: NACH_ID.get("soll") };   // C2-PLAN-REGLER 22.12. (fix:soll_bedingung_1222, AUS : null, comme hier)
  if (k === "soll.glied.1") return null;                  // Glied 1 : vient du contrat, rien à régler
  if (/^profil\.[a-z]+\.vertretung$/.test(k) || k === "profil.vertretung.alle_vorschlaege") return { geste: NACH_ID.get("vertretung") };
  if (/^frist\.(objektiv|schritt|relance|vorwarnung|veraltet)\./.test(k)) return { geste: NACH_ID.get("fristen") };   // REPRISE 15.12. (constat O10) : une Frist de la ville → le geste fristen
  if (/^autonomie\.[A-Za-z0-9_:.-]{1,120}$/.test(k)) return { geste: NACH_ID.get("autonomie") };   // REPRISE 16.12. : « autonomie.<katalogId> »
  // PLANSPIEL A2 17.12. (clé planspiel:soll_gesten_1217) : ces clés n'existent que si l'hôte les ajoute (clé AN)
  if (/^soll\.(bestaetigen|zurueck)\.glied\.[2-57]$/.test(k) || k === "soll.alle_bestaetigen") return { geste: NACH_ID.get("soll") };
  // PLANSPIEL A3 17.12. (clé planspiel:autopilot_netz_1217) : idem, lignes ajoutées par l'hôte seulement si la clé est AN
  if (/^autopilot\.stufe\.(netz|plan|terrain|ln|res|verw|komm)$/.test(k)) return { geste: NACH_ID.get("selbst") };
  if (/^netz\.signal\.[A-Za-z0-9_:.#-]{1,120}$/.test(k)) return { geste: NACH_ID.get("netz") };
  for (const g of GESTEN) if (g.maquette.includes(k)) return { geste: g };
  return null;
}
