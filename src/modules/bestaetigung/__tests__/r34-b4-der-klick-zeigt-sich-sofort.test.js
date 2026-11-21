// ============================================================
//  R34 · B4 (test d'écran Staging 03.11.2026, MA Andrei Popescu) —
//  après « ✓ Bestätigen », la vue MA restait sur « 0/1 · nicht bestätigt »
//  jusqu'au rechargement ; et « Nächste 30 Tage : 1 Schicht · 0 offen » pour
//  une Schicht non confirmée.
//   ① la projection optimiste rend, AVANT le magasin, le statut que le
//     magasin rendra après ;
//   ② le hook la pose avant l'appel et remet l'ancien cache sur refus ;
//   ③ la Lage compte la Schicht non confirmée parmi les « offen ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../../lib/woche.js";
import { bestaetigungRepository } from "../repository.js";
import { sKey, schnappschuss, wochenStatus, zaehlungVon, alleSchichtenVon, optimistischeAntwort } from "../logic.js";
import { lageMitarbeiter } from "../../../lib/smart/lageMitarbeiter.js";

const NAME = "Andrei Popescu";
function woche() {
  const b = emptyBlock();
  b.titles[1] = "ECRAN-TEST";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:30", kunde: "InfraGo" };
  b.pers.push({ perDay: Array(7).fill(null).map((_, d) => d === 1
    ? { funktion: "150 SA", gemeldet: NAME, abgerechnet: "", auto: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); });

describe("R34 · B4 — le clic « Bestätigen » se voit tout de suite", () => {
  it("① avant le magasin : 1/1 bestätigt — et c'est ce que le magasin dira", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const vorher = await bestaetigungRepository.list(w.tag);
    expect(zaehlungVon(w, NAME, wochenStatus(w, vorher.conf, vorher.conf2))).toEqual({ n: 0, m: 1 });

    const opt = optimistischeAntwort(vorher, w, e, "bestaetigt");
    const optMap = wochenStatus(w, opt.conf, opt.conf2);
    expect(optMap.get(e.id).st).toBe("bestaetigt");
    expect(zaehlungVon(w, NAME, optMap)).toEqual({ n: 1, m: 1 });
    expect(vorher.conf2).toEqual({});              // l'ancien cache n'est pas muté (rollback possible)

    await bestaetigungRepository.antwort({ tag: w.tag, name: NAME, schichtKey: sKey(e), status: "bestaetigt",
      snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) });
    const nachher = await bestaetigungRepository.list(w.tag);
    expect(wochenStatus(w, nachher.conf, nachher.conf2).get(e.id).st).toBe(optMap.get(e.id).st);
  });

  it("① un refus optimiste porte son motif", () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const opt = optimistischeAntwort({ conf: {}, conf2: {} }, w, e, "abgelehnt", "krank");
    expect(wochenStatus(w, opt.conf, opt.conf2).get(e.id)).toMatchObject({ st: "abgelehnt", grund: "krank" });
  });

  it("② le hook pose la projection avant l'appel et la retire sur refus", () => {
    const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    const a = src.slice(src.indexOf("const antworten = async"), src.indexOf("const wocheBestaetigen = async"));
    expect(a.indexOf("setQueryData(qk, optimistischeAntwort(")).toBeGreaterThan(-1);
    expect(a.indexOf("setQueryData(qk, optimistischeAntwort(")).toBeLessThan(a.indexOf("await schichtBestaetigen("));
    expect(a).toMatch(/catch \(err\) \{\s*if \(vorher && !\(kollisionGehaltenAn\(\) && antwortGehalten\(err, week, e, status\)\)\) queryClient\.setQueryData\(qk, vorher\);[^\n]*\n\s*throw err;/);   // n°72 (21.11) : sous la clé bestaetigung:kollision_gehalten_1121 (AUS) la réponse GARDÉE reste affichée ; AUS = retirée sur tout refus (banc m8-nuit-1121/kollision-gehalten)
  });

  it("③ la Lage : 1 Schicht non confirmée = 1 offen", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });
    const w = woche();
    const lage = lageMitarbeiter({ data: { weeks: [w] }, person: { name: NAME }, jetzt: new Date(2026, 10, 2, 8, 0),
      welt: null, vorschau: { dossiers: [] }, auftraege: [] });
    const monat = lage.horizonte.find((h) => h.id === "monat");
    expect(monat.schichten).toBe(1);
    expect(monat.unbestaetigt).toBe(1);
    expect(monat.offen).toBeGreaterThanOrEqual(1);
  });
});
