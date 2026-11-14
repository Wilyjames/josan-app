// ============================================================
//  K4 · Lücke G27 (30.10.2026, Audit 26 F1) — DIE FRISTERINNERUNG BEKOMMT
//  IHREN AUFRUFER.
//
//  GEMESSEN (Basis r363) : `todoRepository.aufgabeErinnerungenSenden` hatte im
//  ganzen `src/` keinen Aufrufer, `state:aufgabenerinnerung` gab es weder in
//  Prod noch auf Staging. Eine Frist löste nie eine Glocke aus ; es gab nur die
//  24-h-Eskalation « keine Antwort » des KoordinationWaechter.
//
//  WO. Im vorhandenen KoordinationWaechter (Dispo-Hülle), nicht in einem neuen
//  Server-Cron : die Regel (`aufgabenErinnerungen`), das Register und die Tür
//  leben im Client, und die Glocke ist die App-Glocke (G9 : die Server-Glocken
//  ohne Ziel sind ein eigener Entscheid des Inhabers).
//
//  GENAU EINMAL — drei Riegel, jeder mit seinem Banc
//  (src/__tests__/k4/g27-fristerinnerung-genau-einmal.test.js) :
//   ① die Wächter-Tür (`waechterTor`) : ein Tour zur Zeit je Wächter, und ein
//     Tour mit derselben Signatur (Tag + fällige Aufgaben) läuft nicht noch
//     einmal ;
//   ② die File des Registers (`sSeriell(ERINNERUNG_KEY)` im Repository) : zwei
//     Touren nebeneinander lesen nacheinander ;
//   ③ das Register selbst (`{ <aufgabeId>: <Tag> }`) : ein zweites Mounten am
//     selben Tag findet die Erinnerung und sendet nichts.
//
//  KEIN SCHREIBEN OHNE ANLASS : solange die Quelle nicht gelesen ist oder
//  nichts fällig ist, wird die Tür nicht gerufen. Ein Profil ohne Schreibrecht
//  auf Aufgaben wird von der Tür VOR jeder Schreibung abgewiesen ; das zählt
//  als erledigter Tour (kein Rejeu, keine Fehlermeldung).
// ============================================================
import { isoDay } from "../../lib/dates.js";
import { aufgabenErinnerungen } from "./aufgabe.js";
import { todoRepository } from "./repository.js";
import { schalterAn } from "../../data/backendFlag.js";

// ============================================================
//  INTERRUPTEUR `read_from["todo:frist_erinnerung"]`, STANDARD AUS
//  (couloir RAPPELS, 14.11.2026 — regle du programme : tout comportement
//  neuf derriere un interrupteur eteint).
//
//  ETEINT, `fristErinnerungAn()` rend false et le tour ne fait RIEN : pas de
//  cloche, pas d'ecriture de `state:aufgabenerinnerung`, pas de Verlauf, pas
//  de minuteur de minuit — l'app d'aujourd'hui, octet pour octet. C'est le
//  seul lecteur de la cle : l'ecran ne la lit pas, le registre non plus.
//  `an` force la valeur (bancs), comme `toastRueckgaengigAn`.
// ============================================================
export const FRIST_ERINNERUNG_SCHALTER = "todo:frist_erinnerung";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function fristErinnerungAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(FRIST_ERINNERUNG_SCHALTER) === true; }
  catch { return false; }
}

/** Die Signatur eines Tours : der Tag und die heute fälligen Erinnerungen.
 *  Leer, wenn nichts fällig ist. */
export function fristErinnerungSignatur(todos, now = new Date()) {
  const ids = aufgabenErinnerungen(todos || [], now).map((n) => n.id).sort();
  return ids.length ? isoDay(now) + "|" + ids.join(";") : "";
}

const OHNE_RECHT = /Keine Schreibrechte für Aufgaben/;

/** Ein Tour des Wächters. `tor` = die Wächter-Tür des Mountens
 *  (`useRef(waechterTor())`). Rendet `true`, wenn die Tür gerufen wurde. */
export async function fristErinnerungTour({ tor, todos, gelesen, geste, now = new Date(), an } = {}) {
  if (!fristErinnerungAn({ an })) return false;   // INTERRUPTEUR AUS : rien du tout, et rien n'est meme lu
  if (!gelesen || !tor || !geste) return false;   // FEHLER 14 : ohne Geste schreibt der Start nichts (s. u.)
  const signatur = fristErinnerungSignatur(todos, now);
  if (!signatur) return false;
  return tor.lauf(signatur, async () => {
    try {
      await todoRepository.aufgabeErinnerungenSenden({ now });
    } catch (e) {
      // Die Tür weist ein Profil ohne Schreibrecht ab, bevor sie schreibt :
      // derselbe Tour, wiederholt, änderte nichts.
      if (OHNE_RECHT.test(String((e && e.message) || e))) return;
      throw e;
    }
  });
}

/** Millisekunden bis kurz nach Mitternacht (lokaler Tag, wie `isoDay`) :
 *  ein neuer Tag ist eine neue Erinnerung. */
export function msBisMorgen(now = new Date()) {
  const morgen = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  return Math.min(Math.max(morgen.getTime() - now.getTime(), 1000), 2147483000);
}

// FEHLER 14 (K3-PRÜFER-G #36 6525197971) — KEIN SCHREIBEN OHNE GESTE BEIM START.
// Der Tour schrieb beim Mounten (glocke_senden, state:aufgabenerinnerung,
// Verlauf), bevor jemand etwas tat. Wie der Geo-Cache (lib/geo.js, R3.5.5)
// wartet er jetzt auf die erste echte Geste im Inhalt (`main.main`, nicht das
// Menü ; pointerdown/keydown, isTrusted). Danach gilt sie für die Seitenladung.
let gesteGesehen = false; const gesteHoerer = new Set();
/** Der Horcher der Geste. Rendet `true`, wenn diese Geste zählt. */
export function fristErinnerungGeste(ev) {
  const t = ev && ev.target;
  if (!ev || ev.isTrusted === false || !(t && t.closest && t.closest("main.main"))) return false;
  if (!gesteGesehen) {
    gesteGesehen = true;
    if (typeof document !== "undefined" && document.removeEventListener) {
      document.removeEventListener("pointerdown", fristErinnerungGeste, true);
      document.removeEventListener("keydown", fristErinnerungGeste, true);
    }
    const l = [...gesteHoerer]; gesteHoerer.clear(); for (const f of l) f();
  }
  return true;
}
/** `f` läuft bei der ersten Geste (sofort, wenn sie schon war). Rendet das Abmelden. */
export function aufErsteGeste(f) {
  if (gesteGesehen) { f(); return () => {}; }
  if (!gesteHoerer.size && typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("pointerdown", fristErinnerungGeste, true);
    document.addEventListener("keydown", fristErinnerungGeste, true);
  }
  gesteHoerer.add(f);
  return () => { gesteHoerer.delete(f); };
}
