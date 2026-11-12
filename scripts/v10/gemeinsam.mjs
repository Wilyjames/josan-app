// ============================================================
//  V10 · PIÈCES COMMUNES des outils (Œil, SCHIRM) : le navigateur du
//  poste, le serveur local de build, l'attente HTTP. Zéro dépendance
//  neuve, zéro conflit avec la campagne (jamais son profil, jamais son
//  serveur partagé).
//
//  ÉTAT AU 03.09.2026 (nuit) — ce que ce fichier doit savoir de l'app,
//  parce que ses lectures d'écran en dépendent :
//   · la nuit du 02.09, HORS moteur, 32 agents de mesure ont déposé 245
//     défauts (73 graves, registre K-1452..K-1524 ; le dossier des règles
//     K-1525 est clos par K-1542, Wilfrid a retenu toutes les
//     recommandations), puis 45 agents de réparation en ont réparé la
//     quasi-totalité (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md) ;
//   · les bancs de ces agents (`src/**/__tests__/agenten-<territoire>-*.test.js`)
//     prouvent un défaut par `it.fails(...)` : le test PASSE tant que le
//     défaut vit et se RETOURNE en `it(...)` à la réparation. Un bilan
//     vitest compte donc des « expected fail » qui ne sont PAS des rouges
//     — aucun outil ne doit les lire comme des échecs ;
//   · Q06/Q41 : un compte SANS profil connu (KEIN_PROFIL) ouvre « konto »,
//     jamais le menu du master. Sa barre latérale est RENDUE mais VIDE
//     (`ansichtenVon` rend [] → `NAV` vide, App.jsx l.1416-1417) : voir
//     `menueBefund`, qui cesse d'attendre un menu qui ne viendra pas.
// ============================================================
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join, dirname } from "node:path";
import { homedir } from "node:os";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { hafenErlaubt } from "./moteur/haefen.mjs";

// 01.10.2026 · QM3 — LE BINAIRE DE VITE NE VIT PAS TOUJOURS SOUS LA RACINE,
//  et l'avoir ecrit a la main a coute un banc rouge et une fausse accusation.
//  Les deux outils de mesure d'ecran lisaient
//  `<racine>/node_modules/vite/bin/vite.js`. Dans un ARBRE DE TRAVAIL ce
//  dossier n'existe pas : Node remonte jusqu'au depot principal pour resoudre
//  ses paquets, mais un chemin ecrit a la main ne remonte pas. Le lancement
//  mourait donc en sortie 1 AUSSITOT, vingt et une fois de suite, et l'Œil
//  accusait les ports (« le port a ete pris entre le bind de controle et le
//  lancement »), c'est-a-dire autrui, pour une absence chez lui.
//  UNE SEULE IMPLEMENTATION POUR LES DEUX APPELANTS (n298) : le resolveur,
//  par le `package.json` du paquet, seul sous-chemin que `exports` laisse
//  ouvert.
export function viteBin() {
  return join(dirname(createRequire(import.meta.url).resolve("vite/package.json")),
    "bin", "vite.js");
}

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
//
//  K-0997 (02.09 au soir) — UN PROFIL SE DONNE EN CHEMIN ABSOLU.
//  La variable était rendue TELLE QUELLE. Un appelant qui y mettait un
//  chemin RELATIF (« R08 », « Users/wilfr/JosanV10/profil ») faisait
//  ouvrir le couloir à Chrome depuis le cwd du worker, c'est-à-dire à la
//  RACINE du dépôt : les dossiers `R08/` et `UserswilfrJosanV10profil/`
//  y sont nés, la garde d'arbre de la Porte les a comptés comme un
//  mouvement de l'arbre, et `.gitignore` (l.53-54) a dû les écarter
//  après coup. Le nom seul suffit désormais : `profilPfad()` le range
//  sous `~/JosanV10/couloirs/` — l'emplacement du pool
//  (`oeil/profil-couloir.mjs` l.34) — et ne rend JAMAIS un relatif.
// ============================================================
export function profilPfad() {
  const donne = (process.env.JOSAN_V10_PROFIL || "").trim();
  if (!donne) return join(homedir(), "JosanV10", "profil");
  if (isAbsolute(donne)) return donne;
  // Un relatif n'est pas corrigé en silence : on le range où le pool range
  // les siens, et on le dit, pour que l'appelant fautif soit réparable.
  const range = join(homedir(), "JosanV10", "couloirs", donne.replace(/^[./\\]+/, "").replace(/[/\\]+/g, "-"));
  console.error(`[gemeinsam] JOSAN_V10_PROFIL etait RELATIF ("${donne}") — K-0997 : range sous ${range}`);
  return range;
}

// ============================================================
//  24.09.2026 — LE NAVIGATEUR SE DIT AUSSI AILLEURS QUE SOUS WINDOWS.
//
//  Les trois chemins ci-dessous sont ceux du poste de Wilfrid, et ils
//  restent les PREMIERS essayes : rien ne change pour lui. Mais la
//  campagne se joue desormais aussi depuis une machine de travail Linux
//  (conteneur du depot), ou aucun de ces trois n existe et ou la fonction
//  levait « Aucun navigateur trouve » avant le premier geste — c est
//  a dire avant meme de savoir s il y avait quelque chose a mesurer.
//
//  DEUX AJOUTS, DANS CET ORDRE : la variable JOSAN_V10_CHROME, qui
//  NOMME l executable et prime sur tout (un poste qui range son Chrome
//  ailleurs n a plus a modifier ce fichier), puis les emplacements
//  habituels de Linux et de macOS, Chromium compris. Le message d echec
//  nomme desormais la variable : un outil qui refuse doit dire par ou on
//  le repare.
// ============================================================
export function chromePfad() {
  // 12.11.2026 (M1.ba-14, garde des aides) : SOUS VITEST, JAMAIS LE CHROME COMPLET. Les outils de campagne
  // (node, hors banc) gardent leur recherche telle quelle ; un banc qui en viendrait à demander ce chemin
  // ÉCHOUE au lieu de lancer un Chrome qui appelle Google dès son démarrage (le headless-shell par défaut de
  // Playwright est la seule voie d'un banc — src/__tests__/_garde-aide-navigateur.mjs).
  if (process.env.VITEST) throw new Error("chromePfad : refusé sous vitest — un banc lance le headless-shell de Playwright, jamais le Chrome complet");
  const genannt = (process.env.JOSAN_V10_CHROME || "").trim();
  if (genannt) {
    if (!existsSync(genannt)) throw new Error(`JOSAN_V10_CHROME nomme un fichier absent : ${genannt}`);
    return genannt;
  }
  const p = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/opt/pw-browsers/chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find((x) => existsSync(x));
  if (!p) throw new Error("Aucun navigateur trouve (Chrome/Chromium/Edge) — JOSAN_V10_CHROME peut le nommer.");
  return p;
}

// ============================================================
//  24.09.2026 — LE BAC A SABLE DE CHROME ET L UTILISATEUR ROOT.
//
//  Chrome REFUSE de demarrer quand il tourne sous root sans
//  `--no-sandbox` : « Running as root without --no-sandbox is not
//  supported » (crbug 638180), code 1, avant la premiere page. Sur le
//  poste de Wilfrid la question ne se pose pas ; dans un conteneur, ou
//  l utilisateur EST root, tout lauf mourait la.
//
//  ON NE DESARME RIEN AILLEURS : la liste est VIDE partout sauf sous
//  Linux-root, ou elle vaut exactement ce que Chrome exige pour demarrer,
//  plus `--disable-dev-shm-usage` (le /dev/shm d un conteneur est trop
//  petit pour Chrome et le fait tomber en cours de page). Trois lanceurs
//  s en servent — schirm, le pool, la pose des profils — et c est ICI que
//  la decision se prend, une fois.
// ============================================================
export function chromeSandkastenArgs() {
  const istLinuxRoot = process.platform === "linux"
    && typeof process.getuid === "function" && process.getuid() === 0;
  return istLinuxRoot ? ["--no-sandbox", "--disable-dev-shm-usage"] : [];
}

// 03.09 — UNE ATTENTE SANS PLAFOND N'EST PAS UNE ATTENTE. `fetch` sans
// signal peut rester en vol indéfiniment (port filtré, DNS qui pend) :
// la boucle avait bien 40 tours, mais un seul tour pouvait ne jamais
// finir, et l'outil restait figé sans rien dire. Chaque tour porte
// désormais sa propre limite, et l'échec garde son dernier motif — un
// `catch {}` muet ne dit ni « refusé » ni « expiré ».
export async function attendreHttp(url, essais = 40, proTryMs = 2000) {
  let dernier = null;
  for (let i = 0; i < essais; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(proTryMs) });
      if (r.status < 500) return true;
      dernier = `HTTP ${r.status}`;
    } catch (e) { dernier = String((e && e.message) || e); }
    await warten(250);
  }
  attendreHttp.dernierGrund = dernier;   // lisible par l'appelant qui rapporte
  return false;
}

/** Démarre vite preview sur le build existant ; rend null si un serveur
 *  écoute déjà (il est alors réutilisé et ne sera pas arrêté ici).
 *
 *  03.09 — LE PORT SE LIT DANS `base`, IL NE SE SUPPOSE PAS. Le port
 *  4173 était en dur pendant que l'appelant pouvait donner son URL
 *  (`schirm.mjs` l.61 : `--url`). Qui lançait sur un autre port voyait
 *  « Le serveur local n'a pas repondu » — un diagnostic faux : le
 *  serveur répondait, ailleurs. */
export async function serveurLocal(repo, base) {
  if (await attendreHttp(base, 2)) return null;
  let port = "4173";
  try { port = new URL(base).port || (new URL(base).protocol === "https:" ? "443" : "80"); }
  catch { throw new Error(`Adresse locale illisible : ${base}`); }
  // 03.09.2026 (soir, Supervision, K-1789) — UN PORT INTERDIT SE NOMME.
  // Le couloir A a perdu un lauf entier (0/35) sur le port 4190 que la
  // regle de ronde lui assignait : vite ECOUTAIT et imprimait
  // « Local: http://localhost:4190/ », mais 4190 (managesieve) est sur
  // la liste des « bad ports » de la specification Fetch et undici — donc
  // le fetch de Node — refuse l'adresse AVANT toute socket. Le refus
  // venait du CLIENT ; l'outil accusait le serveur (« n'a pas repondu »)
  // et envoyait le lecteur chercher un serveur mort. On refuse maintenant
  // AVANT de lancer vite, en nommant la vraie cause.
  const hafen = hafenErlaubt(port);
  if (!hafen.ok) throw new Error(`Port refuse pour ${base} : ${hafen.grund}`);
  // 07.10.2026 — le build se demande APRÈS le port : un port interdit ne
  // servira jamais, build ou pas, et c'est la cause à nommer en premier.
  if (!existsSync(join(repo, "dist", "index.html"))) {
    throw new Error("dist/ absent. Lancer d'abord: npm run build");
  }
  const vite = viteBin();
  const s = spawn(process.execPath, [vite, "preview", "--port", port, "--strictPort"], {
    cwd: repo, stdio: "ignore",
  });
  // Sans écouteur, un spawn qui échoue (node introuvable) lève un
  // « unhandled error event » et tue l'outil au lieu de le renseigner.
  let demarrageFehler = null;
  s.on("error", (e) => { demarrageFehler = String((e && e.message) || e); });
  if (!(await attendreHttp(base))) {
    s.kill();
    throw new Error(`Le serveur local n'a pas repondu sur ${base} (port ${port})`
      + `${demarrageFehler ? ` — vite: ${demarrageFehler}` : ""}`
      + `${attendreHttp.dernierGrund ? ` — dernier: ${attendreHttp.dernierGrund}` : ""}`);
  }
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

/** 24.09.2026 — LES SIX LANGUES DE L IMPASSE « Kein Mitarbeiter-Datensatz ».
 *  Recopiees de src/i18n.auto.js (grep `"Kein Mitarbeiter-Datensatz":`), la
 *  meme liste que be/mitarbeiter-5.mjs (`KEINE_AKTE_SAETZE`) : les quinze
 *  comptes de la campagne portent chacun sa langue, l allemand seul serait
 *  aveugle pour cinq joueurs sur six. */
export const KEINE_AKTE_SAETZE = [
  "Kein Mitarbeiter-Datensatz", "Aucune fiche collaborateur", "No employee record",
  "Çalışan kaydı yok", "Brak rekordu pracownika", "Nicio fișă de angajat",
];

/** Lecture BRUTE de l'écran, faite dans la page. Aucun jugement ici :
 *  seulement ce qui est rendu, pour que `schirmDeutung` — pure, donc
 *  tenue par un banc sans navigateur — puisse le nommer. */
export async function schirmLesen(page) {
  return page.evaluate((SAETZE) => {
    const txt = (document.body && document.body.innerText) || "";
    const formulare = [...document.querySelectorAll("form")];
    // 24.09.2026 — L IMPASSE D UN COMPTE SANS FICHE EST UN ECRAN AUTHENTIFIE.
    // App.jsx la rend sous `const maOhneAkte=!!account&&!session` : `account`
    // n existe qu apres la lecture de `profiles` pour une session vivante.
    // Sans ce releve, la page de garde la lisait « unentschieden » et sautait
    // la sonde apres 312 s (K-1713) : l ancre mitarbeiter-sans-fiche ne
    // pouvait JAMAIS etre jouee, meme sur un compte reellement orphelin. La
    // reconnaissance exige la phrase (six langues, sans casse ni accents) ET
    // la maison de l impasse : ni barre, ni tabbar, ni formulaire, un seul
    // `button.linkbtn` (« Abmelden »), un `.hint` qui porte l adresse du compte.
    const norm = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const txtN = norm(txt);
    const hintMitAdresse = [...document.querySelectorAll(".hint")]
      .some((h) => /[\w.+-]+@[\w-]+\.[\w.-]+/.test(String(h.innerText || "")));
    const maOhneAkte = !document.querySelector("nav.side-nav") && !document.querySelector("nav.tabbar")
      && !formulare.length && document.querySelectorAll("button.linkbtn").length === 1 && hintMitAdresse
      && (SAETZE || []).some((s) => { const k = norm(s); return !!k && txtN.includes(k); });
    return {
      // `nav.side-nav` : la coquille de l'app authentifiée (App.jsx) — celle
      // de la DISPOSITION. Un compte Mitarbeiter n'en a jamais.
      seitenleiste: !!document.querySelector("nav.side-nav"),
      // 11.09.2026 (campagne VT2609) — LA COQUILLE DU MITARBEITER. Un compte
      // `mitarbeiter` connecté ne rend ni barre latérale ni « Profil wählen » :
      // il rend `.maapp` et sa `nav.tabbar` (App.jsx l.13060 et l.13154). Le
      // pré-contrôle le lisait donc « unentschieden » et sautait toutes les
      // sondes, session vivante ou non : les quinze comptes de la campagne
      // étaient injouables. Ces deux marques n'existent que sur un écran
      // Mitarbeiter authentifié, jamais sur la page de garde.
      maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
      maOhneAkte,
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
  }, KEINE_AKTE_SAETZE);
}

/** PURE — nomme l'état de l'écran à partir de la lecture brute.
 *  L'ordre est un ordre de PREUVE : ce qui ne peut se rendre sans
 *  session passe avant ce qui peut se rendre sans elle. */
export function schirmDeutung(vue) {
  const v = vue || {};
  if (v.profilwahl) return "profilwahl";
  if (v.seitenleiste) return "angemeldet";
  // La coquille du Mitarbeiter vaut la barre latérale : c'est l'app rendue
  // pour un compte authentifié, sous une autre forme (VT2609, 11.09.2026).
  if (v.maApp) return "angemeldet_ma";
  // 24.09.2026 — l impasse « Kein Mitarbeiter-Datensatz » : elle ne se rend
  // que pour un compte AUTHENTIFIE dont aucune fiche ne repond (maStartZiel,
  // sortie `keine_akte`). Session vivante, et pourtant aucune coquille.
  if (v.maOhneAkte) return "ma_ohne_akte";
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
    case "angemeldet_ma":
      return { gesetzt: true, lebt: true, grund: "la coquille du Mitarbeiter est rendue (.maapp / nav.tabbar) : l'app ne se rend pas sans session" };
    case "profilwahl":
      return { gesetzt: true, lebt: true, grund: "l'ecran « Profil wählen » est rendu : la session vit, le profil reste a choisir" };
    case "ma_ohne_akte":
      return { gesetzt: true, lebt: true, grund: "l'impasse « Kein Mitarbeiter-Datensatz » est rendue : elle n'existe que pour un compte connecte (`maOhneAkte=!!account&&!session`) dont aucune fiche Stammdaten ne repond" };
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

// ============================================================
//  03.09.2026 (soir) — K-1715 §2 · LE POOL CESSE DE DERIVER LE MAITRE,
//  ET C'EST ICI QUE SE DECIDE QUI SE CONNECTE TOUT SEUL.
//
//  LE FAIT (K-1715, mesure du 03.09 a 12h45) : chaque mesureur du pool
//  recevait un couloir COPIE du profil maitre, session vivante comprise.
//  Supabase fait TOURNER le refresh token avec detection de
//  reutilisation : la premiere copie qui releve le jeton invalide celui
//  du MAITRE et de toutes les autres copies. §1 est pose (profil-couloir
//  sait partir --ohne-sitzung, et le dit). §2 est ceci : un couloir qui
//  part sans session doit pouvoir s'en faire une PROPRE — nee dans la
//  fenetre meme ou l'on mesure, par le coffre DPAPI (n°379, Wortlaut
//  181) — donc sa propre famille de refresh token, qui ne fait tourner
//  celle de personne.
//
//  LA LIGNE A NE PAS FRANCHIR : le profil MAITRE, celui de Wilfrid, ne
//  se connecte JAMAIS par le coffre automatiquement. C'est SON geste
//  (oeil/fenetre-anmeldung.mjs). Un instrument qui se connecterait dans
//  le maitre ferait exactement ce qu'on repare : naitre une session
//  neuve dans le profil de quelqu'un et jeter la sienne.
//
//  LA DECISION EST PURE, ET SEPAREE DU GESTE. Elle ne lit ni disque ni
//  ecran : on lui DONNE les quatre faits, elle rend oui/non AVEC son
//  motif — un refus sans motif est un silence, et c'est le silence qui a
//  coute six jours a K-1715.
// ============================================================

/** Lit la carte d'identite qu'un couloir porte (JOSAN-COULOIR.json,
 *  ecrite par oeil/profil-couloir.mjs). Elle ne juge rien : elle
 *  constate. Une carte absente ou illisible rend `karte: null` — et le
 *  jugement, lui, traite « pas de carte » comme « pas un couloir ». */
export function couloirKarteLesen(profil) {
  if (!profil) return { karte: null, befund: "aucun profil donne : rien a lire" };
  const chemin = join(profil, "JOSAN-COULOIR.json");
  if (!existsSync(chemin)) return { karte: null, befund: `aucune carte de couloir (${chemin} absent)` };
  try {
    const karte = JSON.parse(readFileSync(chemin, "utf8"));
    return {
      karte,
      befund: `carte de couloir « ${karte.couloir || "?"} » derivee de ${karte.maitre || "?"} le ${karte.abgeleitet_am || "?"}`
        + ` (session copiee : ${karte.sitzung_kopiert ? "OUI" : "non"})`,
    };
  } catch (e) {
    return { karte: null, befund: `carte de couloir illisible (${(e && e.code) || e}) — traitee comme absente` };
  }
}

/** PURE — un mesureur a-t-il le droit de se connecter LUI-MEME dans la
 *  fenetre par le coffre ?
 *  @param o.profil   le userDataDir du navigateur (null : navigateur jetable)
 *  @param o.zustand  ce que la page de garde a lu (schirmDeutung)
 *  @param o.karte    la carte du couloir (couloirKarteLesen().karte), ou null
 *  @param o.coffre   le coffre DPAPI existe-t-il (coffreVorhanden().da)
 *  Rend { ja, grund } — le motif est ecrit pour le rapport, pas pour un log. */
export function anmeldungImFensterErlaubt({ profil = null, zustand = null, karte = null, coffre = false, coffrePfad = "" } = {}) {
  if (!profil) {
    return { ja: false, code: "kein_profil", grund: "aucun profil : le navigateur est jetable, une session y naitrait pour rien" };
  }
  if (!karte) {
    return {
      ja: false, code: "kein_couloir",
      grund: "ce profil ne porte AUCUNE carte de couloir (JOSAN-COULOIR.json) : c'est le profil MAITRE "
        + "ou un profil inconnu. Sa connexion est le geste de Wilfrid (oeil/fenetre-anmeldung.mjs), "
        + "jamais celui du coffre en automatique (K-1715 §2)",
    };
  }
  if (karte.maitre && karte.maitre === profil) {
    return {
      ja: false, code: "meister",
      grund: `la carte trouvee designe ce chemin comme le MAITRE (${profil}) : aucun instrument ne se connecte a sa place (K-1715 §2)`,
    };
  }
  if (karte.sitzung_kopiert === true) {
    return {
      ja: false, code: "sitzung_kopiert",
      grund: "ce couloir porte une COPIE de la session du maitre : s'y connecter ferait naitre une seconde "
        + "famille de jetons dans un profil qui en porte deja une, et la rotation Supabase deconnecterait le "
        + "maitre. Ce couloir se refait avec --ohne-sitzung (K-1715 §1)",
    };
  }
  if (zustand !== "anmeldeformular") {
    return {
      ja: false, code: "kein_formular",
      grund: `l'ecran ne montre pas le formulaire de connexion (etat « ${zustand || "inconnu"} ») : il n'y a rien a connecter`,
    };
  }
  if (!coffre) {
    return {
      ja: false, code: "kein_coffre",
      grund: "le couloir attend une connexion, mais AUCUN coffre DPAPI n'est pose sur ce poste"
        + `${coffrePfad ? ` (${coffrePfad})` : ""} : rien a coller. `
        + "scripts\\marathon\\setup-josan-credentials.ps1 le pose ; sans lui, ce lauf ne peut pas mesurer",
    };
  }
  return {
    ja: true, code: "ja",
    grund: `couloir « ${karte.couloir || "?"} » sans session copiee, formulaire de connexion tenu, coffre pose : `
      + "la session naitra DANS cette fenetre, avec sa propre famille de refresh token — "
      + "le maitre de Wilfrid n'est pas touche (K-1715 §2)",
  };
}

// ============================================================
//  03.09.2026 — K-1713 · COMBIEN DE TEMPS ON ATTEND L'ÉCRAN, ET POURQUOI
//  CE N'EST PAS LE MÊME CHIFFRE DANS LES DEUX CAS.
//
//  40 s suffisaient tant que l'app se posait en 8 s (ba52ea6c le mesure).
//  Le 03.09 en production, la page de garde de SCHIRM lisait encore
//  « JOSAN · COCKPIT · WIRD GELADEN » à 40,4 s, jeton VALIDE en poche
//  (K-1714) : le garde rendait « aucune session » sur une session vivante,
//  et trente sondes sautaient sur ce mensonge.
//
//  Le chiffre ne se relève donc pas à l'aveugle pour tout le monde — un
//  profil SANS jeton n'a rien à attendre, il n'y a rien qui puisse
//  arriver, et le faire poireauter deux minutes coûte deux minutes par
//  lauf pour rien. C'est le JETON qui décide de la patience : s'il vit,
//  l'écran a le droit de mettre du temps ; s'il est absent, 40 s restent
//  un plafond honnête.
// ============================================================
export const SITZUNG_SCHIRM_SEKUNDEN = { ohneJeton: 40, mitJeton: 150 };

/** LE GARDE. Interroge l'ÉCRAN jusqu'à ce qu'il soit POSÉ, et rend le
 *  constat avec ce qu'il a vu et le temps qu'il a mis.
 *  @param page             la page DÉJÀ portée sur l'app
 *  @param opts.sekunden    combien de temps au plus (défaut : voir
 *                          SITZUNG_SCHIRM_SEKUNDEN — le jeton décide)
 *  @param opts.jetonLebt   ce que le DISQUE porte (sitzungBefund.lebt) :
 *                          il ne décide pas de la session (n°379), il
 *                          décide de la PATIENCE et du droit de conclure
 *  @param opts.jetonMotif  la phrase du constat de jeton, recopiée dans le
 *                          motif du saut pour qu'il soit relisible
 *  @param opts.haltenMs    combien de temps le formulaire doit TENIR
 *  @param opts.aufProfilwahl (facultatif) traverser la porte du profil —
 *                          A5 : une porte se traverse, elle ne se contourne pas
 */
export async function sitzungAmSchirm(page, opts = {}) {
  const jetonLebt = !!opts.jetonLebt;
  const sekunden = opts.sekunden || (jetonLebt ? SITZUNG_SCHIRM_SEKUNDEN.mitJeton : SITZUNG_SCHIRM_SEKUNDEN.ohneJeton);
  const haltenMs = opts.haltenMs === undefined ? 8000 : opts.haltenMs;
  const takt = opts.takt || 1000;
  const aufProfilwahl = typeof opts.aufProfilwahl === "function" ? opts.aufProfilwahl : null;

  const depart = Date.now();
  const seit = () => Math.round((Date.now() - depart) / 100) / 10;
  let formularSeit = null;
  let vue = null;
  let zustand = "unentschieden";
  let profilwahlDurchschritten = false;
  // 03.09 — UN ÉCRAN ILLISIBLE N'EST PAS UN ÉCRAN INDÉCIS. Le `catch {}`
  // muet rendait le même « l'ecran n'a pas fini de se poser » qu'une page
  // simplement lente, que la page soit fermée, plantée ou en navigation.
  // La dernière erreur de lecture est gardée et rendue avec le constat :
  // elle nomme l'INSTRUMENT au lieu d'accuser l'app.
  let lesefehler = null;
  let leseVersuche = 0;
  let leseFehlschlaege = 0;

  while (Date.now() - depart < sekunden * 1000) {
    leseVersuche += 1;
    try { vue = await schirmLesen(page); lesefehler = null; }
    catch (e) { leseFehlschlaege += 1; lesefehler = String((e && e.message) || e); }  // re-rendu ou navigation en cours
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
    if (urteil.gesetzt) {
      return {
        ...urteil, zustand, sekunden: seit(), gesehen: vue, profilwahlDurchschritten, lesefehler,
        jetonLebt, geplant_sekunden: sekunden, ohneMessung: false,
        // L'écran a TRANCHÉ. Un saut qui s'appuie là-dessus dit ce que
        // l'écran a dit — jamais « aucune session » par défaut.
        sprungGrund: urteil.lebt ? null
          : `sonde d'ecran authentifie SAUTEE : ${urteil.grund} (etat « ${zustand} » apres ${seit()} s ;`
            + ` le jeton du disque dit « ${jetonLebt ? "vivant" : "absent"} », il ne decide rien — n°379)`,
      };
    }
    await warten(takt);
  }

  // Toutes les lectures ont échoué : le verdict porte sur l'instrument.
  const nieGelesen = leseVersuche > 0 && leseFehlschlaege === leseVersuche;
  // ============================================================
  //  03.09.2026 — K-1713 · UN ÉCRAN INDÉCIS AVEC UN JETON VIVANT N'EST
  //  PAS UNE ABSENCE DE SESSION : C'EST UNE ABSENCE DE MESURE.
  //
  //  Le 03.09 à 12h15, ce chemin-ci rendait `lebt: false` avec un motif
  //  qui parlait de l'écran, mais l'appelant (schirm.mjs) le traduisait
  //  en « le profil ne porte AUCUNE session » (n°364), sautait 30 sondes
  //  sur 34 et sortait VERT, code 0. Trois mensonges emboîtés : un motif
  //  faux, un verdict vert, et une Porte qui déployait derrière.
  //
  //  On distingue donc les deux morts de l'attente :
  //   · jeton ABSENT et écran indécis → il n'y avait rien à attendre, le
  //     saut est légitime et son motif nomme les deux faits ;
  //   · jeton VIVANT et écran indécis → l'instrument n'a PAS PU MESURER.
  //     `ohneMessung` le dit, et personne n'a le droit d'en tirer un vert.
  //  Le n°379 tient toujours : le jeton ne prouve JAMAIS une session. Il
  //  interdit seulement d'en conclure l'absence.
  // ============================================================
  const ohneMessung = jetonLebt;
  return {
    gesetzt: false, lebt: false, zustand, sekunden: seit(), gesehen: vue, profilwahlDurchschritten, lesefehler,
    jetonLebt, geplant_sekunden: sekunden, ohneMessung,
    grund: nieGelesen
      ? `l'ecran n'a JAMAIS pu etre lu en ${sekunden} s (${leseFehlschlaege}/${leseVersuche} lectures en erreur) — derniere erreur : ${lesefehler}`
      : `l'ecran n'a pas fini de se poser en ${sekunden} s (dernier etat lu : ${zustand}`
        + `${lesefehler ? `, derniere lecture en erreur : ${lesefehler}` : ""})`,
    sprungGrund: ohneMessung
      ? `SANS MESURE : ecran INDECIS apres ${seit()} s (etat « ${zustand} »), JETON VALIDE dans le profil`
        + `${opts.jetonMotif ? ` (${opts.jetonMotif})` : ""} — l'app n'a pas fini de se poser, la session n'est PAS`
        + " declaree absente et aucun vert ne se rend sur ce lauf (K-1713)"
      : `sonde d'ecran authentifie SAUTEE : ecran indecis apres ${seit()} s (etat « ${zustand} ») ET aucun jeton`
        + ` vivant dans le profil${opts.jetonMotif ? ` (${opts.jetonMotif})` : ""} — le geste d'anmeldung reste a faire`,
  };
}

// ============================================================
//  LE MOIS COURANT SE LIT À L'HORLOGE, ET DANS LE FUSEAU DE L'APP.
//
//  03.09 — trois fois le même prix payé, chaque fois plus court : une
//  sonde a d'abord écrit « 2026-08 » à la main (vrai le jour dit, faux
//  le 1er septembre à minuit : deux sondes du Lohn ROUGES le 02.09 au
//  matin sans qu'une ligne d'app ait bougé), puis a lu
//  `new Date().toISOString().slice(0,7)` — de l'UTC, alors que l'app
//  calcule sa clé en heure LOCALE (src/lib/dates.js#monthKey :
//  getFullYear/getMonth) : entre 00 h et 02 h le 1er d'un mois (CEST =
//  UTC+2) les deux ne nomment pas le même mois.
//
//  Le geste juste vit ICI, une fois, pour que la prochaine sonde n'ait
//  pas à le redécouvrir : il était recopié dans `proben/`
//  (lohn-bord-mois-vide-taux-null.schirm.mjs l.58). Le CHOIX du mois à
//  l'écran, lui, n'est pas de ce fichier : il appartient à
//  `schirm/lohn-monat-suchen.mjs` (monatMitZeileSuchen,
//  monatSuchenNachLabel), et la barre des mois porte TOUJOURS le mois
//  courant depuis K-1417.
// ============================================================
export const monatSchluessel = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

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
 *  (`NAVG`, src/legacy/App.jsx l.1259 s., dernière entrée) — et les
 *  profils de la Disposition le portent tous (DISPO_ALLOW donne `konto`
 *  et `showroom` à chacun). Quand il est là, tout ce qui le précède est
 *  déjà rendu : on peut cliquer dans le menu sans viser un élément qui
 *  n'existe pas encore.
 *
 *  DEUX RÉSERVES, RELUES LE 03.09 sur le src :
 *   · les libellés passent par `tt(lbl)` (App.jsx l.1642) : ce repère ne
 *     vaut qu'en allemand, la langue du profil V10 ;
 *   · un profil SANS droits ne le porte pas du tout — `NAV` est filtré
 *     par `ansichtenVon(drole)` (l.1416-1417) et rend [] pour
 *     KEIN_PROFIL (Q06/Q41). Attendre ce groupe-là est alors une attente
 *     de 45 s sur un fait qui ne viendra jamais : voir `menueBefund`. */
export async function wartenAufMenue(page, sekunden = 45) {
  return wartenAuf(page, () => {
    const t = (document.body && document.body.innerText) || "";
    return t.includes("Mein Konto") && t.includes("Showroom");
  }, sekunden);
}

/** Ce que la barre latérale PORTE, à l'instant. Lecture brute, sans
 *  jugement — `menueBefund` la nomme. */
export async function menueLesen(page) {
  return page.evaluate(() => {
    const nav = document.querySelector("nav.side-nav");
    const t = (document.body && document.body.innerText) || "";
    return {
      seitenleiste: !!nav,
      gruppen: nav ? nav.querySelectorAll(".side-grp").length : 0,
      eintraege: nav ? nav.querySelectorAll(".side-grp-items button").length : 0,
      profilwahl: !!document.querySelector(".pw-h1"),
      teamGruppe: t.includes("Mein Konto") && t.includes("Showroom"),
    };
  });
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
  return (await menueBefund(page, sekunden, profil)).bereit;
}

/** 03.09 — LE MÊME GESTE, MAIS IL DIT POURQUOI IL ÉCHOUE.
 *
 *  Deux réparations, mesurées sur le src de cette nuit :
 *
 *  1) « PAS DE BARRE » N'EST PAS « ÉCRAN DE CHOIX ». Le geste testait
 *     `!document.querySelector(".side-nav")` et en concluait « Profil
 *     wählen » : une app encore en train de charger répondait vrai, la
 *     sonde cliquait un texte absent, et l'échec du clic était jeté. La
 *     porte du profil a un repère à elle, `.pw-h1` (App.jsx l.1314) —
 *     c'est LUI qu'on attend, et le clic manqué est désormais nommé.
 *
 *  2) Q06/Q41 — UN MENU VIDE EST UN ÉTAT, PAS UNE LENTEUR. Un compte
 *     sans profil connu (KEIN_PROFIL) rend bien `nav.side-nav`, mais
 *     `NAV` y est VIDE (`ansichtenVon` rend [], App.jsx l.1416-1417) :
 *     ni « Mein Konto », ni « Showroom », jamais. L'attente y brûlait
 *     ses 45 s puis rendait `false` sans motif, et la sonde suivante
 *     écrivait « le menu ne se rend pas » — un défaut d'application
 *     inventé à partir d'une décision d'application. On s'arrête dès que
 *     la barre vide TIENT, et on le dit.
 *
 *  NOTE : `KEIN_PROFIL_TEXT` (roles.js l.501) n'est encore rendu par
 *  aucun JSX ce soir — le fait lisible à l'écran est la barre VIDE, pas
 *  ce texte. Le jour où l'app l'affichera, il viendra ici en second
 *  témoin.
 *
 *  @returns {{bereit:boolean, grund:string, gesehen:object|null}}
 */
export async function menueBefund(page, sekunden = 45, profil = "Administrator") {
  if (await wartenAufMenue(page, 3)) return { bereit: true, grund: "le groupe TEAM est rendu : le menu est complet", gesehen: null };

  const surChoix = await wartenAuf(page, () => !!document.querySelector(".pw-h1"), 10);
  let geklickt = null;
  if (surChoix) {
    geklickt = await klickText(page, profil);
    if (!geklickt) {
      return {
        bereit: false, gesehen: await menueLesen(page).catch(() => null),
        grund: `l'ecran « Profil wählen » est rendu mais aucune tuile ne porte « ${profil} » — le profil demande n'existe pas pour ce compte`,
      };
    }
  }

  // On attend le premier des DEUX faits : le menu complet, ou la barre
  // vide qui tient (Q06/Q41). Sans le second, l'attente est aveugle.
  const fin = Date.now() + sekunden * 1000;
  let leerSeit = null;
  let vue = null;
  for (;;) {
    try { vue = await menueLesen(page); } catch { vue = null; }
    if (vue && vue.teamGruppe) return { bereit: true, grund: "le groupe TEAM est rendu : le menu est complet", gesehen: vue };
    if (vue && vue.seitenleiste && vue.eintraege === 0 && !vue.profilwahl) {
      if (leerSeit === null) leerSeit = Date.now();
      else if (Date.now() - leerSeit >= 2500) {
        return {
          bereit: false, gesehen: vue,
          grund: "Q06/Q41 : la barre laterale est rendue et VIDE — ce compte n'a aucun profil connu (KEIN_PROFIL), l'app ouvre « konto » et ne donne aucun menu. Ce n'est pas un defaut de rendu.",
        };
      }
    } else leerSeit = null;
    if (Date.now() > fin) break;
    await warten(500);
  }
  return {
    bereit: false, gesehen: vue,
    grund: `le menu n'est pas complet apres ${sekunden} s`
      + `${surChoix ? " (porte du profil traversee)" : " (aucun ecran « Profil wählen » vu)"}`
      + `${vue ? ` — barre: ${vue.seitenleiste ? "oui" : "non"}, entrees: ${vue.eintraege}` : " — ecran illisible"}`,
  };
}

/** 03.09 — LE PLUS PETIT, OUI ; LE PLUS CACHÉ, NON.
 *  Le tri prenait `a.innerText.length` pendant que le filtre acceptait
 *  `innerText || textContent` : un élément NON RENDU (innerText vide,
 *  textContent plein) pesait donc 0 et gagnait le tri à tous les coups.
 *  Le clic partait sur lui — programmatiquement il « réussit », la sonde
 *  lisait `true`, et l'écran ne bougeait pas. Le texte servant au tri est
 *  maintenant celui qui a servi au filtre, et ce qui est rendu passe
 *  d'abord ; le caché reste en dernier recours (un item de groupe replié
 *  garde sa boîte, il n'est pas perdu pour autant).
 *  `label` reste dans la liste des cibles PAR DÉCISION : Q22 — la loi du
 *  pouce se mesure sur le libellé QUI ACTIVE, pas sur la case seule. */
export async function klickText(page, txt, { genau = false, tag = null, nth = 0 } = {}) {
  const ok = await page.evaluate((txt, genau, tag, nth) => {
    const sel = tag || "button, a, [role=button], [role=tab], li, div[onclick], summary, label";
    const els = [];
    for (const e of document.querySelectorAll(sel)) {
      const t = (e.innerText || e.textContent || "").trim();
      if (!t) continue;
      if (genau ? t !== txt : !t.includes(txt)) continue;
      const gerendert = !!(e.offsetParent || e.getClientRects().length);
      els.push({ e, laenge: t.length, gerendert });
    }
    els.sort((a, b) => (b.gerendert - a.gerendert) || (a.laenge - b.laenge));
    const treffer = els[nth];
    if (!treffer) return false;
    treffer.e.scrollIntoView({ block: "center" });
    treffer.e.click();
    return true;
  }, txt, genau, tag, nth);
  if (ok) await warten(800);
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

// 11.09.2026, 18 h — LE COMPTEUR D'ÉCRITURES EN VOL, partagé par schirm.mjs ET rz-direkt.mjs (l'agent des
// gestes libres a mesuré que rz-direkt ne l'installait pas : schreibungenAbwarten lisait « rien en vol »
// et les recettes rechargeaient par-dessus leurs propres écritures). Une page tient le compte de ses
// `window.storage.set` en cours dans `window.__josanInFlight` ; mémoire de page seulement.
export const ZAEHLER_QUELLE = `(() => {
  window.__josanInFlight = 0;
  const t = setInterval(() => {
    const s = window.storage;
    if (!s || typeof s.set !== "function" || s.__josanGezaehlt) return;
    const orig = s.set.bind(s);
    s.set = (...a) => { window.__josanInFlight++; let p; try { p = orig(...a); } catch (e) { window.__josanInFlight--; throw e; }
      return Promise.resolve(p).finally(() => { window.__josanInFlight = Math.max(0, window.__josanInFlight - 1); }); };
    s.__josanGezaehlt = true; clearInterval(t);
  }, 50);
})();`;
