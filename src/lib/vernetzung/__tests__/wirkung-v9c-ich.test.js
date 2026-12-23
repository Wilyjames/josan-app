// ============================================================
//  V9c (17.12.2026) — la porte ich (identité de session) et les pas IDENTITAET qu'elle relève.
//   ① ich() : l'acteur de la session, gelé ; sans nom ou sans profil → null ; ichPflicht refuse
//   ② clé AUS : ln et projekte gardent leurs gestes de V6.reprise (2, IDENTITAET)
//   ③ clé AN : Kanal senden ↔ zurücknehmen (4 si le Zurücknehmen est AN, sinon 3 ; un doublon n'est pas retiré),
//      Kanal zurücknehmen 3, Dossier löschen 3 (akteur { id: nom, name }), Hausregel ↔ valeurs d'avant 4,
//      Doku erstellen 3 (Rolle de la session), Aushang 2 (raison des destinataires) ; sans session : rien ne part
//  Portes mockées, données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [], zurueck: true, doppelt: false, werte: { a: 1 } } }));
vi.mock("../../../modules/ln/kanalRepository.js", async (orig) => ({ ...(await orig()), zuruecknehmenAn: () => R.zurueck, kanalRepository: {
  senden: async (a) => { R.rufe.push(["senden", a]); return { msg: { id: "m1" }, doppelt: R.doppelt }; },
  zuruecknehmen: async (a) => { R.rufe.push(["zurueck", a]); return {}; },
} }));
vi.mock("../../../modules/projektierung/repository.js", async (orig) => ({ ...(await orig()), projektierungRepository: {
  loeschen: async (a) => { R.rufe.push(["loeschen", a]); return a.id === "kaputt" ? { fehler: "konflikt" } : { ok: true }; },
  regelwerkLesen: async () => ({ werte: { ...R.werte }, version: 3 }),
  regelwerkSpeichern: async (a) => { R.rufe.push(["regel", a]); return { werte: a.werte, version: a.version + 1 }; },
} }));
vi.mock("../../../modules/dokumentation/repository.js", async (orig) => ({ ...(await orig()), dokumentationRepository: {
  erstellen: async (a) => { R.rufe.push(["doku", a]); return { archiv: { nummer: "D-7" } }; },
} }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import * as ln from "../wirkung/ln.js";
import * as projekte from "../wirkung/projekte.js";
import { LN_GRUENDE } from "../wirkung/lnReprise.js";
import { PROJEKTE_GRUENDE } from "../wirkung/projekteReprise.js";
import { ich, ichPflicht, ICH_SCHALTER } from "../ich.js";
import { ICH_GRUENDE } from "../wirkung/ichTuer.js";

const AKTEUR = { name: "Erika Beispiel", rolle: "Geschäftsführung", drole: "chefin", droles: ["chefin"], email: "erika@beispiel.test" };
const ID = { senden: "ln.ln.kanal.kanalSenden", zurueck: "ln.ln.kanal.kanalZuruecknehmen", loeschen: "pj.projektierung.pflege.dossierLoeschen",
  regel: "pj.projektierung.pflege.hausregelnAendern", doku: "pj.dokumentation.erstellenSenden.erstellen", aushang: "pj.anschlaege.aushangVeroeffentlichen.aushangVeroeffentlichen" };
function laden(an) { const keys = an ? [ICH_SCHALTER] : []; wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); ln.registrieren(); projekte.registrieren(); }
async function lauf(id, ctx) { const x = gesteVon(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; R.zurueck = true; R.doppelt = false; akteurLeserSetzen(() => AKTEUR); });
afterEach(() => { akteurLeserSetzen(null); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("V9c · ① ich()", () => {
  it("l'acteur de la session, gelé ; rien d'inventé", () => {
    expect(ich()).toEqual({ name: "Erika Beispiel", drole: "chefin", droles: ["chefin"], email: "erika@beispiel.test", maId: "" });
    expect(Object.isFrozen(ich())).toBe(true);
    akteurLeserSetzen(() => ({ name: "Ohne Profil", drole: "" })); expect(ich()).toBe(null);
    akteurLeserSetzen(null); expect(ich()).toBe(null); expect(() => ichPflicht()).toThrow(/Keine Sitzung/);
  });
});

describe("V9c · ② clé AUS", () => {
  it("les gestes de V6.reprise, inchangés", () => {
    laden(false);
    for (const id of [ID.senden, ID.zurueck]) { const g = gesteVon(id); expect(g.ausfuehren).toBeFalsy(); expect(g.deckelGrund).toBe(LN_GRUENDE.IDENTITAET); }
    for (const id of [ID.loeschen, ID.regel, ID.doku, ID.aushang]) { const g = gesteVon(id); expect(g.ausfuehren).toBeFalsy(); expect([gesteDeckel(g), gesteDeckel(g, {})]).toEqual([2, 1]); expect(g.deckelGrund).toBe(PROJEKTE_GRUENDE.IDENTITAET); }
  });
});

describe("V9c · ③ clé AN", () => {
  beforeEach(() => laden(true));
  it("plafonds ; l'Aushang reste à 2 avec la raison des destinataires", () => {
    expect([ID.senden, ID.zurueck, ID.loeschen, ID.regel, ID.doku, ID.aushang].map((id) => gesteDeckel(gesteVon(id)))).toEqual([4, 3, 2, 2, 2, 2]);   // P3 (23.12) : plafond du geste 2 ; un brouillon vide → 1 (aucun ordre)
    expect([ID.loeschen, ID.regel, ID.doku, ID.aushang].map((id) => gesteDeckel(gesteVon(id), {}))).toEqual([1, 1, 1, 1]);   // LOT projekte-deckel (18.12) : les pas pj.* plafonnés à 2 (règle du Chef)
    R.zurueck = false; expect(gesteDeckel(gesteVon(ID.senden), {})).toBe(3);
    expect(gesteVon(ID.aushang).deckelGrund).toBe(ICH_GRUENDE.EMPFAENGER);
  });
  it("Kanal : au nom de la session ↔ zurückgenommen ; un doublon reste", async () => {
    const r = await lauf(ID.senden, { text: "Bitte LN bis Freitag" });
    expect(letzter()).toEqual(["senden", { text: "Bitte LN bis Freitag", vonName: "Erika Beispiel", vonRolle: "chefin", vonId: "drole:chefin" }]);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["zurueck", { id: "m1", vonId: "drole:chefin", vonName: "Erika Beispiel", grund: "Rückgängig (Zwilling)" }]);
    R.doppelt = true; const d = await lauf(ID.senden, { text: "x" }); const n = R.rufe.length; await d.x.rueckgaengig(d.e, {}, d.erg); expect(R.rufe.length).toBe(n);
    await lauf(ID.zurueck, { id: "m9", grund: "Irrtum" }); expect(letzter()[1]).toMatchObject({ id: "m9", grund: "Irrtum", vonId: "drole:chefin" });
  });
  it("Dossier löschen : motif, akteur { id: nom, name } ; le refus de la porte remonte", async () => {
    await expect(lauf(ID.loeschen, { id: "d1" })).rejects.toThrow(/Grund/);
    await lauf(ID.loeschen, { id: "d1", grund: "Doppelt angelegt" });
    expect(letzter()[1]).toEqual({ id: "d1", grund: "Doppelt angelegt", akteur: { id: "Erika Beispiel", name: "Erika Beispiel" }, rolle: "chefin" });
    await expect(lauf(ID.loeschen, { id: "kaputt", grund: "x" })).rejects.toThrow(/konflikt/);
  });
  it("Hausregel : un champ sur la version lue ↔ les valeurs d'avant", async () => {
    const r = await lauf(ID.regel, { schluessel: "b", wert: "2,5" });
    expect(letzter()[1]).toMatchObject({ werte: { a: 1, b: 2.5 }, version: 3, akteur: { id: "Erika Beispiel", name: "Erika Beispiel" } });
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[1]).toMatchObject({ werte: { a: 1 }, version: 4, grund: "Rückgängig (Zwilling)" });
  });
  it("Doku erstellen : la Rolle de la session ; sans session rien ne part", async () => {
    const r = await lauf(ID.doku, { abteilungId: "einsatzleitung", datum: "2026-12-16" });
    expect(letzter()[1]).toMatchObject({ abteilungId: "einsatzleitung", art: "tag", datum: "2026-12-16", drole: "chefin", akteur: "Erika Beispiel" }); expect(r.erg.nr).toBe("D-7");
    akteurLeserSetzen(null); const n = R.rufe.length;
    await expect(lauf(ID.doku, { abteilungId: "einsatzleitung" })).rejects.toThrow(/Keine Sitzung/);
    await expect(lauf(ID.senden, { text: "x" })).rejects.toThrow(/Keine Sitzung/); expect(R.rufe.length).toBe(n);
  });
});
