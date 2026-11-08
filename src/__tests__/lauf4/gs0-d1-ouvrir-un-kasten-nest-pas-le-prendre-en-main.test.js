// ============================================================
//  LAUF 4 · GS-0 · D1 — OUVRIR UN KASTEN N'EST PAS LE PRENDRE EN MAIN :
//  `planungRepository.praesenzSetzen` AUDIT.
//
//  D'OÙ VIENT LA CELLULE (31.10.2026, FEHLER 73). Le rejeu des sept jours
//  12-10 … 12-16 du zweig `fix/urlaubverw-sieben-tage` rejoue aussi le 12-12
//  sur le code d'AUJOURD'HUI. Le geste `2026-12-12|einsatzleiter|praesenz|
//  KW01-2027-B08#woche3` y rend AUDIT FAIL, « aucune entrée au journal »
//  (BEWEIS-BANC-2026-12-12.jsonl, cherché par son id). La preuve d'avant, jouée
//  AVANT R3.5, rendait AUDIT PASS (`plan_kasten_uebernommen`) : la cellule
//  n'est pas née d'une ligne de produit du zweig, elle est née de la relecture.
//
//  POURQUOI LA COLONNE CODE EST VERTE : le corps de la porte PORTE le
//  `logEreignis({ domaene: "plan", aktion: "plan_kasten_uebernommen", … })`
//  (`data/repositories/planung.js`, praesenzSetzen). Le balayage le voit.
//
//  POURQUOI LA BOÎTE RESTE VIDE, ET POURQUOI C'EST JUSTE. Depuis R3.5
//  (28.10.2026, retest 3.4 Stufe 2) la trace est DIFFÉRÉE, et la maison écrit
//  pourquoi, dans la porte : « OUVRIR un Kasten n'est pas le prendre en main.
//  L'acte se note au PREMIER enregistrement de la semaine pendant que ce
//  Kasten est ouvert ». La porte ARME l'acte (`_kastenOffen`) ; c'est la
//  première écriture de la semaine (`planGeschriebenMelden` →
//  `kastenUebernahmeNotieren`) qui le JOUE. Le banc joue la pastille seule :
//  rien n'est pris en main, donc rien à tracer.
//
//  CE QUE CE BANC JOUE, SUR LA VRAIE PORTE (MEM, démo) :
//   ① la pastille seule : posée, et le journal reste vide ;
//   ② TÉMOIN : la première écriture de la semaine — et la ligne
//      `plan_kasten_uebernommen` est là, une fois ;
//   ③ une seconde écriture : toujours UNE ligne (une fois par Kasten ouvert) ;
//   ④ la règle est écrite dans le produit, et le juge AUDIT n'a pas de branche
//      pour une trace différée (même manque que D1 ④, `writeWeekZusammengefuehrt`) ;
//   ⑤ la preuve rejouée porte bien ce FAIL, à ce geste.
//
//  PROPRIÉTAIRE : **M4/K12** (`banc/pruefer.mjs`, branche AUDIT — la même que
//  D1 ④ ; la fiche pour la déclaration « trace différée, voici son
//  déclencheur »). Classe C du §2. **Aucune ligne de produit ne change ici** :
//  tracer l'ouverture rendrait le faux acte que R3.5 a retiré.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { planungRepository, _kastenOffenLeeren } = await import("../../data/repositories/planung.js");

const PLANUNG = "src/data/repositories/planung.js";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const BEWEIS = "docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-2026-12-12.jsonl";
const GESTE = "2026-12-12|einsatzleiter|praesenz|KW01-2027-B08#woche3";
const TAG = "04.01-10.01.27";
const KASTEN = "VT2609-B08 Ludwigshafen";
const semaine = (blocks = []) => ({ tag: TAG, blocks });

const uebernommen = async () => {
  for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0));
  return ((await verlaufListe("plan")) || []).filter((l) => l && l.aktion === "plan_kasten_uebernommen");
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setSchreibRechteAktuell(null);
  _kastenOffenLeeren();
  setVerlaufAkteur({ name: "GS-0 Einsatzleitung", drole: "einsatzleiter" });
});

describe("LAUF 4 · GS-0 · D1 ouvrir un Kasten n'est pas le prendre en main", () => {
  it("① la pastille SEULE est posée, et le journal reste vide — rien n'a été pris en main", async () => {
    const r = await planungRepository.praesenzSetzen(TAG, KASTEN);
    expect(r.gesetzt).toBe(true);
    expect(await uebernommen()).toEqual([]);
  });

  it("② TÉMOIN : la première écriture de la semaine joue l'acte — une ligne `plan_kasten_uebernommen`", async () => {
    await planungRepository.praesenzSetzen(TAG, KASTEN);
    await planungRepository.writeWeek(TAG, semaine([{ id: "gs0-bloc-1", pers: [] }]));
    const l = await uebernommen();
    expect(l.length).toBe(1);
    expect(l[0].ref).toBe(TAG);
  });

  it("③ une seconde écriture ne raconte pas une seconde prise en main", async () => {
    await planungRepository.praesenzSetzen(TAG, KASTEN);
    await planungRepository.writeWeek(TAG, semaine([{ id: "gs0-bloc-1", pers: [] }]));
    await planungRepository.writeWeek(TAG, semaine([{ id: "gs0-bloc-2", pers: [] }]));
    expect((await uebernommen()).length).toBe(1);
  });

  it("④ la règle est dans le produit, et le juge AUDIT n'a pas de branche pour une trace différée", () => {
    const src = readFileSync(PLANUNG, "utf8");
    expect(src).toContain("OUVRIR un");
    expect(src).toContain("Kasten n'est pas le prendre en main.");
    expect(src).toContain('aktion: "plan_kasten_uebernommen"');
    expect(src).toMatch(/function planGeschriebenMelden\(tag\) \{\n {2}kastenUebernahmeNotieren\(tag\);/);
    const p = readFileSync(PRUEFER, "utf8");
    const i = p.indexOf("async AUDIT(k)");
    const corps = p.slice(i, i + 2600);
    expect(corps).toContain('r("AUDIT", FAIL, s.text, "aucune entrée au journal", mesure)');
    expect(corps).not.toMatch(/diff[ée]r/i);
  });

  it("⑤ la preuve rejouée dit la trace différée à ce geste, et le geste lui-même passe", () => {
    const ligne = readFileSync(BEWEIS, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))
      .find((o) => o.id === GESTE);
    expect(ligne, `le geste ${GESTE} n'est plus dans la preuve`).toBeTruthy();
    expect(ligne.tor).toBe("planungRepository.praesenzSetzen");
    expect(ligne.ergebnis.erhalten).toBe("ok");
    const audit = ligne.kontrollen.find((k) => k.kontrolle === "AUDIT");
    // 05.11.2026 : la fiche déclare la trace DIFFÉRÉE (audit.wenn, R3.5) — elle
    // s'écrit au premier enregistrement de la semaine, jamais à l'ouverture seule.
    // Ouvrir le Kasten n'éprouve donc pas la trace : ni FAIL, ni PASS.
    expect(audit.verdict).toBe("NICHT_SPIELBAR");
    expect(audit.motif).toMatch(/conditionnelle \(différée : plan_kasten_uebernommen/);
  });
});
