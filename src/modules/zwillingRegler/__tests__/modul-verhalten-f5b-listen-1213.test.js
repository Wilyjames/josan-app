// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C l. 85 (§ 5, geste G3) : « toute liste se range par heures en jeu ».
//  Liste 1 : UnbestaetigtBoard, les personnes sans réponse. Clé zwilling:modul_verhalten_1213 : AUS = l'ordre du risque
//  à l'octet ; AN = heures en jeu décroissantes (offen + pendeln + geändert + abgelehnt), inconnues en dernier, l'ordre
//  du risque gardé à heures égales. Le tri n'est pas recopié : nachEffektSortieren (conceptReste/effekt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { einsatzStunden, ubStunden, ubNachStunden, lnStunden, lnNachStunden } from "../verhalten/listenNachStunden.js";
import { planSchichten } from "../conceptReste/plan.js";
import { WOCHE_LAUFEND } from "./browser/f5b-szenen-gedaechtnis.js";
import { VERHALTEN } from "../verhalten/register.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const UB = "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx";
const basisZeilen = (f) => execFileSync("git", ["show", `54a96c400a:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}

const E = (net) => ({ net });
const Z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], ...x });
// l'ordre du risque (entrée) : A, B, C, D, E
const RISIKO = [
  Z("Person A (erfunden)", { offen: [E(480)] }),                     // 8 h
  Z("Person B (erfunden)", { offen: [E(480), E(480)], pendeln: [E(240)] }), // 20 h
  Z("Person C (erfunden)", { abgelehnt: [E(600)] }),                 // 10 h
  Z("Person D (erfunden)", { geaendert: [E(480)] }),                 // 8 h
  Z("Person E (erfunden)", { offen: [{ net: null }] }),              // inconnues
];

describe("l. 85 · listes par heures en jeu — UnbestaetigtBoard", () => {
  it("les heures en jeu d'une personne : offen + pendeln + geändert + abgelehnt, en heures nettes ; aucune connue → null", () => {
    expect(einsatzStunden([E(450), E(30)])).toBe(8);
    expect(einsatzStunden([E(435)])).toBe(7.3);
    expect(einsatzStunden([{ net: null }, {}])).toBeNull();
    expect(ubStunden(RISIKO[1])).toBe(20);
    expect(ubStunden(RISIKO[2])).toBe(10);
    expect(ubStunden(RISIKO[4])).toBeNull();
    expect(ubStunden(null)).toBeNull();
  });

  it("AN : heures décroissantes, inconnues en dernier, ordre du risque gardé à heures égales (A avant D) ; l'entrée n'est pas modifiée", () => {
    const vorher = JSON.stringify(RISIKO);
    expect(ubNachStunden(RISIKO, true).map((z) => z.name.slice(7, 8))).toEqual(["B", "C", "A", "D", "E"]);
    expect(JSON.stringify(RISIKO)).toBe(vorher);
  });

  it("AUS : la liste d'hier, le même objet (à l'octet) ; défaut sans clé = AUS", () => {
    expect(ubNachStunden(RISIKO, false)).toBe(RISIKO);
    expect(ubNachStunden(RISIKO)).toBe(RISIKO);
    expect(ubNachStunden(undefined, true)).toBeUndefined();
  });

  it("le tri n'est pas recopié : nachEffektSortieren de conceptReste/effekt.js", () => {
    const src = lies("src/modules/zwillingRegler/verhalten/listenNachStunden.js");
    expect(src).toContain('import { nachEffektSortieren } from "../conceptReste/effekt.js";');
    expect(src).not.toMatch(/\.sort\(/);
  });

  it("monté sur des lignes existantes de UnbestaetigtBoard, même nombre de lignes ; registre", () => {
    aufBestehenderZeile(UB, 'import { ubNachStunden } from "../../zwillingRegler/verhalten/listenNachStunden.js";');
    aufBestehenderZeile(UB, "{ubNachStunden(risikoReihe(zRisiko, ub.zeilen)).map((z) => {");
    expect(lies(UB).split("\n").length).toBe(basisZeilen(UB));
    const v = VERHALTEN.listen_nach_stunden;
    expect(v).toMatchObject({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/listenNachStunden.js" });
    expect(v.montiert).toContain(UB);
  });
});

// --- Liste 2 : LnPostfach « zu tun » -------------------------------------------------------------------------------
const MIT_SID = { ...WOCHE_LAUFEND, blocks: WOCHE_LAUFEND.blocks.map((b, bi) => ({ ...b, days: (b.days || []).map((d, t) => (d ? { ...d, sid: `s-${bi}-${t}` } : d)) })) };
const LN = "src/modules/ln/components/LnPostfach.jsx";
describe("l. 85 · listes par heures en jeu — LnPostfach « zu tun »", () => {
  const weeks = [MIT_SID];
  const jeSid = new Map();
  for (const x of planSchichten(weeks)) if (x.sid) jeSid.set(x.sid, (jeSid.get(x.sid) || 0) + x.stunden);
  const [s1, s2] = [...jeSid.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  // l'ordre d'hier (priorité) : P, Q, R, S
  const ZU_TUN = [
    { id: "P", sids: ["inconnu"] },            // aucune Schicht lue → inconnues
    { id: "Q", sids: [s2[0]] },                // la plus petite
    { id: "R", sids: [s1[0], s2[0], s1[0]] },  // deux Schichten (doublon compté une fois)
    { id: "S" },                               // sans sids → inconnues
  ];

  it("le fixture porte des Schichten avec sid et heures", () => {
    expect(jeSid.size).toBeGreaterThan(1);
    expect(s1[1]).toBeGreaterThan(0);
  });

  it("heures d'un dossier : somme des heures planifiées de ses sids (doublon une fois) ; aucune connue → null", () => {
    expect(lnStunden(ZU_TUN[2], jeSid)).toBe(Math.round((s1[1] + s2[1]) * 10) / 10);
    expect(lnStunden(ZU_TUN[1], jeSid)).toBe(Math.round(s2[1] * 10) / 10);
    expect(lnStunden(ZU_TUN[0], jeSid)).toBeNull();
    expect(lnStunden(ZU_TUN[3], jeSid)).toBeNull();
  });

  it("AN : R (deux Schichten) puis Q, puis les inconnues dans l'ordre d'hier (P, S) ; AUS ou plan non lu : la liste d'hier", () => {
    expect(lnNachStunden(ZU_TUN, weeks, true).map((d) => d.id)).toEqual(["R", "Q", "P", "S"]);
    expect(lnNachStunden(ZU_TUN, weeks, false)).toBe(ZU_TUN);
    expect(lnNachStunden(ZU_TUN, weeks)).toBe(ZU_TUN);
    expect(lnNachStunden(ZU_TUN, undefined, true)).toBe(ZU_TUN);
  });

  it("monté sur des lignes existantes de LnPostfach, même nombre de lignes ; registre", () => {
    aufBestehenderZeile(LN, 'import { lnNachStunden } from "../../zwillingRegler/verhalten/listenNachStunden.js";');
    // la l. 954 de la base ne portait que « ? zuTun.map(…) » : on prouve que c'est CETTE ligne qui est enveloppée, au même rang
    const jetzt = lies(LN).split("\n"), basis = execFileSync("git", ["show", `54a96c400a:${LN}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n");
    const i = jetzt.findIndex((l) => l.includes("? lnNachStunden(zuTun, data && data.weeks).map((d) => Zeile(d, null))"));
    expect(i).toBeGreaterThan(0);
    expect(basis[i].replace("? zuTun.map((d) => Zeile(d, null))", "? lnNachStunden(zuTun, data && data.weeks).map((d) => Zeile(d, null))")).toBe(jetzt[i]);
    expect(lies(LN).split("\n").length).toBe(basisZeilen(LN));
    expect(VERHALTEN.listen_nach_stunden.montiert).toContain(LN);
  });
});
