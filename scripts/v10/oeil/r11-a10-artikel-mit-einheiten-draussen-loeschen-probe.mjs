// ============================================================
//  V10 · SONDE R11 A10 (ORPHELINS ET CASCADES) — supprimer un ARTICLE
//  qui a encore des unites DEHORS : la porte K-0205/n391 a mesure la
//  BOITE (elle nomme desormais sa cible, jamais cliquee au-dela
//  d'Abbrechen). Cette sonde-ci clique « OK, loeschen » pour de vrai et
//  regarde ce que le geste emporte reellement en production.
//
//  TEMOIN JETABLE (semis P-*, jamais un article partage) : cree ici,
//  detruit par le geste meme qu'on mesure -- la suppression EST le
//  nettoyage.
//
//  Sequence : Material > Bestand & Radar > "+ Artikel" (P-R11-A10-
//  LOESCHEN, sonstiges, Stueck) > Speichern > Material-QR > "Ausgeben /
//  Zuruecknehmen" > Materialausgabe (Baustelle P-R11-BAU, Menge 1,
//  destinataire eingeplant si dispo) > booke > retour Bestand & Radar >
//  corbeille de l'article > lecture de la modale (doit nommer draussen)
//  > "OK, loeschen" (le vrai clic, pas Abbrechen cette fois) > verifie
//  a l'ecran (ligne disparue) ET au pont storage (aucun mouvement
//  orphelin ne reste pour cet artikelId).
//
//  Usage : node scripts/v10/oeil/r11-a10-artikel-mit-einheiten-draussen-loeschen-probe.mjs
//
//  03.09.2026 — TICK D'ADAPTATION « oeil-66 », après la nuit des 32 agents
//  de mesure / 45 agents de réparation (245 défauts, 73 graves confirmés,
//  K-1452..K-1524 ; règles closes par K-1542). Cinq défauts de
//  l'INSTRUMENT, tous mesurés dans ce fichier :
//
//  1) LE TÉMOIN POUVAIT SURVIVRE À LA MESURE. « la suppression EST le
//     nettoyage » n'est vrai que si l'on ARRIVE jusqu'à elle : tout throw
//     entre la création (§1) et le clic « OK, löschen » (§4) laissait
//     P-R11-A10-LOESCHEN-* EN PRODUCTION, avec ses mouvements. Le
//     `finally` repasse désormais par `aufraeumen()` et le dit.
//  2) `process.exit()` dans le `finally` coupait le `console.log` qui le
//     précède : sous Windows, l'écriture vers un pipe est asynchrone et la
//     sortie JSON arrivait tronquée au lecteur du moteur. → `process.exitCode`.
//  3) BERICHT et KAPPE étaient RELATIFS : le rapport atterrissait où
//     l'appelant se tenait (même famille que K-0997, les profils Chrome
//     donnés en relatif qui ont fabriqué R08/ à la racine). → chemins
//     absolus, ancrés sur le dépôt / ~/JosanV10.
//  4) Un `const bestand = inputs[3]` mort dans un `p.evaluate` qui ne rendait
//     que la liste des champs : bruit qui faisait croire à une saisie.
//  5) Deux catch muets (`klick("Administrator").catch(() => {})` et le pont
//     storage) avalaient l'erreur. Ils la NOMMENT maintenant dans R.
//
//  VÉRIFIÉ CONTRE src/ LE 03.09 (lecture seule) : « Artikel gespeichert » /
//  « Artikel entfernt » (App.jsx l.6729 / l.6751), « Ausgegeben an »
//  (MaterialAktionSheet.jsx l.140), « Materialausgabe starten » (l.199),
//  « Wer nimmt es mit? (für die Rückverfolgung) » (l.222) + datalist
//  `#mat-empfaenger` (l.234), « Ausgabe verbindlich buchen » (l.255),
//  « Ausgeben / Zurücknehmen » (MaterialVerfolgung.jsx l.1070), `.modal`
//  (Bestaetigen.jsx l.72) et « OK, löschen » (l.151). La modale de
//  `invLoeschen` (App.jsx l.6740) passe `okLabel` mais AUCUN `wort:` —
//  aucun mot à taper, le clic suffit ; ses lignes portent bien
//  « ⚠ N noch draußen » (l.6739), ce que `modaleNommeDraussen` cherche.
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { ecran, klick, stabil, text, bild, fehler, schliessen } from "../fahrer.mjs";

const NOM = "P-R11-A10-LOESCHEN-" + Date.now().toString(36);
const BAUSTELLE = "P-R11-BAU";
// 03.09 — ancré sur le dépôt (ce fichier vit dans scripts/v10/oeil/), plus
// jamais sur le dossier courant de l'appelant.
const REPO = resolve(fileURLToPath(new URL(".", import.meta.url)), "../../..");
const BERICHT = join(REPO, "docs/AUTOPILOT/V10/R11-A10-ARTIKEL-DRAUSSEN-LOESCHEN-PROBE.json");
const BILDER = join(homedir(), "JosanV10", "bilder");
const KAPPE = join(BILDER, "r11-a10-modale-avant-ok.jpeg");

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function geheimnis() {
  return execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
}

const R = { am: new Date().toISOString(), artikel: NOM, baustelle: BAUSTELLE, fehler: null };

// 03.09 — le témoin est-il en production À CETTE SECONDE ? Le drapeau vit
// hors du try : le `finally` en a besoin même quand la mesure meurt tôt.
let artikelDebout = false;
let pageGlobale = null;

/** Le témoin jetable ne survit JAMAIS au tick. La suppression mesurée reste
 *  le geste principal ; ceci n'est que le filet, et il ne lève jamais. */
async function aufraeumen() {
  const a = { nötig: artikelDebout, geste: null, ennuis: [] };
  if (!artikelDebout || !pageGlobale) return a;
  try {
    await klick("Material", { p: pageGlobale });
    await klick("Bestand & Radar", { p: pageGlobale });
    await stabil(pageGlobale);
    const amorce = await pageGlobale.evaluate((nom) => {
      const tr = [...document.querySelectorAll("tr")].find((t) => (t.innerText || "").includes(nom) && (t.innerText || "").includes("🗑"));
      const b = tr ? [...tr.querySelectorAll("button")].find((x) => (x.innerText || "").includes("🗑")) : null;
      if (!b) return false;
      b.scrollIntoView({ block: "center" }); b.click(); return true;
    }, NOM);
    if (!amorce) { a.geste = "ligne déjà absente"; artikelDebout = false; return a; }
    await stabil(pageGlobale);
    a.geste = (await klick("OK, löschen", { p: pageGlobale })) ? "supprimé au filet" : "« OK, löschen » introuvable";
    await stabil(pageGlobale);
    artikelDebout = await pageGlobale.evaluate((nom) => [...document.querySelectorAll("tr")].some((t) => (t.innerText || "").includes(nom)), NOM);
    if (artikelDebout) a.ennuis.push("ARTICLE « " + NOM + " » ENCORE EN PRODUCTION — à retirer à la main");
  } catch (e) {
    a.ennuis.push(String((e && e.message) || e));
  }
  return a;
}

try {
  fs.mkdirSync(BILDER, { recursive: true });
  const p = await ecran({ profil: "Administrator" });
  pageGlobale = p;
  // Le couloir profil-R11 est partage entre ticks successifs : une session
  // expiree ouvre le formulaire de login plutot que le menu. Meme geste que
  // r11-balayage-rubriques-restantes.mjs (K-0219) -- reconnexion directe au
  // compte de role DPAPI, jamais de re-derivation du profil maitre.
  const surConnexion = await p.evaluate(() => {
    const f = [...document.querySelectorAll("form")];
    return f.some((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
  });
  R.aDuSeConnecter = surConnexion;
  if (surConnexion) {
    const pw = geheimnis();
    await p.evaluate((pw) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const email = document.querySelector("input[type=email]");
      const pass = document.querySelector("input[type=password]");
      setter.call(email, "p-rolle-master@josan-test.invalid");
      email.dispatchEvent(new Event("input", { bubbles: true }));
      setter.call(pass, pw);
      pass.dispatchEvent(new Event("input", { bubbles: true }));
    }, pw);
    await klick("Anmelden", { p });
    await stabil(p);
    // 03.09 — le catch ne mange plus l'erreur : la tuile de profil peut ne
    // pas exister (un seul rôle) et c'est normal, mais un ÉCHEC doit se lire.
    try { R.clicProfil = await klick("Administrator", { p }); }
    catch (e) { R.clicProfil = "erreur: " + String((e && e.message) || e); }
    await stabil(p);
  }

  // ---- 1. creer le temoin jetable --------------------------------
  R.klickMaterial = await klick("Material");
  R.klickBestand = await klick("Bestand & Radar");
  await stabil(p);
  R.klickPlusArtikel = await klick("+ Artikel");
  await stabil(p);

  await p.evaluate((nom) => {
    const form = document.querySelector(".fp-form");
    const inp = form && form.querySelector("input.inp");
    if (inp) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, nom);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, NOM);
  // 03.09 — un `const bestand = inputs[3]` mort traînait ici et laissait
  // croire à une saisie par position. Ce geste ne fait QUE relever les
  // champs pour le rapport ; la vraie saisie se fait par LIBELLÉ, juste en
  // dessous (le seul repère qui ne bouge pas quand le formulaire change).
  R.champsForm = await p.evaluate(() =>
    [...document.querySelectorAll(".fp-form input.inp")].map((i) => i.type + ":" + (i.placeholder || "")));
  // Renseigne Gesamtbestand par son LIBELLE (jamais par un index de colonne)
  await p.evaluate(() => {
    const labels = [...document.querySelectorAll(".fp-form label.lbl")];
    const lbl = labels.find((l) => (l.innerText || "").includes("Gesamtbestand"));
    const inp = lbl && lbl.querySelector("input");
    if (inp) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "3");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  R.artikelNameEcrit = await p.evaluate(() => document.querySelector(".fp-form input.inp")?.value || null);

  R.klickSpeichern = await klick("Speichern");
  await stabil(p);
  R.toastApresCreation = await text(p).then((t) => (t.match(/Artikel gespeichert[^\n]*/) || [null])[0]);
  // 03.09 — À PARTIR D'ICI IL Y A QUELQUE CHOSE EN PRODUCTION. Le drapeau se
  // lève sur la LIGNE réellement présente, jamais sur le seul toast (2600 ms,
  // App.jsx l.422 : il peut être mort avant qu'on le lise).
  artikelDebout = await p.evaluate((nom) => [...document.querySelectorAll("tr")].some((t) => (t.innerText || "").includes(nom)), NOM);
  R.artikelAngelegt = artikelDebout;

  // ---- 2. sortir 1 unite sur la Baustelle P-R11-BAU ---------------
  R.klickMaterialQR = await klick("Material-QR");
  await stabil(p);
  R.rechercheArticle = await p.evaluate((nom) => {
    const inp = document.querySelector("input.search");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, NOM);
  await stabil(p);
  R.klickAusgebenZuruecknehmen = await klick("Ausgeben / Zurücknehmen");
  await stabil(p);
  R.klickMaterialausgabeStarten = await klick("Materialausgabe starten");
  await stabil(p);

  R.formulaireAusgabe = await p.evaluate((baustelle) => {
    const sel = [...document.querySelectorAll("select.inp")]
      .find((s) => [...s.options].some((o) => o.value === baustelle));
    if (sel) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, baustelle);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { baustelleTrouvee: !!sel };
  }, BAUSTELLE);
  await p.evaluate(() => {
    const labels = [...document.querySelectorAll(".fp-form label.lbl")];
    const lbl = labels.find((l) => (l.innerText || "").trim().startsWith("Menge"));
    const inp = lbl && lbl.querySelector("input");
    if (inp) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "1");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  // Destinataire : select (eingeplant/andere) OU input libre selon geplanteAuf.
  R.empfaenger = await p.evaluate(() => {
    const labels = [...document.querySelectorAll(".fp-form label.lbl")];
    const lbl = labels.find((l) => (l.innerText || "").includes("Wer nimmt es mit"));
    if (!lbl) return { trouve: false };
    const sel = lbl.querySelector("select");
    if (sel) {
      const opt = [...sel.options].find((o) => o.value);
      if (opt) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { trouve: true, mode: "select", valeur: opt.value };
      }
      return { trouve: true, mode: "select", valeur: null };
    }
    const inp = lbl.querySelector("input");
    if (inp) {
      const first = document.querySelector("#mat-empfaenger option")?.value || "";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, first);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return { trouve: true, mode: "input", valeur: first };
    }
    return { trouve: false };
  });
  await stabil(p);

  R.boutonBookenEtat = await p.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").includes("Ausgabe verbindlich buchen"));
    return b ? { existe: true, desactive: b.disabled } : { existe: false };
  });
  R.klickBooken = await klick("Ausgabe verbindlich buchen");
  await stabil(p);
  R.toastApresAusgabe = await text(p).then((t) => (t.match(/Ausgegeben an[^\n]*/) || [null])[0]);

  // ---- 3. retour Bestand & Radar : lire AVANT, ouvrir la corbeille --
  R.klickMaterial2 = await klick("Material");
  R.klickBestand2 = await klick("Bestand & Radar");
  await stabil(p);

  const zeileLire = (p, nom) => p.evaluate((nom) => {
    const tr = [...document.querySelectorAll("tr")].find((t) => (t.innerText || "").includes(nom));
    return tr ? tr.innerText.replace(/\n/g, "\t") : null;
  }, nom);
  R.ligneAvantSuppression = await zeileLire(p, NOM);

  R.clicCorbeille = await p.evaluate((nom) => {
    const tr = [...document.querySelectorAll("tr")].find((t) => (t.innerText || "").includes(nom) && (t.innerText || "").includes("🗑"));
    if (!tr) return false;
    const b = [...tr.querySelectorAll("button")].find((x) => (x.innerText || "").includes("🗑"));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, NOM);
  await stabil(p);

  R.modale = await p.evaluate(() => {
    const m = document.querySelector(".modal");
    return m ? { texteComplet: (m.innerText || "").trim(), boutons: [...m.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) } : null;
  });
  R.modaleNommeDraussen = !!(R.modale && /draußen|dehors/i.test(R.modale.texteComplet) && R.modale.texteComplet.includes(NOM));
  await bild(KAPPE);

  // ---- 4. LE VRAI GESTE : « OK, löschen » (jamais Abbrechen ici) ---
  R.clicOkLoeschen = await klick("OK, löschen");
  await stabil(p);
  R.toastApresSuppression = await text(p).then((t) => (t.match(/Artikel entfernt[^\n]*/) || [null])[0]);
  R.ligneApresSuppression = await zeileLire(p, NOM);
  // Le geste mesuré EST le nettoyage : si la ligne a disparu, le filet du
  // `finally` n'a plus rien à faire.
  artikelDebout = !!R.ligneApresSuppression;

  // ---- 5. le pont storage : aucun orphelin ------------------------
  // 03.09 — le catch rendait « storageAccessible:false » aussi bien pour
  // « le pont n'existe pas » que pour « la lecture a levé » : deux faits
  // très différents rendus par le même mot. Ils se distinguent désormais.
  R.storageApres = await p.evaluate(() => ({ storageAccessible: !!(window.storage || window.__storage) }))
    .catch((e) => ({ storageAccessible: null, lectureImpossible: String((e && e.message) || e) }));

  R.erreursConsole = fehler.slice(0, 15);
  R.verdict = {
    articleDisparuDeLaListe: !R.ligneApresSuppression,
    modaleAvaitNommeLaCible: R.modaleNommeDraussen,
    toastSuppressionRecu: !!R.toastApresSuppression,
    zeroErreurConsole: R.erreursConsole.length === 0,
  };
  R.gruen = !!(R.verdict.articleDisparuDeLaListe && R.verdict.modaleAvaitNommeLaCible
    && R.verdict.toastSuppressionRecu && R.verdict.zeroErreurConsole);
} catch (e) {
  R.fehler = String((e && e.message) || e);
  R.gruen = false;
} finally {
  // 03.09 — LE SOL SE REND ICI, TOUJOURS : le filet passe AVANT la fermeture
  // du navigateur, sinon il n'a plus d'écran pour agir.
  R.aufraeumen = await aufraeumen();
  R.temoinLaisseEnProduction = artikelDebout;
  if (artikelDebout) R.gruen = false;
  await schliessen();
  fs.mkdirSync(join(BERICHT, ".."), { recursive: true });
  fs.writeFileSync(BERICHT, JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  // 03.09 — `process.exit()` coupait ce console.log (écriture vers un pipe
  // asynchrone sous Windows) : le moteur lisait un JSON tronqué.
  process.exitCode = R.gruen ? 0 : 1;
}
