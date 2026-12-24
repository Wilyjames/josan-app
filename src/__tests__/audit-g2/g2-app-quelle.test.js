// ============================================================
//  AUDIT G2 (04.11.2026) — les sites de src/legacy/App.jsx (cité par numéro
//  de ligne : remplacements ligne pour ligne, 22520 lignes).
//  La règle vit dans les modules (bancs g2-logik) ; ici on vérifie que
//  l'écran les APPELLE et ne lit plus le champ qui n'existe pas.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process"; import { zeitraumZusatz } from "../../modules/abwesenheit/zeitraumZusatz.js";
import { quelle } from "../_quelle.js"; import { mitN148Delta } from "../_n148-quelle-delta.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = mitN148Delta(quelle());   // alignement n°148 (M3 q9r8) : delta NOMMÉ, strict (src/__tests__/_n148-quelle-delta.js)
const BOARD = fs.readFileSync(path.join(process.cwd(), "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"), "utf8");
const PK = fs.readFileSync(path.join(process.cwd(), "src/modules/durchfuehrung/components/PraesenzKontrolle.jsx"), "utf8");

// RETRAIT DES GARDES (21.12.2026, ordre du Chef) : l'épinglage du nombre de lignes d'App.jsx (22520) est retiré ; bloc vide supprimé (vitest refuse un describe sans test).

describe("AUD-D07-G2-001 · le verrou « Monat abgeschlossen » du Cockpit lit la date construite", () => {
  it("plus de `e.date?monthKey(e.date)` sur les boutons Ist", () => {
    expect(APP).not.toContain("const mkB=e&&e.date?monthKey(e.date):null");
    expect(APP).not.toContain("const mkA=e&&e.date?monthKey(e.date):null");
    expect(APP).toContain("const dB=e?dayDate(e.monday,e.tag):null;const mkB=dB?monthKey(dB):null;");
  });
  it("AUD-D07-G2-002 : horodatage Berlin TT.MM.JJJJ HH:MM, plus `toLocaleString()` nu", () => {
    expect(APP).not.toContain("${new Date(r.ts).toLocaleString()}");
    expect(APP).toContain("${berlinZeit(r.ts)}");
  });
});

describe("AUD-D06-G2-001 · Auswirkungen : la Schicht porte sa date", () => {
  it("plus de `datum:e.date?isoDay(e.date):null`", () => {
    expect(APP).not.toContain("datum:e.date?isoDay(e.date):null");
    expect(APP).toContain("datum:isoDay(dayDate(e.monday,e.tag))||null");
  });
});

describe("AUD-D07-G2-005 · saveIst ne pose plus « ok » sous la tolérance", () => {
  it("la règle de tolérance ne fabrique plus `ok`", () => {
    expect(APP).not.toContain('(Math.abs(istN-e.net)<=tol?"ok":"offen")');
    expect(APP).toContain('const st=(entschieden&&!neuerWert)?vorherIst.st:"offen";');
  });
  it("AUD-D07-G2-006 : la case porte maId et name", () => {
    expect(APP).toContain("plan:e.net,...(me&&me.id?{maId:me.id}:{}),name}");
  });
});

describe("AUD-D06-G2-009/-010 · la Krankmeldung se confirme dans une boîte", () => {
  it("Bestätigen (krank) appelle krankIstKonflikte et frage « Krankmeldung bestätigen? »", () => {
    expect(APP).toMatch(/if\(a\.typ==="krank"\)\{[^\n]*krankIstKonflikte\([^\n]*titel:tt\("Krankmeldung bestätigen\?"\)[^\n]*krankIstZuruecksetzen/);
    expect(APP).toContain('tt(a.typ==="krank"&&st==="genehmigt"?"Bestätigt":label)');
  });
  it("AUD-D06-G2-008 : dates TT.MM.JJJJ dans la liste", () => {
    expect(APP).not.toContain("{a.von?` · ${a.von} → ${a.bis||a.von}`:\"\"}");
  });
});

describe("AUD-D04-G2-008 / -007 / -005", () => {
  it("la Bilanz reçoit les Anträge et exclut les absences accordées", () => {
    expect(APP).toContain("lnState={props.lnState} antraege={props.antraege} goto={go}/>");
    expect(APP).toContain('computeWeek(week,(e)=>e.ab||e.gm,{basis:"geplant",ausser:abwP})');
    expect(APP).toContain('data-lbl={tt("Mitarbeiter")}>{v.name||n}</td>');
  });
  it("la garde de la photo de semaine vit au niveau module", () => {
    expect(APP).not.toContain('const bilanzGefragt=useRef("");');
    expect(APP).toMatch(/^import [^\n]*const BILANZ_GEFRAGT=\{current:""\};/m);
  });
});

describe("AUD-D06-G2-007 / AUD-D05-G2-003 / AUD-D07-G2-003 · l'écran MA", () => {
  it("l'absence accordée sort des fälligen et de « nächste Schicht »", () => {
    expect(APP).toContain("useBestaetigung(week,name,{ausser:abwesendAm,");
    expect(APP).toContain("nextShifts(data,name).filter(s=>!(abs&&isAbsent(abs,name,dayDate(s.monday,s.tag))))");
  });
  it("la pastille suit la réponse ; une Schicht refusée n'a plus de présence ni de Sakra-Meldung", () => {
    expect(APP).toContain('!(e.unbestaetigt&&(abwT||bst.st==="bestaetigt"||bst.st==="abgelehnt"))');
    expect(APP).toContain('{isToday&&!abwT&&bst.st!=="abgelehnt"&&(()=>{const a=anwesen[e.id];');
    expect(APP).toContain('{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{');
  });
});

describe("AUD-D05-G2-008 · le board ne relance pas les absents ; AUD-D07-G2-007/-008 · Präsenz", () => {
  it("UnbestaetigtBoard filtre par l'absence accordée", () => {
    expect(BOARD).toContain("useAbwesenheitsPruefer(antraege");
    expect(BOARD).toContain("nochWartend(z).length > 0");
  });
  it("PraesenzKontrolle juge « bestätigt » et n'inscrit pas l'adresse de connexion", () => {
    expect(PK).toContain('if (pruefungGilt(status)) {'); expect(PK).toContain('export function pruefungGilt(status) { return status === "bestaetigt" ||');   // 13.11 OUI M1 (…5maz) : FAUTE-A2-partiels-11 — « bestätigt » reste toujours jugé
    expect(PK).toContain("bestaetigenPruefung({ g, datumIso: gruppenDatum(g),");
    expect(PK).toContain("wer: akteurAnzeige || null");
  });
});

describe("AUD-D04-G2-009 / AUD-D05-G2-005 / -004 / AUD-D06-G2-008", () => {
  const SD = fs.readFileSync(path.join(process.cwd(), "src/modules/einsatzsteuerung/components/SchichtDetail.jsx"), "utf8");
  it("le panneau Schicht-Details reçoit et montre l'Ansprechpartner du plan", () => {
    expect(APP).toContain('<SchichtDetail z={D.z} tag={zDetail.d} planAp={D.ap||""}');
    expect(SD).toContain('data-anker="schicht-detail.kontakte.plan-ap"');
  });
  it("les remplaçants proposés tiennent la Funktion et ne sont ni planifiés ni absents ce jour", () => {
    expect(BOARD).toContain("const kann = (m) => !code");
    expect(BOARD).toContain("!amTag.has(namensSchluessel(m.name))");
  });
  it("« Noch nichts entschieden » ne contredit plus les réponses listées", () => {
    expect(BOARD).toContain("Die Einsatzleitung hat noch nichts entschieden — oben stehen die Antworten der Mitarbeiter.");
  });
  it("la liste MA des Anträge dit TT.MM.JJJJ", () => {
    expect(APP).not.toContain("{a.von?` · ${a.von}→${a.bis||a.von}`:\"\"}");
    // MA-TELEFON 23.12.2026 : la période vient de zeitraumZusatz, une seule fois ; on lit ce qu'elle rend, plus la forme de la ligne.
    expect(APP).toContain("{zeitraumZusatz(a)}");
    // MA-TELEFON 24.12.2026 : « AU » seulement pour une Krankmeldung, « Dokument » pour toute autre pièce.
    const stueck = /\{a\.fileId\?(\(a\.typ==="krank"\?tt\(" · 📎 AU"\):` · 📎 \$\{tt\("Dokument"\)\}`\)):""\}/.exec(APP); expect(stueck).toBeTruthy();
    const wort = new Function("a", "tt", `return ${stueck[1]}`);
    expect([wort({ typ: "krank" }, String), wort({ typ: "urlaub" }, String), wort({ typ: "sonstige" }, String)]).toEqual([" · 📎 AU", " · 📎 Dokument", " · 📎 Dokument"]);
    expect(zeitraumZusatz({ von: "2026-12-28", bis: "2026-12-29" })).toBe(" · 28.12.2026 – 29.12.2026");
    expect(zeitraumZusatz({ von: "2026-12-30", bis: "2026-12-30" })).toBe(" · 30.12.2026");
  });
});
