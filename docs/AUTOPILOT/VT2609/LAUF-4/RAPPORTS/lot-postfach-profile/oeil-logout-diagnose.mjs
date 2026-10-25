// ============================================================
//  LOGOUT — QUI APPELLE `POST /auth/v1/logout`, MESURÉ ET NON SUPPOSÉ.
//
//  LE FAIT À EXPLIQUER (mesuré le 25.10 depuis le cloud, deux comptes) : la
//  connexion de campagne réussit, l'app démarre et lit la base, puis elle
//  appelle ELLE-MÊME `/auth/v1/logout` et l'écran de connexion revient.
//
//  CE QUE CET INSTRUMENT MESURE, ET POURQUOI AINSI.
//   ① La CHRONOLOGIE réseau : méthode, chemin et STATUT de chaque requête.
//      Un 401 avant le logout dit une cause ; un logout sans 401 en dit une
//      autre, et les deux ne se réparent pas au même endroit.
//   ② Le SCOPE du logout, lu dans son URL (`?scope=local|global`) : les trois
//      appelants des sources ne portent pas le même. `local` désigne
//      `supabase.js` (session déclarée morte) ou le départ voulu d'AuthGate ;
//      `global` ne peut être que la fin d'un changement de mot de passe.
//      ⚠ `scope: "local"` PART QUAND MÊME sur le réseau : `_signOut` de
//      auth-js appelle `admin.signOut(accessToken, scope)` pour tout scope.
//      Voir `GoTrueClient.js:3373`. Le POST observé ne prouve donc PAS un
//      départ global, et c'est le piège de cette enquête.
//   ③ Les PHRASES DE JOURNAL de la maison, qui survivent à la minification et
//      nomment la branche prise ( « Sitzung erneuert — niemand wird
//      abgemeldet », « … nicht erneuert werden (vorübergehend) … », « …
//      Erneuern der Sitzung unmöglich … »), et l'événement `josan:sitzung-tot`
//      — qui n'est émis QUE par le chemin « session morte » de supabase.js.
//   ④ La PILE au moment du logout (minifiée : le paquet en ligne l'est), pour
//      confirmer le sens de la marche.
//
//  CE QU'IL NE FAIT JAMAIS :
//   · aucun corps de requête n'est lu ni rendu — le formulaire de connexion
//     en porte un secret ; seuls méthode, chemin et statut sortent d'ici, et
//     la requête de jeton sort SANS sa query ;
//   · aucune écriture ne part vers la base : la garde réseau de M3
//     (`netz.mjs`, `lesenOffen`) est posée sur le contexte, et elle abandonne
//     tout ce qui n'est pas une lecture ou la porte des sessions ;
//   · rien n'est joué sur le staging lui-même : la page servie est la COPIE
//     FIGÉE du paquet en ligne, sur cette machine.
//
//  Usage : node .../oeil-logout-diagnose.mjs --konto p-rolle-lohn
//          [--basis http://lauf4.staging.localhost:4609]
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const racine = join(ici, "..", "..", "..", "..", "..", "..");
const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const konto = arg("--konto", "p-rolle-lohn");
const basis = arg("--basis", "http://lauf4.staging.localhost:4609");
// 14.10.2026 · URGENCE (Wortlaut 550) — L'ONGLET N'EST PLUS COSMÉTIQUE : il LIE
// la session à son monde, et « Mitarbeiter » est allumé d'avance
// (AuthGate.jsx:337). `--welt disposition` le choisit AVANT de taper, comme un
// humain le ferait. C'est l'hypothèse que cette passe met à l'épreuve.
const welt = arg("--welt", null);
// L'étiquette nomme le relevé : une passe ne doit jamais écraser la preuve
// d'une autre — celle du défaut du 25.10 se relit encore dans LOGOUT-MESURE.json.
const etikett = arg("--etiquette", null);

const { gardeSetzen } = await import(join(racine, "scripts/v10/lauf4/ecran/netz.mjs"));
const { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } = await import(join(racine, "scripts/v10/oeil/vt2609-anmeldung.mjs"));
const { kontoMail } = await import(join(racine, "scripts/v10/lauf4/ecran/konten.mjs"));

const coffre = kampagneCoffreVorhanden();
if (!coffre.da) { console.error("LOGOUT : " + coffre.grund); process.exit(2); }

const { chromium } = await import("@playwright/test");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const abgewiesen = [];
const garde = await gardeSetzen(context, (n) => abgewiesen.push(n), { basis, lesenOffen: true });
if (!garde) { console.error("LOGOUT : garde réseau impossible — on ne joue pas sans elle"); process.exit(2); }

const t0 = Date.now();
const seit = () => Math.round((Date.now() - t0) / 100) / 10;
const chrono = [];
const journal = [];
const pilen = [];

const page = await context.newPage();

// La sonde, posée AVANT toute navigation. Elle ne lit aucun corps : elle note
// un chemin, et elle garde la pile du seul `logout`.
await page.addInitScript(() => {
  window.__josanSpur = { logout: [], tot: 0 };
  const f = window.fetch;
  window.fetch = function (...a) {
    try {
      const u = String((a[0] && a[0].url) || a[0] || "");
      if (u.indexOf("/auth/v1/logout") >= 0) {
        window.__josanSpur.logout.push({
          scope: (u.split("scope=")[1] || "").split("&")[0] || "(aucun)",
          pile: String(new Error("pile au logout").stack || "").split("\n").slice(1, 9).join(" | "),
        });
      }
    } catch { /* une sonde ne casse jamais la page */ }
    return f.apply(this, a);
  };
  window.addEventListener("josan:sitzung-tot", () => { window.__josanSpur.tot += 1; });
});

page.on("console", (m) => {
  const t = m.text();
  if (/\[auth\]|Sitzung|abgemeldet|erneuert/i.test(t)) journal.push({ s: seit(), typ: m.type(), text: t.slice(0, 220) });
});
page.on("response", (r) => {
  try {
    const u = new URL(r.url());
    if (u.hostname.endsWith(".supabase.co")) {
      // La requête de jeton sort SANS sa query : son corps porte un secret,
      // et on ne garde même pas l'occasion de le confondre avec autre chose.
      const chemin = u.pathname.indexOf("/auth/v1/token") === 0 ? u.pathname : u.pathname + (u.search || "");
      chrono.push({ s: seit(), methode: r.request().method(), chemin, statut: r.status() });
    }
  } catch { /* url illisible : rien à noter */ }
});

let verdict = { lebt: false, grund: "non joué" };
try {
  await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 90000 });
  if (welt) {
    await page.waitForSelector(`[data-welt="${welt}"]`, { timeout: 60000 });
    await page.click(`[data-welt="${welt}"]`);
  }
  verdict = await anmeldenVt2609ImFenster(page, { karte: { konto: kontoMail(konto), kurz: konto }, sekunden: 45 });
  await page.waitForTimeout(4000);   // laisser la suite arriver
  const spur = await page.evaluate(() => window.__josanSpur || { logout: [], tot: 0 });
  pilen.push(...spur.logout);
  var tot = spur.tot;
} catch (e) {
  console.error("LOGOUT : " + String((e && e.stack) || e).slice(0, 400));
} finally {
  await browser.close().catch(() => {});
}

// Les corps d'erreur de la base, pour dire POURQUOI un 401 est tombé, sont
// lus dans le statut seul : un corps peut porter un identifiant de session.
const echecs = chrono.filter((c) => c.statut >= 400);
const rapport = {
  konto, basis, welt_choisi: welt || "(aucun — l'onglet laissé par défaut)",
  joue_le: new Date().toISOString(),
  verdict_de_la_porte: { lebt: verdict.lebt, zustand: verdict.zustand || null, grund: (verdict.grund || "").slice(0, 300) },
  logout_observes: pilen,
  evenement_sitzung_tot: typeof tot === "number" ? tot : null,
  requetes_en_echec: echecs,
  chronologie: chrono,
  journal_de_la_page: journal,
  requetes_abandonnees_par_la_garde: abgewiesen.filter((a) => a.blockiert).map((a) => `${a.methode} ${a.pfad}`),
};
const datei = join(ici, `LOGOUT-MESURE${etikett ? "-" + etikett : ""}${welt ? "-" + welt : ""}.json`);
writeFileSync(datei, JSON.stringify(rapport, null, 2) + "\n");
console.log(JSON.stringify({
  porte: rapport.verdict_de_la_porte,
  logout: pilen.map((p) => ({ scope: p.scope })),
  sitzung_tot: rapport.evenement_sitzung_tot,
  echecs: echecs.map((e) => `${e.methode} ${e.chemin} → ${e.statut}`),
  journal: journal.map((j) => j.text),
  fichier: datei,
}, null, 2));
process.exit(0);
