// ============================================================
//  TAGESBERICHT · D3 — LES ÉCRANS DE LA VERTRETUNG (contrat provisoire docs/tagesbericht/D3-VERTRAG-ENTWURF.md).
//   ① la jumelle provisoire du porteur (traegerEntwurf, remplacée par traegerAm de D2) : une règle par cas ;
//   ② la démo D3 (section D3, données inventées) : « Meine Vertretung », le plan, chaque refus nommé ;
//   ③ l'adaptateur : hors démo AUCUNE RPC (serveur D1 non posé) ; la liste blanche de projection ;
//   ④ NON-FUITE des données : ce que reçoit un remplaçant ne porte ni statut, ni quelle, ni id de titulaire ;
//   ⑤ BANC D'ÉCRAN OBLIGATOIRE : aucun libellé de statut d'autrui dans le DOM d'un remplaçant (chaque jour de
//     la démo, chaque rôle), avec son TÉMOIN POSITIF ; le formulaire « Ich bin abwesend » n'a aucun champ de motif ;
//   ⑥ le plan de la GF : ungedeckt en alerte, charge par personne, « Heute vertreten », JosanWahl.
//  Pas de DOM : react-dom/server. Aucun réseau. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ demo: false, rpc: [] }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; } }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => { Z.rpc.push(a); return Promise.resolve({ data: null, error: null }); } } }));

import { traegerEntwurf, vertretungDemoErstellen, werktagPlus, werktage, D3_TEXTE, _vertretungDemoZuruecksetzen } from "../vertretungDemo.js";
import { vertretungQuelle, meineProjizieren, planProjizieren, _bancQuelleSetzen, VERTRETUNG_RPC, NICHT_ANGESCHLOSSEN } from "../vertretungQuelle.js";
import { demoSpeicherErstellen, DEMO_PROFILE, _demoZuruecksetzen } from "../demo.js";
import { STATUS, STATUS_KEYS } from "../konstanten.js";
import { MeineVertretungAnsicht, TEXTE, zeitraumText, meineZeitraum } from "../components/MeineVertretung.jsx";
import { VertretungsplanAnsicht, planZeitraum } from "../components/Vertretungsplan.jsx";
import { berlinTagPlus } from "../../../lib/dates.js";

const HEUTE = "2026-11-25";   // mercredi
const P = DEMO_PROFILE;
const w = (n) => werktagPlus(HEUTE, n);

function welt({ zu = [], weg = {}, inaktiv = [], kann = [] } = {}) {
  return {
    zuordnungen: zu.map(([profil_id, funktion_id, art, rang = null, extra = {}]) => ({ profil_id, funktion_id, art, rang, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert_am: null, ...extra })),
    abwesend: (p, d) => (weg[p] || []).includes(d),
    aktiv: (p) => !inaktiv.includes(p),
    kannNicht: (f, d, p) => kann.some((k) => k[0] === f && k[1] === d && k[2] === p),
  };
}
function demo({ ich = P.anna, leitung = true } = {}) {
  const basis = demoSpeicherErstellen({ heute: HEUTE, ich });
  return { basis, d3: vertretungDemoErstellen({ heute: HEUTE, ich, leitung, basis: () => basis }) };
}
const meine = (d3, von = HEUTE, bis = berlinTagPlus(HEUTE, 28)) => d3.meineLesen({ von, bis });
const tagVon = (m, d) => (m.tage.find((t) => t.datum === d) || { funktionen: [] }).funktionen;

beforeEach(() => { Z.demo = false; Z.rpc = []; _bancQuelleSetzen(null); _demoZuruecksetzen(); _vertretungDemoZuruecksetzen(); });
afterEach(() => { _bancQuelleSetzen(null); });

// ------------------------------------------------------------------ ①
describe("① le porteur effectif (jumelle provisoire de traegerAm, D2)", () => {
  const D = "2026-11-25";
  it("titulaire présent → gehalten, aucun remplaçant appelé", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["b", "f", "vertretung", 1]] }));
    expect(t.art).toBe("gehalten");
    expect(t.traeger).toEqual([{ profil_id: "a", rang: null }]);
  });
  it("titulaire absent → le rang 1 présent", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["c", "f", "vertretung", 2], ["b", "f", "vertretung", 1]], weg: { a: [D] } }));
    expect(t).toMatchObject({ art: "vertreten", traeger: [{ profil_id: "b", rang: 1 }] });
  });
  it("rang 1 lui-même absent → rang 2", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["b", "f", "vertretung", 1], ["c", "f", "vertretung", 2]], weg: { a: [D], b: [D] } }));
    expect(t.traeger[0].profil_id).toBe("c");
  });
  it("« Kann nicht vertreten » → rang suivant, sans motif", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["b", "f", "vertretung", 1], ["c", "f", "vertretung", 2]], weg: { a: [D] }, kann: [["f", D, "b"]] }));
    expect(t.traeger[0].profil_id).toBe("c");
  });
  it("tous absents → ungedeckt", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["b", "f", "vertretung", 1]], weg: { a: [D], b: [D] } }));
    expect(t).toMatchObject({ art: "ungedeckt", traeger: [] });
  });
  it("fonction partagée (Q6) : zu vertreten SEULEMENT si tous les titulaires sont absents", () => {
    const zu = [["a", "f", "haupt"], ["d", "f", "haupt"], ["b", "f", "vertretung", 1]];
    const un = traegerEntwurf("f", D, welt({ zu, weg: { a: [D] } }));
    expect(un).toMatchObject({ art: "gehalten", geteilt: true, traeger: [{ profil_id: "d", rang: null }] });
    expect(traegerEntwurf("f", D, welt({ zu, weg: { a: [D], d: [D] } }))).toMatchObject({ art: "vertreten", traeger: [{ profil_id: "b" }] });
  });
  it("titulaire inactif = absent, et la fonction est signalée « ohne Inhaber »", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt"], ["b", "f", "vertretung", 1]], inaktiv: ["a"] }));
    expect(t).toMatchObject({ art: "vertreten", ohne_inhaber: true });
  });
  it("fonction sans titulaire : porteur = rang 1 ; sans remplaçant : ungedeckt", () => {
    expect(traegerEntwurf("f", D, welt({ zu: [["b", "f", "vertretung", 1]] }))).toMatchObject({ art: "vertreten", ohne_inhaber: true });
    expect(traegerEntwurf("f", D, welt({ zu: [] })).art).toBe("ungedeckt");
  });
  it("une affectation archivée ou hors période ne compte pas", () => {
    const t = traegerEntwurf("f", D, welt({ zu: [["a", "f", "haupt", null, { gueltig_bis: "2026-11-01" }], ["b", "f", "vertretung", 1, { archiviert_am: "2026-11-02" }], ["c", "f", "vertretung", 2]] }));
    expect(t.traeger[0].profil_id).toBe("c");
  });
});

// ------------------------------------------------------------------ ②
describe("② la démo D3 : « Meine Vertretung », le plan, les refus", () => {
  it("Anna : aujourd'hui « zu vertreten » l'Abrechnung (fenêtre de Ben), rang 1, avec l'Übergabe de Ben", () => {
    const m = meine(demo().d3);
    expect(tagVon(m, w(0))).toEqual([{ funktion_id: "abrechnung", name: "Abrechnung", rolle: "zu_vertreten", rang: 1 }]);
    expect(tagVon(m, w(1))[0].rolle).toBe("zu_vertreten");
    expect(m.uebergaben).toHaveLength(1);
    expect(m.uebergaben[0]).toMatchObject({ funktion_id: "abrechnung", von_name: "Ben Bauer" });
    expect(m.uebergaben[0].offene_punkte.length).toBe(2);
  });
  it("un jour où Ben est là : « nicht dran » (rang non appelé)", () => {
    const m = meine(demo().d3);
    expect(tagVon(m, w(2))).toEqual([{ funktion_id: "abrechnung", name: "Abrechnung", rolle: "nicht_dran", rang: 1 }]);
  });
  it("le jour où Anna est elle-même absente : rien chez elle, et dans « Meine Abwesenheiten » l'Abrechnung est ungedeckt", () => {
    const { d3 } = demo();
    const f3 = d3._stand().fenster.find((f) => f.id.endsWith("d3f03"));
    const m = meine(d3);
    expect(tagVon(m, f3.von)).toEqual([]);
    const meinF = m.fenster.find((f) => f.von === f3.von);
    // Anna est titulaire de la Disposition (partagée avec David) : David aussi absent (F4, Ende offen), Ben (rang 1) aussi → ungedeckt
    expect(meinF.vertretung).toEqual([{ funktion_id: "disposition", name: "Disposition", traeger_name: null, rang: null, ungedeckt: true }]);
    // la fenêtre passée F5 (−12 à −11 jours ouvrés) : David portait (co-titulaire présent) — nom seul, jamais d'id
    expect(m.fenster.find((f) => f.id.endsWith("d3f05")).vertretung).toEqual([{ funktion_id: "disposition", name: "Disposition", traeger_name: "David Dietz", rang: null, ungedeckt: false }]);

  });
  it("au retour : la Rückgabe-Notiz de la fenêtre passée (et rien du rapport du remplaçant)", () => {
    const { d3 } = demo();
    const m = d3.meineLesen({ von: berlinTagPlus(HEUTE, -20), bis: HEUTE });
    expect(m.rueckgaben).toHaveLength(1);
    expect(m.rueckgaben[0]).toMatchObject({ funktion_id: "disposition", von_name: "Ben Bauer" });
    expect(Object.keys(m.rueckgaben[0]).sort()).toEqual(["am", "fenster_id", "funktion_id", "id", "name", "notiz", "von_name"]);
  });
  it("le plan (leitung) : Abrechnung ET Disposition ungedeckt le jour F3 ; Verwaltung ungedeckt quand David « kann nicht »", () => {
    const { d3 } = demo();
    const { von, bis } = planZeitraum(HEUTE);
    const plan = d3.planLesen({ von, bis: berlinTagPlus(bis, 14) });
    const f3 = d3._stand().fenster.find((f) => f.id.endsWith("d3f03")).von;
    const zelle = (fid, d) => plan.funktionen.find((f) => f.funktion_id === fid).zellen.find((z) => z.datum === d);
    expect(zelle("abrechnung", w(0))).toMatchObject({ art: "vertreten", traeger: [{ profil_id: P.anna, rang: 1 }] });
    expect(zelle("abrechnung", f3).art).toBe("ungedeckt");
    expect(zelle("disposition", f3).art).toBe("ungedeckt");
    expect(zelle("verwaltung", w(3))).toMatchObject({ art: "vertreten", traeger: [{ profil_id: P.david }] });
    expect(zelle("verwaltung", w(4)).art).toBe("ungedeckt");
    expect(plan.funktionen.find((f) => f.funktion_id === "disposition").geteilt).toBe(true);
    expect(plan.hinweise.filter((h) => h.art === "ungedeckt").map((h) => h.funktion_id).sort()).toEqual(["abrechnung", "disposition", "verwaltung"]);
    expect(plan.hinweise.some((h) => h.art === "ohne_ende" && h.profil_id === P.david)).toBe(true);
  });
  it("la charge = nombre de fonctions portées : Anna porte 2 fonctions aujourd'hui (Disposition + Abrechnung)", () => {
    const { d3 } = demo();
    const plan = d3.planLesen({ von: HEUTE, bis: HEUTE });
    const anna = plan.last.find((p) => p.profil_id === P.anna);
    expect(anna.je_tag).toEqual([{ datum: HEUTE, anzahl: 2 }]);
    expect(plan.last.find((p) => p.profil_id === P.ben).je_tag[0].anzahl).toBe(0);
    expect(plan.last.some((p) => p.profil_id === P.eva)).toBe(false);   // partie : pas de charge
  });
  it("REFUS · le plan sans leitung → 42501", () => {
    expect(demo({ leitung: false }).d3.planLesen({ von: HEUTE, bis: HEUTE })).toEqual({ fehler: D3_TEXTE.nurLeitung, code: "42501" });
  });
  it("REFUS · période invalide ou > 92 jours → 22023", () => {
    const { d3 } = demo();
    expect(d3.meineLesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, 93) }).code).toBe("22023");
    expect(d3.meineLesen({ von: HEUTE, bis: berlinTagPlus(HEUTE, -1) }).code).toBe("22023");
  });
  it("« Ich bin abwesend » : une fenêtre future sans motif ; Anna n'est plus appelée ces jours-là", () => {
    const { d3 } = demo();
    expect(tagVon(meine(d3), w(1))[0].rolle).toBe("zu_vertreten");
    const r = d3.fensterSchreiben({ fenster: { von: w(1), bis: w(1) } });
    expect(r).toMatchObject({ version: 1 });
    expect(tagVon(meine(d3), w(1))).toEqual([]);
    expect(d3._stand().fenster.find((f) => f.id === r.id)).toMatchObject({ profil_id: P.anna, quelle: "selbst", von: w(1), bis: w(1) });
  });
  it("REFUS · un motif (ou toute clé hors von/bis/id/profil_id) → 22023, rien d'écrit", () => {
    const { d3 } = demo();
    const n = d3._stand().fenster.length;
    for (const extra of [{ grund: "x" }, { status: "krank" }, { quelle: "tag" }, { motiv: "y" }]) {
      expect(d3.fensterSchreiben({ fenster: { von: w(1), bis: w(1), ...extra } })).toEqual({ fehler: D3_TEXTE.felder, code: "22023" });
    }
    expect(d3._stand().fenster.length).toBe(n);
  });
  it("REFUS · bis avant von → 22023 ; plus de 400 jours → 22023 ; date invalide → 22023", () => {
    const { d3 } = demo();
    expect(d3.fensterSchreiben({ fenster: { von: w(2), bis: w(1) } })).toEqual({ fehler: D3_TEXTE.bisVorVon, code: "22023" });
    expect(d3.fensterSchreiben({ fenster: { von: w(20), bis: berlinTagPlus(w(20), 401) } })).toEqual({ fehler: D3_TEXTE.zuLang, code: "22023" });
    expect(d3.fensterSchreiben({ fenster: { von: "25.11.2026", bis: null } })).toEqual({ fehler: D3_TEXTE.datum, code: "22023" });
  });
  it("REFUS · la personne ne pose pas dans le passé → 22023 ; la leitung pas plus de 7 jours en arrière → 22023", () => {
    const { d3 } = demo();
    expect(d3.fensterSchreiben({ fenster: { von: berlinTagPlus(HEUTE, -1), bis: HEUTE } })).toEqual({ fehler: D3_TEXTE.abHeute, code: "22023" });
    expect(d3.fensterSchreiben({ fenster: { profil_id: P.carla, von: berlinTagPlus(HEUTE, -8), bis: HEUTE } })).toEqual({ fehler: D3_TEXTE.ruckwirkend, code: "22023" });
    expect(d3.fensterSchreiben({ fenster: { profil_id: P.carla, von: berlinTagPlus(HEUTE, -7), bis: berlinTagPlus(HEUTE, -7) } })).toMatchObject({ version: 1 });
  });
  it("REFUS · chevauchement d'une fenêtre de la même personne → 22023", () => {
    const { d3 } = demo();
    const f3 = d3._stand().fenster.find((f) => f.id.endsWith("d3f03")).von;
    expect(d3.fensterSchreiben({ fenster: { von: f3, bis: f3 } })).toEqual({ fehler: D3_TEXTE.ueberschneidet, code: "22023" });
  });
  it("REFUS · un compte bureau pour un autre → 42501 ; la leitung pour un autre : quelle « leitung »", () => {
    const sans = demo({ leitung: false }).d3;
    expect(sans.fensterSchreiben({ fenster: { profil_id: P.carla, von: w(1), bis: w(1) } })).toEqual({ fehler: D3_TEXTE.nurEigene, code: "42501" });
    const { d3 } = demo();
    const r = d3.fensterSchreiben({ fenster: { profil_id: P.carla, von: HEUTE, bis: HEUTE } });
    expect(d3._stand().fenster.find((f) => f.id === r.id).quelle).toBe("leitung");
  });
  it("REFUS · un compte inactif → 42501 ; version dépassée → 40001 ; fenêtre inconnue → 22023", () => {
    const { d3 } = demo();
    expect(d3.fensterSchreiben({ fenster: { profil_id: P.eva, von: w(1), bis: w(1) } }).code).toBe("42501");
    const r = d3.fensterSchreiben({ fenster: { von: w(12), bis: w(12) } });
    expect(d3.fensterSchreiben({ fenster: { id: r.id, von: w(12), bis: w(13) }, version: 7 })).toEqual({ fehler: D3_TEXTE.version, code: "40001" });
    expect(d3.fensterSchreiben({ fenster: { id: r.id, von: w(12), bis: w(13) }, version: 1 })).toEqual({ id: r.id, version: 2 });
    expect(d3.fensterSchreiben({ fenster: { id: "7b000000-0000-4000-8000-00000000ffff", von: w(12), bis: w(13) }, version: 1 }).code).toBe("22023");
  });
  it("« Kann nicht vertreten » : passe au rang suivant (ici : ungedeckt), « abgemeldet » chez Anna ; « Doch vertreten » reprend", () => {
    const { d3 } = demo();
    expect(d3.kannNicht({ funktion_id: "abrechnung", datum: HEUTE })).toEqual({ ok: true });
    expect(tagVon(meine(d3), HEUTE)[0].rolle).toBe("abgemeldet");
    expect(d3.planLesen({ von: HEUTE, bis: HEUTE }).funktionen.find((f) => f.funktion_id === "abrechnung").zellen[0].art).toBe("ungedeckt");
    expect(d3.kannNicht({ funktion_id: "abrechnung", datum: HEUTE, zurueck: true })).toEqual({ ok: true });
    expect(tagVon(meine(d3), HEUTE)[0].rolle).toBe("zu_vertreten");
  });
  it("REFUS · « Kann nicht » sans être porteur → 22023 ; dans le passé → 22023", () => {
    const { d3 } = demo();
    expect(d3.kannNicht({ funktion_id: "abrechnung", datum: w(2) })).toEqual({ fehler: D3_TEXTE.nichtDran, code: "22023" });
    expect(d3.kannNicht({ funktion_id: "abrechnung", datum: berlinTagPlus(HEUTE, -1) })).toEqual({ fehler: D3_TEXTE.vergangen, code: "22023" });
  });
});

// ------------------------------------------------------------------ ③
describe("③ l'adaptateur : la démo maintenant, AUCUNE RPC tant que D1 n'est pas posé", () => {
  it("hors démo : nichtAngeschlossen pour chaque méthode, et aucun appel au serveur", async () => {
    expect(Object.values(VERTRETUNG_RPC)).toEqual([null, null, null, null]);
    for (const [m, a] of [["meineLesen", { von: HEUTE, bis: HEUTE }], ["planLesen", { von: HEUTE, bis: HEUTE }], ["fensterSchreiben", { fenster: { von: HEUTE, bis: HEUTE } }], ["kannNicht", { funktion_id: "x", datum: HEUTE }]]) {
      expect(await vertretungQuelle[m](a)).toEqual({ fehler: NICHT_ANGESCHLOSSEN, code: null, nichtAngeschlossen: true });
    }
    expect(Z.rpc).toEqual([]);
  });
  it("en démo : la démo répond, projetée ; un refus reste { fehler, code }", async () => {
    Z.demo = true;
    const m = await vertretungQuelle.meineLesen({ von: berlinTagPlus(HEUTE, -1), bis: berlinTagPlus(HEUTE, 20) });
    expect(Array.isArray(m.tage)).toBe(true);
    expect(await vertretungQuelle.meineLesen({ von: "x", bis: "y" })).toMatchObject({ code: "22023" });
    expect(Z.rpc).toEqual([]);
  });
  it("la liste blanche : statut, quelle, id de titulaire, date de pose ne passent jamais (même mis par erreur par la source)", async () => {
    const boese = {
      von: HEUTE, bis: HEUTE, heute: HEUTE, status: "krank", quelle: "tag",
      tage: [{ datum: HEUTE, status: "urlaub", inhaber_id: P.ben, funktionen: [{ funktion_id: "abrechnung", name: "Abrechnung", rolle: "zu_vertreten", rang: 1, status: "krank", inhaber: P.ben, grund: "krank" }, { funktion_id: "y", rolle: "krank" }] }],
      fenster: [{ id: "f", von: HEUTE, bis: null, version: 1, quelle: "tag", erstellt_am: HEUTE, profil_id: P.ben, vertretung: [{ funktion_id: "a", name: "A", traeger_name: "X", rang: 1, ungedeckt: false, status: "frei" }] }],
      uebergaben: [{ id: "u", funktion_id: "a", name: "A", ab: HEUTE, bis: HEUTE, von_name: "Ben Bauer", von_profil: P.ben, notiz: "n", offene_punkte: [{ text: "t", status: "urlaub" }], erstellt_am: HEUTE }],
      rueckgaben: [],
    };
    _bancQuelleSetzen({ meineLesen: () => boese });
    const r = await vertretungQuelle.meineLesen({ von: HEUTE, bis: HEUTE });
    const s = JSON.stringify(r);
    for (const k of [...STATUS_KEYS, "quelle", "erstellt_am", "grund", "inhaber", P.ben]) expect(s.includes(k), k).toBe(false);
    expect(r.tage[0].funktionen).toEqual([{ funktion_id: "abrechnung", name: "Abrechnung", rolle: "zu_vertreten", rang: 1 }]);
    // TÉMOIN POSITIF : sans la projection, la fuite se voit
    expect(JSON.stringify(boese).includes("krank")).toBe(true);
  });
  it("le plan de la leitung : la quelle passe (la leitung la voit), un statut jamais", () => {
    const p = planProjizieren({ tage: [HEUTE], funktionen: [{ funktion_id: "a", name: "A", zellen: [{ datum: HEUTE, art: "vertreten", status: "krank", traeger: [{ profil_id: "p", email: "e", rang: 1, status: "urlaub" }] }] }],
      fenster: [{ id: "f", profil_id: "p", von: HEUTE, bis: null, quelle: "leitung", version: 1, grund: "krank" }], last: [], hinweise: [{ art: "boese" }] });
    expect(p.fenster[0].quelle).toBe("leitung");
    expect(JSON.stringify(p)).not.toMatch(/krank|urlaub|grund|boese/);
    expect(meineProjizieren(null)).toBeNull();
  });
});

// ------------------------------------------------------------------ ④
const VERBOTEN_DATEN = (fremd) => [...STATUS_KEYS, "quelle", "leitung", "selbst", "erstellt", "status", ...fremd];
describe("④ non-fuite des données : ce que reçoit un remplaçant", () => {
  for (const [wer, fremd] of [["anna", [P.ben, P.carla, P.david]], ["david", [P.anna, P.ben, P.carla]], ["ben", [P.anna, P.carla, P.david]]]) {
    it(`${wer} : « Meine Vertretung » sur 92 jours ne contient ni statut, ni quelle, ni id d'une autre personne`, () => {
      const { d3 } = demo({ ich: P[wer] });
      const s = JSON.stringify(d3.meineLesen({ von: berlinTagPlus(HEUTE, -30), bis: berlinTagPlus(HEUTE, 62) }));
      for (const k of VERBOTEN_DATEN(fremd)) expect(s.includes(k), `${wer} : ${k}`).toBe(false);
    });
  }
});

// ------------------------------------------------------------------ ⑤
/** Le détecteur : un libellé de statut (Krank, Urlaub, Frei…) ou une clé, dans le DOM rendu. */
function statusImDom(html) {
  const roh = html.replace(/<[^>]+>/g, " ");
  const funde = [];
  for (const s of STATUS) {
    for (const wort of [s.label, s.key]) {
      const muster = new RegExp(`(^|[^\\p{L}])${wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu");
      if (muster.test(roh) || muster.test(html)) funde.push(wort);
    }
  }
  if (/urlaub|krank/i.test(html)) funde.push("urlaub/krank (Teilwort)");
  return [...new Set(funde)];
}
const ansicht = (props) => renderToStaticMarkup(createElement(MeineVertretungAnsicht, { heute: HEUTE, basisId: "t", ...props }));

describe("⑤ BANC D'ÉCRAN : aucun libellé de statut d'autrui dans le DOM d'un remplaçant", () => {
  it("TÉMOIN POSITIF : le détecteur voit « Krank », « Urlaub », « frei », « Urlaubsantrag »", () => {
    expect(statusImDom("<p>Ben ist Krank</p>")).toContain("Krank");
    expect(statusImDom("<b>wegen Urlaub</b>")).toContain("Urlaub");
    expect(statusImDom("<i data-x=\"frei\">x</i>")).toContain("frei");
    expect(statusImDom("<p>Kein Urlaubsantrag</p>").length).toBeGreaterThan(0);
    expect(statusImDom("<p>Fr 27.11. · Freigabe</p>")).toEqual([]);
  });
  for (const wer of ["anna", "ben", "carla", "david"]) {
    it(`${wer} : chaque jour ouvré de −10 à +30, le DOM de « Meine Vertretung » (formulaire ouvert compris) est sans statut`, () => {
      const { basis, d3 } = demo({ ich: P[wer] });
      const tage = werktage(berlinTagPlus(HEUTE, -10), berlinTagPlus(HEUTE, 30));
      let bloecke = 0;
      for (const d of tage) {
        const { von, bis } = meineZeitraum(d, HEUTE);
        const daten = meineProjizieren(d3.meineLesen({ von, bis }));
        const themen = basis.lesen({ von: d, bis: d }).themen;
        for (const formular of [null, { von: HEUTE, bis: HEUTE, endeOffen: false }]) {
          const html = ansicht({ daten, datum: d, themen, formular });
          expect(statusImDom(html), `${wer} ${d}`).toEqual([]);
          for (const id of Object.values(P).filter((p) => p !== P[wer])) expect(html.includes(id)).toBe(false);
          expect(html).not.toMatch(/quelle|leitung|selbst eingetragen|Grund der|wegen/i);
          bloecke += (html.match(/data-rolle="zu_vertreten"/g) || []).length;
        }
      }
      if (wer === "anna" || wer === "david") expect(bloecke).toBeGreaterThan(0);   // le banc a bien vu des blocs « zu vertreten »
    });
  }
  it("le bloc du jour : « Funktion zu vertreten: Abrechnung », couleur d'information (tb-vertr-block), tâches, Übergabe, « Kann nicht vertreten »", () => {
    const { basis, d3 } = demo();
    const daten = meineProjizieren(meine(d3));
    const html = ansicht({ daten, datum: HEUTE, themen: basis.lesen({ von: HEUTE, bis: HEUTE }).themen });
    expect(html).toContain('class="tb-vertr-block" role="note" data-rolle="zu_vertreten"');
    expect(html).toContain(`${TEXTE.zuVertreten}: Abrechnung`);
    expect(html).toContain("Leistungsnachweise prüfen");
    expect(html).toContain(`${TEXTE.uebergabeVon} Ben Bauer`);
    expect(html).toContain(`data-aktion="kann-nicht"`);
    expect(html).toContain(zeitraumText(w(0), w(1)));
  });
  it("un rang non appelé : bloc REPLIÉ (details sans open) « Vertretung (nicht dran) »", () => {
    const { d3 } = demo();
    const html = ansicht({ daten: meineProjizieren(meine(d3)), datum: w(2) });
    expect(html).toMatch(/<details class="tb-vertr-nichtdran" data-rolle="nicht_dran"><summary class="tb-vertr-summary">Vertretung \(nicht dran\): Abrechnung<\/summary>/);
    expect(html).not.toMatch(/<details[^>]*\sopen/);
    expect(html).not.toContain('data-aktion="kann-nicht"');
  });
  it("un jour passé : pas de « Kann nicht vertreten » ; « abgemeldet » propose « Doch vertreten »", () => {
    const { d3 } = demo();
    const daten = meineProjizieren(d3.meineLesen({ von: berlinTagPlus(HEUTE, -30), bis: berlinTagPlus(HEUTE, 10) }));
    const vorbei = daten.tage.find((t) => t.datum < HEUTE && t.funktionen.some((f) => f.rolle === "zu_vertreten"));
    expect(vorbei).toBeTruthy();
    expect(ansicht({ daten, datum: vorbei.datum })).not.toContain("kann-nicht");
    d3.kannNicht({ funktion_id: "abrechnung", datum: HEUTE });
    expect(ansicht({ daten: meineProjizieren(meine(d3)), datum: HEUTE })).toContain('data-aktion="doch"');
  });
  it("« Ich bin abwesend » : von, bis, « Ende offen » — AUCUN champ de motif, aucune liste de statut", () => {
    const { d3 } = demo();
    const html = ansicht({ daten: meineProjizieren(meine(d3)), datum: HEUTE, formular: { von: HEUTE, bis: HEUTE, endeOffen: false } });
    const namen = [...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    expect(namen).toEqual(["von", "bis", "ende_offen"]);
    expect(html).not.toMatch(/<select|<textarea|role="listbox"/);
    expect(html).toContain(TEXTE.ohneGrund);
    const offen = ansicht({ daten: meineProjizieren(meine(d3)), datum: HEUTE, formular: { von: HEUTE, endeOffen: true } });
    expect([...offen.matchAll(/name="([^"]+)"/g)].map((m) => m[1])).toEqual(["von", "ende_offen"]);
  });
  it("« Meine Abwesenheiten » : qui porte mes fonctions, « noch niemand » en alerte, la Rückgabe-Notiz au retour", () => {
    const { d3 } = demo();
    const daten = meineProjizieren(d3.meineLesen({ von: berlinTagPlus(HEUTE, -20), bis: berlinTagPlus(HEUTE, 28) }));
    const html = ansicht({ daten, datum: HEUTE });
    expect(html).toContain(`class="tb-vertr-luecke">Disposition → ${TEXTE.niemand}`);
    expect(html).toContain('class="tb-vertr-text">Disposition → David Dietz');
    expect(html).toContain(`${TEXTE.rueckgabeVon} Ben Bauer · Disposition`);
  });
  it("serveur non posé : rien n'est rendu ; chargement et refus ont leur ligne", () => {
    expect(ansicht({ daten: null, fehler: { fehler: NICHT_ANGESCHLOSSEN, nichtAngeschlossen: true }, datum: HEUTE })).toBe("");
    expect(ansicht({ daten: null, laedt: true, datum: HEUTE })).toContain('role="status"');
    expect(ansicht({ daten: null, fehler: { fehler: "Keine Berechtigung", code: "42501" }, datum: HEUTE })).toContain('role="alert"');
  });
});

// ------------------------------------------------------------------ ⑥
describe("⑥ le Vertretungsplan de la GF", () => {
  const plan = () => {
    const { d3 } = demo();
    const { von, bis } = planZeitraum(HEUTE);
    return planProjizieren(d3.planLesen({ von, bis }));
  };
  const rendern = (props) => renderToStaticMarkup(createElement(VertretungsplanAnsicht, { heute: HEUTE, basisId: "p", ...props }));
  it("deux semaines, du lundi au vendredi suivant ; une colonne par jour ouvré", () => {
    expect(planZeitraum(HEUTE)).toEqual({ von: "2026-11-23", bis: "2026-12-04" });
    const html = rendern({ daten: plan() });
    expect((html.match(/<th scope="col">/g) || []).length).toBe(2 * (1 + 10));
  });
  it("ungedeckt en alerte (cellule et liste), vertreten avec le rang, gehalten avec le(s) titulaire(s), « geteilt »", () => {
    const html = rendern({ daten: plan() });
    expect(html).toMatch(/class="tb-matrix-zelle tb-vertr-zelle--ungedeckt" data-art="ungedeckt">ungedeckt</);
    expect(html).toMatch(/tb-vertr-zelle--vertreten" data-art="vertreten">↪ Anna \(1\.\)</);
    expect(html).toMatch(/tb-vertr-zelle--gehalten" data-art="gehalten">Anna · David</);
    expect(html).toContain("tb-vertr-hinweis tb-vertr-hinweis--alarm");
    expect(html).toContain(" · geteilt");
    expect(html).toContain("tb-kachel tb-vertr-alarm");
  });
  it("la charge par personne : le nombre de fonctions portées ; ≥ 3 en ambre", () => {
    const p = plan();
    p.last[0].je_tag[0].anzahl = 3;
    const html = rendern({ daten: p });
    expect(html).toContain('class="tb-matrix-zelle tb-vertr-last tb-vertr-last--hoch">3<');
  });
  it("« Heute vertreten » : JosanWahl (jamais <select>), von/bis, sans champ de motif ; le geste pose une fenêtre leitung", async () => {
    const html = rendern({ daten: plan(), formular: { profil_id: "", von: HEUTE, bis: HEUTE } });
    expect(html).not.toMatch(/<select/);
    const form = html.slice(html.indexOf('<form class="tb-vertr-form"'));
    expect([...form.matchAll(/name="([^"]+)"/g)].map((m) => m[1])).toEqual(["von", "bis"]);
    Z.demo = true;
    const r = await vertretungQuelle.fensterSchreiben({ fenster: { profil_id: P.carla, von: HEUTE, bis: HEUTE } });
    expect(r).toMatchObject({ version: 1 });
  });
  it("aucun statut dans le plan non plus (la GF lit le motif ailleurs, jamais dans D)", () => {
    const html = rendern({ daten: plan() });
    expect(statusImDom(html.replace(/Heute vertreten|Heute/g, ""))).toEqual([]);
  });
  it("serveur non posé : une ligne calme", () => {
    expect(rendern({ daten: null, fehler: { nichtAngeschlossen: true } })).toContain("noch nicht angeschlossen");
  });
});
