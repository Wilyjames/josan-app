// ============================================================
//  l-f12 (11.11.2026) — LA SAUVEGARDE LISAIT UNE CLÉ APRÈS L'AUTRE.
//
//  `sammleBackup` attendait chaque `sGet` avant de lancer le suivant : autant
//  d'allers-retours que de clés (≈ 250 magasins + semaines + pièces + fils +
//  vignettes). Or le lecteur groupé de la maison (`lib/rohLesung.js`, allumé
//  par main.jsx) ne groupe que les lectures parties AU MÊME INSTANT, 60 au
//  plus : lues une à une, aucune n'était jamais groupée.
//
//  Ce banc mesure sur la vraie porte, avec un `sGet` qui met 4 ms à répondre
//  et qui compte : combien de lectures, combien en vol à la fois, combien de
//  « vagues » (instants où une lecture part alors qu'aucune n'est en vol).
//  La photo, elle, doit rester la même à l'octet près — ordre des clés compris.
//  MESURE (le périmètre + 30 semaines + 40 pièces + 20 fils + 12 Mitarbeiter, 4 ms par lecture) :
//    avant : 221 lectures, 221 vagues, 1 en vol au plus, 933 ms ;
//    après : voir la ligne « [mesure] » du banc et le RAPPORT.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const Z = { lectures: 0, vol: 0, maxVol: 0, vagues: 0, ms: 4, ordre: [] };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async (k, fb) => {
      Z.lectures += 1; Z.ordre.push(k);
      if (Z.vol === 0) Z.vagues += 1;
      Z.vol += 1; Z.maxVol = Math.max(Z.maxVol, Z.vol);
      await new Promise((r) => setTimeout(r, Z.ms));
      try { return await echt.sGet(k, fb); } finally { Z.vol -= 1; }
    },
  };
});

const S = await import("../../storage.js");
S.setDemo(true);
const { sammleBackup, BACKUP_KEYS } = await import("../../backup.js");

async function maison() {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  const wochen = Array.from({ length: 30 }, (_, i) => "KW" + String(i + 1).padStart(2, "0"));
  S.MEM["plan:index"] = wochen;
  for (const t of wochen) S.MEM["plan:week:" + t] = { tag: t, blocks: [] };
  S.MEM["app:stammdaten"] = { mitarbeiter: Array.from({ length: 12 }, (_, i) => ({ id: "m" + i, name: "P-MA-" + i })) };
  S.MEM["state:fileindex"] = Array.from({ length: 40 }, (_, i) => "f" + i);
  for (let i = 0; i < 40; i++) S.MEM["file:f" + i] = { name: "P-" + i + ".jpg", data: "x".repeat(50) };
  S.MEM["state:chatindex"] = Array.from({ length: 20 }, (_, i) => "k" + i);
  for (let i = 0; i < 20; i++) S.MEM["chat:konv:k" + i] = [{ id: "n" + i, text: "Test" }];
  for (let i = 0; i < 12; i += 2) S.MEM["foto:m" + i] = "data:image/png;base64,AA";
  S.MEM["state:projekte"] = [{ id: "pr1", name: "P-PRJ" }];
}

beforeEach(async () => { await maison(); Object.assign(Z, { lectures: 0, vol: 0, maxVol: 0, vagues: 0, ordre: [] }); });

describe("la sauvegarde lit par vagues, et rend la même photo", () => {
  it("les lectures partent groupées : peu de vagues, jamais plus de 24 en vol", async () => {
    const t0 = Date.now();
    const photo = await sammleBackup();
    const ms = Date.now() - t0;
    const mesure = `[mesure] sammleBackup : ${Z.lectures} lectures, ${Z.vagues} vagues, ${Z.maxVol} en vol au plus, ${ms} ms`;
    const ziel = (globalThis.process && globalThis.process.env && globalThis.process.env.L_F12_MESURE) || "";
    if (ziel) (await import("node:fs")).writeFileSync(ziel, mesure + "\n");   // la mesure du RAPPORT, sur demande
    expect(Z.lectures, "le périmètre est lu en entier").toBeGreaterThanOrEqual(BACKUP_KEYS.length + 30 + 40 + 20);
    expect(Z.maxVol, "les lectures partent ensemble").toBeGreaterThan(1);
    expect(Z.maxVol, "mais jamais une rafale sans borne").toBeLessThanOrEqual(24);
    expect(Z.vagues, "au plus une vague pour 8 lectures en moyenne").toBeLessThanOrEqual(Math.ceil(Z.lectures / 8));
    expect(photo.keys["file:f39"], "les pièces sont là").toBeTruthy();
    expect(photo.keys["chat:konv:k19"], "les fils aussi").toBeTruthy();
    expect(photo.keys["plan:week:KW30"], "les semaines aussi").toBeTruthy();
  });

  it("l'ordre des clés de la photo ne dépend pas de l'ordre des réponses", async () => {
    const a = Object.keys((await sammleBackup()).keys);
    // des réponses dans le désordre : les plus tardives d'abord
    let n = 0; const echtMs = Z.ms;
    Object.defineProperty(Z, "ms", { get: () => 1 + ((n++ * 7) % 5), configurable: true });
    const b = Object.keys((await sammleBackup()).keys);
    Object.defineProperty(Z, "ms", { value: echtMs, writable: true, configurable: true });
    expect(b).toEqual(a);
    expect(a.indexOf("plan:index")).toBe(0);
    expect(a.indexOf("file:f0")).toBeLessThan(a.indexOf("file:f39"));
    expect(a.indexOf("chat:konv:k0")).toBeLessThan(a.indexOf("file:f0"));
  });
});
