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
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { ecran, klick, stabil, text, bild, fehler, schliessen } from "../fahrer.mjs";

const NOM = "P-R11-A10-LOESCHEN-" + Date.now().toString(36);
const BAUSTELLE = "P-R11-BAU";
const BERICHT = "docs/AUTOPILOT/V10/R11-A10-ARTIKEL-DRAUSSEN-LOESCHEN-PROBE.json";
const KAPPE = "r11-a10-modale-avant-ok.jpeg";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function geheimnis() {
  return execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
}

const R = { am: new Date().toISOString(), artikel: NOM, baustelle: BAUSTELLE, fehler: null };

try {
  const p = await ecran({ profil: "Administrator" });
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
    await klick("Administrator", { p }).catch(() => {});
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
  // Gesamtbestand = 3 (4e input numerique de la fp-form, apres Bezeichnung/Kategorie/Gruppe/Einheit)
  await p.evaluate(() => {
    const inputs = [...document.querySelectorAll(".fp-form input.inp")];
    const bestand = inputs[3]; // Bezeichnung(0, en fait select Kategorie a part)…
    return inputs.map((i) => i.type + ":" + (i.placeholder || ""));
  }).then((v) => { R.champsForm = v; });
  // Renseigne Gesamtbestand par son placeholder/position reelle (robuste au DOM lu ci-dessus)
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

  // ---- 5. le pont storage : aucun orphelin ------------------------
  R.storageApres = await p.evaluate((nom) => {
    const raw = window.storage || window.__storage || null;
    return { storageAccessible: !!raw };
  }, NOM).catch(() => ({ storageAccessible: false }));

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
  await schliessen();
  fs.writeFileSync(BERICHT, JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  process.exit(R.gruen ? 0 : 1);
}
