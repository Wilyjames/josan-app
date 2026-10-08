// ============================================================
//  WORTLAUT 515 (08.10.2026) : « supprime completement toute la planification
//  du kw41..suoprime complement tout les baustelle tout tout ce qui s y refere
//  pour le kw41 ».
//
//  CE BANC LIT LA PARTIE PURE DE L'OUTIL, sans base : un jeu de clés de test
//  avec UNE semaine (la KW 41), une AUTRE semaine qui doit rester intacte, des
//  documents de deux périodes, un document SIGNÉ qui doit être gardé, un
//  Leistungsnachweis ENVOYÉ qui doit être gardé, des attentes du LN-Postfach de
//  deux semaines, des Zeitbefunde par sid, des Unterkunft-Fälle, des Fahrten,
//  des cloches, et les magasins par clé `tag_…` et `tag|…`.
//
//  La semaine de test est passée déjà DÉPLIÉE (`unpack` identité) : la forme
//  compacte est l'affaire de `woche.js`, dont l'aller-retour a ses propres
//  bancs. Aucun nom réel de personne ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { kw41Loeschplan, wochenMerkmale, periodeLage, datumIso, dokumentLage, dokumentGeschuetzt, zuSchreibende, zuLesende } from "../dispo/kw41Loeschplan.js";

const TAG = "05.10-11.10.26";
const ANDERE = "12.10-18.10.26";

const woche = (tag, monday, kaesten) => ({
  tag, monday,
  blocks: kaesten.map((k) => ({
    titles: [k.titel, "", "", "", "", "", ""], zeile: k.titel,
    days: Array.from({ length: 7 }, (_, d) => ({ sid: k.sids[d] || "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => ({ gemeldet: d < 2 ? "P" : "" })) }],
    mat: [{ name: "Erdungsgarnitur" }],
  })),
});

const dok = (id, extra) => ({ id, vorlage: "LNW-INFRAGO", zustand: "entwurf", sids: [], unterschriften: [], zeitraum: null, baustelle: null, ...extra });

function welt() {
  return {
    [`plan:week:${TAG}`]: woche(TAG, "2026-10-04T22:00:00.000Z", [
      { titel: "Bf Testheim", sids: ["s-a-0", "s-a-1", "s-a-2"] },
      { titel: "Brücke Probe", sids: ["s-b-3", "s-b-4"] },
    ]),
    [`plan:week:${ANDERE}`]: woche(ANDERE, "2026-10-11T22:00:00.000Z", [{ titel: "Bf Testheim", sids: ["s-c-0"] }]),
    "plan:index": [TAG, ANDERE],
    "state:conf": { [`${TAG}_person eins`]: "2026-10-08T10:00:00Z", [`${ANDERE}_person eins`]: "2026-10-08T11:00:00Z" },
    "state:conf2": { [`${TAG}_person eins`]: { schichten: { "b0:t1:p0": { st: "bestaetigt" } } }, [`${ANDERE}_person zwei`]: { schichten: {} } },
    "state:ist": { [`${TAG}_0_1_0`]: { st: "ok" }, [`${ANDERE}_0_1_0`]: { st: "ok" } },
    "state:anwesen": { [`${TAG}_1_3_0`]: { st: "vorort" } },
    "state:ln": { [`${TAG}|0|1`]: { fileId: "f1" }, [`${ANDERE}|0|1`]: { fileId: "f2" } },
    "state:elkontrolle": {},
    "state:hinweise": { "0_1": "note KW41", "1_0": "note autre" },
    "state:tankbelegzuordnung": { t1: { ziele: [{ baustelleKey: `${TAG}|1` }] }, t2: { ziele: [{ baustelleKey: `${ANDERE}|0` }] } },
    "state:warueck": [{ tag: TAG, text: "ok" }, { tag: ANDERE, text: "ok" }],
    "state:planungsfaelle": [{ tag: TAG }, { tag: ANDERE }],
    "state:lnklaerung": [{ ref: { weekTag: TAG, bi: 0 } }, { ref: { weekTag: ANDERE, bi: 0 } }],
    "state:koordination": { todos: [{ refId: `${TAG}|1|0`, vorschlagKey: `auto:ln:${TAG}|1|0` }, { refId: `${ANDERE}|0|0` }, { titel: "sans référence" }] },
    "state:sonstige_antraege": { antraege: [], checkins: [{ zuweisungRef: `${TAG}:0:4:ma-eins` }, { zuweisungRef: `${ANDERE}:0:4:ma-eins` }] },
    "state:chatindex": ["b_05-10-11-10-26_b1", "d_b_05-10-11-10-26_b1_x__y", "b_12-10-18-10-26_b0", "f_pflicht-x"],
    "state:fuelreq": {
      anfragen: [{ id: "a1", schichtId: `${TAG}_0_1` }, { id: "a2", schichtId: `${ANDERE}_0_1` }],
      transaktionen: [{ id: "tx1", anfrageId: "a1" }, { id: "tx2", anfrageId: "a2" }],
      belege: [{ id: "b1", transaktionId: "tx1" }, { id: "b2", transaktionId: "tx2" }],
      bewegungen: [{ id: "m1", transaktionId: "tx1" }],
      konten: {}, chats: [],
    },
    "state:ln_postfach": {
      kwAbschluesse: [{ kw: "2026-KW41" }],
      erwartungen: [{ id: "e1", sid: "s-a-1" }, { id: "e2", sid: "s-c-0" }, { id: "e3", sid: "x", datum: "2026-10-07" }],
      ausnahmen: [{ id: "x1", sid: "s-b-4" }],
    },
    "state:zeitbefunde": { "zb:s-a-0:p": { sid: "s-a-0" }, "zb:s-c-0:p": { sid: "s-c-0" }, "zb:t:p": { sid: null, ort: { weekTag: TAG, bi: 0, d: 2 } } },
    "state:dokumente": [
      dok("dok-kw41-ln", { baustelle: `${TAG}|0`, sids: ["s-a-0", "s-a-1"], zeitraum: { von: "2026-10-05", bis: "2026-10-06" } }),
      dok("dok-kw41-ckl", { vorlage: "baustellen-checkliste", baustelle: `${TAG}|1`, zeitraum: { von: "2026-10-04T22:00:00.000Z", bis: "2026-10-10T22:00:00.000Z" } }),
      dok("dok-kw41-vorbereitung", { sids: null, zeitraum: { von: "2026-10-07", bis: "2026-10-09" } }),
      dok("dok-kw41-signiert", { baustelle: `${TAG}|0`, unterschriften: [{ zone: "u1", name: "Signataire" }] }),
      dok("dok-kw41-gesendet", { baustelle: `${TAG}|0`, zustand: "gesendet" }),
      dok("dok-kw42", { baustelle: `${ANDERE}|0`, sids: ["s-c-0"], zeitraum: { von: "2026-10-12", bis: "2026-10-13" } }),
      dok("dok-kw42-deborde", { sids: null, zeitraum: { von: "2026-10-09", bis: "2026-10-14" } }),
      dok("dok-gemischt", { sids: ["s-a-2", "s-c-0"] }),
      dok("dok-ohne-rien", {}),
    ],
    "state:unterkunft_entscheidungen": { kandidaten: [
      { id: "u1", von: "2026-10-05", bis: "2026-10-10", baustelle: "Bf Testheim" },
      { id: "u2", von: "2026-10-09", bis: "2026-10-14", baustelle: "Bf Testheim" },
      { id: "u3", von: "2026-10-12", bis: "2026-10-16", baustelle: "Bf Testheim" },
    ] },
    "state:unterkunft_zuordnungen": { zuordnungen: [
      { id: "z1", von: "2026-10-05", bis: "2026-10-11", baustelle: "Bf Testheim" },
      { id: "z2", von: "2026-10-05", bis: "2026-10-11", baustelle: "Ailleurs" },
      { id: "z3", von: "2026-09-01", bis: "2026-10-31", baustelle: "Bf Testheim" },
    ] },
    "state:fahrgemeinschaften": { fahrgemeinschaften: [
      { id: "f1", datum: "2026-10-07", baustelle: "Brücke Probe" },
      { id: "f2", datum: "2026-10-07", baustelle: "Ailleurs" },
      { id: "f3", datum: "2026-10-14", baustelle: "Bf Testheim" },
    ] },
    "state:notifv2": [
      { id: "n1", titel: "Schicht", text: "x", ziel: { weekTag: TAG, bi: 0 } },
      { id: "n2", titel: "Woche", text: `Plan ${TAG} geändert`, ziel: { view: "plan" } },
      { id: "n3", titel: "Schicht", text: "x", ziel: { weekTag: ANDERE, bi: 0 } },
      { id: "n4", titel: "TÜV", text: "x", ziel: { view: "fzwartung" } },
    ],
    "state:notifstatus": { "ma:eins": { n1: { g: "t" }, n4: { g: "t" } }, "ma:zwei": { n3: { g: "t" } } },
    "state:material": { bewegungen: [{ baustelle: "Bf Testheim", datum: "2026-10-06" }] },
    "state:lohnklaerung": [{ schicht: "Bf Testheim · 2026-10-05" }],
    "app:stammdaten": { baustellenAdr: { "Bf Testheim": "x" } },
  };
}

const plan = () => kw41Loeschplan({ tag: TAG, werte: welt(), unpack: (w) => w });
const fam = (p, key) => p.familien.find((f) => f.key === key);

describe("① les repères d'une étiquette", () => {
  it("lundi, dimanche, slug et préfixes viennent de l'étiquette elle-même", () => {
    const M = wochenMerkmale(TAG);
    expect(M).toMatchObject({ montag: "2026-10-05", sonntag: "2026-10-11", slug: "05-10-11-10-26", pipe: `${TAG}|`, unterstrich: `${TAG}_` });
  });
  it("une semaine à cheval sur la Saint-Sylvestre place son lundi dans l'année précédente", () => {
    expect(wochenMerkmale("28.12-03.01.27")).toMatchObject({ montag: "2026-12-28", sonntag: "2027-01-03" });
  });
  it("une date se lit en ISO, en JJ.MM.AA et en JJ.MM.AAAA", () => {
    expect(datumIso("2026-10-07T22:00:00.000Z")).toBe("2026-10-07");
    expect(datumIso("07.10.26")).toBe("2026-10-07");
    expect(datumIso("07.10.2026")).toBe("2026-10-07");
    expect(datumIso("n'importe quoi")).toBe("");
  });
  it("une période est dedans, déborde, ou est dehors", () => {
    const M = wochenMerkmale(TAG);
    expect(periodeLage("2026-10-05", "2026-10-11", M)).toBe("innerhalb");
    expect(periodeLage("2026-10-09", "2026-10-14", M)).toBe("ueberlappt");
    expect(periodeLage("2026-10-12", "2026-10-13", M)).toBe("ausserhalb");
    expect(periodeLage("", "", M)).toBe("unbekannt");
  });
});

describe("② la semaine elle-même, et l'autre semaine intacte", () => {
  it("la KW 41 est vidée dans la forme {tag, monday, blocks: []} et ses comptes sont dits", () => {
    const p = plan();
    expect(p.woche).toMatchObject({ kaesten: 2, zeilen: 2, personen: 4, material: 2, sids: 5, titel: 2 });
    const w = fam(p, `plan:week:${TAG}`);
    expect(w.geste).toBe("vider");
    expect(w.neu).toEqual({ tag: TAG, monday: "2026-10-04T22:00:00.000Z", blocks: [] });
  });
  it("aucune famille ne touche la clé de l'autre semaine, et plan:index est gardé", () => {
    const p = plan();
    expect(fam(p, `plan:week:${ANDERE}`)).toBeUndefined();
    expect(fam(p, "plan:index").geste).toBe("behalten");
    expect(zuSchreibende(p).map((f) => f.key)).not.toContain("plan:index");
  });
});

describe("③ les magasins par clé tag_… et tag|… ne perdent que la semaine", () => {
  it("state:conf, state:conf2, state:ist, state:anwesen, state:ln", () => {
    const p = plan();
    expect(fam(p, "state:conf")).toMatchObject({ geste: "entfernen", vorher: 2, entfernt: 1, bleibt: 1 });
    expect(Object.keys(fam(p, "state:conf").neu)).toEqual([`${ANDERE}_person eins`]);
    expect(fam(p, "state:conf2")).toMatchObject({ entfernt: 1, bleibt: 1 });
    expect(fam(p, "state:ist")).toMatchObject({ entfernt: 1, bleibt: 1 });
    expect(fam(p, "state:anwesen")).toMatchObject({ entfernt: 1, bleibt: 0 });
    expect(fam(p, "state:ln")).toMatchObject({ entfernt: 1, bleibt: 1 });
    expect(Object.keys(fam(p, "state:ln").neu)).toEqual([`${ANDERE}|0|1`]);
  });
  it("un magasin vide n'est pas écrit", () => {
    const p = plan();
    expect(fam(p, "state:elkontrolle")).toMatchObject({ geste: "unveraendert", vorher: 0 });
    expect(fam(p, "state:elkontrolle").neu).toBeUndefined();
  });
  it("state:hinweise se résout par l'index de la semaine dans plan:index", () => {
    const p = plan();
    expect(fam(p, "state:hinweise")).toMatchObject({ entfernt: 1, bleibt: 1 });
    expect(fam(p, "state:hinweise").neu).toEqual({ "1_0": "note autre" });
  });
  it("les tickets attribués à un Kasten de la semaine partent, les autres restent", () => {
    expect(fam(plan(), "state:tankbelegzuordnung").neu).toEqual({ t2: { ziele: [{ baustelleKey: `${ANDERE}|0` }] } });
  });
});

describe("④ les listes dont les valeurs nomment la semaine", () => {
  it("warueck, planungsfaelle, lnklaerung, koordination, check-ins, chatindex", () => {
    const p = plan();
    expect(fam(p, "state:warueck").neu).toEqual([{ tag: ANDERE, text: "ok" }]);
    expect(fam(p, "state:planungsfaelle").neu).toEqual([{ tag: ANDERE }]);
    expect(fam(p, "state:lnklaerung").neu).toEqual([{ ref: { weekTag: ANDERE, bi: 0 } }]);
    expect(fam(p, "state:koordination").neu.todos).toEqual([{ refId: `${ANDERE}|0|0` }, { titel: "sans référence" }]);
    expect(fam(p, "state:sonstige_antraege").neu.checkins).toEqual([{ zuweisungRef: `${ANDERE}:0:4:ma-eins` }]);
    expect(fam(p, "state:chatindex").neu).toEqual(["b_12-10-18-10-26_b0", "f_pflicht-x"]);
  });
  it("Kraftstoff : la demande de la semaine part avec sa transaction, son ticket et son mouvement", () => {
    const F = fam(plan(), "state:fuelreq");
    expect(F).toMatchObject({ geste: "entfernen", vorher: 7, entfernt: 4, bleibt: 3 });
    expect(F.neu.anfragen.map((a) => a.id)).toEqual(["a2"]);
    expect(F.neu.transaktionen.map((a) => a.id)).toEqual(["tx2"]);
    expect(F.neu.belege.map((a) => a.id)).toEqual(["b2"]);
    expect(F.neu.bewegungen).toEqual([]);
  });
});

describe("⑤ le LN-Postfach et les Zeitbefunde, par sid", () => {
  it("les attentes et exceptions des Schichten de la semaine partent, l'attente de l'autre semaine reste, la clôture reste", () => {
    const P = fam(plan(), "state:ln_postfach");
    expect(P).toMatchObject({ entfernt: 3, bleibt: 1 });
    expect(P.neu.erwartungen.map((e) => e.id)).toEqual(["e2"]);
    expect(P.neu.ausnahmen).toEqual([]);
    expect(P.neu.kwAbschluesse).toEqual([{ kw: "2026-KW41" }]);
  });
  it("un Zeitbefund part par son sid ou par ort.weekTag ; celui de l'autre semaine reste", () => {
    const Z = fam(plan(), "state:zeitbefunde");
    expect(Object.keys(Z.neu)).toEqual(["zb:s-c-0:p"]);
  });
});

describe("⑥ les documents : nés de la semaine, de la période, signés, envoyés, mixtes", () => {
  it("la lecture d'un document seul", () => {
    const M = wochenMerkmale(TAG); const sids = new Set(["s-a-0", "s-a-1"]);
    expect(dokumentLage(dok("x", { baustelle: `${TAG}|0` }), M, sids).lage).toBe("woche");
    expect(dokumentLage(dok("x", { baustelle: `${ANDERE}|0`, zeitraum: { von: "2026-10-09", bis: "2026-10-14" } }), M, sids).lage).toBe("fremd");
    expect(dokumentLage(dok("x", { sids: ["s-a-0", "zz"] }), M, sids).lage).toBe("gemischt");
    expect(dokumentLage(dok("x", { zeitraum: { von: "2026-10-07", bis: "2026-10-08" } }), M, sids).lage).toBe("woche");
    expect(dokumentGeschuetzt(dok("x", { unterschriften: [{ zone: "u" }] }))).toMatchObject({ unterschrieben: true, geschuetzt: true });
    expect(dokumentGeschuetzt(dok("x", { zustand: "gesendet" }))).toMatchObject({ gesendet: true, geschuetzt: true });
    expect(dokumentGeschuetzt(dok("x", {})).geschuetzt).toBe(false);
  });
  it("trois documents partent ; le signé et l'envoyé sont listés à part et gardés ; l'autre semaine reste", () => {
    const D = fam(plan(), "state:dokumente");
    expect(D).toMatchObject({ geste: "entfernen", vorher: 9, entfernt: 3, bleibt: 6 });
    expect(D.neu.map((d) => d.id)).toEqual(["dok-kw41-signiert", "dok-kw41-gesendet", "dok-kw42", "dok-kw42-deborde", "dok-gemischt", "dok-ohne-rien"]);
    const apart = Object.fromEntries(D.apart.map((a) => [a.id, a.grund]));
    expect(apart["dok-kw41-signiert"]).toMatch(/SIGNÉ/);
    expect(apart["dok-kw41-gesendet"]).toMatch(/ENVOYÉ/);
    expect(apart["dok-kw42-deborde"]).toMatch(/déborde/);
    expect(apart["dok-gemischt"]).toMatch(/autre semaine/);
    expect(apart["dok-kw42"]).toBeUndefined();
  });
  it("avec le oui séparé (--auch-signierte), le signé et l'envoyé partent aussi", () => {
    const D = fam(kw41Loeschplan({ tag: TAG, werte: welt(), unpack: (w) => w, auchSignierte: true }), "state:dokumente");
    expect(D.entfernt).toBe(5);
    expect(D.neu.map((d) => d.id)).toEqual(["dok-kw42", "dok-kw42-deborde", "dok-gemischt", "dok-ohne-rien"]);
  });
});

describe("⑦ Unterkunft, Fahrten, cloches", () => {
  it("un Fall dans la semaine part ; qui déborde ou tombe après reste", () => {
    const U = fam(plan(), "state:unterkunft_entscheidungen");
    expect(U.neu.kandidaten.map((k) => k.id)).toEqual(["u2", "u3"]);
    expect(U.apart.map((a) => a.id)).toEqual(["u2"]);
  });
  it("une réservation de la semaine pour un Kasten de la semaine part ; vers une autre Baustelle, ou qui déborde, reste et se dit", () => {
    const U = fam(plan(), "state:unterkunft_zuordnungen");
    expect(U.neu.zuordnungen.map((k) => k.id)).toEqual(["z2", "z3"]);
    expect(U.apart.map((a) => a.id)).toEqual(["z2", "z3"]);
  });
  it("une Fahrt datée dans la semaine vers un Kasten de la semaine part ; vers ailleurs elle reste et se dit ; l'autre semaine reste", () => {
    const F = fam(plan(), "state:fahrgemeinschaften");
    expect(F.neu.fahrgemeinschaften.map((f) => f.id)).toEqual(["f2", "f3"]);
    expect(F.apart.map((a) => a.id)).toEqual(["f2"]);
  });
  it("les cloches qui visent ou nomment la semaine partent, et leur statut de lecture avec elles", () => {
    const p = plan();
    expect(fam(p, "state:notifv2").neu.map((n) => n.id)).toEqual(["n3", "n4"]);
    expect(fam(p, "state:notifstatus").neu).toEqual({ "ma:eins": { n4: { g: "t" } }, "ma:zwei": { n3: { g: "t" } } });
  });
});

describe("⑧ ce qui est gardé l'est avec son motif, et la liste des clés à lire couvre les clés à écrire", () => {
  it("material, lohnklaerung, stammdaten, chroniques : GARDER, motif écrit", () => {
    const p = plan();
    for (const k of ["state:material", "state:lohnklaerung", "app:stammdaten", "state:eventlog", "plan:index"]) {
      expect(fam(p, k).geste).toBe("behalten");
      expect(fam(p, k).motiv.length).toBeGreaterThan(10);
    }
  });
  it("une chronique passée en taille seule est marquée présente sans être lue", () => {
    const p = kw41Loeschplan({ tag: TAG, werte: welt(), unpack: (w) => w, nurGezaehlt: { "state:eventlog": { laenge: 12345 } } });
    expect(fam(p, "state:eventlog")).toMatchObject({ vorhanden: true, laenge: 12345, geste: "behalten" });
  });
  it("toute clé que le plan écrit est dans la liste des clés à lire", () => {
    const lesen = new Set(zuLesende(TAG));
    for (const f of zuSchreibende(plan())) expect(lesen.has(f.key)).toBe(true);
  });
  it("sans la semaine dans le monde, rien n'est à écrire et rien n'est inventé", () => {
    const w = welt(); delete w[`plan:week:${TAG}`];
    const p = kw41Loeschplan({ tag: TAG, werte: w, unpack: (x) => x });
    expect(fam(p, `plan:week:${TAG}`).vorhanden).toBe(false);
    expect(p.woche.kaesten).toBe(0);
  });
});
