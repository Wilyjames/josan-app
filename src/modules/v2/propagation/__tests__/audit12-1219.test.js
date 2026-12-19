// V2 · C2-AUDIT-12 · concept 12.1 · concept 12.2 · concept 12.3 — correctifs de l'audit (docs/plan-1217/audit/AUDIT-12.md).
// Clé concept:v2_audit_12_1219 AUS → sortie identique à signaleBilden (moteur aktiviert inchangé).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { dossiersBilden, signaleBilden, EREIGNISSE } from "../index.js";
import { signalVon } from "../../../signale1216/signalPlan.js";
import {
  V2_AUDIT_12_SCHALTER, audit12An, handelnFuer, empfaengerFuer, wasText, serverId, ereignisseRejeu, dossierAkte,
  abschlussStand, signaleNachAudit12, manuell, HANDELN_SIGNAL, MANUELL,
} from "../audit12.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const AN = { [V2_AUDIT_12_SCHALTER]: "an" };
const SRC = resolve(__dirname, "../../../../..");
const ausfall = { typ: "nicht_verfuegbar", objektRef: "schicht|A", engagementIds: ["A"], frist: 100, kanal: "v2" };
const bilden = (roh) => dossiersBilden({ ereignisse: roh }).dossiers;

describe("clé concept:v2_audit_12_1219 · AUS = identique", () => {
  it("absente, « aus », autre valeur ou carte illisible : AUS", () => {
    for (const k of [null, undefined, {}, { [V2_AUDIT_12_SCHALTER]: "aus" }, { [V2_AUDIT_12_SCHALTER]: true }, "an"]) expect(audit12An(k)).toBe(false);
    expect(audit12An(AN)).toBe(true);
  });
  it("AUS : signaleNachAudit12 rend exactement signaleBilden (mêmes cas que le banc du moteur)", () => {
    const fall = [
      [bilden([ausfall, ausfall]), { jetzt: 200 }],
      [bilden([{ typ: "panne", objektRef: "fz|1", engagementIds: ["B"], frist: 50, aenderung: ["datum"] }]), { jetzt: 10, antworten: {}, erinnerungen: { "dossier:fahrzeug:fz|1": ["r1"] } }],
      [[], { jetzt: 0 }],
    ];
    for (const [d, o] of fall) for (const k of [null, {}, { [V2_AUDIT_12_SCHALTER]: "aus" }]) expect(signaleNachAudit12(d, o, k)).toEqual(signaleBilden(d, o));
  });
  it("seul anschluss/signale.js importe audit12.js (#149(3) 3f95ea3634) ; index.js du moteur ne l'exporte pas", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === "__tests__" || n === "node_modules" ? [] : alle(p)) : (/\.(m?jsx?)$/.test(n) ? [p] : []); });
    const importeure = alle(join(SRC, "src")).filter((f) => !f.endsWith("audit12.js") && /audit12(\.js)?["']/.test(readFileSync(f, "utf8")));
    expect(importeure.map((f) => f.slice(SRC.length).replace(/^\/+/, ""))).toEqual(["src/modules/v2/anschluss/signale.js"]);   // A12-garde (19.12) : l'importeur exact, pas plus
    expect(readFileSync(join(SRC, "src/modules/v2/propagation/index.js"), "utf8")).not.toMatch(/audit12/);
  });
});

describe("concept 12.3 r. 1 · qui doit agir : le porteur du type de signal V2, la direction à l'échéance", () => {
  it("chaque type cité existe dans signalPlan.js et son porteur est dans les profils qui réagissent", () => {
    for (const [id, typ] of Object.entries(HANDELN_SIGNAL)) {
      expect(signalVon(typ), typ).not.toBeNull();
      const def = EREIGNISSE.find((e) => e.id === id);
      expect(def.reagieren, `${id} → ${handelnFuer(id)}`).toContain(handelnFuer(id));
    }
  });
  it("aucun événement du catalogue n'a la direction comme porteur", () => {
    for (const e of EREIGNISSE) expect(["chefin", "master"], e.id).not.toContain(handelnFuer(e.id));
  });
  it("Schicht ohne Besetzung : avant, la GF agissait et l'escalade ne partait jamais ; AN : Einsatzleitung agit, GF informée tout de suite (santé, I94)", () => {
    const d = bilden([ausfall]);
    const vorher = signaleBilden(d, { jetzt: 200 });
    expect(vorher.find((s) => s.handeln === "du").an.profil).toBe("chefin");          // écart constaté
    expect(vorher.some((s) => s.eskalation)).toBe(false);
    const nachher = signaleNachAudit12(d, { jetzt: 200 }, AN);
    // DÉCISION COORD 1 (REPONSES 01:42) : fait de santé → la GF reçoit tout de suite ; la Einsatzleitung agit.
    expect(nachher.map((s) => [s.an.profil, s.handeln])).toEqual([["einsatzleiter", "du"], ["chefin", "einsatzleiter"]]);
    expect(nachher.every((s) => s.eskalation === null)).toBe(true);                    // déjà prévenue : rien à escalader
  });
  it("fait ordinaire (Funktion ungedeckt, GF dans `reagieren`) : la GF reste à l'échéance seulement", () => {
    const d = bilden([{ typ: "verantwortlich_fehlt", objektRef: "funktion|F", engagementIds: ["F"], frist: 100, kanal: "v2" }]);
    expect(d[0].reagieren).toContain("chefin");
    expect(empfaengerFuer(d[0])).not.toContain("chefin");
  });
  it("alerte grave du terrain : Einsatzleitung agit, voie prioritaire gardée, aucun contenu", () => {
    const d = bilden([{ typ: "terrain_alarm", objektRef: "schicht|Z", engagementIds: ["Z"], frist: 10, kanal: "chat" }]);
    const s = signaleNachAudit12(d, { jetzt: 20 }, AN);
    expect(s[0].an.profil).toBe("einsatzleiter");
    expect(s.every((x) => x.kanal === "vorrang" && x.was === "Schicht ohne Besetzung")).toBe(true);
    expect(empfaengerFuer(d[0])[0]).toBe("einsatzleiter");
    expect(empfaengerFuer(d[0])).toContain("chefin");                                  // Arbeitsunfall : GF tout de suite (I94)
  });
});

describe("concept 12.3 r. 1 · ce qui a changé, en allemand", () => {
  it("titre du fait + ce qui a changé ; jamais d'id interne", () => {
    const d = bilden([{ typ: "panne", objektRef: "fz|1", engagementIds: ["B"], frist: 50, aenderung: ["datum"] },
      { typ: "fahrer_fehlt", objektRef: "fz|1", engagementIds: ["B"], frist: 60 }]);
    expect(signaleBilden(d, { jetzt: 0 })[0].was).toBe("panne, fahrer_fehlt");          // écart constaté (LANGUE)
    expect(wasText(d[0])).toBe("Panne am Fahrzeug, Fahrer fällt aus · geändert: Datum");
    expect(signaleNachAudit12(d, { jetzt: 0 }, AN).every((s) => !/_/.test(s.was))).toBe(true);
  });
});

describe("concept 12.2 · rejeu idempotent, un fait = un id serveur", () => {
  it("le même envoi rejoué (reconnexion) ne fait pas « 2 Meldungen » ; deux canaux, si", () => {
    expect(bilden([ausfall, ausfall])[0].ursachen[0].meldungen).toBe(2);              // écart constaté
    expect(bilden(ereignisseRejeu([ausfall, ausfall]))[0].ursachen[0].meldungen).toBe(1);
    expect(bilden(ereignisseRejeu([ausfall, { ...ausfall, kanal: "chat" }]))[0].ursachen[0].meldungen).toBe(2);
    const einmal = signaleNachAudit12(bilden(ereignisseRejeu([ausfall])), { jetzt: 0 }, AN);
    const dreimal = signaleNachAudit12(bilden(ereignisseRejeu([ausfall, ausfall, ausfall])), { jetzt: 0 }, AN);
    expect(dreimal).toEqual(einmal);
  });
  it("Auftrag geändert : l'id suit l'art serveur (sperrpause), comme l'émetteur serveur", () => {
    expect(serverId({ typ: "auftrag_geaendert", id: "ereignis:auftrag_geaendert:projekt:p1", objektArt: "projekt", objektRef: "p1" }))
      .toBe("ereignis:sperrpause:projekt:p1");
    const zwei = ereignisseRejeu([{ typ: "auftrag_geaendert", id: "ereignis:auftrag_geaendert:projekt:p1", objektRef: "p1", kanal: "lesen" },
      { art: "sperrpause", objektArt: "projekt", objektRef: "p1", kanal: "app" }]);
    expect(new Set(zwei.map((e) => e.id)).size).toBe(1);
  });
  it("fiche du dossier : version de chaque objet atteint (sinon « nicht gelesen ») et actions déjà faites", () => {
    const d = dossiersBilden({ ereignisse: [{ typ: "panne", objektRef: "fz|1", engagementIds: ["A"] }],
      zuteilungen: [{ ressourceId: "V1", engagementId: "A" }, { ressourceId: "V1", engagementId: "B" }], ressourceVon: { "fz|1": "V1" } }).dossiers[0];
    const a = dossierAkte(d, { objektVersionen: { "engagement:A": 3 }, aktionen: [{ dossierId: d.id, geste: "ersatz_angefragt", profil: "fuhrpark", zeit: 5 }, { dossierId: "x", geste: "y" }] });
    expect(a.versionen).toEqual([{ objekt: "fahrzeug:fz|1", version: "nicht gelesen" }, { objekt: "engagement:A", version: 3 }, { objekt: "engagement:B", version: "nicht gelesen" }]);
    expect(a.aktionen).toEqual([{ geste: "ersatz_angefragt", profil: "fuhrpark", zeit: 5 }]);
  });
});

describe("concept 12.1 · critère de fin calculé", () => {
  it("ouvert tant que le porteur n'a pas « ergebnisGeprueft » ; un observateur ne ferme rien", () => {
    const d = bilden([ausfall])[0];
    expect(abschlussStand(d, {}).stand).toBe("offen");
    expect(abschlussStand(d, {}).text).toBe("Offen bis: Ersatz bestätigt oder Restfolge vom Verantwortlichen ausdrücklich angenommen");
    expect(abschlussStand(d, { [`${d.id}|chefin`]: { ergebnisGeprueft: true } }).stand).toBe("offen");
    expect(abschlussStand(d, { [`${d.id}|einsatzleiter`]: { ausgefuehrt: true } }).stand).toBe("offen");
    expect(abschlussStand(d, { [`${d.id}|einsatzleiter`]: { ergebnisGeprueft: true } }).stand).toBe("abgeschlossen");
  });
});

describe("Lohn/Projekte manuell · jamais de montant de paie propagé", () => {
  it("dossier Projekte/Geld : aucune escalade automatique", () => {
    expect(MANUELL).toEqual(["anfrage", "auftrag_geaendert", "lv_knapp", "rechnung", "baustellenende"]);
    const d = bilden([{ typ: "lv_knapp", objektRef: "lv|1", engagementIds: ["A"], frist: 1 }]);
    expect(manuell(d[0])).toBe(true);
    expect(signaleNachAudit12(d, { jetzt: 100 }, AN).every((s) => s.eskalation === null)).toBe(true);
  });
  it("aucun champ de montant ni « lohn » dans un signal ; un montant donné à l'entrée ne ressort pas", () => {
    const d = bilden([{ typ: "rechnung", objektRef: "r1", engagementIds: ["A"], betrag: 1234, lohn: 99 }]);
    const s = signaleNachAudit12(d, { jetzt: 0 }, AN);
    expect(JSON.stringify(s)).not.toMatch(/betrag|lohn|1234|€|euro/i);
  });
  it("pur, sans paie, sans ausfuehrung/ (règle 4 de 16.1), même transitivement", () => {
    const r = reinheit(join(SRC, "src/modules/v2/propagation/audit12.js"));
    expect(r.verboten).toEqual([]);
    expect(r.dateien.filter((x) => /(^|\/)lohn|\/woche\.js$|vertretungQuelle|AbwesenheitenView|lohnPruefung|\/ausfuehrung\//.test(x))).toEqual([]);
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
