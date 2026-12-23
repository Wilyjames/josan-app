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
//      et uk-bett-zeile-*), « ↩ zieht heute aus », « ↺ Auszug zurücknehmen ».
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
import { warten, klick, feld } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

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
    const k = karten.find((c) => n(c.innerText).includes(marker));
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
    const k = karten.find((c) => n(c.innerText).includes(marker));
    if (!k) return { ok: false, grund: `carte « ${marker} » introuvable (${karten.length} carte(s) au total)` };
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
    const da = await page.evaluate((marker) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karten = [...document.querySelectorAll(".uk-karte")];
      const k = karten.find((c) => n(c.innerText).includes(marker));
      return !!(k && k.querySelector('select[data-testid^="uk-bett-"]'));
    }, marker);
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
    const k = karten.find((c) => n(c.innerText).includes(marker));
    if (!k) return { ok: false, grund: `carte « ${marker} » introuvable` };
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
    const k = karten.find((c) => n(c.innerText).includes(marker));
    if (!k) return { gefunden: false, grund: `carte « ${marker} » introuvable` };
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
 *  vaut exactement `monat` (« 2026-07 ») — cellules et boutons visibles. */
export function echeanceLire(page, monat) {
  return page.evaluate((monat) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((tr) => {
      const premiere = tr.querySelector("td");
      return premiere && n(premiere.innerText) === monat;
    });
    if (!row) return { gefunden: false, mois_vus: rows.map((tr) => n((tr.querySelector("td") || {}).innerText)) };
    const tds = [...row.querySelectorAll("td")].map((td) => n(td.innerText));
    const boutons = [...row.querySelectorAll("button")].map((b) => n(b.innerText));
    return { gefunden: true, cellules: tds, boutons };
  }, monat);
}

/** Clique, dans la ligne de l'échéance `monat`, le bouton dont le texte
 *  contient `textTeil` (ex. « erfassen », « korrigieren », « löschen »). */
export function echeanceKlick(page, monat, textTeil) {
  return page.evaluate(({ monat, textTeil }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((tr) => {
      const premiere = tr.querySelector("td");
      return premiere && n(premiere.innerText) === monat;
    });
    if (!row) return { ok: false, grund: `ligne du mois « ${monat} » introuvable` };
    const boutons = [...row.querySelectorAll("button")];
    const b = boutons.find((x) => n(x.innerText).includes(textTeil) && !x.disabled);
    if (!b) return { ok: false, grund: `bouton « ${textTeil} » absent ou désactivé sur « ${monat} » (vus : ${boutons.map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, { monat, textTeil });
}

/** Pose UN séjour d'essai par le formulaire « + einquartieren » de la carte
 *  `hausMarker`, déjà ouverte à l'écran Unterkünfte. Attend le formulaire
 *  (son sélecteur de lit) avant d'y taper — un clic peut tomber pendant une
 *  invalidation de requête voisine, et remplir un formulaire pas encore là
 *  ne remplit rien ; le bouton d'envoi se retente (React peut prendre un
 *  instant à le peindre). `bett` reste optionnel — sans lui, la place
 *  générique choisie par l'app fait l'affaire pour un simple test d'Auszug. */
export async function einquartierenEssai(page, hausMarker, { nom, von, bis = "", bett = "" }) {
  const ouvert = await klickInHaus(page, hausMarker, "einquartieren");
  if (!ouvert.ok) return ouvert;
  const forme = await formulaireOuvertAttendre(page, hausMarker, { secondes: 6 });
  if (!forme) return { ok: false, grund: "le formulaire « + einquartieren » ne s'est pas ouvert (sélecteur de lit absent après 6 s)" };
  await feld(page, "Name (frei", nom);
  await feld(page, "von", von);
  if (bis) await feld(page, "bis", bis);
  const betePose = bett ? await feld(page, "Bett (optional)", bett) : null;
  await warten(400);
  let envoye = { ok: false };
  for (let i = 0; i < 4 && !envoye.ok; i++) {
    envoye = await klickInHaus(page, hausMarker, "Einquartieren", { genau: true });
    if (!envoye.ok) await warten(500);
  }
  if (!envoye.ok) return envoye;
  // 11.09.2026 — LE CLIC N'EST PAS LA PREUVE. `envoye.ok` dit seulement
  // qu'un bouton a été trouvé et cliqué — l'écriture, elle, est un
  // `await unterkunftZuordnen(...)` dont `belegen` ferme le formulaire
  // (`setBeleg(null)`) SEULEMENT après résolution (UnterkunftHaeuser.jsx,
  // la fonction `belegen`). Sous charge (plusieurs Chrome concurrents sur
  // la même machine, mesuré le 11.09 jusqu'à treize), ce délai peut
  // dépasser quelques secondes — le formulaire toujours ouvert après un
  // long moment est le signe le plus sûr qu'il faut attendre encore, pas
  // conclure trop tôt sur un simple clic.
  // 11.09.2026 — 40 s plutôt que 20 : la même charge (jusqu'à vingt Chrome
  // concurrents, mesurée le 11.09) qui ralentit erfassen/korrigieren/löschen
  // ralentit aussi einquartieren, et 20 s s'est révélé insuffisant à
  // plusieurs reprises alors que l'écriture finissait par aboutir.
  const ferme = await formulaireFermeAttendre(page, hausMarker, { secondes: 90 });
  if (!ferme) return { ok: false, grund: "le formulaire est resté ouvert plus de 90 s après l'envoi — l'écriture n'a peut-être pas abouti (charge, ou refus resté dans la boîte)" };
  return { ok: true, betePose };
}

/** L'inverse de `formulaireOuvertAttendre` : attend que le formulaire « +
 *  einquartieren » de la carte `marker` se soit refermé (son sélecteur de
 *  lit disparu) — le signe le plus sûr qu'une soumission a bien abouti,
 *  jamais le seul clic (voir `einquartierenEssai`). */
export async function formulaireFermeAttendre(page, marker, { secondes = 20 } = {}) {
  const fin = Date.now() + secondes * 1000;
  for (;;) {
    const da = await page.evaluate((marker) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karten = [...document.querySelectorAll(".uk-karte")];
      const k = karten.find((c) => n(c.innerText).includes(marker));
      return !!(k && k.querySelector('select[data-testid^="uk-bett-"]'));
    }, marker);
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
export async function vertragSicherstellen(page, o, { hausMarker, partner, von, betrag }) {
  const deja = await page.evaluate((partner) => document.body.innerText.includes(partner), partner);
  if (deja) { o.mesure("uk_vertrag_deja_present", { partner }); return { cree: false, present: true }; }
  await feld(page, "Unterkunft", hausMarker);
  await feld(page, "Vertragspartner", partner);
  await feld(page, "von", von);
  await feld(page, "Miete", String(betrag));
  await warten(300);
  const clique = await klick(page, "Anlegen", { tag: ".btn-prim" });
  if (!clique) return { cree: false, present: false, grund: "bouton « Anlegen » introuvable" };
  let present = false;
  for (let i = 0; i < 16 && !present; i++) {
    await warten(500);
    present = await page.evaluate((partner) => document.body.innerText.includes(partner), partner);
  }
  return { cree: present, present };
}

/** Assure que le plan d'échéances de CE Vertrag couvre le mois courant
 *  (idempotent, décrit par l'écran lui-même : « bereits vorhandene bleiben
 *  unangetastet »). Rend true si le bouton a répondu par un toast. */
/** Les mois (colonne « Monat », première cellule) actuellement rendus,
 *  toutes lignes d'échéancier confondues. */
const moisRendus = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("table.tbl tbody tr")]
    .map((tr) => n((tr.querySelector("td") || {}).innerText));
});

/** Assure que CHAQUE mois de `moisRequis` a son échéance rendue — jamais
 *  seulement « le tableau a au moins une ligne » (n°11.09 : un lancement
 *  interrompu à mi-génération — 317 s, écluse orpheline reprise — avait
 *  posé 07/08/10 mais pas 09, et « au moins une ligne » validait quand
 *  même le plan : le mois manquant restait manquant pour toujours, aucun
 *  geste ne le régénérait). Si l'un manque, on (re)clique — l'écran promet
 *  l'idempotence (« bereits vorhandene bleiben unangetastet »). */
export async function planSicherstellen(page, o, moisRequis = []) {
  const manque = (mois) => {
    if (!moisRequis.length) return mois.length === 0;
    return moisRequis.some((m) => !mois.includes(m));
  };
  let mois = await moisRendus(page);
  if (!manque(mois)) { o.mesure("uk_zahlungsplan_deja_la", mois); return true; }
  const ok = await klick(page, "Zahlungsplan bis heute", { tag: ".btn-ghost" });
  if (!ok) return false;
  const toasts = await toastsAttendre(page, 5);
  o.mesure("uk_zahlungsplan_toast", toasts);
  // Le clic n'est pas la preuve (même leçon que `frageValider` : sous
  // charge, l'écriture peut prendre plusieurs secondes de plus que le
  // toast). On attend que TOUS les mois requis apparaissent vraiment.
  const fin = Date.now() + 20000;
  for (;;) {
    mois = await moisRendus(page);
    if (!manque(mois)) return true;
    if (Date.now() > fin) { o.mesure("uk_zahlungsplan_jamais_rendu", mois); return false; }
    await warten(500);
  }
}
