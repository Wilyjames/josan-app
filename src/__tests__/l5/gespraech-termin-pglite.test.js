// ============================================================
//  M9 L5-v2 (30.11.2026) · C24 — un Gespräch accordé (abwesenheitTor.entscheiden → genehmigt) reçoit sa suite, sous
//  antraege:gespraech_termin_1130 : un Termin « Gespräch » dans le fil à deux par la porte EXISTANTE
//  public.dispo_chat_termin_anlegen (vraies migrations, PGlite), ou, sans moment / porte fermée, une tâche C43.
//  ROUGE sur 25a867a6ab (aucun Termin, aucune tâche), VERT sur la pointe. Un rejeu ne double rien. AUS = rien.
//  Comptes et demandes INVENTÉS (le décor team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const H = vi.hoisted(() => ({ schalter: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));

const { abwesenheitTor, ABWESENHEIT_KEY } = await import("../../modules/abwesenheit/repository.js");
const gt = await import("../../modules/abwesenheit/gespraechTermin.js").catch(() => null);   // absent sur la base : le banc reste lisible, il rougit
const { KOORD_KEY } = await import("../../modules/koordination/repository.js");   // déjà chargé : la tâche de fond n'attend pas un import froid

const T = KONTEN;
const DM = (x, y) => "dispo:dm:" + [T[x].sub, T[y].sub].sort().join(":");
let db;
// le client Supabase du décideur (Tom, teamleiter) : la RPC jouée dans SA session REST, sur le vrai Postgres
const client = {
  auth: { getSession: async () => ({ data: { session: { user: { id: T.tom.sub } } } }) },
  rpc: async (fn, a) => {
    if (fn !== "dispo_chat_termin_anlegen") return { data: null, error: { message: "unbekannt" } };
    try {
      const r = await als(db, "tom", () => eins(db, "select public.dispo_chat_termin_anlegen($1, $2, $3, $4, $5) as r", [a.p_faden, a.p_id, a.p_titel, a.p_beginn, a.p_ort]));
      return { data: r.r, error: null };
    } catch (e) { return { data: null, error: { message: e.message, code: e.code } }; }
  },
};
const termine = async (id) => (await eins(db, "select count(*)::int n from public.ma_chat_termine where id = $1", [id])).n;
const zeile = (id) => eins(db, "select schluessel, titel, von, beginn from public.ma_chat_termine where id = $1", [id]);
const aufgaben = async (crid) => ((await sGet(KOORD_KEY, null)) || { todos: [] }).todos.filter((t) => t && t.clientRequestId === crid);
// la suite part en tâche de fond : on ATTEND la promesse que la porte a lancée, jamais un délai deviné — un import
// froid (zielgespraechTermin → kommServer) dépassait 400 ms quand le dossier l5 tournait en entier (rouge 5/7 au 30.11).
const ruhe = async () => { if (gt) await gt._bancGespraechFolgeAbwarten(); for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0)); };
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const morgen = () => new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const gespraech = (extra = {}) => ({ id: "l5v2-g1", typ: "gespraech", name: "Testa Muster", status: "eingereicht", grund: "Thema privat erfunden", ...extra });

beforeAll(async () => {
  db = await weltAufbauen();
}, 600_000);
afterAll(async () => { await db?.close(); });
// chaque cas installe SON état et le rend : le client simulé, l'acteur, la mémoire, la suite en cours
beforeEach(() => {
  if (gt) { gt._bancGespraechFolgeVergessen(); gt._bancGespraechClientSetzen(client); }
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear();
  setVerlaufAkteur({ name: "Tom Leiter", rolle: "dispo", drole: "chefin" });   // la GF décide le Gespräch (sonder.antrag_sonstige)
  H.schalter = {};
});
afterEach(async () => {
  if (gt) { await gt._bancGespraechFolgeAbwarten(); gt._bancGespraechFolgeVergessen(); gt._bancGespraechClientSetzen(null); }
  setVerlaufAkteur(null);
  H.schalter = {};
});

describe("C24 · un Gespräch accordé reçoit un Termin (porte dispo_chat_termin_anlegen) ou une tâche", () => {
  it("AUS (défaut) : la décision est la même ; aucun Termin, aucune tâche", async () => {
    await sSet(ABWESENHEIT_KEY, [gespraech({ id: "l5v2-aus", profilId: T.eva.sub, von: morgen(), uhrzeit: "10:00" })]);
    const r = await abwesenheitTor.entscheiden({ id: "l5v2-aus", status: "genehmigt", schreibe }); await ruhe();
    expect(r.ok).toBe(true);
    expect(await termine("gs-l5v2-aus")).toBe(0);
    expect(await aufgaben("gespraech:l5v2-aus")).toHaveLength(0);
  });

  it("EIN · avec moment et demandeur Dispo : UN Termin « Gespräch » dans le fil à deux, posé par le décideur", async () => {
    H.schalter["antraege:gespraech_termin_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [gespraech({ profilId: T.eva.sub, von: morgen(), uhrzeit: "10:00" })]);
    const r = await abwesenheitTor.entscheiden({ id: "l5v2-g1", status: "genehmigt", schreibe }); await ruhe();
    expect(r.ok).toBe(true);
    expect(await termine("gs-l5v2-g1")).toBe(1);
    const z = await zeile("gs-l5v2-g1");
    expect(z).toMatchObject({ schluessel: DM("tom", "eva"), titel: "Gespräch", von: T.tom.sub });
    expect(JSON.stringify(z)).not.toContain("Thema");
    expect(await aufgaben("gespraech:l5v2-g1")).toHaveLength(0);
  });

  it("EIN · un REJEU ne crée pas de doublon (même id : le serveur rend la sienne)", async () => {
    H.schalter["antraege:gespraech_termin_1130"] = "an";
    const a = gespraech({ id: "l5v2-r1", profilId: T.eva.sub, von: morgen(), uhrzeit: "11:00" });   // sa propre demande : ne dépend d'aucun autre cas
    await sSet(ABWESENHEIT_KEY, [a]);
    await abwesenheitTor.entscheiden({ id: "l5v2-r1", status: "genehmigt", schreibe }); await ruhe();
    expect(await termine("gs-l5v2-r1")).toBe(1);
    expect(await gt.gespraechFolge(a)).toEqual({ art: "termin", id: "gs-l5v2-r1" });
    expect(await gt.gespraechFolge(a)).toEqual({ art: "termin", id: "gs-l5v2-r1" });
    const r = await abwesenheitTor.entscheiden({ id: "l5v2-r1", status: "genehmigt", schreibe }); await ruhe();
    expect(r.unveraendert).toBe(true);
    expect(await termine("gs-l5v2-r1")).toBe(1);
  });

  it("EIN · SANS moment : pas de Termin, UNE tâche C43 chez le décideur (sans le Thema) ; rejeu = toujours une", async () => {
    H.schalter["antraege:gespraech_termin_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [gespraech({ id: "l5v2-g2" })]);
    await abwesenheitTor.entscheiden({ id: "l5v2-g2", status: "genehmigt", schreibe }); await ruhe();
    expect(await termine("gs-l5v2-g2")).toBe(0);
    const l = await aufgaben("gespraech:l5v2-g2");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ titel: "Gespräch vereinbaren — Testa Muster", besitzerRolle: "chefin", quelle: "selbst" });
    expect(JSON.stringify(l[0])).not.toContain("Thema");
    await gt.gespraechFolge(gespraech({ id: "l5v2-g2" }));
    expect(await aufgaben("gespraech:l5v2-g2")).toHaveLength(1);
  });

  it("EIN · demandeur Mitarbeiter : la porte refuse le fil (partenaire non Dispo) → aucun Termin, la tâche à la place", async () => {
    H.schalter["antraege:gespraech_termin_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [gespraech({ id: "l5v2-g3", profilId: T.anna.sub, von: morgen(), uhrzeit: "09:30" })]);
    await abwesenheitTor.entscheiden({ id: "l5v2-g3", status: "genehmigt", schreibe }); await ruhe();
    expect(await termine("gs-l5v2-g3")).toBe(0);
    expect(await aufgaben("gespraech:l5v2-g3")).toHaveLength(1);
  });

  it("EIN · abgelehnt, ou un autre type : rien", async () => {
    H.schalter["antraege:gespraech_termin_1130"] = "an";
    await sSet(ABWESENHEIT_KEY, [gespraech({ id: "l5v2-g4", profilId: T.eva.sub, von: morgen(), uhrzeit: "10:00" }),
      { id: "l5v2-u9", typ: "urlaub", name: "Testa Muster", status: "eingereicht", von: "2027-04-05", bis: "2027-04-06" }]);
    await abwesenheitTor.entscheiden({ id: "l5v2-g4", status: "abgelehnt", schreibe });
    await abwesenheitTor.entscheiden({ id: "l5v2-u9", status: "genehmigt", schreibe }); await ruhe();
    expect(await termine("gs-l5v2-g4")).toBe(0);
    expect(await aufgaben("gespraech:l5v2-g4")).toHaveLength(0);
    expect(await aufgaben("gespraech:l5v2-u9")).toHaveLength(0);
  });
});

describe("le module (pur) · le moment lu à Berlin", () => {
  it("von + uhrzeit à Berlin (hiver, été), instant avec fuseau, sans fuseau = rien, illisible = rien", async () => {
    const { berlinZeitpunkt } = await import("../../modules/tagesbericht/zielgespraechTermin.js");
    expect(gt.gespraechBeginn({ von: "2026-12-15", uhrzeit: "00:30" }, berlinZeitpunkt)).toBe("2026-12-14T23:30:00.000Z");
    expect(gt.gespraechBeginn({ von: "2027-07-15", uhrzeit: "01:30" }, berlinZeitpunkt)).toBe("2027-07-14T23:30:00.000Z");
    expect(gt.gespraechBeginn({ von: "2026-10-25", uhrzeit: "12:00" }, berlinZeitpunkt)).toBe("2026-10-25T11:00:00.000Z");
    expect(gt.gespraechBeginn({ termin: "2026-12-15T09:00:00Z" }, berlinZeitpunkt)).toBe("2026-12-15T09:00:00.000Z");
    expect(gt.gespraechBeginn({ termin: "2026-12-15T09:00:00" }, berlinZeitpunkt)).toBe(null);
    expect(gt.gespraechBeginn({ von: "2026-12-15" }, berlinZeitpunkt)).toBe(null);
    expect(gt.gespraechBeginn({ von: "kaputt", uhrzeit: "10:00" }, berlinZeitpunkt)).toBe(null);
    expect(gt.gespraechTerminId("a1")).toBe("gs-a1_");
    expect(gt.gespraechAufgabe(gespraech(), "nirgends", ["teamleiter"])).toBe(null);
  });
});
