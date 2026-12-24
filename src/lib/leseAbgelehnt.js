// ============================================================
//  24.12.2026 · MA-1 — « ABGELEHNT » IST NICHT « LEER ».
//
//  Darf ein Konto eine Zeile nicht lesen, antwortet der Server mit 200 und ohne Zeile : dieselbe Antwort wie bei einer
//  Zeile, die es nicht gibt. Der Schirm schrieb daraus « 0 von 0 Dokumenten vorhanden » und « Heute gesperrt : 0 Personen ».
//  Der Server kennt den Unterschied (`app_state_lesbar`). Gefragt wird nur, wenn ein Büroschirm offen ist UND seine
//  Quelle leer ankam. Lautet die Antwort nicht « ja », gilt die Quelle als nicht gelesen (lib/leseFehler.js) : jeder
//  Schirm, der diesen Stand schon abfragt, sagt es dann mit « Erneut laden ». Kein Recht ändert sich, nichts wird geschrieben.
//  Der Vermerk lebt nur, solange der Schirm offen ist : in der Mitarbeiter-App sind diese Ablehnungen der Normalfall.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { abgelehnte, aufLeseFehler, leseAblehnungSetzen } from "./leseFehler.js"; import { abwesendVergessen } from "./storage.js"; import { aufServerLeer, darfGemerkt, darfMerken, serverLeer } from "./leereAntwort.js";

/** Darf dieses Konto den Schlüssel lesen ? true / false ; null = keine Antwort. */
export async function darfLesen(key) {
  if (darfGemerkt(key)) return true;
  try {
    const { supabase } = await import("../supabase.js");
    if (!supabase || typeof supabase.rpc !== "function") return null;
    const { data, error } = await supabase.rpc("app_state_lesbar", { p_key: key });
    if (!error && data === true) darfMerken(key);
    return error || typeof data !== "boolean" ? null : data;
  } catch { return null; }
}

/** Fragt den Server und setzt den Vermerk ; `sagen(ja)` nach jeder Antwort. Rückgabe : aufhören (nimmt den Vermerk weg). */
export function ablehnungPruefen(key, sagen = () => {}, frage = darfLesen) {
  let da = true;
  const fragen = async () => {
    const ja = await frage(key);
    if (!da) return;
    if (ja !== true) abwesendVergessen(key);   // nicht zwei Minuten lang « gibt es nicht » : das Recht kann gleich kommen
    leseAblehnungSetzen(key, ja === true ? null : fragen);
    sagen(ja === true);
  };
  fragen();
  return () => { da = false; leseAblehnungSetzen(key, null); };
}

/** `leer` : die Quelle kam ohne Inhalt an. Rückgabe : « offen » (wird gefragt), « nein » (nicht gelesen) oder null (leer ist wahr, oder nicht leer). */
export function useAbgelehnt(key, leer) {
  const [antwort, setAntwort] = useState(null);   // { key, ja }
  useEffect(() => {
    if (!leer || !key) return undefined;
    const aufhoeren = ablehnungPruefen(key, (ja) => setAntwort({ key, ja }));
    return () => { aufhoeren(); setAntwort(null); };
  }, [key, leer]);
  if (!leer || !key) return null;
  return !antwort || antwort.key !== key ? "offen" : antwort.ja ? null : "nein";
}

// ------------------------------------------------------------
//  EIN Anschluss für alle Büroschirme (App.jsx, Büroschale). Je Ansicht die Quellen, ohne die ihre Zahlen erfunden sind ; gefragt wird
//  nur eine Quelle, die der Server gerade leer beantwortet hat : höchstens eine Frage je Quelle und Öffnen, nie eine je Zeile.
//  Dokumente, Schulungen, Urlaub, Stammdaten und Abwesenheiten fragen selbst (useAbgelehnt).
// ------------------------------------------------------------
const FUHRPARK = ["state:fuhrpark"], GELD = ["state:projekte", "state:rechnreg", "state:nachtraege", "state:statistik"];
const LOHN = ["state:ist", "state:conf", "state:lohnsaetze", "state:antraege", "state:buero", "state:monatsabschluss", "state:lohnkonditionen", "state:zeitbefunde", "state:anwesen"];
const QM = ["state:nichtkonformitaeten", "state:akten"];
const NACH_ANSICHT = Object.freeze({
  unterkunft: ["state:unterkunft"], fahrgemeinschaft: ["state:fahrgemeinschaften", "state:fahrgemeinschaft"],
  projekte: GELD, rentab: GELD, statzuord: GELD, defizit: GELD, finanzen: GELD,
  lohnauto: LOHN, lohn: LOHN, lohnmonat: LOHN, loehne: LOHN,
  qmcockpit: [...QM, "state:fuelreq"], abweichungen: QM, auditmappe: QM,
  antr: ["state:antraege", "state:sonstige_antraege"], fuel: ["state:fuelreq"], material: ["state:material"], matverfolgung: ["state:material"],
  ln: ["state:ln"], unbest: ["state:conf", "state:conf2"], durchfuehrung: ["state:durchfuehrung", "state:conf"], notation: ["state:notation"],
});
/** Die Quellen einer Ansicht (leer : diese Ansicht fragt nicht oder fragt selbst). */
export const ansichtQuellen = (view) => (/^fz/.test(String(view || "")) ? FUHRPARK : NACH_ANSICHT[view] || []);

/** Beobachtet die Quellen einer Ansicht ; gibt das Aufhören zurück. */
export function ansichtBeobachten(view, frage = darfLesen) {
  const keys = ansichtQuellen(view), offen = new Map();
  if (!keys.length) return () => {};
  const sehen = () => { for (const k of keys) {
    const leer = serverLeer(k);
    if (leer && !offen.has(k)) offen.set(k, ablehnungPruefen(k, undefined, frage));
    else if (!leer && offen.has(k)) { const zu = offen.get(k); offen.delete(k); zu(); }
  } };
  const weg = aufServerLeer(sehen); sehen();
  return () => { weg(); for (const zu of offen.values()) zu(); offen.clear(); };
}
const vermerkt = () => abgelehnte().map((f) => f.key).join("|");
/** In der Büroschale. Kommt oder geht ein Vermerk, malt die Schale neu : auch Schirme, die den Lesestand nur beim Malen fragen, sagen es dann. */
export function useAnsichtQuellen(view) {
  useEffect(() => ansichtBeobachten(view), [view]);
  return useSyncExternalStore(aufLeseFehler, vermerkt, vermerkt);
}
