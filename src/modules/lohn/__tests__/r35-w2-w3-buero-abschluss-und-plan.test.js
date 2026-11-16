// ============================================================
//  r35 W2 + W3 (27.10.2026, Écran-Tester ; Entscheide der Koordination).
//
//  W2 — die Plan-Sperre folgt NUR dem Baustellen-Lohnmonat
//  (state:monatsabschluss). Der Büro-Abschluss (state:bueroabschluss) sperrt
//  nur Büro-Einträge, nie den Plan. Gemessen im Code : beide Schlüssel sind
//  getrennt, PlanEdit, useZentraleMonatssperre und planMonatsStopp fragen
//  nur abschlussRepository.istGeschlossen. Diese Bank hält es fest.
//
//  W3 — Burak Şahin, 07.10., 5,25 h stand OFFEN in einem geschlossenen
//  Büro-Monat und zählte still nicht. Jetzt : der Prüfassistent im BueroTab
//  sperrt « Monat schließen », solange Einträge ungeprüft sind (Zahl + Motiv) ;
//  wird trotzdem geschlossen, schreibt der Verrou offenBeimAbschluss (und der
//  Verlauf « offen »), und der Schirm zeigt die Einträge als « offen nach
//  Abschluss — Korrektur im Folgemonat », nicht im Monatslohn gezählt.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { bueroRepository, bueroOffeneEintraege, BUERO_OFFEN_NACH_ABSCHLUSS, BUERO_OFFEN_TEXT } from "../buero.js";
import { abschlussRepository } from "../../abschluss/repository.js";

const MONAT = "2026-10";
const ROLLE = "master";
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const TAB = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("r35 W2 · der Büro-Abschluss sperrt den Plan nicht", () => {
  it("Büro-Oktober geschlossen → der Baustellen-Oktober (die Plan-Sperre) bleibt offen", async () => {
    await bueroRepository.eintragen({ maId: "m-1", datum: "2026-10-07", stunden: 5.25, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", ROLLE);
    expect((await bueroRepository.abschluesse())[MONAT].status).toBe("geschlossen");
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(false);
  });

  it("der Plan fragt nur den Baustellen-Abschluss (PlanEdit, zentrale Sperre, Löschplan)", () => {
    expect(APP).toMatch(/stand\[m\]=!!\(await abschlussRepository\.istGeschlossen\(m\)\)/);
    expect(APP).toMatch(/function useZentraleMonatssperre[\s\S]{0,500}abschlussRepository\.istGeschlossen\(k\)/);
    expect(APP).toMatch(/async function planMonatsStopp[\s\S]{0,300}abschlussRepository\.istGeschlossen\(k\)/);
    expect(APP).not.toMatch(/bueroabschluss|BUERO_ABSCHLUSS_KEY|bueroRepository/);
  });
});

describe("r35 W3 · kein Büro-Monat schließt still auf ungeprüften Einträgen", () => {
  it("ungeprüft = im Monat, nicht validiert, nicht im Papierkorb", () => {
    const l = [
      { id: "a", datum: "2026-10-07", geprueft: null },
      { id: "b", datum: "2026-10-08", geprueft: { von: "x" } },
      { id: "c", datum: "2026-10-09", geprueft: null, geloescht: { ts: "x" } },
      { id: "d", datum: "2026-11-02", geprueft: null }];
    expect(bueroOffeneEintraege(l, MONAT).map((e) => e.id)).toEqual(["a"]);
  });

  it("trotzdem geschlossen : der Verrou und der Verlauf nennen die Zahl ; die Stunden zählen nicht", async () => {
    await bueroRepository.eintragen({ maId: "m-1", datum: "2026-10-07", stunden: 5.25, akteur: "Lohnbüro" });
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", ROLLE);
    expect(rec.offenBeimAbschluss).toBe(1);
    expect(rec.verlauf.at(-1).offen).toBe(1);
    expect(rec.schnappschuss.lohn.stunden || 0).toBe(0);
    const zeile = (await verlaufListe("lohn")).find((e) => e.aktion === "buero_monat_geschlossen");
    expect(zeile.details.offen).toBe(1);
  });

  it("geöffnet, geprüft, wieder geschlossen : sauber, kein geerbter Zähler", async () => {
    await bueroRepository.eintragen({ maId: "m-1", datum: "2026-10-07", stunden: 5.25, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", ROLLE);
    await bueroRepository.monatOeffnen(MONAT, "Burak prüfen", "Chefin", ROLLE);
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", ROLLE);
    expect(rec.offenBeimAbschluss).toBeUndefined();
    expect(rec.schnappschuss.lohn.stunden).toBe(5.25);
  });

  it("der Prüfassistent im Schirm sperrt « Monat schließen » und sagt warum", () => {
    expect(TAB).toContain("const offeneImMonat = useMemo(() => bueroOffeneEintraege(eintraege, monat).length");
    expect(TAB).toMatch(/<button (?:data-anker="[^"]*" )?className="btn-mini" disabled=\{offeneImMonat > 0\}\s*title=\{offeneImMonat > 0 \? `\$\{offeneImMonat\} \$\{tt\(BUERO_OFFEN_TEXT\)\}`/);
    expect(BUERO_OFFEN_TEXT).toMatch(/noch nicht geprüft/);
  });

  it("im geschlossenen Monat : jede ungeprüfte Zeile und die Summe zeigen « offen nach Abschluss »", () => {
    expect(BUERO_OFFEN_NACH_ABSCHLUSS).toBe("offen nach Abschluss — Korrektur im Folgemonat");
    expect(TAB).toContain("{geschlossen ? `${tt(\"offen\")} — ${tt(BUERO_OFFEN_NACH_ABSCHLUSS)}` : tt(\"offen\")}");
    expect(TAB).toContain("{offeneImMonat} {tt(\"Einträge\")} {tt(BUERO_OFFEN_NACH_ABSCHLUSS)} — {tt(\"nicht im Monatslohn gezählt\")}");
  });
});
