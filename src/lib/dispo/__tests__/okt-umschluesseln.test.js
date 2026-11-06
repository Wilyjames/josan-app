// OKT-UMSCHLÜSSELN — le banc. Données INVENTÉES : aucun nom réel, aucune
// donnée de paie réelle. Les semaines sont DÉPLIÉES (forme d'unpackWeek).
import { describe, it, expect } from "vitest";
import { wocheTeilweiseErsetzen, seitenUmschluesseln, umschluesselnZuSchreiben, umschluesselnZuLesen, wocheZurueckspielen,
  EINSATZ_FAMILIEN, PERSONEN_FAMILIEN, KASTEN_FAMILIEN } from "../wocheUmschluesseln.js";
import { zuLesende } from "../kw41Loeschplan.js";

const TAG = "28.09-04.10.26";
const ANNA = "Anna Beispiel", BERT = "Bert Muster", CORA = "Cora Probe";

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (p) => (!p ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }
  : typeof p === "string" ? { funktion: "SAS", gemeldet: p, abgerechnet: "", auto: "" }
  : { funktion: "SAS", gemeldet: p.name, abgerechnet: "", auto: "", ...(p.id ? { maId: p.id } : {}) });
/** kasten("Baustelle X", { 0: {uhrzeit, anr, sid} }, [ { 0: ANNA }, { 0: BERT } ]) */
function kasten(titel, tage, zeilen = []) {
  return {
    addr: "", rechnr: "", titles: Array.from({ length: 7 }, (_, d) => (d === 0 ? titel : "")),
    days: Array.from({ length: 7 }, (_, d) => (tage[d] ? { ...leer(), kunde: "K", ...tage[d] } : leer())),
    pers: zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => zelle(z[d])) })), mat: [],
  };
}
const woche = (...blocks) => ({ tag: TAG, monday: "2026-09-28", blocks });
const S = (d, sid, uhrzeit = "07:00-15:00", anr = "A-1") => ({ [d]: { uhrzeit, anr, sid } });
const k = (bi, d, pi) => `${TAG}_${bi}_${d}_${pi}`;
const fam = (plan, key) => plan.familien.find((f) => f.key === key);
const anwenden = (werte, plan) => { const w = { ...werte }; for (const x of umschluesselnZuSchreiben(plan)) w[x.key] = x.neu; return w; };

describe("la règle d'appartenance est celle de kw41Loeschplan (Wortlaut 515)", () => {
  it("chaque famille recalée est une famille que kw41Loeschplan lit", () => {
    const lues = new Set(zuLesende(TAG));
    for (const k2 of [...EINSATZ_FAMILIEN, ...PERSONEN_FAMILIEN, ...KASTEN_FAMILIEN, "state:warueck", "state:hinweise"]) expect(lues.has(k2)).toBe(true);
    expect(umschluesselnZuLesen(TAG)).toContain(`backup:okt-umschluesseln:${TAG}`);
  });
});

describe("① wocheTeilweiseErsetzen", () => {
  const alt = woche(
    kasten("Nord", { ...S(0, "s-n0"), ...S(1, "s-n1"), ...S(4, "s-n4") }, [{ 0: ANNA, 1: ANNA, 4: ANNA }]),
    kasten("Sued", { ...S(5, "s-s5") }, [{ 5: BERT }]),
  );
  const neu = woche(kasten("West", { ...S(0, "x0"), ...S(4, "x4") }, [{ 0: CORA, 4: CORA }]));
  const r = wocheTeilweiseErsetzen(alt, neu, [3, 4, 5, 6]);
  it("les jours hors de tage restent ceux d'avant, Schicht pour Schicht, sid compris", () => {
    expect(r.woche.blocks).toHaveLength(2);
    for (const d of [0, 1, 2]) expect(r.woche.blocks[0].days[d]).toEqual(alt.blocks[0].days[d]);
    expect(r.woche.blocks[0].pers[0].perDay[1]).toEqual(alt.blocks[0].pers[0].perDay[1]);
    expect(r.woche.blocks[0].days[0].sid).toBe("s-n0");
    expect(r.woche.blocks[0].titles[0]).toBe("Nord");
  });
  it("les jours de tage viennent du classeur ; rien d'avant n'y survit", () => {
    expect(r.woche.blocks[0].days[4].uhrzeit).toBe("");
    expect(r.woche.blocks[1].days[4].sid).toBe("x4");
    expect(r.woche.blocks[1].days[0].uhrzeit).toBe("");
    expect(r.herkunft).toEqual([{ quelle: "alt", bi: 0 }, { quelle: "neu", bi: 0 }]);
  });
  it("tous les jours : la semaine est le classeur", () => {
    const leerKasten = { ...kasten("Leer", {}), mat: [{ tag: "", name: "Schild" }] };
    const t = wocheTeilweiseErsetzen(alt, woche(...neu.blocks, leerKasten, kasten("Ganz leer", {})), [0, 1, 2, 3, 4, 5, 6]);
    expect(t.herkunft).toEqual([{ quelle: "neu", bi: 0 }, { quelle: "neu", bi: 1 }, { quelle: "neu", bi: 2 }]);
    expect(t.woche.blocks[1].mat).toEqual([{ tag: "", name: "Schild" }]);
    expect(t.materialVerworfen).toBe(0);
  });
});

describe("② seitenUmschluesseln", () => {
  it("Kästen réordonnés : chaque heure réelle suit sa personne", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const werte = { "state:ist": { [k(0, 0, 0)]: { von: "07:00", bis: "16:00" }, [k(1, 0, 0)]: { von: "06:00", bis: "14:00" }, "05.10-11.10.26_0_0_0": { von: "x" } } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const ist = fam(p, "state:ist");
    expect(ist.neu[k(1, 0, 0)]).toEqual({ von: "07:00", bis: "16:00" });
    expect(ist.neu[k(0, 0, 0)]).toEqual({ von: "06:00", bis: "14:00" });
    expect(ist.neu["05.10-11.10.26_0_0_0"]).toEqual({ von: "x" });
    expect(ist.verschoben).toHaveLength(2);
    expect(ist.beiseite).toEqual([]);
  });

  it("une ligne insérée avant : la clé suit la ligne ; anwesen vérifie le nom", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: CORA }, { 0: ANNA }]));
    const werte = { "state:ist": { [k(0, 0, 0)]: { von: "07:00" } }, "state:anwesen": { [k(0, 0, 0)]: { st: "da", name: ANNA } }, "state:psaq": { [k(0, 0, 0)]: { ts: "t" } } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    for (const key of ["state:ist", "state:anwesen", "state:psaq"]) {
      expect(fam(p, key).neu[k(0, 0, 1)]).toBeDefined();
      expect(fam(p, key).neu[k(0, 0, 0)]).toBeUndefined();
    }
  });

  it("anwesen qui nomme une autre personne que la case : beiseite, jamais posé", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: CORA }, { 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:anwesen": { [k(0, 0, 0)]: { st: "da", name: BERT } } } });
    const a = fam(p, "state:anwesen");
    expect(a.neu).toEqual({});
    expect(a.beiseite[0].grund).toMatch(/autre personne/);
  });

  it("une personne passée dans un autre Kasten le même jour : beiseite, avec l'endroit", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: CORA }]), kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }, { 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { von: "07:00" } } } });
    const ist = fam(p, "state:ist");
    expect(ist.neu).toEqual({});
    expect(ist.beiseite[0].grund).toMatch(/présente le même jour dans Kasten 1/);
    expect(p.beiseiteNeu.eintraege[0]).toMatchObject({ key: "state:ist", von: k(0, 0, 0), wert: { von: "07:00" } });
  });

  it("06.11 (relance après un retour) : une entrée déjà gardée à l'identique dans la sauvegarde n'y est pas ajoutée deux fois", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: CORA }]), kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }, { 0: ANNA }]));
    const werte = { "state:ist": { [k(0, 0, 0)]: { von: "07:00" } } };
    const erst = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { ...werte, [erst.beiseiteKey]: erst.beiseiteNeu } });
    expect(fam(p, "state:ist").beiseite).toHaveLength(1);
    expect(p.beiseiteNeu).toBeUndefined();
    //  Une valeur DIFFÉRENTE à la même place, elle, s'ajoute.
    const q = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { von: "09:00" } }, [erst.beiseiteKey]: erst.beiseiteNeu } });
    expect(q.beiseiteNeu.eintraege.map((e) => e.wert.von)).toEqual(["07:00", "09:00"]);
  });

  it("deux candidats : beiseite, rien n'est deviné", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }, { 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { von: "07:00" } } } });
    expect(fam(p, "state:ist").neu).toEqual({});
    expect(fam(p, "state:ist").beiseite[0].grund).toMatch(/deux candidats/);
  });

  it("deux entrées d'avant pour une seule case finale : collision, les deux beiseite", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: { name: ANNA, id: "f1" } }, { 0: ANNA }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: { name: ANNA, id: "f1" } }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: 1 }, [k(0, 0, 1)]: { a: 2 } } } });
    expect(fam(p, "state:ist").neu).toEqual({});
    expect(fam(p, "state:ist").beiseite.map((b) => b.grund)).toEqual([expect.stringMatching(/collision/), expect.stringMatching(/collision/)]);
  });

  it("l'identifiant de fiche prime sur le nom", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: { name: ANNA, id: "f1" } }]));
    const neu = woche(kasten("Nord", S(0, "n"), [{ 0: { name: ANNA, id: "f9" } }, { 0: { name: "Anna  BEISPIEL", id: "f1" } }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: 1 } } } });
    expect(fam(p, "state:ist").neu).toEqual({ [k(0, 0, 1)]: { a: 1 } });
  });

  it("une Schicht disparue : beiseite, rien de perdu", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s", "08:00-16:00", "A-2"), [{ 0: BERT }]));
    const werte = { "state:ist": { [k(0, 0, 0)]: { von: "07:00" }, [k(1, 0, 0)]: { von: "08:00" } }, "state:ln": { [`${TAG}|0|0`]: { ln: 1 }, [`${TAG}|1|0`]: { ln: 2 } } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    expect(fam(p, "state:ist").neu).toEqual({ [k(0, 0, 0)]: { von: "08:00" } });
    expect(fam(p, "state:ist").beiseite[0].grund).toMatch(/Schicht disparue/);
    expect(fam(p, "state:ln").neu).toEqual({ [`${TAG}|0|0`]: { ln: 2 } });
    const gerettet = p.beiseiteNeu.eintraege.map((e) => e.wert);
    expect(gerettet).toEqual(expect.arrayContaining([{ von: "07:00" }, { ln: 1 }]));
  });

  it("le sid gardé suffit quand l'heure change", () => {
    const alt = woche(kasten("Nord", S(0, "n", "07:00-15:00"), [{ 0: ANNA }]), kasten("Ost", S(0, "o"), [{ 0: BERT }]));
    //  Un second Kasten Nord porte aussi Anna ce jour-là : le repli 2 ne
    //  trancherait pas, seul le sid tranche.
    const neu = woche(kasten("Ost", S(0, "o"), [{ 0: BERT }]), kasten("Nord", S(0, "n", "06:00-14:00"), [{ 0: ANNA }]), kasten("Nord", S(0, "x", "14:00-22:00"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: 1 } } } });
    expect(fam(p, "state:ist").neu).toEqual({ [k(1, 0, 0)]: { a: 1 } });
    expect(fam(p, "state:ist").verschoben[0].repli).toBeUndefined();
  });

  it("semaine à cheval : les jours hors de tage ne bougent pas, sauf quand leur Kasten bouge", () => {
    //  Kasten 0 n'a que jeudi (remplacé) : il disparaît, et Kasten 1 (lundi) devient 0.
    const alt = woche(
      kasten("Nord", S(3, "n3"), [{ 3: ANNA }]),
      kasten("Sued", { ...S(0, "s0"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]),
      kasten("West", S(2, "w2"), [{ 2: CORA }]),
    );
    const neu = woche(kasten("Nord", S(3, "n3"), [{ 3: CORA }, { 3: ANNA }]), kasten("Sued", S(0, "zz"), [{ 0: ANNA }]));
    const werte = { "state:ist": { [k(0, 3, 0)]: { a: "jeu" }, [k(1, 0, 0)]: { a: "lun" }, [k(1, 1, 0)]: { a: "mar" }, [k(2, 2, 0)]: { a: "mer" } } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte, tage: [3, 4, 5, 6] });
    expect(p.woche.blocks.map((b) => b.titles[0] || b.titles.find(Boolean))).toEqual(["Sued", "West", "Nord"]);
    expect(p.woche.blocks[0].days[0].sid).toBe("s0");
    expect(p.woche.blocks[0].days[0].uhrzeit).toBe("07:00-15:00");
    expect(fam(p, "state:ist").neu).toEqual({ [k(0, 0, 0)]: { a: "lun" }, [k(0, 1, 0)]: { a: "mar" }, [k(1, 2, 0)]: { a: "mer" }, [k(2, 3, 1)]: { a: "jeu" } });
    expect(fam(p, "state:ist").beiseite).toEqual([]);
  });

  it("semaine à cheval sans Kasten déplacé : les jours gardés sont inchangés", () => {
    const alt = woche(kasten("Sued", { ...S(0, "s0"), ...S(4, "s4") }, [{ 0: BERT, 4: BERT }]));
    const neu = woche(kasten("Sued", S(4, "s4"), [{ 4: BERT }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: 1 }, [k(0, 4, 0)]: { a: 2 } } }, tage: [3, 4, 5, 6] });
    expect(fam(p, "state:ist").unveraendert).toBe(1);
    expect(fam(p, "state:ist").neu).toEqual({ [k(0, 0, 0)]: { a: 1 }, [k(1, 4, 0)]: { a: 2 } });
  });

  it("conf2 : les références imbriquées suivent la personne ; l'introuvable va beiseite", () => {
    const alt = woche(kasten("Nord", { ...S(0, "n0"), ...S(1, "n1") }, [{ 0: ANNA, 1: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n0"), [{ 0: CORA }, { 0: ANNA }]));
    const werte = { "state:conf2": {
      [`${TAG}_anna beispiel`]: { schichten: { "b0:t0:p0": { st: "ok" }, "b0:t0": { st: "kasten" }, "b0:t1:p0": { st: "mar" } }, gedeckt: { am: "x", schluessel: ["b0:t0:p0", "b0:t1:p0"] } },
      __verschiebungen: { [TAG]: { r1: 1 } },
    } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const c = fam(p, "state:conf2").neu;
    expect(c[`${TAG}_anna beispiel`].schichten).toEqual({ "b1:t0:p1": { st: "ok" }, "b1:t0": { st: "kasten" } });
    expect(c[`${TAG}_anna beispiel`].gedeckt).toEqual({ am: "x", schluessel: ["b1:t0:p1"] });
    expect(c.__verschiebungen).toEqual({ [TAG]: { r1: 1 } });
    expect(fam(p, "state:conf2").beiseite.map((b) => b.von)).toEqual([`${TAG}_anna beispiel#schichten.b0:t1:p0`, `${TAG}_anna beispiel#gedeckt.b0:t1:p0`]);
  });

  it("warueck et hinweise suivent ; l'autre semaine n'est pas touchée", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const werte = {
      "state:warueck": [{ id: "r1", tag: TAG, name: ANNA, umfang: "schicht", schichtKey: "b0:t0:p0" }, { id: "r2", tag: "05.10-11.10.26", schichtKey: "b0:t0:p0", name: ANNA }],
      "plan:index": ["21.09-27.09.26", TAG], "state:hinweise": { "1_0": "nord", "0_0": "autre" },
    };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    expect(fam(p, "state:warueck").neu.map((r) => r.schichtKey)).toEqual(["b1:t0:p0", "b0:t0:p0"]);
    expect(fam(p, "state:hinweise").neu).toEqual({ "1_1": "nord", "0_0": "autre" });
  });

  it("idempotence : rejouer le plan sur son propre résultat ne bouge rien", () => {
    const alt = woche(kasten("Nord", S(3, "n3"), [{ 3: ANNA }]), kasten("Sued", { ...S(0, "s0"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]));
    const neu = woche(kasten("Nord", S(3, "n3"), [{ 3: CORA }, { 3: ANNA }]), kasten("Ost", S(4, "o4"), [{ 4: ANNA }]));
    const werte = { "state:ist": { [k(0, 3, 0)]: { a: 1 }, [k(1, 0, 0)]: { a: 2 } }, "state:conf2": { [`${TAG}_bert muster`]: { schichten: { "b1:t1:p0": { st: "ok" } } } },
      "state:anwesen": { [k(1, 1, 0)]: { name: BERT } } };
    const p1 = seitenUmschluesseln({ tag: TAG, alt, neu, werte, tage: [3, 4, 5, 6] });
    expect(fam(p1, "state:ist").verschoben.length).toBeGreaterThan(0);
    const p2 = seitenUmschluesseln({ tag: TAG, alt: p1.woche, neu, werte: anwenden(werte, p1), tage: [3, 4, 5, 6] });
    expect(p2.woche).toEqual(p1.woche);
    expect(umschluesselnZuSchreiben(p2)).toEqual([]);
    for (const f of p2.familien) { expect(f.verschoben).toEqual([]); expect(f.beiseite).toEqual([]); }
  });

  it("ce qui n'est pas recalé ici est compté, pas tu", () => {
    const w = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt: w, neu: w, werte: { "state:koordination": [{ ref: { baustelleKey: `${TAG}|0` } }, { ref: { baustelleKey: "x|0" } }] } });
    //  06.11 (étape 4) : la référence complète est recalée par la même règle ;
    //  rien ne reste à revoir à la main.
    expect(p.unbehandelt).toEqual([]);
    expect(fam(p, "state:koordination")).toMatchObject({ unveraendert: 1, verschoben: [] });
  });

  it("wa (clé d'Einsatz dans un magasin de personnes) suit aussi sa personne", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:wa": { [k(1, 0, 0)]: { ts: "w" }, [`${TAG}_anna beispiel`]: { ts: "p" } } } });
    expect(fam(p, "state:wa").neu).toEqual({ [k(0, 0, 0)]: { ts: "w" }, [`${TAG}_anna beispiel`]: { ts: "p" } });
  });

  it("un sid retrouvé un AUTRE jour ne désigne pas la Schicht", () => {
    const alt = woche(kasten("Nord", S(0, "a", "07:00-15:00", "A-1"), [{ 0: ANNA }]));
    //  06.11 (étape 4) : le lundi, Anna n'est plus que sur une AUTRE Baustelle ;
    //  le mercredi, la même Schicht (sid a) existe. Ni l'un ni l'autre ne la reçoit.
    const neu = woche(kasten("Nord", S(2, "a", "07:00-15:00", "A-1"), [{ 2: ANNA }]), kasten("Sued", S(0, "b", "09:00-17:00", "A-9"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: 1 } } } });
    expect(fam(p, "state:ist").neu).toEqual({});
    expect(fam(p, "state:ist").beiseite[0].grund).toMatch(/Schicht disparue/);
  });

  it("un Kasten d'avant qui ne garde que du matériel sans jour n'est pas perdu", () => {
    const alt = woche({ ...kasten("Nord", S(3, "n3"), [{ 3: ANNA }]), mat: [{ tag: "", name: "Schild" }] });
    const r = wocheTeilweiseErsetzen(alt, woche(), [3, 4, 5, 6]);
    expect(r.woche.blocks.map((b) => b.mat)).toEqual([[{ tag: "", name: "Schild" }]]);
  });

  it("hinweise sans plan:index : signalé, pas tu", () => {
    const w = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt: w, neu: w, werte: { "state:hinweise": { "3_0": "x" } } });
    expect(p.unbehandelt.map((u) => u.key)).toEqual(["state:hinweise"]);
  });
});

describe("le retour ne remet que la semaine", () => {
  it("les entrées des autres semaines écrites depuis la photo restent", () => {
    const photo = { [k(0, 0, 0)]: { a: "avant" }, "05.10-11.10.26_0_0_0": { a: "vieux" } };
    const jetzt = { [k(1, 0, 0)]: { a: "avant" }, "05.10-11.10.26_0_0_0": { a: "saisi depuis" }, "12.10-18.10.26_0_0_0": { a: "neuf" } };
    expect(wocheZurueckspielen({ tag: TAG, key: "state:ist", jetzt, photo })).toEqual({
      [k(0, 0, 0)]: { a: "avant" }, "05.10-11.10.26_0_0_0": { a: "saisi depuis" }, "12.10-18.10.26_0_0_0": { a: "neuf" } });
    expect(wocheZurueckspielen({ tag: TAG, key: "state:warueck", jetzt: [{ id: "x", tag: "05.10-11.10.26" }, { id: "y", tag: TAG, schichtKey: "b1:t0:p0" }], photo: [{ id: "y", tag: TAG, schichtKey: "b0:t0:p0" }] }))
      .toEqual([{ id: "x", tag: "05.10-11.10.26" }, { id: "y", tag: TAG, schichtKey: "b0:t0:p0" }]);
    expect(wocheZurueckspielen({ tag: TAG, key: "state:ln", jetzt: { [`${TAG}|1|0`]: 1, "x|0|0": 2 }, photo: { [`${TAG}|0|0`]: 1, "x|0|0": 9 } })).toEqual({ "x|0|0": 2, [`${TAG}|0|0`]: 1 });
  });
});

describe("③ étape 4 : les replis par la personne (06.11)", () => {
  const ist = (bi, d, pi, w = { a: 1 }) => ({ "state:ist": { [k(bi, d, pi)]: w } });
  it("repli 1 : deux équipes, même repère ; la personne n'est que dans l'une", () => {
    const alt = woche(kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Nord", S(0, ""), [{ 0: BERT }]));
    const neu = woche(kasten("Nord", S(0, ""), [{ 0: BERT }]), kasten("Nord", S(0, ""), [{ 0: CORA }, { 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:ist": { [k(0, 0, 0)]: { a: "anna" }, [k(1, 0, 0)]: { a: "bert" } } } });
    expect(fam(p, "state:ist").neu).toEqual({ [k(1, 0, 1)]: { a: "anna" }, [k(0, 0, 0)]: { a: "bert" } });
    expect(fam(p, "state:ist").verschoben.map((v) => v.repli)).toEqual([expect.stringMatching(/^recalée par repli 1/), expect.stringMatching(/^recalée par repli 1/)]);
  });
  it("repli 1 refusé : la personne est dans les deux candidates", () => {
    const alt = woche(kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Nord", S(0, ""), [{ 0: BERT }]));
    const neu = woche(kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Nord", S(0, ""), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) });
    expect(fam(p, "state:ist").neu).toEqual({});
    expect(fam(p, "state:ist").beiseite[0].grund).toMatch(/ambiguë.*2 cases candidates/);
  });
  it("repli 2 : la Dispo a changé l'heure ; même jour, même Baustelle, la personne y est seule", () => {
    const alt = woche(kasten("Nord", S(0, "", "07:00-15:00", "A-1"), [{ 0: ANNA }]));
    const neu = woche(kasten("Sued", S(0, ""), [{ 0: BERT }]), kasten(" nord ", S(0, "", "08:00-16:00", "A-2"), [{ 0: CORA }, { 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) });
    expect(fam(p, "state:ist").neu).toEqual({ [k(1, 0, 1)]: { a: 1 } });
    expect(fam(p, "state:ist").verschoben[0].repli).toBe("recalée par repli 2 : heure ou A-Nr changée (07:00-15:00 / A-1 → 08:00-16:00 / A-2)");
  });
  it("repli 2 refusé : seule une AUTRE Baustelle porte la personne ce jour-là", () => {
    const alt = woche(kasten("Nord", S(0, "", "07:00-15:00"), [{ 0: ANNA }]));
    const neu = woche(kasten("Sued", S(0, "", "08:00-16:00"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) });
    expect(fam(p, "state:ist").neu).toEqual({});
    expect(fam(p, "state:ist").beiseite[0].grund).toMatch(/Schicht disparue/);
  });
  it("repli 2 refusé : la même Baustelle n'a la personne qu'un AUTRE jour", () => {
    const alt = woche(kasten("Nord", S(0, "", "07:00-15:00"), [{ 0: ANNA }]));
    const neu = woche(kasten("Nord", { ...S(0, "", "08:00-16:00"), ...S(1, "", "07:00-15:00") }, [{ 0: BERT, 1: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) });
    expect(fam(p, "state:ist").neu).toEqual({});
  });
  it("repli 2 refusé : deux Schichten de la Baustelle ce jour-là portent la personne", () => {
    const alt = woche(kasten("Nord", S(0, "", "07:00-15:00"), [{ 0: ANNA }]));
    const neu = woche(kasten("Nord", S(0, "", "06:00-14:00"), [{ 0: ANNA }]), kasten("Nord", S(0, "", "14:00-22:00"), [{ 0: ANNA }]));
    expect(fam(seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) }), "state:ist").neu).toEqual({});
  });
  it("repli 1 n'enchaîne pas sur le repli 2 : ambigu sans la personne reste de côté", () => {
    const alt = woche(kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Nord", S(0, ""), [{ 0: BERT }]));
    const neu = woche(kasten("Nord", S(0, ""), [{ 0: BERT }]), kasten("Nord", S(0, ""), [{ 0: CORA }]), kasten("Nord", S(0, "", "09:00-17:00"), [{ 0: ANNA }]));
    expect(fam(seitenUmschluesseln({ tag: TAG, alt, neu, werte: ist(0, 0, 0) }), "state:ist").neu).toEqual({});
  });
  it("conf2 : schichten, référence de Schicht et gedeckt suivent les mêmes replis", () => {
    const alt = woche(kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Nord", S(0, ""), [{ 0: BERT }]), kasten("Ost", S(1, "", "07:00-15:00"), [{ 1: ANNA }]));
    const neu = woche(kasten("Nord", S(0, ""), [{ 0: BERT }]), kasten("Nord", S(0, ""), [{ 0: ANNA }]), kasten("Ost", S(1, "", "05:00-13:00"), [{ 1: CORA }, { 1: ANNA }]));
    const werte = { "state:conf2": { [`${TAG}_anna beispiel`]: { schichten: { "b0:t0:p0": { st: "ok" }, "b0:t0": { st: "s" }, "b2:t1:p0": { st: "di" } }, gedeckt: { schluessel: ["b0:t0:p0", "b2:t1:p0"] } } } };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const e = fam(p, "state:conf2").neu[`${TAG}_anna beispiel`];
    expect(e.schichten).toEqual({ "b1:t0:p0": { st: "ok" }, "b1:t0": { st: "s" }, "b2:t1:p1": { st: "di" } });
    expect(e.gedeckt.schluessel).toEqual(["b1:t0:p0", "b2:t1:p1"]);
    expect(fam(p, "state:conf2").beiseite).toEqual([]);
    expect(fam(p, "state:conf2").verschoben.filter((v) => /repli 2/.test(v.repli || ""))).toHaveLength(2);
  });
  it("les familles de valeurs : référence complète recalée, le reste imprimé pour revue", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const werte = {
      "state:fuelreq": { anfragen: [{ id: "f1", schichtId: k(0, 0, 0) }, { id: "f2", schichtId: k(0, 0, 9) }], transaktionen: [] },
      "state:tankbelegzuordnung": { b1: { ziele: [{ baustelleKey: `${TAG}|0` }] } },
      "state:koordination": [{ id: "t1", ref: { baustelleKey: `${TAG}|1|0` } }, { id: "t2", vorschlagKey: `ln-abgelehnt:${TAG}|0|0` }, { id: "t3", marke: `x${TAG}#b0` }],
      "state:sonstige_antraege": [{ id: "c1", zuweisungRef: `${TAG}:0:0:Anna Beispiel` }],
      "state:chatindex": ["b_28-09-04-10-26_b0", "b_autre_b1"],
    };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    expect(fam(p, "state:fuelreq").neu.anfragen).toEqual([{ id: "f1", schichtId: k(1, 0, 0) }, { id: "f2", schichtId: k(0, 0, 9) }]);
    expect(fam(p, "state:tankbelegzuordnung").neu).toEqual({ b1: { ziele: [{ baustelleKey: `${TAG}|1` }] } });
    expect(fam(p, "state:koordination").neu).toEqual([{ id: "t1", ref: { baustelleKey: `${TAG}|0|0` } }, { id: "t2", vorschlagKey: `ln-abgelehnt:${TAG}|1|0` }, { id: "t3", marke: `x${TAG}#b0` }]);   // 06.11 (étape 5) : la clé intégrée suit sa cellule ; la forme inconnue ne bouge pas
    expect(fam(p, "state:sonstige_antraege").neu).toEqual([{ id: "c1", zuweisungRef: `${TAG}:1:0:Anna Beispiel` }]);
    //  06.11 (étape 5) : les fils de chat sont recalés (banc okt-revue) ; ici,
    //  le magasin du fil n'a pas été lu : le plan le réclame au lieu de deviner.
    expect(fam(p, "state:chatindex").neu).toEqual(["b_28-09-04-10-26_b1", "b_autre_b1"]);
    expect(p.chatZuLesen).toEqual(["chat:konv:b_28-09-04-10-26_b0", "chat:konv:b_28-09-04-10-26_b1"]);
    const revue = p.unbehandelt.flatMap((u) => (u.eintraege || []).map((e) => `${u.key} ${e.pfad} ${e.ref}`));
    //  Restent : la référence qui ne désigne plus personne (ligne 9 inexistante),
    //  justifiée ; et la forme inconnue, à revoir à la main, jamais tue.
    expect(revue.sort()).toEqual([`state:fuelreq anfragen[1].schichtId ${k(0, 0, 9)}`, `state:koordination [2].marke x${TAG}#b0`].sort());
    expect(p.unbehandelt.find((u) => u.key === "state:fuelreq").eintraege[0].justifiee).toBe(true);
    expect(p.unbehandelt.find((u) => u.key === "state:koordination").eintraege[0].justifiee).toBeUndefined();
  });
});
