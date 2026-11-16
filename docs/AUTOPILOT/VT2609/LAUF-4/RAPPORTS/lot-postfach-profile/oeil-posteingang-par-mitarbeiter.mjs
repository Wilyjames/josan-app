// ============================================================
//  lot-postfach-profile — L'OEIL DU SECOND AXE DE LA BOÎTE DE LA DISPO.
//
//  CE QU'IL JOUE : l'écran « Mitteilungen » (DispoPosteingang) avec du
//  courrier de PLUSIEURS hommes dans PLUSIEURS Abteilungen, et il en rend une
//  capture. Deux passes, la même scène : `--phase avant` (le code d'avant, le
//  classement par Abteilung seul) et `--phase apres` (le second axe, par
//  Mitarbeiter). La bascule entre les deux se fait par git, hors de ce script.
//
//  POURQUOI PAS LE STAGING, ET DIT FRANCHEMENT. La porte de campagne
//  (`vt2609-anmeldung.mjs`) a été jouée deux fois depuis ce cloud, sur la
//  COPIE FIGÉE du paquet en ligne (`kopie.mjs`, entrée index-DN4XwdMs.js) :
//  p-rolle-master et p-rolle-lohn. Les deux fois, la connexion part, l'app
//  démarre (elle lit `profiles`, `app_state`, `plan_wochen`,
//  `rpc/plan_woche_lesen`), puis elle APPELLE `/auth/v1/logout` elle-même et
//  l'écran de connexion revient, sans bandeau d'erreur. C'est le code
//  d'AVANT, donc ce n'est pas ce lot. La mesure au staging est SANS MESURE
//  pour cette raison, écrite dans le RENDU ; elle n'est pas rendue verte
//  autrement.
//
//  CE QUE CETTE SCÈNE EST, POUR QU'ON NE LA PRENNE PAS POUR PLUS. Le harnais
//  de recette (`?dev=dispo`, dev-harnisch.js) ouvre l'app SANS session, en
//  mode démonstration : le magasin est `MEM`, en mémoire de la page. Le
//  courrier est posé par la PORTE DE LA MAISON — `sSet` de `lib/storage.js`,
//  le module que l'app elle-même utilise, importé de son propre serveur de
//  développement, donc la même instance et le même magasin. Rien ne part sur
//  un réseau, aucune base n'est touchée, rien ne survit à la page.
//
//  Usage : node .../oeil-posteingang-par-mitarbeiter.mjs --phase avant|apres
//          [--basis http://127.0.0.1:5173] [--ziel <dossier>]
// ============================================================
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const phase = arg("--phase");
if (phase !== "avant" && phase !== "apres") {
  console.error("OEIL : --phase avant|apres est obligatoire");
  process.exit(2);
}
const basis = arg("--basis", "http://127.0.0.1:5173");
const ziel = arg("--ziel", ici);

/** La scène : trois hommes, cinq fils, quatre Abteilungen, une affaire classée.
 *  Elle est écrite ici en DONNÉES pour que les deux phases jouent la MÊME. */
const SZENE = {
  mitarbeiter: [
    { id: "m01", name: "M01 Dorian Hellmann" },
    { id: "m02", name: "M02 Emre Kaya" },
    { id: "m03", name: "M03 Jonas Weber" },
  ],
  faeden: [
    { abteilung: "lohn", mann: 0, ts: "2026-10-24T09:12:00.000Z", archiv: false,
      text: "Meine Lohnabrechnung für September fehlt noch." },
    { abteilung: "fuhrpark", mann: 0, ts: "2026-10-24T11:40:00.000Z", archiv: false,
      text: "Der Transporter zieht nach rechts, bitte prüfen." },
    { abteilung: "unterkunft", mann: 1, ts: "2026-10-24T08:05:00.000Z", archiv: false,
      text: "In der Unterkunft läuft die Heizung nicht." },
    { abteilung: "lohn", mann: 2, ts: "2026-10-23T16:20:00.000Z", archiv: false,
      text: "Ich habe zwei Stunden Überzeit am Dienstag." },
    { abteilung: "material", mann: 2, ts: "2026-10-22T07:30:00.000Z", archiv: true,
      text: "Handschuhe sind angekommen, danke." },
  ],
};

const { chromium } = await import("@playwright/test");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let code = 1;
try {
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String((e && e.message) || e)));
  await page.goto(`${basis}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 60000 });
  // « Profil wählen » : le harnais porte tous les profils, et c'est l'écran de
  // la maison qui en choisit un. L'Administrator, parce que la boîte de la
  // Dispo ne montre ses dix Abteilungen qu'à lui et à la Geschäftsführung.
  await page.getByRole("button", { name: /Administrator/i }).first()
    .click({ timeout: 60000 });
  await page.waitForSelector(".side, nav.side, aside.side", { timeout: 60000 });

  // Le courrier, posé par la porte de la maison (sSet), dans le magasin que
  // l'app lit. `abteilungKonvId` vient du module de l'app : l'identifiant d'un
  // fil n'est pas recopié ici, il est CALCULÉ comme l'app le calcule.
  const gesetzt = await page.evaluate(async (szene) => {
    const S = await import("/src/lib/storage.js");
    const L = await import("/src/modules/chat/logic.js");
    await S.sSet("app:stammdaten", { mitarbeiter: szene.mitarbeiter });
    const index = [];
    for (const f of szene.faeden) {
      const nom = szene.mitarbeiter[f.mann].name;
      const konvId = L.abteilungKonvId(f.abteilung, nom);
      index.push(konvId);
      await S.sSet("chat:konv:" + konvId, {
        messages: [{
          id: "c-" + konvId, text: f.text, vonName: nom,
          vonId: szene.mitarbeiter[f.mann].id, vonRolle: null, ts: f.ts,
          gelesenVon: [], gepinnt: false, dateiName: null, dateiId: null,
          sendeSchluessel: null,
        }],
        ...(f.archiv ? { archiviertAm: "2026-10-22T18:00:00.000Z", archiviertVon: "Verwaltung" } : {}),
      });
    }
    await S.sSet("state:chatindex", index);
    return index.length;
  }, SZENE);

  // L'écran : « Mitteilungen », par le menu de la maison, comme un humain.
  await page.getByRole("button", { name: /Mitteilungen/i }).first().click();
  await page.waitForSelector(".chat-abt-h", { timeout: 30000 });
  await page.waitForTimeout(1200);   // la boîte lit ses fils
  // La boîte vit SOUS le Baustellen-Chat, sur le même écran : la capture est
  // celle de la boîte, pas celle du haut de la page.
  const boite = page.locator(".chatwrap", { has: page.locator(".chat-abt-h") }).first();
  await boite.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  const lage = await page.evaluate(() => {
    const t = (document.body && document.body.innerText) || "";
    const wahl = document.querySelector("[data-anker='postfach.ma-wahl']");
    return {
      zeilen: document.querySelectorAll(".chat-post-zeile").length,
      maWahl: !!wahl,
      // JosanWahl rend un `select` natif au téléphone et sa propre liste
      // ailleurs : on lit ce que l'écran DIT, pas une forme supposée.
      maOptionen: wahl ? (wahl.innerText || "").split("\n").map((x) => x.trim()).filter(Boolean) : [],
      abteilungKnoepfe: /Lohnbuchhaltung|Fuhrpark|Unterkunft/.test(t),
    };
  });

  mkdirSync(ziel, { recursive: true });
  const bild = join(ziel, `posteingang-${phase}.png`);
  await boite.screenshot({ path: bild });

  // LA BOÎTE D'UN SEUL HOMME — ce que l'ordre demande, montré. La liste se
  // choisit par la porte de la maison (`waehlen`, seite.mjs), jamais en
  // posant une valeur dans le DOM : une liste qu'on force n'a rien prouvé.
  let gewaehlt = null;
  if (lage.maWahl) {
    const { waehlen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
    const r = await waehlen(page, "postfach.ma-wahl", ["Dorian"]);
    await page.waitForTimeout(600);
    gewaehlt = {
      porte: r && r.ok ? "ok" : (r && r.grund) || "refus sans motif",
      lignes_a_lecran: await page.evaluate(() => document.querySelectorAll(".chat-post-zeile").length),
    };
    if (r && r.ok) await boite.screenshot({ path: join(ziel, `posteingang-${phase}-un-mitarbeiter.png`) });
  }

  console.log(JSON.stringify({
    phase, basis, fils_poses: gesetzt, lignes_a_lecran: lage.zeilen,
    selecteur_mitarbeiter: lage.maWahl, options: lage.maOptionen,
    filtre_abteilung_visible: lage.abteilungKnoepfe, un_seul_mitarbeiter: gewaehlt,
    erreurs_de_page: fehler, capture: bild,
  }, null, 2));
  code = fehler.length ? 1 : 0;
} catch (e) {
  console.error("OEIL : " + String((e && e.stack) || e).slice(0, 600));
} finally {
  await browser.close().catch(() => {});
}
process.exit(code);
