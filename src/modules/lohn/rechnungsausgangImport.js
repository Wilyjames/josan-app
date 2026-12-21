// ============================================================
//  G1 · DÉCISION DE PROPRIETAIRE (09.11.2026, audit Business) : « Lohn/Büro
//  importe le Rechnungsausgang chaque mois ».
//
//  Le même geste que FinanzenView#upReg (src/legacy/App.jsx), pour le profil
//  Lohn qui n'a pas les Finanzen : même lecteur (lib/excel.js), même question
//  de remplacement (EXT-05, modules/ln/registerErsatz.js), mêmes avertissements.
//  Le droit : rechnung.register.import (migration 20261109110500).
// ============================================================
import { registerVergleich, registerErsatzFrage } from "../ln/registerErsatz.js";
import { hatRecht } from "../../lib/rechte.js";
import { euro } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const IMPORT_RECHT = "rechnung.register.import";

/** Le profil voit-il le bloc d'import ? La table des droits d'abord ; tant
 *  qu'elle n'est pas lue, le profil Lohn (le serveur reste le juge). */
export const darfImportieren = (drole) => hatRecht(IMPORT_RECHT, drole, lnOffenbachImportAn() ? ["lohn", "lnb"] : ["lohn"]);   // M3-LN (08.12) : + « lnb » (ln_manager, que le serveur autorise déjà : 20260912160000) sous ln:offenbach_signal_1208 seulement (hier : ["lohn"])

/** M3-LN (08.12) : la clé ln:offenbach_signal_1208 (AUS = hier) — l'import monté aussi dans LN-Management › Rechnungen. */
export const LN_OFFENBACH_IMPORT_SCHALTER = "ln:offenbach_signal_1208";
export function lnOffenbachImportAn() { try { return schalterAn(LN_OFFENBACH_IMPORT_SCHALTER) === true; } catch { return false; } }

/** Lit le classeur et décide. Rend { status: "ok"|"nein"|"fehler", reg?, meldungen[] }.
 *  `frageFn(optionen)` → Promise<boolean> ; `excel` : le module lib/excel.js. */
export async function registerEinlesen({ buffer, altReg, data, frageFn, excel, jetzt = () => new Date() }) {
  try {
    const wb = excel.leseWorkbook(buffer);
    const rows = excel.parseRegister(wb);
    if (!rows.length) throw new Error("Keine Rechnungszeilen erkannt");
    const alt = ((altReg && altReg.rows) || []).length;
    const ersatz = registerErsatzFrage(registerVergleich(altReg && altReg.rows, rows, data));
    if (ersatz && !(await frageFn(ersatz))) {
      return { status: "nein", meldungen: [["Register nicht ersetzt — der bisherige Rechnungsausgang bleibt.", "warn"]] };
    }
    const netto = rows.reduce((s, r) => s + (Number(r.eingNetto) || 0), 0);
    const meldungen = [[`Register geladen: ${rows.length} Rechnungen (vorher ${alt}) · Eingegangen netto gesamt ${euro(netto)}`, "ok"]];
    const gm = excel.geldMeldung(rows); if (gm) meldungen.push([gm, "warn"]);
    const zm = excel.zeitraumMeldung(rows); if (zm) meldungen.push([zm, "warn"]);
    return { status: "ok", reg: { stand: jetzt().toISOString(), rows }, meldungen };
  } catch (err) {
    return { status: "fehler", meldungen: [["Register-Fehler: " + (err && err.message), "err"]] };
  }
}
