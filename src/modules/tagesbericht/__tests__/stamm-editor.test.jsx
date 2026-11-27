// ============================================================
//  TAGESBERICHT · A8 — <StammEditor /> : un geste → l'aperçu « Was sich ändert » → UN bloc d'ops.
//
//  La maison n'a pas de DOM dans vitest. Le composant garde tout son état dans ses propres
//  useState (ses sections sont de simples fonctions de rendu) : ce banc remplace donc les
//  hooks de React par un petit tiroir à cases, appelle le composant, et joue les gestes en
//  appelant les onChange / onClick des éléments rendus, puis rend à nouveau. Le HTML est
//  lu par renderToStaticMarkup. Doubles : useStamm (hooks.js) et le repository (aucun réseau).
//  Données inventées (« Anna Arndt », « Ben Bauer », « Cem Cakir »).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = H.i++;
    if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }];
  };
  const useMemo = (fn) => fn();
  return { ...m, default: { ...m.default, useState, useMemo }, useState, useMemo };
});

const D = vi.hoisted(() => ({ hook: null, schreiben: null }));
vi.mock("../hooks.js", () => ({ useStamm: () => D.hook }));
vi.mock("../repository.js", async (orig) => {
  // design 7 (n° 6) : les ops du Rang et de la case « geteilt » sont celles de la porte (rangOp, geteiltOp), pures
  const echt = await orig();
  return { tagesberichtRepository: { stammSchreiben: (ops) => D.schreiben(ops) }, rangOp: echt.rangOp, geteiltOp: echt.geteiltOp };
});

import StammEditor, { StammEditor as Benannt } from "../components/StammEditor.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const A = "00000000-0000-4000-8000-0000000000a1";
const B = "00000000-0000-4000-8000-0000000000b2";
const C = "00000000-0000-4000-8000-0000000000c3";
const T1 = "10000000-0000-4000-8000-000000000001";
const T2 = "10000000-0000-4000-8000-000000000002";
const Z1 = "20000000-0000-4000-8000-000000000001";
const STAMM = {
  einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } },
  funktionen: [{ id: "tank", name: "Tank", position: 0, archiviert: false }, { id: "verwaltung", name: "Verwaltung", position: 1, archiviert: false }],
  themen: [
    { id: T1, funktion_id: "tank", titel: "Bestellungen", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  zuordnungen: [{ id: Z1, profil_id: A, email: "anna.arndt@demo.invalid", funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
  personen: [],
  signale: [],
};
const KONTEN = [{ profil_id: A, name: "Anna Arndt", email: "anna.arndt@demo.invalid" },
  { profil_id: B, name: "Ben Bauer", email: "ben.bauer@demo.invalid" },
  { profil_id: C, name: "Cem Cakir", email: "cem.cakir@demo.invalid" }];

// --- le petit monteur -------------------------------------------------------------
function montieren(props = {}) {
  H.slots = [];
  let baum = null;
  const rendern = () => { H.i = 0; baum = StammEditor(props); return baum; };
  rendern();
  const alle = () => {
    const out = [];
    const lauf = (n) => {
      if (Array.isArray(n)) return n.forEach(lauf);
      if (!n || typeof n !== "object" || !n.props) return;
      out.push(n);
      lauf(n.props.children);
    };
    lauf(baum);
    return out;
  };
  const finde = (pred, was) => { const e = alle().find(pred); if (!e) throw new Error(`introuvable : ${was}`); return e; };
  const knopf = (aktion) => finde((e) => e.type === "button" && e.props["data-aktion"] === aktion, aktion);
  return {
    html: () => renderToStaticMarkup(baum),
    knopf,
    reiter: (k) => { finde((e) => e.props["data-reiter"] === k, k).props.onClick(); rendern(); },
    tippe: (name, wert) => { finde((e) => e.props.name === name && e.props.onChange, name).props.onChange({ target: { value: wert, checked: wert } }); rendern(); },
    klick: async (aktion) => { const k = knopf(aktion); expect(k.props.disabled, `${aktion} gesperrt`).toBeFalsy(); await k.props.onClick(); await new Promise((r) => setTimeout(r, 0)); rendern(); },
  };
}

beforeEach(() => {
  D.schreiben = vi.fn(async (ops) => ({ angewendet: ops.length }));
  D.hook = { data: STAMM, isLoading: false, error: null, refetch: vi.fn() };
});

describe("StammEditor · rendu", () => {
  it("export nommé et par défaut ; titre, onglets, fonctions ; seulement des classes tb-*", () => {
    expect(Benannt).toBe(StammEditor);
    const m = montieren({ konten: KONTEN });
    const html = m.html();
    // FIX8 : le nom de la région, sans en-tête propre (la bande du Ressort porte le titre ; aucun tb-kopf de tête)
    expect(html).toContain('aria-label="Stammdaten Tagesbericht"');
    expect(html).not.toMatch(/<h2[^>]*tb-kopf-titel/);
    for (const r of ["Funktionen", "Aufgaben", "Zuordnungen", "Funktion übergeben", "Personen", "Einstellungen"]) expect(html).toContain(r);
    expect(html).toContain('value="Tank"');
    const klassen = [...html.matchAll(/class="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/));
    // seules les classes tb-* du contrat, et celles de JosanWahl (jw-*) qui rend les listes de choix
    expect(klassen.filter((k) => !k.startsWith("tb-") && !k.startsWith("jw-"))).toEqual([]);
    // Wortlaut 459 : les listes de choix passent par JosanWahl, aucune liste native
    for (const r of ["aufgaben", "zuordnungen", "uebergabe", "personen", "einstellungen"]) {
      m.reiter(r);
      const h = m.html();
      expect(h, r).not.toContain("<select");
      expect(h, r).toContain("jw-knopf");
      expect([...h.matchAll(/class="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/)).filter((k) => !k.startsWith("tb-") && k !== "jw" && !k.startsWith("jw-")), r).toEqual([]);
    }
    expect(html).not.toMatch(/style=/);
    expect(html).not.toContain("Was sich ändert");
  });
  it("chargement et erreur de lecture", () => {
    D.hook = { data: undefined, isLoading: true, error: null };
    expect(montieren().html()).toContain("Stammdaten werden geladen");
    D.hook = { data: undefined, isLoading: false, error: { fehler: "Keine Berechtigung", code: "42501" } };
    expect(montieren().html()).toContain("Keine Berechtigung");
  });
  it("FIX10 — les konten comme TagesberichteTeam les passe ({ profil_id, name }) : le Stamm affiche le nom de démo, pas l'adresse", () => {
    const m = montieren({ konten: [{ profil_id: A, name: "Anna Arndt" }] });
    m.reiter("zuordnungen");
    const h = m.html();
    expect(h).toContain("Anna Arndt");
    expect(h).not.toContain("anna.arndt@demo.invalid");
    // TB-3 : sans konten (le défaut d'avant FIX10), plus jamais l'adresse — le nom tiré de l'adresse, par la voie de FIX10
    const ohne = montieren();
    ohne.reiter("zuordnungen");
    expect(ohne.html()).toContain("Anna Arndt");
    expect(ohne.html()).not.toContain("anna.arndt@demo.invalid");
  });
  it("TB-3 · après FIX10 : un compte du Stamm que konten ne nomme pas montre un nom (nameAusEmail, comme namenAus), jamais l'e-mail ; konten garde la priorité", () => {
    for (const konten of [[], [{ profil_id: B, name: "Ben Bauer" }]]) {
      const m = montieren({ konten });
      for (const r of ["zuordnungen", "uebergabe", "personen"]) {
        m.reiter(r);
        const h = m.html();
        expect(h, r).not.toMatch(/@demo\.invalid/);
        expect(h, r).toContain("Anna Arndt");
      }
    }
    // le nom donné par konten l'emporte sur celui tiré de l'adresse
    const m = montieren({ konten: [{ profil_id: A, name: "Anna Demo-Arndt" }] });
    m.reiter("zuordnungen");
    expect(m.html()).toContain("Anna Demo-Arndt");
  });
});

describe("StammEditor · FIX10 r2 (k97p F1) : comptes désactivés", () => {
  it("un compte aktiv false n'est pas proposé, sauf s'il est déjà connu du Stamm (Personen)", () => {
    const m = montieren({ konten: [{ profil_id: A, name: "Anna Arndt", aktiv: false }, { profil_id: B, name: "Ben Bauer", aktiv: true },
      { profil_id: C, name: "Cem Cakir", aktiv: false }] });
    m.reiter("personen");
    const h = m.html();
    expect(h, "connue du Stamm (Zuordnung), même désactivée").toContain('data-person="' + A + '"');
    expect(h).toContain("Anna Arndt");
    expect(h, "active").toContain("Ben Bauer");
    expect(h, "désactivée, inconnue du Stamm").not.toContain("Cem Cakir");
    expect(h).not.toContain('data-person="' + C + '"');
  });
});

describe("StammEditor · aperçu puis envoi d'UN bloc", () => {
  it("Funktion übergeben (l'ancien devient remplaçant ✓) : aperçu, rien n'est parti ; Speichern → un seul appel, trois ops", async () => {
    const m = montieren({ konten: KONTEN });
    m.reiter("uebergabe");
    expect(m.html()).toContain("Die bisherige Person wird Vertretung");
    m.tippe("ue.an", C);
    m.tippe("ue.ab", "2026-12-01");
    await m.klick("uebergeben");
    const html = m.html();
    expect(html).toContain("Was sich ändert");
    expect(html).toContain("Anna Arndt: „Tank“ als Haupt endet am 30.11.2026");
    expect(html).toContain("Cem Cakir: „Tank“ als Haupt, ab 01.12.2026");
    expect(html).toContain("Anna Arndt: „Tank“ als Vertretung, ab 01.12.2026");
    expect(D.schreiben).not.toHaveBeenCalled();
    expect(m.knopf("uebergeben").props.disabled).toBe(true);   // un seul changement à la fois

    await m.klick("speichern");
    expect(D.schreiben).toHaveBeenCalledTimes(1);
    const ops = D.schreiben.mock.calls[0][0];
    expect(ops.map((o) => [o.art, o.profil_id, o.rolle, o.gueltig_ab, o.gueltig_bis])).toEqual([
      ["zuordnung", A, "haupt", "2026-01-01", "2026-11-30"],
      ["zuordnung", C, "haupt", "2026-12-01", null],
      ["zuordnung", A, "vertretung", "2026-12-01", null],
    ]);
    expect(ops[0].id).toBe(Z1);
    expect(m.html()).toContain("Gespeichert — 3 Änderungen");
    expect(m.html()).not.toContain("Was sich ändert");
    expect(D.hook.refetch).toHaveBeenCalledTimes(1);
  });

  it("sans la coche : deux ops seulement", async () => {
    const m = montieren({ konten: KONTEN });
    m.reiter("uebergabe");
    m.tippe("ue.an", C);
    m.tippe("ue.ab", "2026-12-01");
    m.tippe("ue.vertretung", false);
    await m.klick("uebergeben");
    await m.klick("speichern");
    expect(D.schreiben.mock.calls[0][0].map((o) => [o.profil_id, o.rolle])).toEqual([[A, "haupt"], [C, "haupt"]]);
  });

  it("Aufgabe umbenennen ab Datum : l'ancienne close la veille, une neuve ouverte, rien d'effacé", async () => {
    const m = montieren({ konten: KONTEN });
    m.reiter("aufgaben");
    expect(m.html()).toContain('value="Abrechnung"');
    m.tippe(`ttitel.${T2}`, "Rechnungen");
    m.tippe(`tab.${T2}`, "2026-12-01");
    await m.klick(`tumbenennen.${T2}`);
    expect(m.html()).toContain("Aufgabe „Abrechnung“ (Tank) gilt bis 30.11.2026");
    expect(m.html()).toContain("Neue Aufgabe „Rechnungen“ in „Tank“, ab 01.12.2026");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(ops).toHaveLength(2);
    expect(ops[0]).toMatchObject({ art: "thema", id: T2, titel: "Abrechnung", gueltig_bis: "2026-11-30", archiviert: false });
    expect(ops[1]).toMatchObject({ art: "thema", funktion_id: "tank", titel: "Rechnungen", position: 1, gueltig_ab: "2026-12-01", gueltig_bis: null });
  });

  it("ordre des tâches : ↓ sur la première → deux ops de position", async () => {
    const m = montieren();
    m.reiter("aufgaben");
    await m.klick(`trunter.${T1}`);
    await m.klick("speichern");
    expect(D.schreiben.mock.calls[0][0].map((o) => [o.id, o.position])).toEqual([[T2, 0], [T1, 1]]);
  });

  it("Verwerfen : l'aperçu disparaît, rien n'est envoyé", async () => {
    const m = montieren();
    m.tippe("neueFunktion", "Lager");
    await m.klick("fanlegen");
    expect(m.html()).toContain("Neue Funktion „Lager“ (Kennung lager)");
    await m.klick("verwerfen");
    expect(m.html()).not.toContain("Was sich ändert");
    expect(D.schreiben).not.toHaveBeenCalled();
  });

  it("Personen et Einstellungen : une op chacune, champs entiers", async () => {
    const m = montieren({ konten: KONTEN });
    m.reiter("personen");
    m.tippe(`p.von.${B}`, "07:30");
    m.tippe(`p.bis.${B}`, "15:30");
    m.tippe(`p.farbe.${B}`, "smaragd");
    await m.klick(`person.${B}`);
    await m.klick("speichern");
    expect(D.schreiben.mock.calls[0][0]).toEqual([{ art: "person", profil_id: B, std_von: "07:30", std_bis: "15:30", farbe: "smaragd" }]);

    m.reiter("einstellungen");
    m.tippe("e.von", "08:00");
    await m.klick("einstellung");
    expect(m.html()).toContain("Standardzeit des Büros: 09:00–17:30 → 08:00–17:30");
    await m.klick("speichern");
    expect(D.schreiben.mock.calls[1][0]).toEqual([{ art: "einstellung", schluessel: "standardzeit", wert: { von: "08:00", bis: "17:30" } }]);
  });

  it("le stammSchreiben du hook, s'il en donne un, prend le pas sur le repository", async () => {
    const eigen = vi.fn(async () => ({ angewendet: 1 }));
    D.hook = { ...D.hook, stammSchreiben: eigen };
    const m = montieren();
    m.tippe("fname.tank", "Tank & Lager");
    await m.klick("fumbenennen.tank");
    await m.klick("speichern");
    expect(eigen).toHaveBeenCalledWith([{ art: "funktion", id: "tank", name: "Tank & Lager", position: 0, archiviert: false }]);
    expect(D.schreiben).not.toHaveBeenCalled();
    expect(m.html()).toContain("Gespeichert — 1 Änderung");
  });
});

describe("StammEditor · erreurs", () => {
  it("faute locale : message allemand du serveur, pas d'aperçu, rien n'est envoyé", async () => {
    const m = montieren();
    m.tippe("neueFunktion", "   ");
    await m.klick("fanlegen");
    expect(m.html()).toContain("Funktion: Kennung (a-z, 0-9, _) und Name nötig");
    expect(m.html()).not.toContain("Was sich ändert");
    m.reiter("uebergabe");
    await m.klick("uebergeben");    // aucun « an »
    expect(m.html()).toContain("Übergabe: von und an nötig");
    expect(D.schreiben).not.toHaveBeenCalled();
  });

  it("22023 du serveur ({ fehler, code }) : affiché tel quel, l'aperçu reste", async () => {
    D.schreiben = vi.fn(async () => ({ fehler: "Zuordnung: nur ein Büro-Konto", code: "22023" }));
    const m = montieren({ konten: KONTEN });
    m.reiter("zuordnungen");
    m.tippe("nz.profil", B);
    m.tippe("nz.funktion", "verwaltung");
    m.tippe("nz.ab", "2026-12-01");
    await m.klick("zanlegen");
    expect(m.html()).toContain("Ben Bauer: „Verwaltung“ als Haupt, ab 01.12.2026");
    await m.klick("speichern");
    const html = m.html();
    expect(html).toContain("Zuordnung: nur ein Büro-Konto");
    expect(html).toContain('data-code="22023"');
    expect(html).toContain("Was sich ändert");
    expect(D.hook.refetch).not.toHaveBeenCalled();
  });

  it("erreur levée (40001) : message tel quel, bouton « Neu laden » qui relit", async () => {
    D.schreiben = vi.fn(async () => { throw Object.assign(new Error("Ein anderes Gerät war schneller — bitte neu laden"), { code: "40001" }); });
    const m = montieren();
    m.reiter("einstellungen");
    m.tippe("e.bis", "16:30");
    await m.klick("einstellung");
    await m.klick("speichern");
    expect(m.html()).toContain("Ein anderes Gerät war schneller — bitte neu laden");
    await m.klick("neuladen");
    expect(D.hook.refetch).toHaveBeenCalledTimes(1);
    expect(m.html()).not.toContain("Was sich ändert");
  });
});

describe("StammEditor · banc 390 : les flèches au bord disent pourquoi (audit-knopf-ohne-grund : « déjà en première place » se DIT), sous la clé design", () => {
  beforeEach(() => { schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:design": "an" })); });
  afterEach(() => { schalterLeserSetzen(null); });
  it("clé design AUS : les flèches d'hier, sans title (les octets d'hier)", () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an" }));
    const m = montieren({ konten: KONTEN });
    expect(m.knopf("fhoch.tank").props.disabled).toBe(true);
    expect(m.knopf("fhoch.tank").props.title).toBeUndefined();
    expect(m.html()).not.toContain("Steht schon ganz");
  });
  it("Funktionen : ↑ de la première et ↓ de la dernière refusent avec un title ; les autres flèches n'en portent pas", () => {
    const m = montieren({ konten: KONTEN });
    expect(m.knopf("fhoch.tank").props.disabled).toBe(true);
    expect(m.knopf("fhoch.tank").props.title).toBe("Steht schon ganz oben");
    expect(m.knopf("frunter.verwaltung").props.disabled).toBe(true);
    expect(m.knopf("frunter.verwaltung").props.title).toBe("Steht schon ganz unten");
    expect(m.knopf("frunter.tank").props.disabled).toBe(false);
    expect(m.knopf("frunter.tank").props.title).toBeUndefined();
    expect(m.knopf("fhoch.verwaltung").props.title).toBeUndefined();
    expect(m.html()).toContain('title="Steht schon ganz oben"');
  });
  it("Aufgaben : même règle pour les flèches des tâches", () => {
    const m = montieren({ konten: KONTEN });
    m.reiter("aufgaben");
    expect(m.knopf(`thoch.${T1}`).props.title).toBe("Steht schon ganz oben");
    expect(m.knopf(`trunter.${T2}`).props.title).toBe("Steht schon ganz unten");
    expect(m.knopf(`trunter.${T1}`).props.title).toBeUndefined();
  });
});

describe("design 7 · n° 6 : Rang (1 = zuerst) et « Funktion wird geteilt » au formulaire Zuordnung", () => {
  const V = "00000000-0000-4000-8000-0000000000d4";
  const Z2 = "20000000-0000-4000-8000-000000000002";
  const MIT_V = { ...STAMM,
    funktionen: STAMM.funktionen.map((f) => ({ ...f, geteilt: false })),
    zuordnungen: [...STAMM.zuordnungen.map((z) => ({ ...z, rang: null })),
      { id: Z2, profil_id: V, email: "dora.demo@demo.invalid", funktion_id: "tank", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false, rang: 2 }] };
  const KARTE_AN = { "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:vertretung": "an" };
  afterEach(() => { schalterLeserSetzen(null); });

  it("clé AN (design + vertretung) : une Vertretung neue avec Rang 1 et la case cochée → UN lot (funktion geteilt + zuordnung rang)", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    D.hook = { data: MIT_V, isLoading: false, error: null, refetch: vi.fn() };
    const m = montieren({ konten: KONTEN });
    m.reiter("zuordnungen");
    let html = m.html();
    expect(html).toContain("Funktion wird geteilt");
    expect(html).not.toContain('name="nz.rang"');   // Haupt : pas de rang
    m.tippe("nz.profil", B);
    m.tippe("nz.funktion", "tank");
    m.tippe("nz.rolle", "vertretung");
    html = m.html();
    expect(html).toContain("Rang (1 = zuerst)");
    m.tippe("nz.rang", "1");
    m.tippe("nz.geteilt", true);
    await m.klick("zanlegen");
    html = m.html();
    expect(html).toContain("Funktion „Tank“ wird geteilt");
    expect(html).toContain("Ben Bauer: „Tank“ als Vertretung");
    expect(html).toContain("Rang 1");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(ops).toHaveLength(2);
    expect(ops[0]).toMatchObject({ art: "funktion", id: "tank", name: "Tank", geteilt: true });
    expect(ops[1]).toMatchObject({ art: "zuordnung", profil_id: B, funktion_id: "tank", rolle: "vertretung", rang: 1 });
  });

  it("clé AN : le Rang d'une Vertretung existante se change (op zuordnung de la ligne + rang) ; 21 est refusé sur place", async () => {
    schalterLeserSetzen(() => KARTE_AN);
    D.hook = { data: MIT_V, isLoading: false, error: null, refetch: vi.fn() };
    const m = montieren({ konten: KONTEN });
    m.reiter("zuordnungen");
    expect(m.html()).toContain(`name="zrang.${Z2}"`);
    expect(m.html()).not.toContain(`name="zrang.${Z1}"`);   // Haupt : aucun rang
    m.tippe(`zrang.${Z2}`, "21");
    await m.klick(`zrang.${Z2}`);
    expect(m.html()).toContain("Rang: ganze Zahl von 1 bis 20");
    m.tippe(`zrang.${Z2}`, "3");
    await m.klick(`zrang.${Z2}`);
    expect(m.html()).toContain("Rang 2 → 3");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(ops).toEqual([expect.objectContaining({ art: "zuordnung", id: Z2, profil_id: V, rolle: "vertretung", gueltig_ab: "2026-01-01", rang: 3 })]);
  });

  it.each([["design AUS", { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" }],
    ["vertretung AUS", { "tagesbericht:modul": "an", "tagesbericht:design": "an" }]])("%s : le formulaire d'hier, une seule op sans rang", async (_n, k) => {
    schalterLeserSetzen(() => k);
    D.hook = { data: MIT_V, isLoading: false, error: null, refetch: vi.fn() };
    const m = montieren({ konten: KONTEN });
    m.reiter("zuordnungen");
    const html = m.html();
    expect(html).not.toContain("Funktion wird geteilt");
    expect(html).not.toContain("Rang (1 = zuerst)");
    m.tippe("nz.profil", B); m.tippe("nz.funktion", "tank"); m.tippe("nz.rolle", "vertretung");
    expect(m.html()).not.toContain('name="nz.rang"');
    await m.klick("zanlegen");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(ops).toHaveLength(1);
    expect(ops[0]).not.toHaveProperty("rang");
  });
});

describe("StammEditor · la Geschäftsführung n'est jamais proposée (20261127110000, propriétaire 27.11)", () => {
  it("un compte « schreibt: false » n'est pas dans la liste des personnes (la même liste que les choix Person/von/an) ; les autres, si", () => {
    const m = montieren({ konten: KONTEN.map((k) => (k.profil_id === C ? { ...k, schreibt: false } : k)) });
    m.reiter("personen");
    const h = m.html();
    expect(h).not.toContain('data-person="' + C + '"');
    expect(h).not.toContain("Cem Cakir");
    expect(h).toContain('data-person="' + B + '"');
    // témoin : sans la marque, le même compte est proposé
    const t = montieren({ konten: KONTEN });
    t.reiter("personen");
    expect(t.html()).toContain('data-person="' + C + '"');
  });
});
