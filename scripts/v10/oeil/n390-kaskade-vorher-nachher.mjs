// ============================================================
//  V10 · n390 — LA CASCADE DE SUPPRESSION, PROUVEE FERMEE A L'ECRAN.
//
//  Le constat K-0069 (28.08, tick de MESURE) a prouve le defaut dans le
//  CORPS MEME de l'ecriture reseau du clic « Loeschen » : le vehicule
//  disparaissait de `fahrzeuge`, son document restait dans `dokumente`.
//  Ce script est l'instrument du tick de JUGEMENT. Il a DEUX phases :
//
//    --phase vorher : l'etat de la production AVANT tout deploiement
//        (Wortlaut 177 : on MESURE et on ECRIT l'etat d'avant ; « sans
//        lui ca marche » ne veut rien dire). Il compte les orphelins et
//        NOMME le residu laisse par le tick de mesure.
//
//    --phase nachher : le meme geste rejoue apres deploiement (creer,
//        poser un document, supprimer) puis, si `--purge`, le sol rendu :
//        les vehicules P-R12-* survivants supprimes A L'ECRAN — le
//        correctif emporte alors leurs papiers lui-meme — et les
//        documents dont le vehicule est DEJA mort retires NOMMEMENT par
//        le meme canal que l'app (window.storage, avec sa garde de
//        version), puisqu'aucun ecran ne peut plus les atteindre.
//
//  La lecture d'etat passe par `window.storage` : c'est la poignee que
//  supabase.js installe et que TOUTE ecriture de l'app traverse (sSet,
//  storage.js). Ce n'est pas un banc a cote : c'est le magasin de la
//  production, lu par la page de la production.
//
//  Usage : node scripts/v10/oeil/n390-kaskade-vorher-nachher.mjs --phase vorher
//          node scripts/v10/oeil/n390-kaskade-vorher-nachher.mjs --phase nachher --purge
// ============================================================
import { writeFileSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import process from "node:process";
import { ecran, klick, stabil, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// 03.09 (tick d'ADAPTATION oeil-15) — « --phase » posé en DERNIER argument
// rendait `undefined`, et le script mourait tout en bas sur
// `PHASE.toUpperCase()`, APRÈS avoir déjà écrit en production. Une phase qu'on
// ne sait pas nommer s'arrête AVANT d'ouvrir le navigateur.
const iPhase = process.argv.indexOf("--phase");
const PHASE = iPhase > 0 ? String(process.argv[iPhase + 1] || "") : "vorher";
if (PHASE !== "vorher" && PHASE !== "nachher") {
  throw new Error("--phase attend 'vorher' ou 'nachher' (recu : " + JSON.stringify(process.argv[iPhase + 1]) + ")");
}
const PURGE = process.argv.includes("--purge");
const KZ = PHASE === "nachher" ? "P-R12-KASKADE" : "P-R12-ORPHAN";
// Le residu se reconnait par SON NOM, jamais par « est orphelin » : une purge
// aveugle des orphelins emporterait les papiers d'un vrai vehicule que
// quelqu'un aurait supprime avant ce correctif. On ne retire que nos semis.
const SEMIS_KZ = /^P-R12-/i;

/** L'etat du magasin de la production, lu par la page de la production. */
const zustand = (p) => p.evaluate(async () => {
  if (!window.storage) return { fehler: "window.storage absent — la page n'est pas en mode team" };
  const r = await window.storage.get("state:fuhrpark", true);
  const S = r && r.value ? JSON.parse(r.value) : null;
  if (!S) return { fehler: "state:fuhrpark vide" };
  const ids = new Set((S.fahrzeuge || []).map((f) => f.id));
  const verwaist = (liste) => (liste || []).filter((x) => x.fahrzeugId && !ids.has(x.fahrzeugId));
  return {
    version: r.version ?? null,
    fahrzeuge: (S.fahrzeuge || []).length,
    dokumente: (S.dokumente || []).length,
    protokolle: (S.protokolle || []).length,
    // Chaque vehicule de test avec SES papiers nommes : sans ce compte, une
    // purge qui rend « 0 restant » ne dit pas si elle a emporte quelque chose
    // ou si elle n'avait rien trouve.
    testFahrzeuge: (S.fahrzeuge || []).filter((f) => /^P-R12-/i.test(f.kennzeichen || ""))
      .map((f) => ({ id: f.id, kennzeichen: f.kennzeichen,
        dokumente: (S.dokumente || []).filter((d) => d.fahrzeugId === f.id).map((d) => d.id),
        protokolle: (S.protokolle || []).filter((p) => p.fahrzeugId === f.id).map((p) => p.id) })),
    dokumenteVerwaist: verwaist(S.dokumente).map((d) => ({ id: d.id, fahrzeugId: d.fahrzeugId,
      art: d.art, titel: d.titel, dateiName: d.dateiName, ts: d.ts })),
    protokolleVerwaist: verwaist(S.protokolle).map((p) => ({ id: p.id, fahrzeugId: p.fahrzeugId,
      art: p.art, maName: p.maName, ts: p.ts })),
  };
});

const rapport = { am: new Date().toISOString(), phase: PHASE, purge: PURGE, fehler: null };
const ecritures = [];
// Les corps d'écriture qu'on n'a pas su lire : nommés, jamais avalés (03.09).
const ecritureLesefehler = [];

/** Le clic « Loeschen » + la boite a mot, sur la carte d'un Kennzeichen.
 *  Rend null si le vehicule est parti, sinon le MOTIF de l'echec. */
async function loeschenAmSchirm(page, kz) {
  const ouvert = await page.evaluate((k) => {
    const carte = [...document.querySelectorAll(".kf-item")]
      .find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(k));
    if (!carte) return "carte '" + k + "' introuvable";
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
    if (!btn) return "bouton 'Löschen' introuvable pour " + k;
    btn.click(); return null;
  }, kz);
  if (ouvert) return ouvert;
  await stabil(page);
  const tape = await page.evaluate(() => {
    const inp = document.querySelector(".modal input.inp[placeholder='LÖSCHEN']");
    if (!inp) return false;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  if (!tape) return "champ du mot de confirmation 'LÖSCHEN' introuvable";
  const n = ecritures.length;
  const ok = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".modal .m-actions button.btn-prim")].find((x) => !x.disabled);
    if (!b) return false; b.click(); return true;
  });
  if (!ok) return "bouton de confirmation desactive (mot non reconnu)";
  for (let i = 0; ecritures.length === n && i < 30; i++) await new Promise((r) => setTimeout(r, 300));
  if (ecritures.length === n) return "aucune ecriture 'state:fuhrpark' apres la suppression de " + kz;
  await stabil(page);
  return null;
}

try {
  const page = await ecran({ profil: "Administrator" });
  page.on("request", (r) => {
    const m = r.method();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(r.url())
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(r.url()) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") ecritures.push({ methode: m, valeur: JSON.parse(brut.value) });
      } catch (e) {
        // 03.09 — UN CORPS ILLISIBLE NE SE TAIT PLUS. Ce `catch` muet avalait
        // la seule preuve de l'écriture : le compteur `ecritures` ne bougeait
        // pas, et la sonde concluait « aucune écriture après la suppression »
        // — un défaut d'instrument rendu comme un défaut de l'app.
        ecritureLesefehler.push({ methode: m, grund: String(e).slice(0, 140) });
      }
    }
  });

  rapport.zustandVorher = await zustand(page);
  if (rapport.zustandVorher.fehler) throw new Error(rapport.zustandVorher.fehler);

  if (PHASE === "vorher") {
    if (!await klick("Fahrzeugliste")) throw new Error("menu 'Fahrzeugliste' introuvable");
    rapport.bildschirm = await page.evaluate(() => {
      const t = [...document.querySelectorAll(".sec-t")].find((e) => e.innerText.includes("FUHRPARK"));
      return { titre: t ? t.innerText : null,
        testKartenSichtbar: [...document.querySelectorAll(".kf-item-t")]
          .map((e) => e.innerText.trim()).filter((x) => /P-R12-/i.test(x)) };
    });
    await bild(join(repo, "n390-A-vorher-fahrzeugliste.jpeg"), page);
    rapport.verdict = "ETAT AVANT ECRIT — " + rapport.zustandVorher.dokumenteVerwaist.length
      + " document(s) orphelin(s) et " + rapport.zustandVorher.protokolleVerwaist.length
      + " protokoll(e) orphelin(s) en production, sur " + rapport.zustandVorher.fahrzeuge + " vehicules.";
  } else {
    // ---------- LE MEME GESTE, REJOUE SUR LE CODE CORRIGE ----------
    const fichier = join(mkdtempSync(join(tmpdir(), "n390-")), "r12-orphelin.pdf");
    writeFileSync(fichier, "%PDF-1.4\n%n390 jugement\n", "utf8");

    if (!await klick("Fahrzeugliste")) throw new Error("menu 'Fahrzeugliste' introuvable");
    if (!await klick("Fahrzeug hinzufügen")) throw new Error("bouton 'Fahrzeug hinzufügen' introuvable");
    const rempli = await page.evaluate((kz) => {
      const inp = document.querySelector("input[placeholder='GG-JS 123']");
      if (!inp) return false;
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(inp, kz);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }, KZ);
    if (!rempli) throw new Error("champ 'Kennzeichen' introuvable");
    const n0 = ecritures.length;
    const sauve = await page.evaluate(() => {
      const inp = document.querySelector("input[placeholder='GG-JS 123']");
      const form = inp && inp.closest(".kf-item.blau");
      const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.includes("Speichern"));
      if (!btn) return false; btn.click(); return true;
    });
    if (!sauve) throw new Error("bouton 'Speichern' du formulaire vehicule introuvable");
    await stabil(page);
    if (ecritures.length === n0) throw new Error("aucune ecriture 'state:fuhrpark' apres la creation");
    const fz = (ecritures[ecritures.length - 1].valeur.fahrzeuge || []).find((f) => f.kennzeichen === KZ);
    if (!fz) throw new Error("vehicule '" + KZ + "' absent de l'ecriture apres creation");
    rapport.fahrzeugId = fz.id;

    if (!await klick("Fahrzeugpostfach")) throw new Error("menu 'Fahrzeugpostfach' introuvable");
    const ouvert = await page.evaluate((kz) => {
      const carte = [...document.querySelectorAll(".kf-item")]
        .find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      if (!carte) return "carte introuvable dans Fahrzeugpostfach";
      // n°406 : ouvrir le Postfach est un role=button, plus un <button>.
      const btn = [...carte.querySelectorAll("button,[role=button]")].find((b) => b.innerText.includes("Postfach öffnen"));
      if (!btn) return "bouton 'Postfach öffnen' introuvable";
      btn.click(); return null;
    }, KZ);
    if (ouvert) throw new Error(ouvert);
    await stabil(page);
    const inputFichier = await page.$("input[type=file]");
    if (!inputFichier) throw new Error("input[type=file] introuvable dans le Fahrzeugpostfach");
    const n1 = ecritures.length;
    await inputFichier.uploadFile(fichier);
    for (let i = 0; ecritures.length === n1 && i < 30; i++) await new Promise((r) => setTimeout(r, 300));
    if (ecritures.length === n1) throw new Error("aucune ecriture 'state:fuhrpark' apres l'upload");
    const dok = (ecritures[ecritures.length - 1].valeur.dokumente || []).find((d) => d.fahrzeugId === fz.id);
    if (!dok) throw new Error("document introuvable dans l'ecriture apres upload");
    rapport.documentId = dok.id;
    await bild(join(repo, "n390-B-document-pose.jpeg"), page);
    await page.evaluate(() => { const b = document.querySelector(".modal-h .m-x"); if (b) b.click(); });
    await stabil(page);

    if (!await klick("Fahrzeugliste")) throw new Error("retour 'Fahrzeugliste' impossible");
    const motif = await loeschenAmSchirm(page, KZ);
    if (motif) throw new Error(motif);
    const apres = ecritures[ecritures.length - 1].valeur;
    rapport.vehiculeSupprime = !(apres.fahrzeuge || []).some((f) => f.id === fz.id);
    rapport.documentOrphelinPersiste = (apres.dokumente || []).some((d) => d.id === dok.id);
    rapport.ecranApresSuppression = await page.evaluate((kz) => {
      const t = [...document.querySelectorAll(".sec-t")].find((e) => e.innerText.includes("FUHRPARK"));
      return { titreCompteur: t ? t.innerText : null,
        carteEncoreAffichee: [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)) };
    }, KZ);
    await bild(join(repo, "n390-C-apres-suppression.jpeg"), page);

    // ---------- LE SOL RENDU ----------
    if (PURGE) {
      const geste = [];
      // (1) Les vehicules de test SURVIVANTS partent PAR L'ECRAN : c'est le
      //     correctif lui-meme qui emporte alors leurs papiers.
      for (const t of rapport.zustandVorher.testFahrzeuge) {
        if (!SEMIS_KZ.test(t.kennzeichen)) continue;
        if (!await klick("Fahrzeugliste")) break;
        const m = await loeschenAmSchirm(page, t.kennzeichen);
        // Ce que le clic vient d'ECRIRE : ses papiers sont-ils partis avec lui ?
        // C'est ici que la branche `protokolle` — que le tick de MESURE avait
        // laissee non jouee, faute d'une signature au doigt — se prouve enfin
        // A L'ECRAN, sur un vehicule qui en portait deja.
        const w = m ? null : ecritures[ecritures.length - 1].valeur;
        geste.push({ kennzeichen: t.kennzeichen, id: t.id, weg: !m, motif: m || null,
          hatteDokumente: t.dokumente.length, hatteProtokolle: t.protokolle.length,
          dokumenteDanach: w ? (w.dokumente || []).filter((d) => t.dokumente.includes(d.id)).length : null,
          protokolleDanach: w ? (w.protokolle || []).filter((p) => t.protokolle.includes(p.id)).length : null });
      }
      // (2) Les papiers dont le vehicule etait DEJA mort AVANT le correctif :
      //     aucun ecran ne les atteint plus (le Postfach filtre par fahrzeugId).
      //     On les retire NOMMEMENT — nos semis, reconnus par leur nom de
      //     fichier — par le canal meme de l'app et sa garde de version.
      geste.push(await page.evaluate(async () => {
        const r = await window.storage.get("state:fuhrpark", true);
        const S = JSON.parse(r.value);
        const ids = new Set((S.fahrzeuge || []).map((f) => f.id));
        const cible = (S.dokumente || []).filter((d) => d.fahrzeugId && !ids.has(d.fahrzeugId)
          && /^r12-orphelin\.pdf$/i.test(String(d.dateiName || d.titel || "")));
        if (!cible.length) return { kanal: "window.storage", entfernt: 0, ids: [] };
        const neu = { ...S, dokumente: (S.dokumente || []).filter((d) => !cible.some((c) => c.id === d.id)) };
        await window.storage.set("state:fuhrpark", JSON.stringify(neu), { da: true, v: r.version ?? null });
        return { kanal: "window.storage", entfernt: cible.length, ids: cible.map((d) => d.id) };
      }));
      rapport.purgeGesten = geste;
      await klick("Fahrzeugliste");
      await bild(join(repo, "n390-D-sol-rendu.jpeg"), page);
    }

    rapport.zustandNachher = await zustand(page);
    rapport.verdict = (rapport.vehiculeSupprime && !rapport.documentOrphelinPersiste)
      ? "VERT — n390 FERME A L'ECRAN : dans l'ecriture MEME du clic 'Loeschen', le vehicule et son document partent ENSEMBLE."
      : rapport.documentOrphelinPersiste
        ? "ROUGE — le document survit encore au vehicule : le correctif n'est pas en production ou ne couvre pas ce chemin."
        : "INCONCLUANT — le vehicule n'a pas ete supprime par le geste.";
  }
  rapport.erreursConsole = fehler.slice(0, 20);
  rapport.ecritureLesefehler = ecritureLesefehler;
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
} finally {
  await schliessen();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "N390-KASKADE-" + PHASE.toUpperCase() + ".json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
