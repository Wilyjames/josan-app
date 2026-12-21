// ============================================================
//  fix:v2_lage_schnell4_1221 — n°130, 4e lot : MÊMES TEXTES, sans refaire les mêmes calculs. Clé absente / « aus » / « an ».
//   ① offenePosten AN (index) = offenePosten AUS (filtre d'hier), valeur ET ordre des clés : 400 mondes inventés
//      (ids texte et nombre, NaN, zweitfunktion, trous, semaine filtrée ou non), entrée nulle (même erreur), et le
//      vrai `lauf` de la semaine inventée de _echtWelt.js ; v2Lage AN = AUS.
//   ② namenErsetzen AN = AUS : 3 000 textes inventés (Kennungen voisines, préfixes communs, noms qui contiennent une
//      autre Kennung, clés d'Einsatz, uuid, bords de mot), profils bureau / Mitarbeiter / autre, table d'un appelant (jamais
//      gardée, même mutée) ; puis la table de namenTafel (gardée AN) : premier appel et appels gardés = AUS.
//   ③ verdikteMitNamen AN = AUS : raisons répétées, non texte, profils, règle des noms présente ou non.
//   ④ HeuteBuero rendu (SSR) : AN = AUS à l'octet.
//   ⑤ rbPruefer AN (le juge rapide de R-B, concept:v2_perf_1219) = AUS : chaque jugement (personne × Einsatz × poste) sur une
//      semaine dense inventée avec des postes vides ; le jugement gardé (mêmes entrées) suit chaque changement d'entrée
//      (regeln, personnes, zuteilungen) ; puis rahmenTafel et gewinnTafel (Tafel de la Lage) AN = AUS en entier.
//  La preuve sur l'écran entier : lage-schnell4-1221-chromium.test.js. UTC et Berlin. Ni paie ni montant : données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { _laufLeeren, lauf } from "../echt.js";
import { v2Lage } from "../lage.js";
import { offenePosten, V2_PARALLEL, _parallelLeeren } from "../parallel.js";
import { LAGE_SCHNELL4_SCHALTER, lageSchnell4An, offenePostenSchnell } from "../lageSchnell4.js";
import { verdikteMitNamen, kennungErsetzen } from "../../ansicht/terrain/kennungNamen.js";
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { rbPruefer } from "../../ziel/rbPruefer.js";
import { rahmenTafel } from "../../ansicht/tafelZusatz/rahmenTafel.js";
import { gewinnTafel } from "../../ansicht/tafelZusatz/gewinnTafel.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { HeuteBuero } from "../../ansicht/heuteBuero/HeuteBuero.jsx";
import { namenErsetzen, namenTafel, BUERO } from "../namenSicht.js";

const karte = (k) => schalterLeserSetzen(() => k);
const mit = (wert, extra = {}) => karte(wert === undefined ? { ...extra } : { ...extra, [LAGE_SCHNELL4_SCHALTER]: wert });
alsProfil("chefin");
beforeEach(() => { _laufLeeren(); _parallelLeeren(); _appStandLeeren(); karte({}); });
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });

// un générateur pseudo-aléatoire fixe : les mêmes 400 mondes à chaque fois
function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function welt(r) {
  const ids = ["e1", "e2", "e3", 4, 5, "5", NaN, "x"];
  const fk = ["SIPO", "SAKRA", "BüP", "SIPO", NaN, ""];
  const pick = (a) => a[Math.floor(r() * a.length)];
  const bedarfe = Array.from({ length: Math.floor(r() * 12) }, () => ({ engagementId: pick(ids),
    posten: r() < 0.1 ? null : Array.from({ length: Math.floor(r() * 4) }, () => ({ funktion: pick(fk), anzahl: pick([1, 2, 3, "2", 0, -1, null, "x"]) })) }));
  const zuteilungen = Array.from({ length: Math.floor(r() * 25) }, () => ({ engagementId: pick(ids), rolle: pick(fk), zweitfunktion: r() < 0.2 ? pick([true, 1, "ja"]) : pick([false, 0, undefined]) }));
  if (r() < 0.15) delete zuteilungen[Math.floor(r() * zuteilungen.length)];   // un trou
  const woche = r() < 0.5 ? new Set(ids.filter(() => r() < 0.6)) : null;
  return { a: { eingabe: { bedarfe, zuteilungen: r() < 0.05 ? "kaputt" : zuteilungen } }, ...(woche ? { woche } : {}) };
}
const beide = (l) => { mit(undefined); let aus, an, fAus = null, fAn = null; try { aus = offenePosten(l); } catch (e) { fAus = e; } mit("an"); try { an = offenePosten(l); } catch (e) { fAn = e; } return { aus, an, fAus, fAn }; };

describe("① offenePosten : AN = AUS", () => {
  it("clé : fix:v2_lage_schnell4_1221, AN seulement pour « an » ; fiche présente", () => {
    expect(LAGE_SCHNELL4_SCHALTER).toBe("fix:v2_lage_schnell4_1221");
    for (const w of [undefined, "aus", "AN", "", "ein", true]) { mit(w); expect(lageSchnell4An()).toBe(false); }
    mit("an"); expect(lageSchnell4An()).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/fix-v2-lage-schnell4-1221.md"))).toBe(true);
  });
  it("400 mondes inventés : même valeur, même ordre des clés", () => {
    const r = zufall(1221); let offen = 0;
    for (let i = 0; i < 400; i++) {
      const l = welt(r);
      const { aus, an, fAus, fAn } = beide(l);
      expect(fAn, `monde ${i}`).toBe(null); expect(fAus, `monde ${i}`).toBe(null);
      expect(JSON.stringify(an), `monde ${i}`).toBe(JSON.stringify(aus));
      expect(an, `monde ${i}`).toEqual(aus);
      if (aus && aus.summe) offen++;
    }
    expect(offen).toBeGreaterThan(150);   // la scène compte vraiment des postes ouverts
  });
  it("cas limites : sans entrée, entrée nulle dans les zuteilungen (même erreur), aucun poste de la semaine", () => {
    for (const l of [null, undefined, {}, { a: {} }, { a: { eingabe: {} } }, { a: { eingabe: { bedarfe: [] } } }]) { const b = beide(l); expect(b.an).toEqual(b.aus); }
    const kaputt = { a: { eingabe: { bedarfe: [{ engagementId: "e1", posten: [{ funktion: "SIPO", anzahl: 1 }] }], zuteilungen: [null] } } };
    const b = beide(kaputt);
    expect(b.fAus).toBeInstanceOf(TypeError); expect(b.fAn).toBeInstanceOf(TypeError);
    const still = { a: { eingabe: { bedarfe: [{ engagementId: "e1", posten: [{ funktion: "SIPO", anzahl: 1 }] }], zuteilungen: [null] } }, woche: new Set() };
    const c = beide(still); expect(c.fAus).toBe(null); expect(c.fAn).toBe(null); expect(c.an).toEqual(c.aus);
  });
  it("le vrai lauf de la semaine inventée : AN = AUS, et offenePostenSchnell direct = offenePosten AUS", () => {
    const l = lauf(echtStand(), { heute: "2026-12-15" });
    const { aus, an } = beide(l);
    expect(aus && aus.summe).toBeGreaterThan(0);
    expect(an).toEqual(aus); mit(undefined); expect(offenePostenSchnell(l)).toEqual(offenePosten(l));
  });
});

describe("①b v2Lage et ④ HeuteBuero : AN = AUS", () => {
  it("v2Lage (concept:v2_parallel_1218 AN) : même enveloppe", () => {
    const s = echtStand();
    mit(undefined, { [V2_PARALLEL]: "an" }); const aus = v2Lage(s, { heute: "2026-12-15" });
    _laufLeeren(); mit("an", { [V2_PARALLEL]: "an" }); const an = v2Lage(s, { heute: "2026-12-15" });
    expect(aus.parallel.verbraucher[0].v2.gelesen).toBe(true);
    expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
  });
  it("HeuteBuero rendu (SSR) : AN = AUS à l'octet, clé du Worker AN ou non", async () => {
    const KEYS = { "concept:v2_echte_daten_1217": "an", "concept:v2_heute_buero_1219": "an", [V2_PARALLEL]: "an" };
    for (const extra of [{}, { "perf:lauf_worker_1218": "an" }]) {
      const html = (w) => { _laufLeeren(); _appStandLeeren(); mit(w, { ...KEYS, ...extra }); appStandMelden({ ...echtStand() }); return renderToStaticMarkup(h(HeuteBuero)); };
      await Promise.resolve();
      const aus = html(undefined), an = html("an");
      expect(aus).toMatch(/data-heute-buero/);
      expect(an).toBe(aus);
    }
  });
});

describe("② namenErsetzen : AN = AUS", () => {
  const tafel = () => {
    const personen = new Map(), wer = (id, name) => ({ id, name });
    const leute = [["e01", "Anna Berg (erfunden)"], ["e012", "Bert MA-07 (erfunden)"], ["e1x", "Cem e01 (erfunden)"], ["e123456", "Dora (erfunden)"]];
    for (const [id, name] of leute) { personen.set(id, wer(id, name)); personen.set(`name:${name.toLowerCase()}`, wer(id, name)); }
    personen.set("MA-07", wer("e012", "Bert MA-07 (erfunden)")); personen.set("MA-0", wer("e01", "Anna Berg (erfunden)")); personen.set("Anna", wer("e01", "Anna Berg (erfunden)"));
    return { personen, einsaetze: new Map([["KW51-2026|0|1", "Nord, Di 15.12."]]), dinge: new Set(["0b0f1c1e-1111-4222-8333-444455556666"]) };
  };
  const STUECKE = ["e01", "e012", "e1x", "e123456", "MA-07", "MA-0", "MA-07x", "Anna", "Annabell", "name:anna berg (erfunden)", "KW51-2026|0|1", "KW51-2026|9|9",
    "0b0f1c1e-1111-4222-8333-444455556666", "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee", " ", ", ", " · ", "(", ")", "x", "é", "_", "-", "12 Std.", "konflikt mit ", "Ruhezeit", "ü", "\u{1F600}"];
  it("3 000 textes, trois profils, même texte à l'octet ; la même table relue après mutation", () => {
    const r = zufall(4); const t = tafel(); let ersetzt = 0;
    for (let i = 0; i < 3000; i++) {
      const text = Array.from({ length: 1 + Math.floor(r() * 12) }, () => STUECKE[Math.floor(r() * STUECKE.length)]).join("");
      for (const [profil, selbst] of [["chefin", null], ["mitarbeiter", "e01"], ["gast", null]]) {
        mit(undefined); const aus = namenErsetzen(text, t, profil, selbst);
        mit("an"); const an = namenErsetzen(text, t, profil, selbst);
        expect(an, `${i} ${profil} ${text}`).toBe(aus);
        if (aus !== text) ersetzt++;
      }
      if (i === 1500) { t.personen.delete("MA-0"); t.personen.set("Bert", { id: "e012", name: "Bert MA-07 (erfunden)" }); }   // même taille, autres clés : la liste triée est refaite
    }
    expect(ersetzt).toBeGreaterThan(3000);   // la scène remplace vraiment (≈ 4 900 textes changés sur 9 000)
    expect(BUERO).toContain("chefin");
  });
  it("cas limites : texte nul, table absente, table vide, nombre", () => {
    for (const [text, t] of [[null, tafel()], [undefined, tafel()], ["e01", null], ["e01 KW51-2026|0|1", { personen: new Map(), einsaetze: new Map(), dinge: null }], [12345, tafel()]]) {
      mit(undefined); const aus = namenErsetzen(text, t, "chefin"); mit("an"); expect(namenErsetzen(text, t, "chefin")).toBe(aus);
    }
  });
  it("la table de namenTafel (semaine inventée) : AN gardé = AUS, au 1er appel comme aux suivants, trois profils", () => {
    const st = echtStand(); const r = zufall(51);
    mit(undefined); const tAus = namenTafel(st);
    mit("an"); const tAn = namenTafel(st);
    const kenn = [...tAus.personen.keys()], eins = [...tAus.einsaetze.keys()];
    expect(kenn.length).toBeGreaterThan(5); expect(eins.length).toBeGreaterThan(2);
    const stuecke = [...kenn, ...eins, " ", ", ", " mit ", "(", ")", "x", "Ruhezeit", "0b0f1c1e-1111-4222-8333-444455556666"];
    const texte = Array.from({ length: 400 }, () => Array.from({ length: 1 + Math.floor(r() * 8) }, () => stuecke[Math.floor(r() * stuecke.length)]).join(""));
    let ersetzt = 0;
    for (const runde of [1, 2, 3]) for (const text of texte) for (const [profil, selbst] of [["chefin", null], ["mitarbeiter", "e01"], ["mitarbeiter", "e02"], ["gast", null]]) {
      mit(undefined); const aus = namenErsetzen(text, tAus, profil, selbst);
      mit("an"); const an = namenErsetzen(text, tAn, profil, selbst);
      expect(an, `${runde} ${profil} ${selbst} ${text}`).toBe(aus);
      if (runde === 1 && aus !== text) ersetzt++;
    }
    expect(ersetzt).toBeGreaterThan(800);
  });
});

describe("③ verdikteMitNamen : AN = AUS", () => {
  const MA = [{ id: "e01", name: "Anna Berg (erfunden)", kuerzel: "AB" }, { id: "e02", name: "Bert Kurz (erfunden)", kuerzel: "BKZ" }, { id: "e03", name: "Cem (erfunden)" }];
  const regel = (profil) => { const ids = new Set(); return { add: (id) => ids.add(id), karte: () => (profil === "chefin" ? Object.fromEntries([...ids].map((id) => [`mitarbeiter:${id}`, `${id}-Name`])) : {}) }; };
  const GRUENDE = ["Team besetzbar, aber noch zu bestätigen: e01", "Konflikt e02 und name:bert kurz (erfunden)", "BKZ fehlt", "AB, e03 · e01x", "", null, 7, "Ruhezeit e02"];
  it("raisons répétées, non texte, trois profils, règle présente ou non : mêmes verdicts", () => {
    const r = zufall(9);
    const verdikte = Array.from({ length: 300 }, (_, i) => (i % 37 === 0 ? null : i % 41 === 0 ? { id: i } : { id: i, gruende: Array.from({ length: 1 + Math.floor(r() * 4) }, () => GRUENDE[Math.floor(r() * GRUENDE.length)]) }));
    for (const profil of ["chefin", "mitarbeiter", null]) for (const namenRegel of [regel, null]) {
      const o = { profil, mitarbeiter: MA, namenRegel };
      mit(undefined); const aus = verdikteMitNamen(verdikte, o);
      mit("an"); const an = verdikteMitNamen(verdikte, o);
      expect(an).toEqual(aus);
      expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
    }
    mit(undefined); const alle = verdikteMitNamen(verdikte, { profil: "chefin", mitarbeiter: MA, namenRegel: regel }).flatMap((v) => (v && v.gruende) || []).join(" ");
    expect(alle).toMatch(/e01-Name/); expect(alle).toMatch(/e02-Name/);   // la scène remplace vraiment
    for (const w of [undefined, "an"]) { mit(w); expect(verdikteMitNamen(null, {})).toEqual([]); expect(kennungErsetzen("e01", { tafel: new Map([["e01", "e01"]]), wort: () => "X" })).toBe("X"); }
  });
});

describe("⑤ rbPruefer, rahmenTafel, gewinnTafel : AN = AUS", () => {
  // une semaine dense inventée (KW51/2026) : N personnes, K Kästen de jour et de nuit, 4 postes, un poste vide sur 9
  const F = ["SIPO", "SAKRA", "SIPO", "BüP"];
  function dicht(N = 40, K = 16) {
    const MA = Array.from({ length: N }, (_, i) => ({ id: `p${i}`, name: `Person ${i} (erfunden)`, kuerzel: `PE-${i}` }));
    const kasten = (titel, uhr, b0) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })), soll: F.map((f) => ({ funktion: f, anzahl: 1 })),
      pers: F.map((funktion, j) => ({ perDay: Array.from({ length: 7 }, (_, t) => { if ((b0 + j + t) % 9 === 0) return { funktion }; const m = MA[(b0 * 4 + j + t) % N]; return { gemeldet: m.name, maId: m.id, funktion }; }) })) });
    const week = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [...Array.from({ length: K }, (_, b) => kasten(`Baustelle ${b}`, "06:00-14:00", b)), ...Array.from({ length: K >> 1 }, (_, b) => kasten(`Nacht ${b}`, "22:00-06:00", b + 7))] };
    const tage = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
    return { weeks: [week], week, sd: { mitarbeiter: MA }, verf: Object.fromEntries(MA.map((m) => [m.id, Object.fromEntries(tage.map((d) => [d, "ja"]))])), antraege: [], qualis: MA.map((m, i) => ({ maId: m.id, name: `Prüfungsschein ${F[i % 4]}`, ablauf: "2027-06-30" })) };
  }
  const PERF = { "concept:v2_perf_1219": "an" };
  it("chaque jugement de R-B : AN = AUS (concept:v2_perf_1219 AN ; et sans elle, AN ne change rien)", () => {
    const st = dicht();
    for (const extra of [PERF, {}]) {
      const urteile = (w) => {
        mit(w, extra);
        const rz = realZustand({ wochen: st.weeks, stammdaten: st.sd, verf: st.verf, von: "2026-12-15", bis: "2026-12-18" });
        const z = rz.zustand, out = [];
        for (const e of z.engagements) for (const p of e.posten || []) for (const r of z.ressourcen) out.push(JSON.stringify(z.pruefer.person(r, e, { art: "person", funktion: p.funktion, segment: e.segment, engagementId: e.engagementId })));
        return { out, stand: JSON.stringify(z.pruefer.stand) };
      };
      const aus = urteile(undefined), an = urteile("an");
      expect(aus.out.length).toBeGreaterThan(1000);
      expect(aus.out.some((x) => x.includes('"ok":false'))).toBe(true); expect(aus.out.some((x) => x.includes('"ok":true'))).toBe(true);
      expect(an.stand).toBe(aus.stand);
      expect(an.out).toEqual(aus.out);
    }
  });
  it("le jugement gardé (AN) suit chaque entrée : mêmes objets → même jugement ; regeln, personnes ou zuteilungen changés → AUS", () => {
    const st = dicht(24, 8);
    mit(undefined, PERF);
    const z = realZustand({ wochen: st.weeks, stammdaten: st.sd, verf: st.verf, von: "2026-12-15", bis: "2026-12-18", mitRichter: false }).zustand;
    const eng = z.engagements.map((e) => ({ ...e, posten: (e.posten || []).filter((p) => p.anzahl > 0) }));
    const personen = z.ressourcen.filter((r) => r.typ === "person" && !Array.isArray(r.eigenschaften && r.eigenschaften.funktionen));
    const alle = (pr) => eng.flatMap((e) => (e.posten || []).flatMap((p) => personen.map((r) => JSON.stringify(pr.person(r, e, { art: "person", funktion: p.funktion, segment: e.segment, engagementId: e.engagementId })))));
    const quellen = z.quellen || {};
    const faelle = [
      ["base", { engagements: eng, ressourcen: z.ressourcen, zuteilungen: z.bestehend, quellen, regeln: { ruheMinuten: 660 } }],
      ["mêmes objets", { engagements: eng, ressourcen: z.ressourcen, zuteilungen: z.bestehend, quellen, regeln: { ruheMinuten: 660 } }],
      ["repos changé", { engagements: eng, ressourcen: z.ressourcen, zuteilungen: z.bestehend, quellen, regeln: { ruheMinuten: 60 } }],
      ["une personne de moins", { engagements: eng, ressourcen: z.ressourcen.filter((r) => r !== personen[0]), zuteilungen: z.bestehend, quellen, regeln: { ruheMinuten: 660 } }],
      ["plan vide", { engagements: eng, ressourcen: z.ressourcen, zuteilungen: [], quellen, regeln: { ruheMinuten: 660 } }],
      ["retour à la base", { engagements: eng, ressourcen: z.ressourcen, zuteilungen: z.bestehend, quellen, regeln: { ruheMinuten: 660 } }],
    ];
    const ausAlle = faelle.map(([, o]) => { mit(undefined, PERF); const pr = rbPruefer(o); return [alle(pr), JSON.stringify(pr.stand)]; });
    const anAlle = faelle.map(([, o]) => { mit("an", PERF); const pr = rbPruefer(o); return [alle(pr), JSON.stringify(pr.stand)]; });
    faelle.forEach(([name], i) => { expect(anAlle[i][1], name).toBe(ausAlle[i][1]); expect(anAlle[i][0], name).toEqual(ausAlle[i][0]); });
    expect(ausAlle[2][0]).not.toEqual(ausAlle[0][0]); expect(ausAlle[4][0]).not.toEqual(ausAlle[0][0]);   // les entrées changées changent vraiment le jugement
    mit("an", PERF); const a = rbPruefer(faelle[0][1]), b = rbPruefer(faelle[1][1]);
    expect(b.person).toBe(a.person); expect(b.stand).not.toBe(a.stand); expect(b.stand).toEqual(a.stand);   // gardé ; chaque appelant a son `stand`
  });
  it("rahmenTafel et gewinnTafel (le haut de la Tafel de la Lage) : AN = AUS en entier", () => {
    const st = dicht(30, 10);
    const tafeln = (w) => { mit(w, { ...PERF, "concept:v2_reserve_soll_1220": "an", "concept:v2_gewinn_marginal_1220": "an" }); return JSON.stringify([rahmenTafel(st, { heute: "2026-12-16" }), gewinnTafel(st, { heute: "2026-12-16" })]); };
    const aus = tafeln(undefined), an = tafeln("an");
    expect(aus).toMatch(/"gelesen":true/);
    expect(an).toBe(aus);
  }, 120000);
});

