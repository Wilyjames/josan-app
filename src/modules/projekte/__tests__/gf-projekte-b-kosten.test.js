// B.kosten (07.11.2026) — compléments aux bancs audit-pj-01 / audit-pj-02 (lot gf-projekte).
// PJ-01 : les TROIS portes du circuit Nachtrag sont sous `nachtrag` ; le projet reste sous `projekte`.
// PJ-02 : les Nachträge d'avant la ref stable (ref = rang de ligne) bloquent encore leur candidat.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { projektIst, nachtragKandidaten, einsatzRefStabil, istAlteEinsatzRef } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));
const als = (drole) => setVerlaufAkteur({ drole, name: drole + " (erfunden)" });

describe("PJ-01 — chaque porte sur son droit", () => {
  it("le Statistiker modifie le PROJET (projekte) mais ni le statut ni le contenu d'un Nachtrag (nachtrag)", async () => {
    als("chefin");
    const p = await R.anlegen({ titel: "Projekt Z (erfunden)", kunde: "K" }, "GF (erfunden)");
    const n = await R.nachtragErfassen({ projektId: p.id, betreff: "Mehrstunden", betrag: 100 }, "GF (erfunden)");
    als("statistiker");
    await R.aendern(p.id, { sollPersonal: "3" }, "Stat (erfunden)");
    await expect(R.nachtragStatus(n.id, "pruefung", "Stat (erfunden)")).rejects.toThrow(/Berechtigung|nicht schreiben/);
    await expect(R.nachtragAendern(n.id, { betrag: 999 }, "Stat (erfunden)")).rejects.toThrow(/Berechtigung|nicht schreiben/);
    als("projektmanager");
    const n2 = await R.nachtragAendern(n.id, { betrag: 120 }, "PM (erfunden)");
    expect(n2.betrag).toBe(120);
  });
});

const TAG = "21.09-27.09.26";
const zeile = (name) => ({ perDay: Array.from({ length: 7 }, (_, d) => d === 3
  ? { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
const woche = (namen) => { const b = emptyBlock(); b.titles[3] = "Mannheim Hbf";
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Ausfallschicht bezahlt" };
  b.pers = namen.map(zeile); return [{ tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [b] }]; };
const projekt = { id: "p1", titel: "X (erfunden)", anrs: ["A-1"], preise: { 100: 40 } };
const ausfall = (namen, vorhandene = []) => nachtragKandidaten({ projekt, ist: projektIst({ weeks: woche(namen), projekt }), vorhandene }).filter((k) => k.typ === "ausfall");

describe("PJ-02 — ref stable, anciennes refs comprises", () => {
  it("la ref ne porte plus le rang : même ref pour Anna en 2e puis en 1re ligne", () => {
    const vorher = ausfall(["Bernd Muster", "Anna Weber"]).find((k) => /Anna/.test(k.betreff));
    const nachher = ausfall(["Anna Weber"]).find((k) => /Anna/.test(k.betreff));
    expect(vorher.ref).toBe(nachher.ref);
    expect(vorher.ref).toBe(`af:${TAG}|0|3|anna weber`);
    expect(istAlteEinsatzRef(vorher.ref)).toBe(false);
    expect(einsatzRefStabil({ id: `${TAG}_0_3_1`, name: " Anna  Weber" })).toBe(`${TAG}|0|3|anna weber`);
  });
  it("un Nachtrag d'AVANT (ref = rang) bloque encore Anna, que la ligne ait bougé ou non ; Bernd reste candidat", () => {
    const alt = [{ projektId: "p1", ref: `af:${TAG}_0_3_1`, status: "eingereicht", typ: "ausfall",
      betreff: "2026-09-24 · Mannheim Hbf · Anna Weber — Ausfallschicht bezahlt" }];
    expect(istAlteEinsatzRef(alt[0].ref)).toBe(true);
    const gleich = ausfall(["Bernd Muster", "Anna Weber"], alt);
    expect(gleich.map((k) => k.betreff.split(" · ")[2].split(" — ")[0])).toEqual(["Bernd Muster"]);
    expect(ausfall(["Anna Weber"], alt)).toEqual([]);
  });
});
