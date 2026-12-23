// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Netz steuern » : Grund → Simulieren → Übernehmen (le cycle de NetzSteuerung.jsx).
//  Gestes existants (src/modules/tagesbericht/netzVorschlaege.js, steuerungRepository) :
//    · simulationMelden → RPC netz_steuerung_simulation_melden (annonce la simulation faite, rend simulation_id) ;
//    · anwenden         → RPC netz_steuerung_anwenden (nouvelle version : qui, quand, pourquoi ; le serveur revérifie la
//      simulation : 55000, le brouillon : PT409, la protection : 22023, la Leitung : 42501).
//  Écran d'aujourd'hui : tagesbericht/components/NetzSteuerung.jsx (simulieren puis uebernehmen), mêmes arguments.
//  Droit lu par l'hôte : la Leitung du Netz (AblaufVerwaltung `leitung` / NetzVorschlaege `darfEntscheiden`) = rechte.netzLeitung.
//  PROBE = la simulation du jumeau dans le navigateur (entwurfAuswerten + simuliereEinstellung), SANS l'annoncer : rien n'est
//  écrit. JA = ce que font les deux boutons de l'écran : l'annonce de la simulation, puis « Übernehmen » avec son id.
// ============================================================
import { steuerungRepository } from "../../tagesbericht/netzVorschlaege.js";
import { istFehler } from "../../tagesbericht/repository.js";
import { entwurfAuswerten, entwurfSchluessel, ergebnisKurz, steuerungFehler, GRUND_MIN, GRUND_MAX, STEUERUNG_TEXT } from "../../tagesbericht/netzSteuerung.js";
import { simuliereEinstellung } from "../../../lib/zwilling/reglerSimulation.js";
import { darfRegeln, lokalNein } from "./rechte.js";
import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ID = "netz";
export const RECHT = "netzLeitung";

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT);

/** La copie exacte de mitStand (NetzSteuerung.jsx, non exportée) : l'empreinte du verlauf simulé jointe au résumé. */
export function mitStand(kurz, verlauf) {
  return verlauf && typeof verlauf.stand === "string" ? { ...kurz, verlauf_stand: verlauf.stand, verlauf_tage: verlauf.tage ?? 28 } : kurz;
}

const grundOk = (g) => { const t = String(g || "").trim(); return t.length >= GRUND_MIN && t.length <= GRUND_MAX; };

/** "" si le cycle peut partir ; sinon le refus (textes de l'écran). */
export function pruefen({ entwurf, grund } = {}, verlauf = null) {
  if (!verlauf || typeof verlauf !== "object") return STEUERUNG_TEXT.gelesen_nicht;
  if (!grundOk(grund)) return STEUERUNG_TEXT.grund_fehlt;
  const a = entwurfAuswerten(verlauf, entwurf);
  return a.anzahl ? "" : "Keine Änderung im Entwurf.";
}

/**
 * Probe : quatre semaines rejouées par le jumeau avec l'ancien et le nouveau réglage — rien n'est annoncé ni écrit.
 * @param eingabe { entwurf: { werte, stufen } (leererEntwurf, funktionSetzen, globalSetzen), grund }
 * @param quellen { verlauf: steuerungRepository.verlauf(28) }
 * → { ok, geschrieben: false, auswertung, ergebnis, kurz, schluessel }
 */
export function probe(eingabe = {}, quellen = {}) {
  const verlauf = quellen && quellen.verlauf;
  const nein = pruefen(eingabe, verlauf);
  if (nein) return { ok: false, geschrieben: false, nein, satz: nein };
  const auswertung = entwurfAuswerten(verlauf, eingabe.entwurf);
  const ergebnis = simuliereEinstellung(verlauf, auswertung.alt, auswertung.neu, { stichtag: verlauf.stichtag });
  return { ok: true, geschrieben: false, auswertung, ergebnis, kurz: ergebnisKurz(ergebnis), schluessel: entwurfSchluessel(auswertung),
    satz: `Probe · nichts wird gespeichert: vier Wochen nachgespielt, ${auswertung.anzahl} ${auswertung.anzahl === 1 ? "Änderung" : "Änderungen"}.` };
}

/**
 * Ja : les deux gestes de l'écran, dans l'ordre. Exige la Probe du MÊME brouillon (sinon : « Erst simulieren. »).
 * @param o { profil, rechte, verlauf, probe: le résultat de probe(), repo (défaut : steuerungRepository) }
 * → la réponse de anwenden ({ version, … }) ou { fehler, code, schritt: "simulieren" | "uebernehmen", text }
 */
export async function ja(eingabe = {}, { profil, rechte, verlauf = null, probe: p = null, repo = steuerungRepository } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", nurAnsehen(STEUERUNG_TEXT.kein_recht));
  const nein = pruefen(eingabe, verlauf);
  if (nein) return lokalNein("22023", nein);
  const auswertung = entwurfAuswerten(verlauf, eingabe.entwurf);
  if (!p || !p.ok || p.schluessel !== entwurfSchluessel(auswertung)) return lokalNein("55000", "Erst simulieren.");
  const version = verlauf.einstellungen ? verlauf.einstellungen.version : null;
  let r;
  try { r = await repo.simulationMelden({ werte: auswertung.p_werte, stufen: auswertung.p_stufen, version, ergebnis: mitStand(ergebnisKurz(p.ergebnis), verlauf) }); }
  catch { r = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
  if (istFehler(r)) return { ...r, schritt: "simulieren", text: steuerungFehler(r).text };
  const simulation = r && r.simulation_id ? r.simulation_id : null;
  let a;
  try { a = await repo.anwenden({ werte: auswertung.p_werte, stufen: auswertung.p_stufen, grund: String(eingabe.grund).trim(), version, simulation }); }
  catch { a = { fehler: STEUERUNG_TEXT.nicht_gespeichert, code: null }; }
  return istFehler(a) ? { ...a, schritt: "uebernehmen", text: steuerungFehler(a).text } : a;
}

export const neinText = (r) => (r && (r.lokal || r.text) ? r.text : steuerungFehler(r).text);
