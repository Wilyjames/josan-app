// ============================================================
//  V10 · R08 — TEST 15 : ADRESSES ET ENTFERNUNGS-MATRIX.
//
//  Joue les trois clauses de TEST 15 qui sont sûres, ISOLÉES, sans jamais
//  toucher au bouton « Matrix füllen » (RESERVE délibérée, K-0102/K-0116 :
//  ce bouton parcourt les 69 Mitarbeiter × 14 Baustellen réels — hors
//  portée d'un tick MESURE isolé) :
//
//   ① étalon n175 — « le nom du chantier n'est pas envoyé au géocodeur » :
//      le formulaire « Neue Unterkunft » avec un nom de Baustelle qui ne
//      correspond à AUCUNE adresse enregistrée doit REFUSER avec un motif
//      nommé ("Für diese Baustelle ist keine Adresse hinterlegt"), jamais
//      silencieusement géocoder ce nom.
//   ② étalon n174 — « une adresse introuvable est nommée, pas silencieuse » :
//      une adresse de logement absurde vers P-R08-BAUSTELLE (adresse réelle,
//      posée au tick K-0073) doit rendre "Adresse nicht gefunden — km bitte
//      von Hand eintragen", jamais un chiffre inventé.
//   ③ le cas positif — « le calcul de km d'une Unterkunft vers sa
//      Baustelle » fonctionne : adresse valide + P-R08-BAUSTELLE rend un
//      nombre de km au moment de la saisie.
//
//  ZÉRO ÉCRITURE : les trois sous-tests jouent sur le FORMULAIRE DE
//  CRÉATION (state local `form`/`setForm` de UnterkunftHaeuser.jsx), jamais
//  sur « Anlegen ». Aucune Unterkunft n'est créée, donc rien à nettoyer —
//  même doctrine que TEST 14 (K-0076) : l'assistant est ouvert, rien n'est
//  planifié.
//
//  ADAPTATION 03.09.2026 (tick oeil-57) — le témoin était aveugle :
//   ① LE TOAST DU SOUS-TEST PRÉCÉDENT VIVAIT ENCORE. Un toast tient 2600 ms
//     (App.jsx l.422) ; entre deux sous-tests la sonde n'attendait que
//     300 ms puis lisait « le premier toast non vide ». Elle pouvait donc
//     attribuer au sous-test ② le refus provoqué par le sous-test ① — et le
//     motif de ① (« keine Adresse hinterlegt ») ressemble assez au motif de
//     ② pour qu'aucun humain ne le voie au rapport. Chaque sous-test attend
//     désormais que la zone des toasts soit VIDE avant de cliquer.
//   ② LE CHAMP km NE SE VIDAIT PAS entre les sous-tests : `!km_field_apres`
//     ne disait donc pas « ce geste n'a écrit aucun km », mais « aucun geste
//     depuis le début n'en a écrit ». Il est remis à vide avant chaque clic.
//   ③ LE VERDICT ① ACCEPTAIT LE MOTIF DE ②. `/keine Adresse hinterlegt|nicht
//     gefunden/i` : la seconde branche rend l'étalon n175 vrai quand l'écran
//     répond le message de n174. Les deux motifs sont distincts dans la
//     source (UnterkunftHaeuser.jsx l.153 et l.155) — le verdict les
//     distingue maintenant, sinon les deux étalons n'en font qu'un.
//   ④ Écluse du navigateur (29.08), images en chemin ABSOLU (K-0997),
//     `menueBereit` (n°387) et les helpers de gemeinsam.mjs au lieu de leurs
//     copies locales.
//  LES TROIS MOTIFS, VÉRIFIÉS DANS LA SOURCE CE SOIR (lecture seule) :
//  « Für diese Baustelle ist keine Adresse hinterlegt » (l.153),
//  « Adresse nicht gefunden — km bitte von Hand eintragen » (l.155),
//  « Entfernung berechnet: » (l.106). Le premier passe par tt(), les deux
//  autres non — la sonde ne les cherche donc qu'en allemand, la langue du
//  profil V10.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, menueBereit } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit a la fois.
const MOI_CHROME = `r08-t15-adressen-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// K-0997 : un chemin d'ecriture se donne TOUJOURS en ABSOLU.
const BILDER = join(homedir(), "JosanV10", "bilder", "r08-t15-adressen");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const BAUSTELLE_VALIDE = "P-R08-BAUSTELLE";
const BAUSTELLE_INEXISTANTE = "P-R08-BAUSTELLE-SANS-ADRESSE-CONNUE";
const ADRESSE_VALIDE = "Marktplatz 1, 68159 Mannheim, Deutschland";
const ADRESSE_ABSURDE = "zzqxv-lieu-qui-nexiste-pas-93820, Nulle Part";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });

const toastsLesen = (p) => p.evaluate(() =>
  [...document.querySelectorAll(".toasts .toast")].map((t) => t.textContent).join(" | "));

// Lit les toasts PENDANT qu'ils vivent (2600ms, App.jsx l.422) — jamais après.
async function guetterToast(p, { maxMs = 3200, pasMs = 150 } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const txt = await toastsLesen(p);
    if (txt) return txt;
    await warten(pasMs);
  }
  return "";
}

// ① 03.09.2026 — LE TÉMOIN SE VIDE AVANT LE GESTE. Sans cette attente, le
// toast du sous-test précédent (2600 ms de vie) était lu comme la réponse du
// sous-test courant : deux étalons, un seul fait, et personne pour le voir au
// rapport. On attend qu'il n'y ait PLUS de toast, et on dit ce qui restait
// s'il en reste — une attente qui expire ne se confond pas avec une attente
// satisfaite.
async function toastZoneLeer(p, { maxMs = 3500, pasMs = 150 } = {}) {
  const t0 = Date.now();
  for (;;) {
    const txt = await toastsLesen(p);
    if (!txt) return { leer: true, reste: "" };
    if (Date.now() - t0 > maxMs) return { leer: false, reste: txt };
    await warten(pasMs);
  }
}

// Les deux champs du formulaire « + Neue Unterkunft », scopés à SA carte
// (jamais une carte de logement existant en édition, si un autre worker en
// a une ouverte au même instant — lecon « arbre partagé »).
async function champNeueUnterkunft(p, labelTxt, val) {
  return p.evaluate((labelTxt, val) => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    if (!carte) return false;
    const label = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith(labelTxt));
    const inp = label?.querySelector("input");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return inp.value === val;
  }, labelTxt, val);
}

async function champNeueUnterkunftLire(p, labelTxt) {
  return p.evaluate((labelTxt) => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    const label = [...(carte?.querySelectorAll("label") || [])].find((l) => (l.textContent || "").trim().startsWith(labelTxt));
    return label?.querySelector("input")?.value ?? null;
  }, labelTxt);
}

async function klickKmBerechnen(p) {
  return p.evaluate(() => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    const btn = [...(carte?.querySelectorAll("button") || [])].find((b) => (b.textContent || "").includes("km berechnen"));
    if (!btn) return false;
    btn.click(); return true;
  });
}

const pw = geheimnis();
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
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // n°387 — `menueBereit` attend un FAIT et traverse « Profil wählen ».
  if (!(await menueBereit(page, 45))) throw new Error("connexion master : le menu ne s'est jamais rendu");

  await klickText(page, "Unterkunft", { genau: false });
  await warten(600);
  await klickText(page, "Unterkünfte", { genau: false });
  await warten(1000);
  await bild(page, "r08-t15-a-unterkuenfte-ouvert.jpeg");

  const carteExiste = await page.evaluate(() =>
    [...document.querySelectorAll(".uk-karte")].some((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft")));
  if (!carteExiste) throw new Error("carte « Neue Unterkunft » introuvable");

  // ② Le champ km est remis a vide AVANT chaque geste : sans cela,
  // `!km_field_apres` ne dit pas « CE geste n'a ecrit aucun km », il dit
  // « aucun geste depuis l'ouverture de l'ecran n'en a ecrit ». Trois
  // sous-tests, trois temoins propres.
  const kmLeeren = () => champNeueUnterkunft(page, "km", "");

  // ---- ① ÉTALON n175 : Baustelle sans adresse enregistrée → refus nommé ----
  await kmLeeren();
  await champNeueUnterkunft(page, "Adresse", ADRESSE_VALIDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_INEXISTANTE);
  const zone1 = await toastZoneLeer(page);
  await bild(page, "r08-t15-b-avant-clic-baustelle-inconnue.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 1)");
  const toast1 = await guetterToast(page);
  constats.toastzone_vor_1 = zone1;
  constats.soustest1_baustelle_inexistante = {
    toast: toast1,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-c-apres-clic-baustelle-inconnue.jpeg");

  // ---- ② ÉTALON n174 : adresse de logement introuvable → refus nommé ----
  await kmLeeren();
  await champNeueUnterkunft(page, "Adresse", ADRESSE_ABSURDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_VALIDE);
  const zone2 = await toastZoneLeer(page);
  await bild(page, "r08-t15-d-avant-clic-adresse-absurde.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 2)");
  // Ce refus-la passe par le geocodeur (l.155 : `km == null` APRES l'appel) :
  // il n'est pas local comme celui du sous-test ①, et 3,2 s de guet
  // rendaient « pas de toast » — un ecran muet — la ou l'ecran allait parler.
  const toast2 = await guetterToast(page, { maxMs: 20000 });
  constats.toastzone_vor_2 = zone2;
  constats.soustest2_adresse_absurde = {
    toast: toast2,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-e-apres-clic-adresse-absurde.jpeg");

  // ---- ③ LE CAS POSITIF : adresse valide + Baustelle valide → un km ----
  await kmLeeren();
  await champNeueUnterkunft(page, "Adresse", ADRESSE_VALIDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_VALIDE);
  const zone3 = await toastZoneLeer(page);
  await bild(page, "r08-t15-f-avant-clic-cas-positif.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 3)");
  // Le geocodeur + le routeur passent par le reseau : 3,2 s suffisaient a un
  // refus local (les deux premiers sous-tests), pas forcement a une reponse
  // OSM. Le seul cas qui attend le reseau attend plus longtemps.
  const toast3 = await guetterToast(page, { maxMs: 20000 });
  constats.toastzone_vor_3 = zone3;
  constats.soustest3_cas_positif = {
    toast: toast3,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-g-apres-clic-cas-positif.jpeg");

  // ---- VÉRIFICATIONS ----
  // ③ 03.09.2026 — CHAQUE ÉTALON SON MOTIF. La branche « |nicht gefunden »
  // rendait n175 vrai quand l'écran répondait le motif de n174 : les deux
  // étalons ne pouvaient plus se contredire, donc ni l'un ni l'autre ne
  // prouvait quoi que ce soit. Les deux textes sont distincts dans la source
  // (UnterkunftHaeuser.jsx l.153 vs l.155) — le verdict les sépare, et exige
  // en plus que le motif de l'AUTRE étalon soit absent.
  constats.n175_confirme = /keine Adresse hinterlegt/i.test(toast1)
    && !/Adresse nicht gefunden/i.test(toast1)
    && !constats.soustest1_baustelle_inexistante.km_field_apres;
  constats.n174_confirme = /Adresse nicht gefunden/i.test(toast2)
    && !constats.soustest2_adresse_absurde.km_field_apres;
  constats.cas_positif_confirme = /Entfernung berechnet/i.test(toast3)
    && !!constats.soustest3_cas_positif.km_field_apres
    && Number(constats.soustest3_cas_positif.km_field_apres) > 0;

  // ---- ZÉRO ÉCRITURE : jamais « Anlegen » cliqué, le formulaire local
  // suffit — un rechargement de la page suffit à tout remettre à vide.
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  // Rien à restaurer dans l'app (zéro écriture) ; ce qui doit TOUJOURS
  // partir, c'est le navigateur et le jeton de l'écluse.
  await nav.close();
  try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ }
}
