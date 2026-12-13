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
import { einsatzStunden, ubStunden, ubNachStunden } from "../verhalten/listenNachStunden.js";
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
