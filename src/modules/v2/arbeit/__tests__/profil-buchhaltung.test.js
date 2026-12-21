// concept 11 · 11.1 — banc du profil « Lohnbuchhaltung » (C2-EQUIPES, lot 7). Un banc par profil du bureau.
import { profilBank } from "./_profilBank.js";

profilBank({"profil": "lohn", "name": "Lohnbuchhaltung", "frage": "Welches freigegebene Element wartet auf menschliche Prüfung?", "ersteAktion": "Im Lohnmodul prüfen, nach den Rechten", "keys": ["wartet_pruefung", "geprueft"], "einheiten": ["Anzahl", "Anzahl"], "manuell": true, "vertreter": "teamleiter"});

import { it as it2, expect as ex2 } from "vitest";
import { profilArbeit as pa } from "../profile15.js";
it2("Lohn : nur Bearbeitungsstand, kein Betrag, manuell", () => { const r = pa("lohn"); ex2(r.ergebnisse.every((e) => e.einheit === "Anzahl")).toBe(true); ex2(r.hinweis).toContain("kein Betrag"); ex2(r.hinweis).toContain("manuell"); });
