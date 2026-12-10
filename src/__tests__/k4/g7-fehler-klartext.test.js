// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE · Audit G7 (37-1, 37-6)
//  Rohe technische, englische oder französische Fehlertexte werden an der
//  EINEN Stelle, durch die jeder Toast geht (`toastText`), zu deutschen
//  Sätzen. Deutsches bleibt unverändert ; das Original bleibt für die Diagnose.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fehlerKlartext, letzteRohfehler, rechtName } from "../../lib/fehlerKlartext.js";
import { KOLLISION_MELDUNG } from "../../lib/storage.js";

vi.spyOn(console, "warn").mockImplementation(() => {});
const NETZ = "Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen.";

describe("G7 ① Netz, Frist, Server", () => {
  it.each([
    ["ln_einreichen: TypeError: Failed to fetch", NETZ],
    ["TypeError: Load failed", NETZ],
    ["NetworkError when attempting to fetch resource.", NETZ],
    ["Lesen hat nicht geantwortet: state:antraege", "Der Server hat nicht rechtzeitig geantwortet — bitte erneut versuchen."],
    ["Status 500: Internal Server Error", "Der Server ist gerade nicht erreichbar — bitte später erneut versuchen."],
  ])("%s", (roh, soll) => { expect(fehlerKlartext(roh)).toBe(soll); });
  it("ein deutscher Kopf bleibt stehen", () => {
    expect(fehlerKlartext("Löschen fehlgeschlagen: TypeError: Failed to fetch")).toBe("Löschen fehlgeschlagen — " + NETZ);
  });
  it("nimmt auch ein Error-Objekt", () => {
    expect(fehlerKlartext(new TypeError("Failed to fetch"))).toBe(NETZ);
  });
});

describe("G7 ② Postgres-Codes und Supabase-Texte", () => {
  it("42501 / RLS / RAISE mit Rechtschlüssel → lesbarer Rechtname und wen fragen", () => {
    expect(fehlerKlartext('new row violates row-level security policy for table "app_state"'))
      .toBe("Dafür fehlt deinem Profil das nötige Recht — bitte Admin oder Geschäftsführung fragen.");
    expect(fehlerKlartext("code 42501")).toMatch(/fehlt deinem Profil das nötige Recht/);
    expect(fehlerKlartext("ln_einreichen: Keine Berechtigung (ln.bearbeiten)"))
      .toBe("Dafür fehlt deinem Profil das Recht „Leistungsnachweise bearbeiten“ — bitte Admin oder Geschäftsführung fragen.");
    expect(fehlerKlartext("Keine Berechtigung (unbekannt.recht)")).not.toMatch(/unbekannt\.recht/);
    expect(rechtName("rechte.write")).toBe("Rechte ändern");
  });
  it("23505 / 22023 / 23503", () => {
    expect(fehlerKlartext('duplicate key value violates unique constraint "x_pkey"')).toMatch(/^Diesen Eintrag gibt es schon/);
    expect(fehlerKlartext("code 23505")).toMatch(/^Diesen Eintrag gibt es schon/);
    expect(fehlerKlartext("(22023)")).toMatch(/^Die Eingabe ist ungültig/);
    expect(fehlerKlartext("update or delete on table \"a\" violates foreign key constraint")).toMatch(/hängt mit anderen Daten zusammen/);
  });
  it("Haltegründe kollision / verweigert", () => {
    expect(fehlerKlartext("kollision")).toBe(KOLLISION_MELDUNG);
    expect(fehlerKlartext("verweigert")).toMatch(/^Der Server hat diese Eingabe abgelehnt/);
  });
  it("Supabase Auth (Passwort ändern / setzen)", () => {
    expect(fehlerKlartext("New password should be different from the old password.")).toBe("Das neue Passwort muss sich vom alten unterscheiden.");
    expect(fehlerKlartext("Password should be at least 8 characters.")).toBe("Das Passwort ist zu kurz — mindestens 8 Zeichen.");
    expect(fehlerKlartext("Auth session missing!")).toBe("Die Sitzung ist abgelaufen — bitte neu anmelden.");
    expect(fehlerKlartext("Invalid login credentials")).toBe("E-Mail oder Passwort falsch.");
  });
  it("französische RAISE-Texte und JS-Interna", () => {
    expect(fehlerKlartext("verlauf_seite : lecture du Verlauf refusée")).toBe("Der Server hat diese Aktion abgelehnt.");
    expect(fehlerKlartext("app_state_eigen_schreiben : pas de session")).toBe("Die Sitzung ist abgelaufen — bitte neu anmelden.");
    expect(fehlerKlartext("Cannot read properties of undefined (reading 'map')")).toMatch(/^Ein interner Fehler/);
  });
});

describe("G7 ③ Deutsches bleibt unverändert, das Original bleibt erhalten", () => {
  it.each([
    "Gespeichert ✓", "✓ 500 Einträge importiert", "PLZ 23505 gespeichert", "Kollision mit Schicht am Montag",
    "⚠ Bett B2 ×2 · 2026-10-05–2026-10-09 · Marlène", "Speichern fehlgeschlagen", KOLLISION_MELDUNG,
    "Keine Berechtigung: nur die Disposition darf das.",
  ])("%s", (t) => { expect(fehlerKlartext(t)).toBe(t); });
  it("ein Funktionspräfix vor deutschem Text fällt weg", () => {
    expect(fehlerKlartext("ln_einreichen: Datei ist leer")).toBe("Datei ist leer");
  });
  it("Original in letzteRohfehler() und in der Konsole", () => {
    fehlerKlartext("abc_def: TypeError: Failed to fetch");
    expect(letzteRohfehler().at(-1)).toMatchObject({ roh: "abc_def: TypeError: Failed to fetch", angezeigt: NETZ });
    expect(console.warn).toHaveBeenCalled();
  });
});

describe("G7 ④ die zentrale Stelle : toastText", () => {
  it("toastText läuft durch fehlerKlartext, jeder Toast geht durch toastText", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/export const toastText=\(msg\)=>typeof msg==="string"\?tt\(fehlerKlartext\(msg\)\):msg;/);
    expect(app).toMatch(/import \{ fehlerKlartext \} from "\.\.\/lib\/fehlerKlartext\.js";/);
    expect(app).toMatch(/setToasts\(t=>toastHinzu\(t,\{id,msg:toastText\(msg\),type\}\)\)/);   // M3 10.12 : toastHinzu (AUS = [...t, neu])
    expect((app.match(/setToasts\(t=>(?:\[\.\.\.t,|toastHinzu\(t,)/g) || []).length).toBe(1);
  });
});
