// ============================================================
//  07.11.2026 · TEAM v37/v39 — ÉTAPE 3-css (B.dispo) + montage Dispo de « Alle Mitarbeiter ».
//  ROUGE sur f2a838958 (prod) : la vue mobile de dispoTeam.js suit 760 px (pas MA_MOBIL_QUERY),
//  10 textes coupés par « … », le bandeau push reste sur l'écran bas, AlleMitarbeiterKanal
//  n'est monté que chez le Mitarbeiter et .alle-kanal / .alle-kopf n'ont aucune règle.
//  Le contrôle à l'écran (14 tailles, vraie app) : scripts/css-mobil/team-v39-responsive.mjs.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { PassThrough } from "node:stream";
import { prerenderToNodeStream } from "react-dom/static";
import { QueryClientProvider } from "@tanstack/react-query";

// 08.11.2026 · KOMM-10 (TRANCHÉ A : réécrit, pas retiré) — « Alle Mitarbeiter » n'est plus un composant monté sous la messagerie :
// c'est la ligne « Alle Mitarbeiter » de l'écran Team (KommTeam, montée par TeamChat), le même fil team_alle_* que l'app MA.
// Le banc garde son intention : un seul montage, nurLesen passé EXPLICITEMENT et qui atteint le fil, aucune diffusion ajoutée.
const gesehen = [];
vi.mock("../../modules/dispoteam/komm/KommTeam.jsx", async (orig) => {
  const m = await orig(); const { createElement } = await import("react");
  return { ...m, default: (props) => { gesehen.push(props); return createElement(m.default, props); } };
});

const { queryClient } = await import("../../data/queryClient.js");
const { MEM, setDemo } = await import("../../lib/storage.js");
const { default: TeamChat } = await import("../../modules/dispoteam/components/TeamChat.jsx");
const { default: TeamPushHinweis } = await import("../../modules/dispoteam/components/TeamPushHinweis.jsx");
const { MA_MOBIL_QUERY, MA_FLACH_QUERY } = await import("../../styles/maV22.js");
const { DISPO_TEAM_CSS } = await import("../../styles/dispoTeam.js");

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const ganz = async (el) => {
  const { prelude } = await prerenderToNodeStream(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
  const out = new PassThrough(); prelude.pipe(out); let s = ""; for await (const c of out) s += c; return s;
};
const ohneLeer = (q) => q.replace(/\s+/g, "");
const KONTO = { email: "eva.einsatz@example.test", id: "k-eva" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); gesehen.length = 0; });

describe("team-3css · « Alle Mitarbeiter » monté dans l'onglet Team de la Disposition", () => {
  it("① TeamChat monte l'écran Team UNE fois, avec nurLesen passé explicitement (false par défaut) ; la ligne « Alle Mitarbeiter » y est, une fois", async () => {
    const html = await ganz(<TeamChat account={KONTO} drole="einsatzleiter" dispoProfiles={[]} dispoMsgs={[]} toast={() => {}} />);
    expect(gesehen.length).toBeGreaterThan(0);
    expect(gesehen.every((p) => p.nurLesen === false)).toBe(true);
    expect((html.match(/data-anker="team\.chat"/g) || []).length).toBe(1);
    expect((html.match(/data-anker="team\.zeile\.alle"/g) || []).length).toBe(1);
    expect(html.indexOf('data-anker="team.chat"')).toBeLessThan(html.indexOf('data-anker="team.zeile.alle"'));
  });
  it("② nurLesen=true atteint l'écran Team (jamais le défaut du composant seul) ; aucune écriture d'Alle n'y est offerte", async () => {
    await ganz(<TeamChat nurLesen account={KONTO} drole="einsatzleiter" dispoProfiles={[]} dispoMsgs={[]} />);
    expect(gesehen.length).toBeGreaterThan(0);
    expect(gesehen.every((p) => p.nurLesen === true)).toBe(true);
    const k = lies("src/modules/dispoteam/komm/KommTeam.jsx");
    expect(k).toMatch(/alleZuLesen = cur === FIX\.alle && sichtbar && !nurLesen/);   // en lecture seule, Alle n'est pas marqué lu
    expect(k).toMatch(/nurLesen \|\| alleReakt === null\) \? null : onReagieren/); // ni réaction
  });
  it("③ le montage : une seule occurrence, nurLesen={!!nurLesen}, aucune diffusion ajoutée, App.jsx inchangé", () => {
    const src = lies("src/modules/dispoteam/components/TeamChat.jsx");
    expect((src.match(/<KommTeam\b/g) || []).length).toBe(1);
    expect(src).toMatch(/<KommTeam[^>]*nurLesen=\{!!nurLesen\}/);
    expect(src).not.toMatch(/<AlleMitarbeiterKanal\b/);
    // 09.11 (KOMM-12, le propriétaire : Postfach natif dans Team) : setMsgs n'est plus qu'un RELAIS vers KommTeam (paramètre + une prop),
    // jamais appelé ici ; toujours aucune diffusion (notificationsRepository, alleSenden) dans TeamChat.
    expect(src).not.toMatch(/notificationsRepository|alleSenden/);
    expect((src.match(/setMsgs/g) || []).length).toBe(3);
    expect(src).toMatch(/[,{]\s*setMsgs = null\s*[,}]/);
    expect(src).toMatch(/<KommTeam[^>]*\ssetMsgs=\{setMsgs\}/);
    expect(src).not.toMatch(/setMsgs\s*\(/);
    expect((lies("src/legacy/App.jsx").match(/<AlleMitarbeiterKanal\b/g) || []).length).toBe(1);   // le montage MA (B.k2) seul
  });
});

describe("team-3css · Team v39 : la vue mobile est celle de l'app MA", () => {
  it("④ chaque @media de mise en page de dispoTeam.js est MA_MOBIL_QUERY ou MA_FLACH_QUERY (plus de 760 px)", () => {
    const qs = [...DISPO_TEAM_CSS.matchAll(/@media\s*([^{]+)\{/g)].map((m) => ohneLeer(m[1])).filter((q) => !/prefers-/.test(q));
    expect(qs).not.toContain("(max-width:760px)");
    const erlaubt = new Set([ohneLeer(MA_MOBIL_QUERY), ohneLeer(MA_FLACH_QUERY), "(max-width:420px)"]);
    expect(qs.filter((q) => !erlaubt.has(q))).toEqual([]);
    expect(qs.filter((q) => q === ohneLeer(MA_MOBIL_QUERY)).length).toBeGreaterThanOrEqual(3);
  });
  it("⑤ rien n'est plus coupé par « … » (v37) : aucun text-overflow:ellipsis, les longs textes passent à la ligne", () => {
    expect(DISPO_TEAM_CSS).not.toMatch(/text-overflow\s*:\s*ellipsis/);
    expect(DISPO_TEAM_CSS).toMatch(/\.dt-zeile-profil\{[^}]*white-space:normal;overflow-wrap:break-word;hyphens:auto/);   // v10 (A 15:00Z) : passe à la ligne sans couper un mot en deux
  });
  it("⑥ écran bas (≤ 520 px) : bandeau push masqué, en-tête du fil à 40 px ; règle de la maison tenue (ni fixed, ni sticky, ni z-index)", () => {
    const flach = DISPO_TEAM_CSS.split("@media " + MA_FLACH_QUERY.replace(/\s+/g, ""))[1] || DISPO_TEAM_CSS.split("@media (max-height:520px) and (max-width:1000px)")[1] || "";
    expect(flach).toMatch(/\.dt-push-hinweis\{display:none\}/);
    expect(flach).toMatch(/\.dt-g-kopf\{min-height:40px;height:40px/);
    expect(DISPO_TEAM_CSS).not.toMatch(/position\s*:\s*(fixed|sticky)|z-index/);
    expect(DISPO_TEAM_CSS).toMatch(/\.alle-kanal\{/);
    expect(DISPO_TEAM_CSS).toMatch(/\.alle-kopf\{/);
  });
  it("⑦ téléphone : le bandeau dit « Auf diesem Gerät aktivieren › », la version longue reste pour l'écran large", async () => {
    const html = await ganz(<TeamPushHinweis statusVorgabe="inaktiv" />);
    expect(html).toContain("Auf diesem Gerät aktivieren ›");
    expect(html).toContain("Benachrichtigungen aktivieren");
    expect(DISPO_TEAM_CSS).toMatch(/\.dt-push-kurz\{display:none\}/);
  });
});
