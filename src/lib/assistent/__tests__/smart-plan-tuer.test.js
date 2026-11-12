// ============================================================
//  BANC · LA PORTE « planSchreiben » : une personne sur une Schicht, par la
//  porte de qualification, avec le oui, avec sa trace.
//
//  08.10.2026. Le monde est inventé : une semaine, un Kasten « Kandel » avec
//  deux lignes libres (SA, BÜP) et une ligne déjà occupée. La porte de
//  qualification est feinte (elle dit oui ou non, et compte ses appels) ;
//  `updateWeek` est feint (il applique le mutateur sur un double).
// ============================================================
import { describe, it, expect } from "vitest";
import { planSchichtVorbereiten, planSchreibenTuer, PLAN_REFUS } from "../planTuer.js";
import { auftragAusfuehren } from "../auftragLauf.js";
import { zuAuftrag, TUER, TUEREN_VORHANDEN } from "../auftragKatalog.js";
import { lesen } from "../grammatik.js";

const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    addr: "", rechnr: "",
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA" })) },
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "250 BÜP" })) },
      { perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA", gemeldet: "Malik Sow", maId: "m2" })) },
    ],
    mat: [],
  }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }, { id: "m2", name: "Malik Sow" }, { id: "m3", name: "Doppel" }, { id: "m4", name: "Doppel" }] };
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const ja = () => ({ erlaubt: true, gruende: [] });
const ARGS = { was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA", zeit: { iso: "2026-10-06" } };

const welt = (darf = ja) => {
  const zaehler = { darf: 0, update: 0, log: [], sende: [] };
  const w = woche();
  const tuerDarf = (...a) => { zaehler.darf += 1; return darf(...a); };
  return {
    zaehler, w,
    host: {
      weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: tuerDarf, jetzt: () => JETZT,
      updateWeek: (i, mut) => { zaehler.update += 1; mut(w); },
      logEreignis: async (e) => { zaehler.log.push(e); },
      sende: async (n) => { zaehler.sende.push(n); },
    },
  };
};

describe("UNITÉ · la fonction pure prépare la cellule sans rien écrire", () => {
  it("trouve la ligne libre de la fonction et rend le patch (nom + identifiant)", () => {
    const { w } = welt();
    const avant = JSON.stringify(w);
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(r.ok).toBe(true);
    expect([r.wi, r.bi, r.pi, r.tag]).toEqual([0, 0, 0, 1]);
    expect(r.patch).toMatchObject({ gemeldet: "Alain Nguemnang", maId: "m1" });
    expect(JSON.stringify(w)).toBe(avant);
  });

  it("le jour se lit aussi en date allemande et en jour de la semaine affichée", () => {
    const { w } = welt();
    const a = planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, zeit: { datum: { tag: 6, monat: 10, jahr: null } } }, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    const b = planSchichtVorbereiten({ weeks: [w], anzeige: 0, args: { ...ARGS, zeit: { wochentag: 1 } }, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(a.ok && a.tag === 1).toBe(true);
    expect(b.ok && b.tag === 1).toBe(true);
  });

  it("sans porte de qualification, rien ne se prépare", () => {
    const { w } = welt();
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: null, jetzt: JETZT });
    expect(r.ok).toBe(false);
    expect(r.refus.code).toBe("ohne_tuer");
  });

  it("un refus de la porte rend SON motif, mot pour mot", () => {
    const { w } = welt();
    const motiv = { code: "abwesend", text: "Alain Nguemnang ist an diesem Tag abwesend (Urlaub)." };
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM,
      darf: () => ({ erlaubt: false, gruende: [motiv] }), jetzt: JETZT });
    expect(r.ok).toBe(false);
    expect(r.refus.text).toBe(motiv.text);
    expect(r.refus.code).toBe("abwesend");
  });

  it("chaque case manquante ou ambiguë a son refus nommé", () => {
    const { w } = welt();
    const refus = (args) => planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, ...args }, stammdaten: STAMM, darf: ja, jetzt: JETZT }).refus.code;
    expect(refus({ was: "tausche" })).toBe("nur_plane");
    expect(refus({ person: null })).toBe("ohne_person");
    expect(refus({ person: "Quelqu Un" })).toBe("person_unbekannt");
    expect(refus({ person: "Doppel" })).toBe("person_mehrdeutig");
    expect(refus({ ort: null })).toBe("ohne_ort");
    expect(refus({ zeit: null })).toBe("ohne_tag");
    expect(refus({ zeit: { kw: 41 } })).toBe("ohne_tag");
    expect(refus({ zeit: { iso: "2027-01-01" } })).toBe("keine_woche");
    expect(refus({ ort: "Hanau" })).toBe("keine_schicht");
    expect(refus({ zeit: { iso: "2026-10-07" } })).toBe("keine_schicht");
    expect(refus({ funktion: "SI" })).toBe("keine_zeile");
    expect(refus({ funktion: null })).toBe("mehrere_zeilen");
  });

  it("clause 436 : une ligne déjà décomptée n'est jamais écrasée", () => {
    const { w } = welt();
    w.blocks[0].pers[0].perDay[1].abgerechnet = "Fabian Nack";
    const r = planSchichtVorbereiten({ weeks: [w], args: ARGS, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(r.ok).toBe(false);
    expect(r.refus.code).toBe("keine_zeile");
  });

  it("la même personne n'est pas posée deux fois le même jour", () => {
    const { w } = welt();
    const r = planSchichtVorbereiten({ weeks: [w], args: { ...ARGS, person: "Malik Sow" }, stammdaten: STAMM, darf: ja, jetzt: JETZT });
    expect(r.ok).toBe(false);
    expect(r.refus.code).toBe("doppelt");
  });
});

describe("UNITÉ · l'adaptateur écrit par updateWeek, une fois, avec sa trace", () => {
  it("écrit la cellule, trace schicht_zugewiesen signé Josan, et se tait jusqu'à « Plan senden » (AUDIT-2 S1)", async () => {
    const { host, w, zaehler } = welt();
    const r = await planSchreibenTuer(host)({ ...ARGS, von: "le propriétaire" });
    expect(r.ok).toBe(true);
    expect(r.spur).toBe(true);
    expect(r.glocke).toBe(false);   // AUDIT-2 S1 : planification silencieuse (ordre du 24.10)
    expect(zaehler.update).toBe(1);
    // 09.10.2026 · le propriétaire : « abgerechnet als » reçoit le nom posé en « gemeldet als ».
    expect(w.blocks[0].pers[0].perDay[1]).toMatchObject({ gemeldet: "Alain Nguemnang", maId: "m1", abgerechnet: "Alain Nguemnang", abMaId: "m1" });
    const e = zaehler.log[0];
    expect(e).toMatchObject({ domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Josan", nachher: "Alain Nguemnang", ref: "2026-KW41" });
    expect(e.details).toMatchObject({ freigegebenVon: "le propriétaire", ueber: "assistent", maId: "m1", baustelle: "Kandel" });
    expect(zaehler.sende).toHaveLength(0);
  });

  it("sans « von » (personne n'a dit oui), rien ne s'écrit, la porte n'est même pas consultée", async () => {
    const { host, zaehler } = welt();
    await expect(planSchreibenTuer(host)({ ...ARGS })).rejects.toThrow(PLAN_REFUS.ohne_freigabe.text);
    expect(zaehler.update + zaehler.darf + zaehler.log.length).toBe(0);
  });

  it("sans porte de qualification (absente ou non lue), l'adaptateur lève et n'écrit rien", async () => {
    for (const darf of [undefined, null]) {
      const { host, zaehler } = welt();
      const tuer = planSchreibenTuer({ ...host, darf });
      await expect(tuer({ ...ARGS, von: "le propriétaire" })).rejects.toThrow();
      expect(zaehler.update).toBe(0);
      expect(zaehler.log.length).toBe(0);
    }
  });

  it("un refus de la porte lève avec le motif ; ni écriture ni trace ni cloche", async () => {
    const { host, w, zaehler } = welt(() => ({ erlaubt: false, gruende: [{ code: "pruefschein", text: "Prüfungsschein fehlt." }] }));
    const avant = JSON.stringify(w);
    await expect(planSchreibenTuer(host)({ ...ARGS, von: "le propriétaire" })).rejects.toThrow("Prüfungsschein fehlt.");
    expect(JSON.stringify(w)).toBe(avant);
    expect(zaehler.update + zaehler.log.length + zaehler.sende.length).toBe(0);
  });

  it("une trace ou une cloche qui échoue est DITE, l'écriture reste", async () => {
    const { host, w } = welt();
    const r = await planSchreibenTuer({
      ...host,
      logEreignis: async () => { throw new Error("x"); },
      sende: async () => { throw new Error("y"); },
    })({ ...ARGS, von: "le propriétaire" });
    expect(r.ok).toBe(true);
    expect([r.spur, r.glocke]).toEqual([false, false]);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Alain Nguemnang");
  });
});

describe("UNITÉ · dans le livre des ordres, le refus de la porte est un échec nommé", () => {
  const WOERTER = { baustellen: ["Kandel"], kunden: ["Infrago"], personen: ["Alain Nguemnang"], funktionen: ["SA"] };
  const phrase = "Plane Alain Nguemnang am 6.10. in Kandel als SA.";
  const ordre = () => zuAuftrag(lesen(phrase, { woerter: WOERTER, jetzt: JETZT }), { tueren: [...TUEREN_VORHANDEN, TUER.PLAN] });
  const lauf = (host) => auftragAusfuehren(ordre().auftrag, {
    akteur: { name: "le propriétaire", rolle: "master" },
    tueren: { planSchreiben: planSchreibenTuer(host), logEreignis: async () => {} },
    speicher: null, frage: phrase, jetzt: JETZT.toISOString(),
  });

  it("la phrase devient un ordre dès que l'hôte offre la porte, avec la personne dans les arguments", () => {
    expect(ordre().auftrag.schritte[0].args).toMatchObject({ was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA" });
  });

  it("de la phrase à la cellule : le oui exécute, la porte écrit", async () => {
    const { host, w } = welt();
    const r = await lauf(host);
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Alain Nguemnang");
  });

  it("une porte qui refuse y devient « gescheitert » avec le motif, et la cellule reste vide", async () => {
    const { host, w } = welt(() => ({ erlaubt: false, gruende: [{ code: "abwesend", text: "Abwesend." }] }));
    const r = await lauf(host);
    expect(r.ok).toBe(false);
    expect(r.bericht[0].stand).toBe("gescheitert");
    expect(r.bericht[0].refus.text).toBe("Abwesend.");
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
  });
});
