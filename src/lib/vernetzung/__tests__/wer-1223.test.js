// ============================================================
//  QUI A DÉCIDÉ (23.12.2026) — un Ja et un Rückgängig portent le nom de la personne ; un délai passé (niveau 4) porte « Zwilling ».
//   ① LN libéré par un Ja : von = la personne, motif « über Mein digitaler Zwilling » ; ② Rückgängig ; ③ sans personne ; ④ sans session ;
//   ⑤ Vier-Augen : on ne valide pas ses propres heures en passant par le Zwilling ; ⑥ plus aucun geste n'écrit « Zwilling » en dur.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
const { R, auf } = vi.hoisted(() => { const R = { rufe: [] }; return { R, auf: (n) => async (...a) => { R.rufe.push([n, ...a]); return {}; } }; });
vi.mock("../../../modules/projekte/qmFreigabe.js", async (orig) => ({ ...(await orig()), qmFreigabeRepository: { freigabeErteilen: auf("erteilen"), freigabeZurueckziehen: auf("zurueckziehen") } }));
vi.mock("../../dokument/ablage.js", async (orig) => ({ ...(await orig()), dokumentAblage: { liste: async () => [{ id: "d1", vorlage: "LNW-FWD", version: 1, zustand: "Entwurf", zuErgaenzen: [] }], freigeben: auf("freigeben"), zustand: auf("zustand"), archivieren: auf("archivieren") } }));
vi.mock("../leser.js", async (orig) => ({ ...(await orig()), ausfuehrerAn: () => true }));
import { _bancGestenLeeren, gesteRegistrieren, gesteVon } from "../gesten.js";
import { registrieren } from "../wirkung/terrain.js";
import { auftragAusfuehren, faelligeAusfuehren, jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { UEBER, wer } from "../wer.js";
import { vierAugenFehler } from "../../../modules/lohn/buero.js";
const LN = "te.phasec.lnBuero.lnwFreigeben", QM = "te.phasec.kontrolle.qmFreigabeErteilen", ANNA = "Anna Beispiel";
const porten = { ja: async () => ({ id: "a", geste: LN, entwurf: { id: "d1" }, stufe: 3, status: "faellig" }), jaVersion: async () => ({ fehler: true, code: "PGRST202" }), erledigt: async () => ({ status: "ausgefuehrt" }), rueckgaengig: async () => ({ status: "rueckgaengig" }),
  rueckReservieren: async () => ({ status: "rueckgaengig_laeuft" }), rueckAbschliessen: async () => ({ status: "rueckgaengig" }) };
let sitzung;
beforeEach(() => { R.rufe = []; sitzung = { name: ANNA, drole: "lnb" }; akteurLeserSetzen(() => sitzung); _bancGestenLeeren(); registrieren(); const g = gesteVon(LN); gesteRegistrieren({ ...g, vorJa: async () => ({ ja: true }) }); });
afterEach(() => akteurLeserSetzen(null));

describe("la trace nomme la personne", () => {
  it("① un LN libéré par un Ja", async () => {
    expect(await jaSagen({ id: "a", geste: LN, entwurf: { id: "d1" }, status: "wartet_ja" }, {}, porten)).toMatchObject({ lief: true });
    expect(R.rufe).toEqual([["freigeben", "d1", { von: ANNA, grund: UEBER }]]);
  });
  it("② Rückgängig", async () => {
    const a = { id: "q", geste: QM, status: "ausgefuehrt", entwurf: { vorlage: "v", version: "3", drole: "qm" } };
    expect(await rueckgaengigMachen(a, {}, porten)).toMatchObject({ lief: true }); expect(R.rufe.at(-1)[1]).toMatchObject({ von: ANNA });
  });
  it("③ niveau 4, personne n'a rien dit : « Zwilling », même avec une session ouverte", async () => {
    const a = { id: "q", geste: QM, status: "faellig", stufe: 4, entwurf: { vorlage: "v", version: "3", drole: "qm" } };
    await auftragAusfuehren(a, {}, porten); await faelligeAusfuehren({}, { ...porten, lesen: async () => [a] }); expect(R.rufe.map((r) => r[1].von)).toEqual(["Zwilling", "Zwilling"]);
  });
  it("④ pas de nom ou pas de profil : rien n'est inventé", () => { sitzung = null; expect(wer({ mensch: true })).toBe("Zwilling"); sitzung = { name: "", drole: "lnb" }; expect(wer({ mensch: true })).toBe("Zwilling"); });
  it("⑤ Vier-Augen : ses propres heures de bureau ne passent plus par le Zwilling", () => {
    const e = { akteur: ANNA }; expect(vierAugenFehler(e, wer({ mensch: true }))).toBeTruthy(); expect(vierAugenFehler(e, "Zwilling")).toMatch(/keine zweite Person/); expect(vierAugenFehler({ akteur: "Bernd Probe" }, wer({ mensch: true }))).toBeNull();
  });
  it("⑥ aucun geste n'écrit « Zwilling » en dur ; chaque wer(ctx) est dans une fonction qui reçoit ctx", () => {
    const d = new URL("../wirkung/", import.meta.url);
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".js"))) { const s = fs.readFileSync(new URL(f, d), "utf8"); expect(s, f).not.toMatch(/(von|wer|akteur|bearbeiter|name)\s*:\s*"Zwilling"|=\s*"Zwilling"/); if (/wer\(ctx\)/.test(s)) expect(s, f).toMatch(/import \{[^}]*\bwer\b[^}]*\} from "\.\.\/wer\.js"/); }
  });
});
