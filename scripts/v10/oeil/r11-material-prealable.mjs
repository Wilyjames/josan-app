// ============================================================
//  V10 · R11 — L'ÉTAT DU PRÉALABLE MATÉRIEL (Wortlaut 174/175).
//
//  Avant de jouer la batterie R11 (TEST 60-66), le préalable exige des
//  articles P-* à l'inventaire, des unités P-* étiquetées, une
//  Baustelle P-*. Cette sonde NE FAIT QUE LIRE (la porte de l'app,
//  `window.storage.get`, en tant que `master`) et dit CE QUI EXISTE
//  DÉJÀ, pour que le tick ne recrée jamais ce qui tient déjà.
//
//  02-03.09 (nuit) — TROIS FAITS NOUVEAUX que cette sonde a intégrés :
//   · l'ÉCLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit à la fois.
//     Cette sonde figurait dans la liste gelée LANCEURS-SANS-ECLUSE.json
//     — elle en sort par le haut : elle prend `nimmWennFrei("CHROME")` et
//     le rend. La liste ne rétrécit que quand quelqu'un la lit ; ce
//     fichier n'a plus besoin d'y être.
//   · le PROFIL CHROME est ABSOLU (K-0997) : il vient de `profilPfad()`
//     (gemeinsam.mjs), jamais d'un chemin relatif ni d'un profil jetable
//     anonyme. Sans `userDataDir`, Chrome s'ouvrait un profil temporaire
//     et la session du couloir ne servait à rien.
//   · un défaut ne se prouve plus ici : il se prouve par un
//     src/**/__tests__/agenten-<territoire>-*.test.js en `it.fails(...)`
//     (245 défauts relevés, 73 graves, K-1452..K-1524 ; règles closes par
//     K-1542). Cette sonde reste un CONSTAT d'état, pas un verdict.
//
//  Usage : node scripts/v10/oeil/r11-material-prealable.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, profilPfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// Le porteur du verrou se nomme par son PID : deux porteurs du même nom
// se rendraient le verrou l'un de l'autre (le vol déjà payé par la Porte).
const MOI = `r11-material-prealable-${process.pid}`;

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const rapport = { am: new Date().toISOString(), fehler: null };
let nav = null, jeton = false;

// Le jeton rendu meme quand le tick meurt mal (taskkill du superviseur).
// POSE AVANT LA PRISE, jamais apres : enregistre en fin de fichier, ce
// filet ne couvrait rien — le `finally` avait deja rendu le jeton et
// remis `jeton` a false quand la ligne s'executait enfin.
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { if (jeton) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jeton = false; } });
}

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("compte de role 'master' introuvable");

  // 03.09 — L'ÉCLUSE. Six mesureurs tournent, la machine a 7,2 Go, et le
  // worker qui manque de mémoire renonce à l'écran pour lire du code :
  // neuf rubriques ont été rendues « vertes » ainsi. Si l'attente ne
  // suffit pas, on NE BLOQUE PAS et on ne mesure pas non plus : on lève,
  // et la rubrique repart en konstat.
  const j = await nimmWennFrei("CHROME", MOI, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}, et 20 min n'ont pas suffi. `
      + "A deposer en art:'konstat' (la rubrique revient dans la file), jamais en art:'bericht'.");
  }
  jeton = true;

  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    // K-0997 : le profil est ABSOLU, et c'est `profilPfad()` qui le donne
    // (JOSAN_V10_PROFIL quand le superviseur assigne un couloir). Un chemin
    // relatif a déjà fabriqué R08/ et UserswilfrJosanV10profil/ à la racine.
    userDataDir: profilPfad(),
    args: ["--no-first-run", "--no-sandbox", "--disable-gpu", "--disable-component-update",
      "--disk-cache-size=1", "--media-cache-size=1"],
    defaultViewport: { width: 1440, height: 1000 },
  });

  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09 — LE BOUTON QUI N'EST PAS LA. `querySelector(...).click()` sur
  // un écran qui n'a pas fini de se rendre levait un « Cannot read
  // properties of null » nu, sans dire de quel écran il parlait. La cause
  // se nomme, et le rapport la porte.
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!soumis) throw new Error("aucun bouton de soumission sur l'ecran de connexion "
    + "(l'ecran passe ses chaines par tt, six langues : le libelle ne sert donc pas de reperage)");

  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");

  // 03.09 — L'ATTENTE QUI SE TAISAIT. Cette boucle guettait « Mein Konto »
  // + « Showroom » (App.jsx l.1306, l'entrée TEAM du menu) et, si le menu
  // ne venait jamais, continuait SANS RIEN DIRE : la lecture du stockage
  // se faisait quand même et le rapport ne portait aucune trace du fait
  // que l'app n'avait pas fini d'ouvrir. Elle rend désormais son résultat.
  // Et elle sait reconnaître Q06/Q41 : un profil inconnu n'ouvre pas le
  // menu master, il ouvre « konto » et y dit KEIN_PROFIL_TEXT
  // (src/lib/roles.js l.501) — un état à nommer, pas une lenteur.
  rapport.menueGesehen = false;
  for (let i = 0; i < 60 && !rapport.menueGesehen; i++) {
    const vu = await page.evaluate(() => {
      const t = document.body.innerText || "";
      return {
        menu: t.includes("Mein Konto") && t.includes("Showroom"),
        keinProfil: t.includes("Kein Profil hinterlegt"),
      };
    });
    rapport.keinProfil = vu.keinProfil;
    if (vu.menu || vu.keinProfil) { rapport.menueGesehen = vu.menu; break; }
    await new Promise((s) => setTimeout(s, 1000));
  }

  const lecture = await page.evaluate(async () => {
    const out = {};
    try {
      const rep = await window.storage.get("state:material", true);
      if (!rep || rep.value == null) { out.material = { da: false }; }
      else {
        const o = JSON.parse(rep.value);
        const inventar = Array.isArray(o.inventar) ? o.inventar : [];
        const bewegungen = Array.isArray(o.bewegungen) ? o.bewegungen : [];
        const rueckgaben = Array.isArray(o.rueckgaben) ? o.rueckgaben : [];
        const pArtikel = inventar.filter((a) => /^P-/i.test(a.name || a.id || ""));
        const pBewegungen = bewegungen.filter((b) => /^P-/i.test(b.artikelId || "") || /^P-/i.test(b.baustelle || ""));
        out.material = {
          da: true,
          zeichen: rep.value.length,
          allekeys: Object.keys(o),
          inventarGesamt: inventar.length,
          inventarP: pArtikel.map((a) => ({ id: a.id, name: a.name, bestand: a.bestand })),
          bewegungenGesamt: bewegungen.length,
          bewegungenP: pBewegungen.length,
          rueckgabenGesamt: rueckgaben.length,
        };
      }
    } catch (e) { out.material = { fehler: String(e).slice(0, 200) }; }
    try {
      const rep = await window.storage.get("app:stammdaten", true);
      const o = rep && rep.value ? JSON.parse(rep.value) : {};
      const adr = o.baustellenAdr ? Object.keys(o.baustellenAdr) : [];
      out.baustellenP = adr.filter((n) => /^P-/i.test(n));
      out.baustellenGesamt = adr.length;
    } catch (e) { out.baustellenP = []; out.fehlerBaustellen = String(e).slice(0, 200); }
    // 28.08 — CE QUE `baustellenAdr` MESURE N'EST PAS LE PREALABLE.
    // `baustellenAdr` ne porte qu'une ADRESSE optionnelle, tapee a la main
    // dans Stammdaten pour une Baustelle deja active — vide, elle dit
    // « personne n'a rempli l'adresse », pas « aucune Baustelle P-*
    // n'existe ». Le vrai signal qu'utilise l'ecran (`aktiveBaustellenNamen`,
    // src/lib/woche.js, lu par MaterialAktionSheet pour peupler son menu
    // deroulant) vient de `plan:index` + `plan:week:<tag>` : un titre de
    // Kasten dont AU MOINS un jour porte un horaire, un client ou un A-Nr.
    // Reimplemente ici (format PACKE : d[i] = [uhrzeit,kunde,anr,...]),
    // faute d'un pont expose vers le module reel.
    // (planung.js l.99 : `listWeeks()` lit toujours `plan:index` — la clef
    //  tient encore le 03.09, verifiee dans src ce tick.)
    try {
      const tags = await window.storage.get("plan:index", true).then((r) => (r && r.value ? JSON.parse(r.value) : []));
      const noms = new Set();
      for (const tag of Array.isArray(tags) ? tags : []) {
        const rep = await window.storage.get("plan:week:" + tag, true);
        const w = rep && rep.value ? JSON.parse(rep.value) : null;
        for (const b of (w && w.blocks) || []) {
          const actif = (b.d || []).some((d) => (d[0] || d[1] || d[2]));
          if (!actif) continue;
          const titre = (b.t || []).find(Boolean);
          if (titre) noms.add(titre);
        }
      }
      out.baustellenAktifs = [...noms].sort();
      out.baustellenAktifsP = [...noms].filter((n) => /^P-/i.test(n)).sort();
    } catch (e) { out.baustellenAktifsP = []; out.fehlerBaustellenAktifs = String(e).slice(0, 200); }
    return out;
  });
  rapport.lecture = lecture;
} catch (e) {
  // 03.09 — la pile, pas seulement le message : `e.message` seul rendait
  // « Cannot read properties of null » sans jamais dire ou.
  rapport.fehler = String((e && e.stack) || e);
} finally {
  // 03.09 — LE SOL SE REND TOUJOURS, ET LE VERROU AVEC LUI. `nav` etait
  // ouvert HORS du try : une erreur de coffre ou de compte partait sans
  // jamais passer par cette fermeture. Un jeton garde apres la sortie
  // affame les cinq autres mesureurs pendant tout le plafond.
  if (nav) { try { await nav.close(); } catch { /* deja fermee */ } }
  if (jeton) { try { gib("CHROME", MOI); } catch { /* la maison a disparu */ } jeton = false; }
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R11-PREALABLE.json");
mkdirSync(dirname(cible), { recursive: true });
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
// 03.09 — le code de sortie disait 0 meme apres l'echec de la connexion :
// le superviseur classait le prealable « lu ». Il tranche desormais.
//
// 03.09 (matin, tick oeil-daten-diagnose) — MAIS SANS COUPER LE JSON.
// `process.exit()` juste apres un `console.log` tronque la sortie sous
// Windows (ecriture vers un pipe asynchrone) : le prealable arrivait
// coupe au superviseur, qui le lisait comme « rapport illisible » et non
// comme « prealable en echec ». Meme correction que r11-a10 (defaut 2) et
// r11-n391, faite ce matin sur les trois derniers fichiers du dossier.
process.exitCode = rapport.fehler ? 1 : 0;
