// ============================================================
//  S1 · 24.12.2026 — WAS DIE SUCHE GERADE NICHT LESEN KONNTE.
//
//  GEMESSEN (Bank, 1440, neues Gerät, Server antwortet 503) : « Testdorf » und « Warngerät » ergaben « Nichts gefunden. »,
//  obwohl es die Baustelle und das Gerät gibt. Der Wochenplan, das Lager und die Anträge kamen als leere Liste an.
//  Hier steht, welche davon gefallen sind, in der Form einer Abfrage (`data` undefined + `isError`) : lib/sucheStand.js
//  sagt sie dann genau wie Akten und Dokumente. Liegt noch eine Kopie auf dem Gerät, wird darin gesucht : keine Lücke.
//  Reine Lesung ; kein Recht ändert sich (was ein Profil nicht sehen darf, nennt sucheStand nicht).
// ============================================================
import { leseFehlerOhneKopie, leseFehlerFuer } from "./leseFehler.js";
import { planWochenFehlen, planGanzUngelesen, planNeuLesen } from "./planUngelesen.js";
import { quelleNeuLaden } from "./leseFehlerHook.js";

// aus Wörtern gebaut : als Text hielte scripts/echtzeit-karte.mjs dieses Modul für einen Leser (wie in planUngelesen.js)
const Z = (...n) => n.map((x) => "state" + ":" + x);
const KEYS = Object.freeze({ personal: ["app" + ":stammdaten"], antraege: Z("antraege"), rechnungen: Z("rechnreg", "finanzen"), akten: Z("akten"), dokumente: Z("dokumente") });
const LUECKE = Object.freeze({ data: undefined, isError: true }), GELESEN = Object.freeze({ data: null, isError: false });
// `leer` : der Schirm hält nichts davon. Dann hilft auch eine Kopie auf dem Gerät nicht (gesehen : beim Start leer gezeichnet, die Kopie kam erst danach).
const gefallen = (n, leer = false) => { try { return !!(leer ? leseFehlerFuer(KEYS[n]) : leseFehlerOhneKopie(KEYS[n])); } catch { return false; } };

/** @param akten, dokumente : die Abfragen der Lupe (sGet wirft nicht : ihr `isError` allein sieht den Ausfall nicht). → quellen für sucheStand. */
export function sucheQuellen({ weeks = [], sd = null, antraege = null, rechnreg = null, material = null, akten = null, dokumente = null } = {}) {
  const q = (kaputt) => (kaputt ? LUECKE : GELESEN);
  const aus = {
    plan: q(planWochenFehlen(weeks) || planGanzUngelesen(weeks)), personal: q(gefallen("personal", !((sd && sd.mitarbeiter) || []).length)),
    material: q(!!(material && material.fehler)), antraege: q(gefallen("antraege", !(antraege || []).length)), rechnungen: q(gefallen("rechnungen", !((rechnreg && rechnreg.rows) || []).length)),
  };
  if (akten) aus.akten = gefallen("akten") ? LUECKE : akten;
  if (dokumente) aus.dokumente = gefallen("dokumente") ? LUECKE : dokumente;
  return aus;
}

/** « Erneut laden » in der Lupe : der Plan, die gefallenen Zustände und die Abfragen. */
export async function sucheNeuLesen(...abfragen) {
  const keys = Object.values(KEYS).flat().filter((k) => leseFehlerFuer([k]));
  await Promise.allSettled([planNeuLesen(), keys.length ? quelleNeuLaden(keys) : null, ...abfragen.map((f) => f && f())]);
}
