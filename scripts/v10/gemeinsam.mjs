// ============================================================
//  V10 · PIÈCES COMMUNES des outils (Œil, SCHIRM) : le navigateur du
//  poste, le serveur local de build, l'attente HTTP. Zéro dépendance
//  neuve, zéro conflit avec la campagne (jamais son profil, jamais son
//  serveur partagé).
// ============================================================
import { existsSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";

export function chromePfad() {
  const p = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find((x) => existsSync(x));
  if (!p) throw new Error("Aucun navigateur trouve (Chrome/Edge).");
  return p;
}

export async function attendreHttp(url, essais = 40) {
  for (let i = 0; i < essais; i++) {
    try { const r = await fetch(url); if (r.status < 500) return true; } catch { }
    await new Promise((res) => setTimeout(res, 250));
  }
  return false;
}

/** Démarre vite preview sur le build existant ; rend null si un serveur
 *  écoute déjà (il est alors réutilisé et ne sera pas arrêté ici). */
export async function serveurLocal(repo, base) {
  if (await attendreHttp(base, 2)) return null;
  if (!existsSync(join(repo, "dist", "index.html"))) {
    throw new Error("dist/ absent. Lancer d'abord: npm run build");
  }
  const vite = join(repo, "node_modules", "vite", "bin", "vite.js");
  const s = spawn(process.execPath, [vite, "preview", "--port", "4173", "--strictPort"], {
    cwd: repo, stdio: "ignore",
  });
  if (!(await attendreHttp(base))) { s.kill(); throw new Error("Le serveur local n'a pas repondu."); }
  return s;
}

// ============================================================
//  n°364 · UNE SESSION SE LIT, ELLE NE SE SUPPOSE PAS.
//
//  Le profil du navigateur PRÉSENT ne veut pas dire session VIVANTE :
//  le tick du 27.08 a mesuré les deux prix de cette confusion — un
//  profil vide fait rougir à faux toutes les sondes « sitzung », et la
//  fenêtre du geste unique sortait 0 sans savoir si Wilfrid s'était
//  connecté. Le fait est lisible : la bibliothèque range la session dans
//  le stockage local, sous une clé `sb-<ref>-auth-token`, et cette clé
//  porte un `access_token`. Vide, illisible ou absent : pas de session.
//
//  `cles` est une liste de { cle, wert } relevée dans la page.
// ============================================================
export function sitzungImSpeicher(cles) {
  return !!sitzungBefund(cles).lebt;
}

// ============================================================
//  n°368 · « VIVANTE » ÉTAIT UN MOT SANS SUJET ET SANS DATE.
//
//  Le n°364 lisait la PRÉSENCE d'un `access_token`, et s'arrêtait là.
//  Un jeton périmé depuis trois jours passait donc pour une session.
//  Le tick du 27.08 (clôture du n°367) a payé la marche : à 13h27
//  l'instrument écrivait « profil : session VIVANTE » sur le profil de
//  la campagne, à 13h34 « ABSENTE » sur le MÊME profil, et le rapport
//  ne portait NI le profil lu NI la date du jeton — rien qui permette
//  de trancher entre « il a expiré » et « ce n'était pas ce profil-là ».
//  Le worker suivant y a lu que la blocade Q19 était levée, et a dépensé
//  sa mesure pour rien.
//
//  LA RÈGLE, ET SA RETENUE. Un jeton périmé SANS `refresh_token` ne peut
//  plus redevenir une session : c'est une absence, et elle se dit. Un
//  jeton périmé QUI PORTE son `refresh_token` en reste une : la
//  bibliothèque le relève d'elle-même au premier appel, et le condamner
//  ferait rougir à faux un profil parfaitement utilisable. Un jeton SANS
//  date d'expiration n'est pas condamné non plus : on ne condamne pas ce
//  qu'on ne sait pas lire.
//
//  Le BEFUND (le constat) porte les faits que le rapport doit citer : la
//  clé lue, l'échéance en clair, et s'il reste de quoi la relever. Un
//  mot comme « VIVANTE » ne se réécrit plus sans son sujet ni sa date.
// ============================================================
export function sitzungBefund(cles, jetztMs = Date.now()) {
  for (const { cle, wert } of cles || []) {
    if (!cle || !/^sb-.+-auth-token$/.test(cle) || typeof wert !== "string") continue;
    let o;
    try { o = JSON.parse(wert); } catch { continue; }
    const s = (o && o.currentSession) || o;
    const jeton = s && s.access_token;
    if (typeof jeton !== "string" || jeton.length === 0) continue;

    const echeanceS = Number(s.expires_at);
    const lisible = Number.isFinite(echeanceS) && echeanceS > 0;
    const echeance = lisible ? new Date(echeanceS * 1000).toISOString() : null;
    const perime = lisible && echeanceS * 1000 <= jetztMs;
    const relevable = typeof s.refresh_token === "string" && s.refresh_token.length > 0;

    return {
      lebt: !perime || relevable,
      cle,
      echeance,
      perime,
      relevable,
      motif: !lisible ? "jeton sans date d'expiration : non condamne, faute de savoir la lire"
        : !perime ? "jeton encore valide"
          : relevable ? "jeton perime, mais son refresh_token permet de le relever"
            : "jeton perime et AUCUN refresh_token : il ne peut plus redevenir une session",
    };
  }
  return {
    lebt: false, cle: null, echeance: null, perime: false, relevable: false,
    motif: "aucune cle sb-<ref>-auth-token portant un access_token non vide",
  };
}

// ============================================================
//  NAVIGUER PAR LE TEXTE — pour les sondes SCHIRM « sitzung ».
//
//  L'app n'a pas de route par écran (`view` est un état React, pas une
//  URL) et ne porte aucun `data-testid`. La seule prise stable est le
//  TEXTE affiché — et le profil V10 tourne en allemand, la langue dans
//  laquelle le code écrit ses libellés (`tt("Stundenlöhne")` etc.), donc
//  cliquer le texte allemand est fiable tant que le profil ne change pas
//  de langue. `klickText` clique le plus PETIT élément cliquable dont le
//  texte correspond, pour éviter d'attraper un conteneur entier.
// ============================================================
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));

export async function klickText(page, txt, { genau = false, tag = null, nth = 0 } = {}) {
  const ok = await page.evaluate((txt, genau, tag, nth) => {
    const sel = tag || "button, a, [role=button], [role=tab], li, div[onclick], summary, label";
    const els = [...document.querySelectorAll(sel)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      if (!t) return false;
      return genau ? t === txt : t.includes(txt);
    });
    els.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    const e = els[nth];
    if (!e) return false;
    e.scrollIntoView({ block: "center" });
    e.click();
    return true;
  }, txt, genau, tag, nth);
  if (ok) await new Promise((r) => setTimeout(r, 800));
  return ok;
}

/** Relève les clés du stockage local d'une page, pour `sitzungImSpeicher`. */
export async function speicherSchluessel(page) {
  return page.evaluate(() => {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out.push({ cle: k, wert: localStorage.getItem(k) });
      }
    } catch { /* stockage indisponible */ }
    return out;
  });
}

// ============================================================
//  n°365 · UNE SONDE QUI PROUVE UN REFUS DOIT POUVOIR ÊTRE VERTE.
//
//  Le SCHIRM rougit sur toute erreur de console, et il a raison. Mais la
//  rubrique A1 du R01 exige de mesurer un REFUS : la table de l'argent
//  répond 401 à un appelant anonyme, et le navigateur inscrit une ligne
//  rouge par refus. La sonde `lohn-ohne-sitzung` a rendu, en production,
//  15 assertions sur 15 vertes ET un verdict ROUGE — les dix lignes
//  rouges ÉTAIENT sa preuve.
//
//  On ne répare pas cela en fermant l'œil. Une sonde DÉCLARE ce qu'elle
//  provoque, et sa déclaration coûte trois choses, sans quoi elle
//  n'absorbe RIEN : `muster` (ce qu'elle attend, nommé), `warum` (en
//  quoi cette ligne est une preuve, écrit au rapport) et `hoechstens`
//  (combien au plus — une renonciation sans plafond finirait par avaler
//  la ligne qui dit qu'un mur est tombé). Tout le reste rougit comme
//  avant, et rien n'est jeté : les lignes absorbées restent au rapport
//  avec leur motif.
//
//  @param {string[]} zeilen   les erreurs de console relevées, en ordre
//  @param {{muster?:Array<string|RegExp>, warum?:string, hoechstens?:number}|null} erwartung
//  @returns {{erreurs:string[], absorbiert:Array<{zeile:string, warum:string}>}}
// ============================================================
export function konsoleSortieren(zeilen, erwartung) {
  const lignes = Array.isArray(zeilen) ? zeilen : [];
  const motifs = (erwartung && Array.isArray(erwartung.muster) ? erwartung.muster : [])
    .filter((m) => m instanceof RegExp || (typeof m === "string" && m.length > 0));
  const warum = erwartung && typeof erwartung.warum === "string" ? erwartung.warum.trim() : "";
  const plafond = erwartung && typeof erwartung.hoechstens === "number" ? erwartung.hoechstens : 0;
  // Une déclaration incomplète n'est pas une déclaration : elle absorbe zéro.
  if (!motifs.length || !warum || !(plafond > 0)) return { erreurs: lignes.slice(), absorbiert: [] };

  const erreurs = [];
  const absorbiert = [];
  for (const zeile of lignes) {
    const vise = motifs.some((m) => (m instanceof RegExp ? m.test(zeile) : String(zeile).includes(m)));
    if (vise && absorbiert.length < plafond) absorbiert.push({ zeile, warum });
    else erreurs.push(zeile);
  }
  return { erreurs, absorbiert };
}
