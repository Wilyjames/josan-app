// ============================================================
//  08.10.2026 · Wortlaut 477 — LE SYSTÈME DE NOTIFICATION, EXAMINÉ ET RÉPARÉ.
//
//  « tu dois aussi untersuchen le systeme de notification ... si tout est ok
//  sinon tu les verbessern et les optimise » (Proprietaire, 08.10.2026).
//
//  Ce banc tient l'INVENTAIRE des cloches contre les règles de la maison, en
//  lisant la source comme l'audit l'a lue (docs/AUTOPILOT/NOTIFIKATION-477) :
//   ① aucune adresse que la cloche ne sait pas lire (« bereich: », « person: ») ;
//   ② aucune cible fabriquée à partir d'un NOM (clause 436) ;
//   ③ les trois faits du jour ont une clé stable (pose de Schicht, chantier
//     effacé, relais de l'Assistant) et la dette des clés libres ne grandit pas ;
//   ④ la cloche « bitte bestätigen » tombe quand la réponse est donnée ou que
//     la Schicht n'est plus la sienne, et le retrait emporte l'accusé ;
//   ⑤ le relais de l'Assistant a enfin un retour, et la question se retire ;
//   ⑥ les avis « konto:<id> » ont un lecteur (la cloche porte le compte) ;
//   ⑦ l'Administrator lit un fait éventaillé une fois, et le compteur suit ;
//   ⑧ la file « Infos » est bornée ; le bouton du plan passe par la chaîne
//     push (clause 460 : dire avant de demander, trois états).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import { MEM, setDemo } from "../storage.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { DISPO_ALLOW } from "../roles.js";
import { notificationsRepository, _resetDemo, faecherZusammenfassen, schichtGlockenErledigen,
  schichtenGlockenErledigen } from "../../modules/notifications/repository.js";
import { schichtZuweisungNotif, schichtZuweisungId, beantworteteSchichtNotifs, baustelleGeloeschtNotif,
  schichtAenderungNotif } from "../../modules/notifications/ereignisse.js";
import { aktionenFuer, passtZuWho, kontoAdresse, zaehleUngelesen, AKTION_KINDS } from "../../modules/notifications/logic.js";
import { relaisVorschlagen, relaisAntworten, istRelaisAntwort, istRelaisFrage, RELAIS_TYP } from "../assistent/staffelstab.js";
import { DATEIEN_GLOCKE_AN } from "../../modules/datencenter/registerRepository.js";
import { quelle } from "../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

// ------------------------------------------------------------
//  L'inventaire : chaque littéral objet qui porte `an`, `typ` et un titre ou
//  un texte est une cloche. Même lecture que l'audit (scratch inventar.mjs).
// ------------------------------------------------------------
function quellen() {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === "__tests__" || e.name === "node_modules") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
    }
  })(path.join(ROOT, "src"));
  return out;
}
let INVENTAR = null;
function inventar() {
  if (INVENTAR) return INVENTAR;
  const glocken = [];
  for (const f of quellen()) {
    const code = fs.readFileSync(f, "utf8");
    if (!/\btyp\s*:/.test(code) || !/\ban\s*:/.test(code)) continue;
    let ast;
    try { ast = parse(code, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }); } catch { continue; }
    const rel = path.relative(ROOT, f).replace(/\\/g, "/");
    const stack = [ast.program];
    while (stack.length) {
      const n = stack.pop();
      if (!n || typeof n.type !== "string") continue;
      if (n.type === "ObjectExpression") {
        const p = {};
        for (const x of n.properties) if (x.type === "ObjectProperty" && x.key) p[x.key.name || x.key.value] = x.value;
        if (p.an && p.typ && (p.titel || p.text)) {
          glocken.push({ datei: rel, zeile: n.loc.start.line,
            typ: p.typ.type === "StringLiteral" ? p.typ.value : code.slice(p.typ.start, p.typ.end),
            an: code.slice(p.an.start, p.an.end), anLiteral: p.an.type === "StringLiteral" ? p.an.value : null,
            id: p.id ? code.slice(p.id.start, p.id.end) : null });
        }
      }
      for (const k of Object.keys(n)) {
        if (k === "loc" || k === "start" || k === "end" || k === "extra") continue;
        const v = n[k];
        if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === "string") stack.push(x); }
        else if (v && typeof v.type === "string") stack.push(v);
      }
    }
  }
  INVENTAR = glocken;
  return glocken;
}

const SEED = /notifications\/repository\.js$/; // le semis de démonstration (dn01…, mn01…)

describe("477 · ① ② l'inventaire contre les règles", () => {
  it("l'inventaire trouve les cloches de la maison (plus de 250 émissions)", () => {
    expect(inventar().length).toBeGreaterThan(250);
  });

  it("① aucune adresse littérale hors des cinq formes que la cloche sait lire", () => {
    const bekannt = (an) => an === "dispo" || an === "ma:*" || /^ma:.+/.test(an) || /^konto:.+/.test(an)
      || (an.startsWith("dispo:") && Object.prototype.hasOwnProperty.call(DISPO_ALLOW, an.slice(6)));
    const fremd = inventar().filter((g) => g.anLiteral != null && !bekannt(g.anLiteral));
    expect(fremd.map((g) => `${g.datei}:${g.zeile} ${g.anLiteral}`)).toEqual([]);
    // et les deux préfixes inventés ne reviennent pas sous forme de gabarit
    const gabarits = inventar().filter((g) => /["'`](bereich|person):/.test(g.an));
    expect(gabarits.map((g) => `${g.datei}:${g.zeile} ${g.an}`)).toEqual([]);
  });

  it("② aucune cible fabriquée à partir d'un NOM (clause 436 : l'identifiant de la personne effective)", () => {
    const parNom = inventar().filter((g) => /\b(name|maName|gesetztVon|gemeldet|abgerechnet)\b/.test(g.an));
    expect(parNom.map((g) => `${g.datei}:${g.zeile} an=${g.an}`)).toEqual([]);
  });

  it("③ les faits du 477 portent une clé stable, et la dette des clés libres ne grandit pas", () => {
    const ohneId = inventar().filter((g) => !g.id && !SEED.test(g.datei));
    // Mesuré le 08.10 après correction : les émissions sans clé restantes sont
    // des événements ponctuels (accusés, refus, réponses), soldés par la
    // lecture ou la quittance. Le nombre ne doit que baisser.
    expect(ohneId.length).toBeLessThanOrEqual(DETTE_OHNE_ID);
    const z = schichtZuweisungNotif("ma-7", "Bf Bruchsal", { wi: 0, weekTag: "05.10-11.10.26", block: 2, tag: 3 });
    expect(z.id).toBe("schicht-zuweisung:ma-7:05.10-11.10.26:2:3");
    // sans jour, pas de clé inventée
    expect(schichtZuweisungNotif("ma-7", "X", { weekTag: "05.10-11.10.26" }).id).toBeUndefined();
    const g1 = baustelleGeloeschtNotif("ma-7", "Bf Bruchsal", "05.10-11.10.26");
    const g2 = baustelleGeloeschtNotif("ma-7", "Bf Bruchsal", "05.10-11.10.26");
    expect(g1.id).toBe(g2.id);
    expect(g1.text).toMatch(/vollständig/);
    expect(g1.textTeile.some((t) => t.t === "Bitte nicht anreisen.")).toBe(true);
    const v = relaisVorschlagen(null, { profil: "einsatzleiter", refus: { code: "kein_recht" }, ansicht: "lohn", frage: "Wie viel verdient Herr X?" });
    const w = relaisVorschlagen(null, { profil: "einsatzleiter", refus: { code: "kein_recht" }, ansicht: "lohn", frage: "Wie viel verdient Herr X?" });
    expect(v.meldung.id).toMatch(/^assistent-relais:einsatzleiter:/);
    expect(v.meldung.id).toBe(w.meldung.id);
    expect(v.meldung.prioritaet).toBe("wichtig");
  });
});

// Le plafond de la dette, mesuré le 08.10.2026 sur la branche w477.
const DETTE_OHNE_ID = 64;

describe("477 · ④ la cloche « bitte bestätigen » se retire avec la réponse", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(false);
    setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
    _resetDemo();
  });
  const ZIEL = { wi: 0, weekTag: "05.10-11.10.26", block: 1, tag: 2 };
  const MA = { art: "ma", id: "ma-7" };

  it("posée deux fois = une cloche ; confirmée = partie ; reposée = neuve et NON LUE", async () => {
    await notificationsRepository.sende(schichtZuweisungNotif("ma-7", "Bf Bruchsal", ZIEL));
    await notificationsRepository.sende(schichtZuweisungNotif("ma-7", "Bf Bruchsal", ZIEL));
    let l = await notificationsRepository.list(MA);
    expect(l.filter((n) => n.typ === "schicht_zuweisung")).toHaveLength(1);
    await notificationsRepository.markGelesen(MA, schichtZuweisungId("ma-7", ZIEL));
    // une modification de la même Schicht (clé libre) est soldée par le même retrait
    await notificationsRepository.sende(schichtAenderungNotif("ma-7", "Bf Bruchsal", ZIEL));
    // l'autre jour ne bouge pas
    await notificationsRepository.sende(schichtZuweisungNotif("ma-7", "Bf Bruchsal", { ...ZIEL, tag: 4 }));
    const weg = await schichtGlockenErledigen("ma-7", ZIEL);
    expect(weg).toBe(2);
    l = await notificationsRepository.list(MA);
    expect(l.map((n) => n.id)).toEqual([schichtZuweisungId("ma-7", { ...ZIEL, tag: 4 })]);
    await notificationsRepository.sende(schichtZuweisungNotif("ma-7", "Bf Bruchsal", ZIEL));
    const neu = (await notificationsRepository.list(MA)).find((n) => n.id === schichtZuweisungId("ma-7", ZIEL));
    expect(neu && neu.gelesen_am, "le retrait emporte l'accusé (S73)").toBeFalsy();
  });

  it("le lot de la semaine : une lecture, un retrait, chaque jour soldé", async () => {
    for (const tag of [0, 1, 2]) await notificationsRepository.sende(schichtZuweisungNotif("ma-7", "B", { ...ZIEL, tag }));
    const n = await schichtenGlockenErledigen([0, 1].map((tag) => ({ maId: "ma-7", ziel: { ...ZIEL, tag } })));
    expect(n).toBe(2);
    expect((await notificationsRepository.list(MA)).map((x) => x.ziel.tag)).toEqual([2]);
  });

  it("un autre homme, le même jour, garde sa cloche ; sans ciblage complet, rien ne part", async () => {
    await notificationsRepository.sende(schichtZuweisungNotif("ma-8", "B", ZIEL));
    expect(await schichtGlockenErledigen("ma-7", ZIEL)).toBe(0);
    expect(await schichtGlockenErledigen("ma-8", { weekTag: ZIEL.weekTag })).toBe(0);
    expect(beantworteteSchichtNotifs([{ id: "x", typ: "schicht_zuweisung", ziel: ZIEL }], ZIEL)).toEqual(["x"]);
  });

  it("les portes l'appellent : réponse unitaire, semaine, retrait de la cellule, retour de l'Assistant", () => {
    const repo = lies("src/modules/bestaetigung/repository.js");
    expect(repo).toMatch(/schichtGlockenErledigen\(args\.maId/);
    expect(repo).toMatch(/schichtenGlockenErledigen\(/);
    expect(lies("src/modules/bestaetigung/befehle.js")).toMatch(/maId: einsatz\.maId \|\| null/);
    expect(lies("src/modules/bestaetigung/hooks.js")).toMatch(/maId: e\.maId \|\| null/);
    const app = quelle();
    const i = app.indexOf("const meldeEntfernt=");
    expect(i).toBeGreaterThan(0);
    const koerper = koerperAb(app, i);
    // AVANT la garde « jamais confirmé → rien à annuler »
    expect(koerper.indexOf("schichtGlockenErledigen(altMaId")).toBeGreaterThan(0);
    expect(koerper.indexOf("schichtGlockenErledigen(altMaId")).toBeLessThan(koerper.indexOf("jamais confirmé"));
    expect(lies("src/lib/assistent/planZurueck.js")).toMatch(/schichtGlockenErledigen\(r\.maId/);
  });
});

describe("477 · ⑤ le relais de l'Assistant a un retour", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(false);
    setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
    _resetDemo();
  });

  it("la question offre « Antworten », la réponse ne l'offre pas, et l'aller-retour se tient", async () => {
    expect(AKTION_KINDS).toContain("antworten");
    const v = relaisVorschlagen(null, { profil: "einsatzleiter", refus: { code: "kein_recht" }, ansicht: "lohn", frage: "Stundenlohn von MA 7?" });
    const an = v.meldung.an.slice(6);
    await notificationsRepository.sende(v.meldung);
    const frageN = (await notificationsRepository.list({ art: "dispo", drole: an })).find((n) => n.typ === RELAIS_TYP);
    expect(frageN, "la question arrive chez le porteur").toBeTruthy();
    expect(istRelaisFrage(frageN)).toBe(true);
    expect(aktionenFuer(frageN).map((a) => a.kind)).toContain("antworten");
    const antwort = relaisAntworten(frageN, "18,50 € brutto", { profil: an });
    expect(antwort.id).toBe("assistent-relais-antwort:" + frageN.id);
    await notificationsRepository.sende(antwort);
    await notificationsRepository.zurueckziehen(frageN.id);
    expect((await notificationsRepository.list({ art: "dispo", drole: an })).some((n) => n.id === frageN.id)).toBe(false);
    const zurueck = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })).find(istRelaisAntwort);
    expect(zurueck && zurueck.text).toBe("18,50 € brutto");
    expect(aktionenFuer(zurueck).map((a) => a.kind)).not.toContain("antworten");
  });

  it("la cloche branche le geste (frage → relaisAntworten → sende → zurueckziehen)", () => {
    const bell = lies("src/modules/notifications/components/NotificationBell.jsx");
    expect(bell).toMatch(/aktion\.kind === "antworten"/);
    expect(bell).toMatch(/relaisAntworten\(n, a\.text/);
    expect(bell).toMatch(/zurueckziehen\(n\.id\)/);
  });
});

describe("477 · ⑥ ⑦ lecteurs et compteur", () => {
  it("⑥ la cloche du Cockpit porte le compte : un avis konto:<id> a enfin un lecteur", () => {
    const n = { an: kontoAdresse("uuid-1"), typ: "recht_geaendert" };
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: "uuid-1" })).toBe(true);
    const app = quelle();
    expect(app).toMatch(/const glockeWer=useMemo\(\(\)=>\(\{art:"dispo",drole,kontoId:/);
    expect(app).toMatch(/<NotificationBell who=\{glockeWer\}/);
    expect(app).toMatch(/useSmartMeldungen\(glockeWer\)/);
  });

  it("⑦ chez l'Administrator, un fait éventaillé se lit une fois, et la copie à traiter passe devant", () => {
    const basis = { typ: "aufgabe_geprueft", titel: "T", text: "x" };
    const l = [
      { ...basis, id: "uk-bedarf:lohn:1", an: "dispo:lohn", gelesen_am: "2026-10-08" },
      { ...basis, id: "uk-bedarf:verwaltung:1", an: "dispo:verwaltung" },
      { ...basis, id: "uk-bedarf:chefin:1", an: "dispo:chefin", gelesen_am: "2026-10-08" },
      { id: "solo", an: "dispo", typ: "x", titel: "Y" },
    ];
    // RÉÉCRITURE DÉCLARÉE (A.chef-lib, 11.11.2026) : P097-4 a tranché depuis — le profil peut être AU MILIEU de
    // l'id (« :lohn: », notifications/repository.js faecherBasis) ; les trois copies du même fait se replient,
    // « solo » reste seul. Le sens du cas est gardé : un fait éventaillé se lit UNE fois, la copie à traiter passe devant.
    // 15.11.2026 (gel 41, M4 8gr2 : P71 GAGNE, au 42) : P71 (cceedc314c, notifications/repository.js faecherBasis)
    // ne replie le profil « au milieu » que JUSTE après le préfixe (<préfixe>:<profil>:<objet>) ; aufgabe:<id>:<rôle>:status
    // est l id PROPRE de chaque Abteilung porteuse et ne se replie plus. Le cas garde son sens sur la forme éventaillée
    // de P71, et la règle P71 est dite à part.
    expect(faecherZusammenfassen(l)).toHaveLength(2);
    expect(faecherZusammenfassen(l).find((n) => n.typ === basis.typ).id).toBe("uk-bedarf:verwaltung:1");
    const eigen = l.map((n) => ({ ...n, id: n.id.replace(/^uk-bedarf:(\w+):1$/, "aufgabe:1:$1:status") }));
    expect(faecherZusammenfassen(eigen).map((n) => n.id)).toEqual(["aufgabe:1:lohn:status", "aufgabe:1:verwaltung:status", "aufgabe:1:chefin:status", "solo"]);
    const f = [
      { ...basis, id: "k:1:lohn", an: "dispo:lohn", gelesen_am: "2026-10-08" },
      { ...basis, id: "k:1:verwaltung", an: "dispo:verwaltung" },
      { ...basis, id: "k:1:chefin", an: "dispo:chefin", gelesen_am: "2026-10-08" },
      { id: "solo", an: "dispo", typ: "x", titel: "Y", gelesen_am: "2026-10-08" },
    ];
    const r = faecherZusammenfassen(f);
    expect(r).toHaveLength(2);
    expect(zaehleUngelesen(r)).toBe(1);
    expect(r.find((n) => n.typ === basis.typ).id).toBe("k:1:verwaltung");
  });

  it("les cloches du registre des documents vont à une boîte qui existe (plus « bereich: » ni « person: »)", () => {
    expect(DATEIEN_GLOCKE_AN).toBe("dispo:verwaltung");
    expect(Object.prototype.hasOwnProperty.call(DISPO_ALLOW, DATEIEN_GLOCKE_AN.slice(6))).toBe(true);
    expect(passtZuWho({ an: DATEIEN_GLOCKE_AN }, { art: "dispo", drole: "verwaltung" })).toBe(true);
  });
});

describe("477 · ⑧ file bornée et porte de permission", () => {
  it("la section « Infos » se lit par pages, « Zu erledigen » jamais tronqué", () => {
    const nc = lies("src/modules/notifications/components/NotificationCenter.jsx");
    expect(nc).toMatch(/const INFOS_SEITE = 20;/);
    expect(nc).toMatch(/infos\.slice\(0, infosZahl\)/);
    expect(nc).not.toMatch(/zuErledigen\.slice\(/);
  });

  it("clause 460 : le bouton du plan passe par la chaîne push, explique avant, et ne ment plus", () => {
    const app = quelle();
    const i = app.indexOf("const askNotif=");
    const k = koerperAb(app, i);
    expect(k).toMatch(/frage\(\{titel:tt\("Benachrichtigungen aktivieren"\)/);
    expect(k.indexOf("frage(")).toBeLessThan(k.indexOf("subscribeToPush()"));
    expect(k).not.toMatch(/Notification\.requestPermission/);
    expect(app).not.toMatch(/tt\("solange App offen"\)/);
  });
});
