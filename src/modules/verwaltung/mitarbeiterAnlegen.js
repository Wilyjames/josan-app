// ============================================================
//  31.10.2026 · K1-M16-BAU — DIE ANLAGE EINES MITARBEITERS HAT EINE TÜR.
//
//  Bis heute war « + Mitarbeiter » eine lokale Closure in
//  src/legacy/App.jsx (`neuerMitarbeiterMitSpur`), nirgends exportiert : sie
//  legte « Neuer Mitarbeiter » unter einer zufälligen `uid()` an, und die
//  Felder kamen danach einzeln über `upd`. Kein Banc und kein Drehbuch konnte
//  eine Einstellung spielen ; die M16-Kette (107 Gesten, 10.12–16.12) fiel an
//  dieser Wurzel (#43 6538676852, ①).
//
//  DIESES MODUL TRÄGT JETZT DIE ANLAGE, MIT DEMSELBEN VERHALTEN :
//    · `neueMitarbeiterFiche` — die leere Fiche, wie « + Mitarbeiter » sie
//      legt (id, « Neuer Mitarbeiter », start/tel/email leer, Standard-
//      funktion Helfer). Neu und nur auf Wunsch : eine FESTE Kennung.
//    · `neuerMitarbeiterMitSpur` — die Fiche und ihre erste Verlauf-Zeile
//      `mitarbeiter_angelegt` ; läuft das Anlegen schon (Doppelklick), kommt
//      DIESELBE Fiche zurück (K4-BUERO-NAME, `neueFiche.js`). App.jsx ruft
//      genau diese Funktion, mit ihrer eigenen `uid`, ihrem `logEreignis` und
//      ihrer Sperre : am Schirm ändert sich nichts.
//    · `mitarbeiterAnlegen` — die Tür AUSSERHALB des Schirms : Fiche mit
//      fester Kennung anlegen, die Felder setzen (je Feld eine Zeile
//      `mitarbeiter_geaendert`, wie `upd` sie schreibt) und über denselben
//      Schreibweg wie `mutiereStammdaten` speichern (`stammdatenSchreiben`,
//      seriell auf `app:stammdaten`). Sie ist auch unter dem Namen
//      `stammdaten.neuerMitarbeiterMitSpur` erreichbar, den das Drehbuch
//      nennt.
//
//  KEIN RECHT WIRD GEGEBEN, KEINES GEÄNDERT. Die Tür fragt dieselbe Garde,
//  die den Knopf « + Mitarbeiter » zeigt (`stammGruppeDarf("mitarbeiter")`,
//  App.jsx `maDarf`), und für die E-Mail dieselbe wie das Feld
//  (`stammGruppeDarf("email")`). Die Schreibgarden von `stammdatenSchreiben`
//  bleiben, wie sie sind. Ist die Kennung schon vergeben, legt die Tür
//  nichts an und gibt die vorhandene Fiche zurück : derselbe Klick zweimal
//  ist keine zweite Person.
// ============================================================
import { uid as zufallsId } from "../../lib/format.js";
import { standardFunktion as helferFunktion } from "../../lib/funktionen.js";
import { logEreignis as journal, verlaufAkteur } from "../../lib/verlauf.js";
import { NEUER_MITARBEITER_NAME, mitarbeiterAlphabetisch } from "../../lib/stammdaten.js";
import { stammGruppeDarf } from "../../lib/roles.js";
import { stammdatenLesen, stammdatenSchreiben } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { sSet, sSeriell } from "../../lib/storage.js";
import { stammNeueFiche } from "./neueFiche.js";

const leer = (x) => x == null || String(x).trim() === "";

/** Die leere Fiche, die « + Mitarbeiter » anlegt. `id` : eine feste Kennung, sonst eine neue `uid()`. */
export function neueMitarbeiterFiche({ id = null, uid = zufallsId, standardFunktion = helferFunktion } = {}) {
  return { id: leer(id) ? uid() : String(id).trim(), name: NEUER_MITARBEITER_NAME, start: "", tel: "", email: "", funktionen: [standardFunktion()] };
}

/**
 * « + Mitarbeiter » : die neue Fiche und ihre Spur im Verlauf. Läuft das
 * Anlegen schon (Doppelklick), bekommt der zweite Klick DIESELBE Fiche, ohne
 * zweite Spur. Der Verlauf blockiert nie eine Eingabe.
 */
export function neuerMitarbeiterMitSpur({ id = null, sperre = stammNeueFiche, uid, standardFunktion, logEreignis = journal, drole, schreibRechte = null } = {}) { if (drole !== undefined && !stammGruppeDarf("mitarbeiter", drole, schreibRechte)) return null;   // P079-01 : sans le droit, ni fiche ni ligne de Verlauf
  const offen = sperre ? sperre.laeuft() : null;
  if (offen) return offen;
  const m = neueMitarbeiterFiche({ id, uid, standardFunktion });
  spur(logEreignis, { aktion: "mitarbeiter_angelegt", ref: m.id, vorher: null, nachher: m.name, details: { id: m.id } }); n3Emittieren(ficheEreignis(m));   // Z1 N3 A5 (n3:q2_reste_1213) : aufnahme, référence hachée, jamais attendu (AUS : rien)
  return sperre ? sperre.halten(m) : m;
}

/** Eine Zeile im Verlauf der Stammdaten ; der Verlauf blockiert nie eine Eingabe. */
function spur(logEreignis, zeile) {
  try { Promise.resolve(logEreignis({ domaene: "stammdaten", ...zeile })).catch(() => {}); }
  catch { /* der Verlauf blockiert nie eine Eingabe */ }
}

/** Felder der Eingabe → Felder der Fiche (die Fiche schreibt `personalnr` klein). */
const FELD = Object.freeze({ personalNr: "personalnr" });
const NICHT_FELDER = new Set(["id", "maId"]);
const wertText = (v) => (v == null || v === "" ? "—" : Array.isArray(v) ? v.join(", ") : String(v));

/**
 * Die Tür außerhalb des Schirms. `eingabe` : `{ id | maId, name, … }` — jedes
 * weitere Feld wird gesetzt wie am Schirm. Rend `{ fiche, angelegt }`
 * (`angelegt: false`, wenn die Kennung schon vergeben war).
 */
export async function mitarbeiterAnlegen(eingabe = {}, {
  akteur = verlaufAkteur(), logEreignis = journal, lesen = stammdatenLesen, schreiben = sSet,
} = {}) {
  const e = eingabe && typeof eingabe === "object" ? eingabe : {};
  const drole = akteur && akteur.drole;
  const id = leer(e.id) ? (leer(e.maId) ? null : String(e.maId).trim()) : String(e.id).trim();
  // Der Verlauf wird ERST nach dem Speichern geschrieben : die Schreibfolge
  // wiederholt ihren Lauf bei einer Kollision, und eine Anlage darf nicht
  // zweimal im Verlauf stehen.
  const r = await sSeriell("app:stammdaten", async () => {
    const frisch = normSd(await lesen());
    const rechte = frisch.schreibrechte || null;
    if (!stammGruppeDarf("mitarbeiter", drole, rechte))
      throw new Error("Keine Berechtigung — diese Rolle legt keine Mitarbeiter an");
    const liste = frisch.mitarbeiter || [];
    const da = id ? liste.find((x) => x && x.id === id) : null;
    if (da) return { fiche: da, angelegt: false, felder: [] };
    const fiche = neueMitarbeiterFiche({ id });
    const felder = [];
    for (const [k, v] of Object.entries(e)) {
      if (NICHT_FELDER.has(k) || v === undefined) continue;
      const f = FELD[k] || k;
      if (f === "email" && !stammGruppeDarf("email", drole, rechte)) continue;   // wie das Feld am Schirm : ohne Recht kein Wert
      const alt = fiche[f];
      fiche[f] = Array.isArray(v) ? [...v] : v;
      if (wertText(alt) !== wertText(fiche[f])) felder.push({ feld: f, vorher: wertText(alt), nachher: wertText(fiche[f]) });
    }
    const neu = { ...frisch, mitarbeiter: mitarbeiterAlphabetisch([...liste, fiche]) };
    const ok = await stammdatenSchreiben(neu, { schreiben, drole });
    if (ok === false) throw new Error("Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt.");
    return { fiche, angelegt: true, felder };
  });
  if (r.angelegt) {
    spur(logEreignis, { aktion: "mitarbeiter_angelegt", ref: r.fiche.id, vorher: null, nachher: NEUER_MITARBEITER_NAME, details: { id: r.fiche.id } });
    for (const x of r.felder)
      spur(logEreignis, { aktion: "mitarbeiter_geaendert", ref: r.fiche.id, vorher: x.vorher, nachher: x.nachher,
        details: { feld: x.feld, name: r.fiche.name || "" } });
  }
  return { fiche: r.fiche, angelegt: r.angelegt };
}

/** Unter dem Namen, den das Drehbuch nennt (`stammdaten.neuerMitarbeiterMitSpur`). */
export const stammdaten = Object.freeze({ neuerMitarbeiterMitSpur: mitarbeiterAnlegen });
import { n3Emittieren, ficheEreignis } from "../zwillingZustand/n3Emittenten1213.js";   // Z1 N3 A5 — import en bas : aucune ligne du haut ne bouge
