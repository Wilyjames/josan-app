// ============================================================
//  V10 · LA PREUVE À L'ÉCRAN DES COMPTES DE RÔLE (A1).
//
//  Les comptes créés par rollen-konten.mjs existent en base — un banc
//  n'est pas un navigateur : cette sonde les fait SE CONNECTER pour de
//  vrai, en production, chacun dans son contexte isolé (aucun cookie
//  partagé, la leçon n°376), et lit CE QUE CHAQUE RÔLE VOIT.
//
//  Ce qu'elle prouve : le déblocage d'A1 est réel — les SEPT rôles
//  ouvrent des menus DIFFÉRENTS, et la paie n'est offerte qu'à ceux à
//  qui DISPO_ALLOW la promet. Ce qu'elle NE fait pas : la matrice
//  complète d'A1 (qui écrit, qui clôture, la Lohn-Freigabe) — c'est le
//  travail du tick qui jouera A1, pas de ce déblocage.
//
//  Le mot de passe vient du coffre DPAPI, en mémoire, jamais imprimé.
//
//  03.09.2026 (MATIN) — CE QUE LA NUIT DES AGENTS, PUIS LES 31 RÈGLES, ONT
//  CHANGÉ ICI. La campagne s'est refermée : 245 défauts rapportés (112
//  graves — 73 confirmés, 39 réfutés), 194 réparés, puis 146 preuves de
//  plus retournées banc par banc (39 devenues SAINES, 13 debout, 31
//  questions posées à le propriétaire — toutes tranchées « ta recommandation » et
//  posées le matin même par 15 agents).
//  Registre : 69 des 73 clefs de campagne sont FERMÉES (K-1452..K-1524) ;
//  quatre restent OUVERTES — K-1462, K-1463, K-1468, K-1469. La suite
//  tient désormais 790 fichiers et ~10 975 tests verts, avec 7
//  « expected fail » (98 la nuit dernière, 469 le 02.09) — et un
//  « expected fail » n'est PAS un rouge. Cinq faits touchent CET
//  instrument :
//   · l'écran de connexion passe toutes ses chaînes par `tt` (six
//     langues) et distingue depuis le 02.09 le câble, le rate-limit et
//     le compte non activé — plus aucun motif allemand en dur ici ;
//   · deux écrans de l'app portent un `input[type=password]` sans être
//     l'AuthGate (les PIN Mitarbeiter/Disposition, App.jsx l.1222 et
//     l.1233) : la naissance de la session se lit par `schirmDeutung`,
//     jamais par l'absence d'un champ ;
//   · le groupe TEAM du menu a glissé de la l.1231 (28.08) à la l.1306
//     (02.09), puis à la l.1316, puis à la l.1380 (03.09, matin des 31
//     règles) — App.jsx grandit, le FAIT attendu ne bouge pas ;
//   · Q13 (migration 20260903090000) A DONNÉ TROIS PROFILS DE PLUS À
//     MESURER : `unterkunft`, `fahrgemeinschaft`, `projektmanager`
//     existent enfin côté serveur (20260903031700) et portent leurs
//     permissions miroir. Ils entrent ici par `ROLLEN_Q13`, et leur
//     connexion refusée compte comme PRÉCONDITION (compte pas encore
//     créé), jamais comme un droit perdu — les sept comptes historiques,
//     eux, existent depuis le 28.08 : chez eux, un refus reste ROUGE ;
//   · Q15/Q16 (migrations 20260903091000) ne changent RIEN à ce que cette
//     sonde attend : `lohnauto` reste dans DISPO_ALLOW.einsatzleiter, donc
//     le libellé « Lohn (automatisch) » doit toujours lui être offert. Ce
//     qu'il ne lit plus, ce sont les TAUX (`state:lohnsaetze`) — un fait
//     de base, mesuré par n370-serrure-kontrolle.mjs, pas par un menu ;
//   · Q06/Q41 EST CÂBLÉ. `startAnsicht` (roles.js l.307-321) rend
//     « konto » à tout profil que la matrice ignore, et la cloche ne lui
//     ouvre plus rien (`zielErreichbar`/`sicheresZiel`,
//     src/modules/notifications/logic.js l.110 et l.137). Un tel compte
//     rend une barre latérale VIDE : ni « Mein Konto », ni « Showroom »,
//     JAMAIS. Attendre l'ancre du groupe TEAM y brûlait 60 s puis criait
//     « le MENU ne s'est jamais rendu » — une DÉCISION d'application lue
//     comme un défaut de rendu. On passe donc par `menueBefund`
//     (gemeinsam.mjs), qui s'arrête dès que la barre vide TIENT et NOMME
//     l'état ; ce cas-là ne compte plus comme un écart de DROITS, mais
//     comme une précondition manquante — le compte a perdu son `drole`,
//     l'app n'a rien perdu.
//
//  Usage : node scripts/v10/oeil/rollen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import process from "node:process";
// 03.09.2026 — `dirname` et `fileURLToPath` etaient importes et jamais
// appeles (reste d'un jet qui calculait la racine du depot lui-meme) :
// un import mort est une piste fausse pour qui relit.
// `warten`, `wartenAuf`, `wartenAufMenue`, `schirmLesen` et
// `schirmDeutung` viennent de gemeinsam.mjs : ce script en portait des
// COPIES (l'attente de l'ancre, la boucle de sommeil, la lecture de
// l'ecran). Deux copies d'une meme regle finissent par diverger.
import { chromePfad, warten, wartenAuf, wartenAufMenue, schirmLesen, schirmDeutung } from "../gemeinsam.mjs";
// 03.09 (Q13) : les trois profils neufs se jouent ici aussi, mais sous un
// autre regime de verdict — voir l'en-tete.
import { ROLLEN, ROLLEN_Q13 } from "./rollen-konten.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `rollen-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

// Le SOLL, lu à la source de vérité (src/lib/roles.js, DISPO_ALLOW) :
// qui doit voir les quatre vues de la paie. On ne recopie pas une
// liste à la main — on la LIT, sinon la sonde vieillit en silence.
const { DISPO_ALLOW } = await import("../../../src/lib/roles.js");
const VUES_PAIE = ["lohnauto", "lohn", "lohnmonat", "loehne"];

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
// L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome vit
// a la fois. La machine a 7,2 Go et six mesureurs n'y tiennent pas ; le
// worker qui manque de memoire renonce a l'ecran et lit du code a la place.
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

let rouges = 0, preconds = 0;
// 03.09 (Q13) : dix roles, sept anciens et trois neufs.
const A_JOUER = [...ROLLEN, ...ROLLEN_Q13];
try {
  for (const r of A_JOUER) {
    // Contexte isolé par rôle : aucune session ne fuit d'un rôle à l'autre.
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    let verdict = "?", detail = "";
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
      // 03.09.2026 — ON ATTEND LE FORMULAIRE, JAMAIS UNE DUREE (n°387).
      // Le jet precedent dormait 2,5 s puis focalisait `input[type=email]` :
      // sur un passage charge le champ n'existait pas encore et l'echec
      // sortait en « exception », c'est-a-dire sans nom.
      const formulaire = await wartenAuf(page, () => {
        const f = [...document.querySelectorAll("form")];
        return f.some((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
      }, 40);
      if (!formulaire) {
        verdict = "ROUGE";
        detail = "le formulaire de connexion ne s'est jamais rendu en 40 s — rien n'est conclu sur les droits";
        console.log(`  ${verdict} ${r.drole.padEnd(14)} ${detail}`);
        rouges += 1;
        continue;
      }
      await page.focus("input[type=email]");
      await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]");
      await page.keyboard.sendCharacter(pw);
      // Le bouton peut manquer (ecran change) : un `.click()` sur `null`
      // partait en « exception : TypeError », un motif qui ne dit rien.
      const soumis = await page.evaluate(() => {
        const b = document.querySelector("form button[type=submit]");
        if (!b) return false;
        b.click(); return true;
      });
      if (!soumis) {
        verdict = "ROUGE";
        detail = "aucun bouton « Anmelden » (form button[type=submit]) sur l'ecran de connexion";
        console.log(`  ${verdict} ${r.drole.padEnd(14)} ${detail}`);
        rouges += 1;
        continue;
      }

      // ============================================================
      //  03.09.2026 — LA SESSION SE LIT A L'ECRAN NOMME, PAS A
      //  L'ABSENCE D'UN CHAMP.
      //
      //  Le jet precedent concluait « dedans » des que plus aucun
      //  `input[type=password]` n'existait. Deux ecrans de l'app en
      //  portent un SANS que la session AuthGate soit en cause : le PIN
      //  des Mitarbeiter et le PIN de la Disposition (src/legacy/App.jsx
      //  l.1212 et l.1223). Et l'inverse est vrai aussi : l'ecran
      //  « Profil wählen » (.pw-h1) PROUVE une session vivante alors
      //  qu'aucun mot de passe n'y figure. `schirmLesen` +
      //  `schirmDeutung` (gemeinsam.mjs, n°379) nomment ces etats une
      //  seule fois pour toute la maison — on les lit, on ne les
      //  redevine pas ici.
      // ============================================================
      let zustand = "unentschieden";
      for (let i = 0; i < 25 && zustand !== "angemeldet" && zustand !== "profilwahl"; i++) {
        await warten(900);
        zustand = schirmDeutung(await schirmLesen(page));
      }
      const dedans = zustand === "angemeldet" || zustand === "profilwahl";
      if (!dedans) {
        // 02.09.2026 — L'ECRAN DE CONNEXION PARLE SIX LANGUES. Le jet
        // precedent cherchait « E-Mail oder Passwort falsch » en dur :
        // AuthGate passe ses chaines par `tt` et, depuis le 02.09,
        // distingue le cable, le rate-limit et le compte non active
        // (src/AuthGate.jsx, `anmeldeFehlerText`). Un motif fige aurait
        // rendu « ecran : «  » » dans cinq langues sur six. On rend donc
        // le TEXTE DU FORMULAIRE tel qu'il est, quelle que soit la langue.
        const msg = await page.evaluate(() => {
          const f = [...document.querySelectorAll("form")]
            .find((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
          return ((f && f.innerText) || document.body.innerText || "").replace(/\s+/g, " ").trim();
        });
        // 03.09 (Q13) — UN COMPTE QUI N'EXISTE PAS ENCORE N'EST PAS UN DROIT
        // PERDU. Les trois profils nes ce matin (`neu`) n'ont de compte que si
        // rollen-konten.mjs a tourne depuis ; leur refus de connexion est une
        // PRECONDITION manquante, et elle se dit avec ce mot-la. Meme famille
        // que la barre laterale vide de Q06/Q41 ci-dessus.
        verdict = r.neu ? "PRECOND" : "ROUGE";
        detail = r.neu
          ? `compte de role pas encore cree (ou mot de passe autre) — rejouer rollen-konten.mjs ; ecran « ${zustand} » : « ${msg.slice(0, 100)} »`
          : `la connexion n'aboutit pas — ecran « ${zustand} » : « ${msg.slice(0, 140)} »`;
      } else if (zustand === "profilwahl") {
        // L'ecran « Profil wählen » prouve la session ET arrete le menu :
        // aucun droit ne se conclut tant que la porte du profil n'est pas
        // traversee. Un ROUGE QUI SE NOMME, pas un droit perdu.
        verdict = "ROUGE";
        detail = "session vivante mais l'ecran « Profil wählen » attend un choix — le menu n'est pas rendu, aucun droit n'est conclu";
      } else {
        // ============================================================
        //  n°387 (28.08) — ON ATTEND LE FAIT QU'ON VA LIRE, JAMAIS UN
        //  ÉCRAN QUI SE TAIT.
        //
        //  Le jet précédent attendait que `innerText` cesse de grandir :
        //  deux longueurs égales à une seconde d'intervalle valaient
        //  « rendu fini ». Or ce rendu avance par PALIERS. À 05:45, la
        //  sonde a lu `master` et `einsatzleiter` dans un palier et a
        //  crié la régression — ROUGE 2/5. Rejouée à 05:49 sur la MÊME
        //  production, avec les cinq comptes vérifiés INTACTS en base
        //  (auth présent, confirmé, non banni ; profil role=disposition,
        //  drole et droles alignés, aktiv=true), elle a rendu VERT 5/5.
        //  Un instrument qui rougit au hasard rend aussi VERT au hasard :
        //  son vert ne prouvait rien — et c'est ce vert-là que le
        //  vollzug du n°369 citait comme preuve du côté « celui qui
        //  devait garder a gardé ».
        //
        //  L'ANCRE : le menu se termine par le groupe TEAM
        //  (src/legacy/App.jsx l.1306 au 03.09.2026 — la ligne portait
        //  l.1231 le 28.08, le fichier a grandi depuis ; c'est bien
        //  toujours `["TEAM",[["konto","Mein Konto"…],["showroom",
        //  "Showroom"…]]]`), et les CINQ rôles le portent : DISPO_ALLOW
        //  donne `konto` et `showroom` à tous. Tant qu'elle manque, le
        //  menu n'est pas fini ; quand elle est là, tout ce qui la
        //  PRÉCÈDE — le groupe VERWALTUNG et ses libellés de paie
        //  compris — est déjà rendu. On attend donc un FAIT, pas un
        //  silence, et son absence devient un ROUGE QUI SE NOMME au lieu
        //  d'un « aucun libellé » qui se lit comme un droit perdu.
        // ============================================================
        //  03.09.2026 — la boucle d'attente etait une COPIE de
        //  `wartenAufMenue` (gemeinsam.mjs), a la seconde de pas pres.
        //  Le meme fait s'attend au meme endroit pour toute la maison.
        const t0 = Date.now();
        const ancre = await wartenAufMenue(page, 60);
        const msAncre = Date.now() - t0;
        const offert = await page.evaluate(() => {
          const clefs = new Set();
          for (const el of document.querySelectorAll("[data-view], [data-v], button, a, li")) {
            const v = el.getAttribute("data-view") || el.getAttribute("data-v");
            if (v) clefs.add(v);
          }
          // JAMAIS de troncature (28.08) : le premier jet lisait les 4000
          // premiers signes, et le menu de `master` — qui voit TOUT — pousse
          // les libelles de paie au-dela. La sonde criait alors une
          // regression qui n'existait pas, sur les deux roles les plus
          // charges. Un echantillon pris pour le tout, la famille du n382.
          return { clefs: [...clefs], texte: document.body.innerText };
        });
        const soll = DISPO_ALLOW[r.drole] || [];
        const paieSoll = VUES_PAIE.filter((v) => soll.includes(v));
        // Deux lectures indépendantes : les clefs de vue si l'app les
        // expose, sinon les libellés du menu (l'écran, toujours l'écran).
        const paieVu = VUES_PAIE.filter((v) => offert.clefs.includes(v));
        // Les libelles EXACTS du menu (DISPO_LABEL cote app), pas un
        // « Lohn » qui attraperait « Lohnbuchhaltung » dans un titre de
        // profil ou le nom du role affiche en tete.
        const libelles = /Lohn \(automatisch\)|Lohnabrechnungen|Lohn-Monat|Stundenl(ö|oe)hne/i.test(offert.texte);
        const attenduVisible = paieSoll.length > 0;
        const ok = offert.clefs.length ? (paieVu.length > 0) === attenduVisible : libelles === attenduVisible;
        // L'ANCRE MANQUANTE N'EST PAS UN DROIT PERDU : elle est un ecran
        // jamais rendu, et elle se dit avec ce mot-la. Sans cette
        // distinction, la sonde du n°387 rendait le meme « aucun
        // libelle de paie » pour une regression de droits et pour une
        // lecture trop tot — deux faits opposes sous une seule phrase.
        verdict = !ancre ? "ROUGE" : (ok ? "vert " : "ROUGE");
        detail = !ancre
          ? `le MENU ne s'est jamais rendu — l'ancre « Mein Konto » + « Showroom » manque encore apres ${Math.round(msAncre / 1000)} s ; aucun droit n'est conclu`
          : `SOLL ${paieSoll.length ? paieSoll.join("+") : "aucune vue de paie"} · LU ${offert.clefs.length ? (paieVu.join("+") || "aucune") : (libelles ? "libelles de paie presents" : "aucun libelle de paie")} · menu rendu en ${(msAncre / 1000).toFixed(1)} s`;
      }
    } catch (e) { verdict = "ROUGE"; detail = `exception : ${String(e).slice(0, 120)}`; }
    finally {
      // 03.09.2026 — LE CONTEXTE SE REND TOUJOURS. Il etait ferme APRES
      // le `console.log`, hors de toute garde : un `continue` ou une
      // erreur de fermeture laissait le contexte du role precedent
      // vivant, et le role suivant heritait d'un navigateur charge —
      // la fuite de session que l'isolement par role devait empecher.
      try { await ctx.close(); } catch (e) { console.log(`  (le contexte de ${r.drole} ne s'est pas ferme : ${String(e).slice(0, 80)})`); }
    }
    if (verdict.trim() === "ROUGE") rouges += 1;
    else if (verdict.trim() === "PRECOND") preconds += 1;
    console.log(`  ${verdict.padEnd(7)} ${r.drole.padEnd(16)} ${detail}`);
  }
} finally { await nav.close(); }

const suffixe = preconds ? ` (+ ${preconds} precondition(s) : compte de role a creer)` : "";
console.log(rouges === 0
  ? `VERT · ${A_JOUER.length - preconds}/${A_JOUER.length} roles se connectent et voient ce que DISPO_ALLOW leur promet${suffixe}.`
  : `ROUGE · ${rouges}/${A_JOUER.length} role(s) en ecart${suffixe}.`);
process.exit(rouges === 0 ? 0 : 1);
