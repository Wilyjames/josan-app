// ============================================================
//  FEHLER 20 · 30.10.2026 — zweite Auflage K4-PRÜFER-RS (#43 6525688016 §3) :
//  der Zähler `konten_rolle_ohne_profil`, WORTGLEICH aus F2
//  (docs/RECHTE-MATRIX-ZWEITER-BLICK.md Teil C, audit/rechte-matrix-k3 @ 407d1d8ca).
//
//  Zahl der Konten, deren `profiles.rolle` keinem Profil (drole/droles) des
//  Kontos entspricht — also Rechte außerhalb ihres Profils (Befund A1–A3).
//  Nur Lesen, nur Zähler : so für die Staging- und die Prod-Abfrage.
//
//  Gegenüber dem bisherigen Zähler (nur als Abfrage gefahren) zwei Abweichungen,
//  die F2 richtig macht und die Bank k4-rechte-schirm-pglite belegt :
//   (i)  ein Profil, das auf NULL abbildet, fällt im Array weg (`where … is not
//        null`) ; mit `array_agg` gab es `{NULL}`, `<> all` wurde NULL und das
//        Konto fiel aus der Zählung ;
//   (ii) ein deaktiviertes Konto zählt nicht (`coalesce(aktiv,true)`).
// ============================================================
export const KONTEN_ROLLE_OHNE_PROFIL_SQL = "select count(*) from profiles where role <> 'mitarbeiter' and coalesce(aktiv,true) and rolle is not null and rolle <> all (array(select rolle_aus_drole(role,d) from unnest(array[drole]||coalesce(droles,'{}')) d where rolle_aus_drole(role,d) is not null));";
