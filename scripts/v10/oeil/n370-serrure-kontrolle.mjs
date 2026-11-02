// ============================================================
//  V10 · n°370 — LA SERRURE DE LA PAIE TIENT-ELLE VRAIMENT ?
//
//  La sonde N370 a mesuré que `p-rolle-verwaltung` lit `state:lohnsaetze`
//  alors que la serrure du 13.08 couvre `state:lohn%`. Deux explications
//  s'excluent, et on ne choisit pas entre elles par le raisonnement :
//
//   (a) la clé neuve échapperait au LIKE — impossible à l'œil, mais ça se
//       vérifie en interrogeant la fonction elle-même ;
//   (b) la serrure ne tient pour PERSONNE, parce que le JETON de ces
//       comptes ne porte pas le rôle que `authorize()` interroge. Alors
//       le défaut ne serait pas dans la clé neuve : il serait dans la
//       serrure du 13.08, et il daterait de ce jour-là.
//
//  Le TÉMOIN qui tranche : `state:lohn`, verrouillé depuis le 13.08. Si
//  `verwaltung` le lit aussi, la serrure ne tient pour personne.
//
//  ── 03.09.2026, MATIN · CE QUE CETTE SONDE MESURE DÉSORMAIS ──
//
//  La question d'origine (a/b) est TRANCHÉE et dépassée : depuis Q15
//  (migration 20260903091000), la paie a DEUX ÉTAGES, et c'est l'étage qu'il
//  faut mesurer, pas seulement « la serrure tient-elle ».
//
//   ① `app_state_lesbar` teste `state:lohnsaetze` EN PREMIÈRE BRANCHE, contre
//      la permission NEUVE `lohnsatz.select` (administrator, geschaeftsfuehrung,
//      lohn — les trois rôles d'hier, personne d'autre). Interroger
//      `app_state_ist_lohn('state:lohnsaetze')` ne dit donc PLUS qui lit les
//      taux : ce prédicat-là est court-circuité pour cette clé. Il reste ici
//      comme TÉMOIN HISTORIQUE (il doit toujours rendre vrai — le LIKE n'a pas
//      bougé), et le fait qui compte se lit sur `app_state_lesbar`.
//   ② `einsatzleiter` est le témoin de la COUPURE : `lohn.select` VRAI (Q23,
//      le suivi Büro/Baustelle et ses euros — Q16), `lohnsatz.select` FAUX.
//      Un seul rôle qui lit un étage et pas l'autre prouve que les deux étages
//      existent vraiment ; hier, aucun compte ne pouvait le montrer.
//   ③ Q13 (migration 20260903090000) : `unterkunft`, `fahrgemeinschaft` et
//      `projektmanager` entrent dans la mesure. La sonde attend `authorize()`
//      VRAI sur leur MIROIR d'écran — plan/mitarbeiter pour les trois,
//      presence pour les deux satellites, fuhrpark pour la Fahrgemeinschaft,
//      rentabilitaet pour le Projektmanager — et FAUX partout ailleurs, la
//      paie et le personnel en tête.
//   ④ `state:personalakte` (n°403) entre dans les clés lues : c'est elle qui
//      porte aujourd'hui les pièces et les accès médicaux (Art. 9 DSGVO), plus
//      `state:verwaltung`. select=key seulement — on mesure la PORTE.
//   ⑤ ELLE REND UN VERDICT. Jusqu'ici elle imprimait un relevé et sortait 0
//      quoi qu'elle ait lu : un instrument qui ne conclut jamais ne peut pas
//      rougir quand la règle casse. Chaque rôle porte son SOLL, écrit à la
//      source (les migrations nommées ci-dessus), et le code de sortie le dit.
//
//  Elle NE FAIT QUE LIRE : aucune écriture, aucun RPC qui mute.
//  Usage : node scripts/v10/oeil/n370-serrure-kontrolle.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ALLE_ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// Les clés que la serrure du 13.08 dit couvrir, plus la neuve, plus un
// TÉMOIN NÉGATIF (`state:material`) qui doit rester lisible par tout le monde.
// 03.09 (tick d'ADAPTATION oeil-15) — l'en-tête annonçait « les huit clés » et
// la liste en portait sept : un en-tête qui raconte un état disparu se met à
// jour. Et deux migrations posées le 02.09 changent ce qu'il faut interroger :
//   · 20260902180000 — `verwaltung` gagne le DROIT D'ÉCRIRE `state:verwaltung` ;
//   · 20260902190000 — l'Einsatzleitung LIT la paie.
// `state:verwaltung` entre donc dans les clés lues : c'est le témoin qui dira
// si la serrure neuve tient, et pour qui.
// 03.09 (n°403) — `state:personalakte` entre dans les clés lues : depuis le
// 02.09, c'est ELLE qui porte les pièces et les accès médicaux, et non plus
// `state:verwaltung`. La clé la plus fermée de la maison manquait au relevé.
const CLES = ["state:lohn", "state:lohnabschluss", "state:nachweis", "state:buero",
  "state:lohnsaetze", "state:personalakte", "state:verwaltung", "state:material", "app:stammdaten"];
// 03.09 (Q13, Q15) — les trois profils nés ce matin se jouent avec les trois
// témoins de la paie : six rôles, deux familles, une seule question.
const NUR = ["verwaltung", "lohn", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "projektmanager"];
// Les permissions interrogées une à une par `authorize()` — la fonction que
// les prédicats appellent eux-mêmes.
const RECHTE = ["lohn.select", "lohnsatz.select", "verwaltung.write", "personal.select",
  "plan.select", "mitarbeiter.select", "presence.select", "fuhrpark.select", "rentabilitaet.select"];
// Et les prédicats de clé, qui disent la règle telle que la RLS l'applique.
const PRAEDIKATE = ["state:lohnsaetze", "state:lohn", "state:personalakte", "state:verwaltung"];
// ------------------------------------------------------------
//  LE SOLL, ÉCRIT À LA SOURCE — chaque ligne cite la migration qui la pose.
//  On n'écrit ici QUE ce que les migrations disent noir sur blanc ; ce qui
//  vient du seed du 18.07 pour douze rôles (plan.select, mitarbeiter.select…)
//  reste MESURÉ SANS ÊTRE JUGÉ chez les trois rôles de la paie, faute d'une
//  source aussi nette. Un instrument n'invente pas la règle qu'il mesure.
// ------------------------------------------------------------
const Q13_MIROIR = {
  // 20260903090000 : leur inventaire d'écran, permission par permission.
  unterkunft: ["plan.select", "mitarbeiter.select", "presence.select"],
  fahrgemeinschaft: ["plan.select", "mitarbeiter.select", "presence.select", "fuhrpark.select"],
  projektmanager: ["plan.select", "mitarbeiter.select", "rentabilitaet.select"],
};
const SOLL = {
  // 20260902190000 (Q23) + 20260903091000 (Q15) : le suivi oui, les taux non.
  einsatzleiter: { "lohn.select": true, "lohnsatz.select": false, "verwaltung.write": true },
  // Les trois rôles d'hier gardent les deux étages (Q15, §1).
  lohn: { "lohn.select": true, "lohnsatz.select": true, "verwaltung.write": true },
  // 13.08 : la Verwaltung n'a jamais lu la paie. 20260902140000 : elle lit la
  // Personalakte. 20260902180000 : elle écrit son territoire.
  verwaltung: { "lohn.select": false, "lohnsatz.select": false, "verwaltung.write": true, "personal.select": true },
};
// Q13 : VRAI sur le miroir, FAUX partout ailleurs — la migration part de ZÉRO
// ligne pour ces trois-là, donc tout ce qui n'est pas nommé est fermé.
for (const [drole, miroir] of Object.entries(Q13_MIROIR)) {
  SOLL[drole] = Object.fromEntries(RECHTE.map((p) => [p, miroir.includes(p)]));
}

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];

async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  return js.match(/sb_publishable_[A-Za-z0-9_-]+/)[0];
}

const pw = geheimnis();
const clef = await clefDesBundles();
const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1280, height: 900 } });

const rapport = { am: new Date().toISOString(), rollen: {} };
let rouges = 0, preconds = 0;
try {
  for (const r of ALLE_ROLLEN.filter((x) => NUR.includes(x.drole))) {
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]"); await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]"); await page.keyboard.sendCharacter(pw);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      let dedans = false;
      for (let i = 0; i < 25 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) {
        // 03.09 (Q13) — les trois profils nes ce matin n'ont de compte que si
        // rollen-konten.mjs a tourne depuis : leur refus est une PRECONDITION,
        // pas une serrure qui casse. Les trois anciens, eux, existent : chez
        // eux un refus est un ROUGE.
        rapport.rollen[r.drole] = r.neu
          ? { precondition: "compte de role pas encore cree — rejouer rollen-konten.mjs" }
          : { fehler: "connexion refusee" };
        if (r.neu) preconds += 1; else rouges += 1;
        console.log(`\n  ${r.drole}  [${r.neu ? "PRECOND" : "ROUGE"}] ${r.neu ? "compte absent" : "connexion refusee"}`);
        await ctx.close();
        continue;
      }
      const befund = await page.evaluate(async (cles, sbUrl, apikey, rechte, praedikate) => {
        let jeton = null;
        for (let i = 0; i < localStorage.length; i++) {
          const c = localStorage.key(i);
          if (!/^sb-.*-auth-token$/.test(c)) continue;
          try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
        }
        // LES CLAIMS DU JETON, en clair : c'est ce que `authorize()` interroge.
        let claims = null;
        try {
          const p = JSON.parse(atob(jeton.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
          claims = { user_role: p.user_role ?? null, user_roles: p.user_roles ?? null, role: p.role ?? null };
        } catch (e) { claims = { fehler: String(e).slice(0, 80) }; }
        const lesen = {};
        for (const k of cles) {
          try {
            const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=key",
              { headers: { apikey, Authorization: "Bearer " + jeton } });
            const j = await rep.json();
            lesen[k] = { status: rep.status, zeilen: Array.isArray(j) ? j.length : null };
          } catch (e) { lesen[k] = { fehler: String(e).slice(0, 100) }; }
        }
        // Et ce que la base répond quand on lui pose la question directement.
        // 03.09 (Q13/Q15) : une seule permission et un seul prédicat ne
        // suffisent plus — la règle a deux étages et six rôles. On demande la
        // LISTE, une question par ligne, et un `null` dit « la base n'a pas
        // répondu » au lieu d'un faux qui ressemblerait à un refus de droit.
        const rpc = async (nom, corps) => {
          const rep = await fetch(sbUrl + "/rest/v1/rpc/" + nom,
            { method: "POST", headers: { apikey, Authorization: "Bearer " + jeton, "Content-Type": "application/json" },
              body: JSON.stringify(corps) });
          const t = (await rep.text()).trim();
          return { status: rep.status, wert: t, ja: rep.ok ? t === "true" : null };
        };
        const funktionen = { rechte: {}, praedikate: {} };
        try {
          for (const p of rechte) funktionen.rechte[p] = await rpc("authorize", { p_permission: p });
          for (const k of praedikate) funktionen.praedikate[k] = await rpc("app_state_lesbar", { p_key: k });
          // Le témoin historique du 13.08 : le LIKE `state:lohn%` attrape
          // toujours la clé des taux — mais depuis Q15 il n'est plus lui qui
          // décide pour elle (branche en tête d'app_state_lesbar).
          funktionen.ist_lohn_state_lohnsaetze = await rpc("app_state_ist_lohn", { p_key: "state:lohnsaetze" });
        } catch (e) { funktionen.fehler = String(e).slice(0, 100); }
        return { claims, lesen, funktionen };
      }, CLES, SB_URL, clef, RECHTE, PRAEDIKATE);
      // ---- LE VERDICT : ce que les migrations promettent, contre ce qui est lu.
      const soll = SOLL[r.drole] || {};
      const abweichungen = [];
      for (const [p, erwartet] of Object.entries(soll)) {
        const ist = ((befund.funktionen.rechte || {})[p] || {}).ja;
        if (ist === null || ist === undefined) { abweichungen.push(`${p} : pas de reponse de la base`); continue; }
        if (ist !== erwartet) abweichungen.push(`${p} : lu ${ist}, attendu ${erwartet}`);
      }
      // Le prédicat de la clé des taux DOIT suivre `lohnsatz.select` (Q15,
      // branche en tête) — et les lignes lues DOIVENT suivre le prédicat.
      const lohnsatzJa = ((befund.funktionen.rechte || {})["lohnsatz.select"] || {}).ja;
      const praedJa = ((befund.funktionen.praedikate || {})["state:lohnsaetze"] || {}).ja;
      if (lohnsatzJa !== null && praedJa !== null && lohnsatzJa !== praedJa) {
        abweichungen.push(`app_state_lesbar('state:lohnsaetze')=${praedJa} mais authorize('lohnsatz.select')=${lohnsatzJa} — la branche en tete de Q15 ne mord pas`);
      }
      const zeilenSaetze = (befund.lesen["state:lohnsaetze"] || {}).zeilen;
      if (praedJa === false && zeilenSaetze > 0) {
        abweichungen.push(`state:lohnsaetze rend ${zeilenSaetze} ligne(s) alors que le predicat dit non — la RLS ne suit pas son predicat`);
      }
      befund.soll = soll;
      befund.abweichungen = abweichungen;
      befund.verdikt = Object.keys(soll).length === 0 ? "MESURE" : (abweichungen.length ? "ROUGE" : "vert");
      if (befund.verdikt === "ROUGE") rouges += 1;
      rapport.rollen[r.drole] = befund;
      console.log(`\n  ${r.drole}  [${befund.verdikt}]  claims: ${JSON.stringify(befund.claims)}`);
      for (const k of CLES) console.log(`      ${k.padEnd(22)} ${befund.lesen[k].status} · ${befund.lesen[k].zeilen} ligne(s)`);
      for (const p of RECHTE) {
        const v = (befund.funktionen.rechte || {})[p] || {};
        const att = p in soll ? ` (attendu ${soll[p]})` : "";
        console.log(`      authorize(${p.padEnd(22)}) → ${String(v.ja)}${att}`);
      }
      for (const k of PRAEDIKATE) {
        const v = (befund.funktionen.praedikate || {})[k] || {};
        console.log(`      app_state_lesbar(${k.padEnd(20)}) → ${String(v.ja)}`);
      }
      for (const a of abweichungen) console.log(`      ECART · ${a}`);
    } catch (e) { rapport.rollen[r.drole] = { fehler: String(e).slice(0, 160) }; rouges += 1; }
    await ctx.close().catch((e) => console.log("fermeture du contexte : " + String(e).slice(0, 90)));
  }
} catch (e) {
  // 03.09 — CE QU'ON A MESURÉ S'ÉCRIT MÊME QUAND LA VOLÉE CASSE. Une panne
  // hors du `try` intérieur (createBrowserContext, newPage) emportait tout le
  // rapport : les rôles déjà mesurés disparaissaient avec elle, et le tick
  // suivant repartait de zéro.
  rapport.fehler = String((e && e.message) || e).slice(0, 300);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  await nav.close().catch((e) => console.log("fermeture de Chrome : " + String(e).slice(0, 90)));
}

// 03.09 — LE VERDICT SE POSE, ET IL SORT PAR LE CODE DE SORTIE. Un releve qui
// rend toujours 0 ne peut pas rougir le jour ou la regle casse : la serie
// l'aurait lu « OK » pendant que les deux etages de la paie se rejoignaient.
rapport.rouges = rouges;
rapport.preconditions = preconds;
rapport.verdikt = rouges === 0 ? "VERT" : "ROUGE";
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "N370-SERRURE-KONTROLLE.json"), JSON.stringify(rapport, null, 1));
console.log("\necrit : docs/AUTOPILOT/V10/N370-SERRURE-KONTROLLE.json");
console.log(rouges === 0
  ? `VERT · les deux etages de la paie (Q15) et les miroirs de Q13 tiennent`
    + (preconds ? ` (${preconds} compte(s) de role a creer)` : "") + "."
  : `ROUGE · ${rouges} role(s) en ecart avec ce que les migrations promettent.`);
process.exitCode = rouges === 0 ? 0 : 1;
