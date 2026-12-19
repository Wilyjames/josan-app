// ============================================================
//  10.11.2026 · AUDIT 2 (fonction) · F2 — PLUS DE `lazy()` NU.
//
//  Constat : l'écran Team de la Disposition (KommTeam) et la Kopfleiste
//  (DispoTeamKopf) chargeaient cinq pièces par `lazy(() => import(…))` posé
//  sous un simple <Suspense>. Les chunks hachés ne sont PAS pré-cachés
//  (public/sw.js : cache à la demande) : hors ligne, ou juste après un
//  déploiement, l'import échoue, React.lazy relance l'erreur au rendu et elle
//  remonte jusqu'à la SEULE barrière au-dessus — celle de la racine
//  (main.jsx / AuthGate : `faul(() => import("./legacy/App.jsx"))`). Toute
//  l'application est remplacée par « Dieser Bereich konnte nicht geladen
//  werden », le message en cours de frappe avec. C'est exactement ce que
//  l'en-tête de FaulerBildschirm.jsx interdit (« ON PASSE PAR faul() ET NON
//  PAR React.lazy NU », 08.08.2026).
//
//  ① `faul(lade, { still: true })` : la même barrière et le même rechargement
//     du chunk, sans gabarit d'attente (comme le `fallback={null}` d'avant) ;
//  ② les cinq pièces passent par lui ;
//  ③ garde de structure : aucun `lazy(` nu dans src/, hors de l'aide.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { faul } from "../../../components/FaulerBildschirm.jsx";

const lies = (p) => readFileSync(p, "utf8");
const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

describe("audit2 F2 · faul(…, { still })", () => {
  it("① pendant le téléchargement : rien à l'écran avec `still`, le gabarit de la maison sans", () => {
    const nie = () => new Promise(() => {});
    const Still = faul(nie, { still: true });
    const Laut = faul(nie);
    expect(renderToStaticMarkup(<Still />)).not.toContain("skel-karte");
    expect(renderToStaticMarkup(<Still />)).not.toContain("Wird geladen");
    expect(renderToStaticMarkup(<Laut />)).toContain("skel-karte");
  });
  it("① `still` garde la barrière et le rechargement du chunk (même fabrique, une seule option)", () => {
    const src = ohneKommentare(lies("src/components/FaulerBildschirm.jsx"));
    expect(src).toMatch(/export function faul\(lade, \{ still = false \} = \{\}\) \{/);
    expect(src).toContain("<React.Suspense fallback={still ? null : <LadeWache kompakt>");
    // la barrière entoure TOUJOURS le Suspense, quelle que soit l'option
    expect(src).toMatch(/<Grenze>\{direkt \? React\.createElement\(direkt, props\) : \(\s*<React\.Suspense fallback=\{still \? null : /);
    expect(src).toContain("ladeMitNachladen(lade, {");
  });
  it("① un module préchargé se pose tout de suite, avec ou sans `still`", async () => {
    const Stueck = () => <b data-x="da">da</b>;
    const F = faul(() => Promise.resolve({ default: Stueck }), { still: true });
    await F.vorladen();
    expect(renderToStaticMarkup(<F />)).toBe('<b data-x="da">da</b>');
  });
});

describe("audit2 F2 · les pièces de Team passent par faul()", () => {
  const K = ohneKommentare(lies("src/modules/dispoteam/komm/KommTeam.jsx"));
  const Kopf = ohneKommentare(lies("src/modules/dispoteam/components/DispoTeamKopf.jsx"));
  it("② KommTeam : DispoFaden, GruppeBearbeiten, DispoGruppeProfil, DispoAnforderungen", () => {
    expect(K).toContain('const DispoFaden = faul(() => import("../../chat/components/DispoChatFaeden.jsx").then((m) => ({ default: m.DispoFaden })), { still: true });');
    expect(K).toContain('const GruppeBearbeiten = faul(() => import("../../chat/components/TeamGruppen.jsx").then((m) => ({ default: m.GruppeBearbeiten })), { still: true });');
    expect(K).toContain('const DispoGruppeProfil = faul(() => import("./DispoGruppeProfil.jsx"), { still: true });');
    expect(K).toContain('const DispoAnforderungen = faul(() => import("../../anforderungen/components/DispoAnforderungen.jsx"), { still: true });');
    expect(K).toContain('import { faul } from "../../../components/FaulerBildschirm.jsx";');
    expect(K).not.toMatch(/\blazy\b/);
  });
  it("② DispoTeamKopf (coquille de la Dispo) : la fenêtre passe par faul()", () => {
    expect(Kopf).toContain('const DispoTeamPanel = faul(() => import("./DispoTeamPanel.jsx"), { still: true });');
    expect(Kopf).not.toMatch(/\blazy\b/);
  });
});

describe("audit2 F2 · garde de structure", () => {
  it("③ aucun `lazy(` nu dans src/ : seul FaulerBildschirm.jsx appelle React.lazy", () => {
    const fautifs = [];
    const lauf = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(p); continue; }
        if (!/\.(js|jsx)$/.test(e.name) || /\.test\./.test(e.name)) continue;
        if (p.replace(/\\/g, "/").endsWith("src/components/FaulerBildschirm.jsx")) continue;
        const t = ohneKommentare(lies(p));
        if (/(^|[^.\w])lazy\(\s*\(\s*\)\s*=>/m.test(t) || /React\.lazy\(/.test(t)) fautifs.push(p);
      }
    };
    lauf("src");
    expect(fautifs, "lazy() nu : passer par faul() (components/FaulerBildschirm.jsx)").toEqual([]);
  });
});
