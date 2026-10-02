// ============================================================
//  LA MESURE D UN ECRAN REDESSINE (clause 311, etalon §3 et §6).
//
//    JOSAN_URL=http://localhost:4185 node scripts/handbuch/redesign-311-messen.mjs <ecran> <avant|apres>
//
//  Pour chaque largeur (1440 et 375), l app est chargee A NEUF a la largeur,
//  l ecran ouvert par sa porte (celle de revue-premium-30-09.mjs), tout ce
//  qui se replie OUVERT, puis l ecran est mesure DEUX FOIS (deux chargements)
//  : deux mesures qui doivent tomber d accord. Ensuite le conteneur est
//  balaye AU PIXEL (etalon §6.5) pour les debordements et les mots coupes.
//
//  Ce qui se mesure, et rien d autre (etalon §3, §4) :
//   · le defilement horizontal de la page ;
//   · les cadres qui debordent (scrollWidth > clientWidth + 1), defileurs
//     voulus comptes a part ;
//   · les cibles sous 44 px au telephone ;
//   · les mots coupes en leur milieu, par attribution CARACTERE par
//     caractere (treizieme faute) ;
//   · les boites plus etroites que leur plus long mot, mesure dans LEUR
//     police : le texte vertical que le compte de lignes ne voit pas (onzieme faute) ;
//   · les textes ecrits a la verticale : moins de 60 % de leur rangee et
//     plus de six lignes (neuvieme faute) ;
//   · les pastilles fendues (dixieme... premiere faute) ;
//   · les ancres, les boutons pleins, les aides permanentes, la hauteur.
//
//  Une capture sert a MONTRER ; tous les chiffres viennent d ici, du DOM.
//  Le masque n est pas pose ici : rien n est photographie.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { SCHIRME, demo, thema, zeigen } from "./revue-premium-30-09.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const [ID, PHASE = "avant"] = process.argv.slice(2);
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/REDESIGN-311", ID, PHASE);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** La racine de l ecran, dans la page : ce qui est mesure. */
const WURZEL = {
  datencenter: `(() => { const t = [...document.querySelectorAll(".sec-t")].find((x) => /^DATENCENTER/.test(x.textContent.trim()));
    return t ? t.closest(".kf-lt") : null; })()`,
  kunden: `document.querySelector('[data-anker="stammdaten.kunden"]')`,
  "pflichten-deckung": `document.querySelector('[data-anker="pflichten.deckung"]')`,
  "stammdaten-kombinationen": `(() => { const a = document.querySelector('[data-anker="stammdaten.kombinationen"]'); return a ? a.closest("section.sec") : null; })()`,
};

function messen(wurzelAusdruck) {
  // Dans la page. Rend un objet de nombres et quelques exemples nommes.
  const root = eval(wurzelAusdruck); // eslint-disable-line no-eval
  if (!root) return { fehlt: true };
  // Une aide derriere un depliant FERME n est pas permanente : on la note
  // avant d ouvrir tout ce qui se replie (etalon §4, douzieme faute).
  const repliees = new Set();
  root.querySelectorAll("details:not([open]) :is(.hint, .sec-sub, .kst-hinweis, .kst-quelle)").forEach((e) => repliees.add(e));
  // CE QU ON VOIT EN PREMIER se mesure dans l etat ou l ecran s ouvre, donc
  // AVANT d ouvrir les depliants ; tout le reste se mesure depliant ouvert.
  const erste0 = root.querySelector("table tbody tr, .kst-zeile, .kf-item:not(.blau), .kf-item");
  const ersteAb = erste0 ? Math.round(erste0.getBoundingClientRect().top - root.getBoundingClientRect().top) : null;
  const hoehe0 = Math.round(root.getBoundingClientRect().height);
  root.querySelectorAll("details").forEach((d) => { d.open = true; });
  // Un element du lecteur d ecran (1 px, decoupe) n est pas un debordement.
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden"; };
  const name = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "")
    + (e.dataset && e.dataset.anker ? `[${e.dataset.anker}]` : "");
  const alle = [...root.querySelectorAll("*")].filter(vis);
  const out = { breite: innerWidth };
  out.hscroll = document.documentElement.scrollWidth > innerWidth;
  out.hoehe = hoehe0;
  // debordements
  const ueber = [];
  for (const e of [root, ...alle]) {
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) {
      const ox = getComputedStyle(e).overflowX;
      // 01.10, fenetre 3 : UN CHAMP DE SAISIE FAIT DEFILER SON PROPRE TEXTE,
      // c est le comportement natif d un input. Sa boite ne sort pas de son
      // cadre : c est sa VALEUR qui est plus longue que lui. L instrument le
      // comptait comme un debordement et rendait 186 largeurs fautives sur
      // les Kombinationen, toutes le meme champ. On le range a part, on ne le
      // jette pas : une valeur qu on ne voit pas reste un sujet, mais ce n est
      // pas celui-ci.
      const istFeld = e.matches("input, textarea");
      // 01.10, fenetre 3 : le DEPASSEMENT seul ne se corrige pas. Pour poser
      // un plancher il faut la largeur RENDUE et la largeur DEMANDEE, et le
      // corps de la police qui les decide. Sans elles, on estime, et un seuil
      // estime est la faute n°8 de l etalon.
      const st = getComputedStyle(e);
      ueber.push({ el: name(e).slice(0, 90), um: e.scrollWidth - e.clientWidth,
        rendu: e.clientWidth, demande: e.scrollWidth, corps: st.fontSize,
        texte: (e.textContent || "").trim().slice(0, 40),
        defileur: ox === "auto" || ox === "scroll" || istFeld, feld: istFeld });
    }
  }
  // le double defilement imbrique (etalon §4, sixieme faute) : un cadre qui
  // defile en hauteur DANS la page qui defile deja.
  const senkrechtRollen = [root, ...alle].filter((e) => {
    const oy = getComputedStyle(e).overflowY;
    return (oy === "auto" || oy === "scroll") && e.scrollHeight > e.clientHeight + 1;
  });
  out.doppelRollen = senkrechtRollen.length;
  out.doppelRollenBeispiele = senkrechtRollen.slice(0, 4).map((e) => `${name(e).slice(0, 70)} ${e.clientHeight}/${e.scrollHeight}px`);
  out.ueberlauf = ueber.filter((u) => !u.defileur).length;
  out.defileurs = ueber.filter((u) => u.defileur).length;
  out.ueberlaufBeispiele = ueber.slice(0, 6);
  // cibles
  const ziele = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]), textarea, [role=button], summary"));
  // LA CIBLE EST CE QUE LE DOIGT TOUCHE. Une case a cocher de 44 px est une
  // faute de dessin ; la charte veut une ETIQUETTE de 44 px autour d une case
  // qui garde sa taille, et c est l etiquette que le doigt atteint. Mesure du
  // 01.10 sur les Kombinationen : l instrument accusait la case de 28 px alors
  // que son etiquette en fait 44. Meme famille que le depliant que la loi du
  // pouce ne voyait pas.
  const kiste = (e) => {
    const l = e.closest("label");
    return (l && l.contains(e) ? l : e).getBoundingClientRect();
  };
  const klein = ziele.filter((e) => kiste(e).height < 44 - 0.5);
  out.ziele = ziele.length;
  out.zieleUnter44 = klein.length;
  out.zieleBeispiele = klein.slice(0, 8).map((e) => `${name(e).slice(0, 60)} ${kiste(e).height.toFixed(1)}px`);
  // mots coupes : caractere par caractere
  let coupes = 0; const coupeBsp = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue;
    if (!t || !t.trim() || !n.parentElement || !vis(n.parentElement)) continue;
    let prev = null;
    for (let i = 0; i < t.length; i++) {
      if (/\s/.test(t[i])) { prev = null; continue; }
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
      const rr = rg.getClientRects()[0]; if (!rr) continue;
      const top = Math.round(rr.top);
      if (prev !== null && top > prev + 2 && !/[-\u2010\u2011\u2013\u2014/·]/.test(t[i - 1])) {
        coupes++; if (coupeBsp.length < 6) coupeBsp.push(t.slice(Math.max(0, i - 12), i) + "|" + t.slice(i, i + 12));
      }
      prev = top;
    }
  }
  out.woerterGeschnitten = coupes;
  out.woerterBeispiele = coupeBsp;
  // texte a la verticale
  const senk = [];
  for (const e of alle) {
    if (!e.childNodes.length || ![...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim())) continue;
    const r = e.getBoundingClientRect(); const p = e.parentElement.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.3;
    if (r.width < 0.6 * p.width && r.height / lh > 6) senk.push(`${name(e).slice(0, 60)} ${r.width.toFixed(0)}px ${Math.round(r.height / lh)} lignes`);
  }
  out.senkrecht = senk.length;
  out.senkrechtBeispiele = senk.slice(0, 5);
  // UNE BOITE PLUS ETROITE QUE SON PLUS LONG MOT (onzieme faute, 02.10.2026).
  //
  // POURQUOI LA REGLE PRECEDENTE NE SUFFIT PAS, et c est une faute que j ai
  // payee. `senkrecht` exige DEUX choses a la fois : moins de 60 % de la
  // rangee ET plus de six lignes. Le 01.10, une variante du Wochenplan rendait
  // ZERO a tous les criteres et l ecran etait illisible : six noms de chantier
  // s ecrivaient a la verticale sur QUATRE lignes chacun, dans une boite qui
  // faisait toute la largeur de son parent. Ni la part de la rangee ni le
  // compte de lignes ne les voyait. Seul le cliche l a montre, et un instrument
  // qui a besoin d un cliche pour voir n est pas un instrument.
  //
  // CE CRITERE EST ABSOLU ET TYPOGRAPHIQUE. La largeur DISPONIBLE pour le
  // texte est comparee au plus long morceau INSECABLE, mesure dans la police
  // de l element lui-meme (ni heritee, ni supposee). Un trait d union est une
  // occasion de coupure : les morceaux se comptent entre les espaces ET les
  // traits.
  //
  // IL NE PARDONNE PAS `overflow-wrap`. Une regle defensive qui coupe au
  // milieu d un mot ne corrige pas la boite trop etroite : elle en cache le
  // debordement et PRODUIT le texte vertical. C est le defaut lui-meme, pas
  // son remede, et l instrument doit le nommer.
  //
  // Un texte qui ne se coupe pas (`nowrap`, `pre`) est hors de ce critere :
  // il deborde, et c est `ueberlauf` qui le compte deja.
  const toile = document.createElement("canvas").getContext("2d");
  const eng = [];
  for (const e of alle) {
    const direct = [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.nodeValue).join(" ").trim();
    if (!direct) continue;
    const st = getComputedStyle(e);
    if (st.visibility === "hidden" || st.whiteSpace === "nowrap" || st.whiteSpace === "pre") continue;
    const r = e.getBoundingClientRect();
    const dispo = r.width - (parseFloat(st.paddingLeft) || 0) - (parseFloat(st.paddingRight) || 0);
    if (!(dispo > 0)) continue;
    toile.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    let pire = ""; let pireW = 0;
    for (const mot of direct.split(/[\s -]+/)) {
      // deux lettres ne tiennent pas une rangee a elles seules : les compter
      // ferait du bruit sur chaque « de », « et », « zu ».
      if (mot.length < 3) continue;
      const w = toile.measureText(mot).width;
      if (w > pireW) { pireW = w; pire = mot; }
    }
    if (pireW > dispo + 1) eng.push(`${name(e).slice(0, 60)} ${dispo.toFixed(0)}px < "${pire.slice(0, 18)}" ${pireW.toFixed(0)}px`);
  }
  out.zuEng = eng.length;
  out.zuEngBeispiele = eng.slice(0, 6);
  // pastilles fendues
  out.pastillesFendues = alle.filter((e) => e.matches(".wchip, .kf-chip") && e.getClientRects().length > 1).length;
  // ancres, boutons pleins, aides permanentes
  out.anker = root.querySelectorAll("[data-anker]").length + (root.dataset && root.dataset.anker ? 1 : 0);
  out.btnPrim = alle.filter((e) => e.matches(".btn-prim")).length;
  const hilfen = alle.filter((e) => e.matches(".hint, .sec-sub, .kst-hinweis, .kst-quelle") && !repliees.has(e));
  out.hilfenRepliees = repliees.size;
  out.hilfenPermanent = hilfen.length;
  out.hilfenHoehe = Math.round(hilfen.reduce((s, e) => s + e.getBoundingClientRect().height, 0));
  // ce qu on voit en premier : la premiere ligne de donnees, depuis le haut de l ecran
  out.ersteDatenzeileAb = ersteAb;
  return out;
}

function fegen(wurzelAusdruck, von, bis) {
  // Le balayage du conteneur au pixel : debordements et mots coupes seulement.
  const root = eval(wurzelAusdruck); // eslint-disable-line no-eval
  if (!root) return { fehlt: true };
  root.querySelectorAll("details").forEach((d) => { d.open = true; });
  const alt = root.style.cssText;
  const treffer = [];
  for (let b = von; b <= bis; b++) {
    root.style.cssText = alt + `;width:${b}px;max-width:${b}px;box-sizing:border-box`;
    let ueber = 0, coupe = 0; const wer = [];
    for (const e of [root, ...root.querySelectorAll("*")]) {
      if (e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1) {
        const ox = getComputedStyle(e).overflowX;
        // Le balayage porte sa PROPRE boucle : la regle du champ de saisie,
        // qui fait defiler son texte sans sortir de son cadre, doit y etre
        // ecrite aussi. Mesure du 01.10 : corrigee d un seul cote, elle
        // laissait 186 largeurs fautives sur les Kombinationen.
        if (ox !== "auto" && ox !== "scroll" && !e.matches("input, textarea")) {
          ueber++;
          if (wer.length < 3) wer.push((e.tagName + "." + String(e.className || "").trim().split(/\s+/).join(".")).toLowerCase().slice(0, 60) + " +" + (e.scrollWidth - e.clientWidth));
        }
      }
    }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const t = n.nodeValue; if (!t || !/\S{6,}/.test(t)) continue;
      let prev = null;
      for (let i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) { prev = null; continue; }
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
        const rr = rg.getClientRects()[0]; if (!rr) continue;
        const top = Math.round(rr.top);
        if (prev !== null && top > prev + 2 && !/[-\u2010\u2011\u2013\u2014/·]/.test(t[i - 1])) coupe++;
        prev = top;
      }
    }
    if (ueber || coupe) treffer.push({ b, ueber, coupe, wer });
  }
  root.style.cssText = alt;
  return { von, bis, largeursFautives: treffer.length, premieres: treffer.slice(0, 8) };
}

async function main() {
  const s = SCHIRME.find((x) => x.id === ID);
  if (!s || !WURZEL[ID]) { console.error(`écran inconnu : ${ID}`); process.exit(1); }
  if (!existsSync(CHROME)) { console.error("Chrome introuvable"); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--hide-scrollbars"] });
  const ergebnis = { ecran: ID, phase: PHASE, gemessenAm: new Date().toISOString(), breiten: {} };
  try {
    for (const b of [{ w: 1440, h: 900, dpr: 1, fegen: [761, 1400] }, { w: 375, h: 812, dpr: 2, fegen: [280, 375] }]) {
      const laeufe = [];
      for (let lauf = 0; lauf < 2; lauf++) {
        const page = await browser.newPage();
        page.on("dialog", (d) => d.dismiss().catch(() => {}));
        await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
        await page.setViewport({ width: b.w, height: b.h, deviceScaleFactor: b.dpr });
        await demo(page, s.suche || "?dev=dispo");
        await thema(page, "light");
        const offen = await s.oeffnen(page, b.w);
        if (offen !== true) { laeufe.push({ fehler: offen }); await page.close(); continue; }
        if (s.ziel) await zeigen(page, s.ziel);
        await sleep(900);
        const m = await page.evaluate(messen, WURZEL[ID]);
        if (lauf === 1) m.fegen = await page.evaluate(fegen, WURZEL[ID], b.fegen[0], b.fegen[1]);
        laeufe.push(m);
        await page.close();
      }
      const [a, c] = laeufe;
      const schluessel = ["hscroll", "ueberlauf", "doppelRollen", "zieleUnter44", "woerterGeschnitten", "senkrecht", "zuEng", "pastillesFendues", "anker", "btnPrim", "hilfenPermanent"];
      const einig = !!(a && c && !a.fehler && !c.fehler) && schluessel.every((k) => a[k] === c[k]);
      ergebnis.breiten[b.w] = { lauf1: a, lauf2: c, einig };
      console.log(`${ID} ${PHASE} ${b.w}px : ${einig ? "deux mesures concordantes" : "DESACCORD OU ECHEC"}`);
      if (a && !a.fehler) console.log("  " + schluessel.map((k) => `${k}=${a[k]}`).join(" ") + ` hoehe=${a.hoehe} ersteDatenzeileAb=${a.ersteDatenzeileAb}`);
      if (c && c.fegen) console.log(`  balayage ${c.fegen.von}..${c.fegen.bis} : ${c.fegen.largeursFautives} largeur(s) fautive(s)`);
    }
  } finally { await browser.close().catch(() => {}); }
  writeFileSync(resolve(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1));
}

main().catch((e) => { console.error(e); process.exit(1); });
