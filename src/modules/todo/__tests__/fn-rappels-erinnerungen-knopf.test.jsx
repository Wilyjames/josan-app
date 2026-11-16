// ============================================================
//  FN-RAPPELS (K3/fn-rappels) — « Erinnerungen senden » a un bouton.
//  `todoRepository.aufgabeErinnerungenSenden` n'avait aucun appelant : une
//  tâche échue ne réveillait personne. Geste humain seulement : le bouton
//  compte les tâches échues, demande confirmation, puis dit le résultat ou
//  le refus nommé du serveur. Rien ne part au rendu ni au chargement.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const SCHIRM = readFileSync(new URL("../components/AufgabeSchirm.jsx", import.meta.url), "utf8");
const KNOPF_PFAD = new URL("../components/ErinnerungenSenden.jsx", import.meta.url);

const HEUTE = new Date("2026-11-06T10:00:00Z");
const todo = (id, frist, extra = {}) => ({ id, titel: "T " + id, status: "offen",
  besitzerRolle: "lnb", deadline: frist, ...extra });
const TODOS = [todo("a1", "2026-11-05"), todo("a2", "2026-11-06"), todo("a3", "2027-01-01")];

describe("fn-rappels — Erreichbarkeit", () => {
  it("die Funktion ist von einem Knopf aus erreichbar", () => {
    expect(existsSync(KNOPF_PFAD)).toBe(true);
    const k = readFileSync(KNOPF_PFAD, "utf8");
    expect(k).toContain("aufgabeErinnerungenSenden");
    expect(k).toContain('data-anker="todo.erinnerungen-senden"');
    expect(SCHIRM).toMatch(/^import ErinnerungenSenden /m);
    expect(SCHIRM).toContain("<ErinnerungenSenden ");
  });
  it("kein Auslösen beim Laden: kein useEffect im Knopf", () => {
    const k = readFileSync(KNOPF_PFAD, "utf8");
    expect(k).not.toMatch(/useEffect|setInterval|setTimeout/);
  });
});

describe("fn-rappels — Verhalten", async () => {
  const mod = { ...(await import("../components/ErinnerungenSenden.jsx")), ...(await import("../components/erinnerungenAusloesen.js")) };
  const Knopf = mod.default;
  const html = (p) => renderToStaticMarkup(<Knopf todos={TODOS} drole="teamleiter" now={HEUTE} {...p} />);

  it("zeigt Knopf und Zahl der fälligen Erinnerungen (2)", () => {
    const h = html({});
    expect(h).toContain('data-anker="todo.erinnerungen-senden"');
    expect(h).toContain("2");
  });
  it("Rolle ohne Schreibrecht: kein Knopf", () => {
    expect(html({ drole: "ma" })).not.toContain("todo.erinnerungen-senden");
  });
  it("nichts fällig: kein Knopf", () => {
    expect(html({ todos: [todo("z", "2027-01-01")] })).not.toContain("todo.erinnerungen-senden");
  });
  it("Bestätigungsphase fragt nach und bietet Abbrechen", () => {
    const h = html({ phase: "bestaetigen", vorschau: { faellig: 2, neu: 2 } });
    expect(h).toContain("todo.erinnerungen-bestaetigen");
    expect(h).toContain("todo.erinnerungen-abbrechen");
  });
  it("kein Versprechen vor dem Klick: der Ruhezustand sagt nur « fällige Aufgaben »", () => {
    expect(html({})).not.toMatch(/würden/);
  });
  it("Vorschau 0 neue (Register des Tages): « Heute bereits gesendet », kein Senden-Knopf", () => {
    const h = html({ phase: "bestaetigen", vorschau: { faellig: 2, neu: 0 } });
    expect(h).toContain("Heute bereits gesendet");
    expect(h).not.toContain("todo.erinnerungen-bestaetigen");
  });
  it("Vorschau n neue: die Bestätigung nennt n (nicht faellig)", () => {
    const h = html({ phase: "bestaetigen", vorschau: { faellig: 5, neu: 1 } });
    expect(h).toMatch(/>1<?[^0-9]*Erinnerung an den/);   // MOD-TODO 7 (11.11) : toujours n = 1 (et non faellig = 5), au singulier
  });
  it("Vorschau liest über das Repository, ohne zu senden", async () => {
    const repo = { aufgabeErinnerungenVorschau: vi.fn(async () => ({ faellig: 2, neu: 1 })), aufgabeErinnerungenSenden: vi.fn() };
    const r = await mod.erinnerungenVorschau({ repo });
    expect(r).toMatchObject({ ok: true, neu: 1 });
    expect(repo.aufgabeErinnerungenSenden).not.toHaveBeenCalled();
  });
  it("Senden ruft die Funktion mit Akteur/Rechten und meldet n gesendet", async () => {
    const repo = { aufgabeErinnerungenSenden: vi.fn(async () => ({ faellig: 2, neu: 2, ids: [] })) };
    const r = await mod.erinnerungenAusloesen({ repo, drole: "teamleiter", akteur: "Eva", schreibRechte: null });
    expect(repo.aufgabeErinnerungenSenden).toHaveBeenCalledTimes(1);
    expect(repo.aufgabeErinnerungenSenden.mock.calls[0][0]).toMatchObject({ drole: "teamleiter", akteur: "Eva" });
    expect(r).toMatchObject({ ok: true, neu: 2 });
    expect(html({ phase: "fertig", ergebnis: r })).toContain("2");
  });
  it("Serverrefusal wird genannt, kein Wurf", async () => {
    const repo = { aufgabeErinnerungenSenden: vi.fn(async () => { throw new Error("Keine Schreibrechte für Aufgaben & Berichte"); }) };
    const r = await mod.erinnerungenAusloesen({ repo, drole: "teamleiter" });
    expect(r).toMatchObject({ ok: false, fehler: "Keine Schreibrechte für Aufgaben & Berichte" });
    const h = html({ phase: "fertig", ergebnis: r });
    expect(h).toContain("Keine Schreibrechte für Aufgaben &amp; Berichte");
    expect(h).toContain('role="alert"');
  });
});

describe("fn-rappels — malt, sobald eine Aufgabe fällig ist (Audit-Schirm-Ausnahme)", async () => {
  const Knopf = (await import("../components/ErinnerungenSenden.jsx")).default;
  it("leer ohne fällige Aufgabe, gemalt mit einer fälligen", () => {
    expect(renderToStaticMarkup(<Knopf todos={[]} drole="teamleiter" now={HEUTE} />)).toBe("");
    expect(renderToStaticMarkup(<Knopf todos={[todo("f", "2026-11-06")]} drole="teamleiter" now={HEUTE} />))
      .toContain("todo.erinnerungen-senden");
  });
});
