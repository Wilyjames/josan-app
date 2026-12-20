// concept 8.1 · concept 8.5 · C2-INVERSE-REEL (I9) — le jumeau inversé et la Strategie GF sur le plan réel déjà lu,
// la nuit la plus tendue proposée comme perturbation du mandat (jamais décidée), montants pour chefin et master seulement.
// ① clé AUS = V2Vergleich identique à l'octet, hôtes inchangés ; ② nuit la plus tendue, cas chiffré (juge injecté) ;
// ③ même calcul avec le vrai juge R-B sur le monde fictif _welt4wochen ; ④ « nicht gelesen » sans plan ; ⑤ montants ;
// ⑥ Strategie réelle (GF seulement) ; ⑦ interface et fiche. Monde ENTIÈREMENT FICTIF (« Testperson NNN »).
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_VERGLEICH } from "../../schalter.js";
import { V2Vergleich } from "../../V2Vergleich.jsx";
import { V2_INVERSE } from "../schalter.js";
import { mitStrategie } from "../StrategieGF.jsx";
import { V2_INVERSE_REEL, betragRolle } from "../reelSchalter.js";
import { InverseEcht, mitInverseEcht } from "../InverseEcht.jsx";
import { zielEcht, strategieReal, wochenGelesen, NICHT_GELADEN } from "../reelWelt.js";
import { angespanntesteNacht } from "../../../ziel/angespannt.js";
import { schichtSegment } from "../../../kern/index.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "9f927aafe1";   // tête de reprise/c2-integration-1219 au départ du lot
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const als = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

const welt = () => welt4Wochen({ wochen: 1 });
const standVon = (w) => ({ weeks: w.wochen, sd: w.stammdaten, verf: null });

describe("concept 8.1 · ① clé AUS = même sortie qu'avant", () => {
  it("V2Vergleich : clé absente ou « aus » → même HTML, pour chaque profil, avec ou sans l'Übung GF", () => {
    for (const d of ["chefin", "master", "disposition", "einsatzleiter", null]) {
      als(d);
      for (const inv of ["aus", "an"]) {
        karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: inv });
        const ohne = r(h(V2Vergleich));
        expect(ohne).not.toMatch(/data-v2-inverse-echt/);
        karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: inv, [V2_INVERSE_REEL]: "aus" });
        expect(r(h(V2Vergleich))).toBe(ohne);
      }
    }
  });
  it("mitStrategie / mitInverseEcht : clé AUS → le même objet (hors GF) ; aucun calcul", () => {
    const el = h("div");
    karte({ [V2_INVERSE]: "an" });
    for (const d of ["disposition", "teamleiter", "mitarbeiter", "lohn", null]) { als(d); expect(mitStrategie(el)).toBe(el); }
    karte({});
    expect(mitInverseEcht(el)).toBe(el);
  });
  it("hôtes : V2Vergleich.jsx inchangé ; StrategieGF.jsx garde son nombre de lignes (deux lignes complétées, aucune ajoutée)", () => {
    // C2-SEUL-RANG (I124) : sur la branche « correctif seul » (pose n 1127c6eda2 + ce lot), la base des hôtes est la pose n de départ.
    const imSeul = (() => { try { execFileSync("git", ["merge-base", "--is-ancestor", "1127c6eda2", "HEAD"], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } })();
    const ref = (p) => (imSeul ? execFileSync("git", ["show", `1127c6eda2:${p}`], { cwd: WURZEL, encoding: "utf8" }) : basis(p));
    // RÉÉPINGLÉ (V2, 19.12) : V2Vergleich.jsx a changé APRÈS ce lot (#160 VGL_CSS, montages C2, fermeture), plus jamais égal à la
    // base de départ. Épinglé sur la réalité : (a) le commit du lot 3809d328b4 ne touche pas V2Vergleich.jsx ; (b) ses octets
    // sont ceux de la prod 0cfa530676 fusionnée dans l'essai d3a0217aac, après C2-AUDIT-RESTE a5ebd876d5 (sha-256 ci-dessous) — tout autre changement est rouge.
    const imLot = execFileSync("git", ["diff", "--name-only", "3809d328b4^", "3809d328b4"], { cwd: WURZEL, encoding: "utf8" }).split("\n");
    expect(imLot).toContain("src/modules/v2/ansicht/inverse/StrategieGF.jsx");
    expect(imLot).not.toContain("src/modules/v2/ansicht/V2Vergleich.jsx");
    // I155 (19.12) : l'ancienne épingle 3247fe62… reste prouvée sur ef2a07438c (prod #160 fusionnée) ; depuis, UN seul changement
    // légitime : 9a95400c91 (fusion C2-AUDIT-RESTE a5ebd876d5, mitBerichtZeile, clé concept:v2_audit_reste_1219 AUS = mêmes lignes,
    // vérifié par le banc « clé absente ou aus → même HTML » ci-dessus). Tout autre changement est rouge.
    const sha = (t) => createHash("sha256").update(t).digest("hex");
    const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8" });
    expect(sha(git("show", "ef2a07438c:src/modules/v2/ansicht/V2Vergleich.jsx"))).toBe("3247fe62cf7cf452b3c7ac115c7ba0f322dd88267e1bae3a188d8be5c7e5e8ad");
    // Retirer exactement l'apport C2-AUDIT-RESTE (l'import et les deux enveloppes) redonne l'épingle 3247fe62… à l'octet.
    const sansBericht = lies("src/modules/v2/ansicht/V2Vergleich.jsx")
      .replace(' import { mitBerichtZeile } from "./berichtZeile.jsx";   /* C2-AUDIT-RESTE : concept 2.4 (concept:v2_audit_reste_1219 ; AUS : les mêmes lignes) */', "")
      .split("mitBerichtZeile(ZEILEN)").join("ZEILEN");
    expect(sha(sansBericht)).toBe("3247fe62cf7cf452b3c7ac115c7ba0f322dd88267e1bae3a188d8be5c7e5e8ad");
    expect(git("log", "--first-parent", "--format=%h", "ef2a07438c..HEAD", "--", "src/modules/v2/ansicht/V2Vergleich.jsx").trim().split("\n").at(-1)).toMatch(/^9a95400c91/);
    expect(sha(lies("src/modules/v2/ansicht/V2Vergleich.jsx"))).toBe("ac705d021a975456421b0ac8a04b7d9117f853c8d234325e7af68d332550d48a");
    const neu = ["   import { knopfGrundRest } from \"../../../../lib/fixKnopfGrundRest1220.js\";   // fix:knopf_grund_rest_1220 (AUS : \u00e0 l'octet)", " title={knopfGrundRest(!r.ab, \"Schon der fr\u00fcheste Termin\")}", " title={knopfGrundRest(r.anzahl <= 1, \"Mindestens eine\")}"].reduce((t, k) => { expect(t.split(k).length - 1).toBe(1); return t.replace(k, ""); }, lies("src/modules/v2/ansicht/inverse/StrategieGF.jsx")).split("\n"),   /* fix:knopf_grund_rest_1220 (c3/rouges-tout1a-1220) : ses 3 compléments nommés, retirés (1 fois chacun) avant le compte */ alt = ref("src/modules/v2/ansicht/inverse/StrategieGF.jsx").split("\n");
    expect(neu.length).toBe(alt.length);
    expect(neu.filter((l, i) => l !== alt[i]).length).toBe(3);
  });
  it("AN : le panneau réel s'ajoute ; plan non chargé → « nicht gelesen » et la GF garde l'Übung", () => {
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE_REEL]: "an" });
    als("disposition");
    const a = r(h(V2Vergleich));
    expect(a).toContain('data-v2-inverse-echt="nicht-gelesen"');
    expect(a).not.toMatch(/data-v2-inverse=""/);
    karte({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE_REEL]: "an", [V2_INVERSE]: "an" });
    als("chefin");
    const b = r(h(V2Vergleich));
    expect(b).toContain('data-v2-inverse-echt="nicht-gelesen"');
    expect(b).toMatch(/data-v2-inverse=""/);   // l'Übung reste quand le plan n'est pas lu
  });
});

// --- ② cas chiffré : trois jours, juge injecté (table fixe)
const p = (id, f) => ({ typ: "person", id, verfuegbar: [], eigenschaften: { funktionen: { [f]: { gueltig: [], offen: [], abgelaufen: [], gesperrt: [] } } } });
const ext = (eng, f, k = 0) => ({ typ: "person", id: `extern:${eng}:${f}:${k}`, verfuegbar: [], eigenschaften: { funktionen: [f], zulaessig: [eng], hebel: "verstaerkung", bestaetigt: false, fiktiv: true } });
const eng = (id, tag, von, bis, posten) => ({ engagementId: id, baustelle: id, segment: schichtSegment(tag, von, bis), posten, teilbar: false, fest: true });
const zustandChiffre = () => ({
  engagements: [
    eng("N14", "2026-12-14", "22:00", "06:00", [{ funktion: "SI", anzahl: 1 }, { funktion: "R", anzahl: 1 }]),
    eng("N15", "2026-12-15", "22:00", "06:00", [{ funktion: "SI", anzahl: 2 }, { funktion: "R", anzahl: 1 }]),
    eng("T16", "2026-12-16", "06:00", "14:00", [{ funktion: "SI", anzahl: 1 }]),
  ],
  ressourcen: [p("p1", "SI"), p("p2", "SI"), p("p3", "R"), p("p4", "SI"), ext("N15", "SI")],
  bestehend: [], quellen: {}, regeln: {},
});
// frei : nuit 14 → SI p1 p2, R p3 ; nuit 15 → SI p1, R p3
const TABELLE = { "2026-12-14|SI": ["p1", "p2"], "2026-12-14|R": ["p3"], "2026-12-15|SI": ["p1"], "2026-12-15|R": ["p3"] };
const stub = { person: (res, e) => { const [, tag, f] = e.engagementId.split(":"); return { ok: (TABELLE[`${tag}|${f}`] || []).includes(res.id), unsicher: true }; } };

describe("concept 8.1 · ② la nuit la plus tendue (cas chiffré)", () => {
  const a = angespanntesteNacht(zustandChiffre(), { von: "2026-12-14", tage: 3, pruefer: stub });
  it("Spielraum = réserve − postes ouverts : nuit 14 → SI 2−0, R 1−0 ; nuit 15 → SI 1−1 = 0 ; nuit 16 → aucune Nachtschicht", () => {
    expect(a.gelesen).toBe(true);
    expect(a.naechte.map((n) => [n.tag, n.spielraum])).toEqual([["2026-12-14", 1], ["2026-12-15", 0], ["2026-12-16", null]]);
    const n15 = a.naechte[1];
    expect(n15.funktionen[0]).toMatchObject({ funktion: "SI", bedarf: 2, offen: 1, reserve: 1, spielraum: 0 });
  });
  it("la nuit retenue est le 15.12, goulot SI ; c'est une PROPOSITION (vorschlag), la Verstärkung de la nuit sagt ab", () => {
    expect(a.angespannt.tag).toBe("2026-12-15");
    expect(a.angespannt.engpass).toBe("SI");
    expect(a.stoerung).toMatchObject({ id: "angespannt:2026-12-15", art: "ausfall", ids: ["extern:N15:SI:0"], vorschlag: true });
    expect(a.stoerung.text).toMatch(/^Vorschlag: /);
    expect(a.text).toMatch(/15\.12\.2026.*Vorschlag, keine Entscheidung\./);
  });
  it("égalité de Spielraum : plus de postes ouverts d'abord, puis la plus tôt", () => {
    const z = zustandChiffre();
    z.ressourcen.push(ext("N14", "SI"));
    const T = { ...TABELLE, "2026-12-14|SI": ["p1"] };   // nuit 14 : SI 1−1 = 0, comme la nuit 15
    const s = { person: (res, e) => { const [, tag, f] = e.engagementId.split(":"); return { ok: (T[`${tag}|${f}`] || []).includes(res.id) }; } };
    expect(angespanntesteNacht(z, { von: "2026-12-14", tage: 3, pruefer: s }).angespannt.tag).toBe("2026-12-14");
  });
  it("sans plan ou sans date : « nicht gelesen » ; sans Nachtschicht : aucune proposition", () => {
    expect(angespanntesteNacht({}, { von: "2026-12-14" })).toMatchObject({ gelesen: false, angespannt: null, stoerung: null });
    expect(angespanntesteNacht(zustandChiffre(), { von: "" }).text).toMatch(/^nicht gelesen/);
    const nurTag = { ...zustandChiffre(), engagements: [zustandChiffre().engagements[2]] };
    const b = angespanntesteNacht(nurTag, { von: "2026-12-16", tage: 1, pruefer: stub });
    expect(b).toMatchObject({ gelesen: true, angespannt: null, stoerung: null });
  });
});

describe("concept 8.1 · ③ sur le plan lu (vrai juge R-B, monde fictif)", () => {
  const w = welt();
  const z = zielEcht(standVon(w), { heute: w.von, rolle: "chefin" });
  it("la semaine est lue, une nuit est proposée et entre dans le mandat ; retirée, plus de perturbation", () => {
    expect(z.gelesen).toBe(true);
    expect(z.nacht.angespannt.tag >= w.von && z.nacht.angespannt.tag <= w.bis).toBe(true);
    expect(z.nacht.stoerung.vorschlag).toBe(true);
    expect(z.vorschlagAktiv).toBe(true);
    expect(z.varianten.length).toBeGreaterThan(0);
    const ohne = zielEcht(standVon(w), { heute: w.von, mitStoerung: false, rolle: "chefin" });
    expect(ohne.vorschlagAktiv).toBe(false);
    expect(ohne.nacht.stoerung).toEqual(z.nacht.stoerung);   // la proposition reste affichée, seulement plus dans le mandat
  });
  it("même entrée → même nuit (stable) ; les nuits sans Schicht (samedi, dimanche) n'ont pas de Spielraum", () => {
    expect(zielEcht(standVon(w), { heute: w.von, rolle: "chefin" }).nacht.angespannt).toEqual(z.nacht.angespannt);
    expect(z.nacht.naechte.slice(5).every((n) => n.spielraum == null)).toBe(true);
  });
  it("les sources non lues sont dites (Qualifikationen, Fahrzeuge…) ; aucun nom ne sort", () => {
    expect(z.quellenFehlen).toEqual(expect.arrayContaining(["Fahrzeuge", "Qualifikationen", "Unterkunft"]));
    expect(JSON.stringify(z)).not.toMatch(/Testperson/);
  });
});

describe("concept 8.1 · ④ rien d'inventé sans plan", () => {
  it("stand absent ou sans semaine → « nicht gelesen », rien n'est calculé", () => {
    for (const s of [null, undefined, {}, { weeks: [] }]) {
      expect(zielEcht(s, { heute: "2026-12-19" })).toMatchObject({ gelesen: false, grund: NICHT_GELADEN });
      expect(strategieReal(s, { heute: "2026-12-19" }).gelesen).toBe(false);
    }
  });
  it("semaines de l'horizon non chargées : listées (« nicht gelesen »)", () => {
    const w = welt();
    expect(wochenGelesen(w.wochen, w.von, 7).fehlt).toEqual([]);
    expect(wochenGelesen(w.wochen, w.von, 30).fehlt).toEqual(["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"]);
  });
});

describe("concept 8.1 · ⑤ montants : chefin et master seulement", () => {
  const w = welt();
  it("disposition : copie sans montant (betraegeVerborgen) ; chefin, master : l'original", () => {
    expect(zielEcht(standVon(w), { heute: w.von, rolle: "disposition" }).betraegeVerborgen).toBe(true);
    for (const x of ["chefin", "master"]) expect(zielEcht(standVon(w), { heute: w.von, rolle: x }).betraegeVerborgen).toBe(false);
  });
  it("betragRolle : chefin/master pris dans l'union des profils du compte, sinon le profil actif", () => {
    expect(betragRolle({ drole: "einsatzleiter", droles: ["einsatzleiter", "chefin"] })).toBe("chefin");
    expect(betragRolle("disposition")).toBe("disposition");
    expect(betragRolle(null)).toBe(null);
  });
});

describe("concept 8.5 · ⑥ Strategie sur le plan réel (GF seulement)", () => {
  const w = welt4Wochen();
  const s = strategieReal(standVon(w), { heute: w.von, horizontTage: 30, funktion: "100" });
  it("Einstellung et Schulung pour la fonction goulot, datées, coût « nicht gemessen » ; location et réorganisation « nicht gelesen »", () => {
    expect(s.gelesen).toBe(true);
    expect(s.funktion).toBe("100");
    expect(s.ergebnis.optionen.map((o) => o.art).sort()).toEqual(["einstellung", "schulung"]);
    expect(s.ergebnis.optionen.every((o) => o.kosten.betrag == null)).toBe(true);
    expect(s.nichtGelesen.join(" ")).toMatch(/Langzeitmiete.*nicht gelesen.*Umorganisation/);
    expect(s.ergebnis.optionen.find((o) => o.art === "einstellung").annahmen.join(" ")).toMatch(/nie zum bestätigten Personal/);
  });
  it("écran : la Strategie réelle n'apparaît que pour la GF", () => {
    const w1 = welt();
    const gf = r(h(InverseEcht, { gf: true, stand: standVon(w1), heute: w1.von, rolle: "chefin" }));
    const dispo = r(h(InverseEcht, { gf: false, stand: standVon(w1), heute: w1.von, rolle: "disposition" }));
    expect(gf).toContain("v2.inverse.echt.strategie");
    expect(dispo).not.toContain("v2.inverse.echt.strategie");
  });
});

describe("concept 8.1 · ⑦ interface et fiche", () => {
  const w = welt();
  const html = r(h(InverseEcht, { gf: true, stand: standVon(w), heute: w.von, rolle: "chefin" }));
  it("proposition visible avec ses deux boutons ; dates JJ.MM.AAAA ; « Std. » ; aucun <select>, aucun nom", () => {
    expect(html).toMatch(/data-nacht="2026-11-2\d"/);
    expect(html).toContain('data-vorschlag="an"');
    expect(html).toContain("Du entscheidest.");
    expect(html).toMatch(/\d{2}\.\d{2}\.2026/);
    expect(html).toMatch(/Std\./);
    expect(html).not.toMatch(/<select|Testperson/);
  });
  it("sources : pas de px sauf 1px, pas de <select>, « Std. » jamais « h »", () => {
    for (const f of ["src/modules/v2/ansicht/inverse/InverseEcht.jsx", "src/modules/v2/ansicht/inverse/reelWelt.js", "src/modules/v2/ansicht/inverse/reelSchalter.js", "src/modules/v2/ziel/angespannt.js"]) {
      const s = lies(f);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
      expect(s).not.toMatch(/<select/);
      expect(s).not.toMatch(/\d\s?h\b/);
    }
  });
  it("la fiche porte Profil (allemand), Empfehlung: an, **Rückweg**, valeurs par défaut sourcées, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-inverse-reel-1219.md");
    expect(f).toMatch(/^\*\*Profil\*\* : .*(Büro|Geschäftsführung)/m);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/^\*\*Rückweg\*\*\s*:\s*\S/m);
    expect(f).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
    expect(f).toMatch(/concept 8\.1/);
  });
});
