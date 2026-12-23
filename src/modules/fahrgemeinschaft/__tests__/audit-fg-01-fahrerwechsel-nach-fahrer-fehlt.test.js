// ============================================================
//  27.10.2026 · audit FG n°1 — LE NOUVEAU CONDUCTEUR GARDAIT LA PANNE DE
//  L'ANCIEN.
//
//  Scénario : Anton conduit Bruno le 10.08. La Durchführung constate qu'Anton
//  n'est pas venu (`fahrerAusgefallen`) : la FG porte « Fahrer fehlt » et la
//  cloche `fg-fahrer-fehlt` sonne au profil Fahrgemeinschaft. On pose Carlo
//  au volant (`fahrerWechseln`). Mesuré sur release/2 : la FG gardait
//  `fahrerFehlt:true`, `fahrerAusgefallenId` et la cloche ; puis, le constat
//  d'Anton retiré (`fahrerZurueck`), la FG devenait `{maId: Anton, name:
//  Carlo}` — un homme au nom d'un autre. Et un conducteur retiré de la maison
//  passait ses marques `weg`/`wegGrund` à son remplaçant.
//
//  Attendu : changer de conducteur efface toute trace de défaillance (même
//  geste que `_roh.aendern`, VT10F-G4-003), la cloche part, et le retour du
//  constat ne réécrit rien quand un conducteur est déjà posé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";   vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-10T09:00:00+01:00") });   // Z5 23.12 : le jour du départ ; un trajet d'un jour passé ne se réécrit plus
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10";
const VORSCHLAG = () => ({
  datum: TAG, baustelle: "Frankfurt West", uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }],
});
const fehltGlocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "fahrgemeinschaft" }))
  .filter((n) => n.typ === "fahrgemeinschaft_fahrer_fehlt");

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°1 — le Fahrerwechsel efface la panne de l'ancien", () => {
  it("après « Fahrer fehlt », le nouveau conducteur est propre et la cloche part", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", TAG, { grund: "nicht gekommen" }); await _fgGlockenRuhe();
    expect((await fehltGlocken()).length).toBe(1);
    const neu = await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-c", fahrerName: "Carlo" }, "Anton fehlt", "EL"); await _fgGlockenRuhe();
    expect(neu.fahrer).toEqual({ maId: "ma-c", name: "Carlo" });
    expect(neu.fahrerFehlt).toBe(false);
    expect("fahrerAusgefallenId" in neu).toBe(false);
    expect("fahrerFehltSeit" in neu).toBe(false);
    expect("fahrerFehltGrund" in neu).toBe(false);
    expect(await fehltGlocken(), "le fait est réglé : la cloche part").toEqual([]);
  });

  it("le constat d'Anton retiré ne réécrit pas Carlo en `{maId: Anton, name: Carlo}`", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", TAG, { grund: "nicht gekommen" });
    await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-c", fahrerName: "Carlo" }, "Anton fehlt", "EL");
    const r = await fahrgemeinschaftenRepository.fahrerZurueck("ma-a", TAG, {});
    expect(r.fahrten).toBe(0);
    const [jetzt] = await fahrgemeinschaftenRepository.liste();
    expect(jetzt.fahrer).toEqual({ maId: "ma-c", name: "Carlo" });
  });

  it("le retour du constat ne touche pas une FG dont le volant est déjà repris", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", TAG, { grund: "nicht gekommen" });
    // un état hérité de release/2 : conducteur posé, marque de panne restée
    const s = await sGet(FAHRGN_KEY, {});
    s.fahrgemeinschaften[0].fahrer = { maId: "ma-c", name: "Carlo" };
    await sSet(FAHRGN_KEY, s);
    const r = await fahrgemeinschaftenRepository.fahrerZurueck("ma-a", TAG, {});
    expect(r.fahrten).toBe(0);
    const [jetzt] = await fahrgemeinschaftenRepository.liste();
    expect(jetzt.fahrer).toEqual({ maId: "ma-c", name: "Carlo" });
  });

  it("les marques `weg` d'un conducteur retiré de la maison ne passent pas au remplaçant", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "Verwaltung");
    const neu = await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-c", fahrerName: "Carlo" }, "Anton ausgetreten", "EL");
    expect(neu.fahrer).toEqual({ maId: "ma-c", name: "Carlo" });
    expect(neu.fahrerFehlt).toBe(false);
  });
});
