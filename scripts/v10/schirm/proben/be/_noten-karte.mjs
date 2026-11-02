// ============================================================
//  BLOC BE · gf · LES DEUX LECTURES DE L ECRAN « Notation & Stellungnahme » :
//  LA CARTE D UN HOMME DANS NOTEN-ÜBERSICHT, ET SON « ✎ Bearbeiten »
//  (chefin-note-korrektur).
//
//  CE QUE LE TOUR 5 A MESURE (24.09, 02:30 UTC), ET RIEN DE PLUS. La porte
//  s ouvrait (« BE-GF2 · Schuldfrage » rouge, -5, M01 Jonas Weber),
//  `postenLesen` lisait sur la carte de M01 « ✎ Bearbeiten (1) », et le clic
//  — UN SEUL, la boucle de dix essais de 97952b08 n a ete ecrite qu a 04:08
//  UTC, APRES ce tour, et n a jamais tourne — rendait « bouton absent ou
//  desactive » avec `boutons: []`.
//
//  ET CE QUI S EN DEDUIT, SANS MESURE SUPPLEMENTAIRE. Retenter n y aurait
//  rien change, parce que la designation fautive est DETERMINISTE :
//  `knopfInKarte` (gf-2.mjs l.667) prend « la premiere `.st-liste .kf-item`
//  DU DOCUMENT dont le texte CONTIENT le nom ». Or StellungnahmeBereich.jsx
//  rend STELLUNGNAHMEN (l.747) AVANT NOTEN-ÜBERSICHT (l.822), les deux avec
//  la classe `.st-liste`, et la carte d une affaire NOMME l homme dans sa
//  SchuldZeile (`👤 <b>{name}</b>`, l.323). La porte de ce geste pose
//  justement une affaire qui nomme M01 : tant qu elle est ouverte, le `find`
//  tombe TOUJOURS sur elle, et elle ne porte aucun `.noten-posten` — d ou
//  `boutons: []`. (La troisieme liste `.st-liste`, « Notenpunkt
//  vorgeschlagen » l.802, ne piege rien : `VorschlagZeile` rend un
//  `.kf-item-z` (l.542), jamais un `.kf-item`.)
//
//  LA DESIGNATION QUI TIENT est celle que le reste du geste emploie deja
//  (`postenLesen` l.1542, le motif l.1711, le clic de reprise l.1728) : le
//  titre `.kf-item-t` EGAL au nom — et, en plus, DANS la section
//  NOTEN-ÜBERSICHT. Le bouton est pris par son glyphe « ✎ » (NotenPosten,
//  StellungnahmeBereich.jsx l.440-443 : `.noten-posten` › `button.linkbtn`),
//  jamais par le mot traduit, et jamais par « Abbrechen » qui porte la meme
//  classe quand le bloc est deja ouvert (l.448).
//
//  CES DEUX FONCTIONS S EXECUTENT DANS LA PAGE (`page.evaluate(fn, arg)`) :
//  elles ne referencent RIEN hors d elles-memes. Elles vivent ici, et pas en
//  ligne dans le lot, pour etre MESURABLES hors navigateur — le banc
//  src/__tests__/v10.be-gf-note-korrektur.test.jsx les joue contre l ecran
//  exact du tour 5, avec un temoin qui rejoue l ancienne designation et la
//  voit tomber sur l affaire.
// ============================================================

/** L etat de NOTEN-ÜBERSICHT : la carte que le geste va jouer, la preuve que
 *  la porte de retour existe pour ce profil, et la porte du PREMIER point.
 *
 *  `ziel` (le nom d un homme, ou null) : derriere la porte de la Schuldfrage,
 *  l enveloppe nomme l homme qu elle vient de noter et SEULE sa carte compte.
 *  Sans lui — quand une carte « ✎ » existait deja — on garde la regle d avant :
 *  la premiere carte qui porte les boutons de notation.
 *
 *  Rend { bereit, da, name, ziel, korrekturTor, saat, grund }. */
export function notenUebersichtLesen(ziel) {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const secs = [...document.querySelectorAll("section.sec")];
  const sec = secs.find((s) => /NOTEN-ÜBERSICHT/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
  // `StellungnahmeBereich` rend un SQUELETTE tant que le module charge
  // (l.715, `if (no.laedt) return <NotationSkelett/>`) : conclure « aucune
  // carte » la-dessus serait accuser l'app d'un ecran pas encore rendu.
  if (!sec) {
    return { bereit: false, da: false, ziel: ziel || null,
      skelett: !!document.querySelector(".skel-lade, .skel"),
      sektionen: [...document.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 8),
      grund: "aucune section « NOTEN-ÜBERSICHT » sur l'ecran" };
  }
  const karten = [...sec.querySelectorAll(".st-liste .kf-item")];
  const titel = (x) => n((x.querySelector(".kf-item-t") || {}).innerText || "");
  const k = karten.find((x) => x.querySelector(".kf-lt-akt.st-akt button:not(.jw-knopf)")
    && (!ziel || titel(x) === ziel));
  const tor = sec.querySelector(".ma-ohne-note");
  const sel = tor && tor.querySelector("select");
  // AUDIT DU 08.10.2026 (lot 1) : le choix du premier Mitarbeiter est une
  // JosanWahl (StellungnahmeBereich.jsx l.879) ; ses options ne sont dans le
  // DOM que feuille ouverte. Le compte devient alors INCONNU (null), pas zero,
  // et son bouton `.jw-knopf` vit dans `.kf-lt-akt.st-akt` avec les boutons
  // de notation : il est ecarte de leur liste.
  const jw = !sel && tor ? tor.querySelector(".jw-knopf") : null;
  const namen = sel ? [...sel.options].filter((o) => o.value) : [];
  return {
    bereit: true,
    da: !!k,
    name: k ? titel(k) : null,
    ziel: ziel || null,
    // Ce que la section porte vraiment, quand la carte attendue manque : un
    // verdict qui nomme les cartes presentes se relit six mois plus tard.
    karten: karten.map(titel).slice(0, 8),
    // 23.09.2026 — LA PREUVE QUE LA PORTE DE RETOUR EXISTE POUR CE PROFIL.
    // `NotenPosten` ne rend « ✎ Bearbeiten » que sous `darfNoteKorrigieren
    // (drole)` (chercher `if (!darfNoteKorrigieren(drole)` dans
    // StellungnahmeBereich.jsx). Le bloc du PREMIER point (`.ma-ohne-note`),
    // lui, n a AUCUNE garde de role : il s ouvre des que quelqu un n est pas
    // note. Semer par lui sans voir « ✎ Bearbeiten » ailleurs, c est poser
    // un point sur la note d un homme reel sans savoir le retirer.
    korrekturTor: !!sec.querySelector(".noten-posten .linkbtn, .noten-posten-z"),
    saat: {
      da: !!tor,
      anzahl: jw ? null : namen.length,
      wahlArt: sel ? "nativ" : (jw ? "hauswahl" : null),
      namen: namen.map((o) => n(o.text)).slice(0, 5),
      knoepfe: tor ? [...tor.querySelectorAll(".kf-lt-akt.st-akt button:not(.jw-knopf)")].map((b) => n(b.innerText)).slice(0, 5) : [],
    },
    grund: k ? null
      : ziel ? `la carte de « ${ziel} » n'est pas dans NOTEN-ÜBERSICHT avec ses boutons de notation`
        : "aucune carte de Mitarbeiter dans NOTEN-ÜBERSICHT (« Noch keine Bewertungen. »)",
  };
}

/** Clique « ✎ Bearbeiten » sur la carte de `marke` DANS NOTEN-ÜBERSICHT.
 *  Rend { ok, grund?, knoepfe?, karten? } — jamais d exception. */
export function notenBearbeitenKlicken(marke) {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const titel = (el) => n(((el && el.querySelector(".kf-item-t")) || {}).innerText || "");
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /NOTEN-ÜBERSICHT/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
  if (!sec) return { ok: false, grund: "aucune section « NOTEN-ÜBERSICHT » sur l ecran" };
  const karten = [...sec.querySelectorAll(".st-liste .kf-item")];
  const karte = karten.find((c) => titel(c) === marke);
  if (!karte) {
    return { ok: false, grund: `aucune carte « ${marke} » dans NOTEN-ÜBERSICHT`,
      karten: karten.map(titel).slice(0, 8) };
  }
  const alle = [...karte.querySelectorAll(".noten-posten .linkbtn")];
  const knoepfe = alle.map((b) => ({ text: n(b.innerText), breite: Math.round(b.getBoundingClientRect().width),
    aus: !!b.disabled || b.getAttribute("aria-disabled") === "true" }));
  const el = alle.find((b, i) => knoepfe[i].breite > 0 && !knoepfe[i].aus && knoepfe[i].text.startsWith("✎"));
  if (!el) {
    return { ok: false, knoepfe,
      grund: alle.length
        ? "« ✎ Bearbeiten » n est pas cliquable sur la carte (largeur nulle, desactive, ou le bloc est deja ouvert)"
        : "la carte ne porte aucun bloc NotenPosten (`darfNoteKorrigieren` refuse ce profil, ou aucun evenement de note)" };
  }
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.click();
  return { ok: true, knoepfe };
}
