// ============================================================
//  QCM W1K.3 — DER SCHLAG DER PRÄSENZ: ERST SCHREIBEN, DANN LESEN,
//  ABER NIE DAS EINE AM ANDEREN.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile W1K.3
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:135): « Lecture seule : voir
//  « qui planifie en ce moment » — a) Rendre l'indication aux profils en
//  lecture seule ». Die Anzeige gehört also auch dem, der nur zusieht.
//
//  WAS GEMESSEN WAR. Der Schlag des Plans (App.jsx) hing in EINER Kette:
//  `await praesenzSetzen(...)` und erst danach `await praesenzLesen(...)`.
//  Das Schreiben gehört dem, der planen DARF (planung.js:1172, `still`:
//  « un lecteur ne la pose pas ») — das Lesen gehört allen (`nurLesen`
//  enthält `praesenzLesen`, dieselbe Zeile). Scheitert oder verweigert das
//  erste Glied aber mit einem Wurf — und `praesenzSetzen` liest selbst, ehe
//  es schreibt (planung.js:1057, `sGet` ohne try) —, dann wird das zweite
//  Glied nie erreicht: `planPraesenz` bleibt `null`, und `null` heißt beim
//  Schirm „nichts gemessen", also nichts gezeigt (PlanPraesenz.jsx:34).
//  Wer nur liest, verlor so die Anzeige, die ihm gehört.
//
//  WAS DIESES MODUL TUT. Es trennt die zwei Glieder: beide werden versucht,
//  keines kann das andere verschlucken, und nichts wird geworfen. Das
//  Schreiben bleibt genau, wie es war — best-effort, mit seinem eigenen
//  Urteil im Rückgabewert (`gesetzt`), damit der Aufrufer weiß, ob die
//  Pastille gesetzt ist. Nur das Lesen ist jetzt unabhängig.
//
//  `liste` ist `null`, wenn das LESEN selbst nicht zustande kam: der
//  Vertrag des Schirms bleibt unberührt (`null` ≠ `[]`, „nichts gemessen"
//  ist nicht „niemand sonst"). Ein Lesen, das keine Liste rendert, gilt als
//  leere Liste — gemessen, und niemand sonst.
//
//  BLATTMODUL: kein Import. Der Aufrufer gibt das Repository mit, damit die
//  Bank beide Türen einzeln brechen kann.
//
//  Bank: src/modules/einsatzsteuerung/__tests__/qcm-w1k-3-praesenz-lesen-ohne-schreiben.test.jsx
// ============================================================

/** Die Meldung eines Fehlers in einem Satz, nie ein Objekt. */
const satz = (e) => String((e && e.message) || e || "").trim() || "unbekannt";

/**
 *  Ein Schlag des Präsenz-Taktes.
 *
 *  @param repo   das Planungs-Repository (`praesenzSetzen`, `praesenzLesen`).
 *  @param tag    der Wochen-Tag.
 *  @param kasten der offene Kasten, "" wenn keiner offen ist.
 *  @returns `{ liste, gesetzt, setzFehler, leseFehler }` — `liste` ist das,
 *           was der Schirm bekommt (`null` = nichts gemessen).
 */
export async function praesenzSchlag(repo, tag, kasten) {
  const raus = { liste: null, gesetzt: null, setzFehler: null, leseFehler: null };
  if (!repo || typeof repo.praesenzLesen !== "function") {
    raus.leseFehler = "Kein Repository";
    return raus;
  }
  // ① Das Schreiben. Es darf scheitern, verweigert werden oder schweigen —
  //    es hält das Lesen nicht auf.
  if (typeof repo.praesenzSetzen === "function") {
    try { raus.gesetzt = await repo.praesenzSetzen(tag, kasten); }
    catch (e) { raus.setzFehler = satz(e); }
  }
  // ② Das Lesen. Es gehört jedem Profil, auch dem nur lesenden.
  try {
    const r = await repo.praesenzLesen(tag);
    raus.liste = Array.isArray(r) ? r : [];
  } catch (e) { raus.leseFehler = satz(e); }
  return raus;
}

/** Hat der Schlag etwas zu zeigen? (Der Schirm selbst entscheidet sonst
 *  über `null` vs. `[]`; dieser Satz ist für den Verlauf des Aufrufers.) */
export function praesenzGemessen(schlag) {
  return !!schlag && Array.isArray(schlag.liste);
}
