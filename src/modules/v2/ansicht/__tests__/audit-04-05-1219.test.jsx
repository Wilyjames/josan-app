// ============================================================
//  V2 · C2-AUDIT-04-05 (compte 2, 19.12.2026) — bancs des trois écarts corrigés de l'audit des chapitres 04 et 05.
//  ① concept 5.5 · l'état de travail affiché en permanence (clé concept:v2_audit_04_05_1219 : AUS = à l'octet) ;
//  ② concept 4.1 « Planning » · accord, inscription au plan, confirmation au salarié, résultat ;
//  ③ concept 4.2 N28 · pièce reçue, association confirmée, contrôle, acceptation.
//  Données INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète + tout chemin contenant « lohn » (casse ignorée : LohnAusgleichHinweis.jsx), AVANT toute lecture
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { KopieBand } from "../Teile.jsx";
import { ArbeitsstandMarke } from "../ArbeitsstandMarke.jsx";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { V2_ECRAN_VERGLEICH } from "../schalter.js";
import { V2_AUDIT_04_05, v2Audit0405An, arbeitsstandVon } from "../arbeitsstand.js";
import { ARBEITSSTAENDE } from "../../zeit/vertraege.js";
import { tauschVerlauf, TAUSCH_SCHRITTE } from "../../ausfuehrung/tauschVerlauf.js";
import { tauschStand } from "../../ausfuehrung/wirkung.js";
import { belegStand, BELEG_STUFEN } from "../../dossier/belegStand.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const istPaie = (p) => { const r = (p.startsWith("/") ? path.relative(WURZEL, p) : p).split(path.sep).join("/"); return /lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("① concept 5.5 · l'état de travail affiché en permanence", () => {
  it("clé : absente, « aus », « ja », true → AUS ; seulement « an » → AN", () => {
    for (const v of [undefined, "aus", "ja", true]) { karte(v === undefined ? {} : { [V2_AUDIT_04_05]: v }); expect(v2Audit0405An()).toBe(false); }
    karte({ [V2_AUDIT_04_05]: "an" }); expect(v2Audit0405An()).toBe(true);
  });
  it("clé AUS : la marque ne rend rien, quel que soit l'état (à l'octet) ; Teile.jsx n'est pas touché", () => {
    karte({});
    for (const s of ["kopie", "auto", "real", "entscheidung"]) expect(r(h(ArbeitsstandMarke, { stand: s }))).toBe("");
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/Teile.jsx"), "utf8")).not.toContain("rbeitsstand");
    // zone interdite (lot 9 de la COORDINATION 1) : la marque n'y est pas posée par ce lot
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx"), "utf8")).not.toContain("ArbeitsstandMarke");
  });
  it("clé AUS : l'écran Vergleich ne porte aucune marque d'état de plus", () => {
    karte({ [V2_ECRAN_VERGLEICH]: "an" });
    expect(r(h(V2Vergleich))).not.toContain("data-v2-arbeitsstand");
  });
  it("clé AN : la copie dit « Annahme auf Kopie », à côté du bandeau Kopie inchangé", () => {
    karte({ [V2_AUDIT_04_05]: "an" });
    const html = r(h(ArbeitsstandMarke, { stand: "kopie" }));
    expect(html).toBe('<p class="v2e-chip" role="status" data-v2-arbeitsstand="kopie">Arbeitsstand: Annahme auf Kopie</p>');
    karte({ [V2_AUDIT_04_05]: "an", [V2_ECRAN_VERGLEICH]: "an" });
    const v = r(h(V2Vergleich));
    expect(v).toContain(r(h(KopieBand)) + html);
  });
  it("les trois mots sont ceux du contrat zeit/vertraege.js ; « auto » suit la lecture réelle ; inconnu → null", () => {
    const an = () => true;
    expect(arbeitsstandVon("real", { an }).wort).toBe(ARBEITSSTAENDE.real.wort);
    expect(arbeitsstandVon("entscheidung", { an }).text).toBe("Arbeitsstand: Entscheidung zur Anwendung");
    expect(arbeitsstandVon("auto", { an, echt: true }).stand).toBe("real");
    expect(arbeitsstandVon("auto", { an, echt: false }).stand).toBe("kopie");
    expect(arbeitsstandVon("kopie", { an }).schreibt).toBe(false);
    expect(arbeitsstandVon("quatsch", { an })).toBeNull();
    expect(arbeitsstandVon("kopie", { an: () => false })).toBeNull();
  });
});

describe("② concept 4.1 · Planning : accord, inscription, confirmation au salarié, résultat", () => {
  it("quatre étapes, jamais sautées", () => {
    expect(TAUSCH_SCHRITTE).toEqual(["zustimmung", "eingetragen", "bestaetigt", "ergebnis"]);
    expect(tauschVerlauf({}).schritt).toBe("offen");
    expect(tauschVerlauf({ akzeptiert: true }).schritt).toBe("zustimmung");
    // une confirmation ou un résultat sans inscription ne comptent pas
    const ohnePlan = tauschVerlauf({ akzeptiert: true, bestaetigt: true, geleistet: true });
    expect(ohnePlan.schritt).toBe("zustimmung"); expect(ohnePlan.abschluss).toBe(false);
    expect(tauschVerlauf({ akzeptiert: true, imPlan: true }).text).toBe("Im Plan eingetragen · Bestätigung an die Mitarbeiter offen.");
    expect(tauschVerlauf({ akzeptiert: true, imPlan: true, geleistet: true }).schritt).toBe("eingetragen");
    const offen = tauschVerlauf({ akzeptiert: true, imPlan: true, bestaetigt: true });
    expect([offen.schritt, offen.offen, offen.abschluss]).toEqual(["bestaetigt", "ergebnis", false]);
    const nein = tauschVerlauf({ akzeptiert: true, imPlan: true, bestaetigt: true, geleistet: false });
    expect([nein.schritt, nein.abschluss]).toEqual(["bestaetigt", false]);
    const fertig = tauschVerlauf({ akzeptiert: true, imPlan: true, bestaetigt: true, geleistet: true });
    expect([fertig.schritt, fertig.abschluss, fertig.erreicht]).toEqual(["ergebnis", true, [...TAUSCH_SCHRITTE]]);
  });
  it("plan changé après l'accord : nouvelle vérification (même règle que tauschStand, inchangé)", () => {
    const o = { akzeptiert: true, planVersionBeiAnnahme: "v1", planVersionJetzt: "v2" };
    expect(tauschVerlauf(o).text).toBe(tauschStand(o).text);
    expect(tauschStand({ akzeptiert: true, imPlan: true })).toEqual({ stand: "eingetragen", text: "Im Plan eingetragen.", abschluss: true });
  });
});

describe("③ concept 4.2 N28 · la pièce : reçue, association confirmée, contrôle, acceptation", () => {
  it("quatre états dans l'ordre, jamais sautés", () => {
    expect(BELEG_STUFEN).toEqual(["erhalten", "zugeordnet", "geprueft", "akzeptiert"]);
    expect(belegStand({}).stufe).toBe("fehlt");
    expect(belegStand({ erhalten: true }).stufe).toBe("erhalten");
    // contrôle et acceptation sans association confirmée : rien n'avance
    expect(belegStand({ erhalten: true, pruefung: true, annahme: true }).stufe).toBe("erhalten");
    const z = { engagementId: "E-7", bestaetigt: true };
    expect(belegStand({ erhalten: true, zuordnung: z }).stufe).toBe("zugeordnet");
    expect(belegStand({ erhalten: true, zuordnung: z, annahme: true }).stufe).toBe("zugeordnet");
    expect(belegStand({ erhalten: true, zuordnung: z, pruefung: true }).stufe).toBe("geprueft");
    const a = belegStand({ erhalten: true, zuordnung: z, pruefung: true, annahme: true });
    expect([a.stufe, a.engagementId, a.text]).toEqual(["akzeptiert", "E-7", "Angenommen"]);
    expect(belegStand({ erhalten: true, zuordnung: z, pruefung: false, annahme: true }).stufe).toBe("abgelehnt");
  });
  it("association seulement proposée ou ambiguë : « nicht zugeordnet » avec les candidats, jamais choisi", () => {
    const p = belegStand({ erhalten: true, zuordnung: { engagementId: "E-2", bestaetigt: false }, kandidaten: ["E-1"] });
    expect([p.stufe, p.engagementId, [...p.kandidaten]]).toEqual(["nicht_zugeordnet", null, ["E-1", "E-2"]]);
    expect(p.text).toBe("Beleg erhalten · Zuordnung nicht bestätigt");
  });
});

describe("clé AUS · aucun fichier de l'app n'importe les deux moteurs ; les index aktiviert ne les réexportent pas", () => {
  it("imports", () => {
    const treffer = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (istPaie(p)) continue;   /* PAIE : exclu par son NOM, AVANT stat et lecture */ if (fs.statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n) && !/(tauschVerlauf|belegStand)\.js$/.test(n) && /(tauschVerlauf|belegStand)(\.js)?["']/.test(fs.readFileSync(p, "utf8"))) treffer.push(p); } };
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours n'ouvre AUCUN fichier de paie
    let gelesen;
    try { lauf(path.join(WURZEL, "src")); gelesen = spion.mock.calls.map(([f]) => path.relative(WURZEL, String(f)).split(path.sep).join("/")); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js"]) expect(istPaie(f), f).toBe(true);
    // LISTE EXACTE des importeurs (train 6) : chacun derrière sa propre clé AUS, prouvée à l'octet par son banc
    expect(treffer.map((p) => path.relative(WURZEL, p).split(path.sep).join("/")).sort()).toEqual([
      "src/modules/v2/ansicht/ressourcen/belegSicht.js",   // fe353da0980 : concept:v2_beleg_stand_1220 (AUS = octet), concept l.270
      "src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js",   // 5ecefc1f52b : concept:v2_tausch_verlauf_1220 (AUS), concept l.250
    ]);
  });
});
