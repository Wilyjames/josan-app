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
import { useEffect, useState } from "react";
import { leseAblehnungSetzen } from "./leseFehler.js"; import { abwesendVergessen } from "./storage.js";

/** Darf dieses Konto den Schlüssel lesen ? true / false ; null = keine Antwort. */
export async function darfLesen(key) {
  try {
    const { supabase } = await import("../supabase.js");
    if (!supabase || typeof supabase.rpc !== "function") return null;
    const { data, error } = await supabase.rpc("app_state_lesbar", { p_key: key });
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
