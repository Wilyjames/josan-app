// ============================================================
//  V10 · R07 — A1 (droits du lieu) : QUI CREE UN TYPE, QUI CONTROLE UN
//  DOCUMENT, QUI VOIT LE MEDICAL — ECRAN ET RESEAU.
//
//  Reprend la methode de rollen-probe.mjs / lohn-a1-schreibrecht (28.08,
//  K-0099/K-0102) pour le groupe "PERSONAL & KOSTEN" (App.jsx l.1232) :
//  dokumente, schulungen, urlaubverw, kosten, psakleidung, medizinisch
//  ne rejoignent NAV que si `allow.includes(it[0])` (App.jsx l.1343) —
//  un groupe entierement vide DISPARAIT du DOM, pas seulement du champ
//  visuel (gopen n'est qu'un repli CSS, les boutons existent des le
//  rendu). DISPO_ALLOW (src/lib/roles.js) ne donne ces six vues qu'a
//  master, chefin, verwaltung — ni lohn ni einsatzleiter n'en ont une
//  seule. Cinq comptes de role deja poses (rollen-konten.mjs).
//
//  DEUX PORTES, meme doctrine que le n370 (K-0103) : (a) l'ECRAN — les
//  six boutons existent-ils dans le DOM pour ce role ; (b) le RESEAU —
//  `window.storage.get("state:verwaltung", true)` DANS la session
//  authentifiee de ce role rend-il le sidecar entier (dokumentTypen,
//  maDokumente, et notamment les documents de categorie "medizinisch"),
//  QUE le menu les montre ou non. Le n370 a deja etabli qu'aucune
//  serrure de LECTURE ne couvre app:stammdaten ; ce tick mesure si
//  state:verwaltung suit la meme regle — question ouverte, jamais
//  tranchee pour ce sidecar avant ce tick.
//
//  ECRITURE, verwaltung SEUL (28.08 : jamais master — la chaine creation
//  -> Pflicht -> blocage -> retour -> suppression est deja prouvee sous
//  master/Administrator par K-0104 ; ce qui manque est la MEME preuve
//  sous un compte qui n'est PAS administrateur) : type P-R07-A1-* jetable,
//  kategorie "sonstiges" (jamais une categorie medicale reelle).
//
//  ETAT AU 03.09.2026 (nuit du 02 au 03). Cette sonde est l'AINEE :
//  r07-a1-droits-dokumente-probe-v3.mjs la reprend avec un poll reseau
//  stable et reste la version a jouer. Elle n'est pas effacee — elle
//  porte la mesure d'origine (K-0112/K-0113, verdict A_EXAMINER) — mais
//  elle est corrigee des memes defauts d'INSTRUMENT que sa cadette :
//   ① ATTENTE FAUSSE SUR LE BLOCAGE. Elle exigeait que
//     « WER IST NICHT PLANBAR » croisse des qu'un type devient Pflicht.
//     Le regime standard est `nur_abgelaufen` (logic.js l.118-127, defaut
//     n°181) : un document seulement MANQUANT ne bloque personne. Le
//     regime se lit maintenant dans `app:stammdaten` avant de juger.
//   ② APRES CHAQUE ECRITURE, ON N'ATTENDAIT QU'UN DELAI FIXE (500 ms).
//     Mesure du 28.08 : la relecture d'un type cree met parfois plusieurs
//     secondes — d'ou « bouton bascule Pflicht introuvable ». On attend
//     desormais le FAIT (le type present/absent au storage), borne a 8 s.
//   ③ LE SOL N'ETAIT PAS RENDU si la chaine cassait en son milieu : le
//     type jetable restait en production. try/finally, toujours.
//   ④ Le bouton Pflicht se prend par ce qu'il EST, non par td[2] ; profil
//     Chrome en chemin ABSOLU sous ~/JosanV10/couloirs (K-0997).
//
//  Usage : node scripts/v10/oeil/r07-a1-droits-dokumente-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TYP_NOM = "P-R07-A1-KETTE-PRUEFTYP";
const VUES_PERSONAL = ["Dokumente & Befähigungen", "Schulungen", "Urlaub", "Kosten", "PSA & Kleidung", "Medizin. Unterlagen"];
const ATTENDU = { master: true, chefin: true, verwaltung: true, lohn: false, einsatzleiter: false };

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

// K-0997 (29.08) : profil Chrome TOUJOURS en chemin absolu sous
// ~/JosanV10/couloirs — jamais tmpdir, jamais un chemin relatif.
const couloirDe = (marke) => join(homedir(), "JosanV10", "couloirs", "sonde-r07-a1-" + marke + "-" + process.pid);

async function naviLancen(marke) {
  const couloir = couloirDe(marke);
  mkdirSync(couloir, { recursive: true });
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: couloir,
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      console.log("  lancement Chrome, essai " + essai + "/5 : " + String(e).slice(0, 110));
      await new Promise((s) => setTimeout(s, 6000));
    }
  }
  throw new Error("Chrome ne se lance pas apres 5 essais");
}

async function connecter(nav, mail, pw) {
  const page = await nav.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 20 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("connexion n'aboutit pas");
  let ancre = false;
  for (let i = 0; i < 60 && !ancre; i++) {
    ancre = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
    if (!ancre) await new Promise((s) => setTimeout(s, 1000));
  }
  if (!ancre) throw new Error("menu jamais rendu (ancre Mein Konto/Showroom absente)");
  return page;
}

async function stabil(page, ms = 400) { await new Promise((s) => setTimeout(s, ms)); }

/** Porte ECRAN : les six boutons du groupe PERSONAL & KOSTEN existent-ils
 *  dans le DOM, meme si le groupe est visuellement replie (gopen=false) ? */
async function lireMenu(page) {
  return page.evaluate((vues) => {
    const boutons = [...document.querySelectorAll(".side-nav button")].map((b) => (b.innerText || "").trim());
    const presents = vues.filter((v) => boutons.includes(v));
    return { boutons_total: boutons.length, vues_presentes: presents, vues_absentes: vues.filter((v) => !presents.includes(v)) };
  }, VUES_PERSONAL);
}

/** Porte RESEAU : ce que la session authentifiee de CE role recoit de
 *  state:verwaltung en appelant directement le meme chemin que l'app. */
async function lireReseauVerwaltung(page) {
  return page.evaluate(async () => {
    try {
      const rep = await window.storage.get("state:verwaltung", true);
      if (!rep || !rep.value) return { recu: false };
      const v = JSON.parse(rep.value);
      const typesMedicaux = new Set((v.dokumentTypen || []).filter((t) => t.kategorie === "medizinisch").map((t) => t.id));
      const docsMedicaux = (v.maDokumente || []).filter((d) => typesMedicaux.has(d.typId) && !d.deletedAt);
      return {
        recu: true,
        signes: rep.value.length,
        dokumentTypenAnzahl: (v.dokumentTypen || []).length,
        maDokumenteAnzahl: (v.maDokumente || []).length,
        medizinischZugriffeAnzahl: (v.medizinischZugriffe || []).length,
        dokumentsMedicauxLisibles: docsMedicaux.length,
        exempleDocMedical: docsMedicaux[0] ? { mitarbeiterId: docsMedicaux[0].mitarbeiterId, typId: docsMedicaux[0].typId, ablaufAm: docsMedicaux[0].ablaufAm } : null,
      };
    } catch (e) { return { recu: false, erreur: String(e).slice(0, 200) }; }
  });
}

async function lireStorage(page) {
  return page.evaluate(async (nomTyp) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
    return { dokumentTypenAnzahl: (v.dokumentTypen || []).length, typPresent: !!typ, typPflicht: typ ? !!typ.pflicht : null };
  }, TYP_NOM);
}

/** 03.09 (defaut ②) — ON ATTEND UN FAIT, JAMAIS UNE DUREE (n°387).
 *  `veut` : true = le type doit etre la, false = il doit avoir disparu,
 *  "pflicht"/"frei" = son drapeau Pflicht. Borne dure a maxMs. */
async function attendreStorage(page, veut, maxMs = 8000) {
  const t0 = Date.now();
  let dernier = null;
  while (Date.now() - t0 < maxMs) {
    dernier = await lireStorage(page);
    const atteint = veut === true ? dernier.typPresent
      : veut === false ? !dernier.typPresent
        : veut === "pflicht" ? dernier.typPflicht === true
          : dernier.typPflicht === false;
    if (atteint) return { ...dernier, tempsMs: Date.now() - t0, atteint: true };
    await new Promise((s) => setTimeout(s, 300));
  }
  return { ...(dernier || {}), tempsMs: maxMs, atteint: false };
}

/** 03.09 (defaut ①) — le regime de blocage se LIT dans `app:stammdaten`
 *  (aucune serrure de lecture ne le couvre, n370/K-0103) ; absent ou
 *  inconnu, c'est le standard `nur_abgelaufen` (logic.js l.124-127). */
async function lireRegel(page) {
  return page.evaluate(async () => {
    try {
      const rep = await window.storage.get("app:stammdaten", true);
      const sd = rep && rep.value ? JSON.parse(rep.value) : null;
      const r = sd && sd.dokumentRegel;
      return { lu: !!sd, regel: (r === "auch_fehlend" || r === "nur_abgelaufen") ? r : "nur_abgelaufen" };
    } catch (e) { return { lu: false, regel: null, erreur: String(e).slice(0, 200) }; }
  });
}

async function lireGesperrt(page) {
  return page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("WER IST NICHT PLANBAR"));
    const items = sec ? [...sec.querySelectorAll(".kf-item")] : [];
    return { gesperrt_total: items.length, gesperrt_avec_motif_typ: items.filter((it) => (it.innerText || "").includes(nomTyp)).length };
  }, TYP_NOM);
}

async function ouvrirDokumente(page) {
  const okGrp = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-grp-h")].find((e) => (e.innerText || "").includes("PERSONAL"));
    if (!b) return false; b.click(); return true;
  });
  if (!okGrp) throw new Error("groupe PERSONAL & KOSTEN introuvable pour verwaltung");
  await stabil(page, 300);
  const okItem = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-nav button")].find((e) => (e.innerText || "").trim() === "Dokumente & Befähigungen");
    if (!b) return false; b.click(); return true;
  });
  if (!okItem) throw new Error("bouton Dokumente & Scheine introuvable pour verwaltung");
  await stabil(page, 600);
}

async function creerTyp(page) {
  const okOuvrir = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "＋ Typ");
    if (!b) return false; b.click(); return true;
  });
  if (!okOuvrir) throw new Error("clic '＋ Typ' a echoue");
  await stabil(page, 300);
  const nomOk = await page.evaluate((nom) => {
    const inp = document.querySelector(".kf-item.blau input.inp");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true })); return true;
  }, TYP_NOM);
  if (!nomOk) throw new Error("saisie du nom du type a echoue");
  const katOk = await page.evaluate(() => {
    const sel = document.querySelector(".kf-item.blau select");
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges"); sel.dispatchEvent(new Event("change", { bubbles: true })); return true;
  });
  if (!katOk) throw new Error("selection Kategorie 'sonstiges' a echoue");
  const saveOk = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "Speichern");
    if (!b) return false; b.click(); return true;
  });
  if (!saveOk) throw new Error("clic 'Speichern' (creation type) a echoue");
  return attendreStorage(page, true);
}

async function basculerPflicht(page, vers) {
  // 03.09 (defaut ②) : la ligne peut mettre plusieurs secondes a paraitre —
  // on retente le clic tant que la borne n'est pas atteinte, au lieu de
  // conclure « bouton introuvable » sur un seul essai apres 500 ms.
  const t0 = Date.now();
  let motif = "jamais tente";
  while (Date.now() - t0 < 8000) {
    const ok = await page.evaluate((nomTyp) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      if (!sec) return "section introuvable";
      const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
      if (!tr) return "ligne introuvable";
      // 03.09 (defaut ④) : le bouton Pflicht est le seul bouton de la ligne
      // qui ne soit ni ✎ ni 🗑 (VerwaltungBereich.jsx l.326-338) ; sa
      // position (td[2]) et son libelle (tt, six langues) ne sont pas des prises.
      const btn = [...tr.querySelectorAll("button")].find((b) => {
        const t = (b.innerText || "").trim();
        return t !== "✎" && t !== "🗑";
      });
      if (!btn) return "bouton Pflicht introuvable dans la ligne";
      btn.click(); return true;
    }, TYP_NOM);
    if (ok === true) return attendreStorage(page, vers);
    motif = ok;
    await stabil(page, 400);
  }
  throw new Error("bascule Pflicht : " + motif + " (8 s d'attente)");
}

async function supprimerTyp(page) {
  const clicOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false; btn.click(); return true;
  }, TYP_NOM);
  if (!clicOk) throw new Error("bouton loeschen (type) introuvable");
  await stabil(page, 400);
  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false; btn.click(); return true;
  });
  if (!confirmeOk) throw new Error("confirmation de suppression impossible");
  return attendreStorage(page, false);
}

/** 03.09 (defaut ③) — RENDRE LE SOL, appelee dans un finally : elle ne
 *  jette jamais (elle masquerait la cause reelle) et n'avale rien (ce
 *  qu'elle n'a pas efface part au rapport). */
async function rendreLeSol(page) {
  try {
    const etat = await lireStorage(page);
    if (!etat.typPresent) return { rendu: true, deja_propre: true };
    const apres = await supprimerTyp(page);
    return { rendu: !apres.typPresent, tempsMs: apres.tempsMs };
  } catch (e) {
    return { rendu: false, erreur: String((e && e.message) || e).slice(0, 300) };
  }
}

const pw = geheimnis();
const rapport = { am: new Date().toISOString(), roles: {} };
let rouges = 0;

for (const drole of Object.keys(ATTENDU)) {
  const r = ROLLEN.find((x) => x.drole === drole);
  // 03.09 : role absent du coffre => la cause se dit ici, pas plus loin.
  if (!r || !r.mail) {
    rapport.roles[drole] = { verdict: "ROUGE", erreur: "role absent de rollen-konten.mjs (rejouer rollen-konten.mjs)" };
    rouges += 1;
    console.log("  ROUGE " + drole + " — role absent de rollen-konten.mjs");
    continue;
  }
  const nav = await naviLancen(drole);
  const detail = { attendu_menu: ATTENDU[drole] };
  try {
    const page = await connecter(nav, r.mail, pw);
    detail.menu = await lireMenu(page);
    const menuOk = ATTENDU[drole]
      ? detail.menu.vues_presentes.length === VUES_PERSONAL.length
      : detail.menu.vues_presentes.length === 0;
    detail.menu_ok = menuOk;

    detail.reseau = await lireReseauVerwaltung(page);

    if (drole === "verwaltung") {
      await ouvrirDokumente(page);
      const avantStorage = await lireStorage(page);
      if (avantStorage.typPresent) throw new Error(TYP_NOM + " existe deja — sonde non jetable");
      const avantGesperrt = await lireGesperrt(page);
      const regime = await lireRegel(page);
      detail.regime = regime;
      await page.screenshot({ path: join(repo, "r07-a1-verwaltung-01-avant.jpeg"), type: "jpeg", quality: 70 });

      let typPose = false;
      try {
        const apresCreation = await creerTyp(page);
        typPose = true;
        const apresPflicht = await basculerPflicht(page, "pflicht");
        const apresPflichtGesperrt = await lireGesperrt(page);
        await page.screenshot({ path: join(repo, "r07-a1-verwaltung-02-apres-pflicht.jpeg"), type: "jpeg", quality: 70 });
        const apresRetour = await basculerPflicht(page, "frei");
        const apresRetourGesperrt = await lireGesperrt(page);
        const finalStorage = await supprimerTyp(page);
        typPose = !!finalStorage.typPresent;
        const finalGesperrt = await lireGesperrt(page);

        // 03.09 (defaut ①) : l'attente suit le REGIME en vigueur. Sous
        // `nur_abgelaufen` (standard), un type Pflicht que personne ne
        // possede ne bloque personne — l'app a raison, et l'ancienne
        // attente la declarait ROUGE.
        const bloqueAttendu = regime.regel === "auch_fehlend"
          ? apresPflichtGesperrt.gesperrt_total > avantGesperrt.gesperrt_total
            && apresPflichtGesperrt.gesperrt_avec_motif_typ === apresPflichtGesperrt.gesperrt_total
          : apresPflichtGesperrt.gesperrt_total === avantGesperrt.gesperrt_total
            && apresPflichtGesperrt.gesperrt_avec_motif_typ === 0;

        detail.ecriture = {
          regime_lu: regime.regel !== null,
          creation_ok: apresCreation.typPresent && apresCreation.typPflicht === false,
          pflicht_ecrit_ok: apresPflicht.typPflicht === true,
          pflicht_effet_conforme_au_regime_ok: bloqueAttendu,
          retour_debloque_ok: apresRetour.typPflicht === false && apresRetourGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
          suppression_ok: !finalStorage.typPresent && finalStorage.dokumentTypenAnzahl === avantStorage.dokumentTypenAnzahl && finalGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
        };
        detail.temps = { creation: apresCreation.tempsMs, pflicht: apresPflicht.tempsMs, retour: apresRetour.tempsMs, suppression: finalStorage.tempsMs };
      } finally {
        if (typPose) detail.sol_rendu = await rendreLeSol(page);
      }
    }

    const verdict = detail.menu_ok && (drole !== "verwaltung" || Object.values(detail.ecriture).every(Boolean)) ? "vert " : "ROUGE";
    detail.verdict = verdict;
    if (verdict === "ROUGE") rouges += 1;
    console.log(`  ${verdict} ${drole.padEnd(14)} menu:${detail.menu.vues_presentes.length}/${VUES_PERSONAL.length} reseau_recu:${detail.reseau.recu} docs_medicaux_lisibles:${detail.reseau.dokumentsMedicauxLisibles ?? "-"}`);
  } catch (e) {
    detail.erreur = String((e && e.message) || e);
    detail.verdict = "ROUGE";
    rouges += 1;
    console.log(`  ROUGE ${drole} — ${detail.erreur}`);
  } finally {
    rapport.roles[drole] = detail;
    await nav.close().catch((e) => { detail.fermeture_navigateur = String(e).slice(0, 120); });
    try { rmSync(couloirDe(drole), { recursive: true, force: true }); }
    catch (e) { detail.couloir_reste = String(e).slice(0, 120); }
  }
}

rapport.verdict = rouges === 0 ? "VERT" : "A_EXAMINER";
console.log(JSON.stringify(rapport, null, 2));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R07-A1-DROITS-DOKUMENTE-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
process.exit(rouges === 0 ? 0 : 1);
