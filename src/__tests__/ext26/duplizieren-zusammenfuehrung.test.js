// ============================================================
//  EXT-26 · 28.10.2026 — RETEST-354d · « DUPLIZIEREN : LE DIALOGUE DIT
//  “DIRECT DANEBEN”, LA COPIE ATTERRIT À LA FIN ».
//
//  `dupB` (App.jsx) insère bien la copie en `bi+1` ; mais CHAQUE
//  enregistrement de la semaine passe par `writeWeekZusammengefuehrt` →
//  `planZusammenfuehren` (même sans collision : serveur = base), et la
//  semaine fusionnée revient à l'écran. `reihenfolgeFusion` rendait
//  « server » dès que l'ordre des Kästen COMMUNS n'avait pas changé de mon
//  côté (`m === b`) — or c'est exactement le cas d'une insertion pure ; la
//  marche posait alors les Kästen du serveur puis MES Kästen neufs : la
//  copie partait au bout. Pire : `dupB` venait de décaler state:ln & co. d'un
//  cran (`nachDuplikationReindexieren`) — les Kästen, eux, ne bougeaient
//  plus : le LN du Kasten 3 pendait au Kasten 4.
//  Reproduit à l'identique sur ea48ef205 (Prod 3.5.3) et 8b5fefa15 : pas un
//  regrès de 3.5.4. Rouge sans le fix de planMerge.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { emptyBlock, blockMitNeuenSids } from "../../lib/woche.js";
import { ausDerZeile } from "../../lib/schichtSpuren.js";
import { nachDuplikationReindexieren } from "../../lib/baustelleCascade.js";

const TAG = "2026-11-23";
const kasten = (t, n) => {
  const b = emptyBlock();
  b.titles = Array(7).fill(t);
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 16:00", sid: `s-${n}-${i}` }));
  return b;
};
const woche = (namen) => ({ tag: TAG, monday: "2026-11-23T00:00:00.000Z", blocks: namen.map((t, n) => kasten(t, n)) });
const kopie = (x) => JSON.parse(JSON.stringify(x));
/** `dupB(bi)` « daneben » : la copie (identités neuves, hors de la ligne) en bi+1. */
const dup = (w, bi) => { const m = kopie(w); m.blocks.splice(bi + 1, 0, blockMitNeuenSids(ausDerZeile(kopie(w.blocks[bi])))); return m; };
const titel = (w) => w.blocks.map((b) => b.titles[0] + (String(b.days[0].sid).startsWith("s-") ? "" : "*"));

describe("EXT-26 · Duplizieren daneben — l'enregistrement fusionné garde la copie à sa place", () => {
  const B = woche(["Alpha", "Beta", "Gamma", "Delta"]);

  it("① serveur = base (chaque enregistrement) : la copie reste directement derrière sa source", () => {
    const f = planZusammenfuehren(B, dup(B, 1), kopie(B));
    expect(titel(f.ergebnis)).toEqual(["Alpha", "Beta", "Beta*", "Gamma", "Delta"]);
    expect(f.konflikte).toEqual([]);
  });

  it("② le serveur a changé un Kasten (sans réordonner) : sa modification tient ET la copie reste à sa place", () => {
    const S = kopie(B); S.blocks[3].days[2].uhrzeit = "06:00 - 14:00";
    const f = planZusammenfuehren(B, dup(B, 1), S);
    expect(titel(f.ergebnis)).toEqual(["Alpha", "Beta", "Beta*", "Gamma", "Delta"]);
    expect(f.ergebnis.blocks[4].days[2].uhrzeit).toBe("06:00 - 14:00");
  });

  it("③ chacun a ajouté un Kasten : le mien derrière sa source, celui du serveur derrière SON voisin", () => {
    const S = kopie(B); S.blocks.splice(1, 0, kasten("Neu-Server", 9));   // le collègue a inséré après Alpha
    const f = planZusammenfuehren(B, dup(B, 1), S);
    expect(titel(f.ergebnis)).toEqual(["Alpha", "Neu-Server", "Beta", "Beta*", "Gamma", "Delta"]);
  });

  it("④ la copie du DERNIER Kasten reste le dernier ; une copie ans Ende (dupEnde) reste à la fin", () => {
    expect(titel(planZusammenfuehren(B, dup(B, 3), kopie(B)).ergebnis)).toEqual(["Alpha", "Beta", "Gamma", "Delta", "Delta*"]);
    const M = kopie(B); M.blocks.push(blockMitNeuenSids(ausDerZeile(kopie(B.blocks[1]))));
    expect(titel(planZusammenfuehren(B, M, kopie(B)).ergebnis)).toEqual(["Alpha", "Beta", "Gamma", "Delta", "Beta*"]);
  });

  it("⑤ la chaîne de dupB : après la réindexation de state:ln ET l'enregistrement fusionné, chaque LN pend encore à SON Kasten", () => {
    const ln = { [`${TAG}|0|1`]: { fileId: "ln-alpha" }, [`${TAG}|2|1`]: { fileId: "ln-gamma" }, [`${TAG}|3|1`]: { fileId: "ln-delta" } };
    const verschoben = nachDuplikationReindexieren({ weekTag: TAG, speicher: { "state:ln": ln } }, 1)["state:ln"];
    const f = planZusammenfuehren(B, dup(B, 1), kopie(B));
    const kastenVon = (fileId) => { const k = Object.keys(verschoben).find((x) => verschoben[x].fileId === fileId); return f.ergebnis.blocks[Number(k.split("|")[1])].titles[0]; };
    expect(kastenVon("ln-alpha")).toBe("Alpha");
    expect(kastenVon("ln-gamma")).toBe("Gamma");
    expect(kastenVon("ln-delta")).toBe("Delta");
    // la Durchführung (clé `<weekTag>_<name>` → `b<bi>:t<d>`) suit de même
    const df = { [`${TAG}_Muster`]: { schichten: { "b2:t1": { st: "nicht_durchgefuehrt", wer: "gamma" } } } };
    const dfNeu = nachDuplikationReindexieren({ weekTag: TAG, speicher: { "state:durchfuehrung": df } }, 1)["state:durchfuehrung"];
    const sk = Object.keys(dfNeu[`${TAG}_Muster`].schichten)[0];
    expect(f.ergebnis.blocks[Number(sk.match(/^b(\d+)/)[1])].titles[0]).toBe("Gamma");
  });

  it("⑥ l'ordre STRITTIG (les deux ont réordonné) reste tranché comme avant : celui du serveur, conflit nommé", () => {
    const M = kopie(B); [M.blocks[2], M.blocks[3]] = [M.blocks[3], M.blocks[2]];
    const S = kopie(B); [S.blocks[0], S.blocks[1]] = [S.blocks[1], S.blocks[0]];
    const f = planZusammenfuehren(B, M, S);
    expect(titel(f.ergebnis)).toEqual(["Beta", "Alpha", "Gamma", "Delta"]);
    expect(f.konflikte.some((k) => k.pfad === "reihenfolge" || /reihenfolge/i.test(String(k.pfad)))).toBe(true);
  });
});
