// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P2 (clé planspiel:konzept_entscheidung_1221, AUS par défaut) — l'hôte (concept V2 ch. 14).
//  Donne à la ville, par des accesseurs NON énumérables (comme `fluss`, `engagement`) :
//   · PL_APP.entscheidung — le modèle du lecteur pur lesen/entscheidung1221.js, sur les Einsatzzusagen de P1 (PL_APP.engagement),
//     la carte read_from et les niveaux de l'Autopilot DÉJÀ lus par la ville (q.karte, q.autopilotStufen), la règle des gestes de
//     la V2 pour ces gestes (planspielTor ci-dessous : l'inventaire des gestes autopilotRessourcen/inventar.js et les deux gestes humains de la V2 — le contrat V2 §1 interdit d'importer son dossier d'exécution hors de la V2) et le droit du profil (schreiben.plan) ;
//   · PL_APP.entscheidungOeffnen(ansicht) — ouvre l'écran EXISTANT de l'app (suche/ziel.js#zuSchirm : la même porte que la
//     recherche) : la décision et l'exécution se font là, avec leurs gestes et leurs droits. Rien n'est écrit d'ici.
//  Le niveau « Dossier » (V2 : Entscheidung anlegen, Ausführung) s'ouvre depuis la ville par l'id ENTSCHEIDUNG_DOSSIER_ID
//  (host/innenMotor.jsx#was). Clé AUS : rien n'est posé — PL_APP d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { inventarVon } from "../../autopilotRessourcen/inventar.js";
import { zuSchirm } from "../../suche/ziel.js";
import { lesenEntscheidung1221, ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID } from "../lesen/entscheidung1221.js";

export { ENTSCHEIDUNG_SCHALTER, ENTSCHEIDUNG_DOSSIER_ID };
export const entscheidungAn = (an = schalterAn) => { try { return (an || schalterAn)(ENTSCHEIDUNG_SCHALTER) === true; } catch { return false; } };
/** Les écrans que la ville peut ouvrir (vues de la coque) : rien d'autre. */
export const ANSICHTEN = Object.freeze(["plan", "unbest", "fzzuord", "material", "unterkunft", "durchfuehrung", "ln", "entscheidungen"]);
/** Ce profil peut-il écrire le plan ? La question du Wochenplan lui-même (roles.js : role_permissions d'abord, puis le réglage des Stammdaten, puis le standard). Sans profil : undefined, « nicht gelesen ».
 *  23.12.2026 : une liste écrite ici annonçait ce droit au Teamleiter, qui ne l'a pas. */
export const planRecht = (profil) => (profil ? darfSchreiben("plan", profil, schreibRechteAktuell()) === true : undefined);

// La règle des gestes des leviers du Planspiel, dans l'ordre de la V2 (concept 14.6) : geste humain (« aufgabe » : une tâche
// pour un humain ; « tausch_umsetzen » : Tausch « Vorschlag, dann Bestätigung ») ; geste de l'inventaire : sa décision (mensch,
// server, netz, auto après Einspruch) ; sinon le niveau lu du domaine (≥ 4 allein, 3 nach Ja, ≤ 2 Vorschlag, non lu : Vorschlag).
const MENSCH = Object.freeze({ aufgabe: "Aufgabe für einen Menschen: Josan schreibt nichts beim Anbieter.", tausch_umsetzen: "Tausch: Vorschlag, dann Bestätigung durch einen Menschen." });
export function planspielTor(op, lage = {}, { recht } = {}) {
  const g = String((op && op.geste) || ""), d = (op && op.modul) || null;
  const stufe = lage && lage.stufen && Number.isInteger(lage.stufen[d]) ? lage.stufen[d] : null;
  const r = (modus, grund) => ({ modus, grund, domaene: d, stufe });
  if (MENSCH[g]) return r("mensch", MENSCH[g]);
  const inv = inventarVon(g);
  if (inv && inv.entscheid === "mensch") return r("mensch", inv.grund || "Dieser Schritt bleibt beim Menschen.");
  if (inv && inv.entscheid === "server") return r("server", "Eine Server-Familie führt diesen Schritt unter ihrem eigenen Schlüssel.");
  if (inv && inv.entscheid === "netz") return r("netz", "Der Netz führt diesen Schritt.");
  if (!inv) return r("verboten", `Kein bestehender Schritt „${g || "leer"}“.`);
  if (recht !== true) return r("vorschlag", recht === false ? "Recht fehlt für diesen Schritt." : "Recht nicht gelesen: nur Vorschlag.");
  if (stufe == null) return r("vorschlag", "Stufe nicht gelesen: nur Vorschlag.");
  if (stufe <= 2) return r("vorschlag", `Stufe ${stufe}: Josan schlägt vor.`);
  if (stufe === 3) return r("nach_ja", "Stufe 3: wartet auf dein Ja.");
  if (inv.entscheid === "auto_24h") return r("ankuendigen", "Erst ankündigen, dann 24 Std. Einspruchsfrist.");
  return r("allein", `Stufe ${stufe}: Josan macht es selbst, du kannst widersprechen.`);
}

export function entscheidungAnlegen(app, { an = entscheidungAn, oeffnen = zuSchirm } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "entscheidung")) return app;
  if (!an()) return app;
  let zuvor = null, zuvorE = null, wert = null;
  Object.defineProperty(app, "entscheidung", { enumerable: false, configurable: true, get() {
    const q = app._q || null; let e = null; try { e = app.engagement; } catch { e = null; }
    if (q !== zuvor || e !== zuvorE || wert === null) {
      zuvor = q; zuvorE = e;
      try {
        const recht = planRecht(app._profil);
        wert = lesenEntscheidung1221({ engagement: e, stufen: q ? q.autopilotStufen : null, karte: q ? q.karte : null, recht, tor: planspielTor }, { profil: app._profil || "", heute: app._heute || "" });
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
