// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P2 (clé planspiel:konzept_entscheidung_1221, AUS par défaut) — l'hôte (concept V2 ch. 14).
//  Donne à la ville, par des accesseurs NON énumérables (comme `fluss`, `engagement`) :
//   · PL_APP.entscheidung — le modèle du lecteur pur lesen/entscheidung1221.js, sur les Einsatzzusagen de P1 (PL_APP.engagement),
//     la carte read_from et les niveaux de l'Autopilot DÉJÀ lus par la ville (q.karte, q.autopilotStufen), la règle des gestes de
//     la V2 (v2/ausfuehrung/tore.js#torPruefen, pure) et le droit du profil (schreiben.plan) ;
//   · PL_APP.entscheidungOeffnen(ansicht) — ouvre l'écran EXISTANT de l'app (suche/ziel.js#zuSchirm : la même porte que la
//     recherche) : la décision et l'exécution se font là, avec leurs gestes et leurs droits. Rien n'est écrit d'ici.
//  Le niveau « Dossier » (V2 : Entscheidung anlegen, Ausführung) s'ouvre depuis la ville par l'id ENTSCHEIDUNG_DOSSIER_ID
//  (host/innenMotor.jsx#was). Clé AUS : rien n'est posé — PL_APP d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { torPruefen } from "../../v2/ausfuehrung/tore.js";
import { zuSchirm } from "../../suche/ziel.js";
import { lesenEntscheidung1221, ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID } from "../lesen/entscheidung1221.js";

export { ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID };
export const entscheidungAn = (an = schalterAn) => { try { return (an || schalterAn)(ENTSCHEIDUNG_SCHALTER) === true; } catch { return false; } };
/** Les écrans que la ville peut ouvrir (vues de la coque) : rien d'autre. */
export const ANSICHTEN = Object.freeze(["plan", "unbest", "fuhrpark", "material", "unterkunft", "durchfuehrung", "ln", "entscheidungen"]);
const SCHREIBER = Object.freeze(["chefin", "master", "einsatzleiter", "teamleiter"]);

export function entscheidungAnlegen(app, { an = entscheidungAn, oeffnen = zuSchirm } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "entscheidung")) return app;
  if (!an()) return app;
  let zuvor = null, zuvorE = null, wert = null;
  Object.defineProperty(app, "entscheidung", { enumerable: false, configurable: true, get() {
    const q = app._q || null; let e = null; try { e = app.engagement; } catch { e = null; }
    if (q !== zuvor || e !== zuvorE || wert === null) {
      zuvor = q; zuvorE = e;
      try {
        const recht = app._profil ? rechtOderListe1219("schreiben.plan", app._profil, SCHREIBER) : undefined;
        wert = lesenEntscheidung1221({ engagement: e, stufen: q ? q.autopilotStufen : null, karte: q ? q.karte : null, recht, tor: torPruefen }, { profil: app._profil || "", heute: app._heute || "" });
      } catch { wert = null; }
    }
    return wert;
  } });
  Object.defineProperty(app, "entscheidungOeffnen", { enumerable: false, configurable: true, value: (ansicht) => {
    if (!ANSICHTEN.includes(ansicht)) return false;
    try { return oeffnen(ansicht, "") || true; } catch { return false; }
  } });
  return app;
}
