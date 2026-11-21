// ============================================================
//  NUIT 1121 · M8.lnw — « ERNEUT ERINNERN » NE RELANCE QUE CE QUI EST ENCORE OUVERT.
//  EMPILÉ sur le lot lnw-anfrage (règle `lnAnfrageErfuellt`).
//
//  Circuit : Disposition « 📨 LN anfordern » → le Sakra dépose → la demande reste
//  « offen » au magasin (il ne peut pas l'écrire). Constat (tête dcfd6412f6) : sur
//  cette box servie le LN-Management dit « Erneut erinnern », et le toucher envoie
//  « Leistungsnachweis — Erinnerung » (kritisch, Mahnung 1) à un homme qui a livré.
//   ① clé AN : après le dépôt, re-demander ouvre une demande NEUVE (pas une Mahnung),
//     la demande servie est soldée « eingereicht » ; cloche « angefordert », wichtig ;
//   ② clé AN : sans dépôt, re-demander reste une Erinnerung (rien ne change) ;
//   ③ clé AN : un dépôt REFUSÉ ne solde rien — la relance reste une relance ;
//   ④ le libellé : `lnAnfrageNochOffen` (ce que lit le bouton de LnManagementView) ;
//   ⑤ témoin, clé AUS : aujourd'hui — Mahnung 1, kritisch, une seule demande ;
//   ⑥ hors ligne (state:ln illisible) : comme aujourd'hui, la porte ne tombe pas.
//  Données inventées. MEM.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import * as S from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnAnfrageRepository } from "../../modules/ln/anfrageRepository.js";
import { lnAnfrageNochOffen } from "../../modules/ln/anfrageErinnern.js";

const KLE = "ln:erinnern_nur_offen_1121";
const MA = { id: "ma-sakra", name: "Arvid Brachfeld" };
const TAG = "20.07-26.07", BOX = `${TAG}|0`, KEY = `${BOX}|1`;
const warte = (ms = 8) => new Promise((r) => setTimeout(r, ms));
const fordern = () => lnAnfrageRepository.anfordern({ key: BOX, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
  von: "2026-07-20", bis: "2026-07-24", empfaenger: [{ id: MA.id, name: MA.name }], wer: "LN-Management" });
const ablegen = () => lnRepository.einreichen({ key: KEY, fileId: "f-" + Math.random().toString(36).slice(2), fname: "LN.pdf", wer: MA.name, quelle: "ma" });
const liste = async () => (await lnAnfrageRepository.list()).filter((a) => a.key === BOX);
const glocken = async () => (await notificationsRepository.list({ art: "ma", id: MA.id })).filter((n) => n.typ === "ln_angefordert");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); _readFromFuerBank({ [KLE]: "an" }); });
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("LN · « Erneut erinnern » sur une box déjà servie", () => {
  it("① clé AN : après le dépôt, re-demander ouvre une demande NEUVE et solde la servie", async () => {
    const a1 = await fordern(); await warte(); await ablegen(); await warte();
    const a2 = await fordern();
    expect(a2.id).not.toBe(a1.id);
    expect(a2.mahnungen, "pas une Mahnung : il avait livré").toBe(0);
    const l = await liste();
    expect(l.map((a) => a.status).sort()).toEqual(["erledigt", "offen"]);
    expect(l.find((a) => a.id === a1.id)).toMatchObject({ status: "erledigt", erledigtGrund: "eingereicht" });
    const g = (await glocken()).find((n) => n.id.includes(a2.id));
    expect(g).toBeTruthy();
    expect(g.prioritaet).toBe("wichtig");
    expect(g.titel).not.toMatch(/Erinnerung/);
  });

  it("② clé AN : sans dépôt, re-demander reste une Erinnerung", async () => {
    const a1 = await fordern(); await warte();
    const a2 = await fordern();
    expect(a2.id).toBe(a1.id);
    expect(a2.mahnungen).toBe(1);
    expect(await liste()).toHaveLength(1);
  });

  it("③ clé AN : un dépôt REFUSÉ ne solde rien", async () => {
    const a1 = await fordern(); await warte(); await ablegen(); await warte();
    const rec = (await lnRepository.list())[KEY];
    await lnManagementRepository.ablehnen({ key: KEY, rec, grundId: "unleserlich", note: "", akteur: "LNB", baustelle: "Speyer Bf", wer: MA.name, maId: MA.id, sprache: "de" });
    const a2 = await fordern();
    expect(a2.id).toBe(a1.id);
    expect(a2.mahnungen).toBe(1);
  });

  it("④ le libellé du bouton : une demande servie n'est plus « offen » pour l'écran — AUS : si", async () => {
    const a = { key: BOX, status: "offen", createdAt: "2026-07-21T08:00:00.000Z" };
    const ln = { [KEY]: { st: "hochgeladen", fileId: "f", ts: "2026-07-21T09:00:00.000Z" } };
    expect(lnAnfrageNochOffen(a, ln)).toBe(false);
    expect(lnAnfrageNochOffen(a, {})).toBe(true);
    expect(lnAnfrageNochOffen({ ...a, status: "erledigt" }, {})).toBe(false);
    _readFromFuerBank({});
    expect(lnAnfrageNochOffen(a, ln)).toBe(true);
  });

  it("⑤ témoin, clé AUS : aujourd'hui — la même demande, Mahnung 1, kritisch", async () => {
    _readFromFuerBank({});
    const a1 = await fordern(); await warte(); await ablegen(); await warte();
    const a2 = await fordern();
    expect(a2.id).toBe(a1.id);
    expect(a2.mahnungen).toBe(1);
    expect(await liste()).toHaveLength(1);
    const g = (await glocken()).find((n) => n.id.includes(a1.id));
    expect(g.prioritaet).toBe("kritisch");
  });

  it("⑥ state:ln illisible : la porte ne tombe pas, la relance part comme aujourd'hui", async () => {
    const a1 = await fordern(); await warte(); await ablegen(); await warte();
    const echt = S.sGet;
    vi.spyOn(S, "sGet").mockImplementation((k, ...r) => (k === "state:ln" ? Promise.reject(new TypeError("Failed to fetch")) : echt(k, ...r)));
    const a2 = await fordern();
    expect(a2.id).toBe(a1.id);
  });
});
