// C2-ANSCHLUSS-MITTEL — « alles lesen » : les lecteurs demandent, le serveur juge ; ce qu'il ne donne pas se dit « nicht freigegeben », jamais « nicht eingetragen » (données inventées).
import { describe, it, expect } from "vitest";
import { feldZu, leseAnsichten, serverZu, sichtWort } from "../serverSicht1223.js";
import { personalLesen } from "../innenPersonal1223.js";
import { notenLesen, rueckLesen } from "../innenRueck1223.js";
import { buchungLesen } from "../innenBuchung1223.js";
import { fahrtenLesen } from "../innenFahrten1223.js";
import { ALLES_LESEN, RECHTE_VIER, leseMehr } from "../../../planspielFassung/direkt/lesesicht.js";

const mit = (serverSicht) => ({ serverSicht }), ma = [{ id: "m1", name: "Anna Muster" }];
describe("serverSicht", () => {
  it("rien su : rien affirmé ; « teil » : le champ absent est fermé, le champ présent est lu", () => {
    expect(sichtWort(null, "x")).toBeNull(); expect(serverZu({}, "x")).toBe(false); expect(feldZu({}, "k", {}, "f")).toBe(false);
    expect(feldZu(mit({ k: "zu" }), "k", { f: 1 }, "f")).toBe(true); expect(feldZu(mit({ k: "teil" }), "k", {}, "f")).toBe(true);
    expect(feldZu(mit({ k: "teil" }), "k", { f: [] }, "f")).toBe(false); expect(feldZu(mit({ k: "offen" }), "k", {}, "f")).toBe(false);
  });
  it("les écrans en plus viennent des sources, sans doublon ; seulement avec « alles lesen »", () => {
    expect(leseAnsichten(["plan"], { mehrAnsichten: ["unterkunft", "plan"] })).toEqual(["plan", "unterkunft"]); expect(leseAnsichten(["plan"], null)).toEqual(["plan"]);
    const o = (an, r = null) => ({ an: (k) => an.includes(k), rollen: () => r });
    expect(leseMehr("material", o([]))).toEqual([]); expect(leseMehr("chefin", o([]))).toEqual([]); expect(leseMehr("material", o([ALLES_LESEN]))).toEqual(["unterkunft"]);
    expect(leseMehr("material", o([ALLES_LESEN, RECHTE_VIER], ["qm"]))).toEqual([]); expect(leseMehr("mitarbeiter", o([ALLES_LESEN]))).toEqual([]);
  });
});
describe("les lecteurs", () => {
  const regeln = { vertragsWochenstunden: () => ({ stunden: 40 }), urlaubStand: () => ({ anspruch: null, rest: null, unbekannt: true }) };
  const werte = { "app:stammdaten": { mitarbeiter: ma, vertragsWochenstunden: {} }, "state:psaq": {}, "state:verwaltung": { schulungen: [] }, "state:antraege": [], "state:buero": [] };
  const lies = (s) => personalLesen({ weeks: [{ monday: "2026-12-21", tag: "w", blocks: [] }], ...mit(s) }, ["urlaubverw"], "chefin", { lesen: async (k) => werte[k], recht: () => true, regeln });
  it("Urlaub et PSA : « zu » quand le serveur ne les a pas donnés, « leer » quand il a tout donné", async () => {
    const [a] = await lies({ "state:verwaltung": "teil", "state:psaq": "zu" }), [b] = await lies({ "state:verwaltung": "offen", "state:psaq": "offen" });
    expect(a.urlaub.st).toBe("zu"); expect(a.psa).toBeNull(); expect(a.psaZu).toBe(true); expect(a.vertrag.st).toBe("da");
    expect(b.urlaub.st).toBe("leer"); expect(b.psaZu).toBeUndefined();
  });
  it("Notation « en partie » : ni « keine Note » ni « fehlt » ; fermée : rien n'est demandé", async () => {
    let n = 0; const lesen = async () => { n++; return { bewertungEreignisse: [{ id: "e1" }], stellungnahmen: [{ id: "s1", verursacher: ["m1"], status: "offen" }] }; };
    const t = await notenLesen({ lesen, basis: mit({ "state:notation": "teil" }) }); expect([t.noteZu, t.antwortZu, t.faelle.length, t.personen.length]).toEqual([true, true, 1, 0]);
    n = 0; expect((await notenLesen({ lesen, basis: mit({ "state:notation": "zu" }) })).noteZu).toBe(true); expect(n).toBe(0);
    expect((await notenLesen({ lesen, basis: mit({ "state:notation": "offen" }) })).noteZu).toBeUndefined();
  });
  it("Rückmeldungen, Buchung, Fahrten : fermés par le serveur → zu, sans demande ; ouverts → demandés quel que soit le profil", async () => {
    let n = 0; const holen = async () => { n++; return { data: [], error: null }; }, nie = async () => { n++; return null; };
    expect(await rueckLesen({ weeks: [], mitarbeiter: ma, ...mit({ "state:warueck": "zu" }) }, ["wa"], { lesen: nie })).toEqual([{ ma: "m1", zu: true }]);
    expect(await buchungLesen({ profil: "material", basis: mit({ kraftstoff_lexoffice_belege: "zu" }), recht: () => true, holen })).toEqual({ zu: true });
    expect(await fahrtenLesen({ weeks: [], mitarbeiter: ma, ...mit({ "state:fuhrpark": "zu" }) }, ["fzfahrten"], { uebersicht: nie, leitstand: nie, rechnen: nie })).toEqual({ zu: true }); expect(n).toBe(0);
    expect(await buchungLesen({ profil: "material", basis: mit({ kraftstoff_lexoffice_belege: "offen" }), recht: () => false, holen })).toEqual({ zeilen: [], ganz: true }); expect(n).toBe(1);
    expect(await buchungLesen({ profil: "material", recht: () => false, holen })).toEqual({ zu: true });
    // « alles lesen » : la table reste fermée, l'état vient de sa fonction ; refusée ou absente → zu ; tombée → null
    const zu = { ...mit({ kraftstoff_lexoffice_belege: "zu" }), allesLesen: true }, stand = (r) => buchungLesen({ basis: zu, holen: nie, stand: async () => r });
    expect(await stand({ data: [{ beleg_id: "b1", status: "gesendet", gesendet_am: "2026-12-20", zurueckgezogen: false, versucht: true, vorgefunden: false }], error: null })).toEqual({ zeilen: [{ beleg: "b1", status: "gesendet", gesendetAm: "2026-12-20", zurueckgezogen: false, versucht: true, vorgefunden: false }], ganz: true });
    for (const code of ["42501", "PGRST202"]) expect(await stand({ data: null, error: { code } })).toEqual({ zu: true }); expect(await stand({ data: null, error: { code: "57014" } })).toBeNull();
  });
  it("Notation « en partie » avec les points : la note se lit, la réponse reste fermée", async () => {
    const t = await notenLesen({ basis: mit({ "state:notation": "teil" }), lesen: async () => ({ bewertungEreignisse: [{ id: "e1", mitarbeiterId: "m1", quelle: "manuell", delta: -3 }], notenVorschlaege: [], stellungnahmen: [] }) });
    expect(t.noteZu).toBeUndefined(); expect(t.antwortZu).toBe(true); expect(t.personen[0].posten[0].punkte).toBe(-3);
  });
});
