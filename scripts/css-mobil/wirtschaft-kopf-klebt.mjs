// 14.11.2026 · M1.allumage (train 42, ST-21) · L'EN-TETE DE L'ECRAN WIRTSCHAFT SOUS LE FIL A 3 NIVEAUX.
//
// L'ITEM. `.wis-kopf` (styles.js l.13722) est `position:sticky;top:0`. Au-dessus de lui, la maison a un
// en-tete qui colle AUSSI : la .mainbar, et au-dessus le fil `.nav-faden`. Quand ce fil a TROIS niveaux
// (Zentrale > Ressort > ecran), il prend sa propre ligne de 36 px et pousse la .mainbar a top:36px
// (styles/refonte/kopf.js). Colle a 0, l'en-tete de l'ecran passe donc SOUS tout cela : on perd le choix
// du chantier, la completude et le verdict — exactement ce que le commentaire de styles.js l.13718-13721
// promet de garder sous les yeux.
//
// CE QUE LA SONDE MESURE, et rien d'autre :
//   kopfUnten  = le bas de la chaine collee du haut (barre demo + fil + .mainbar), mesure, pas estimee ;
//   wisTop     = le haut de `.wis-kopf` APRES defilement ;
//   recouvert  = kopfUnten - wisTop, en px (> 1 : l'en-tete est passe dessous) ;
//   cache      = elementFromPoint au milieu du bord haut de `.wis-kopf` ne rend pas `.wis-kopf` ;
//   niveaux    = le nombre de morceaux du fil (c'est lui qui dit si on est au cas « 3 niveaux ») ;
//   rfUnten    = la valeur calculee de --rf-kopf-unten, la variable que la maison pose DEJA pour ca.
// ROUGE si recouvert > 1 px.
//
// Usage : node scripts/css-mobil/wirtschaft-kopf-klebt.mjs <url> <sortie.json> [variante]
//   variante « mit-korrektur » : la sonde pose elle-meme top:var(--rf-kopf-unten) sur .wis-kopf.
//     C'est le TEMOIN DE LA CORRECTION : il DOIT passer au vert. Sans variante, la sonde DOIT rougir.
import "../sondes-garde/nur-vitest.cjs";   // 14.11 · sondes-garde (train 34) : refuse hors vitest / garde / piege
import { writeFileSync } from "node:fs"; const { chromium } = (await import("../lib/playwright-garde.mjs"));
const U = process.argv[2], OUT = process.argv[3], ART = process.argv[4] || "";
// Bureau d'abord, telephone ensuite : l'item parle des deux.
// 1500 et 1440 : la ligne unique du fil. 1300 : LA BORNE EXACTE de @media(min-width:1300px), ou vit
// toute la chaine --rf-kopf-unten. 1280 et 1024 : juste en dessous, ou la maison n'a rien pose (ni pour
// .wis-kopf, ni pour ses quatre freres .schirm-kopf). 430 et 390 : le telephone.
const G = [[1500, 900], [1440, 900], [1300, 900], [1280, 800], [1024, 768], [430, 932], [390, 844]];
const b = await chromium.launch(); const out = []; let rot = 0;

async function pageBereit(w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(U + "/?demo=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(5000);
  // L'ecran Wirtschaft, c'est la vue « defizit » (App.jsx l.3450 : ["defizit","Wirtschaft"]).
  await p.evaluate(() => { const x = document.querySelector('.side-nav [data-view="defizit"]'); x && x.click(); });
  await p.waitForFunction(() => !!document.querySelector(".wis-kopf"), null, { timeout: 90000 });
  await p.waitForTimeout(1500);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => null);
  // La correction se pose EXACTEMENT comme la vraie ligne : sans !important (kopf.js a un plafond
  // « aucun !important », banc p0). Elle doit donc gagner par la seule specificite.
  // ELLE SE POSE DANS SA VRAIE MEDIA QUERY. Premiere passe, je l'avais posee a la racine : sous 1300 px
  // --rf-kopf-unten n'existe pas, `top:var(--rf-kopf-unten)` devenait invalide et `top` retombait a
  // `auto` — l'en-tete ne collait plus du tout. Le faux rouge venait de mon injection, pas de la ligne.
  if (ART === "mit-korrektur") await p.addStyleTag({ content: "@media screen and (min-width:1300px){.shell .main:has(>.mainbar+.nav-faden)>.content :is(.schirm-kopf,.ze-filter,.wis-kopf){top:var(--rf-kopf-unten)}}" });
  return { p, fe };
}

for (const [w, h] of G) {
  const { p, fe } = await pageBereit(w, h);
  // ON DESCEND DANS LE BON CONTENEUR. Un `position:sticky` ne colle que dans SON ancetre qui defile :
  // faire defiler la fenetre quand c'est une boite interieure qui defile ne prouve rien (vu au telephone,
  // premiere passe : .wis-kopf sortait de l'ecran a -644 px, simplement parce que je poussais la fenetre).
  const scroller = await p.evaluate(() => {
    const k = document.querySelector(".wis-kopf"); if (!k) return null;
    for (let e = k.parentElement; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/(auto|scroll|overlay)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 4)
        return `${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")}`;
    }
    return "(fenetre)";
  });
  await p.evaluate(() => {
    const k = document.querySelector(".wis-kopf"); if (!k) return;
    for (let e = k.parentElement; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/(auto|scroll|overlay)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 4) { e.scrollTop += 900; return; }
    }
    window.scrollBy(0, 900);
  });
  await p.waitForTimeout(900);
  const m = await p.evaluate(() => {
    const k = document.querySelector(".wis-kopf"); if (!k) return { fehlt: true };
    const kr = k.getBoundingClientRect();
    // LA CHAINE COLLEE DU HAUT : tout ce qui colle ou est fixe, pose dans le premier tiers de la fenetre,
    // qui n'est ni la navigation laterale, ni l'en-tete mesure lui-meme. On garde le bas le plus bas.
    let kopfUnten = 0; const chaine = [];
    for (const e of document.querySelectorAll("body *")) {
      if (e === k || k.contains(e) || e.contains(k)) continue;
      const cs = getComputedStyle(e); if (cs.position !== "sticky" && cs.position !== "fixed") continue;
      if (e.closest(".side-nav,.side,.mobbar")) continue;
      const r = e.getBoundingClientRect();
      if (r.height < 4 || r.width < 40 || r.top > innerHeight / 3 || r.bottom <= 0) continue;
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      chaine.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")} ${Math.round(r.top)}->${Math.round(r.bottom)}`);
      if (r.bottom > kopfUnten) kopfUnten = r.bottom;
    }
    const x = Math.round(kr.left + kr.width / 2), y = Math.round(kr.top + 2);
    const ep = document.elementFromPoint(x, y);
    // La variable se LIT SUR L'ELEMENT LUI-MEME : elle s'herite, et la lire sur un ancetre choisi
    // au hasard la donne « non posee » alors qu'elle vaut bien quelque chose ici (vu en premiere passe).
    return {
      niveaux: document.querySelectorAll(".nav-faden .nav-faden-liste>li").length,
      rfUnten: getComputedStyle(k).getPropertyValue("--rf-kopf-unten").trim() || "(non posee)",
      wisTop: Math.round(kr.top), wisOben: getComputedStyle(k).top, wisZ: getComputedStyle(k).zIndex,
      kopfUnten: Math.round(kopfUnten), chaine: chaine.slice(0, 6),
      recouvert: Math.round(kopfUnten - kr.top),
      // POURQUOI il ne colle pas, quand il ne colle pas : un ancetre dont le debordement n'est pas
      // « visible » fabrique un conteneur de defilement et casse le sticky. On les nomme au lieu de
      // supposer. (Vu au telephone : wisTop negatif, l'en-tete part avec la page.)
      schnitt: (() => { const l = []; for (let e = k.parentElement; e && e !== document.documentElement; e = e.parentElement) {
        const c = getComputedStyle(e); if (c.overflowX !== "visible" || c.overflowY !== "visible")
          l.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")} ${c.overflowX}/${c.overflowY}`); }
        return l.slice(0, 5); })(),
      klebt: Math.abs(kr.top - (parseFloat(getComputedStyle(k).top) || 0)) < 2,
      cache: !!ep && !(ep === k || k.contains(ep)),
      cachePar: ep ? `${ep.tagName.toLowerCase()}.${String(ep.className).trim().split(/\s+/).slice(0, 2).join(".")}` : null,
    };
  });
  m.w = w; m.h = h; m.scroller = scroller; m.fehler = fe.slice(0, 2);
  // LE VERDICT NE PORTE QUE SUR CE QUE LA LIGNE COUVRE : >= 1300 px, la ou la maison a pose sa chaine
  // (@media min-width:1300px, kopf.js). En dessous, et au telephone, le defaut existe AUSSI — c'est
  // mesure, c'est dit, mais ce n'est pas ST-21 : les quatre freres de .wis-kopf (.schirm-kopf, .ze-filter)
  // y sont logees a la meme enseigne, et personne ne me l'a demande.
  m.imBereich = w >= 1300;
  m.rot = m.imBereich ? (m.fehlt || m.recouvert > 1 ? 1 : 0) : 0; rot += m.rot;
  out.push(m); await p.context().close();
}
await b.close(); writeFileSync(OUT, JSON.stringify({ rot, art: ART || "nominal", out }, null, 1));
console.log(`wirtschaft-kopf-klebt (${ART || "nominal"}) : ${G.length} tailles, ${rot} rouge(s) sur les ${out.filter((m) => m.imBereich).length} tailles >= 1300 px`);
for (const m of out) console.log(` ${m.w}x${m.h}${m.imBereich ? "" : " (hors portee)"} [${m.scroller}] niveaux=${m.niveaux} rf=${m.rfUnten} top=${m.wisOben} wisTop=${m.wisTop} kopfUnten=${m.kopfUnten} recouvert=${m.recouvert} klebt=${m.klebt} cache=${m.cache}${m.cachePar ? " (" + m.cachePar + ")" : ""}${m.schnitt && m.schnitt.length ? " coupe:" + m.schnitt.join(",") : ""}`);
process.exit(rot ? 1 : 0);
