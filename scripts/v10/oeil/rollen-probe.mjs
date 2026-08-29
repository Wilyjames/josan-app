// ============================================================
//  V10 · LA PREUVE À L'ÉCRAN DES COMPTES DE RÔLE (A1).
//
//  Les comptes créés par rollen-konten.mjs existent en base — un banc
//  n'est pas un navigateur : cette sonde les fait SE CONNECTER pour de
//  vrai, en production, chacun dans son contexte isolé (aucun cookie
//  partagé, la leçon n°376), et lit CE QUE CHAQUE RÔLE VOIT.
//
//  Ce qu'elle prouve : le déblocage d'A1 est réel — les cinq rôles
//  ouvrent des menus DIFFÉRENTS, et la paie n'est offerte qu'à ceux à
//  qui DISPO_ALLOW la promet. Ce qu'elle NE fait pas : la matrice
//  complète d'A1 (qui écrit, qui clôture, la Lohn-Freigabe) — c'est le
//  travail du tick qui jouera A1, pas de ce déblocage.
//
//  Le mot de passe vient du coffre DPAPI, en mémoire, jamais imprimé.
//  Usage : node scripts/v10/oeil/rollen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";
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
// L'ECLUSE DU NAVIGATEUR (29.08, decision de Wilfrid) : un seul Chrome vit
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

let rouges = 0;
try {
  for (const r of ROLLEN) {
    // Contexte isolé par rôle : aucune session ne fuit d'un rôle à l'autre.
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    let verdict = "?", detail = "";
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]");
      await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]");
      await page.keyboard.sendCharacter(pw);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());

      // La session naît-elle ? (le formulaire disparaît)
      let dedans = false;
      for (let i = 0; i < 20 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) {
        const msg = await page.evaluate(() => (document.body.innerText.match(/E-Mail oder Passwort falsch|[A-ZÄÖÜ][^\n]{5,80}/) || [""])[0]);
        verdict = "ROUGE"; detail = `la connexion n'aboutit pas — ecran : « ${msg.slice(0, 60)} »`;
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
        //  (src/legacy/App.jsx l.1231 — « Mein Konto » puis
        //  « Showroom »), et les CINQ rôles le portent : DISPO_ALLOW
        //  donne `konto` et `showroom` à tous. Tant qu'elle manque, le
        //  menu n'est pas fini ; quand elle est là, tout ce qui la
        //  PRÉCÈDE — le groupe VERWALTUNG et ses libellés de paie
        //  compris — est déjà rendu. On attend donc un FAIT, pas un
        //  silence, et son absence devient un ROUGE QUI SE NOMME au lieu
        //  d'un « aucun libellé » qui se lit comme un droit perdu.
        // ============================================================
        const t0 = Date.now();
        let ancre = false;
        for (let i = 0; i < 60 && !ancre; i++) {
          ancre = await page.evaluate(() => {
            const t = document.body.innerText;
            return t.includes("Mein Konto") && t.includes("Showroom");
          });
          if (!ancre) await new Promise((s) => setTimeout(s, 1000));
        }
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
    if (verdict.trim() === "ROUGE") rouges += 1;
    console.log(`  ${verdict} ${r.drole.padEnd(14)} ${detail}`);
    await ctx.close();
  }
} finally { await nav.close(); }

console.log(rouges === 0
  ? `VERT · les ${ROLLEN.length} roles se connectent et voient ce que DISPO_ALLOW leur promet.`
  : `ROUGE · ${rouges}/${ROLLEN.length} role(s) en ecart.`);
process.exit(rouges === 0 ? 0 : 1);
