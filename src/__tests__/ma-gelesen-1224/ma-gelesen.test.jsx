// MA-RECETTE · 24.12.2026 — Pendant la lecture, l'app du Mitarbeiter n'affirme rien qu'elle n'a pas lu (trouvé en filmant la page, serveur lent).
// S7 : « deine Schicht bleibt geplant » alors qu'une Sperre la fait tomber ; S6 : « Nichts eingetragen » avant le matériel ;
// S5 : « Was das Büro für dich macht » 1, puis 2, puis 5. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { maKette, NICHT_BEKANNT } from "../../modules/maHeute/maKette.js";
import { useMaKetteDaten } from "../../modules/maHeute/components/DeinStand.jsx";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { sakraMappe } from "../../lib/sakra-mappe.js";
import { vorschauFuerPerson } from "../../lib/smart/vorschauMitarbeiter.js";
import { UNGELESENE_LISTE } from "../../modules/verwaltung/leseFehlerUrteil.js";
import MaSeite from "../../modules/zwillingNeu/mein/MaSeite.jsx";

const NAME = "Anna Muster", ZEIT = new Date(2026, 11, 22, 8, 0), tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const DATA = { weeks: [{ tag: "KW52", monday: new Date(2026, 11, 21), blocks: [{ titles: tage((d) => (d === 1 ? "Musterstadt Gbf" : "")), days: tage((d) => (d === 1 ? { uhrzeit: "07:00-15:00" } : {})), mat: [],
  pers: [{ perDay: tage((d) => (d === 1 ? { gemeldet: NAME, funktion: "100 SI" } : {})) }] }] }], stammdaten: { mitarbeiter: [] } };
const lies = ({ mappe, lage = null, zu = null, aush = null }) => {
  let d = null; const Lies = () => { d = useMaKetteDaten({ q: { data: DATA, me: { id: "", name: NAME }, mappe }, name: NAME, zeit: ZEIT, lage, zurUnterschrift: zu, aushaenge: aush, fgListe: [] }); return null; };
  renderToStaticMarkup(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Lies /></QueryClientProvider>); return d;
};
const glied = (d, id) => maKette(d).glieder.find((g) => g.id === id);

describe("S7 · la conséquence d'un Nachweis attend les documents du bureau", () => {
  const vorschau = (quelle, fehlendeQuellen) => ({ dossiers: [{ person: { name: NAME }, stueck: { name: "SiPo-Schein (Übung)", gueltigBis: "2026-12-28", stand: "gueltig", quelle }, schichten: [{ tag: "2026-12-30" }] }], stand: { fehlendeQuellen } });
  const wert = (v) => glied(lies({ mappe: null, lage: lageMitarbeiter({ data: DATA, person: { name: NAME }, jetzt: ZEIT, vorschau: v }) }), "dokumente");
  it("documents pas encore lus : la date, et rien sur la Schicht", () => {
    const g = wert(vorschau("qualifikation", ["maDokumente"]));
    expect(g.wert).toContain("läuft am 28.12.2026 ab"); expect(g.wert).not.toMatch(/bleibt geplant|fällt/); expect(g.stand).toBe("warn");
  });
  it("tout lu, la pièce tient une Sperre : la Schicht qui tombe", () => {
    const g = wert(vorschau("maDokument", [])); expect(g.wert).toContain("sonst fällt deine Schicht am Mi 30.12. weg"); expect(g.stand).toBe("gefahr");
  });
  it("tout lu, sans Sperre : la Schicht reste", () => { expect(wert(vorschau("qualifikation", [])).wert).toContain("deine Schicht bleibt geplant"); });
  it("le chemin de l'app : useVerwaltung() pas encore lu rend sa liste marquée, la Vorschau dit la source manquante", () => {
    const v = (maDokumente) => vorschauFuerPerson({ maDokumente, dokumentTypen: [], weeks: DATA.weeks, sd: DATA.stammdaten, person: { name: NAME }, jetzt: ZEIT, qualis: [] }).stand.fehlendeQuellen;
    expect(v(UNGELESENE_LISTE)).toContain("maDokumente"); expect(v([])).not.toContain("maDokumente");
  });
  it("une Sperre déjà connue se dit, même si une autre source manque", () => { expect(wert(vorschau("maDokument", ["qualis"])).wert).toContain("sonst fällt"); });
});

describe("« Alles erledigt » seulement après une vraie lecture (COORD4, 24.12.)", () => {
  const SATZ = "Deine Dokumente sind gerade nicht zu sehen.", GELESEN = { zu: { gemessen: true, liste: [] }, aush: [] };
  const dok = (fehlendeQuellen, x = GELESEN) => glied(lies({ mappe: null, lage: fehlendeQuellen ? lageMitarbeiter({ data: DATA, person: { name: NAME }, jetzt: ZEIT, vorschau: { dossiers: [], stand: { fehlendeQuellen } } }) : null, ...x }), "dokumente");
  it("rien trouvé, les documents refusés ou pas arrivés : la phrase, pas « bereit »", () => {
    for (const d of [dok(["maDokumente"]), dok(null), dok([], { ...GELESEN, aush: undefined }), dok([], { ...GELESEN, zu: null })]) expect(d).toMatchObject({ wert: SATZ, stand: "ungemessen" });
  });
  it("tout lu et vide : « Alles erledigt »", () => { expect(dok([])).toMatchObject({ wert: "Alles erledigt", stand: "ok" }); });
  it("ce qui est déjà trouvé se dit, même si une lecture manque", () => { expect(dok(["maDokumente"], { ...GELESEN, aush: [{}] }).wert).toBe("1 Aushang zu lesen"); });
});

describe("S6 · « Nichts eingetragen » seulement quand le matériel est lu", () => {
  const mappe = (materialJeKasten) => sakraMappe(DATA, NAME, { jetzt: ZEIT, materialJeKasten, person: { name: NAME } });
  it("Mappe pas encore là, ou sa demande pas lue : « noch nicht bekannt »", () => {
    for (const m of [null, undefined, mappe(null)]) expect(glied(lies({ mappe: m }), "material")).toMatchObject({ wert: NICHT_BEKANNT, stand: "ungemessen" });
  });
  it("lu et vide : « Nichts eingetragen » ; lu et plein : la liste", () => {
    expect(glied(lies({ mappe: mappe({ "KW52|0": [] }) }), "material")).toMatchObject({ wert: "Nichts eingetragen", stand: "ok" });
    expect(glied(lies({ mappe: mappe({ "KW52|0": [{ name: "Leuchte (Übung)", menge: 6 }] }) }), "material").wert).toBe("Für die Schicht: 6× Leuchte (Übung)");
  });
});

describe("S5 · « Was das Büro für dich macht » : un nombre, une fois", () => {
  const faden = (id) => ({ id, titel: `Antrag ${id}`, zustand: "wird geprüft", am: "buero", wer: "Büro" });
  const zahl = (p) => /Was das Büro für dich macht<small>([^<]*)<\/small>/.exec(renderToStaticMarkup(<MaSeite stand={{ zeilen: [], bereit: true, nichtGelesen: [] }} schichten={[]} onTun={() => {}} onHeute={() => {}} {...p} />))[1];
  it("pendant la lecture, pas de nombre ; à la fin, le nombre entier", () => {
    expect(zahl({ bereiche: [{ faeden: [faden("a")] }], laedt: true })).toBe("wird gelesen");
    expect(zahl({ bereiche: [{ faeden: [faden("a"), faden("b")] }], laedt: false })).toBe("2"); expect(zahl({ bereiche: [], laedt: false })).toBe("nichts");
  });
});
