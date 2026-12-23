// G 16 (K11, 23.12.2026) : un groupe de candidats devient un seul Nachtrag (clé projekte:nachtrag_gruppe_1223), et les LN freigegeben sans Abruf. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const lager = vi.hoisted(() => ({ m: new Map() }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (lager.m.has(k) ? structuredClone(lager.m.get(k)) : d), sSet: async (k, v) => { lager.m.set(k, structuredClone(v)); return true; }, sSeriell: async (_k, f) => f() }));
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { nachtragAusGruppe, nachtragGruppeAn } from "../nachtragGruppe1223.js";
import { kandidatenGruppen } from "../kandidatenGruppen.js";
import { nachtragKandidaten } from "../logic.js";
import { projekteRepository } from "../repository.js";
import KandidatenListe from "../components/KandidatenListe.jsx";
import { projekteLage } from "../lage1223.js";

beforeEach(() => lager.m.clear());
afterEach(() => _readFromFuerBank(null));
const P = { id: "p1", titel: "Speyer", kunde: "Kunde Eins", pnr: "P-1" };
const ist = { stunden: {}, material: {}, ausfaelle: [], ausserhalb: [1, 2, 3, 4, 5].map((d) => ({ id: `W45_0_${d}_0`, name: `Lili ${d}`, datum: `2026-11-0${d}`, baustelle: "Hbf Speyer", stunden: 7.5, betrag: d === 5 ? 0 : 300 })) };
const kand = (vorhandene = []) => nachtragKandidaten({ projekt: P, ist, vorhandene });
const gruppe = (v) => kandidatenGruppen(kand(v))[0];

describe("Groupe → un Nachtrag", () => {
  it("clé absente : éteinte, pas de bouton", () => {
    expect(nachtragGruppeAn()).toBe(false); expect(renderToStaticMarkup(<KandidatenListe kandidaten={kand()} karte={() => null} />)).not.toMatch(/als einen Nachtrag/);
    expect(renderToStaticMarkup(<KandidatenListe kandidaten={kand()} karte={() => null} alsEinen={() => {}} />)).toMatch(/5 Schichten als einen Nachtrag erfassen/);
  });
  it("la somme est celle des candidats ; aucun nom de personne dans le Betreff", () => {
    const n = nachtragAusGruppe(gruppe()); expect(n).toMatchObject({ menge: 37.5, betrag: 1200, einheit: "h", typ: "zeitraum", ohnePreis: 1, betreff: "Hbf Speyer: 5 Schichten vom 01.11.2026 bis 05.11.2026 außerhalb des vereinbarten Zeitraums" });
    expect(n.refs).toHaveLength(5); expect(n.betreff + n.ref).not.toMatch(/Lili/);
  });
  it("erfasst : les Schichten ne se proposent plus ; abgelehnt : elles reviennent toutes", () => {
    const n = nachtragAusGruppe(gruppe()), da = { ...n, id: "n1", projektId: "p1", status: "erfasst" };
    expect(kand([da])).toEqual([]); expect(kand([{ ...da, status: "abgelehnt" }])).toHaveLength(5); expect(kand([{ ...da, refs: n.refs.slice(0, 2) }])).toHaveLength(3);
  });
  it("le dépôt : un seul Nachtrag, ses refs ; une Schicht déjà tenue ne s'écrit pas deux fois", async () => {
    const n = nachtragAusGruppe(gruppe());
    const a = await projekteRepository.nachtragErfassen({ projektId: "p1", ...n }, "Büro"); expect(a.refs).toEqual(n.refs); expect(lager.m.get("state:nachtraege")).toHaveLength(1);
    const k = kand()[0]; await expect(projekteRepository.nachtragErfassen({ projektId: "p1", ref: k.ref, typ: k.typ, betreff: k.betreff, menge: 7.5, betrag: 300 }, "Büro")).rejects.toThrow(/schon in einem Nachtrag/);
    await expect(projekteRepository.nachtragErfassen({ projektId: "p1", ...n, betreff: "anders" }, "Büro")).rejects.toThrow(/5 dieser Schichten|6 dieser/); expect(lager.m.get("state:nachtraege")).toHaveLength(1);
  });
  it("sans refs nulle part : deux Nachträge de même ref restent possibles, comme avant", async () => {
    const f = { projektId: "p1", ref: "lv:L1", typ: "budget", menge: 1, betrag: 10 }; await projekteRepository.nachtragErfassen({ ...f, betreff: "Eins" }, "Büro"); const b = await projekteRepository.nachtragErfassen({ ...f, betreff: "Zwei" }, "Büro");
    expect(lager.m.get("state:nachtraege")).toHaveLength(2); expect("refs" in b).toBe(false);
  });
});

describe("LN freigegeben sans Abruf", () => {
  const dok = (nr, am) => ({ id: "d" + nr, wurzel: "d" + nr, lnProjekt: "p1", lnNummer: "LN-" + nr, version: 1, entscheidungen: am ? [{ art: "freigabe", version: 1, am, von: "Büro" }] : [] });
  const lage = (o) => projekteLage({ projekte: [{ ...P, lose: [{ id: "L1", positionen: [], abrufe: [{ ln: "LN-3" }] }] }], heute: "2026-11-11", dokumente: [dok(1, "2026-11-05T08:00:00Z"), dok(2, "2026-11-03T08:00:00Z"), dok(3, "2026-11-01T08:00:00Z"), dok(4)], ...o }).punkte.find((x) => x.key === "p1|ln");
  it("une ligne : le nombre est la liste, le plus ancien d'abord ; déjà abgerufen ou non libéré n'y est pas", () => {
    const p = lage(); expect(p).toMatchObject({ zahl: "2 Nachweise", zeit: "der älteste seit 03.11.2026", ziel: "lv-abruf-vorschlaege-bereich" }); expect(p.liste.zeilen.map((z) => z[0])).toEqual(["LN-2", "LN-1"]);
  });
  it("la suite dite est celle du calcul du LV : sans Abruf payé, le Rest ne bouge pas ; un LN sans heures le dit", () => {
    const p = lage(); expect(p.folge).toBe("Ohne Abruf gehen ihre Mengen nie vom Rest ab, auch nicht nach bezahlter Rechnung."); expect(p.liste.zeilen[0][3]).toBe("ohne Stunden"); expect(p.fragen.find(([f]) => f === "Was tun, und wer?")[1]).toBe("Im Nachweis stehen keine Stunden: Mengen dort von Hand erfassen. Dran: Projektmanagement.");
    const mit = (d) => ({ ...d, tabellen: { blatt1: [{ name: "Lili", tag: "Mo", datum: "02.11.2026", von: "07:00", bis: "15:00", taetigkeit: "C", svs: 8 }] } }), was = (x) => x.fragen.find(([f]) => f === "Was tun, und wer?")[1];
    expect(was(lage({ dokumente: [mit(dok(1, "2026-11-05T08:00:00Z")), dok(2, "2026-11-03T08:00:00Z")] }))).toBe("Den Vorschlag im Los übernehmen. Bei 1 Nachweis stehen keine Stunden: Mengen dort von Hand erfassen. Dran: Projektmanagement.");
    const eins = lage({ dokumente: [mit(dok(1, "2026-11-05T08:00:00Z"))] }); expect(was(eins)).toBe("Den Vorschlag im Los übernehmen. Dran: Projektmanagement."); expect(eins.folge).toMatch(/seine Mengen/);
  });
  it("documents non lus, ou projet sans LV : pas de ligne", () => { expect(lage({ dokumente: null })).toBe(undefined); expect(lage({ projekte: [P] })).toBe(undefined); });
});
