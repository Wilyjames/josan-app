// ============================================================
//  V10 · PIÈCES COMMUNES des outils (Œil, SCHIRM) : le navigateur du
//  poste, le serveur local de build, l'attente HTTP. Zéro dépendance
//  neuve, zéro conflit avec la campagne (jamais son profil, jamais son
//  serveur partagé).
// ============================================================
import { existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { spawn } from "node:child_process";

// ============================================================
//  LE PROFIL DU MESUREUR (Wortlaut 187 — le parallelisme).
//
//  Un profil Chrome ne s'ouvre QUE par un navigateur a la fois : c'est
//  la seule ressource physiquement exclusive du parallelisme de mesure.
//  Le superviseur donne a chaque mesureur SON couloir par la variable
//  JOSAN_V10_PROFIL ; sans elle (un seul worker, ou un appel a la main),
//  c'est le profil maitre. Tout outil navigateur passe par ICI — jamais
//  un chemin en dur — pour qu'un mesureur ne marche jamais sur le
//  navigateur d'un autre.
// ============================================================
export function profilPfad() {
  return process.env.JOSAN_V10_PROFIL || join(homedir(), "JosanV10", "profil");
}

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
//  n°379 · UN JETON LISIBLE N'EST PAS UNE SESSION OUVERTE.
//
//  Trois fois la même question, trois fois la même réponse. Le n°364
//  lisait la PRÉSENCE du jeton et s'arrêtait là ; le n°368 y a ajouté
//  sa DATE et son `refresh_token` ; et le 28.08 le moteur s'est encore
//  trouvé devant un écran qui montrait le formulaire de connexion
//  pendant que son garde écrivait « session VIVANTE » — le coffre
//  (Wortlaut 181, Q19) s'arrêtait sur ce mot, fermait sa fenêtre et ne
//  collait jamais les identifiants. La porte de reconnexion automatique
//  du moteur était donc bloquée par le garde qui devait la commander.
//
//  LE FAIT. Le jeton SURVIT à la session : il reste sur le disque du
//  profil quand l'application, elle, ne peut plus s'en servir — jeton
//  révoqué côté serveur, `refresh_token` déjà consommé par une autre
//  instance, compte fermé. Aucune lecture du stockage, si serrée
//  soit-elle, ne peut le savoir : le disque dit ce qu'il PORTE, l'app
//  seule dit ce qu'elle PEUT.
//
//  LA RÈGLE. `sitzungBefund` garde son emploi — nommer le jeton, sa
//  date, sa relevabilité, tout ce que le n°368 exige d'un rapport — et
//  ne décide plus si une session vit. C'est l'ÉCRAN qui tranche, et
//  seulement une fois POSÉ.
//
//  POURQUOI « POSÉ » N'EST PAS « CHARGÉ ». L'app rend « Lädt … » tant
//  que la bibliothèque n'a pas répondu, puis le FORMULAIRE dès qu'elle
//  répond « pas de session » — et si un relèvement tardif aboutit, elle
//  bascule sur l'app. Mesure du 28.08 : la même instance lue à 5 s
//  disait « connecté », à 25 s « formulaire ». Un formulaire vu UNE
//  fois ne prouve donc rien : il doit TENIR (`haltenMs`). Une barre
//  latérale, elle, prouve à l'instant même — l'app ne se rend pas sans
//  session.
// ============================================================

/** Lecture BRUTE de l'écran, faite dans la page. Aucun jugement ici :
 *  seulement ce qui est rendu, pour que `schirmDeutung` — pure, donc
 *  tenue par un banc sans navigateur — puisse le nommer. */
export async function schirmLesen(page) {
  return page.evaluate(() => {
    const txt = (document.body && document.body.innerText) || "";
    const formulare = [...document.querySelectorAll("form")];
    return {
      // `nav.side-nav` : la coquille de l'app authentifiée (App.jsx).
      seitenleiste: !!document.querySelector("nav.side-nav"),
      // `.pw-h1` : l'écran « Profil wählen » — une session VIT, la porte
      // du profil reste à traverser (choix rangé en sessionStorage).
      profilwahl: !!document.querySelector(".pw-h1"),
      // Le formulaire de connexion (AuthGate) : e-mail ET mot de passe
      // dans le MÊME <form>. L'écran PIN des Mitarbeiter porte lui aussi
      // un `type=password`, sans e-mail : il ne compte pas.
      anmeldeformular: formulare.some((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]")),
      neuesPasswort: formulare.some((f) => f.querySelector('input[autocomplete="new-password"]')),
      keinZugang: /Konto noch nicht freigeschaltet/.test(txt),
      keinNetz: /Keine Verbindung zum Server/.test(txt),
      titel: txt.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 3).join(" · ").slice(0, 160),
    };
  });
}

/** PURE — nomme l'état de l'écran à partir de la lecture brute.
 *  L'ordre est un ordre de PREUVE : ce qui ne peut se rendre sans
 *  session passe avant ce qui peut se rendre sans elle. */
export function schirmDeutung(vue) {
  const v = vue || {};
  if (v.profilwahl) return "profilwahl";
  if (v.seitenleiste) return "angemeldet";
  if (v.keinZugang) return "kein_zugang";
  if (v.keinNetz) return "kein_netz";
  if (v.neuesPasswort) return "neues_passwort";
  if (v.anmeldeformular) return "anmeldeformular";
  return "unentschieden";
}

/** PURE — ce qu'un état d'écran dit d'une session, et pourquoi.
 *  `gesetzt` : l'écran a fini de décider (on peut agir).
 *  `lebt`    : l'app TRAVAILLE — jamais « le disque porte un jeton ». */
export function schirmUrteil(zustand) {
  switch (zustand) {
    case "angemeldet":
      return { gesetzt: true, lebt: true, grund: "la barre laterale est rendue : l'app ne se rend pas sans session" };
    case "profilwahl":
      return { gesetzt: true, lebt: true, grund: "l'ecran « Profil wählen » est rendu : la session vit, le profil reste a choisir" };
    case "anmeldeformular":
      return { gesetzt: true, lebt: false, grund: "le formulaire de connexion TIENT : l'app n'a aucune session, quoi que porte le jeton du disque" };
    case "neues_passwort":
      return { gesetzt: true, lebt: false, grund: "l'ecran « Neues Passwort » est rendu : la page vient d'un lien de recuperation, pas d'une session de travail" };
    case "kein_zugang":
      return { gesetzt: true, lebt: false, grund: "« Konto noch nicht freigeschaltet » : le compte est connecte mais SANS role — se reconnecter n'y changera rien" };
    case "kein_netz":
      return { gesetzt: true, lebt: false, grund: "« Keine Verbindung zum Server » : l'ecran de travail est hors d'atteinte, la session n'y est pour rien" };
    default:
      return { gesetzt: false, lebt: false, grund: "l'ecran n'a pas fini de se poser" };
  }
}

/** LE GARDE. Interroge l'ÉCRAN jusqu'à ce qu'il soit POSÉ, et rend le
 *  constat avec ce qu'il a vu et le temps qu'il a mis.
 *  @param page             la page DÉJÀ portée sur l'app
 *  @param opts.sekunden    combien de temps au plus (l'app décide en ~15 s)
 *  @param opts.haltenMs    combien de temps le formulaire doit TENIR
 *  @param opts.aufProfilwahl (facultatif) traverser la porte du profil —
 *                          A5 : une porte se traverse, elle ne se contourne pas
 */
export async function sitzungAmSchirm(page, opts = {}) {
  const sekunden = opts.sekunden || 40;
  const haltenMs = opts.haltenMs === undefined ? 8000 : opts.haltenMs;
  const takt = opts.takt || 1000;
  const aufProfilwahl = typeof opts.aufProfilwahl === "function" ? opts.aufProfilwahl : null;

  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;
  let formularSeit = null;
  let vue = null;
  let zustand = "unentschieden";
  let profilwahlDurchschritten = false;

  while (Date.now() - depart < sekunden * 1000) {
    try { vue = await schirmLesen(page); } catch { /* re-rendu ou navigation en cours */ }
    zustand = schirmDeutung(vue);

    if (zustand === "profilwahl" && aufProfilwahl && !profilwahlDurchschritten) {
      profilwahlDurchschritten = true;
      await aufProfilwahl(page);
      await warten(2500);
      formularSeit = null;
      continue;
    }
    if (zustand === "anmeldeformular") {
      // Le trou du 28.08 : le formulaire est rendu pendant que le
      // relèvement du jeton est en vol. On ne le croit qu'une fois tenu.
      if (formularSeit === null) formularSeit = Date.now();
      if (Date.now() - formularSeit < haltenMs) { await warten(takt); continue; }
    } else {
      formularSeit = null;
    }
    const urteil = schirmUrteil(zustand);
    if (urteil.gesetzt) return { ...urteil, zustand, sekunden: seit(), gesehen: vue, profilwahlDurchschritten };
    await warten(takt);
  }

  return {
    gesetzt: false, lebt: false, zustand, sekunden: seit(), gesehen: vue, profilwahlDurchschritten,
    grund: `l'ecran n'a pas fini de se poser en ${sekunden} s (dernier etat lu : ${zustand})`,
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

// ============================================================
//  n°387 (28.08) — ON ATTEND UN FAIT, JAMAIS UNE DURÉE.
//
//  Mesuré ce jour-là, en production, sur le même écran et sans qu'une
//  ligne d'app ait changé : le menu latéral met entre 2,2 s et 8,1 s à
//  se rendre selon le passage (quinze lectures, cinq rôles, trois
//  rejeux). Tout instrument qui dort un temps FIXE puis lit tombe donc
//  juste ou faux au hasard — et un instrument qui rougit au hasard rend
//  aussi VERT au hasard : son vert ne prouve rien. Trois l'ont montré
//  le même matin (`rollen-probe`, `lohn-verlauf-temoin`,
//  `lohn-wortlaut35-psa-code`), chacun rouge dans une course chargée et
//  vert rejoué seul.
//
//  `wartenAuf` attend que la page RÉPONDE VRAI, jusqu'à un plafond, et
//  dit `false` si le fait n'est jamais venu : une absence NOMMÉE, qui
//  ne se confond plus avec une lecture trop tôt.
// ============================================================
export async function wartenAuf(page, pruefung, sekunden = 45, pas = 500) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let ok = false;
    try { ok = await page.evaluate(pruefung); } catch { ok = false; }
    if (ok) return true;
    if (Date.now() > fin) return false;
    await warten(pas);
  }
}

/** Le menu latéral est FINI de se rendre : son DERNIER groupe est là.
 *  C'est le groupe TEAM — « Mein Konto » puis « Showroom »
 *  (src/legacy/App.jsx l.1231) — et les profils de la Disposition le
 *  portent tous (DISPO_ALLOW donne `konto` et `showroom` à chacun).
 *  Quand il est là, tout ce qui le précède est déjà rendu : on peut
 *  cliquer dans le menu sans viser un élément qui n'existe pas encore. */
export async function wartenAufMenue(page, sekunden = 45) {
  return wartenAuf(page, () => {
    const t = document.body.innerText;
    return t.includes("Mein Konto") && t.includes("Showroom");
  }, sekunden);
}

/** n°387, second visage — L'ECRAN EST-IL SEULEMENT CLIQUABLE ?
 *  Deux etats possibles, et une sonde ne doit en supposer aucun : ou le
 *  menu lateral est la, ou l'app affiche « Profil wählen » et il n'y a
 *  AUCUN menu tant qu'un profil n'est pas choisi. `lohn-wortlaut35-psa-code`
 *  cliquait sans le savoir : elle ne passait que lorsqu'une sonde
 *  ANTERIEURE avait choisi le profil pour elle (l'ordre alphabetique
 *  mettait `lohn-verlauf-temoin` devant). Le jour ou celle-la a echoue,
 *  celle-ci a echoue aussi — deux rouges, une seule cause, et un couplage
 *  que personne n'avait ecrit. Chaque sonde se rend donc son propre sol. */
export async function menueBereit(page, sekunden = 45, profil = "Administrator") {
  if (await wartenAufMenue(page, 3)) return true;
  const surChoix = await wartenAuf(page, () => !document.querySelector(".side-nav"), 10);
  if (surChoix) await klickText(page, profil);
  return wartenAufMenue(page, sekunden);
}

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
//  n°380 (28.08) — UN REFUS DE TROP N'EST PAS UN BRUIT INCONNU. Le
//  dépassement du plafond tombait dans `erreurs`, c'est-à-dire dans le
//  même sac que la ligne que personne n'a déclarée. Or les deux
//  disent des choses opposées : une ligne non visée est un fait sur la
//  PRODUCTION (un mur est tombé) ; une ligne visée mais en trop est un
//  fait sur l'INSTRUMENT (le plafond est trop bas). Les confondre fait
//  rougir une sonde de mesure de refus parce qu'elle a mesuré un refus
//  de trop — et, les assertions restant toutes vertes, le constat
//  déposé ne peut nommer aucune cause (K-0042 : `fehl: []`).
//  Le plafond n'est donc pas desserré d'un pouce : il compte toujours,
//  il rougit toujours. Il dit seulement DE QUOI il parle.
//
//
//  n°395 (28.08) — UN FAIT DE TOUTE L'APP NE SE DÉCLARE PAS CHEZ UN
//  LOCATAIRE. La déclaration était le bien PROPRE d'une sonde, et cela
//  convient tant que la ligne vient de son geste à elle (le 401 que
//  `lohn-ohne-sitzung` provoque en frappant la table de l'argent sans
//  session). Le refus du canal temps réel n'est pas de cette espèce :
//  `app_state_rt` est souscrit UNE FOIS, globalement, par
//  `src/supabase.js`, donc par tout écran authentifié de tout module.
//  Il tombe dans la sonde qui passait par là — une sur trente-quatre
//  l'avait déclaré, les vingt-huit autres sondes `braucht: "sitzung"`
//  l'attendaient sans le savoir (K-0071). D'où `RAHMEN_KONSOLE_ERWARTET`
//  ci-dessous, et une fonction qui accepte PLUSIEURS déclarations.
//  Elles ne se fondent pas en une : chaque ligne absorbée garde LE motif
//  de la déclaration qui l'a prise, et chaque plafond reste le sien —
//  sans quoi le plafond large du cadre relèverait en douce celui,
//  étroit, d'une sonde qui mesure un refus.
//
//  @param {string[]} zeilen   les erreurs de console relevées, en ordre
//  @param {Erwartung|Erwartung[]|null} erwartung  une déclaration, ou plusieurs,
//         essayées DANS L'ORDRE : la première qui vise la ligne la prend, avec
//         son propre plafond. Passer celle de la sonde avant celle du cadre.
//  @typedef {{muster?:Array<string|RegExp>, warum?:string, hoechstens?:number}} Erwartung
//  @returns {{erreurs:string[], absorbiert:Array<{zeile:string, warum:string}>, ueberzaehlig:Array<{zeile:string, plafond:number, warum:string}>}}
// ============================================================
export function konsoleSortieren(zeilen, erwartung) {
  const lignes = Array.isArray(zeilen) ? zeilen : [];
  const brut = Array.isArray(erwartung) ? erwartung : [erwartung];
  // Une déclaration incomplète n'est pas une déclaration : elle absorbe zéro.
  // On l'écarte ici plutôt que de sortir, pour qu'une déclaration muette dans
  // la liste n'emporte pas les autres avec elle.
  const regeln = [];
  for (const e of brut) {
    const motifs = (e && Array.isArray(e.muster) ? e.muster : [])
      .filter((m) => m instanceof RegExp || (typeof m === "string" && m.length > 0));
    const warum = e && typeof e.warum === "string" ? e.warum.trim() : "";
    const plafond = e && typeof e.hoechstens === "number" ? e.hoechstens : 0;
    if (!motifs.length || !warum || !(plafond > 0)) continue;
    regeln.push({ motifs, warum, plafond, genommen: 0 });
  }
  if (!regeln.length) return { erreurs: lignes.slice(), absorbiert: [], ueberzaehlig: [] };

  const erreurs = [];
  const absorbiert = [];
  const ueberzaehlig = [];
  for (const zeile of lignes) {
    const regel = regeln.find((r) => r.motifs.some((m) => (m instanceof RegExp ? m.test(zeile) : String(zeile).includes(m))));
    if (!regel) { erreurs.push(zeile); continue; }         // jamais déclarée : la production parle
    // Le plafond appartient à la déclaration qui vise la ligne, et à elle
    // seule : une autre, plus large, ne vient pas la rattraper.
    if (regel.genommen < regel.plafond) { regel.genommen += 1; absorbiert.push({ zeile, warum: regel.warum }); }
    else ueberzaehlig.push({ zeile, plafond: regel.plafond, warum: regel.warum }); // l'instrument parle
  }
  return { erreurs, absorbiert, ueberzaehlig };
}

// ============================================================
//  n°395 · CE QUE TOUTE SONDE TRAVERSE, ET QUE PERSONNE NE PROVOQUE.
//
//  Une déclaration n'a sa place ici QUE si elle réunit les trois
//  conditions suivantes, faute de quoi elle appartient à la sonde :
//    · la ligne naît d'un organe COMMUN à tous les écrans, pas du geste
//      d'une sonde (ici : l'unique abonnement `app_state_rt` de
//      `src/supabase.js`) ;
//    · le fait qu'elle rapporte a DÉJÀ été jugé, à l'écran, ailleurs
//      qu'ici (ici : n°342, CLOSED, RETEST P2 du 26.08 — le filet des
//      15 s a été mesuré en production, rien ne se perd) ;
//    · son plafond reste ÉTROIT, pour qu'un organe qui casse pour de
//      bon franchisse le plafond et rougisse (n°380) au lieu de
//      disparaître. Le compte des lignes prises reste au rapport
//      (`console_absorbiert`) : le fait est absorbé, jamais effacé.
//
//  Ce n'est pas une liste où l'on range ce qui gêne. Y ajouter une ligne
//  se paie du même prix qu'un correctif : un fait mesuré à l'écran.
// ============================================================
export const RAHMEN_KONSOLE_ERWARTET = [
  {
    muster: [/\[realtime\].*Kanal abgewiesen \((CHANNEL_ERROR|TIMED_OUT)\)/i],
    warum: "n°342 (CLOSED) : le canal temps réel `app_state_rt` — souscrit une seule fois pour TOUTE l'app, par src/supabase.js — journalise son refus au niveau error PAR DÉCISION, pour qu'un canal mort cesse de ressembler à un canal vivant. Le filet des 15 s a été mesuré à l'écran en production (RETEST P2, 26.08) : les données passent, rien n'est perdu. La ligne n'accuse donc jamais le code de la sonde qu'elle traverse ; elle reste comptée au rapport, et un canal qui refuse sans arrêt franchit ce plafond et rougit.",
    hoechstens: 3,
  },
];
