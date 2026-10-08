// ============================================================
//  VT2609 · CE QUE LES RECETTES rz-uk-*/rz-ma-uk-* PARTAGENT — le module
//  LOGEMENTS (Unterkunft), 11.09.2026.
//
//  Le compte joueur (profil-vt2609-unterkunft, ou un profil-vt2609-mNN pour
//  le signalement côté salarié) porte déjà le bon rôle : jamais de bascule
//  vers « Administrator » ici (copié sur `rz-ks-freigabe.schirm.mjs`).
//
//  Sélecteurs lus dans le code, jamais devinés :
//    · UnterkunftBereich.jsx  — le cockpit à quatre segments (.seg2.wide)
//    · UnterkunftHaeuser.jsx  — les maisons (.uk-karte), le formulaire
//      « + einquartieren » (minuscule au déclencheur, « Einquartieren »
//      au bouton d'envoi — deux graphies distinctes, jamais un défaut de
//      cette recette), les lignes de séjour (data-testid uk-haus-zeile-*
//      et uk-bett-zeile-*), « ↩ auszieht heute », « ↺ Auszug zurücknehmen ».
//    · UnterkunftVertraege.jsx — Verträge & Zahlungen : « Anlegen », « 📅
//      Zahlungsplan bis heute », puis par échéance « 💶 erfassen », « ✎
//      Betrag korrigieren », « 🗑 löschen ».
//    · UnterkunftUebersicht.jsx — la tuile « Leerstand (bezahlt, unbewohnt) ».
//    · App.jsx (MaUnterkunftPanel) — côté salarié, section pictogramme 🏠,
//      bouton « ⚠ Problem melden » : jamais un mot allemand ici, quinze
//      langues cohabitent sur les comptes m01…m15 (generieren.mjs).
//    · Bestaetigen.jsx — la boîte de la maison : .modal-bg .modal.frage-box,
//      champ .frage-voll, bouton button.btn-prim (désactivé tant que le
//      Pflicht n'est pas rempli).
// ============================================================
import { warten, klick } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
// AUDIT DU 09.10.2026 (lot 9, reporté du lot 7). Le lot 7 a écrit la bonne
// façon dans `_rz-lot7-gemeinsam.mjs` (carte par `.uk-name`, formulaire visé
// lui-même, étiquettes exactes, liste de la maison, échéances lues dans la
// carte du CONTRAT). Les helpers d'ici gardent leurs signatures et leurs
// retours, et passent par cette façon au lieu d'en tenir une seconde.
import {
  einquartierenL3, vertragSicherstellenL3, echeanceLireL3, echeanceKlickL3, planSicherstellenL3, knopfIn,
} from "./_rz-lot7-gemeinsam.mjs";

// ------------------------------------------------------------
//  LA CARTE D'UNE MAISON SE RECONNAÎT PAR SON NOM, JAMAIS PAR TOUT SON
//  TEXTE (audit du lot 9, reporté du lot 7). `.uk-name` porte « 🏠 <nom> »
//  (UnterkunftHaeuser.jsx l.384). Le texte entier d'une AUTRE carte porte
//  souvent le même marqueur (« ⚠ auch VT2609-U01 », un séjour en conflit) :
//  `c.innerText.includes(marker)` rendait la première carte qui le
//  mentionne, pas la maison. Chaque helper ci-dessous cherche la carte par
//  `.uk-name` (la même ligne dans chaque `page.evaluate`, qui ne peut rien
//  importer).
// ------------------------------------------------------------
/** Le lit du formulaire « + einquartieren » : le BOUTON de la JosanWahl
 *  (`.jw-knopf`), ou un `<select>`, jamais `[data-testid^="uk-bett-"]` seul,
 *  que la cellule `uk-bett-zeile-<id>` de chaque séjour porte aussi. */
const BETT_WAHL = '.jw-knopf[data-testid^="uk-bett-"], select[data-testid^="uk-bett-"]';

// ------------------------------------------------------------
//  Le Vertrag d'essai partagé par les quatre recettes rz-uk-vertrag-
//  zahlung-* et rz-uk-monatssperre : UNE seule création (idempotente,
//  `vertragSicherstellen`), quatre échéances distinctes (von = 2026-07-01,
//  plan jusqu'au mois courant du jour de campagne 2026-10-06 → 07,08,09,10).
//  VT2609-U01 Mannheim, marqueur de partenaire clairement nommé « TEST ».
// ------------------------------------------------------------
export const UK_ZAHLUNG_HAUS = "VT2609-U01";
export const UK_ZAHLUNG_PARTNER = "VT2609-TEST Vertrag Campagne";
export const UK_ZAHLUNG_VON = "2026-07-01";
export const UK_ZAHLUNG_MIETE = 800;
export const UK_MOIS_VOLL = "2026-07";
export const UK_MOIS_TEIL = "2026-08";
export const UK_MOIS_SEPTEMBRE = "2026-09";
export const UK_MOIS_LOESCHEN = "2026-10";

/** Session connectée (le rôle du profil Chrome joué), sans forcer
 *  Administrator — ce compte dédié ne le porte pas. */
export async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

/** Atteint l'écran Unterkunft (groupe « UNTERKUNFT & FAHRTEN », entrée
 *  « Unterkunft », I.box dans App.jsx/NAVG) puis, si demandé, un des quatre
 *  segments du cockpit (📊 Übersicht · 🏠 Unterkünfte · 🏗 Baustellen ·
 *  📄 Verträge & Zahlungen — UnterkunftBereich.jsx l.104-107). */
export async function zuUnterkunft(page, o, segment = null) {
  const nav = await naviZu(page, o, "UNTERKUNFT", "Unterkunft");
  o.ok(nav.ok, `écran Unterkunft atteint${nav.ok ? "" : " — " + nav.grund}`);
  if (!nav.ok) return false;
  await warten(1200);
  if (segment) {
    const ok = await klick(page, segment, { tag: ".seg2.wide button" });
    if (!ok) return { ok: false, grund: `segment « ${segment} » introuvable dans .seg2.wide` };
    await warten(900);
  }
  return true;
}

/** Le texte (et la présence) de la carte `.uk-karte` qui porte `marker`
 *  (le nom du logement, ex. « VT2609-U01 »). */
export function hausKarteInfo(page, marker) {
  return page.evaluate((marker) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-karte")];
    const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
    return k
      ? { gefunden: true, texte: n(k.innerText).slice(0, 700) }
      : { gefunden: false, cartes_vues: karten.length };
  }, marker);
}

/** Clique le premier bouton (ou `tagSel`) dont le texte contient `textTeil`,
 *  À L'INTÉRIEUR de la carte `.uk-karte` qui porte `marker`. Jamais un index
 *  gardé d'un appel à l'autre (les cartes peuvent se retrier) : on retrouve
 *  la carte par son CONTENU à chaque geste, comme `rz-ks-freigabe`. */
export function klickInHaus(page, marker, textTeil, { tagSel = "button", genau = false } = {}) {
  return page.evaluate(({ marker, textTeil, tagSel, genau }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-karte")];
    const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
    if (!k) return { ok: false, grund: `carte dont le nom porte « ${marker} » introuvable (${karten.length} carte(s) au total)` };
    const tous = [...k.querySelectorAll(tagSel)];
    const cibles = tous.filter((b) => {
      const t = n(b.innerText);
      if (!t) return false;
      if (genau ? t !== textTeil : !t.includes(textTeil)) return false;
      if (b.disabled || b.getAttribute("aria-disabled") === "true") return false;
      return true;
    });
    cibles.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    const b = cibles[0];
    if (!b) return { ok: false, grund: `bouton « ${textTeil} » absent dans la carte « ${marker} » (vus : ${tous.map((x) => n(x.innerText)).filter(Boolean).slice(0, 20).join(" | ") || "aucun"})` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, { marker, textTeil, tagSel, genau });
}

/** Attend que le formulaire « + einquartieren » soit bien OUVERT dans la
 *  carte `marker` (son sélecteur de lit, data-testid="uk-bett-<id>", rendu)
 *  avant d'y taper quoi que ce soit — un clic peut avoir touché la carte au
 *  moment où React la reconstruisait (invalidation d'une écriture voisine),
 *  et remplir un formulaire qui n'existe pas encore ne remplit rien. */
export async function formulaireOuvertAttendre(page, marker, { secondes = 6 } = {}) {
  const fin = Date.now() + secondes * 1000;
  for (;;) {
    const da = await page.evaluate(({ marker, sel }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karten = [...document.querySelectorAll(".uk-karte")];
      const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
      return !!(k && k.querySelector(sel));
    }, { marker, sel: BETT_WAHL });
    if (da) return true;
    if (Date.now() > fin) return false;
    await warten(300);
  }
}

/** Clique, DANS LA LIGNE (tr) de la carte `marker` qui porte `personMarker`,
 *  le bouton dont le texte contient `textTeil` — jamais « n'importe quel
 *  bouton de la carte » (klickInHaus), qui viserait la mauvaise ligne dès
 *  que plusieurs séjours du même nom coexistent (essais rejoués). Plusieurs
 *  lignes peuvent partager ce nom à des états différents : on préfère
 *  celle qui porte ENCORE le bouton demandé, jamais un index gardé. */
export function klickEnLigne(page, marker, personMarker, textTeil) {
  return page.evaluate(({ marker, personMarker, textTeil }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-karte")];
    const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
    if (!k) return { ok: false, grund: `carte dont le nom porte « ${marker} » introuvable` };
    const rows = [...k.querySelectorAll("tr")].filter((tr) => n(tr.innerText).includes(personMarker));
    if (!rows.length) return { ok: false, grund: `aucune ligne « ${personMarker} » dans la carte « ${marker} »` };
    const candidats = rows
      .map((tr) => ({ tr, btn: [...tr.querySelectorAll("button")].find((b) => n(b.innerText).includes(textTeil) && !b.disabled) }))
      .filter((x) => x.btn);
    if (!candidats.length) {
      const boutonsVus = rows.flatMap((tr) => [...tr.querySelectorAll("button")].map((b) => n(b.innerText)));
      return { ok: false, grund: `aucune des ${rows.length} ligne(s) « ${personMarker} » ne porte un bouton « ${textTeil} » (vus : ${boutonsVus.join(" | ") || "aucun"})` };
    }
    // 11.09.2026 — plusieurs lignes du même nom (essais rejoués le même
    // jour) : `belegen` APPEND toujours en fin de tableau (repository.js,
    // « belegungen: [...(u.belegungen||[]), b] »), donc la DERNIÈRE ligne du
    // nom dans le document est la plus récemment posée — celle que CE geste
    // vient d'écrire, jamais la première trouvée (qui daterait d'un essai
    // précédent resté dans le monde).
    const choisi = candidats[candidats.length - 1];
    choisi.btn.scrollIntoView({ block: "center", behavior: "instant" });
    choisi.btn.click();
    return { ok: true, lignes_candidates: rows.length };
  }, { marker, personMarker, textTeil });
}

/** Les lignes de séjour (tr) de la carte `marker` dont le texte contient
 *  `personMarker` — pour lire un badge de conflit (⚠ … doppelt) après coup. */
export function zeilenInHaus(page, marker, personMarker) {
  return page.evaluate(({ marker, personMarker }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karten = [...document.querySelectorAll(".uk-karte")];
    const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
    if (!k) return { gefunden: false, grund: `carte dont le nom porte « ${marker} » introuvable` };
    const rows = [...k.querySelectorAll("tr")].filter((tr) => n(tr.innerText).includes(personMarker));
    return { gefunden: rows.length > 0, lignes: rows.map((tr) => n(tr.innerText).slice(0, 300)) };
  }, { marker, personMarker });
}

/** Remplit (si `valeur` est fourni) le champ `.frage-voll` de la boîte de la
 *  maison actuellement ouverte, puis valide par `button.btn-prim`, et
 *  ATTEND QUE LA BOÎTE SE REFERME avant de rendre `ok:true` — le clic n'est
 *  pas la preuve (11.09.2026, mesuré sous charge : jusqu'à vingt Chrome
 *  concurrents sur la même machine) : la boîte reste montée tant que son
 *  `await unterkunftRepository...` n'a pas résolu (Bestaetigen.jsx ne se
 *  démonte qu'une fois `onOk` traité par l'appelant), et ce délai peut
 *  dépasser largement l'instant du clic. Rend `{ da, ok, grund?, titel? }` —
 *  jamais un devinage : `da:false` si aucune boîte n'apparaît en `secondes`,
 *  `ok:false` si elle ne se referme pas dans ce même budget. Modelé sur
 *  `confirmer()` de rz-stat-position-loeschen.schirm.mjs, complété du
 *  constat du 11.09. */
export async function frageValider(page, valeur, { secondes = 8, fermetureSecondes = 20 } = {}) {
  const fin = Date.now() + secondes * 1000;
  let clique = null;
  for (;;) {
    // 11.09.2026 — LA SAISIE ET LE CLIC SONT DEUX PAS, PAS UN : poser la
    // valeur (dispatch input/change) PUIS cliquer dans le MÊME
    // `page.evaluate` ne laisse jamais la boucle d'événements du navigateur
    // vraiment tourner entre les deux — React peut ne pas avoir fini de
    // committer l'état avant que le clic ne lise `freitext` par sa propre
    // fermeture. Mesuré sur `korrigieren` (deux boîtes) : le champ gardait
    // sa valeur PRÉ-REMPLIE (le montant déjà versé) après le clic — et
    // `unterkunftZahlungRepository.korrigieren` traite alors la correction
    // comme un NON-GESTE (« betragIst === z.betragIst » → aucune écriture,
    // aucune trace, AUCUNE erreur : rien ne le disait). Un vrai `await`
    // entre les deux — la boucle d'événements tourne pour de bon — coûte
    // 250 ms et lève le doute.
    const pose = await page.evaluate((valeur) => {
      const boite = document.querySelector(".modal-bg .modal.frage-box");
      if (!boite) return { da: false };
      const champ = boite.querySelector(".frage-voll");
      if (champ && valeur != null) {
        const proto = champ.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, String(valeur));
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { da: true, valeurPosee: champ ? champ.value : null };
    }, valeur);
    if (!pose.da) {
      if (Date.now() > fin) return { da: false, ok: false, grund: `aucune boîte de confirmation en ${secondes} s` };
      await warten(400);
      continue;
    }
    if (valeur != null) await warten(250);
    const r = await page.evaluate((valeurAttendue) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box");
      if (!boite) return { da: false };
      const champ = boite.querySelector(".frage-voll");
      const titel = n((boite.querySelector(".modal-h b") || {}).innerText);
      // Le champ a-t-il vraiment gardé la valeur posée ? Un React qui
      // n'a pas (encore) committé la rejette parfois à la valeur d'avant
      // au moindre re-rendu — on la repose une dernière fois ici.
      if (champ && valeurAttendue != null && champ.value !== String(valeurAttendue)) {
        const proto = champ.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(champ, String(valeurAttendue));
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const bouton = boite.querySelector(".m-actions button.btn-prim");
      if (!bouton) return { da: true, ok: false, titel, grund: "aucun bouton de validation dans la boîte" };
      if (bouton.disabled) return { da: true, ok: false, titel, grund: "validation désactivée (champ obligatoire encore vide ?)" };
      bouton.scrollIntoView({ block: "center", behavior: "instant" });
      bouton.click();
      return { da: true, ok: true, titel, valeurFinale: champ ? champ.value : null };
    }, valeur);
    if (r.da) { clique = r; break; }
    if (Date.now() > fin) return { da: false, ok: false, grund: `aucune boîte de confirmation en ${secondes} s` };
    await warten(400);
  }
  if (!clique.ok) return clique;
  // 11.09.2026 — UNE CHAÎNE DE DEUX BOÎTES (korrigieren : « Weiter » puis le
  // motif) ouvre la SECONDE dans le même souffle, sans jamais laisser
  // « aucune boîte » un seul passage — guetter « .frage-box a disparu » se
  // bloquait donc 20 s pour rien (une VRAIE boîte suivante prise pour une
  // ancienne restée ouverte). Le bon constat : CETTE boîte-ci (son TITRE)
  // n'est plus celle qui s'affiche — qu'une autre l'ait remplacée ou qu'il
  // n'y en ait plus du tout revient au même : la question posée est faite.
  const finFermeture = Date.now() + fermetureSecondes * 1000;
  for (;;) {
    const memeLa = await page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box");
      if (!boite) return false;
      return n((boite.querySelector(".modal-h b") || {}).innerText) === titel;
    }, clique.titel);
    if (!memeLa) {
      // ============================================================
      //  13.09.2026 — LA BOITE SE FERME, L'ECRITURE ECHOUE, ET PERSONNE NE
      //  LIT LE REFUS.
      //
      //  Trois pas de la famille `unterkunft` du 06.10 rendaient « apres
      //  rechargement, l'echeance ne relit pas Bezahlt » — et l'echeance etait
      //  restee « ÜBERFÄLLIG » avec Ist « — », son bouton « 💶 erfassen »
      //  toujours la. Rien n'avait donc ete ecrit. Mais `frageValider` ne
      //  regardait QUE la fermeture de la boite : or `frage.js` resout des
      //  `onOk`, AVANT que le depot ait rendu la main. Une boite qui se ferme
      //  ne prouve aucune ecriture, et le refus partait en toast que nul ne
      //  relevait. Le verdict accusait alors la RELECTURE d'un echec
      //  d'ECRITURE, sans permettre de distinguer les deux — la meme forme que
      //  la Klärung du lnb le matin meme.
      //
      //  On releve donc ce que la porte a REPONDU. On ne juge pas ici : un
      //  toast peut etre un accuse de reception comme un refus. On le rapporte,
      //  et l'appelant en fait ce qu'il veut.
      // ============================================================
      const toasts = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
        .map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean)).catch(() => []);
      return toasts.length ? { ...clique, toasts } : clique;
    }
    if (Date.now() > finFermeture) return { ...clique, ok: false, grund: `la boîte « ${clique.titel} » est restée ouverte plus de ${fermetureSecondes} s après validation — l'écriture n'a peut-être pas abouti (charge)` };
    await warten(400);
  }
}

/** Ferme une boîte de la maison sans rien valider (bouton « × » ou
 *  Abbrechen) — utile quand un premier essai a échoué et qu'on veut
 *  repartir propre avant de réessayer. Best-effort. */
export async function frageFermer(page) {
  return page.evaluate(() => {
    const boite = document.querySelector(".modal-bg .modal.frage-box");
    if (!boite) return false;
    const x = boite.querySelector(".m-x") || boite.querySelector(".m-actions .btn-ghost");
    if (!x) return false;
    x.click();
    return true;
  });
}

/** Les toasts actuellement affichés (data-testid="toast"), avec leur type
 *  (data-typ : "", "warn", "err"). Le plus récent est en fin de tableau. */
export function toastsLesen(page) {
  return page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
    .map((t) => ({ typ: t.dataset.typ || "", texte: (t.textContent || "").trim() })));
}

/** Attend jusqu'à `secondes` qu'au moins un toast apparaisse, puis rend la
 *  liste lue à cet instant (peut être vide si rien n'est jamais apparu).
 *  Best-effort, rapide : pour une décision qui DÉPEND du type exact du
 *  toast (un refus, par exemple), préférer `toastsAttendreComplet`. */
export async function toastsAttendre(page, secondes = 6) {
  const fin = Date.now() + secondes * 1000;
  for (;;) {
    const l = await toastsLesen(page);
    if (l.length) return l;
    if (Date.now() > fin) return [];
    await warten(300);
  }
}

/** Guette pendant TOUTE la fenêtre `secondes` et rend l'UNION de tous les
 *  toasts vus (jamais le seul premier instantané) : un toast d'une action
 *  précédente peut encore traîner (S98, « le toast dure 2,6 s ») pendant
 *  qu'un NOUVEAU toast — parfois un refus arrivé après coup
 *  (monatSperrePruefen) — met un instant à apparaître sous charge
 *  (plusieurs Chrome concurrents sur la même machine, mesuré le 11.09 :
 *  jusqu'à treize). Réservée aux gestes dont le verdict DÉPEND du type
 *  exact d'un toast (refus vs succès) — plus lente par construction
 *  (n'écourte jamais), donc pas le choix par défaut. */
export async function toastsAttendreComplet(page, secondes = 8) {
  const fin = Date.now() + secondes * 1000;
  const vus = new Map();
  for (;;) {
    const l = await toastsLesen(page);
    for (const t of l) vus.set(t.typ + "|" + t.texte, t);
    if (Date.now() > fin) break;
    await warten(300);
  }
  return [...vus.values()];
}

/** La ligne d'une échéance (Verträge & Zahlungen) dont la cellule « Monat »
 *  vaut exactement `monat` (« 2026-07 ») : cellules et boutons visibles.
 *
 *  Audit du lot 9 : la ligne se lisait dans le PREMIER `table.tbl` de
 *  l'écran, quel que soit son contrat ; un autre contrat a ses propres mois
 *  2026-07, 2026-08, et « 🗑 löschen » sur la mauvaise carte retirerait une
 *  échéance réelle. Elle se lit maintenant dans la carte du contrat
 *  `partner` (par défaut celui des essais, UK_ZAHLUNG_PARTNER), par
 *  `echeanceLireL3` du lot 7. La forme du retour est gardée et s'enrichit
 *  (`vertrag`, `stand`, `grund`). */
export async function echeanceLire(page, monat, { partner = UK_ZAHLUNG_PARTNER } = {}) {
  return echeanceLireL3(page, partner, monat);
}

/** Clique, dans la ligne de l'échéance `monat` du contrat `partner`, le
 *  bouton ACTIF dont le texte contient `textTeil` (ex. « erfassen »,
 *  « korrigieren », « löschen »). */
export async function echeanceKlick(page, monat, textTeil, { partner = UK_ZAHLUNG_PARTNER } = {}) {
  return echeanceKlickL3(page, partner, monat, textTeil);
}

/** Pose UN séjour d'essai par le formulaire « + einquartieren » de la carte
 *  `hausMarker`, déjà ouverte à l'écran Unterkünfte. Attend le formulaire
 *  (son sélecteur de lit) avant d'y taper — un clic peut tomber pendant une
 *  invalidation de requête voisine, et remplir un formulaire pas encore là
 *  ne remplit rien ; le bouton d'envoi se retente (React peut prendre un
 *  instant à le peindre). `bett` reste optionnel — sans lui, la place
 *  générique choisie par l'app fait l'affaire pour un simple test d'Auszug. */
//
// AUDIT DU 09.10.2026 (lot 9, reporté du lot 7). Trois fautes : la carte
// reconnue sur tout son texte ; « von » et « bis » posés par `feld()` en
// SOUS-CHAÎNE (« von » attrapait « Vertrag von » quand « ✏️ Ändern » était
// ouvert dans la même carte) ; et le lit, une JosanWahl, posé par `feld()`,
// qui ne la voyait pas : les séjours partaient SANS lit. Le geste passe par
// `einquartierenL3` du lot 7 : le formulaire LUI-MÊME (la grille qui porte
// « Einquartieren »), les étiquettes exactes, le lit par la liste de la
// maison, les quatre valeurs RELUES avant l'envoi, et la fermeture attendue
// 90 s (11.09 : le clic n'est pas la preuve ; `belegen` ne referme le
// formulaire qu'après l'écriture, et sous la charge de vingt Chrome 20 s
// ne suffisaient pas). `o` (facultatif, en quatrième argument) reçoit la
// mesure du lit. La forme du retour est gardée : `{ ok, betePose }` ou
// `{ ok:false, grund }`.
export async function einquartierenEssai(page, hausMarker, { nom, von, bis = "", bett = "" }, o = null) {
  return einquartierenL3(page, o, hausMarker, { nom, von, bis, bett });
}

/** L'inverse de `formulaireOuvertAttendre` : attend que le formulaire « +
 *  einquartieren » de la carte `marker` se soit refermé (son sélecteur de
 *  lit disparu) — le signe le plus sûr qu'une soumission a bien abouti,
 *  jamais le seul clic (voir `einquartierenEssai`). */
export async function formulaireFermeAttendre(page, marker, { secondes = 20 } = {}) {
  const fin = Date.now() + secondes * 1000;
  for (;;) {
    const da = await page.evaluate(({ marker, sel }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karten = [...document.querySelectorAll(".uk-karte")];
      const k = karten.find((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
      return !!(k && k.querySelector(sel));
    }, { marker, sel: BETT_WAHL });
    if (!da) return true;
    if (Date.now() > fin) return false;
    await warten(400);
  }
}

/** « 2026-09-30 » → « 30.09.2026 » — DatumFeld (components/DatumFeld.jsx)
 *  peint la date à l'allemande (jour.mois.année) par-dessus le champ natif ;
 *  l'ISO du geste ne se relit donc JAMAIS telle quelle à l'écran. */
export const datumDe = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso || "");
};

/** Raccourci : atteint Unterkunft puis le segment « Verträge & Zahlungen ». */
export async function zuVertraege(page, o) {
  return zuUnterkunft(page, o, "Verträge & Zahlungen");
}

/** Assure qu'un Vertrag de test existe pour la maison `hausMarker`, avec le
 *  partenaire `partner` (marqueur unique de nos essais de campagne) — le
 *  crée s'il manque, ne le recrée jamais s'il est déjà là (idempotent :
 *  plusieurs recettes séparées, plusieurs lancements de Chrome, doivent
 *  pouvoir le retrouver sans le dupliquer). Suppose qu'on est déjà sur le
 *  segment « Verträge & Zahlungen ». Rend { cree, present }. */
//
// AUDIT DU 09.10.2026 (lot 9, reporté du lot 7). Le contrat se disait
// présent dès que son partenaire paraissait QUELQUE PART dans la page (un
// contrat « beendet » au même nom suffisait), et sa création passait par
// `feld("Unterkunft", …)` sur une JosanWahl, que `feld` ne savait pas poser.
// Le geste passe par `vertragSicherstellenL3` : la carte ACTIVE du contrat
// par son `.uk-name`, la liste « Unterkunft » par la maison (`_hauswahl`),
// les champs par leur étiquette exacte, et la relecture de la carte.
export async function vertragSicherstellen(page, o, { hausMarker, partner, von, betrag }) {
  return vertragSicherstellenL3(page, o, { hausMarker, partner, von, betrag });
}

/** Assure que CHAQUE mois de `moisRequis` a son échéance rendue DANS LA
 *  CARTE DU CONTRAT `partner` (par défaut celui des essais), jamais
 *  seulement « le tableau a au moins une ligne » (n°11.09 : un lancement
 *  interrompu à mi-génération avait posé 07/08/10 mais pas 09).
 *
 *  AUDIT DU 09.10.2026 (lot 9, reporté du lot 7). Deux fautes. Les mois se
 *  lisaient dans TOUS les `table.tbl` de l'écran (le mois d'un autre contrat
 *  passait pour celui-ci). Et les recettes passaient les QUATRE mois, et le
 *  plan était exigé en bloc : un seul mois clos (Monatssperre) qui refuse sa
 *  génération bloquait toutes les recettes, même celles qui jouent sur un
 *  autre mois. Chaque mois est maintenant assuré SEUL, par
 *  `planSicherstellenL3` dans la carte du contrat ; le refus d'un mois est
 *  mesuré (`uk_zahlungsplan_mois`) et n'empêche pas d'assurer les autres.
 *  Le retour reste un booléen : vrai si tous les mois demandés sont là.
 *  Une recette ne demande donc que LE mois qu'elle joue. */
export async function planSicherstellen(page, o, moisRequis = [], { partner = UK_ZAHLUNG_PARTNER } = {}) {
  const liste = moisRequis.length ? moisRequis : [];
  if (!liste.length) {
    // Sans mois nommé : au moins une échéance dans la carte du contrat.
    const e = await echeanceLireL3(page, partner, "__aucun__");
    const vus = (e && e.mois_vus) || [];
    if (vus.length) { o.mesure("uk_zahlungsplan_deja_la", vus); return true; }
    if (!e.vertrag) { o.mesure("uk_zahlungsplan_mois", { partner, grund: e.grund }); return false; }
    // Le bouton de CETTE carte (marquée par `echeanceLireL3`), jamais le
    // premier « Zahlungsplan » de l'écran.
    const k = await knopfIn(page, '[data-sonde="lot7-vertrag"]', "Zahlungsplan bis heute");
    if (!k.ok) { o.mesure("uk_zahlungsplan_mois", { partner, grund: k.grund }); return false; }
    const toasts = await toastsAttendre(page, 5);
    o.mesure("uk_zahlungsplan_toast", toasts);
    const fin = Date.now() + 20000;
    for (;;) {
      const e2 = await echeanceLireL3(page, partner, "__aucun__");
      if (((e2 && e2.mois_vus) || []).length) return true;
      if (Date.now() > fin) { o.mesure("uk_zahlungsplan_jamais_rendu", e2); return false; }
      await warten(500);
    }
  }
  const verdikte = {};
  for (const m of liste) {
    const r = await planSicherstellenL3(page, o, partner, m, toastsLesen);
    verdikte[m] = r.ok ? true : (r.grund || false);
  }
  o.mesure("uk_zahlungsplan_mois", { partner, verdikte });
  return Object.values(verdikte).every((v) => v === true);
}
