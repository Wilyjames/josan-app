// ============================================================
//  fix:kein_falsches_gruen_1219 (DOSSIER, 19.12.2026, règle du Chef « rien d'inventé », audit FAUX VERTS sur la prod
//  1ec2cda549) — lot A : Tagesberichte (DigZw premium) et Mitteilungen.
//   ① Ziele : Stamm non lu → « Funktionen nicht gelesen », gris ; jamais « Jede Funktion hat ein Ziel » / « Vollständig ».
//   ② Kalender / Berichte : lecture tombée → l'erreur, jamais « Noch keine Berichte im Zeitraum » / « kein Bericht fällig ».
//   ③ Lernvorschläge : Stamm non lu → erreur, jamais « Keine Vorschläge — nichts wiederholt sich gerade ».
//   ④ Mitteilungen : une source non lue → « nicht gelesen » / « mind. n », jamais « 0 warten ».
//   ⑤ clé AUS (absente, « aus », « AN », « true », vide) : digzwLage.js = celui de 1ec2cda549 sur les mêmes entrées ;
//      chaque ligne complétée garde l'expression d'hier derrière keinFalschesGruenAn().
//   ⑥ lot B : Kraftstoff Rückzahlungen (Durchführung non lue ≠ « alles sauber »), Meine Woche (semaine sautée ≠
//      « Keine Woche im Plan »), Heute « Neu in Team » (fil non lu ≠ « Noch keine Nachrichten »), Plan-Wirkung LV
//      (projets non lus ≠ « nicht berührt »), Fahrzeug-Bedarf (Kraftstoff non lu ≠ 0,00 €), Fahrzeug-Akte (Journal (—)).
//   ⑦ chaque fichier touché : même nombre de lignes que 1ec2cda549, chaque ligne changée porte la clé ou sa valeur.
//  Données inventées. Aucun fichier de paie ouvert ni importé (DigZwLage.jsx, qui importe la paie, n'est pas importé).
// ============================================================
import { vorMa3Zeilen } from "../../../__tests__/_ma3-nicht-gelesen-1223.js"; import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { keinFalschesGruenAn, KEIN_FALSCHES_GRUEN_SCHALTER } from "../../../lib/keinFalschesGruen1219.js";
import { zieleLage, kalenderLage, berichteLage } from "../digzwLage.js";
import { LernVorschlaegeAnsicht } from "../components/LernVorschlaege.jsx";
import { NeuInTeam } from "../../maHeute/components/HeuteKarten.jsx";
import { basisOrdner } from "../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)
import { ohneReiterEmoji, reiterKomplementListe } from "../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

import { vorGewollt } from "../../../__tests__/c4-gardes-1223/_gewollt.js";   // C4-GARDES (23.12) : liste fermée des lignes voulues

const WURZEL = path.resolve(__dirname, "../../../..");
const PROD = "1ec2cda549";
const KLAR = "fix:kein_falsches_gruen_1219";
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const auf = (w) => karte(w === undefined ? {} : { [KLAR]: w });
const ohneFn = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "function" ? "ƒ" : v)));

const ZIELE = { quartal: "Q4 2026", funktionsziele: [{ funktion_id: "f1", status: "offen" }], funktionen: [], entwicklung: [], laedt: false, fehler: null };
const GESAMT = { erfasst: 10, soll: 10, offen: 0, ohneZeit: 0, quote: 1, stunden: 80, tageMitZeit: 10 };

describe("fix:kein_falsches_gruen_1219 · lecteur", () => {
  it("seul « an » allume", () => {
    expect(KEIN_FALSCHES_GRUEN_SCHALTER).toBe(KLAR);
    for (const w of AUS_WERTE) { auf(w); expect(keinFalschesGruenAn(), String(w)).toBe(false); }
    karte({ [KLAR]: "an" }); expect(keinFalschesGruenAn()).toBe(true);
  });
});

describe("① Ziele · Stamm non lu", () => {
  it("AN : funktionen null → « Funktionen nicht gelesen », gris, pas « Vollständig »", () => {
    karte({ [KLAR]: "an" });
    const l = zieleLage({ ...ZIELE, funktionen: null });
    expect(l.titel).toBe("Funktionen nicht gelesen");
    expect(l.status).toEqual({ ton: "grau", text: "Noch nichts gemessen" });
    expect(JSON.stringify(ohneFn(l))).not.toMatch(/Jede Funktion hat ein Ziel|Vollständig/);
  });
  it("contre-épreuve : funktionen [] (hier, ce que donnait un Stamm tombé) → « Jede Funktion hat ein Ziel », vert", () => {
    expect(zieleLage(ZIELE).titel).toBe("Jede Funktion hat ein Ziel");
    expect(zieleLage(ZIELE).status.ton).toBe("ok");
  });
  it("ZieleTeam : la liste des Funktionen n'est mise à null que sous la clé", () => {
    const s = lies("src/modules/tagesbericht/components/ZieleTeam.jsx");
    expect(s).toContain("const stammUnbekannt = keinFalschesGruenAn() && (!stamm || !!stammFehler);");
    expect(s).toContain("funktionen: stammUnbekannt ? null : funktionen,");
  });
});

describe("② Kalender / Berichte · lecture tombée", () => {
  it("AN : l'erreur passe, jamais « noch keine Berichte » / « kein Bericht fällig »", () => {
    expect(kalenderLage({ gesamt: null, personen: 3, periode: "KW 51", fehler: "Tagesberichte nicht gelesen: x" })).toEqual({ fehler: "Tagesberichte nicht gelesen: x" });
    expect(berichteLage({ heute: [], personen: 3, fehler: "Berichte von heute nicht gelesen: x" })).toEqual({ fehler: "Berichte von heute nicht gelesen: x" });
  });
  it("TagesberichteTeam : l'erreur n'est passée que sous la clé", () => {
    const s = lies("src/modules/tagesbericht/components/TagesberichteTeam.jsx");
    expect(s).toContain("...(keinFalschesGruenAn() && fehler ? { fehler: `Tagesberichte nicht gelesen: ${fehler}` } : {})");
    expect(s).toContain("...(keinFalschesGruenAn() && heuteR.fehler ? { fehler: `Berichte von heute nicht gelesen: ${heuteR.fehler}` } : {})");
  });
});

describe("③ Lernvorschläge · Stamm non lu", () => {
  it("la vue reçoit l'erreur du Stamm : jamais « Keine Vorschläge »", () => {
    const html = r(h(LernVorschlaegeAnsicht, { vorschlaege: [], fehler: { fehler: "Funktionen nicht gelesen: Lernvorschläge können nicht berechnet werden." } }));
    expect(html).toContain("Funktionen nicht gelesen");
    expect(html).not.toMatch(/Keine Vorschläge/);
    expect(r(h(LernVorschlaegeAnsicht, { vorschlaege: [] }))).toMatch(/Keine Vorschläge/);   // contre-épreuve : hier
  });
  it("LernVorschlaege : l'état du Stamm ne compte que sous la clé", () => {
    const s = lies("src/modules/tagesbericht/components/LernVorschlaege.jsx");
    expect(s).toContain("const stammLage = keinFalschesGruenAn() ? (stammFehler ?");
    expect(s).toContain("laedt={l.laedt || stammLage === \"laedt\"} fehler={l.fehler || (stammLage && stammLage.fehler ? stammLage : null)}");
  });
});

describe("④ Mitteilungen · source non lue", () => {
  it("le compte n'est jamais « 0 » quand une source manque, sous la clé ; sinon le compte d'hier", () => {
    const s = lies("src/modules/mitteilungen/components/MitteilungenZentrale.jsx");
    expect(s).toContain("const teilGelesen = keinFalschesGruenAn() && schlange.ungelesen.length > 0; const gesamtText = teilGelesen ? (zahlen.gesamt ? `mind. ${zahlen.gesamt}` : \"nicht gelesen\") : zahlen.gesamt;");
    expect(s).toContain("kennzahl={{ wert: gesamtText, label: zahlen.gesamt === 1 && !teilGelesen ? \"wartet\" : \"warten\" }} />}");
    expect(s).toContain('const chips = [{ id: "alle", label: "Alle", n: gesamtText }');
  });
});

describe("⑤ clé AUS : digzwLage.js = la prod 1ec2cda549 sur les mêmes entrées", () => {
  it("zieleLage, kalenderLage, berichteLage", async () => {
    const B = basisOrdner(WURZEL);
    const tmp = B.datei("src/modules/tagesbericht/.digzwLage-prod-1219.tmp.js", execFileSync("git", ["show", `${PROD}:src/modules/tagesbericht/digzwLage.js`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      const faelle = [
        ["zieleLage", [ZIELE]], ["zieleLage", [{ ...ZIELE, funktionen: [{ id: "f1" }, { id: "f2" }] }]], ["zieleLage", [{ ...ZIELE, laedt: true }]],
        ["zieleLage", [{ ...ZIELE, fehler: "x" }]], ["zieleLage", [{ ...ZIELE, funktionsziele: [] }]],
        ["kalenderLage", [{ gesamt: null, personen: 2, periode: "KW 51" }, {}]], ["kalenderLage", [{ gesamt: GESAMT, personen: 2, periode: "KW 51" }, { stand: () => {} }]],
        ["berichteLage", [{ heute: [], personen: 2 }, {}]], ["berichteLage", [{ heute: [{ profil_id: "p1", abgegeben: true }], gesehen: new Set(), personen: 2 }, { lesen: () => {} }]],
      ];
      for (const w of AUS_WERTE) {
        auf(w);
        for (const [fn, args] of faelle) expect(ohneFn(await import("../digzwLage.js").then((m) => m[fn](...args))), `${String(w)} · ${fn}`).toEqual(ohneFn(alt[fn](...args)));
      }
    } finally { B.weg(); }
  });
  it("chaque ligne complétée des écrans garde l'expression d'hier quand la clé est AUS", () => {
    karte({});
    expect(keinFalschesGruenAn()).toBe(false);
    // ZieleTeam : stammUnbekannt false → funktionen ; LernVorschlaege : stammLage null → l.laedt / l.fehler ;
    // TagesberichteTeam : {} étalé ; Mitteilungen : teilGelesen false → zahlen.gesamt et le label d'hier.
    const s = lies("src/modules/tagesbericht/components/LernVorschlaege.jsx");
    expect(s).toContain("const stammLage = keinFalschesGruenAn() ? (stammFehler ? { fehler: \"Funktionen nicht gelesen: Lernvorschläge können nicht berechnet werden.\" } : !stamm ? \"laedt\" : null) : null;");
  });
});

describe("⑥ lot B · écrans", () => {
  it("Neu in Team : fil non lu → « Nachrichten nicht gelesen. » ; sans le drapeau, la phrase d'hier", () => {
    const an = r(h(NeuInTeam, { eintraege: [], nichtGelesen: true }));
    expect(an).toContain("Nachrichten nicht gelesen.");
    expect(an).not.toContain("Noch keine Nachrichten.");
    expect(r(h(NeuInTeam, { eintraege: [] }))).toContain("Noch keine Nachrichten.");
    const q = lies("src/modules/maHeute/components/NeuInTeamQuellen.jsx");
    expect(q).toContain("{...(keinFalschesGruenAn() && qs.some((q) => q && q.isError) ? { nichtGelesen: true } : {})} />;");
  });
  it("Rückzahlungen : Durchführung non lue → plus de « alles sauber » (sous la clé) ; le Leitstand épinglé n'est pas touché", () => {
    expect(vorGewollt("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", ohneReiterEmoji(lies("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"), "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"))).toBe(execFileSync("git", ["show", `${PROD}:src/modules/kraftstoff/components/KraftstoffLeitstand.jsx`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8"));
    const z = vorMa3Zeilen("LeitstandRueckzahlungen.jsx", lies("src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx"));
    expect(z).toContain("const durchUngelesen = keinFalschesGruenAn() && ((st) => ");
    expect(z).not.toMatch(/useQuery\(/);
    expect(z).toContain('{durchUngelesen && !faelle.length && <div className="hint" data-anker="kraftstoff.rueck-nicht-gelesen"');
    expect(z).toContain('{!durchUngelesen && !faelle.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Kein offener Fall — alles sauber.")}</span></div>}');
  });
  it("Meine Woche : une semaine sautée et rien trouvé → erreur (« konnte nicht geladen werden »), sous la clé", () => {
    const s = lies("src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx");
    expect(s).toContain("let gelesen; versucht += 1;");
    expect(s).toContain("gelesenZahl += 1; if (gelesen && wochenTage(gelesen).includes(heute)) return gelesen;");
    expect(s).toContain('if (versucht > gelesenZahl && keinFalschesGruenAn()) throw new Error("Woche nicht lesbar"); return null;');
  });
  it("Plan-Wirkung : projets non lus → LV « nicht gelesen », jamais « nicht berührt »", async () => {
    const m = await import("../../einsatzsteuerung/planWirkung/PlanWirkungBand.jsx");
    expect(Array.isArray(m.PROJEKTE_NICHT_GELESEN) && m.PROJEKTE_NICHT_GELESEN.length === 0 && Object.isFrozen(m.PROJEKTE_NICHT_GELESEN)).toBe(true);
    const s = lies("src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx");
    expect(s).toContain("if (q.isError) return keinFalschesGruenAn() ? PROJEKTE_NICHT_GELESEN : [];");
    expect(s).toContain('lv: projekte === PROJEKTE_NICHT_GELESEN ? tt("nicht gelesen") : !w.lv.gelesen ? tt("wird gelesen")');
  });
  it("Fuhrpark : Kraftstoff non lu ≠ 0,00 € ; Journal illisible ≠ (0)", () => {
    expect(lies("src/modules/fuhrpark/components/FahrzeugBedarf.jsx")).toContain('<b>{keinFalschesGruenAn() && lt && lt.gelesen === false ? (lt.laedt ? "…" : tt("nicht gelesen")) : geld(r.kosten.kraftstoff)}</b>');
    expect(lies("src/modules/fuhrpark/components/FahrzeugAkte.jsx")).toContain('({q.isError && keinFalschesGruenAn() ? "—" : alle && alle.unvollstaendig && dossierAuditAn() ? (liste.length ? `${tt("mind.")} ${liste.length}` : "—") : liste.length})');   // dossier_audit_1219 : l'expression du lot B reste en tête
  });
});

// CSS-BUERO (25.12) : une adresse qui répète le nom de la Baustelle ne s'écrit qu'une fois, avec ou sans clé.
// A4 (23.12) : ressourcen:zuweisen_ab_heute_1223 — deux compléments nommés de FahrzeugBedarf.jsx, retirés mot pour mot avant la comparaison.
import { ohneUngelesen } from "../../../__tests__/_ohneUngelesen1223.js";   // A4 23.12
// 25.12 (Ordre du Chef) : die gewählte Woche im Fahrzeugbedarf, wortgleich zurückgenommen vor dem Vergleich.
const WOCHE_1225 = [
  ["FahrzeugBedarf({ kopf = null, fp: fpRoh", "FahrzeugBedarf({ fp: fpRoh"],
  ["  const andere = kopf && kopf.andere ? kopf.montag : \"\"; const wochen = useMemo(() => bedarfWochen(heute || (andere ? new Date(`${andere}T12:00:00`) : new Date())), [heute, andere]);   // 25.12 : die gewählte Woche und die nächste", "  const wochen = useMemo(() => bedarfWochen(heute || new Date()), [heute]);"],
  ["<WochenRueckblick andere={andere} ", "<WochenRueckblick "],
  ["WochenRueckblick({ andere = \"\", wochen", "WochenRueckblick({ wochen"],
  ["  const laufend = bedarfWochen(new Date())[0]; return wochen.map((m, j) => { const i = !andere ? j : m > laufend ? 1 : 0;   // 1 : die Woche kommt noch (Vorschau)", "  return wochen.map((m, i) => {"],
];
const ohneAbHeute = (voll) => ((roh) => [' import { abHeute } from "../../../lib/abHeute1223.js";', " const b = abHeute(roh);   // ressourcen:zuweisen_ab_heute_1223 (AUS : l'objet reçu)",
  " && r.adresse !== ort.baustelle"].reduce((t, k) => t.split(k).join(""), ohneUngelesen(roh)).replace("const zuordnen = async (roh, v) => {", "const zuordnen = async (b, v) => {").replace("fp.zuordnungen || [], protokolle: fp.protokolle || [], fuehrerscheine", "fp.zuordnungen || [], fuehrerscheine").replace("fp.zuordnungen, fp.protokolle, fp.fuehrerscheine]", "fp.zuordnungen, fp.fuehrerscheine]").replace(' import { platzAn } from "../../gemeinsam/platz1223.js"; import { Erklaerung } from "../../gemeinsam/Platz1223.jsx";', "").replace("setNurOffen] = useState(() => platzAn());", "setNurOffen] = useState(false);").replace("<Erklaerung>", "").replace("</Erklaerung>", ""))(WOCHE_1225.reduce((t, [a, b]) => t.replace(a, () => b), voll));   // ressourcen:platz_1223 ; les deux d'avant derniers : voiture pas encore rendue après un départ
// A4 (23.12) : FahrzeugAkte.jsx — l'affectation à durée limitée se lit dans la fiche ; quatre compléments nommés, remis mot pour mot avant la comparaison.
const ohneBefristet = (s) => [["\n@media (min-width:80rem){html[data-wpl-lade-seite] .pwb.pwb{left:calc(50vw - 5rem);width:min(47.5rem,100vw - 46rem)}}", ""],   // Z3 (25.12) : 4a1f2f8b289, « Wirkung » steht neben ihrem Fenster ; eine Zeile Aussehen, mot pour mot
  ["import { berlinTag, heuteIso } from", "import { berlinTag } from"], [", befristetZugeordnet } from", " } from"], [" const befristet = befristetZugeordnet(fp.zuordnungen, f, heuteIso());   // A4 23.12", ""],
  [' : befristet ? tt("kein fester Fahrer") : tt("frei")}</b>{befristet && <small>{tt("bis")} {datumDe(befristet.bis)}: {befristet.name || maName(befristet.maId) || tt("eine Person")}</small>}</div>', ' : tt("frei")}</b></div>'],
  // 24.12.2026 (C4, tranché par COORD4) : « + 68 » seul ne dit pas de quoi il parle ; la ligne dit « + 68 weitere », avec ou sans clé.
  ['{abweichungen.length - 8} {tt("weitere")}</div>', '{abweichungen.length - 8}</div>']].reduce((t, [a, b]) => t.replace(a, () => b), s);
describe("⑦ clé AUS · chaque fichier touché, ligne à ligne contre 1ec2cda549", () => {
  const DATEIEN = [
    "src/modules/tagesbericht/components/ZieleTeam.jsx", "src/modules/tagesbericht/components/LernVorschlaege.jsx",
    "src/modules/tagesbericht/components/TagesberichteTeam.jsx", "src/modules/tagesbericht/digzwLage.js",
    "src/modules/mitteilungen/components/MitteilungenZentrale.jsx",
    "src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx",
    "src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx", "src/modules/maHeute/components/NeuInTeamQuellen.jsx",
    "src/modules/maHeute/components/HeuteKarten.jsx", "src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx",
    "src/modules/fuhrpark/components/FahrzeugBedarf.jsx", "src/modules/fuhrpark/components/FahrzeugAkte.jsx",
  ];
  // une ligne changée porte la clé, ou la valeur que seule la clé allume (false / null / [] sous AUS).
  const TRAEGER = /keinFalschesGruen|dossierAudit|PROJEKTE_NICHT_GELESEN|durchUngelesen|nichtGelesen|versucht|gelesenZahl|stammUnbekannt|stammLage|teilGelesen|gesamtText|ohne === null|funktionen === null|fehler|nachPlanspielAn|A1 23\.12 : (?:49|55)|usePrivatFaeden|nurLesen = false|abteilungen: abt, privat,|einer Funktion an 2 Tagen in 4 Wochen wiederkehren/;   // A5 lot 2 : les messages privés dans « Neu in Team » (trois lignes, sans clé) ; A1 : la bande « Wirkung » passe sous les fenêtres · Z4 (23.12) : l'onglet « Abläufe » sous zwilling:nach_planspiel_1223 (AUS : l'écran d'hier) · f4205675b77 (24.12) : la phrase dit « an 2 Tagen », le seuil réel depuis ce jour
  for (const d of DATEIEN) it(d, () => {
    const alt = execFileSync("git", ["show", `${PROD}:${d}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8").split("\n");
    const neu = ohneBefristet(ohneAbHeute(vorGewollt(d, vorMa3Zeilen(d, lies(d))))).split("\n");
    expect(neu.length).toBe(alt.length);
    const anders = neu.map((l, i) => [i + 1, l, alt[i]]).filter(([, l, a]) => l !== a);
    expect(anders.length).toBeGreaterThan(0);
    for (const [n, l] of anders) expect(TRAEGER.test(l), `${d}:${n}`).toBe(true);
  });
});
