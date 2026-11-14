// 14.11.2026 · M1.allumage (train 42, ST-22 = c-stat 08) · LES CIBLES DE LA STATISTIK AU BUREAU.
//
// L'ITEM dit : « au bureau les boutons tombent a 35 px ». Le depot T42/ST-22.txt ne donnait AUCUNE ligne :
// le plan ne cite pas de numero et le banc rouge d'origine nomme l'ecran, pas la regle CSS. Cette sonde
// remplace l'estimation par une mesure : elle NOMME chaque cible sous le seuil, sa classe, sa hauteur, et
// la regle CSS qui lui donne cette hauteur.
//
// CE QU'ON SAIT DEJA, par lecture (styles.js l.4388-4392) : la garde
//   `.btn,.btn-ghost,.btn-dark,.stk .btn{min-height:44px}`
// est DANS `@media(max-width:640px)`. Au-dessus de 640 px elle ne joue pas, et rien d'autre ne tient ces
// boutons. C'est l'hypothese que la sonde confirme ou renverse.
//
// Les quatre ecrans de la Statistik sont les vues rentab / statzuord / statkosten / defizit (App.jsx l.3450).
// Seuil : 44 px (clause 228 de la maison). La sonde RAPPORTE aussi les cibles entre 24 et 44 px a part,
// parce que 24 px est le plancher legal (WCAG 2.5.8) : ce sont deux comptes differents, et le choix du
// seuil au bureau appartient a M5, pas a moi.
//
// Usage : node scripts/css-mobil/stat-ziele-bureau.mjs <url> <sortie.json> [variante]
//   variante « mit-korrektur » : la sonde pose elle-meme la garde 44 px au bureau pour les boutons de la
//     Statistik. TEMOIN de la correction : il DOIT faire tomber le compte a 0.
import "../sondes-garde/nur-vitest.cjs";   // 14.11 · sondes-garde (train 34) : refuse hors vitest / garde / piege
import { writeFileSync } from "node:fs"; const { chromium } = (await import("../lib/playwright-garde.mjs"));
const U = process.argv[2], OUT = process.argv[3], ART = process.argv[4] || "";
const G = [[1440, 900], [1280, 800]];           // le BUREAU : c'est de lui que parle l'item
const VUES = ["rentab", "statzuord", "statkosten", "defizit"];
// On mesure L'ECRAN, pas la coque. La coque (barre du haut, pastilles de Zentrale, cloche, loupe,
// Tutorial) est partagee par TOUS les ecrans et ses 40 px sont un choix ecrit de la maison
// (kopf.js : width:40px;height:40px). La compter ici ferait de ST-22 un chantier de coque, ce
// qu'il n'est pas. Elle est quand meme relevee, a part, dans `schale` : rien n'est cache.
const SEL = ".content button:not([disabled]), .content .btn, .content .btn-ghost, .content .btn-dark, .content .btn-prim, .content .linkbtn, .content .conf-pill";
const SCHALE = ".mainbar, .zentrale-glied, .nbell, .mbt, .tut-anstoss, .side-nav, .side, .mobbar, .demo-bar, .nav-faden";
const b = await chromium.launch(); const out = []; let rot = 0;

const p = await (await b.newContext({ viewport: { width: G[0][0], height: G[0][1] } })).newPage();
await p.goto(U + "/?demo=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(5000);
for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
// LA LIGNE PROPOSEE, telle quelle, sans !important : c'est la regle .stk .btn.ghost de styles.js
// l.3345 a laquelle on ajoute min-height. Rien de plus large : la mesure ne montre qu'UNE cible.
if (ART === "mit-korrektur") await p.addStyleTag({ content: ".stk .btn.ghost{min-height:44px}" });

for (const [w, h] of G) {
  await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(600);
  for (const v of VUES) {
    await p.evaluate((v) => { const x = document.querySelector(`.side-nav [data-view="${v}"]`); x && x.click(); }, v);
    await p.waitForTimeout(1600);
    // On descend jusqu'en bas : ce qui ne s'affiche qu'une fois vu doit etre mesure aussi.
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(700);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
    const r = await p.evaluate(([sel, schale]) => {
      // DEUX COMPTES, ET ILS NE DISENT PAS LA MEME CHOSE :
      //  nArten    = le nombre de SORTES fautives (une classe, une hauteur) ;
      //  nElemente = le nombre de BOUTONS reellement sous le seuil, a l'ecran.
      // Premiere passe, je n'avais sorti que les sortes : « 1 cible » alors qu'il y en a des dizaines.
      // L'item dit « les boutons », au pluriel : c'est nElemente qui lui repond.
      const vus = new Set(); const unter44 = []; const unter24 = []; let nElemente = 0, nElemente24 = 0;
      for (const e of document.querySelectorAll(sel)) {
        if (e.closest(schale) || e.matches(schale)) continue;
        if (e.disabled || e.type === "checkbox" || e.type === "radio" || e.type === "hidden") continue;
        const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") continue;
        const b = e.getBoundingClientRect(); if (b.width < 3 || b.height < 3) continue;
        if (b.height >= 43.5) continue;
        nElemente++; if (b.height < 23.5) nElemente24++;
        const nom = `${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")}`;
        const cle = `${nom} ${Math.round(b.height)}px`; if (vus.has(cle)) continue; vus.add(cle);
        const fiche = { nom, h: Math.round(b.height * 10) / 10, minH: cs.minHeight, pad: `${cs.paddingTop}/${cs.paddingBottom}`, fs: cs.fontSize, mot: (e.textContent || "").trim().slice(0, 22) };
        unter44.push(fiche); if (b.height < 23.5) unter24.push(fiche);
      }
      unter44.sort((a, b) => a.h - b.h);
      // La coque, relevee a part et jamais comptee dans le verdict.
      const sch = new Set();
      for (const e of document.querySelectorAll(schale + ", " + schale.split(", ").map((x) => x + " button").join(", "))) {
        const b = e.getBoundingClientRect(); if (b.height < 3 || b.height >= 43.5) continue;
        if (e.tagName !== "BUTTON") continue;
        sch.add(`${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")} ${Math.round(b.height)}px`);
      }
      // RECENSEMENT de TOUTES les cibles de l'ecran, pas seulement les fautives : c'est lui qui dira,
      // en comparant nominal et correction, quels elements la ligne deplace vraiment.
      const alle = [];
      for (const e of document.querySelectorAll(sel)) {
        if (e.closest(schale) || e.matches(schale)) continue;
        const b = e.getBoundingClientRect(); if (b.width < 3 || b.height < 3) continue;
        alle.push(`${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")}:${Math.round(b.height * 10) / 10}`);
      }
      alle.sort();
      return { alle: alle.slice(0, 80), nAlle: alle.length, nElemente, nElemente24, unter44: unter44.slice(0, 14), nArten: unter44.length, n24Arten: unter24.length, kleinste: unter44.length ? unter44[0].h : null, schale: [...sch].slice(0, 8) };
    }, [SEL, SCHALE]);
    out.push({ w, h, v, ...r }); rot += r.nElemente;
  }
}
await b.close(); writeFileSync(OUT, JSON.stringify({ rot, art: ART || "nominal", out }, null, 1));
console.log(`stat-ziele-bureau (${ART || "nominal"}) : ${G.length} tailles x ${VUES.length} vues, ${rot} BOUTON(S) sous 44 px`);
for (const e of out) console.log(` ${e.w}x${e.h} ${e.v} : ${e.nElemente} boutons sous 44 (${e.nArten} sorte(s), ${e.nElemente24} sous 24) min=${e.kleinste}px ${e.unter44.slice(0, 4).map((x) => x.nom + " " + x.h).join(" | ")}   [coque: ${(e.schale || []).join(", ")}]`);
process.exit(rot ? 1 : 0);
