// ============================================================
//  BLOC BE · kraftstoff · LE CONTRAT DES SEMENCES QUI PORTENT UN JUSTIFICATIF
//  (semoir `SAAT["kraftstoff-saat"]` de be/mitarbeiter-2.mjs, consommateurs
//  be/kraftstoff-1.mjs et be/gf-2.mjs).
//
//  LA DECISION (le propriétaire, 24.09.2026, 14 h, reco n°⑨ de la fenetre Gate
//  Sweep). La semence d une Anfrage Kraftstoff PORTE un justificatif, pour
//  que la garde « ouvrir avant de decider » soit vraiment levee a l ecran
//  avant « ✓ Annehmen » et « ✕ Ablehnen ».
//
//  LA GARDE, LUE DANS LE CODE (src/modules/kraftstoff/components/) :
//   · LeitstandAnfragen.jsx l.72 : `alleDateien` = `a.dateiIds`, sinon
//     `[a.dateiId]` ; l.76-77 : `geoeffnet` (un Set d etat React) et
//     `dateiGeprueft = alleDateien.every((id) => geoeffnet.has(id))`.
//     SANS piece, `[].every(...)` vaut VRAI : la garde est levee d office, et
//     un « ✓ Annehmen » joue sur une semence nue ne prouve rien de la garde.
//     C est ce que rendaient les PASS du 24.09 (kraftstoff-ablehnen :
//     `dokumente_geoeffnet: { geoeffnet: 0 }`).
//   · l.343-348 : les deux boutons `bst-ok` / `bst-nein` portent
//     `disabled={!dateiGeprueft}` ; l.99 et l.132 : la meme garde refuse le
//     clic par un toast « Bitte zuerst den hochgeladenen Beleg öffnen ».
//   · l.246-250 : chaque piece est un `DateiLink` dont `onOpened` ajoute SON
//     id a `geoeffnet` ; l.251-254 : tant qu une piece reste fermee, la ligne
//     porte une pastille orange « Vor der Entscheidung öffnen » (avec
//     « (k/n) » des qu il y en a plusieurs).
//   · DateiLink.jsx l.16-29 : LE GESTE QUI LEVE LA GARDE est le clic sur
//     `.kf-datei button.linkbtn` (l.34) : `getFile`, puis `onOpened(f)`
//     (l.26) et l apercu (`DateiVorschau`, voile `.datei-vorschau-bg` pose
//     sur `document.body`) pour une image ou un PDF (l.27). ATTENTION l.25 :
//     un fichier INTROUVABLE leve AUSSI la garde (`onOpened(null)`, porte de
//     secours de l audit 23.07) et l ecran ecrit « Datei nicht mehr vorhanden
//     — Entscheidung trotzdem möglich » (`.kf-datei-fehlt`, l.40). Ce chemin
//     ne montre AUCUN justificatif : ce contrat ne le compte jamais comme une
//     piece ouverte.
//   · La garde vit dans l etat React de LA CARTE MONTEE : changer de volet
//     la demonte et la rearme (be/kraftstoff-1.mjs, en-tete de
//     kraftstoff-annehmen). Une carte restee montee apres un geste precedent
//     peut donc arriver desarmee : on la REMONTE avant de conclure.
//
//  CE QUE L ECRAN DU MITARBEITER NE MONTRE PAS. « Meine Anfragen »
//  (MeineAnfragen.jsx) ne rend AUCUN lien vers les pieces de l Anfrage : seules
//  celles du Tankbeleg (l.428-434). Le seul ecran qui rend la piece d une
//  Anfrage est le Leitstand (LeitstandAnfragen.jsx l.246-250). Le semoir, sous
//  m01, ne peut donc ni la voir ni savoir si une semence d avant la decision
//  en porte une. D ou LA MARQUE DE GENERATION : une semence deposee avec son
//  justificatif porte le jeton « BE-KS1-<chaine>-BELEG ». Le semoir relit ce
//  jeton, les consommateurs ne visent que lui, et les semences nues d avant
//  le 24.09 (« BE-KS1-A », sans suffixe) deviennent, pour eux, des cartes du
//  monde : aucune regle d avant ne les confond (`(?![\w-])` ecarte
//  « BE-KS1-A-BELEG » de « BE-KS1-A » et reciproquement).
//
//  LES FONCTIONS `ksKarteBeleg` ET `ksVoletKlicken` S EXECUTENT DANS LA PAGE
//  (`page.evaluate(fn, arg)`) : elles ne referencent RIEN hors d elles-memes.
//  Le reste est pur, ou n utilise que `page`.
// ============================================================

/** L ancre dont les semences portent la marque (be/mitarbeiter-2.mjs). */
export const KS_ANKER = "mitarbeiter-kraftstoff-anfrage";
/** Le suffixe de generation : la semence porte un justificatif. */
export const KS_BELEG = "BELEG";
/** Les chaines que le semoir depose, dans cet ordre. A, R, V : le Leitstand
 *  (be/kraftstoff-1.mjs) ; GA, GR : la Geschaeftsfuehrung (be/gf-2.mjs). La
 *  chaine S (sequence finale, `_schluss-fenster.mjs`) et la carte B de
 *  l ancre elle-meme ne sont PAS des semences de cette decision. */
export const KS_SAAT_KETTEN = ["A", "R", "V", "GA", "GR"];

/** La marque ENTIERE d une semence : « BE2609 mitarbeiter-kraftstoff-anfrage ·
 *  BE-KS1-A-BELEG ». Ecrite par le semoir dans la Besonderheit et dans le
 *  motif du detour ; `karteTraegt` (mitarbeiter-2) la compare ENTIERE. */
export const ksSaatMarke = (kette) => `BE2609 ${KS_ANKER} · ${ksKetteToken(kette)}`;
/** Le jeton de chaine EN TOUTES LETTRES : « BE-KS1-GA-BELEG ». Les motifs de
 *  BLOCKED le citent, et be/gf-2.mjs s en sert pour designer sa carte. */
export const ksKetteToken = (kette) => `BE-KS1-${kette}-${KS_BELEG}`;
/** Le jeton de chaine, comme les consommateurs le lisent : ENTIER, jamais
 *  suivi d un caractere de mot ni d un tiret. */
export const ksKetteJeton = (kette) => new RegExp(`${ksKetteToken(kette)}(?![\\w-])`);
/** L etiquette du fichier de la semence : `pngEcrire` (mitarbeiter-2) en fait
 *  « be2609-ks1-<chaine>-beleg-<horodatage>.png », dans le dossier temporaire
 *  du systeme. Le nom se relit au Leitstand (l.248) : c est la marque de la
 *  recette sur la piece, jamais une donnee reelle. */
export const ksBelegEtikett = (kette) => `ks1-${kette}-beleg`;

/** LES CONSOMMATEURS QUI DECIDENT UNE SEMENCE « eingereicht » POUR TOUJOURS.
 *  Une Freigabe ne se rouvre pas (seul « ✎ Korrigieren » existe, la fiche :
 *  « son argent est deja parti ») : une fois A ou GA decidee, sa chaine n a
 *  plus d Anfrage ouverte, et l ancre qui ACCEPTE retombe BLOCKED si elle ne
 *  peut pas relire sa propre Freigabe (constat du verificateur de Gate Sweep,
 *  24.09 : la semence A liberee par la precondition d un voisin, sous une
 *  Notiz que `kraftstoff-annehmen` ne reconnait pas). R et GR tournent
 *  (refus, puis retour) ; V acceptee EST son etat de travail : aucune n est
 *  ici. Cle : « profil:ancre » du registre BEWEIS-BE-<profil>.jsonl. */
export const KS_SAAT_ENTSCHEIDER = {
  A: ["kraftstoff:kraftstoff-annehmen", "kraftstoff:kraftstoff-freigabe-korrigieren"],
  GA: ["gf:chefin-fuel-annehmen"],
};

/** TOUS LES CONSOMMATEURS D UNE CHAINE, ceux qui voient la carte AU LEITSTAND
 *  — donc les seuls qui puissent dire si son justificatif y est utilisable.
 *  Chacun passe par `ksBelegeOeffnen` (be/kraftstoff-1.mjs `belegePflicht`,
 *  directement ou par `sorgeFuerFehlendenBeleg` ; be/gf-2.mjs pour GA et GR).
 *  Sert a la SORTIE de la regle ② (voir `ksBelegMangel`). Le banc ⑩ verifie
 *  que chacun est un consommateur declare de BE-SEMOIRE.json, sous son profil
 *  du plan. `kraftstoff-buchung-zuruecknehmen`, lui, est de la chaine S. */
export const KS_SAAT_VERBRAUCHER = {
  A: ["kraftstoff:kraftstoff-annehmen", "kraftstoff:kraftstoff-freigabe-korrigieren",
    "kraftstoff:kraftstoff-erinnern", "kraftstoff:kraftstoff-tankbeleg-pruefen",
    "kraftstoff:kraftstoff-pruefung-wieder-oeffnen", "mitarbeiter:mitarbeiter-kraftstoff-beleg"],
  R: ["kraftstoff:kraftstoff-ablehnen", "kraftstoff:kraftstoff-wieder-oeffnen"],
  V: ["kraftstoff:kraftstoff-belegverlust", "kraftstoff:kraftstoff-belegverlust-zuruecknehmen"],
  GA: ["gf:chefin-fuel-annehmen"],
  GR: ["gf:chefin-fuel-ablehnen"],
};

/** LE DEFAUT DE JUSTIFICATIF, TEL QU UN CONSOMMATEUR L A INSCRIT AU REGISTRE.
 *  `ksBelegeOeffnen` pose `beleg_mangel` DANS son `lu` — « ohne » (la carte ne
 *  porte aucune piece) ou « fehlt » (une piece annoncee, introuvable au
 *  serveur) — et les consommateurs remontent ce `lu` tel quel. Rend « ohne »,
 *  « fehlt » ou null. Pure : elle ne lit qu un objet deja lu. */
export function ksBelegMangel(lu) {
  if (!lu || typeof lu !== "object") return null;
  const m = lu.beleg_mangel != null ? lu.beleg_mangel : (lu.garde && typeof lu.garde === "object" ? lu.garde.beleg_mangel : null);
  return m === "ohne" || m === "fehlt" ? m : null;
}

/** Le registre rend un STATUT seul, ou la ligne entiere { statut, lu } ; null
 *  quand il ne se lit pas. Un seul endroit pour les trois formes. */
const verdiktLesen = (v) => {
  if (v == null) return null;
  if (typeof v === "string") return { statut: v, lu: null };
  if (typeof v === "object" && v.statut != null) return { statut: String(v.statut), lu: v.lu || null };
  return null;
};

/** Le statut d une carte de « Meine Anfragen » tel que `kfKarten` le rend :
 *  la cle `data-status` de la premiere pastille, sinon sa couleur. */
const istEingereicht = (k) => !!k && (k.status === "eingereicht" || (k.status == null && !!k.eingereicht));

/*  LA PORTE DU JOUR, CHERCHEE ET NON TROUVEE (24.09.2026, verification avant
 *  d ecrire la regle ④). Deposer une seconde Anfrage le MEME JOUR, apres que
 *  la precedente a ete decidee, exige qu aucune porte ne le refuse. Relu dans
 *  src/modules/kraftstoff/ :
 *   · `repository.js#einreichen` n a que quatre gardes, dans cet ordre :
 *     destinataire nomme, `torPruefen` (Schicht confirmee — une Besonderheit
 *     sans Schicht ne la rencontre jamais), `tuevTor` (le vehicule) et
 *     `monatsTor` (le mois de l Anfrage). AUCUNE ne compte les demandes du
 *     jour : une seconde Anfrage du meme homme, le meme jour, passe.
 *   · La seule regle « pour le jour » est un SCORE, jamais un refus :
 *     `plausibilitaet.js` ⑦ « diese Strecke wurde für den Tag bereits
 *     vergütet ». Et son alimentation (`plausiUmfeldAus`, `schonBezahltKm`)
 *     exige `a.schichtId` : les semences sont des Besonderheiten a zero
 *     kilometre, elle ne s allume pas pour elles.
 *   · `gruppierbar` ne groupe que des demandes qui portent une DATE
 *     (`a.datum || schichtInfo.datum`) : les semences n en portent pas, deux
 *     cartes de la meme chaine ne se retrouvent donc jamais dans un
 *     « Zusammen bearbeiten ».
 *  Ce qui reste vrai des deux cotes : la regle ② n ouvre jamais une seconde
 *  Anfrage tant que la premiere attend, et les consommateurs designent leur
 *  carte par « marque + tsLabel(createdAt) » quand deux coexistent. */

/** FAUT-IL UNE SEMENCE NEUVE POUR CETTE CHAINE ? Fonction pure (banc
 *  src/__tests__/v10.be-semoire.test.js ⑩).
 *   kette     : « A », « R », « V », « GA », « GR » ;
 *   karten    : les cartes de « Meine Anfragen » (`kfKarten`), chacune avec
 *               `umwegGruende`, `besonderheit`, `texte`, `status`/`eingereicht` ;
 *   verdiktVon: (« profil:ancre ») → le dernier verdict au registre, en statut
 *               seul (« PASS », « BLOCKED », « — » pour une ancre jamais
 *               jouee) ou en ligne entiere { statut, lu } ; null quand le
 *               registre ne se lit pas — ce que `letzterVerdikt`
 *               (be/mitarbeiter-2.mjs) rend AUSSI quand le FICHIER du registre
 *               est absent, car `schonGespielt` rend alors une Map vide, sans
 *               exception : « jamais joue » et « pas de registre » ne sont pas
 *               le meme fait, et le second ne doit pas faire deposer.
 *  Rend { faellig, warum, karten (de la chaine), offen }. Regles, dans l ordre :
 *   ① aucune carte portant la marque ENTIERE de la generation « -BELEG » :
 *     on depose (les semences d avant la decision sont nues) ;
 *   ② une carte de la chaine attend « eingereicht » : on relit, jamais deux.
 *     SAUF si un consommateur de la chaine (KS_SAAT_VERBRAUCHER) a inscrit au
 *     registre que le justificatif de cette generation est INUTILISABLE au
 *     Leitstand (`ksBelegMangel` : « ohne » ou « fehlt ») : la carte ouverte
 *     ne sera jamais decidee, et le semoir ne peut pas la remplacer tant
 *     qu elle occupe la chaine. Il rend alors `unbrauchbar` — BLOCKED qui
 *     NOMME la carte a trancher au pupitre, jamais PASS (sans cette sortie,
 *     le vert du semoir commenterait un desastre qu il connait, et le motif
 *     du consommateur « rejouer le semoir » designerait un remede inerte) ;
 *   ③ la chaine est reversible (R, GR) ou son etat de travail est la
 *     Freigabe (V) : on relit ;
 *   ④ A / GA DECIDEE : on depose une Anfrage neuve SEULEMENT si un de ses
 *     decideurs n est pas PASS au registre ; registre illisible = on ne
 *     depose pas (le doute ne fabrique pas une seconde Freigabe). */
export function saatKetteFaellig(kette, karten, verdiktVon = () => null) {
  const marque = ksSaatMarke(kette);
  const traegt = (k) => !!k && (
    (k.umwegGruende || []).some((x) => String(x || "").includes(marque))
    || String(k.besonderheit || "").includes(marque)
    || String(k.texte || "").includes(marque));
  const sienne = (karten || []).filter(traegt);
  const offen = sienne.filter(istEingereicht);
  if (!sienne.length) {
    return { faellig: true, karten: sienne, offen,
      warum: `aucune carte « ${marque} » : la chaine n a pas encore de semence porteuse de justificatif` };
  }
  if (offen.length) {
    // LA SORTIE DE LA REGLE ② (24.09.2026, correcteur). Une carte de la
    // generation peut etre « eingereicht » et pourtant INUTILISABLE au
    // Leitstand : une restauration de monde qui perd les `file:*`, ou une
    // piece retiree a la main, laisse la carte revenir sans son binaire
    // (`.kf-datei-fehlt`). Le semoir, sous m01, ne le voit pas : « Meine
    // Anfragen » ne rend aucun lien vers les pieces d une Anfrage. Le seul
    // temoin est le consommateur, qui l a ecrit dans son `lu`.
    const mangel = (KS_SAAT_VERBRAUCHER[kette] || [])
      .map((v) => [v, verdiktLesen(verdiktVon(v))])
      .map(([v, l]) => [v, l, l && ksBelegMangel(l.lu)])
      .filter(([, , m]) => !!m);
    if (mangel.length) {
      return { faellig: false, unbrauchbar: true, karten: sienne, offen,
        mangel: Object.fromEntries(mangel.map(([v, l, m]) => [v, { statut: l.statut, beleg_mangel: m }])),
        warum: `la carte « ${marque} » attend « eingereicht » mais son justificatif est INUTILISABLE au Leitstand : `
          + `${mangel.map(([v, l, m]) => `${v} (${l.statut}) a relu « ${m === "ohne" ? "aucune piece sur la carte" : "piece annoncee, introuvable"} »`).join(", ")}. `
          + "Le semoir ne peut ni la remplacer (elle occupe la chaine) ni la decider (ce n est pas son ecran) : "
          + "elle se tranche au pupitre — la refuser, ou la retirer — apres quoi le semoir en repose une, porteuse de son justificatif" };
    }
    return { faellig: false, karten: sienne, offen,
      warum: `${offen.length} carte(s) « ${marque} » attend(ent) « eingereicht » : relue(s), aucune seconde` };
  }
  const entscheider = KS_SAAT_ENTSCHEIDER[kette] || [];
  if (!entscheider.length) {
    return { faellig: false, karten: sienne, offen,
      warum: `chaine « ${kette} » : ses consommateurs rendent eux-memes la carte (refus puis retour) ou travaillent sur sa Freigabe — relue, jamais reposee` };
  }
  const lu = entscheider.map((v) => {
    const l = verdiktLesen(verdiktVon(v));
    return [v, l ? l.statut : null];
  });
  if (lu.some(([, s]) => s == null)) {
    return { faellig: false, karten: sienne, offen, register: Object.fromEntries(lu),
      warum: `la semence « ${marque} » est decidee, mais le registre de ${lu.filter(([, s]) => s == null).map(([v]) => v).join(", ")} est illisible : sans lui on ne depose pas une seconde Anfrage` };
  }
  const rot = lu.filter(([, s]) => s !== "PASS");
  if (!rot.length) {
    return { faellig: false, karten: sienne, offen, register: Object.fromEntries(lu),
      warum: `la semence « ${marque} » est decidee et ses decideurs (${entscheider.join(", ")}) sont PASS : relue, jamais reposee` };
  }
  return { faellig: true, karten: sienne, offen, register: Object.fromEntries(lu),
    warum: `la precedente semence « ${marque} » est DECIDEE (${sienne.map((k) => k.status || "?").join(", ")}) et ${rot.map(([v, s]) => `${v} est ${s}`).join(", ")} : une Anfrage neuve, porteuse de son justificatif` };
}

// ------------------------------------------------------------
//  DANS LA PAGE.
// ------------------------------------------------------------

/** L etat de la garde d UNE carte du volet Anfragen, et (si `arg.klick` est un
 *  entier) le clic sur la piece n° `klick` de cette carte.
 *  arg.ziel : { schluessel } (« nom ¦ mission ¦ heure », la clef de
 *  be/kraftstoff-1.mjs) ou { teile } (tous ces textes dans la carte, la
 *  designation de be/gf-2.mjs). Seules comptent les cartes qui portent les
 *  deux montants (`.kf-lt-betraege`) : le bloc « Zusammen bearbeiten » rend
 *  lui aussi des `.kf-item`.
 *  Rend { da, treffer, vorschau, dateien, namen, fehlt, fehltText, chip,
 *  zaehler, annehmen:{da,offen}, ablehnen:{da,offen}, geklickt? }. */
export function ksKarteBeleg(arg) {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const q = (c, s) => { const e = c.querySelector(s); return e ? n(e.innerText) : ""; };
  const ziel = (arg && arg.ziel) || {};
  const passt = (x) => (ziel.schluessel
    ? [q(x, ".kf-item-t"), q(x, ".kf-item-g"), q(x, ".kf-item-d")].join(" ¦ ") === ziel.schluessel
    : Array.isArray(ziel.teile) && ziel.teile.length > 0 && ziel.teile.every((t) => n(x.innerText).includes(t)));
  const treffer = [...document.querySelectorAll(".kf-item")]
    .filter((x) => !!x.querySelector(".kf-lt-betraege")).filter(passt);
  const vorschau = !!document.querySelector(".datei-vorschau-bg");
  const c = treffer[0] || null;
  if (!c) return { da: false, treffer: 0, vorschau };
  const knoepfe = [...c.querySelectorAll(".kf-datei button.linkbtn")];
  // La pastille de la garde vit sur la ligne qui porte les pieces
  // (l.240-255) : une autre `.kf-item-z` rend le score de plausibilite, avec
  // ses propres pastilles orange.
  const zeile = [...c.querySelectorAll(".kf-item-z")].find((z) => !!z.querySelector(".kf-datei"));
  const chip = zeile ? zeile.querySelector(":scope > .kf-chip.orange") : null;
  const zahl = chip ? /\((\d+)\s*\/\s*(\d+)\)/.exec(n(chip.innerText)) : null;
  const akt = c.querySelector(".kf-lt-akt.no-print");
  const ok = akt ? akt.querySelector(":scope > button.bst-ok") : null;
  const nein = akt ? akt.querySelector(":scope > button.bst-nein") : null;
  const fehlt = [...c.querySelectorAll(".kf-datei-fehlt")];
  const etat = {
    da: true, treffer: treffer.length, vorschau,
    dateien: knoepfe.length,
    // Le libelle du bouton : « 📎 <nom> ▾ » (DateiLink.jsx l.35).
    namen: knoepfe.map((b) => n(b.innerText).replace(/^📎\s*/u, "").replace(/\s*[▾▴…]$/u, "")),
    fehlt: fehlt.length,
    fehltText: fehlt.map((e) => n(e.innerText)).join(" | ") || null,
    chip: !!chip,
    zaehler: zahl ? { offen: Number(zahl[1]), von: Number(zahl[2]) } : null,
    annehmen: { da: !!ok, offen: !!ok && !ok.disabled },
    ablehnen: { da: !!nein, offen: !!nein && !nein.disabled },
  };
  if (Number.isInteger(arg && arg.klick)) {
    const b = knoepfe[arg.klick];
    if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    etat.geklickt = !!b;
  }
  return etat;
}

/** Clique un volet de la barre INTERIEURE du Leitstand (`role=tablist`), par
 *  son signe, et rend le volet actif lu a cet instant. */
export function ksVoletKlicken(zeichen) {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bs = [...document.querySelectorAll(".seg2.wide[role=tablist] button[role=tab]")];
  const aktiv = bs.find((b) => b.getAttribute("aria-selected") === "true");
  if (aktiv && n(aktiv.innerText).startsWith(zeichen)) return { ok: true, aktiv: n(aktiv.innerText) };
  const b = bs.find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, aktiv: aktiv ? n(aktiv.innerText) : null, volets: bs.map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: false, geklickt: true, aktiv: aktiv ? n(aktiv.innerText) : null };
}

// ------------------------------------------------------------
//  DANS LE PROCESSUS.
// ------------------------------------------------------------

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Un volet de la barre interieure, attendu ACTIF (le fait, `sekunden` au
 *  plus). Sert a remonter la liste des Anfragen, donc a rearmer la garde. */
export async function ksVoletWechsel(page, zeichen, sekunden = 30) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    lu = await page.evaluate(ksVoletKlicken, zeichen).catch(() => null);
    if (lu && lu.ok) { await pause(800); return { ok: true, aktiv: lu.aktiv }; }
    if (Date.now() > fin) return { ok: false, lu, grund: `le volet « ${zeichen} » n est pas devenu actif en ${sekunden} s` };
    await pause(500);
  }
}

/** La garde est-elle ARMEE ? Une piece au moins reste fermee : la pastille
 *  est la, ou un bouton de decision present est ferme. */
const scharf = (l) => !!l && (l.chip || (l.annehmen.da && !l.annehmen.offen) || (l.ablehnen.da && !l.ablehnen.offen));
/** La garde est-elle LEVEE ? Plus de pastille, au moins un bouton de
 *  decision, et chaque bouton present est ouvert. */
const gelost = (l) => !!l && l.da && !l.chip && (l.annehmen.da || l.ablehnen.da)
  && (!l.annehmen.da || l.annehmen.offen) && (!l.ablehnen.da || l.ablehnen.offen);
const garde = (l) => (l ? { pastille: l.chip, zaehler: l.zaehler, annehmen_offen: l.annehmen.offen, ablehnen_offen: l.ablehnen.offen } : null);

/** OUVRIR CHAQUE JUSTIFICATIF D UNE CARTE, ET RELIRE LA GARDE LEVEE.
 *
 *  ziel : { schluessel } ou { teile } (voir `ksKarteBeleg`) ;
 *  neuMontieren : async () => { ok, grund } qui demonte puis remonte la liste
 *    (changer de volet, et revenir). Appele UNE fois quand la carte arrive
 *    desarmee alors qu elle porte des pieces.
 *    IL DOIT RENDRE SON VERDICT, et `{ ok: true }` est le SEUL qui confirme
 *    le remontage (24.09.2026, correcteur). `ksVoletWechsel` rend
 *    `{ ok:false, grund }` apres 30 s sans que le volet soit devenu actif
 *    (barre absente, ecran parti, Leitstand non rendu) : la carte n a alors
 *    PAS ete remontee, son `geoeffnet` est celui d avant, et conclure « la
 *    garde ne mord pas » accuserait l application d un defaut de la RECETTE.
 *    Un remontage non confirme rend donc BLOCKED en citant le volet ; le FAIL
 *    « LA GARDE NE MORD PAS » ne reste que pour un remontage CONFIRME suivi
 *    d une carte dont les boutons restent ouverts ;
 *  sekunden : le plafond de CHAQUE attente, jugee par le fait (240 s).
 *
 *  Rend { ok: true, beleg } ou { ok: false, statut, grund, ohneBeleg?, lu }.
 *   · aucune piece sur la carte → BLOCKED `ohneBeleg`, `lu.beleg_mangel:
 *     "ohne"` (l appelant nomme la semence) : rien n est decide ;
 *   · une piece annoncee mais introuvable (`.kf-datei-fehlt`) → BLOCKED,
 *     `lu.beleg_mangel: "fehlt"` : la garde tombe par la porte de secours,
 *     aucun justificatif n a ete vu. Ces deux marques sont ce que le semoir
 *     relit au registre pour sortir de sa regle ② (`ksBelegMangel`) ;
 *   · un remontage demande et NON CONFIRME → BLOCKED : l etat lu est celui
 *     d avant, on n accuse pas la garde de ce que la recette n a pas fait ;
 *   · une piece qui ne s ouvre pas en `sekunden` → BLOCKED ;
 *   · toutes ouvertes, apercu relu, et la garde ne se leve pas → FAIL.
 *  Chaque apercu est referme (Échap, puis le meme bouton qui bascule) : ouvert,
 *  son voile couvre les boutons de la decision. */
export async function ksBelegeOeffnen(page, ziel, { sekunden = 240, neuMontieren = null } = {}) {
  const t0 = Date.now();
  const lesen = () => page.evaluate(ksKarteBeleg, { ziel }).catch(() => null);
  const bisFakt = async (pruefen, s = sekunden) => {
    const fin = Date.now() + s * 1000;
    let l = null;
    for (;;) {
      l = await lesen();
      if (pruefen(l)) return { ok: true, l };
      if (Date.now() > fin) return { ok: false, l };
      await pause(400);
    }
  };
  const vorschauZu = async () => {
    await page.keyboard.press("Escape").catch(() => {});
    const zu = await bisFakt((l) => !!l && !l.vorschau, 20);
    return zu.ok;
  };

  let vor = (await bisFakt((l) => !!l && l.da)).l;
  if (!vor || !vor.da) {
    return { ok: false, statut: "BLOCKED", lu: vor, grund: `la carte visee (${JSON.stringify(ziel)}) n est pas au volet Anfragen en ${sekunden} s` };
  }
  if (vor.treffer > 1) {
    return { ok: false, statut: "BLOCKED", lu: vor, grund: `${vor.treffer} cartes repondent a la designation ${JSON.stringify(ziel)} : on n ouvre ni ne decide une carte qu on ne sait pas nommer seule` };
  }
  if (!(vor.dateien >= 1)) {
    return { ok: false, statut: "BLOCKED", ohneBeleg: true, lu: { beleg_mangel: "ohne", dateien: 0, garde: garde(vor) },
      grund: "la carte ne porte AUCUN justificatif (aucun `.kf-datei button.linkbtn`, LeitstandAnfragen.jsx l.246-250) : "
        + "la garde `dateiGeprueft` (l.77) est levee d office, `[].every(...)` vaut vrai, et une decision prise ici ne prouverait pas la garde "
        + "(decision de le propriétaire du 24.09, 14 h). Rien n a ete decide" };
  }
  // Un apercu d un geste precedent couvrirait la carte : on le referme d abord.
  if (vor.vorschau && !(await vorschauZu())) {
    return { ok: false, statut: "BLOCKED", lu: vor, grund: "un apercu de piece (.datei-vorschau-bg) etait deja ouvert et ne se referme pas par Échap en 20 s" };
  }
  let neuMontiert = false;
  if (!scharf(vor) && neuMontieren) {
    // La carte est restee montee apres un geste precedent : son `geoeffnet`
    // est celui d avant. On la remonte, et la garde doit revenir armee.
    // 24.09.2026 (correcteur) — ON LIT LE VERDICT DU REMONTAGE. Sans lui, un
    // changement de volet qui n aboutit pas (30 s, `ksVoletWechsel` rend
    // `{ok:false}`) laissait la carte telle quelle, et la suite ecrivait
    // « LA GARDE NE MORD PAS ... fraichement remontee » : un FAIL au nom de
    // l application pour une recette qui n a pas su changer d ecran.
    const rm = await neuMontieren();
    if (!rm || rm.ok !== true) {
      return { ok: false, statut: "BLOCKED", lu: { remontage: rm || null, garde: garde(vor), dateien: vor.dateien },
        grund: "la carte etait restee montee depuis un geste precedent (garde deja levee sur elle) et le REMONTAGE de la liste n a pas abouti : "
          + `${(rm && rm.grund) || "le changement de volet n a rendu aucun verdict"}. `
          + "Sans remontage confirme, ce que montrent les boutons est l etat d AVANT, jamais une mesure de `dateiGeprueft` : rien n a ete decide" };
    }
    neuMontiert = true;
    vor = (await bisFakt((l) => !!l && l.da && l.treffer === 1)).l;
    if (!vor || !vor.da) return { ok: false, statut: "BLOCKED", lu: vor, grund: "la carte ne revient pas au volet Anfragen apres le changement de volet" };
  }
  if (!scharf(vor) && neuMontiert) {
    return { ok: false, statut: "FAIL", lu: { garde: garde(vor), dateien: vor.dateien, namen: vor.namen },
      grund: `LA GARDE NE MORD PAS : la carte, remontee et le remontage CONFIRME (les deux changements de volet ont rendu ok), porte ${vor.dateien} justificatif(s) (${vor.namen.join(", ")}) `
        + "et ses boutons de decision sont OUVERTS sans qu aucun n ait ete ouvert, sans la pastille « Vor der Entscheidung öffnen » "
        + "(LeitstandAnfragen.jsx l.77 `dateiGeprueft`, l.251-254, l.343-348). Rien n a ete decide" };
  }
  const gardeVorher = { ...garde(vor), scharf: scharf(vor), neu_montiert: neuMontiert,
    ...(scharf(vor) ? {} : { hinweis: "deja levee sur cette carte restee montee, et aucun changement de volet n etait offert a l appelant" }) };

  const geoeffnet = [];
  for (let i = 0; i < vor.dateien; i++) {
    const avant = await lesen();
    const klick = await page.evaluate(ksKarteBeleg, { ziel, klick: i }).catch(() => null);
    if (!klick || !klick.geklickt) {
      return { ok: false, statut: "BLOCKED", lu: { geoeffnet, avant: garde(avant) },
        grund: `le bouton du justificatif ${i + 1}/${vor.dateien} (« ${vor.namen[i]} ») n est plus sur la carte` };
    }
    const t1 = Date.now();
    const fakt = await bisFakt((l) => !!l && l.da && (
      l.fehlt > ((avant && avant.fehlt) || 0)
      || l.vorschau
      // Une piece qui n est ni image ni PDF se TELECHARGE (DateiLink.jsx
      // l.28) : seule la garde qui avance le dit alors.
      || (avant && avant.chip && !l.chip)
      || (avant && avant.zaehler && l.zaehler && l.zaehler.offen > avant.zaehler.offen)));
    const s = Math.round((Date.now() - t1) / 100) / 10;
    const name = vor.namen[i];
    if (!fakt.ok) {
      return { ok: false, statut: "BLOCKED", lu: { geoeffnet, nachher: garde(fakt.l) },
        grund: `le justificatif ${i + 1}/${vor.dateien} (« ${name} ») ne s ouvre pas en ${sekunden} s : ni apercu (.datei-vorschau-bg), ni ligne « introuvable » (.kf-datei-fehlt), ni la garde qui avance` };
    }
    const l = fakt.l;
    if (l.fehlt > ((avant && avant.fehlt) || 0)) {
      return { ok: false, statut: "BLOCKED", fehlt: true, lu: { beleg_mangel: "fehlt", geoeffnet, name, ecran: l.fehltText },
        grund: `le justificatif « ${name} » est ANNONCE sur la carte mais introuvable : l ecran ecrit « ${l.fehltText} » (.kf-datei-fehlt, DateiLink.jsx l.40). `
          + "La garde tombe alors par la porte de secours (l.25, `onOpened(null)`) SANS qu aucune piece ait ete vue : on ne decide pas sur ce chemin. Rien n a ete decide" };
    }
    let gesehen = l.vorschau ? "apercu" : "garde (piece telechargee)";
    if (l.vorschau) {
      if (!(await vorschauZu())) {
        // La meme porte bascule : un second clic referme l apercu (l.17).
        await page.evaluate(ksKarteBeleg, { ziel, klick: i }).catch(() => null);
        const zu = await bisFakt((x) => !!x && !x.vorschau, 20);
        if (!zu.ok) {
          return { ok: false, statut: "BLOCKED", lu: { geoeffnet, name },
            grund: `l apercu du justificatif « ${name} » s est ouvert mais ne se referme ni par Échap ni par son bouton en 40 s : son voile couvrirait les boutons de la decision` };
        }
        gesehen = "apercu (referme par son bouton)";
      }
    }
    geoeffnet.push({ n: i + 1, name, gesehen, s });
  }

  const nach = await bisFakt(gelost);
  if (!nach.ok) {
    return { ok: false, statut: nach.l && nach.l.da && !(nach.l.annehmen.da || nach.l.ablehnen.da) ? "BLOCKED" : "FAIL",
      lu: { geoeffnet, garde_vorher: gardeVorher, garde_nachher: garde(nach.l) },
      grund: `les ${vor.dateien} justificatif(s) ont ete ouverts et vus (${geoeffnet.map((x) => `« ${x.name} » : ${x.gesehen}`).join(" ; ")}), `
        + `mais la garde ne se leve pas en ${sekunden} s : pastille « Vor der Entscheidung öffnen » ${nach.l && nach.l.chip ? "toujours la" : "partie"}, `
        + `« ✓ Annehmen » ${nach.l && nach.l.annehmen.da ? (nach.l.annehmen.offen ? "ouvert" : "FERME") : "absent"}, `
        + `« ✕ Ablehnen » ${nach.l && nach.l.ablehnen.da ? (nach.l.ablehnen.offen ? "ouvert" : "FERME") : "absent"}` };
  }
  return { ok: true, beleg: {
    dateien: vor.dateien, namen: vor.namen,
    garde_vorher: gardeVorher,
    geoeffnet,
    garde_nachher: { ...garde(nach.l), gelost: true },
    dauer_s: Math.round((Date.now() - t0) / 100) / 10,
  } };
}
