// ============================================================
//  l-f12 (11.11.2026) — LE FILET D'AVANT RESTAURATION S'ÉCRIVAIT, SE LISAIT ET
//  SE VIDAIT UN MORCEAU APRÈS L'AUTRE.
//
//  Avant chaque restauration, la maison pose son filet : UN MORCEAU PAR CLÉ de
//  la photo (≈ 200), sous des noms NEUFS (`backup:vor_wiederherstellung:g:
//  <génération>:<clé>`), puis l'index bascule EN DERNIER, puis les morceaux du
//  filet d'avant partent. Chaque morceau attendait le précédent : ≈ 200
//  allers-retours pour poser, ≈ 200 pour vider l'ancien, ≈ 200 pour relire au
//  retour. Les morceaux ne se connaissent pas (noms neufs, aucun index ne les
//  nomme avant la bascule) : ils partent par vagues de 12. L'ORDRE QUI COMPTE
//  NE BOUGE PAS : tous les morceaux d'abord, l'index ensuite, le vidage après.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const PRAEFIX = "backup:vor_wiederherstellung:g:";
const Z = { an: false, vol: 0, maxVol: 0, vagues: 0, n: 0, journal: [] };
const zaehlen = async (art, k, lauf) => {
  if (!Z.an || !String(k).startsWith("backup:vor_wiederherstellung")) return lauf();
  Z.n += 1; Z.journal.push({ art, kopf: !String(k).startsWith(PRAEFIX), gen: String(k).startsWith(PRAEFIX) ? String(k).slice(PRAEFIX.length).split(":")[0] : null });
  if (Z.vol === 0) Z.vagues += 1;
  Z.vol += 1; Z.maxVol = Math.max(Z.maxVol, Z.vol);
  await new Promise((r) => setTimeout(r, 2));
  try { return await lauf(); } finally { Z.vol -= 1; }
};
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sSet: (k, v, ...r) => zaehlen("schreib", k, () => echt.sSet(k, v, ...r)),
    sGet: (k, fb) => zaehlen("lies", k, () => echt.sGet(k, fb)) };
});

const S = await import("../../storage.js");
S.setDemo(true);
const { sammleBackup, backupWiederherstellen, vorWiederherstellungVoll, VOR_WIEDERHERSTELLUNG_KEY } = await import("../../backup.js");

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  Object.assign(Z, { an: false, vol: 0, maxVol: 0, vagues: 0, n: 0, journal: [] });
  S.MEM["plan:index"] = ["KW45", "KW46"];
  S.MEM["plan:week:KW45"] = { tag: "KW45", blocks: [] };
  S.MEM["plan:week:KW46"] = { tag: "KW46", blocks: [] };
  S.MEM["app:stammdaten"] = { mitarbeiter: [{ id: "m1", name: "P-MA-01" }] };
  S.MEM["state:projekte"] = [{ id: "pr1", name: "P-PRJ-1" }];
});

const schreibKopf = (j) => j.findIndex((x) => x.art === "schreib" && x.kopf && true);
const genNeu = () => S.MEM[VOR_WIEDERHERSTELLUNG_KEY].gen;

describe("le filet d'avant restauration part par vagues, dans le même ordre", () => {
  it("pose : les morceaux ensemble (12 au plus), l'index APRÈS le dernier morceau", async () => {
    const photo = await sammleBackup();
    Z.an = true;
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    Z.an = false;
    const j = Z.journal.filter((x) => x.art === "schreib");
    const gen = genNeu();
    const teile = j.map((x, i) => (x.gen === gen ? i : -1)).filter((i) => i >= 0);
    expect(teile.length, "un morceau par clé de la photo").toBeGreaterThan(100);
    expect(Math.max(...teile), "l'index bascule en dernier").toBeLessThan(schreibKopf(j));
    expect(Z.maxVol, "les morceaux partent ensemble").toBeGreaterThan(1);
    expect(Z.maxVol, "jamais plus de 12 à la fois").toBeLessThanOrEqual(12);
    expect(Z.vagues, "au plus une vague pour 6 gestes").toBeLessThanOrEqual(Math.ceil(Z.n / 6) + 6);
  });

  it("seconde restauration : les morceaux du filet d'avant partent par vagues, APRÈS la bascule ; le filet rendu est entier", async () => {
    const photo = await sammleBackup();
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    const genAlt = genNeu();
    S.MEM["state:projekte"] = [{ id: "pr2", name: "P-PRJ-2" }];
    Z.an = true;
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    Z.an = false;
    const j = Z.journal.filter((x) => x.art === "schreib");
    expect(genNeu()).not.toBe(genAlt);
    const alt = j.map((x, i) => (x.gen === genAlt ? i : -1)).filter((i) => i >= 0);
    expect(alt.length, "l'ancien filet est vidé").toBeGreaterThan(100);
    expect(Math.min(...alt), "vidage après la bascule de l'index").toBeGreaterThan(schreibKopf(j));
    expect(Object.keys(S.MEM).filter((k) => k.startsWith(PRAEFIX + genAlt + ":") && S.MEM[k] != null), "aucun morceau de l'ancien filet ne reste").toEqual([]);
    expect(Z.maxVol).toBeGreaterThan(1);
    expect(Z.maxVol).toBeLessThanOrEqual(12);
    Object.assign(Z, { an: true, vol: 0, maxVol: 0, vagues: 0, n: 0, journal: [] });
    const filet = await vorWiederherstellungVoll();
    Z.an = false;
    expect(filet.keys["state:projekte"], "le filet porte l'état d'avant le second geste").toEqual([{ id: "pr2", name: "P-PRJ-2" }]);
    expect(Object.keys(filet.keys).length).toBeGreaterThan(100);
    expect(Z.maxVol, "la relecture du filet part par vagues").toBeGreaterThan(1);
    expect(Z.maxVol).toBeLessThanOrEqual(12);
  });
});
