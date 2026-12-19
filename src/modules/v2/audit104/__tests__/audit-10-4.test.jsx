// ============================================================
//  V2 · AUDIT 10.4 (C2-AUDIT-10-4, lot F35) — bancs ciblés SEULEMENT sur les écarts corrigés par l'audit du §10.4 :
//   E-1 OUBLI  objectif du jour absent du premier écran ;
//   E-2 MANQUE trois actions prioritaires sans les étapes et ordres attribués ;
//   E-3 ERREUR « Heute keine eigenen Schritte oder Aufträge offen » compté sur les seules actions V2 ;
//   E-4 ERREUR « Wo werde ich gebraucht? » vers « Im Blick behalten ».
//  + clé AUS = app identique (relais), gardes (mz/** et épinglés intouchés, textes, fiche).
//  SUITE (I28, remarques de la COORDINATION 1, REPONSES.md 18.12 23:00) : R1 pas de doublon avec V2-MZ (rôle, Vertretung,
//  ligne §10.2 : à V2-MZ seul) ; R2 source non lue → « nicht gelesen », jamais un compte ; R3 Lot C·E : heuteWoche ;
//  R4 gardes adaptées à la pose n (hôte prévu admis ; mz/** comparé à la tête V2-MZ) — rien retiré.
//  Données INVENTÉES (copie 17.2 de V2-MZ, Ziele et étapes fictifs). À lancer seul, --maxWorkers=1, TZ=UTC puis Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_AUDIT_104, v2Audit104An } from "../schalter.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { V2_WARUM, warumAn } from "../../ansicht/warum/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../../ansicht/mz/modell.js";
import { tagesziel, ersterSchirm, PRIO_MAX } from "../erster.js";
import { HeuteZuerstBlock, mitAudit104 } from "../HeuteZuerst.jsx";
import { profileVon } from "../akteur.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";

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
  const LIGNE_MZ = ["Deine Rolle heute", "Heute in Vertretung", "Punkte in der gemeinsamen Liste", "gemeinsame Liste nicht gelesen", "eigene Schritte heute offen",
    "eigener Schritt heute offen", "Heute keine eigenen Schritte oder Aufträge offen", "noch nicht vollständig geprüft", "Wo werde ich gebraucht?", "Erneut prüfen", "Meine Aufgaben öffnen"];
  it("objectif du jour (E-1) et trois en tête (E-2) seulement, « Std. » jamais « h »", () => {
    const mz = MZ(["einsatzleiter"]);
    const html = r(h(HeuteZuerstBlock, { ziel: tagesziel({ ziele: ZIELE, drole: "einsatzleiter", heute: HEUTE }), schirm: ersterSchirm({ mz, daten: DATEN, heute: HEUTE, gemeinsam: 356 }) }));
    for (const t of ["Heute zuerst", "Ziel heute: KW 51 vollständig bestätigt", "überfällig", "Ergebnis", "Bericht prüfen"]) expect(html).toContain(t);
    expect(html).not.toMatch(/\d\s?h\b(?!\w)/);
    expect(html).not.toContain("<select");
  });
  it("R1 pas de doublon : ni rôle, ni Vertretung, ni ligne §10.2 (phrase, liste commune, bouton) — ceux de V2-MZ seuls", () => {
    const mz = MZ(["einsatzleiter"]);
    for (const [daten, gemeinsam] of [[DATEN, 356], [{ schritte: [], auftraege: [] }, 356], [{ schritte_gelesen: false, auftraege: [] }, null], [null, null]]) {
      const html = r(h(HeuteZuerstBlock, { ziel: tagesziel({ ziele: ZIELE, drole: "einsatzleiter", heute: HEUTE }), schirm: ersterSchirm({ mz, daten, heute: HEUTE, gemeinsam }) }));
      for (const t of LIGNE_MZ) expect(html, t).not.toContain(t);
      expect(html).not.toContain("<button");
    }
  });
  it("R2 une source non lue → « Eigene Aufgaben: nicht gelesen (Schritte) », jamais « N eigene Schritte heute offen » ni « Weitere: N »", () => {
    const daten = { schritte_gelesen: false, auftraege: Array.from({ length: 5 }, (_, i) => ({ id: `b${i}`, titel: `Auftrag ${i}`, frist: "2026-12-20" })) };
    const s = ersterSchirm({ mz: MZ(["qm"]), daten, heute: HEUTE, gemeinsam: null });
    expect(s.vollstaendig).toBe(false);
    expect(s.satz).toMatch(/eigene Schritte heute offen$/);   // ce que disait le bloc avant R2 (calcul partagé avec V2-MZ, inchangé)
    const html = r(h(HeuteZuerstBlock, { ziel: tagesziel({ ziele: null }), schirm: s }));
    expect(html).toContain("Eigene Aufgaben: nicht gelesen (Schritte)");
    expect(html).toContain("Weitere: nicht gelesen");
    expect(html).not.toMatch(/\d+ eigene[r]? Schritte? heute offen/);
    expect(html).not.toMatch(/Weitere: \d/);
    const ganz = r(h(HeuteZuerstBlock, { ziel: tagesziel({ ziele: null }), schirm: ersterSchirm({ mz: MZ(["qm"]), daten: { ...daten, schritte_gelesen: true, schritte: [] }, heute: HEUTE, gemeinsam: null }) }));
    expect(ganz).not.toContain("nicht gelesen (");
    expect(ganz).toMatch(/Weitere: \d/);   // tout lu : le compte reste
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
    expect(html).not.toContain("Deine Rolle heute");   // R1 : le rôle est celui de V2-MZ
  });
  it("R3 Lot C·E : les verdicts sont demandés avec heuteWoche = warumAn() (jamais la semaine du Wochenplan sous « heute »)", () => {
    const vus = [];
    const useVerdikte = (f, o) => { vus.push(o); return { daten: f(), echt: false, grund: null }; };
    const W = mitAudit104(Schirm, { useVerdikte });
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an", [V2_WARUM]: "an" });
    r(h(W, props));
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" });
    r(h(W, props));
    expect(vus.map((o) => o.heuteWoche)).toEqual([true, false]);
    expect(vus.every((o) => o.voll === true && o.heute === HEUTE)).toBe(true);
    // le même résultat par l'injection de l'hôte demandée (BESOIN COMPTE 1) : (f, o) => useV2Verdikte(f, { ...o, heuteWoche: warumAn() })
    const echt = [];
    const useV2Verdikte = (f, o) => { echt.push(o.heuteWoche); return { daten: f(), echt: false, grund: null }; };   // doublure du hook réel
    const hote = mitAudit104(Schirm, { useVerdikte: (f, o) => useV2Verdikte(f, { ...o, heuteWoche: warumAn() }) });
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an", [V2_WARUM]: "an" });
    r(h(hote, props));
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an", [V2_WARUM]: "aus" });
    r(h(hote, props));
    expect(echt).toEqual([true, false]);
  });
  it("RACCORD (19.12, sans paie) : sans prop `ich` (App.jsx monte <MeinZwilling/>), les profils de l'acteur — lus par akteurKarte, jamais fixProfileSicht1216", () => {
    karte({ [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" });
    const W = mitAudit104(Schirm);
    const mitIch = r(h(W, props));
    try {
      akteurLeserSetzen(() => ({ drole: "einsatzleiter" }));
      expect(r(h(W, { start: DATEN }))).toBe(mitIch.replace('data-ich="einsatzleiter"', 'data-ich=""'));   // même bloc que la prop `ich`
      akteurLeserSetzen(() => null);
      expect(r(h(W, { start: DATEN }))).not.toBe(mitIch.replace('data-ich="einsatzleiter"', 'data-ich=""'));   // sans acteur : aucun profil inventé
    } finally { akteurLeserSetzen(null); }
    expect(profileVon({ droles: ["fuhrpark", "einsatzleiter", "fuhrpark"], drole: "x" })).toEqual(["fuhrpark", "einsatzleiter"]);
    expect(profileVon({ droles: [], drole: "einsatzleiter" })).toEqual(["einsatzleiter"]);
    expect([profileVon(null), profileVon(undefined), profileVon({})]).toEqual([[], [], []]);
    for (const q of [lies("src/modules/v2/audit104/HeuteZuerst.jsx"), lies("src/modules/v2/audit104/akteur.js")]) expect(q).not.toMatch(/from\s*["'][^"']*fixProfileSicht1216/);
    expect(lies("src/modules/v2/audit104/akteur.js").match(/from\s*["']([^"']+)["']/g)).toEqual(['from "../../../lib/akteurKarte.js"']);   // un seul import, sans import lui-même
  });
  // R4 (garde 1, adaptée) : avant, AUCUN fichier hors audit104/ ne devait citer « audit104/ ». À la pose n, deux sortes
  // d'importeurs arrivent, prévus : l'hôte tagesbericht/index.js (le montage, BESOIN COMPTE 1) et V2-MZ (mz/audit104.js,
  // mz/host.jsx : E-3/E-4/E-8 sous la même clé, apportés à l'octet, AUDIT-10-4-MZ.md). Admis, et SEULEMENT ainsi :
  //  · tagesbericht/index.js : le seul nom `mitAudit104`, depuis audit104/HeuteZuerst.jsx ;
  //  · mz/** : seulement les modules PURS audit104/schalter.js et audit104/erster.js (jamais HeuteZuerst.jsx ni zielPur.js).
  // Tout autre fichier, tout autre nom, tout import par défaut, `* as` ou dynamique : rouge, comme avant (dans un banc,
  // seuls les imports sont jugés : il peut lire le chemin d'un fichier, comme le banc à l'octet de V2-MZ).
  it("R4 · audit104 n'est importé que par l'hôte prévu (tagesbericht/index.js : mitAudit104) et par V2-MZ (schalter.js, erster.js) — rien d'autre", () => {
    const HOTE = "src/modules/tagesbericht/index.js";
    const fautes = [];
    const gehen = (d) => { for (const e of fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) { if (p !== "src/modules/v2/audit104") gehen(p); continue; }
      if (!/\.(jsx?|mjs)$/.test(e.name)) continue;
      const q = fs.readFileSync(path.join(WURZEL, p), "utf8");
      if (!q.includes("audit104/")) continue;
      const bank = p.includes("/__tests__/");   // un banc peut citer le chemin (lecture à l'octet) : seuls ses imports comptent
      // pose n : un banc peut citer la LIGNE d'import de l'hôte dans une chaîne (mz-1218 : `ohneHz`) — dans un banc, seuls
      // les imports en tête de ligne sont des imports (rien n'est retiré : un vrai import de banc reste jugé)
      const imps = [...q.matchAll(bank ? /^\s*import\s*\{([^}]*)\}\s*from\s*["']([^"']*audit104\/[^"']*)["']/gm : /import\s*\{([^}]*)\}\s*from\s*["']([^"']*audit104\/[^"']*)["']/g)].map((m) => ({ namen: m[1].split(",").map((x) => x.trim()).filter(Boolean), von: m[2] }));
      const ueberall = (q.match(/audit104\//g) || []).length;
      const inImports = imps.length;
      const kommentare = (q.match(/\/\/[^\n]*audit104\//g) || []).reduce((n, l) => n + (l.match(/audit104\//g) || []).length, 0);
      if (!bank && ueberall - kommentare !== inImports) { fautes.push(`${p} : audit104/ hors d'un import nommé`); continue; }
      for (const i of imps) {
        const datei = i.von.slice(i.von.lastIndexOf("audit104/") + 9);
        if (p === HOTE) { if (datei !== "HeuteZuerst.jsx" || i.namen.join() !== "mitAudit104") fautes.push(`${p} : ${i.namen.join()} de ${datei}`); }
        else if (p.startsWith("src/modules/v2/ansicht/mz/")) { if (!["schalter.js", "erster.js"].includes(datei)) fautes.push(`${p} : ${datei}`); }
        else fautes.push(`${p} : ${datei}`);
      }
    } };
    gehen("src");
    expect(fautes).toEqual([]);
  });
});

describe("gardes", () => {
  const BASIS = execFileSync("git", ["merge-base", "HEAD", "origin/reprise/pose-1217-l"], { cwd: WURZEL }).toString().trim();
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  // R4 (garde 2, adaptée) : avant, mz/** devait être identique à pose-l. V2-MZ le change (Lot C, audit 10.4) et sa tête
  // entrera dans la pose n. Désormais : mz/** est EN ENTIER soit celui de la base (cette branche), soit celui de la tête
  // V2-MZ (6d32d6b8d7, ou une tête plus récente de reprise/v2-mz* qui la contient) — jamais un mélange, jamais une ligne
  // de ce lot. MeinZwilling.jsx (épinglé) : identique à la base, inchangé. tagesbericht/index.js : identique à la base,
  // ou complété pour le montage SANS ligne ajoutée (même nombre de lignes) ; ses imports d'audit104 : garde 1.
  const TETE_MZ = "6d32d6b8d7";
  const git = (...a) => execFileSync("git", a, { cwd: WURZEL, maxBuffer: 1 << 26 }).toString().trim();
  const da = (ref) => { try { git("cat-file", "-e", `${ref}^{commit}`); return true; } catch { return false; } };
  it("R4 · mz/** = la base ou la tête V2-MZ en entier ; MeinZwilling.jsx = la base ; tagesbericht/index.js sans ligne ajoutée", () => {
    const MZ_DIR = "src/modules/v2/ansicht/mz";
    const gleich = (ref) => git("diff", "--name-only", ref, "--", MZ_DIR) === "" && git("ls-files", "--others", "--exclude-standard", "--", MZ_DIR) === "";
    let ok = gleich(BASIS);
    const koepfe = [];
    if (!ok) {
      if (da(TETE_MZ)) koepfe.push(TETE_MZ);
      for (const ref of git("for-each-ref", "--format=%(objectname)", "refs/remotes/origin/reprise/").split("\n").filter(Boolean)) {
        try { if (da(TETE_MZ) && git("merge-base", "--is-ancestor", TETE_MZ, ref) === "" && git("log", "-1", "--format=%H", ref, "--", MZ_DIR)) koepfe.push(ref); } catch { /* pas descendante */ }
      }
      ok = koepfe.some(gleich);
    }
    expect(ok ? "" : `mz/** ni base ni tête V2-MZ (têtes trouvées : ${koepfe.length}; git fetch origin reprise/v2-mz-audit104-1218)`).toBe("");
    expect(git("diff", "--name-only", BASIS, "--", "src/modules/tagesbericht/components/MeinZwilling.jsx")).toBe("");
    expect(lies("src/modules/tagesbericht/components/MeinZwilling.jsx")).toBe(alt("src/modules/tagesbericht/components/MeinZwilling.jsx"));
    expect(lies("src/modules/tagesbericht/index.js").split("\n").length).toBe(alt("src/modules/tagesbericht/index.js").split("\n").length);
  });
  it("R4 · aucun commit du compte 2 n'écrit dans mz/** ni dans tagesbericht/index.js (le montage reste au compte 1)", () => {
    const autres = git("log", "--format=%an", `${BASIS}..HEAD`, "--", "src/modules/v2/ansicht/mz", "src/modules/tagesbericht/index.js").split("\n").filter((x) => x === "COMPTE2");
    expect(autres).toEqual([]);
  });
  it("audit104/ : aucun import supabase ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    const dir = path.join(WURZEL, "src/modules/v2/audit104");
    for (const f of fs.readdirSync(dir).filter((x) => /\.jsx?$/.test(x))) {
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
