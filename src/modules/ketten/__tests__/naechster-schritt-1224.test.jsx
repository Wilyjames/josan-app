// A1 · 24.12.2026 — « Ersatz vorbereiten » : le prochain pas et son bouton (ketten:naechster_schritt_1224), et la dernière question. Tout est inventé.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ABWESENHEIT_KETTE } from "../../../lib/ketten/abwesenheit.js";
import { naechsterAn, naechsterSchritt } from "../naechster1224.js";
import NaechsterSchritt from "../components/NaechsterSchritt1224.jsx";
import KundeFrage from "../components/KundeFrage1224.jsx";

const SCHRITTE = ABWESENHEIT_KETTE.schritte, CODES = SCHRITTE.map((s) => s.code);
const kette = (fertig, x = {}) => ({ id: "k", kontext: { ersatz: "Kira Vorlage" }, schritte: CODES.map((code, i) => ({ code, stand: i < fertig ? "erledigt" : "offen", ...(x[code] || {}) })) });
const lage = (k, y = {}) => naechsterSchritt({ ersatz: "Kira Vorlage", kette: k, schritte: SCHRITTE, kernJa: true, ...y });
const html = (n, p = {}) => renderToStaticMarkup(<NaechsterSchritt naechster={n} ersatz="Kira Vorlage" total={6} onSchritt={() => {}} {...p} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("die letzte Frage, ohne Schalter", () => {
  const f = (p) => renderToStaticMarkup(<KundeFrage onAntwort={() => {}} {...p} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  it("erst wenn der Ersatz im Plan steht : Ja oder Nein ; danach die Antwort mit Name und Uhrzeit", () => {
    expect(f({ planDa: false })).not.toContain("Nein, nicht nötig"); expect(f({ planDa: true })).toMatch(/Muss der Kunde informiert werden\?.*Ja, Aufgabe anlegen.*Nein, nicht nötig/);
    const st = { stand: "erledigt", am: "2026-12-24T05:10:00.000Z", freigabe: { von: "Test Dispo" } };
    expect(f({ stand: { ...st, ergebnis: { entscheidung: "nicht_noetig", von: "Test Dispo" } } })).toMatch(/Nein .*Test Dispo · 24\.12\.2026, 06:10/);
    expect(f({ stand: st })).toMatch(/werden\? Ja .*Test Dispo/);
  });
  it("la fenêtre pose la question à la place des deux boutons, et le geste passe par l'hôte", () => {
    const h = readFileSync("src/modules/ketten/components/ErsatzVorbereiten.jsx", "utf8"); expect(h).toContain("<KundeFrage"); expect(h.match(/s\.code !== KUNDE/g)).toHaveLength(2);
    expect(readFileSync("src/modules/ketten/components/ErsatzKetteHost.jsx", "utf8")).toContain("onKunde={id && !ende && !beendet ? mitVerrou((ja) => einSchritt(KUNDE, { kundeNein: !ja })) : null}");
    expect(readFileSync("src/modules/ketten/components/naechster1224.css", "utf8")).not.toMatch(/sticky|fixed/);
  });
});
describe("ketten:naechster_schritt_1224", () => {
  it("sans la clé : éteint", () => { expect(naechsterAn()).toBe(false); });
  it("le choix, puis chaque étape dans l'ordre, une question pour le client", () => {
    expect(lage(kette(0), { kernJa: false }).art).toBe("wahl");
    expect(html(lage(kette(0)))).toContain("Schritt 1 von 6: Ersatz in der Schicht einsetzen");
    expect(html(lage(kette(0)))).toContain("Ja, ausführen");
    const f = lage(kette(5)); expect(f.art).toBe("frage"); expect(html(f)).toMatch(/Muss der Kunde informiert werden\?.*Ja, Aufgabe anlegen.*Nein, nicht nötig/);
  });
  it("ce qui ne se défait pas est dit avant le oui ; un pas réversible ne le dit pas", () => {
    expect(html(lage(kette(2)))).toContain("Eine gesendete Nachricht wird nicht gelöscht."); expect(html(lage(kette(0)))).not.toContain("wird nicht gelöscht");
  });
  it("bloqué : la condition par son nom ; échoué : le motif et « wiederholen »", () => {
    const k = kette(1, { bestaetigung_anfordern: { stand: "blockiert", freigabe: {}, refus: { code: "vorbedingung_offen", text: "Eine Vorbedingung …", offen: ["ersatz_plan_gesendet"], ungelesen: [] } } });
    expect(html(lage(k))).toContain("Fehlt noch: Plan an den Ersatz gesendet"); expect(html(lage(k))).not.toContain("Eine Vorbedingung");
    const r = lage(kette(0, { plan_ersetzen: { stand: "fehlgeschlagen", freigabe: {}, refus: { code: "tor_fehler", text: "Keine Verbindung zum Server." } } }));
    expect(r.art).toBe("wiederholen"); expect(html(r)).toMatch(/Keine Verbindung zum Server\..*Ja, Schritt wiederholen/);
  });
  it("à la fin : ce qui manque encore, ou fini ; une lecture absente ne dit rien", () => {
    expect(html(lage(kette(6), { dossier: { abschluss: { fertig: false, offen: ["bestaetigung_anfordern"], ungelesen: [] } } }))).toContain("Kira Vorlage hat noch nicht bestätigt.");
    expect(lage(kette(6), { dossier: { abschluss: { fertig: true, offen: [], ungelesen: [] } } }).art).toBe("fertig");
    expect(lage(kette(6))).toBe(null); expect(lage({ ...kette(0), abgebrochen: {} })).toBe(null);
  });
  it("un geste en cours grise le bouton et dit pourquoi", () => {
    expect(renderToStaticMarkup(<NaechsterSchritt naechster={lage(kette(0))} ersatz="K" total={6} laeuft onSchritt={() => {}} />)).toMatch(/disabled="" title="Wird gerade ausgeführt …"/);
  });
});
