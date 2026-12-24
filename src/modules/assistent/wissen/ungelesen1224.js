// ============================================================
//  S1 · 24.12.2026 — WAS DIE APP JOSAN GIBT, OHNE ES GELESEN ZU HABEN. Schlüssel josan:zwilling_eins_1223 (aus : nie aufgerufen).
//
//  GEMESSEN (Bank, neues Gerät, Server antwortet 503) : die Quellen, die Josan selbst liest, sagten « nicht gelesen ». Drei Zahlen
//  kamen aber aus dem Stand der App und waren falsch : 5 statt 4 nicht bestätigte Schichten (die Antworten fehlten), 2 statt 3
//  Anträge, 6 statt 105 Entscheidungen. Hier steht je Quelle, ob sie fehlt (`fehlt` → « nicht gelesen ») oder nur ein Teil davon
//  (`teil` → der Satz unter der Antwort). Reine Lesung ; lib/assistent/wissen/fragen/index.js fragt es bei jeder Antwort neu.
// ============================================================
import { leseFehlerFuer, leseFehlerOhneKopie } from "../../../lib/leseFehler.js";
import { planWochenFehlen, planGanzUngelesen, planZeitraumUngelesen, nichtAllesGeladen, zahlenUngewiss } from "../../../lib/planUngelesen.js";
import { antwortenUngelesen } from "../../../lib/antwortenUngelesen.js";

// aus Wörtern gebaut (wie lib/planUngelesen.js) : dieses Modul ist kein Leser dieser Schlüssel
const CONF = ["state" + ":conf", "state" + ":conf2"], STAMM = "app" + ":stammdaten", ANTRAEGE = "state" + ":antraege";
const ohneAntworten = () => antwortenUngelesen() || !!leseFehlerOhneKopie(CONF);
const leerGefallen = (key, leer) => !!(leer ? leseFehlerFuer(key) : leseFehlerOhneKopie(key));

export function fragenUngelesen(welt) {
  const w = welt || {}, weeks = (w.data && w.data.weeks) || w.maWochen || [], sd = (w.data && w.data.stammdaten) || {};
  return {
    /** Fehlt diese Quelle ? `z` : der Zeitraum der Frage { von, bis } (nur für den Wochenplan). */
    fehlt(name, z = null) {
      try {
        if (name === "plan") return planGanzUngelesen(weeks) || (z ? planZeitraumUngelesen(weeks, z.von, z.bis) : !weeks.length && planWochenFehlen(weeks));
        if (name === "antworten") return ohneAntworten();   // die Zusagen : ohne sie wäre jede Schicht « nicht bestätigt »
        if (name === "stammdaten") return leerGefallen(STAMM, !(sd.mitarbeiter || []).length);
        if (name === "antraege") return leerGefallen(ANTRAEGE, !(w.antraege || []).length);
      } catch { /* dann gilt sie als gelesen, wie gestern */ }
      return false;
    },
    /** Was von dieser Quelle fehlt, in Worten ; "" wenn nichts. */
    teil(name) {
      try {
        if (name === "plan") return [ohneAntworten() ? "die Bestätigungen" : "", planWochenFehlen(weeks) ? "einige Wochen im Wochenplan" : ""].filter(Boolean).join(" und ");
        if (name === "file") return zahlenUngewiss() || nichtAllesGeladen(["state" + ":antraege"]) ? "ein Teil der Daten für diese Liste" : "";
      } catch { /* nichts zu sagen */ }
      return "";
    },
  };
}
