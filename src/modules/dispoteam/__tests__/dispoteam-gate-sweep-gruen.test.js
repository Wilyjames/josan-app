// ============================================================
//  05.11.2026 · DISPO-TEAM — LES QUATORZE ROUGES DU GATE SWEEP, JOUÉS AU GESTE.
//
//  Inhaber : « tout ceci doit être 100 % grün », puis « Poser
//  torWache(nachrichten) ». Ce banc ne lit pas le balayage : il JOUE ce que le
//  balayage lit dans le code.
//   · la garde : un profil à qui la direction RETIRE le domaine `nachrichten`
//     est refusé ; tous les profils l'ont par défaut ;
//   · le Verlauf : chaque geste a sa ligne — et JAMAIS le texte du message ;
//     la quittance de lecture reste hors du journal (Q8) ;
//   · le second clic : `senden` et `aufgabeVermerken` n'écrivent pas deux fois ;
//   · le retour : `zuruecknehmen` — l'absendeur seul, avec motif, la bulle
//     reste vidée, la cloche du destinataire part.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { dispoNachrichtenRepository as R } from "../repository.js";
import { NACHRICHTEN_KEY } from "../logic.js";

const ANNIE = { email: "annie@josan.app", kontoId: "k-annie" };
const THIERRY = { email: "thierry@josan.app", kontoId: "k-thierry" };
const GEHEIM = "Vertraulich: KW48 Gegenprüfung bitte";
const nachricht = (id = "dm-1", extra = {}) => ({ id, von: ANNIE, vonName: "Annie", an: [{ email: THIERRY.email, id: THIERRY.kontoId }], text: GEHEIM, ...extra });
const zeilen = async () => (await verlaufListe()).filter((z) => z && String(z.aktion || "").startsWith("dispo_"));
const glocken = async () => (await notificationsRepository.meldungenVomTyp(["dispo_nachricht"]))
  .filter((n) => n && String(n.id).startsWith("dm:"));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Annie", rolle: "Geschäftsführung", drole: "chefin" });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("GOOD / WRONG ACTOR · LIVE RIGHT REMOVED — torWache(nachrichten)", () => {
  it("par défaut tous les profils écrivent ; un droit retiré par la direction est refusé, et rien n'est écrit", async () => {
    await R.senden(nachricht("dm-ok"));
    expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id)).toEqual(["dm-ok"]);
    setVerlaufAkteur({ name: "Theo", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    setSchreibRechteAktuell({ nachrichten: ["chefin"] });   // la direction retire le domaine aux autres
    await expect(R.senden(nachricht("dm-non"))).rejects.toThrow(/Keine Berechtigung/);
    expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id)).toEqual(["dm-ok"]);
  });
});

describe("AUDIT — une ligne par geste, jamais le texte", () => {
  it("senden, aufgabeVermerken, uebernehmen, zuruecknehmen tracent ; gelesen non (Q8) ; aucun texte au journal", async () => {
    await R.senden(nachricht("dm-a", { art: "empfehlung", titel: "Prüfen" }));
    await R.gelesen(THIERRY, ["dm-a"]);
    await R.aufgabeVermerken("dm-a", "t-1");
    const server = await sGet(NACHRICHTEN_KEY, []);
    await R.uebernehmen(server, [...server, { id: "dm-b", from: ANNIE.email, to: [THIERRY.email], cc: [], text: GEHEIM, ts: "2026-11-05T08:00:00.000Z", readBy: [ANNIE.email] }]);
    await R.zuruecknehmen("dm-a", ANNIE, { grund: "falscher Empfänger" });
    const z = await zeilen();
    expect(z.map((x) => x.aktion).sort()).toEqual(["dispo_empfehlung_als_aufgabe", "dispo_nachricht_gesendet",
      "dispo_nachricht_zurueckgenommen", "dispo_nachrichten_uebernommen"]);
    expect(JSON.stringify(z), "le texte d'un message n'entre jamais au journal").not.toContain("Vertraulich");
  });
});

describe("DOUBLE CLICK", () => {
  it("senden : le même id deux fois = un message, une ligne, une cloche", async () => {
    await R.senden(nachricht("dm-2"));
    const b = await R.senden(nachricht("dm-2"));
    expect(b.wiederholung).toBe(true);
    expect((await sGet(NACHRICHTEN_KEY, [])).length).toBe(1);
    expect((await zeilen()).length).toBe(1);
    expect((await glocken()).length).toBe(1);
  });
  it("aufgabeVermerken : la même tâche deux fois = une écriture, une ligne", async () => {
    await R.senden(nachricht("dm-3", { art: "empfehlung", titel: "Prüfen" }));
    expect((await R.aufgabeVermerken("dm-3", "t-9")).gesetzt).toBe(true);
    expect((await R.aufgabeVermerken("dm-3", "t-9")).gesetzt).toBe(false);
    expect((await zeilen()).filter((x) => x.aktion === "dispo_empfehlung_als_aufgabe").length).toBe(1);
  });
});

describe("RÜCKWEG — zuruecknehmen", () => {
  it("l'absender retire avec motif : bulle vidée et marquée, cloche retirée, second retrait sans effet", async () => {
    await R.senden(nachricht("dm-4", { dateiId: "f-1", dateiName: "plan.pdf" }));
    expect((await glocken()).length).toBe(1);
    const r = await R.zuruecknehmen("dm-4", ANNIE, { grund: "falscher Empfänger" });
    expect(r.gesetzt).toBe(true);
    const m = (await sGet(NACHRICHTEN_KEY, []))[0];
    expect(m).toMatchObject({ id: "dm-4", text: "", dateiId: null, zurueckgezogen: true });
    expect((await glocken()).length, "la cloche du destinataire est retirée").toBe(0);
    expect((await R.zuruecknehmen("dm-4", ANNIE, { grund: "nochmal" })).gesetzt).toBe(false);
    expect((await zeilen()).filter((x) => x.aktion === "dispo_nachricht_zurueckgenommen").length).toBe(1);
  });
  it("m-c : une note vocale retirée n'est plus récupérable — audio, citation, renvoi, réactions partent, art n'est plus audio", async () => {
    await R.senden(nachricht("dm-6"));
    const [m0] = await sGet(NACHRICHTEN_KEY, []);
    await sSet(NACHRICHTEN_KEY, [{ ...m0, art: "audio", audio: { dateiId: "a-1", dauer: 3 }, zitat: { id: "x", text: "alt" }, verweis: { art: "baustelle", id: "b1" }, reaktionen: { "👍": ["x@y.test"] } }]);
    expect((await R.zuruecknehmen("dm-6", ANNIE, { grund: "falsch" })).gesetzt).toBe(true);
    const m = (await sGet(NACHRICHTEN_KEY, []))[0];
    expect([m.audio || null, m.zitat || null, m.verweis || null, Object.keys(m.reaktionen || {}).length, m.art]).toEqual([null, null, null, 0, "nachricht"]);
  });
  it("sans motif, ou par un autre que l'absender : refus nommé, rien n'est écrit", async () => {
    await R.senden(nachricht("dm-5"));
    expect(await R.zuruecknehmen("dm-5", ANNIE, { grund: "  " })).toEqual({ verboten: "grund" });
    expect(await R.zuruecknehmen("dm-5", THIERRY, { grund: "nicht meins" })).toEqual({ verboten: "nicht_absender" });
    expect((await sGet(NACHRICHTEN_KEY, []))[0].text).toBe(GEHEIM);
  });
});

describe("A9 (audit notifications) — un échec de cloche ne saute pas les destinataires suivants", () => {
  it("à deux comptes : la 1re cloche échoue, la 2e part quand même ; le message reste", async () => {
    const orig = notificationsRepository.sende;
    let n = 0;
    const spy = vi.spyOn(notificationsRepository, "sende").mockImplementation(async (x) => { n += 1; if (n === 1) throw new Error("netz"); return orig.call(notificationsRepository, x); });
    try {
      const r = await R.senden(nachricht("dm-a9", { an: [{ email: THIERRY.email, id: THIERRY.kontoId }, { email: "theo@josan.app", id: "k-theo" }] }));
      expect(spy).toHaveBeenCalledTimes(2);
      expect(r.glocke).toBe(true);
      expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id)).toEqual(["dm-a9"]);
    } finally { spy.mockRestore(); }
  });
});
