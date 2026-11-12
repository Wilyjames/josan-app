// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-r — DÉCISION D5 B de le propriétaire (02:50Z) : « la
//  demande d'Urlaub va à la Verwaltung ». Lot donné par A (250600).
//  CONSTAT (grep) : tout EXISTE déjà, rien n'est à réaligner —
//   · serveur : team_einreichen_ziel urlaub → verwaltung (20261108202000) ;
//     team_eingang_melden range l'Eingang sous cette Abteilung (202100) ;
//     la Verwaltung porte sonder.antrag_urlaub (20261031150000, qcm r1) ;
//   · client : EINREICHEN_ZIEL (chat/einreichenZiel.js), ANTRAG_SICHT_FEST
//     et ENTSCHEID_RECHT (antraege/logic.js) disent la même chose.
//  DÉCIDÉ : aucune migration (« réutiliser l'existant ») ; ce banc VERROUILLE
//  D5 B de bout en bout, serveur et client ensemble. Mutants à la fin.
//  Tout est INVENTÉ (monde team-chat-t2).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-chat-t2/_welt.js";
import { einreichenAbteilung } from "../../modules/chat/einreichenZiel.js";
import { antragGlockenEmpfaenger, kannBearbeiten, ANTRAG_SICHT_FEST } from "../../modules/antraege/logic.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600_000);
afterAll(async () => { await db?.close(); });

const melden = (id) => als(db, "ma", async () => (await eins(db, "select public.team_eingang_melden($1, 'urlaub', null) r", [id])).r);
const lesen = (wer) => als(db, wer, async () => (await eins(db, "select public.team_eingaenge_lesen() r")).r);
const verwaltungEntscheidet = async () => (await eins(db, "select public.hat_recht_fuer($1, 'sonder.antrag_urlaub') r", [KONTEN.verwaltung.sub])).r;

describe("D5 B · l'Urlaub va à la Verwaltung", () => {
  it("serveur : la table de routage dit Verwaltung", async () => {
    expect((await eins(db, "select public.team_einreichen_abteilung('urlaub') r")).r).toBe("verwaltung");
  });

  it("serveur : l'Urlaub d'Anna est rangé sous Verwaltung, et la Verwaltung le lit", async () => {
    expect(await melden("e-d5-1")).toMatchObject({ id: "e-d5-1", neu: true, abteilung: "verwaltung" });
    const e = (await lesen("verwaltung")).find((x) => x.id === "e-d5-1");
    expect(e).toMatchObject({ art: "urlaub", abteilung: "verwaltung" });
  });

  it("serveur : la Verwaltung porte le droit de décider l'Urlaub", async () => {
    expect(await verwaltungEntscheidet()).toBe(true);
  });

  it("client : le même routage, la même cloche, la même décision", () => {
    expect(einreichenAbteilung("urlaub")).toBe("verwaltung");
    expect(ANTRAG_SICHT_FEST).toContain("verwaltung");
    expect(antragGlockenEmpfaenger("urlaub")).toContain("verwaltung");
    expect(kannBearbeiten("verwaltung", "urlaub")).toBe(true);
  });
});

describe("mutants (chacun tué)", () => {
  const unter = async (sql, fn) => { await db.exec("begin"); try { await db.exec(sql); return await fn(); } finally { await db.exec("rollback"); } };
  it("D1 Urlaub routé vers Lohn : l'Eingang n'est plus sous Verwaltung", async () => {
    const r = await unter("update public.team_einreichen_ziel set abteilung = 'lohn' where art = 'urlaub'",
      () => als(db, "ma", async () => (await eins(db, "select public.team_eingang_melden('e-d5-m1', 'urlaub', null) r")).r));
    expect(r.abteilung).not.toBe("verwaltung");
  });
  it("D2 la Verwaltung perd sonder.antrag_urlaub : elle ne décide plus", async () => {
    const r = await unter(`update public.role_permissions set permission = 'mutant.weg' where rolle::text = 'verwaltung' and permission = 'sonder.antrag_urlaub';
      update public.rechte_katalog set standard = array_remove(standard, 'verwaltung') where recht = 'sonder.antrag_urlaub'`, verwaltungEntscheidet);
    expect(r).toBe(false);
  });
});
