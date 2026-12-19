// ============================================================
//  V2 · AUDIT 10.4 (C2-AUDIT-10-4, lot F35) — bancs ciblés SEULEMENT sur les écarts corrigés par l'audit du §10.4 :
//   E-1 OUBLI  objectif du jour absent du premier écran ;
//   E-2 MANQUE trois actions prioritaires sans les étapes et ordres attribués ;
//   E-3 ERREUR « Heute keine eigenen Schritte oder Aufträge offen » compté sur les seules actions V2 ;
//   E-4 ERREUR « Wo werde ich gebraucht? » vers « Im Blick behalten ».
//  + clé AUS = app identique (relais), gardes (mz/** et épinglés intouchés, textes, fiche).
//  Données INVENTÉES (copie 17.2 de V2-MZ, Ziele et étapes fictifs). À lancer seul, --maxWorkers=1, TZ=UTC puis Europe/Berlin.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_AUDIT_104, v2Audit104An } from "../schalter.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../../ansicht/mz/modell.js";
import { tagesziel, ersterSchirm, PRIO_MAX } from "../erster.js";
import { HeuteZuerstBlock, mitAudit104 } from "../HeuteZuerst.jsx";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const HEUTE = "2026-12-14";
const MZ = (profile) => mzModell({ profile, verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: HEUTE });
const ZIELE = [
  { id: "z1", periode: "tag", datum: "2026-12-14T07:00:00Z", rolle: "einsatzleiter", titel: "KW 51 vollständig bestätigt", status: "offen" },
  { id: "z2", periode: "tag", datum: "2026-12-14T07:00:00Z", rolle: "fuhrpark", titel: "Alle Fahrzeuge zugeordnet", status: "offen" },
  { id: "z3", periode: "tag", datum: "2026-12-13T07:00:00Z", rolle: "einsatzleiter", titel: "Gestern", status: "erreicht" },
  { id: "z4", periode: "woche", datum: "2026-12-14T07:00:00Z", rolle: "einsatzleiter", titel: "Wochenziel", status: "offen" },
];
const DATEN = {
  heute: HEUTE,
  schritte: [
    { aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-13" },
    { aufgabe_id: "s2", titel: "Liste schicken", funktion: "Einsatzleitung", frist: "2026-12-17" },
  ],
  auftraege: [
    { id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-14" },
    { id: "a2", titel: "Schon übernommen", funktion: "Einsatzleitung", frist: "2026-12-14", empfang: { art: "uebernommen" } },
  ],
};

describe("concept 10.4 · E-1 l'objectif du jour (OUBLI)", () => {
  it("le Tagesziel du profil pour aujourd'hui, jamais celui d'un autre, ni d'hier, ni de la semaine", () => {
    const z = tagesziel({ ziele: ZIELE, drole: "einsatzleiter", heute: HEUTE });
    expect(z.text).toBe("Ziel heute: KW 51 vollständig bestätigt");
    expect(z.ziele.map((x) => x.id)).toEqual(["z1"]);
    expect(z.ziele[0].stand).toBe("offen");
  });
  it("aucun Ziel → « Kein Tagesziel für dich gesetzt » ; lecture tombée → « nicht gelesen », jamais « kein »", () => {
    expect(tagesziel({ ziele: ZIELE, drole: "qm", heute: HEUTE }).text).toBe("Kein Tagesziel für dich gesetzt");
    expect(tagesziel({ ziele: null, drole: "qm", heute: HEUTE }).text).toBe("Tagesziel: nicht gelesen");
    expect(tagesziel({ ziele: ZIELE, leseFehler: true, drole: "einsatzleiter", heute: HEUTE }).text).toBe("Tagesziel: nicht gelesen");
  });
  it("« Gesamtes Dispo-Personal » (an: dispo) vise chaque profil", () => {
    expect(tagesziel({ ziele: [{ id: "d", periode: "tag", datum: "2026-12-14T08:00:00Z", an: "dispo", titel: "Alle", status: "offen" }], drole: "material", heute: HEUTE }).text).toBe("Ziel heute: Alle");
  });
});

describe("concept 10.4 · E-2 trois actions prioritaires sur tout ce qui revient au profil (MANQUE)", () => {
  it("actions V2 + étapes + ordres attribués réunis ; l'ordre déjà übernommen n'est plus une action", () => {
    const s = ersterSchirm({ mz: MZ(["einsatzleiter"]), daten: DATEN, heute: HEUTE, gemeinsam: 356 });
    expect(s.zahl.schritte).toBe(2);
    expect(s.zahl.auftraege).toBe(1);
    expect(s.zahl.v2).toBeGreaterThan(0);
    expect(s.eigene).toBe(s.zahl.v2 + 3);
  });
  it("au plus trois en tête ; l'urgente (échéance passée ou aujourd'hui) garde sa place au-delà ; le reste compté", () => {
    const viele = { ...DATEN, schritte: Array.from({ length: 6 }, (_, i) => ({ aufgabe_id: `x${i}`, titel: `Alt ${i}`, frist: "2026-12-10" })) };
    const s = ersterSchirm({ mz: MZ(["qm"]), daten: viele, heute: HEUTE, gemeinsam: 0 });
    expect(s.prioritaer.length).toBe(7);   // 6 étapes en retard + 1 ordre du jour : toutes urgentes
    expect(s.prioritaer.every((a) => a.dringend)).toBe(true);
    const ruhig = { schritte: Array.from({ length: 5 }, (_, i) => ({ aufgabe_id: `y${i}`, titel: `Später ${i}`, frist: "2026-12-20" })), auftraege: [] };
    const t = ersterSchirm({ mz: MZ(["qm"]), daten: ruhig, heute: HEUTE, gemeinsam: 0 });
    expect(t.prioritaer.length).toBe(PRIO_MAX);
    expect(t.weitere).toBe(2);
  });
  it("chaque action dit son échéance et son résultat attendu ; l'étape en retard vient en premier", () => {
    const s = ersterSchirm({ mz: MZ(["qm"]), daten: DATEN, heute: HEUTE, gemeinsam: 1 });
    expect(s.prioritaer[0]).toMatchObject({ art: "schritt", titel: "Bericht prüfen", fristText: "Frist 13.12.", ergebnis: "Schritt erledigt gemeldet", ueberfaellig: true });
    expect(s.prioritaer[1]).toMatchObject({ art: "auftrag", fristText: "Frist 14.12.", ergebnis: "Auftrag übernommen", dringend: true });
  });
});

describe("concept 10.4 / 10.2 · E-3 la ligne du profil compte étapes et ordres (ERREUR)", () => {
  it("aucune action V2 mais une étape ouverte → jamais « Heute keine eigenen Schritte oder Aufträge offen »", () => {
    const s = ersterSchirm({ mz: MZ(["qm"]), daten: { schritte: [{ aufgabe_id: "s", titel: "x", frist: "2026-12-20" }], auftraege: [] }, heute: HEUTE, gemeinsam: 356 });
    expect(MZ(["qm"]).eigene).toBe(0);   // ce que la ligne V2-MZ comptait
    expect(s.satz).toBe("1 eigener Schritt heute offen");
  });
  it("zéro réel : « Heute keine eigenen Schritte oder Aufträge offen · 356 Punkte in der gemeinsamen Liste », jamais additionnés", () => {
    const s = ersterSchirm({ mz: MZ(["qm"]), daten: { schritte: [], auftraege: [] }, heute: HEUTE, gemeinsam: 356 });
    expect(s.satz).toBe("Heute keine eigenen Schritte oder Aufträge offen");
    expect(s.listeTxt).toBe("356 Punkte in der gemeinsamen Liste");
    expect(s.eigene).toBe(0);
  });
  it("étapes non lues, ou écran tombé → « Eigene Aufgaben noch nicht vollständig geprüft » + « Erneut prüfen »", () => {
    for (const daten of [{ schritte_gelesen: false, auftraege: [] }, { fehler: "nicht gelesen" }, null]) {
      const s = ersterSchirm({ mz: MZ(["qm"]), daten, heute: HEUTE, gemeinsam: null });
      expect(s.satz).toBe("Eigene Aufgaben noch nicht vollständig geprüft");
      expect(s.aktion).toBe("Erneut prüfen");
      expect(s.listeTxt).toBe("gemeinsame Liste nicht gelesen");
    }
  });
});

describe("concept 10.2 · E-4 « Wo werde ich gebraucht? » ne mène jamais à « Im Blick behalten » (ERREUR)", () => {
  it("zéro réel avec des points « Im Blick » → la liste commune, pas v2.mz.blick", () => {
    const mz = MZ(["qm"]);
    expect(mz.imBlick.length).toBeGreaterThan(0);
    const s = ersterSchirm({ mz, daten: { schritte: [], auftraege: [] }, heute: HEUTE, gemeinsam: 3 });
    expect(s.aktion).toBe("Wo werde ich gebraucht?");
    expect(s.gebraucht).toBe("zwilling.gemeinsame-liste");
  });
  it("des tâches → la première liste où le profil agit", () => {
    const s = ersterSchirm({ mz: MZ(["qm"]), daten: DATEN, heute: HEUTE, gemeinsam: 3 });
    expect(s.aktion).toBe("Meine Aufgaben öffnen");
    expect(s.gebraucht).toBe("mein-zwilling.schritte");
  });
});

describe("concept 10.4 · le bloc « Heute zuerst » (rendu)", () => {
  it("rôle, délégations reçues, objectif du jour, trois actions, « Std. » jamais « h »", () => {
    const mz = MZ(["einsatzleiter"]);
    const html = r(h(HeuteZuerstBlock, { rolle: ["Einsatzleitung"], vertretung: ["Unterkunft"], ziel: tagesziel({ ziele: ZIELE, drole: "einsatzleiter", heute: HEUTE }),
      schirm: ersterSchirm({ mz, daten: DATEN, heute: HEUTE, gemeinsam: 356 }) }));
    for (const t of ["Deine Rolle heute", "Einsatzleitung", "Heute in Vertretung", "Unterkunft", "Ziel heute: KW 51 vollständig bestätigt", "überfällig", "Ergebnis", "356 Punkte in der gemeinsamen Liste"]) expect(html).toContain(t);
    expect(html).not.toMatch(/\d\s?h\b(?!\w)/);
    expect(html).not.toContain("<select");
  });
});

describe("concept 10.4 · clé AUS = app identique (relais mitAudit104)", () => {
  const Schirm = (p) => h("p", { id: "alt", "data-ich": p.ich ? p.ich.drole : "" }, "hier");
  const props = { ich: { drole: "einsatzleiter" }, start: DATEN };
  it("clé absente, « aus », « AN », « true », vide, « ein », illisible : même type, mêmes props, même HTML, rien n'est lu", () => {
    let gelesen = 0;
    const W = mitAudit104(Schirm, { lesen: () => { gelesen += 1; return {}; }, zieleLesen: () => { gelesen += 1; return {}; } });
    for (const w of [undefined, "aus", "AN", "true", "", "ein"]) {
      karte(w === undefined ? { [V2_ECRAN_MZ]: "an" } : { [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: w });
      expect(v2Audit104An()).toBe(false);
      const el = W(props);
      expect(el.type).toBe(Schirm);
      expect(el.props).toEqual(props);
      expect(r(h(W, props))).toBe(r(h(Schirm, props)));
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(W(props).type).toBe(Schirm);
    expect(gelesen).toBe(0);
  });
  it("clé AN mais V2-MZ éteinte, ou écran posé dans la Lage (`eingebettet`) : l'écran d'hier seul", () => {
    const W = mitAudit104(Schirm);
    karte({ [V2_AUDIT_104]: "an" });
    expect(W(props).type).toBe(Schirm);
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" });
    expect(W({ ...props, eingebettet: true }).type).toBe(Schirm);
  });
  it("AN (avec V2-MZ) : « Heute zuerst » puis l'écran", () => {
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" });
    const html = r(h(mitAudit104(Schirm), props));
    expect(html.indexOf('data-anker="v2.hz"')).toBeGreaterThan(-1);
    expect(html.indexOf('data-anker="v2.hz"')).toBeLessThan(html.indexOf('id="alt"'));
    expect(html).toContain("Tagesziel: nicht gelesen");   // aucune lecture des Ziele au rendu serveur : dit, pas inventé
    expect(html).toContain("Deine Rolle heute");
  });
  it("RACCORD (19.12) : monté — seul tagesbericht/index.js importe HeuteZuerst.jsx ; mz/** ne lit que la clé et les modèles purs", () => {
    const treffer = []; const hz = [];
    const gehen = (d) => { for (const e of __ohnePaie(path.join(WURZEL, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) { if (p !== "src/modules/v2/audit104" && e.name !== "__tests__") gehen(p); } else if (/\.(jsx?|mjs)$/.test(e.name)) {
        const s = fs.readFileSync(path.join(WURZEL, p), "utf8");
        if (s.includes("audit104/")) treffer.push(p);
        if (s.includes("audit104/HeuteZuerst")) hz.push(p);
      }
    } };
    gehen("src");
    expect(hz).toEqual(["src/modules/tagesbericht/index.js"]);
    for (const p of treffer.filter((x) => x !== "src/modules/tagesbericht/index.js")) expect(p, p).toMatch(/^src\/modules\/v2\/ansicht\/mz\//);
  });
});

describe("gardes", () => {
  const BASIS = execFileSync("git", ["merge-base", "HEAD", "origin/reprise/pose-1217-l"], { cwd: WURZEL }).toString().trim();
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  // RACCORD (19.12) : la garde porte sur les COMMITS DU LOT (f172f69a52 montage, fab3d265e3 sans paie), pas sur un sha de pose figé :
  // index.js et mz/** sont depuis complétés légitimement par d'autres lots (A53, V2MeinZwilling…). Ce qui est prouvé : le diff exact
  // de nos commits (deux lignes existantes de index.js complétées, aucune ligne ajoutée, aucun fichier mz/** hors bancs), et nos
  // compléments toujours présents, une fois chacun. MeinZwilling.jsx reste épinglé à la base, à l'octet.
  const LOT = ["f172f69a52", "fab3d265e3"];
  const am = (c, p) => execFileSync("git", ["show", `${c}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
  const dateien = (c) => execFileSync("git", ["show", "--name-only", "--format=", c], { cwd: WURZEL, encoding: "utf8" }).trim().split("\n").filter(Boolean);
  it("MeinZwilling.jsx (épinglé) identique ; tagesbericht/index.js : le lot complète deux lignes, n'en ajoute aucune ; le lot ne touche pas mz/**", () => {
    expect(lies("src/modules/tagesbericht/components/MeinZwilling.jsx")).toBe(alt("src/modules/tagesbericht/components/MeinZwilling.jsx"));
    const p = "src/modules/tagesbericht/index.js";
    const vor = am("f172f69a52^", p).split("\n"), nach = am("f172f69a52", p).split("\n");
    expect(nach.length).toBe(vor.length);
    expect(nach.map((z, i) => (z === vor[i] ? null : i + 1)).filter(Boolean)).toEqual([15, 19]);
    for (const [v, n] of [[vor[14], nach[14]], [vor[18], nach[18]]]) expect(n.length).toBeGreaterThan(v.length);
    expect(dateien("fab3d265e3")).not.toContain(p);
    const K = [' import { mitAudit104 } from "../v2/audit104/HeuteZuerst.jsx";', "mitAudit104(mitV2Mz(", "useVerdikte: useV2Verdikte })"];
    const jetzt = lies(p);
    for (const k of K) { expect(nach.join("\n").split(k).length - 1, k).toBe(1); expect(jetzt.split(k).length - 1, k).toBe(1); }
    expect(LOT.flatMap(dateien).filter((f) => f.startsWith("src/modules/v2/ansicht/mz/") && !f.includes("/__tests__/"))).toEqual([]);
  });
  it("audit104/ : aucun import supabase ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    const dir = path.join(WURZEL, "src/modules/v2/audit104");
    for (const f of __ohnePaie(dir).filter((x) => /\.jsx?$/.test(x))) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung/i);
      expect(s, f).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?!\w)/);
    }
  });
  it("la fiche existe : clé, Profil en allemand, Empfehlung: an, Rückweg", () => {
    const fiche = lies("docs/schalter/concept-v2-audit-10-4-1219.md");
    expect(fiche).toContain("concept:v2_audit_10_4_1219");
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
    expect(fiche).toContain("Empfehlung: an");
    expect(fiche).toMatch(/\*\*Rückweg\*\*/);
  });
});

describe("zielPur.js = koordination/logic.js (copie sans paie, entrées tirées au hasard)", () => {
  it("zieleDerPeriode et zielStatusInfo : même sortie que l'original sur 400 tirages (graine fixe)", async () => {
    const orig = await import("../../../koordination/logic.js");   // seuls les bancs importent l'original
    const pur = await import("../zielPur.js");
    let s = 1219;
    const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const STATUS = ["offen", "erreicht", "verfehlt", "gemeldet", "unzureichend", undefined, "x"];
    const datum = () => (rnd() < 0.05 ? pick([null, "", "kaputt"]) : new Date(Date.UTC(2026, Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28), Math.floor(rnd() * 24), Math.floor(rnd() * 60))).toISOString());
    for (let i = 0; i < 400; i += 1) {
      const ziele = Array.from({ length: Math.floor(rnd() * 8) }, (_, k) => ({ id: `z${k}`, periode: pick(["tag", "woche", "monat"]), datum: datum(), status: pick(STATUS), rolle: pick(["einsatzleiter", "qm"]) }));
      const periode = pick(["tag", "woche"]);
      const anker = rnd() < 0.1 ? null : datum();
      expect(pur.zieleDerPeriode(ziele, periode, anker)).toEqual(orig.zieleDerPeriode(ziele, periode, anker));
      const st = pick(STATUS);
      expect(pur.zielStatusInfo(st)).toEqual(orig.zielStatusInfo(st));
    }
  });
  it("zielPur.js n'importe rien", () => {
    expect(lies("src/modules/v2/audit104/zielPur.js")).not.toMatch(/^\s*import\s|\bfrom\s+["']|import\(/m);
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
