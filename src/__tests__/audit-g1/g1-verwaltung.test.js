// ============================================================
//  AUDIT 04.11.2026 · lot g1 — VERWALTUNG RH.
//   AUD-D03-G1-004  après suppression d'une Schulung, « Schulung angelegt »
//                   restait dans la cloche du salarié à côté de « abgesagt » ;
//   AUD-D03-G1-003  l'enregistrement attendait trace, fiche, avis et lecture
//                   du plan L'UN APRÈS L'AUTRE (5,3 s mesurés) ;
//   AUD-D03-G1-001  Urlaubskonto : la colonne Übertrag montrait le report
//                   brut alors que Rest comptait le report après Verfall ;
//   AUD-D03-G1-002  37 lignes « — » sans raison visible.
//  DONNÉES INVENTÉES (« Ana Muster »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js"; import { uebertragWirksam } from "../../modules/verwaltung/logic.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const MA = "ma-g1-1";
const avis = async (typ) => (await notificationsRepository.list({ art: "ma", id: MA })).filter((n) => n && n.typ === typ);
const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ id: MA, name: "Ana Muster", sprache: "de" }] };
});

describe("AUD-D03-G1-004 · l'annonce part avec la formation", () => {
  it("nominative : « Schulung angelegt » est retirée, « Schulung abgesagt » reste", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Muster-Unterweisung", von: "2026-11-20", bis: "2026-11-20", kosten: 0 });
    expect(await avis("schulung_angekuendigt")).toHaveLength(1);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "AUDIT-G1 Raum weg", akteur: "Verwaltung Muster" });
    expect(await avis("schulung_angekuendigt")).toHaveLength(0);
    expect(await avis("schulung_abgesagt")).toHaveLength(1);
  });
  it("de groupe : l'annonce `ma:*` part aussi", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "", thema: "Muster-Gruppe", von: "2026-11-21", bis: "2026-11-21", kosten: 0 });
    expect((await avis("schulung_angekuendigt")).length).toBeGreaterThan(0);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "AUDIT-G1 abgesagt", akteur: "Verwaltung Muster" });
    expect(await avis("schulung_angekuendigt")).toHaveLength(0);
  });
});

describe("AUD-D03-G1-003 · l'enregistrement ne fait plus la queue", () => {
  const SRC = lies("../../modules/verwaltung/repository.js");
  const i = SRC.indexOf("  async schulungSpeichern(s) {");
  const rumpf = SRC.slice(i, SRC.indexOf("  async schulungLoeschen(", i));
  it("la trace part avec la lecture des fiches, l'avis avec la lecture du plan", () => {
    expect(rumpf).not.toContain("await spure({ aktion: !alt ?");
    expect(rumpf).toContain("const [sdPose] = await Promise.all([sdLesen(), spurLauf]);");
    expect(rumpf).toMatch(/const \[avis, konflikte\] = await Promise\.all\(\[/);
    expect(rumpf).not.toContain("konflikte: await schulungKonflikteLesen(");
  });
  it("le résultat garde son contrat (avis, konflikte)", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Muster-Unterweisung", von: "2026-11-20", bis: "2026-11-20", kosten: 0 });
    expect(s).toHaveProperty("avis");
    expect(s).toHaveProperty("konflikte");
  });
});

describe("AUD-D03-G1-001/002 · Urlaubskonto", () => {
  const V = lies("../../modules/verwaltung/components/VerwaltungBereich.jsx");
  it("Übertrag : le report EFFECTIF (0 après Verfall) et ce qui est tombé, quand", () => {
    // audit2 restes R5 (10.11.2026) : le report EFFECTIF n'est plus un 0 en dur mais `uebertragWirksam` — la MÊME valeur que Rest compte : 0 après Verfall tant que rien n'a été pris, daté, avant le 01.04 (le cas de AUD-D03-G1-001), la part prise sinon.
    expect(V).toContain("{tageDe((+k.uebertrag > 0 && !uebGueltig) ? uebWirk : (+k.uebertrag || 0))}");
    expect(V).toContain("const uebWirk = uebertragWirksam(k, now, belegt); const uebTot = +k.uebertrag > 0 ? +k.uebertrag - uebWirk : 0;");
    expect(uebertragWirksam({ jahr: 2026, anspruch: 24, genommen: 5, uebertrag: 1 }, new Date("2026-04-02T09:00:00")), "report brut 1, rien de daté : 0 après Verfall").toBe(0);
    expect(V).toContain("{uebTot} {tt(uebTot === 1 ? \"Tag\" : \"Tage\")}");
    expect(V).toContain('data-testid="urlaub-uebertrag-verfallen"');
  });
  it("Anspruch absent : la raison s'écrit sous le tiret", () => {
    expect(V).toContain('data-testid="urlaub-anspruch-fehlt"');
  });
});
