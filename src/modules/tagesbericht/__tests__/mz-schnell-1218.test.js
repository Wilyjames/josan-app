// VITESSE 4 · V2-MZ — perf:mz_schnell_1218 : la lecture tagesbericht_mein_zwilling_lesen, demandée 2 à 3 fois au même
// moment à l'ouverture de « Mein digitaler Zwilling » (écran, bloc V2, ville du Planspiel), part UNE fois. AUS : l'appel
// d'hier, autant de fois qu'on le demande. Chacun reçoit sa copie ; rien n'est gardé après la réponse ; jamais d'une
// personne à l'autre.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// surveillant de paie : les trois modules de paie remplacés par nom, jamais lus (consigne COORD2)
vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
vi.mock("../demo.js", () => ({ demoTagesbericht: () => null, demoStoerung: () => null }));   // la démo (non lue par ce banc) tire woche.js et la paie en transitif : remplacée
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../lib/akteurKarte.js";
import { tagesberichtRepository, _bancClientSetzen } from "../repository.js";
import { mzGeteilt, _mzGeteiltLeeren, MZ_SCHNELL_SCHALTER } from "../mzGeteilt1218.js";

let rufe, offen, person;
function client() {
  return { rpc: (name) => { rufe.push(name); return new Promise((ok) => offen.push(() => ok({ data: { schritte: [{ titel: "S" }], auftraege: [], n: rufe.length }, error: null }))); } };
}
const karte = (wert) => schalterLeserSetzen(() => (wert ? { [MZ_SCHNELL_SCHALTER]: wert } : {}));
const warte = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { rufe = []; offen = []; person = { id: "a", drole: "einsatzleiter" }; _mzGeteiltLeeren(); _bancClientSetzen(client()); akteurLeserSetzen(() => person); });
afterEach(() => { _bancClientSetzen(null); schalterLeserSetzen(null); akteurLeserSetzen(null); _mzGeteiltLeeren(); });

async function dreiZugleich() {
  const ps = [tagesberichtRepository.meinZwillingLesen(), tagesberichtRepository.meinZwillingLesen(), tagesberichtRepository.meinZwillingLesen()];
  await warte(); await warte();
  offen.splice(0).forEach((f) => f());
  return Promise.all(ps);
}

describe("perf:mz_schnell_1218 · une lecture en vol partagée", () => {
  it("AUS (clé absente) : 3 demandes au même moment = 3 appels serveur, comme hier", async () => {
    karte(null);
    const r = await dreiZugleich();
    expect(rufe).toEqual(["tagesbericht_mein_zwilling_lesen", "tagesbericht_mein_zwilling_lesen", "tagesbericht_mein_zwilling_lesen"]);
    expect(r.map((x) => x.n)).toEqual([3, 3, 3]);
  });
  it("toute autre valeur que « an » : AUS", async () => {
    karte("ja");
    await dreiZugleich();
    expect(rufe.length).toBe(3);
  });
  it("AN : 3 demandes au même moment = 1 appel ; même réponse, mais chacun SA copie", async () => {
    karte("an");
    const [a, b, c] = await dreiZugleich();
    expect(rufe).toEqual(["tagesbericht_mein_zwilling_lesen"]);
    expect(a).toEqual(b); expect(b).toEqual(c);
    expect(a).not.toBe(b);
    a.schritte.push({ titel: "fremd" });
    expect(b.schritte).toEqual([{ titel: "S" }]);
  });
  it("AN : rien n'est gardé après la réponse — « Erneut prüfen » relit le serveur", async () => {
    karte("an");
    await dreiZugleich();
    await dreiZugleich();
    expect(rufe.length).toBe(2);
  });
  it("AN : jamais d'une personne à l'autre (changement de compte pendant l'appel → nouvel appel)", async () => {
    karte("an");
    const p1 = tagesberichtRepository.meinZwillingLesen();
    await warte();
    person = { id: "b", drole: "chefin" };
    const p2 = tagesberichtRepository.meinZwillingLesen();
    await warte(); await warte();
    offen.splice(0).forEach((f) => f());
    await Promise.all([p1, p2]);
    expect(rufe.length).toBe(2);
  });
  it("AN : une erreur est partagée puis oubliée ; l'appel suivant repart", async () => {
    karte("an");
    let n = 0;
    const rufen = () => { n += 1; return n === 1 ? Promise.reject(new Error("weg")) : Promise.resolve({ ok: n }); };
    const an = () => true;
    await expect(Promise.all([mzGeteilt(rufen, an), mzGeteilt(rufen, an)])).rejects.toThrow("weg");
    expect(n).toBe(1);
    expect(await mzGeteilt(rufen, an)).toEqual({ ok: 2 });
  });
});
