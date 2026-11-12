// ============================================================
//  05.09.2026 — S75, S77, S89 · REMESURE voie 5 (mesureur Sonnet). Ordre de
//  le propriétaire : « faire integralement les 100 scenarios », JOUER les actes et
//  LIRE les valeurs — pas une reconnaissance d'ecran. Les trois sondes ci-
//  dessous SEMENT leur propre sol (prefixe P-KETTE-S75/S77/S89), jouent le
//  mecanisme central a l'ecran, lisent les cellules du tableau d'impact
//  qu'elles peuvent reellement atteindre dans le budget d'un mesureur (trois
//  scenarios, 60 min), et RENDENT ce qu'elles ont seme (finally).
//
//  CE QUI EST HONNETEMENT SUBSTITUE, ET DIT COMME TEL (jamais un vert
//  fabrique) :
//   · S75 — le recit narre un delta "absenz" et un seuil "90->93" qui
//     n'existent pas dans le code reel (src/modules/notation/logic.js:
//     deltas = {stellungnahme,ln_ablehnung,ln_verspaetung,tankbeleg_fehlt,
//     dokument_verspaetung}, stufen={gut:80,mittel:60}) : on joue le MEME
//     MECANISME (barème durci, evenement passe inchange, seuil recalcule en
//     lecture) sur les champs REELS du BaremEditor, avec un temoin seme
//     P-KETTE-S75-ZEUGE (jamais un des 66 reels).
//   · S77 — la cascade complete (4 photos, 1 LN, 1 Rechnung, 2 Tankbelege,
//     1 fil de chat, 3 sorties Material) est HORS BUDGET (elle-meme decrite
//     par le recit comme un chantier a construire d'abord) : on joue le
//     COEUR MECANIQUE reel (creation d'un Kasten P-KETTE-S77 leger, boite de
//     confirmation qui liste ce qu'elle emporte, annulation puis suppression
//     reelle, Verlauf) sans la chaine lourde. Les cellules Dateien/
//     Datencenter/LN/Material/Statistik restent "non lue" — la base ne porte
//     aucune de ces pieces pour ce Kasten leger.
//   · S89 — le rejeu de la VRAIE file mobile (Kraftstoff/storage.js,
//     MeineAnfragen) exige un compte Mitarbeiter LIE a un vehicule "mit
//     Auto" (chaine hors budget, memes constats que les voies 1/3 la nuit
//     precedente). Le MEME mecanisme general (file d'attente KV en mode
//     "team", `OfflineLeiste`, `ausstandSenden`) est joue REELEMENT : 3
//     ecritures distinctes posees HORS LIGNE (state:stammdaten,
//     state:notation-regeln, tri Datencenter), rejeu lance puis coupe AU
//     MILIEU par `page.setOfflineMode(true)` pendant `ausstandSenden()`,
//     puis termine — 0 doublon verifie sur chaque objet.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
// 06.09.2026 · S75/KONF2 — la garde de l'incident S21 (« une sonde ne retire
// que ce qu'elle a seme »), reemployee au lieu d'etre reecrite de memoire.
import { darfEntfernen } from "./_s21-stammdaten-lesen.mjs";

// 05.09.2026 — COPIE LOCALE, DELIBEREE. `profilWechseln` vivait importee de
// s01-kasten-sonntagabend.schirm.mjs ; une AUTRE voie (les cinq mesurent en
// meme temps sur le meme depot) a reecrit ce fichier partage pendant ce
// lauf et en a retire l'export — la cascade a casse zz-voie5-cleanup en
// plein nettoyage. Copie ICI, dans le fichier propre a ce lot, pour ne plus
// dependre d'un fichier qu'une voie voisine peut reecrire sous nos pieds.
export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

export const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function surLaPorteOuLaBarre(page, o, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      tuiles: document.querySelectorAll(".pw-tile").length,
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session n'est pas vivante" };
    if (etat.nav) return { ok: true, wo: "barre laterale" };
    if (etat.tuiles > 0) return { ok: true, wo: "porte de choix de profil (tuiles)", tuiles: etat.tuiles };
    await o.attendre(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
  return { ok: false, grund: `aucune barre ni porte de profil en ${sekunden}s — dernier ecran lu : « ${dernier} »` };
}

async function choisirTuileParIcone(page, icone) {
  return page.evaluate((ic) => {
    const tuiles = [...document.querySelectorAll(".pw-tile")];
    const t = tuiles.find((b) => (b.querySelector(".pw-ic")?.textContent || "").includes(ic));
    if (!t) return false;
    t.scrollIntoView({ block: "center", behavior: "instant" });
    t.click();
    return true;
  }, icone);
}

async function forcerAllemand(page, o) {
  const change = await page.evaluate(() => {
    const sel = document.querySelector("select.lang-sel");
    if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "de");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "force_de";
  });
  o.mesure("lang_forcee_de", change);
  if (change === "force_de") await o.attendre(600);
}

export async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const etat = await surLaPorteOuLaBarre(page, o);
  o.ok(etat.ok, `${nomSonde} : la session arrive connectee${etat.ok ? ` (${etat.wo})` : ` — ${etat.grund}`}`);
  if (!etat.ok) return false;
  if (etat.wo && etat.wo.includes("tuiles")) {
    const clic = await choisirTuileParIcone(page, "👑");
    o.mesure(`${nomSonde}_tuile_master_icone_clic`, clic);
    let barreVenue = false;
    for (let i = 0; i < 40; i++) {
      barreVenue = await page.evaluate(() => !!document.querySelector(".side-nav"));
      if (barreVenue) break;
      await o.attendre(500);
    }
    o.mesure(`${nomSonde}_barre_venue_apres_tuile`, barreVenue);
  }
  const aProtokoll = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  o.ok(aProtokoll, `${nomSonde} : le role Administrator (groupe PROTOKOLL) est actif au depart${aProtokoll ? "" : " — tuile 👑 introuvable ou role non-master"}`);
  if (aProtokoll) await forcerAllemand(page, o);
  return aProtokoll;
}

export async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

export async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

export async function boiteConfirmer(page, o, cle, wort = null, { bouton = "confirmer" } = {}) {
  await o.attendre(500);
  const presente = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
  });
  o.mesure(`${cle}_boite_texte`, presente);
  if (presente == null) return { ok: false, grund: "aucune boite de confirmation" };
  if (wort) {
    await page.evaluate((w) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, w);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, wort);
    await o.attendre(300);
  }
  const clique = await page.evaluate((veutAnnuler) => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || ""));
    if (veutAnnuler) {
      const ann = btns.find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
      if (!ann) return false;
      ann.click(); return true;
    }
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
    const cible = nonAnnuler[nonAnnuler.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  }, bouton === "annuler");
  await o.attendre(700);
  return { ok: clique, texte: presente };
}

/** Fixe la valeur d'un <input> controle React (setter natif + evenement). */
export const SET_VAL = `(el, v) => {
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, v);
  el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
}`;

// ============================================================
//  06.09.2026 · S75/KONF2 — LE SOL QUI NE POUVAIT PAS SE RENDRE.
//
//  LE FAUX ROUGE, NOMME. La confirmation du 06.09 a rendu ROUGE la moitie
//  « × Stammdaten » de S75 L3 : « bouton de suppression introuvable sur la
//  ligne du temoin (button.edp-del vide), deux tentatives independantes ».
//  Le bouton EST la, sans condition, sur chaque ligne (App.jsx, table
//  MITARBEITER : `<td><button className="edp-del" onClick={()=>del(i)}>`).
//  Ce qui manquait, c'est la LIGNE : les deux tentatives la cherchaient par
//
//      rows.find(tr => (tr.innerText || "").includes(nom))
//
//  et le nom d'un Mitarbeiter vit dans un `<input value={m.name}>`. La
//  valeur d'un champ de saisie n'appartient ni a `innerText` ni a
//  `textContent` : cette recherche ne pouvait JAMAIS tomber sur la table
//  MITARBEITER. Le meme piege avait deja mordu S21 le 05.09 (colonne
//  Sprache lue dans la table STUNDENLÖHNE, la seule qui ecrive le nom en
//  texte) et il y est ECRIT — `_s21-stammdaten-lesen.mjs`, `instantaneStammdaten`,
//  champ `ligneParInput`. Il n'a pas ete relu. Il l'est ici.
//
//  LA GARDE VIENT AVEC. `darfEntfernen` (meme fichier, incident S21 des
//  deux « Bahnarzt-Untersuchung » posees sur un salarie reel) : une sonde
//  ne retire QUE ce qu'elle a elle-meme seme, et cela porte P-KETTE-. Une
//  lecture qui se trompe de ligne lit a cote ; une SUPPRESSION qui se
//  trompe de ligne efface un homme de la maison.
// ============================================================
export async function supprimerMitarbeiterTemoin(page, o, cle, nom) {
  if (!darfEntfernen(nom)) {
    o.mesure(`${cle}_refus_garde`, { nom, motif: "nom sans prefixe P-KETTE — une sonde ne retire que ce qu'elle a seme" });
    o.ok(false, `${cle} : REFUS de la garde — « ${nom} » n'est pas un temoin de sonde, aucune suppression tentee`);
    return { ok: false, grund: "garde" };
  }
  // Le releve : ce que chaque facon de chercher trouve. Les DEUX sont
  // rendues, pour que le prochain mesureur tienne le defaut d'instrument ET
  // sa reparation dans la meme mesure — c'est ce qui ferme un faux rouge.
  const releve = await page.evaluate((k) => {
    const texte = (el) => ((el && el.textContent) || "").replace(/\s+/g, " ").trim();
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const parTexte = lignes.filter((tr) => texte(tr).includes(k)).length;
    const parChamp = lignes.filter((tr) => [...tr.querySelectorAll("input")].some((i) => (i.value || "") === k));
    return {
      lignesTotal: lignes.length,
      trouveesParTexte: parTexte,
      trouveesParChamp: parChamp.length,
      // le bouton est-il la, sur la ligne enfin designee ?
      boutonSurLaLigne: parChamp.length === 1 ? !!parChamp[0].querySelector("button.edp-del") : null,
    };
  }, nom);
  o.mesure(`${cle}_releve`, releve);
  o.ok(releve.trouveesParTexte === 0 && releve.trouveesParChamp === 1,
    `${cle} : la ligne de « ${nom} » est INTROUVABLE par le texte (${releve.trouveesParTexte}) `
    + `et trouvee par la valeur du champ (${releve.trouveesParChamp}) — le nom d'un Mitarbeiter n'est pas du texte`);
  if (releve.trouveesParChamp !== 1) {
    o.ok(false, `${cle} : ${releve.trouveesParChamp} ligne(s) portent « ${nom} » en champ de saisie — ambigu, refus de cliquer`);
    return { ok: false, grund: "ligne ambigue ou absente", releve };
  }
  const clique = await page.evaluate((k) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const r = lignes.find((tr) => [...tr.querySelectorAll("input")].some((i) => (i.value || "") === k));
    const btn = r && r.querySelector("button.edp-del");
    if (!btn) return false;
    btn.click();
    return true;
  }, nom);
  o.mesure(`${cle}_clic`, clique);
  if (!clique) return { ok: false, grund: "bouton absent sur la ligne designee", releve };
  // Le « × » ouvre `frage({ titel:"Mitarbeiter entfernen?", wort:"LÖSCHEN" })` :
  // le clic seul ne supprime rien tant que le mot n'est pas saisi.
  const boite = await boiteConfirmer(page, o, `${cle}_boite`, "LÖSCHEN");
  o.mesure(`${cle}_boite_ok`, boite.ok);
  await o.attendre(900);
  const reste = await page.evaluate((k) => [...document.querySelectorAll("table.tbl tbody tr input")]
    .some((i) => (i.value || "") === k), nom);
  o.mesure(`${cle}_reste`, reste);
  o.ok(!reste, `${cle} : sol rendu — « ${nom} » a disparu de la table MITARBEITER`
    + (reste ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""));
  return { ok: !reste, boite, releve };
}

export { assurerAdministrator, aufDerMaison, klickText };
