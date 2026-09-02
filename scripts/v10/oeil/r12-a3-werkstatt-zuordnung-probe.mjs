// ============================================================
//  V10 · R12 · A3 — LE CYCLE DE VIE : « en panne » cote flotte.
//
//  ── CE QUE LA SONDE MESURAIT AU DEPART (28.08, etat d'alors) ────────
//  Lecture de code prealable (logic.js) : FAHRZEUG_STATUS porte quatre
//  etats (verfuegbar/unterwegs/werkstatt/stillgelegt), le select du
//  formulaire Fahrzeugliste les ecrit tous. fahrzeugNutzungssperre
//  (logic.js l.53-58) — la SEULE fonction qui bloque une Zuordnung au
//  niveau du vehicule — ne lit QUE le TUEV (tuevInfo), jamais f.status.
//  ZuordnungKarte n'affichait la bande ⛔ que si `sperre` etait non-nul :
//  un vehicule "werkstatt" n'avait donc AUCUNE bande, AUCUN chip, AUCUN
//  avertissement a l'endroit meme ou on l'assigne.
//
//  ── CE QUI A CHANGE, ET QUE CETTE SONDE MESURE DESORMAIS ────────────
//  02-03.09.2026, nuit des agents (245 defauts rapportes, 73 graves
//  confirmes, K-1452..K-1524 ; dossier des regles K-1525 clos par
//  K-1542) — le defaut A3 A ETE REPARE, sous le nom n°418 « un vehicule
//  a l'atelier s'assigne, mais ca se dit et ca se note ». Trois faits
//  relus dans src cette nuit :
//   · logic.js l.88-93 — `fahrzeugWarnung(f)` rend un texte pour
//     status "werkstatt" (« Fahrzeug in der Werkstatt — Zuordnung
//     moeglich, Zustand vor Fahrtantritt pruefen ») et pour
//     "stillgelegt" ; `fahrzeugNutzungssperre` reste INCHANGEE (TUEV
//     seul) — la decision est « un signal visible, jamais un refus »,
//     la meme que Q27 pour les <select> de Kfz-Kosten / Versicherung /
//     Ereignisse (label « — ⚠ TÜV abgelaufen », logic.js l.60-78).
//   · FuhrparkBereich.jsx l.404 et l.819 — la carte calcule `warnung`
//     et rend `<div className="kf-abl kf-hinweis">⚠ …</div>` quand il
//     n'y a pas de `sperre`. La bande ⛔ reste reservee au TUEV.
//   · repository.js l.188 + l.200 — `zuordnen()` calcule le meme
//     `hinweis` et le NOTE (cloche) apres l'ecriture.
//  La sonde ne cherche donc plus « un silence » : elle mesure que la
//  Zuordnung PASSE **et** que l'avertissement ⚠ est LA, sur la carte,
//  avant et apres le geste. Un ⛔ sur ce vehicule (TUEV pose a +2 ans)
//  serait une regression ; l'absence de ⚠ serait le retour de n°418.
//
//  Sol rendu : le vehicule reste, LIBRE (freigeben) en fin de script —
//  03.09, la liberation est passee dans le `finally` : elle etait dans
//  le corps du `try`, et toute erreur survenue APRES la Zuordnung
//  laissait la fixture P-R12-WERKSTATT assignee en production (defaut
//  d'instrument de la famille « sol non rendu apres une ecriture »).
//  Fixture persistante P-R12-WERKSTATT comme les autres P-R12-*.
//
//  Usage : node scripts/v10/oeil/r12-a3-werkstatt-zuordnung-probe.mjs
//  (le fichier vit committe ICI — l'en-tete annoncait encore
//   « scripts/v10/tmp/… copie temporaire », etat disparu, corrige le
//   03.09 : un usage faux envoie le lecteur sur un fichier absent.)
// ============================================================
import { join, dirname } from "node:path";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// 03.09 — LE DEPOT NE SE DEVINE PAS AU REPERTOIRE COURANT.
// `join(process.cwd())` faisait ecrire le rapport et les images LA OU
// l'on avait lance node : depuis un autre dossier, la sonde semait ses
// preuves hors du depot. Meme famille que K-0997 (le chemin relatif qui
// a fabrique R08/ et UserswilfrJosanV10profil/ a la racine) : un chemin
// d'instrument se derive de sa PROPRE place, jamais du cwd.
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// Et les preuves ne se posent plus a la racine du depot : elles vont
// avec le rapport, sous docs/AUTOPILOT/V10/.
const SORTIE = join(repo, "docs", "AUTOPILOT", "V10");

const KZ = "P-R12-WERKSTATT";
const rapport = { am: new Date().toISOString(), KZ };
const ecrire = () => writeFileSync(join(SORTIE, "R12-A3-WERKSTATT-ZUORDNUNG-PROBE.json"),
  JSON.stringify(rapport, null, 1), "utf8");

// 03.09 — L'INSTRUMENT DIT QU'IL N'A PAS MESURE, IL NE MEURT PAS MUET.
// Mesure de cette nuit : `scripts/v10/fahrer.mjs` (le pilote partage)
// declare DEUX FOIS `export const fehler = []` (l.61 et l.189) — le
// module ne se charge plus du tout (« Identifier 'fehler' has already
// been declared »). Avec un `import` statique, cette sonde mourait sur
// une trace de syntaxe, sans rapport et sans verdict, et l'on aurait pu
// croire l'ECRAN en cause. Le pilote n'est pas ma propriete : je ne le
// repare pas, je NOMME sa panne dans le rapport et je m'arrete
// proprement. (Ce garde reste utile le jour ou le pilote se recharge :
// il ne coute rien et nomme toute autre panne de chargement.)
let pilote = null;
try {
  pilote = await import("../fahrer.mjs");
} catch (e) {
  rapport.piloteChargement = String((e && e.message) || e);
  rapport.verdict = "INSTRUMENT INDISPONIBLE — scripts/v10/fahrer.mjs ne se charge pas ("
    + rapport.piloteChargement + "). AUCUNE mesure n'a ete faite ; l'ecran n'est PAS en cause.";
  ecrire();
  console.log(JSON.stringify(rapport, null, 1));
  process.exit(0);
}
const { ecran, klick, stabil, bild, fehler, schliessen } = pilote;

let page = null;
// Le nettoyage a besoin de savoir s'il y a quelque chose a nettoyer :
// on ne libere que ce que CE tick a assigne.
let aAssigne = false;

const carteZuordnung = async () => page.evaluate((kz) => {
  const cartes = [...document.querySelectorAll(".kf-item")];
  const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
  if (!c) return { trouve: false };
  const sel = c.querySelector("select.inp");
  return {
    trouve: true,
    valeur: sel ? sel.value : null,
    options: sel ? [...sel.options].map((o) => ({ value: o.value, label: o.text })) : [],
    // ⛔ = fahrzeugNutzungssperre (TUEV seul) ; ⚠ .kf-hinweis = n°418.
    sperreAffichee: /⛔/.test(c.innerText),
    hinweisAffiche: !!c.querySelector(".kf-abl.kf-hinweis") || /⚠/.test(c.innerText),
    hinweisTexte: (c.querySelector(".kf-abl.kf-hinweis")?.innerText || "").trim() || null,
    texte: c.innerText,
  };
}, KZ);

try {
  page = await ecran();
  await klick("Fahrzeugliste");

  // ---------- Vehicule deja present ? (rejouabilite) ----------
  const trouverCarte = async () => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return c ? { trouve: true, texte: c.innerText } : { trouve: false };
  }, KZ);

  let avant = await trouverCarte();
  rapport.dejaPresentAuDebut = avant.trouve;

  if (!avant.trouve) {
    // ---------- GESTE 1 : CREER LE VEHICULE, STATUT WERKSTATT ----------
    // 03.09 — le resultat des deux clics etait JETE : si aucun des deux
    // libelles n'existait plus, la sonde continuait sur un formulaire
    // jamais ouvert et mourait plus loin, sur un symptome sans rapport.
    const ouvert = (await klick("＋ Fahrzeug hinzufügen")) || (await klick("Fahrzeug hinzufügen"));
    if (!ouvert) throw new Error("bouton « ＋ Fahrzeug hinzufügen » introuvable (FuhrparkBereich.jsx l.291) -- rien n'a ete ouvert");
    await stabil(page);
    await page.evaluate((kz) => {
      const form = [...document.querySelectorAll(".kf-item.blau")].find((f) => /Fahrzeug/.test(f.innerText));
      const kzInput = form.querySelector("input.inp");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(kzInput, kz);
      kzInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, KZ);
    // TUEV loin dans le futur (2 ans, LU A L'HORLOGE — aucune date en
    // dur ici : banc v10.keine-sonde-friert-ein-datum-ein) pour ne PAS
    // confondre avec le verrou TUEV deja connu (n331) : ce script isole
    // le seul volet "statut" du vehicule.
    const dans2ans = new Date(); dans2ans.setFullYear(dans2ans.getFullYear() + 2);
    const tuevIso = dans2ans.toISOString().slice(0, 10);
    await page.evaluate((iso) => {
      const inputs = [...document.querySelectorAll(".kf-item.blau input.inp[type=date]")];
      const tuevInput = inputs[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(tuevInput, iso);
      tuevInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, tuevIso);
    rapport.tuevPose = tuevIso;
    // Statut -> werkstatt
    await page.evaluate(() => {
      const sel = [...document.querySelectorAll(".kf-item.blau select.inp")]
        .find((s) => [...s.options].some((o) => o.value === "werkstatt"));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "werkstatt");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
    // klick("Speichern") generique attrape le MAUVAIS bouton (le
    // "Speichern" du panneau Verbrauch-Einstellungen, plus haut dans le
    // DOM, texte de meme longueur) -- on cible le bouton DANS le
    // formulaire du vehicule.
    const sauve = await page.evaluate(() => {
      const form = [...document.querySelectorAll(".kf-item.blau")].find((f) => /Fahrzeug/.test(f.innerText));
      const btn = form && [...form.querySelectorAll("button.btn-prim")].find((b) => /Speichern/.test(b.innerText));
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!sauve) throw new Error("bouton « Speichern » du formulaire vehicule introuvable");
    await stabil(page);
    rapport.toastCreation = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
    avant = await trouverCarte();
  }

  if (!avant.trouve) throw new Error(KZ + " introuvable apres creation -- tick arrete");
  rapport.chipWerkstattSurFahrzeugliste = /Werkstatt/.test(avant.texte);
  await bild(join(SORTIE, "r12-a3-A-fahrzeugliste-werkstatt.jpeg"), page);

  // ---------- GESTE 2 : AUTO <-> MITARBEITER, LIRE LA CARTE ----------
  if (!(await klick("Auto ↔ Mitarbeiter"))) throw new Error("menu « Auto ↔ Mitarbeiter » introuvable");
  await stabil(page);

  const zAvant = await carteZuordnung();
  if (!zAvant.trouve) throw new Error(KZ + " introuvable sur Auto <-> Mitarbeiter");
  rapport.avantZuordnung = {
    valeur: zAvant.valeur, sperreAffichee: zAvant.sperreAffichee,
    hinweisAffiche: zAvant.hinweisAffiche, hinweisTexte: zAvant.hinweisTexte,
  };
  if (zAvant.valeur) throw new Error(KZ + " deja assigne (valeur=" + zAvant.valeur + ") -- sol non conforme, tick arrete sans toucher");
  await bild(join(SORTIE, "r12-a3-B-avant-zuordnung.jpeg"), page);

  // Les options de conducteur portent leur etat de permis en tete de
  // libelle (logic.js#fahrerOptionLabel l.696-699 : « ⏳ … » quand il
  // expire bientot, « ⛔ … » quand il manque ou est perime). On ne prend
  // qu'un permis VALABLE : sinon c'est le verrou n°332 que l'on
  // mesurerait, pas le statut du vehicule.
  const valide = zAvant.options.find((o) => o.value && !/^[⏳⛔]/.test(o.label));
  if (!valide) throw new Error("aucun Mitarbeiter a permis valable trouve dans les options");
  rapport.candidat = valide.label;

  // ---------- GESTE 3 : ASSIGNER (le vehicule est "en panne / Werkstatt") ----------
  aAssigne = true; // pose AVANT le geste : une erreur pendant l'ecriture doit quand meme nettoyer
  await page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = c.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, KZ, valide.value);
  await stabil(page);
  rapport.toastApresZuordnung = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  await bild(join(SORTIE, "r12-a3-C-apres-zuordnung.jpeg"), page);

  const zApres = await carteZuordnung();
  rapport.apresZuordnung = {
    valeur: zApres.valeur, sperreAffichee: zApres.sperreAffichee,
    hinweisAffiche: zApres.hinweisAffiche, hinweisTexte: zApres.hinweisTexte, texte: zApres.texte,
  };

  rapport.zuordnungReussie = zApres.valeur === valide.value;
  // n°418 attend DEUX choses a la fois : la Zuordnung passe (pas de
  // refus) ET l'avertissement se voit sur la carte, avant comme apres.
  rapport.avertissementWerkstattVisible = zAvant.hinweisAffiche && zApres.hinweisAffiche;
  rapport.refusInattendu = zAvant.sperreAffichee || zApres.sperreAffichee;

  rapport.verdict = !rapport.zuordnungReussie
    ? "ROUGE (regression) — la Zuordnung sur un vehicule Werkstatt a ete REFUSEE : la decision du 02.09 est « un signal visible, jamais un refus » ("
      + (rapport.refusInattendu ? "une bande ⛔ est affichee : le TUEV pose a " + (rapport.tuevPose || "+2 ans") + " ne devrait pourtant rien bloquer" : "aucune bande ⛔ vue") + ")."
    : rapport.avertissementWerkstattVisible
      ? "VERT — n°418 tient a l'ecran : la Zuordnung passe ET la carte porte l'avertissement ⚠ « "
        + (zApres.hinweisTexte || "(texte non lu)") + " »."
      : "ROUGE — n°418 EST REVENU : la Zuordnung sur un vehicule Werkstatt est acceptee SANS aucun avertissement ⚠ sur la carte (avant="
        + zAvant.hinweisAffiche + ", apres=" + zApres.hinweisAffiche + ").";
} catch (e) {
  rapport.fehlerCatch = String((e && e.message) || e);
  rapport.verdict = "ERREUR : " + rapport.fehlerCatch;
} finally {
  // ---------- SOL RENDU : LIBERER LE VEHICULE, QUOI QU'IL SE SOIT PASSE ----------
  // 03.09 — ce bloc etait dans le corps du `try` : une erreur survenue
  // apres la Zuordnung (lecture de carte, capture d'image) laissait
  // P-R12-WERKSTATT assigne en production, et le tick suivant s'arretait
  // sur « deja assigne -- sol non conforme ». Un sol se rend TOUJOURS.
  if (page && aAssigne) {
    try {
      await page.evaluate((kz) => {
        const cartes = [...document.querySelectorAll(".kf-item")];
        const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
        const sel = c && c.querySelector("select.inp");
        if (!sel) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }, KZ);
      await stabil(page);
      const zSol = await carteZuordnung();
      rapport.solRendu = zSol.valeur === "";
    } catch (e2) {
      // Un nettoyage qui echoue ne se tait pas : c'est un sol pollue, et
      // le tick suivant doit le lire dans CE rapport.
      rapport.solRendu = false;
      rapport.solErreur = String((e2 && e2.message) || e2);
    }
    if (rapport.solRendu === false) {
      rapport.verdict = "SOL NON RENDU — " + KZ + " reste assigne en production ("
        + (rapport.solErreur || "valeur non vide apres liberation") + ") · verdict de mesure : "
        + (rapport.verdict || "(aucun)");
    }
  } else {
    rapport.solRendu = null; // rien n'a ete assigne : rien a rendre
  }
  rapport.fehlerConsole = Array.isArray(fehler) ? fehler.slice() : [];
  try { await schliessen(); } catch (e3) { rapport.fermetureErreur = String((e3 && e3.message) || e3); }
}

console.log(JSON.stringify(rapport, null, 1));
ecrire();
