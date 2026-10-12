// ============================================================
//  BLOC BE · einsatzleiter · lot 4 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S35  einsatzleiter-antr-telephonique  Anträge — saisir une absence signalée par téléphone (« Telefonisch gemeldet »)
//   S35  einsatzleiter-antr-au-fehlt  Anträge — AU manquante encore visible (le dossier reste ouvert)
//   S35  einsatzleiter-freigabe-decider  Abwesenheiten › Einsatz-Freigabe — décider si l'homme sort de ses Schichten planifiées
//   S36  einsatzleiter-freigabe-zuruecknehmen  Abwesenheiten › Einsatz-Freigabe — reprendre une décision déjà tranchée
//   S36  einsatzleiter-uk-bett-zuweisen  Unterkunft — assigner un lit pour une période (belegen)
//   S36  einsatzleiter-uk-vertraege  Unterkunft › Verträge & Zahlungen — suivre l'échéancier
//   S37  einsatzleiter-fg-vorschlag-valider  Fahrgemeinschaft — valider ou refuser un Vorschlag de covoiturage
//   S37  einsatzleiter-fg-fahrer-fehlt  Fahrgemeinschaft — « Fahrer fehlt » (cascade automatique depuis la Durchführung)
//   S37  einsatzleiter-msgs-envoyer  Mitteilungen — écrire à un Mitarbeiter / diffuser à tous
//   S38  einsatzleiter-brett-publier  Mitteilungen › Schwarzes Brett — publier un Anschlag
//
//  ------------------------------------------------------------
//  CE QUE CE LOT A APPRIS EN LISANT LE CODE, ET QUI GOUVERNE SES CHOIX.
//
//  1. ON VISE DES SELECTEURS, PAS DES LIBELLES. Tout mot d ecran passe par
//     tt() : `.tel-form`, `.kf-item.orange`, `.bst-ok`, `.abw-fg-entschieden`,
//     `[data-testid^=uk-haus-zeile-]`, `.an-item-titel`, `.bub.me .bub-t`
//     survivent a la langue ; « Freigeben » non. Les rares reperes textuels
//     retenus ici sont des EMOJIS de `.sec-n` (☎ 📎 ⚖ 🎯 ✓ 📄 🚗), que
//     l i18n ne traduit pas.
//  2. ON MESURE L EFFET, JAMAIS LE CLIC. Les trois gestes qui passent par
//     `frage()` (Freigeben, Zuruecknehmen, et toute boite a mot) sont
//     confirmes DANS la boite, puis relus dans la liste.
//  2 bis. LE MOTIF OBLIGATOIRE N EST PAS UN PEAGE, C EST UNE SIGNATURE. Depuis
//     que les boites des gestes destructeurs reclament un « Grund », ce lot y
//     ecrit `MARKE · ancre · jour joue` (voir `spur`). Le geste se reconnait
//     ensuite dans le Verlauf et dans les cartes, ce qui sert directement
//     l idempotence du §4 : au tour suivant on retrouve SON propre geste au
//     lieu d en poser un second. Et on ne contourne JAMAIS le champ : un bouton
//     reste ferme apres remplissage est un FAIT, nomme champ par champ.
//  3. UN STATUT SE LIT DANS SA PASTILLE. La Fahrgemeinschaft confirmee se
//     prouve par `.wchip.green` de la carte des FG traitees, jamais par le
//     bouton « ✓ Bestätigen » qui PROPOSE le geste.
//  4. LE REJEU NE DOIT NI ECRASER NI DUPLIQUER. Les gestes qui POSENT une
//     ligne neuve — ①, ⑤, ⑦, ⑨, ⑩ — cherchent d abord LEUR marque
//     (`VT2609-BE-EL4`) a l ecran : si elle y est deja, ils relisent et
//     rendent PASS sans reposer une seconde ligne. ③ et ④ ne posent rien de
//     neuf : ils font aller et venir UN MEME cas entre « offen » et
//     « tranche », et ④ ne reprend QUE la decision marquee que ③ vient de
//     poser — jamais une decision trouvee dans le monde joue.
//  5. SEPTEMBRE EST PROBABLEMENT CLOS. `einsatzFreigabeEntscheiden` et
//     `einsatzFreigabeZurueckziehen` passent par `monatsWache(alt.von)` :
//     une Freigabe dont le conge commence en septembre sera refusee. Le
//     refus est lu dans le toast et rendu BLOCKED avec le mot exact.
//  6. ON NE TOUCHE PAS A L ARGENT QUE L ORACLE ATTEND, LA OU LE CHOIX EXISTE.
//     L absence telephonique (①) est posee les 12 et 13.10, la Belegung (⑤)
//     du 08 au 10.10 : hors de la fenetre 24.09 au 07.10, donc hors des
//     comptes de l oracle.
//     24.09.2026 — LE CHOIX EXISTE DESORMAIS POUR ⑦ ET ⑧. Le moyeu du lot 2
//     (`beHubSichern`) pose le Probekasten BE-EL2 le jeudi qui suit le jour
//     du geste, avec m01 (fz-05) et m02 confirmes : ⑦ y confirme puis RETIRE
//     sa Fahrgemeinschaft, et ⑧ seme sur son propre Kasten d essai un jour
//     passe, lit la cascade, puis retire constat, Fahrt et Kasten. Aucune des
//     deux ne touche plus un equipage de la campagne, et chaque PASS depend
//     de la relecture de son retrait, apres un rechargement.
// ============================================================
import { warten, maName, schreibungenAbwarten, norm, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
import { kastenSchliessen, kartenLesen, tagIndex } from "../_rz-el-gemeinsam.mjs";
// 24.09.2026 — le moyeu du bloc BE (lot 2) et les portes de la Durchführung
// (lot 3) : les lignes 5 et 6 du rapport de conception s y appuient au lieu
// d en recopier une seconde version.
import {
  BE_HUB, beKastenPosieren, bePersonImTag, beKastenLoeschen, arbeitsWoche, eigeneKarten, kastenOeffnen, spaltenTag,
} from "./einsatzleiter-2.mjs";
import {
  zumDurchBrett, durchZeilen, zeilenKlick, konstatAbwarten, konstatGrund, frageAntworten, frageAbbrechen,
} from "./einsatzleiter-3.mjs";

/** 24.09.2026 — LA DECISION N°3/4 DU PUPITRE, NOMMEE PARTOUT OU ELLE BLOQUE.
 *  Un cas « offen » d Einsatz-Freigabe ne nait que d un Urlaub GENEHMIGT sur
 *  une Schicht planifiee. Ce lot ne decide et ne reprend AUCUN cas qui ne
 *  soit pas celui du moyeu (m01, une Schicht du Probekasten BE-EL2), et le
 *  motif le dit.
 *  24.09.2026, DECISION N°5 (« fais tout pour avoir 100 % ») — LA VARIANTE
 *  SANS PAIE. Le cas nait d un Urlaub de m01 le SAMEDI 10.10, pose sur le
 *  samedi du Probekasten (m01 seul, moyeu `be-hub` de einsatzleiter-2) : un
 *  samedi ne decompte aucun jour (`urlaubstage`, verwaltung/logic.js:974-985 ;
 *  `urlaubVerbuchen` sort sans ecrire, verwaltung/repository.js:1811), le
 *  Nachweis ne compte que les jours ouvres (lohn/nachweis.js:1133-1141), et
 *  la Freigabe s ouvre quand meme a l accord (App.jsx:8168-8188). Deux
 *  semoirs SAAT le posent avant le profil einsatzleiter, un retrait le leve
 *  en fin de tour quand les quatre consommateurs sont PASS (BE-SEMOIRE.json). */
const ENTSCHEIDUNG_3 = "PRECONDITION DE LA FREIGABE-PROBE (decision n°5, variante sans paie) : un Urlaub de m01 le SAMEDI 10.10 sur le Probekasten BE-EL2 (m01 seul ce jour-la, moyeu SAAT einsatzleiter:be-hub), depose par le semoir SAAT mitarbeiter:urlaub-samstag (marque « BE-EL2 Freigabe-Probe ») puis ACCORDE par le semoir SAAT gf:urlaub-samstag-genehmigen, tous deux joues par be-treiben apres be-hub et avant le profil einsatzleiter";

/** La marque de ce lot : elle rend chaque ecriture retrouvable, et le rejeu
 *  idempotent (on relit sa propre trace au lieu d en poser une seconde). */
const MARKE = "VT2609-BE-EL4";

/** Le jour joue par la campagne (horloge de test). Il entre dans la trace que
 *  chaque geste confirme laisse desormais derriere lui : le champ « Grund »
 *  devenu obligatoire n est pas un peage, c est une SIGNATURE — au tour
 *  suivant, la recette retrouve SON propre geste dans le Verlauf et dans les
 *  cartes au lieu d en poser un second. */
const SPIELTAG = "2026-10-07";

/** Ce que ce lot ecrit dans le champ « Grund » d une boite, quand l appelante
 *  n a pas de motif metier a donner : marque du lot, ancre jouee, jour joue. */
const spur = (ancre) => `${MARKE} · ${ancre} · ${SPIELTAG}`;

/** Ce qu une ancre laisse a la suivante (le nom pose par la saisie
 *  telephonique, l homme dont la Freigabe vient d etre tranchee). Le lanceur
 *  joue les ancres dans l ordre de cette table : la creation precede toujours
 *  la lecture et la reprise. */
const ETAT = {};

// ------------------------------------------------------------
//  LES OUTILS DU LOT. Aucun n ecrit hors de l ecran, aucun ne devine.
// ------------------------------------------------------------

/** Le dernier toast rendu (texte et type). `data-typ` vaut "err" quand la
 *  porte a refuse : c est le seul endroit ou le motif exact se lit. */
const toastLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const l = [...document.querySelectorAll("[data-testid=toast]")];
  const d = l[l.length - 1];
  return d ? { texte: n(d.innerText).slice(0, 240), typ: d.getAttribute("data-typ") || "" } : null;
});

/** Attend un FAIT dans la page (la fonction rend une valeur vraie), jamais une
 *  duree devinee. Rend la derniere valeur lue, meme fausse : un refus doit
 *  pouvoir dire ce qu il a vu. Une navigation en cours ne tue plus la mesure. */
async function warteAuf(page, fn, arg = null, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  let dernier = null;
  for (;;) {
    try { dernier = await page.evaluate(fn, arg); } catch { dernier = null; }
    if (dernier) return dernier;
    if (Date.now() > fin) return dernier;
    await warten(400);
  }
}

/** Pose une valeur dans un champ vise par un SELECTEUR (les evenements React
 *  compris). Pour un <select> : on accepte la valeur, le libelle exact, ou une
 *  partie du libelle, et on rend la valeur retenue. */
const setzeFeld = (page, selektor, wert, idx = 0) => page.evaluate(({ selektor, wert, idx }) => {
  const el = document.querySelectorAll(selektor)[idx];
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  if (el.tagName === "SELECT") {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const opt = [...el.options].find((o) => o.value === String(wert))
      || [...el.options].find((o) => n(o.text) === n(wert))
      || [...el.options].find((o) => n(o.text).includes(n(wert)) && o.value !== "");
    if (!opt) return false;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return opt.value || true;
  }
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { selektor, wert, idx });

/** Clique l element vise par un selecteur, s il est rendu ET actif. Un bouton
 *  desactive ou hors flux n est pas un clic : on rend false, et l appelante
 *  nomme la vraie cause. */
const klickSel = (page, selektor, idx = 0) => page.evaluate(({ selektor, idx }) => {
  const el = document.querySelectorAll(selektor)[idx];
  if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return false;
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.click();
  return true;
}, { selektor, idx });

/** LIRE LA BOITE SANS LIRE UN SEUL MOT D ALLEMAND (Bestaetigen.jsx:98-126).
 *
 *  LE PIEGE : les DEUX champs de la boite portent la meme classe
 *  `.frage-voll` — celui du MOTIF (`eingabe`) et celui du MOT a retaper
 *  (`wort`). Viser « le premier .frage-voll » ecrivait le motif dans le champ
 *  du mot des que la boite ne demandait qu un mot. Le discriminateur retenu ne
 *  depend d aucune langue et d aucun ordre :
 *    · le champ du MOT est TOUJOURS un <input> qui porte
 *      autocapitalize="characters" (Bestaetigen.jsx:121), et son placeholder
 *      EST le mot a taper ;
 *    · le champ du MOTIF est un <textarea> (eingabe.mehrzeilig), ou un
 *      <input> qui ne porte PAS cet attribut (Bestaetigen.jsx:104-112).
 *  L ordre du DOM (motif avant mot) sert de repli, jamais de preuve. */
const boiteLesen = () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const tous = [...m.querySelectorAll(".frage-voll")];
  const estMot = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const champMot = tous.find(estMot) || null;
  const champMotif = tous.find((el) => !estMot(el)) || null;
  const b = m.querySelector(".m-actions .btn-prim");
  return {
    texte: n(m.innerText).slice(0, 400),
    titre: n((m.querySelector(".modal-h b") || {}).innerText),
    champ_motif: champMotif
      ? { balise: champMotif.tagName.toLowerCase(),
          label: champMotif.getAttribute("aria-label") || "",
          valeur: n(champMotif.value).slice(0, 160) }
      : null,
    champ_mot: champMot
      ? { attendu: champMot.getAttribute("placeholder") || "",
          valeur: n(champMot.value).slice(0, 60) }
      : null,
    bouton: b
      ? { ferme: !!b.disabled || b.getAttribute("aria-disabled") === "true",
          titre: b.getAttribute("title") || "", libelle: n(b.innerText).slice(0, 60) }
      : null,
  };
};

/** La boite de la maison (Bestaetigen.jsx) : on attend qu elle s ouvre, on
 *  remplit TOUT ce qu elle demande — le motif ET le mot, qui peuvent coexister
 *  (Notation, Fuhrpark Fahrzeug) — puis on confirme. Un geste arrete sur une
 *  boite ne rend ni erreur ni compte : c est la dixieme forme du faux vert.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste FERME apres qu on a
 *  rempli tout ce que la boite reclame, c est un FAIT a dire : on rend
 *  `confirme: false` avec le nom du champ reste vide et le titre du bouton
 *  ferme (Bestaetigen.jsx:146-149 : ce titre nomme CE QUI MANQUE). On ne force
 *  aucun clic sur un bouton desactive, et on n appelle aucune porte du magasin
 *  par-dessus l ecran. */
async function frageBeantworten(page, texte, ancre = null) {
  const motif = (texte && String(texte).trim()) || spur(ancre || "geste");
  const boite = await warteAuf(page, boiteLesen, null, 8);
  if (!boite) return { ouverte: false, confirme: false };

  // REMPLIR UN CHAMP REACT : le setter natif du prototype, puis un `input` qui
  // bouillonne. Poser `.value` ne suffit pas, React ne le verrait pas.
  const rempli = await page.evaluate((motif) => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { boite: false };
    const tous = [...m.querySelectorAll(".frage-voll")];
    const estMot = (el) => el.tagName === "INPUT"
      && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const pose = (el, v) => {
      if (!el) return null;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus();
      setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return el.value;
    };
    const champMot = tous.find(estMot) || null;
    const champMotif = tous.find((el) => !estMot(el)) || null;
    return {
      boite: true,
      motif_pose: pose(champMotif, motif),
      // Le mot a retaper EST le placeholder du champ (Bestaetigen.jsx:124) :
      // aucun libelle traduit n entre ici.
      mot_pose: champMot ? pose(champMot, champMot.getAttribute("placeholder") || "") : null,
    };
  }, motif);
  await warten(400);

  // On relit la boite APRES avoir rempli : c est cette lecture-la qui dit si
  // le bouton s est ouvert, et sinon quel champ reste vide.
  const apres = (await page.evaluate(boiteLesen)) || boite;
  if (apres.bouton && apres.bouton.ferme) {
    const vide = [];
    if (apres.champ_motif && !apres.champ_motif.valeur) vide.push(`motif (${apres.champ_motif.balise}, aria-label « ${apres.champ_motif.label} »)`);
    if (apres.champ_mot && apres.champ_mot.valeur.toUpperCase() !== String(apres.champ_mot.attendu).toUpperCase()) vide.push(`mot a retaper (placeholder « ${apres.champ_mot.attendu} », saisi « ${apres.champ_mot.valeur} »)`);
    return { ouverte: true, boite: boite.texte, confirme: false, rempli, motif_ecrit: motif,
      champs: { motif: apres.champ_motif, mot: apres.champ_mot },
      bouton_ferme: apres.bouton,
      raison: `le bouton de confirmation « ${apres.bouton.libelle} » reste FERME apres remplissage — titre du bouton : « ${apres.bouton.titre || "(aucun)"} »${vide.length ? ` ; champ(s) encore non satisfait(s) : ${vide.join(" · ")}` : " ; tous les champs lus sont pourtant remplis"}` };
  }

  const confirme = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b || b.disabled || b.getAttribute("aria-disabled") === "true") return false;
    b.click(); return true;
  });
  await warten(700);
  const reste = await page.evaluate(() => !!document.querySelector(".modal.frage-box"));
  return { ouverte: true, boite: boite.texte, confirme, boite_encore_ouverte: reste,
    motif_ecrit: rempli && rempli.motif_pose ? motif : null,
    champs: { motif: apres.champ_motif, mot: apres.champ_mot },
    raison: confirme ? null : "le bouton de confirmation (.m-actions .btn-prim) a disparu ou s est referme entre la lecture et le clic" };
}

/** Le texte d une section reperee par l EMOJI de son `.sec-n` (jamais par son
 *  titre, qui est traduit). */
const sektion = (page, emoji) => page.evaluate((e) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === e);
  if (!s) return null;
  return { titre: n((s.querySelector(".sec-t") || {}).innerText), texte: n(s.innerText).slice(0, 1400) };
}, emoji);

/** Atteint un ecran par le menu lateral, en visant l ID DE VUE (`data-view`),
 *  le seul nom unique du menu : deux entrees peuvent porter le meme libelle. */
async function zurSeite(page, o, gruppe, eintrag, vue) {
  const nav = await naviZu(page, o, gruppe, eintrag, { vue });
  await warten(1500);
  return nav;
}

/** Le n-ieme onglet d un `.seg2.wide` (position, jamais libelle). */
const onglet = (page, idx) => klickSel(page, ".seg2.wide button", idx);

/** Un onglet du cockpit Unterkunft, par son PICTOGRAMME (hors tt()). 01.10.2026
 *  (clause 310) : la F2 du 30.09 a pose « 🧭 Entscheidung » EN TETE de la barre
 *  (UnterkunftBereich.jsx l.337-341 : 🧭 📊 🏠 🏗 📄) ; la position 1 ouvrait
 *  l Übersicht et la position 3 les Baustellen. Le clic est attendu par le FAIT
 *  (l onglet porte `on` et le squelette est parti), jamais par une duree. */
async function ukOnglet(page, bild, sek = 30) {
  const fin = Date.now() + sek * 1000;
  let geklickt = false, zuletzt = null;
  for (;;) {
    zuletzt = await page.evaluate(({ bild, geklickt }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bs = [...document.querySelectorAll(".uk-bereich .seg2.wide button")];
      const b = bs.find((x) => n(x.textContent).startsWith(bild));
      if (!b) return { da: false, rendus: bs.map((x) => n(x.textContent).slice(0, 24)) };
      const an = /\bon\b/.test(b.className);
      if (!an && !geklickt) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { da: true, an: false, klick: true }; }
      return { da: true, an, skel: !!document.querySelector(".uk-bereich .skel-karte") };
    }, { bild, geklickt }).catch(() => null);
    if (zuletzt && zuletzt.klick) geklickt = true;
    if (zuletzt && zuletzt.an && !zuletzt.skel) return { ok: true };
    if (Date.now() > fin) return { ok: false, lu: zuletzt };
    await warten(400);
  }
}

// ------------------------------------------------------------
//  24.09.2026 — LES OUTILS DES LIGNES 5 ET 6 (Fahrgemeinschaft sur le moyeu,
//  « Fahrer fehlt » seme puis retire). Attente par element, 240 s au plus.
// ------------------------------------------------------------
const SEK = 240;

/** Attend qu une fonction asynchrone rende une valeur vraie, 240 s au plus. */
async function warteAufNode(pruef, { sekunden = SEK, pas = 700 } = {}) {
  const t0 = Date.now();
  let wert = null;
  for (;;) {
    try { wert = await pruef(); } catch { wert = null; }
    if (wert) return { ok: true, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** La plaque du vehicule que le jeu de donnees donne a m01 (fz-05). */
const FZ_M01 = (() => {
  const z = (DATENSATZ.fahrzeugZuordnung || []).find((x) => x.maId === "m01");
  const f = z ? (DATENSATZ.fahrzeuge || []).find((x) => x.id === z.fahrzeugId) : null;
  return f ? f.kennzeichen : null;
})();

/** 24.09.2026 (tour 6c) — LA SCHICHT D ESSAI DU CONDUCTEUR (⑧) ET CE QUI LA
 *  GENE. Deux heures au matin : terminee a l horloge de la page (10:00) le
 *  jour meme du geste, donc constatable (`istFaellig`). */
const PROBE_UHRZEIT = "06:00-08:00";
const PROBE_VON = 6 * 60;
const PROBE_BIS = 8 * 60;
/** « 08:00-19:46 » → minutes ; `nacht` quand la fin passe minuit. */
const zeitSpanne = (s) => {
  const m = /(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/.exec(String(s || ""));
  if (!m) return null;
  const von = +m[1] * 60 + +m[2];
  const bis = +m[3] * 60 + +m[4];
  return { von, bis, nacht: bis <= von };
};
/** Une carte du MEME jour chevauche-t-elle la Schicht d essai ? Une heure
 *  illisible compte comme un chevauchement : on ne devine pas. */
const probeUeberschneidet = (uhrzeit) => {
  const s = zeitSpanne(uhrzeit);
  if (!s) return true;
  return s.von < PROBE_BIS && (s.nacht ? 24 * 60 : s.bis) > PROBE_VON;
};
/** Une Schicht de nuit de la VEILLE qui deborde sur ce matin au-dela de
 *  06:00 (« 22:00-07:00 »). */
const nachtInDenMorgen = (uhrzeit) => {
  const s = zeitSpanne(uhrzeit);
  return !!(s && s.nacht && s.bis > PROBE_VON);
};
/** L absence que le JEU DE DONNEES donne a un homme ce jour-la (datensatz.json,
 *  kalender.mitarbeiter.<id>.abwesenheit : krank, urlaub, formation « up »).
 *  Le semis en fait des Anträge accordes et des Schulungen, que la porte du
 *  plan refuse (ABWESEND, SCHULUNG : einsatzsteuerung/logic.js:475-490). */
const abwesendLautDatensatz = (maId, tagIso) => {
  const k = (((DATENSATZ.kalender || {}).mitarbeiter) || {})[maId];
  return ((k && k.abwesenheit) || []).find((a) => a && a.von && a.von <= tagIso && tagIso <= (a.bis || a.von)) || null;
};

/** Les cartes d une section de la Fahrgemeinschaft, reperee par l EMOJI de
 *  son `.sec-n`. Les pastilles se lisent par leur CLASSE (le texte est mis en
 *  capitales par `.wchip`) ; la carte « + Neue Fahrt » est ecartee. */
const fgKarten = (page, emoji) => page.evaluate((e) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === e);
  if (!sec) return null;
  return {
    karten: [...sec.querySelectorAll(".uk-karte")].map((c, i) => ({
      i,
      titel: n((c.querySelector(".uk-name") || {}).innerText),
      chips: [...c.querySelectorAll(".uk-kopf .wchip")].map((w) => ({ t: n(w.innerText), k: String(w.className || ""), title: w.getAttribute("title") || "" })),
      text: n(c.textContent).slice(0, 800),
      fakten: [...c.querySelectorAll(".uk-fakten span")].map((s) => n(s.textContent)),
      warn: n((c.querySelector(".warnrow") || {}).textContent),
      confirmable: !!(c.querySelector(".uk-akt .btn-dark") && !c.querySelector(".uk-akt .btn-dark").disabled),
      simulation: [...c.querySelectorAll(".uk-kopf .wchip")].some((w) => /simulation/i.test(n(w.innerText))),
      zuruecknehmen: !!c.querySelector('[data-geste="bestaetigung-zuruecknehmen"]'),
    })).filter((k) => !k.titel.startsWith("+")),
  };
}, emoji);

/** Le statut d une FG traitee se lit dans SA pastille (la premiere). */
const istGruen = (k) => !!(k && k.chips && k.chips[0] && /\bgreen\b/.test(k.chips[0].k));

/** « ↩ Bestätigung zurücknehmen » sur la carte « ✓ » qui porte `treff`, motif
 *  obligatoire ; relu quand la pastille quitte le vert ET que la ligne du
 *  retrait porte le motif. */
async function fgZuruecknehmen(page, treff, motif) {
  const klick = await page.evaluate((treff) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "✓");
    const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n(x.textContent).includes(treff));
    const b = c && c.querySelector('[data-geste="bestaetigung-zuruecknehmen"]');
    if (!b || b.disabled) return { ok: false, grund: "la carte ne porte pas « ↩ Bestätigung zurücknehmen » (data-geste) actif" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, treff);
  if (!klick.ok) return { ok: false, grund: klick.grund };
  const box = await frageBeantworten(page, motif, "fg-bestaetigung-zuruecknehmen");
  if (!box.ouverte || !box.confirme) return { ok: false, grund: `la boite du retrait : ${box.raison || "elle ne s ouvre pas"}`, box };
  const weg = await warteAufNode(async () => {
    const k = ((await fgKarten(page, "✓")) || { karten: [] }).karten.find((x) => x.text.includes(treff));
    return k && !istGruen(k) && k.warn.includes(motif.slice(0, 40)) ? k : null;
  });
  return weg.ok ? { ok: true, nach_s: weg.s, chips: weg.wert.chips, warn: weg.wert.warn }
    : { ok: false, grund: `la carte « ${treff} » reste verte, ou sans le motif du retrait, ${weg.s} s apres la confirmation` };
}

/** L onglet « Fahrten » au jour `tag`, et ses cartes. */
async function fahrtenAmTag(page, o, tag) {
  const nav = await zurSeite(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "fahrgemeinschaft");
  if (!nav.ok) return { ok: false, grund: `ecran Fahrgemeinschaft non atteint : ${nav.grund}`, karten: [] };
  if (!await onglet(page, 1)) return { ok: false, grund: "le deuxieme onglet (.seg2.wide, Fahrten) est absent", karten: [] };
  const feld = await warteAuf(page, () => !!document.querySelector(".kf-lt-akt input[type=date]"), null, SEK);
  if (!feld) return { ok: false, grund: "le champ de jour de l onglet Fahrten ne parait pas", karten: [] };
  await setzeFeld(page, ".kf-lt-akt input[type=date]", tag, 0);
  const sec = await warteAuf(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🚗");
    return !!(s && [...s.querySelectorAll(".uk-karte .uk-name")].some((x) => n(x.innerText).startsWith("+")));
  }, null, SEK);
  if (!sec) return { ok: false, grund: "la section « 🚗 » et sa carte « + Neue Fahrt » ne se rendent pas", karten: [] };
  await warten(800);
  return { ok: true, karten: ((await fgKarten(page, "🚗")) || { karten: [] }).karten };
}

/** Attend, sur l onglet « Fahrten » du jour `tag`, que `pruef(cartes)` rende
 *  une valeur : la liste se relit chaque seconde, et l ecran se rouvre toutes
 *  les trente secondes (une liste qui ne se rafraichirait pas seule ne doit
 *  pas se lire comme une absence). 240 s au plus. */
async function fahrtKarteAbwarten(page, o, tag, pruef, { sekunden = SEK } = {}) {
  const t0 = Date.now();
  let geoeffnet = 0;
  let wert = null;
  for (;;) {
    if (Date.now() - geoeffnet > 30000) { await fahrtenAmTag(page, o, tag); geoeffnet = Date.now(); }
    const karten = ((await fgKarten(page, "🚗")) || { karten: [] }).karten;
    try { wert = pruef(karten); } catch { wert = null; }
    if (wert) return { ok: true, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(1000);
  }
}

/** Pose une valeur dans le formulaire « + Neue Fahrt » (meme lecture que le
 *  lot fahrgemeinschaft-1 : `list=fg-baustellen`, `type=number`, champs
 *  libres par leur ordre, selecteurs par le contenu de leurs options). */
const fahrtFeld = (page, was, wert, idx = 0) => page.evaluate(({ was, wert, idx }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
  const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
  if (!c) return { ok: false, grund: "la carte « + Neue Fahrt » n est pas rendue" };
  const poser = (el, v) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
    if (el.tagName !== "SELECT") el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: String(el.value || "") };
  };
  if (was === "baustelle") {
    const el = c.querySelector('.fgrid input[list="fg-baustellen"]');
    return el ? poser(el, wert) : { ok: false, grund: "le champ du chantier (input[list=fg-baustellen]) manque" };
  }
  if (was === "plaetze") {
    const el = c.querySelector('.fgrid input[type="number"]');
    return el ? poser(el, wert) : { ok: false, grund: "le champ des places manque" };
  }
  if (was === "text") {
    const el = [...c.querySelectorAll('.fgrid input:not([type="number"])')][idx];
    return el ? poser(el, wert) : { ok: false, grund: `le champ libre n° ${idx + 1} manque` };
  }
  for (const s of [...c.querySelectorAll(".fgrid select")]) {
    const op = [...s.options].find((x) => n(x.text) === n(wert) || n(x.text).startsWith(n(wert)));
    if (!op) continue;
    if (op.disabled) return { ok: false, grund: `l option « ${n(op.text)} » est fermee` };
    return poser(s, op.value);
  }
  return { ok: false, grund: `aucun selecteur du formulaire n offre « ${wert} »` };
}, { was, wert, idx });

/** AUDIT DU 08.10.2026 (lot 1) · FAHRER ET FAHRZEUG SONT DES JOSANWAHL.
 *  FahrgemeinschaftBereich.jsx l.522 et l.527 : dans la carte « + Neue
 *  Fahrt », la PREMIERE liste de la maison du `.fgrid` est le Fahrer
 *  (« — Fahrer — » puis les noms), la SECONDE le Fahrzeug (« — Fahrzeug — »,
 *  « Privatauto », puis les plaques, une plaque bloquee portant « — motif »
 *  et restant desactivee). L ancien geste cherchait `.fgrid select` : il ne
 *  trouvait rien et rendait « aucun selecteur n offre … ». La carte est
 *  reperee comme avant (section 🚗, `.uk-name` qui commence par « + »), un
 *  repere est pose sur elle, et la liste se vise par son RANG dans la carte. */
async function fahrtWahl(page, welche, wert) {
  const da = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
    const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
    document.querySelectorAll("[data-be-ziel=\"fg-neue-fahrt\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!c) return false;
    c.setAttribute("data-be-ziel", "fg-neue-fahrt");
    return true;
  });
  if (!da) return { ok: false, grund: "la carte « + Neue Fahrt » n est pas rendue" };
  const r = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"fg-neue-fahrt\"] .fgrid", index: welche === "fahrer" ? 0 : 1 },
    wert, { marke: `fg-neue-fahrt-${welche}` });
  return r.ok ? { ok: true, gelesen: r.text, art: r.art, treffer: r.treffer } : { ok: false, art: r.art || null, grund: r.grund };
}

/** La Fahrt de `fahrer` vers `titel` au jour `tag`, posee par le formulaire
 *  et relue par sa carte (chantier, point de depart, « 👤 » du conducteur). */
async function fahrtAnlegen(page, o, tag, titel, ort, fahrer, kennzeichen) {
  const fg = await fahrtenAmTag(page, o, tag);
  if (!fg.ok) return { ok: false, grund: fg.grund };
  const schon = fg.karten.find((k) => k.titel.includes(titel) && k.text.includes(ort));
  if (schon) return { ok: true, schon: true, fakten: schon.fakten };
  const gesetzt = {
    baustelle: await fahrtFeld(page, "baustelle", titel),
    plaetze: await fahrtFeld(page, "plaetze", "3"),
    abfahrt: await fahrtFeld(page, "text", "05:30", 1),
    ort: await fahrtFeld(page, "text", ort, 2),
    fahrzeug: await fahrtWahl(page, "fahrzeug", kennzeichen),
    fahrer: await fahrtWahl(page, "fahrer", fahrer),
  };
  const fehlt = Object.entries(gesetzt).filter(([, v]) => !v.ok);
  if (fehlt.length) return { ok: false, gesetzt, grund: `le formulaire refuse : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
  await warten(400);
  const klick = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
    const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).startsWith("+"));
    const b = c && c.querySelector(".fakt button.btn-prim");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « Anlegen » est absent ou ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  });
  if (!klick.ok) return { ok: false, gesetzt, grund: klick.grund };
  const da = await warteAufNode(async () => {
    const t = await toastLesen(page);
    if (t && t.typ === "err") return { refus: t.texte };
    const k = ((await fgKarten(page, "🚗")) || { karten: [] }).karten.find((x) => x.titel.includes(titel) && x.text.includes(ort));
    return k && k.fakten.some((f) => f.startsWith("👤") && f.includes(fahrer)) ? { karte: k } : null;
  });
  if (!da.ok) return { ok: false, gesetzt, grund: `la Fahrt « ${titel} » ne se relit pas avec son conducteur en ${da.s} s` };
  if (da.wert.refus) return { ok: false, gesetzt, grund: `la porte refuse la Fahrt : « ${da.wert.refus} »` };
  return { ok: true, schon: false, fakten: da.wert.karte.fakten, chips: da.wert.karte.chips };
}

/** Met au Papierkorb (🗑, motif) chaque Fahrt du jour affiche dont le chantier
 *  porte `titel`, et relit sa disparition. Les Fahrten de la campagne ne sont
 *  jamais visees : leur chantier ne porte pas ce nom. */
async function fahrtenLoeschen(page, titel, motif) {
  const schritte = [];
  for (let tour = 0; tour < 4; tour++) {
    const vorher = ((await fgKarten(page, "🚗")) || { karten: [] }).karten.filter((k) => k.titel.includes(titel));
    if (!vorher.length) return { ok: true, schritte };
    const klick = await page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🚗");
      const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(titel));
      const b = c && [...c.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText) === "🗑");
      if (!b || b.disabled) return { ok: false, grund: "la carte n offre pas « 🗑 » actif" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, titel);
    if (!klick.ok) return { ok: false, schritte, grund: klick.grund };
    const box = await frageBeantworten(page, motif, "fg-fahrer-fehlt/fahrt-entfernen");
    if (!box.ouverte || !box.confirme) return { ok: false, schritte, grund: `la boite du 🗑 : ${box.raison || "elle ne s ouvre pas"}` };
    const weg = await warteAufNode(async () => {
      const k = ((await fgKarten(page, "🚗")) || { karten: [] }).karten.filter((x) => x.titel.includes(titel));
      return k.length < vorher.length ? true : null;
    });
    schritte.push({ weg: weg.ok, s: weg.s });
    if (!weg.ok) return { ok: false, schritte, grund: `la Fahrt « ${titel} » est encore a l ecran ${weg.s} s apres le 🗑` };
  }
  return { ok: false, schritte, grund: "des Fahrten d essai restent apres quatre retraits" };
}

export const GESTE = {

  // ============================================================
  //  ① ANTRAGE — « ☎ Abwesenheit erfassen » (App.jsx:8198-8256, 8419-8443).
  //
  //  Le formulaire pose Mitarbeiter, Art, von, bis, Notiz ; `telErfassen`
  //  rend le statut « genehmigt » tout de suite quand le role peut decider le
  //  type (Krank : l Einsatzleitung le peut, App.jsx:8086-8088). Deux gardes
  //  peuvent refuser AVANT toute ecriture, et toutes deux parlent par un toast
  //  de type « err » : la FORME de la date (S23) et le CHEVAUCHEMENT avec une
  //  absence deja posee (S36). On lit donc le toast, et on essaie l homme
  //  suivant quand la periode se heurte a une absence du monde joue.
  //
  //  DATES CHOISIES HORS CAMPAGNE (12 et 13.10.2026) : aucune Schicht, aucun
  //  euro que l oracle attend, et aucun risque de doubler un conge du monde.
  // ============================================================
  "einsatzleiter-antr-telephonique": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Anträge", "antr");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Anträge non atteint : ${nav.grund}` };

    const notiz = `${MARKE} telefonisch`;
    const von = "2026-10-12", bis = "2026-10-13";

    // 4. LE REJEU NE DUPLIQUE PAS : la marque est-elle deja a l ecran ?
    const dejaLa = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const r = [...document.querySelectorAll(".antrag-row")].find((x) => n(x.innerText).includes(marke));
      if (!r) return null;
      const sec = r.closest("section.sec");
      return { ligne: n(r.innerText).slice(0, 320),
        groupe: sec ? n((sec.querySelector(".sec-t") || {}).innerText) : null };
    }, notiz);
    if (dejaLa) return { statut: "PASS", lu: { deja_pose_dans_un_lauf_precedent: true, ...dejaLa } };

    const essais = [];
    for (const maId of ["m15", "m14", "m13"]) {
      const nom = maName(maId);
      const forme = await page.evaluate(() => !!document.querySelector(".tel-form"));
      if (!forme) {
        // Le bouton « ☎ Abwesenheit erfassen » : celui qui n est PAS dans le
        // formulaire (« ☎ Erfassen » porte le meme emoji, App.jsx:8440).
        const ouvert = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const b = [...document.querySelectorAll("button")]
            .find((x) => n(x.innerText).startsWith("☎") && !x.closest(".tel-form"));
          if (!b) return false;
          b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
        });
        if (!ouvert) {
          return { statut: "BLOCKED", lu: { essais, sektion_tel: await sektion(page, "☎") },
            grund: "aucun bouton « ☎ Abwesenheit erfassen » hors du formulaire sur l ecran Anträge : la saisie bureau n est pas offerte a ce profil" };
        }
        await warten(700);
      }

      // AUDIT DU 08.10.2026 (lot 1) : les deux listes du formulaire ☎ sont
      // des JosanWahl (App.jsx l.12968 et l.12973). L ancien geste visait
      // `.tel-form select` et cherchait « M15 » dans le libelle : depuis la
      // decision 456 l option porte le NOM nu (`m.name`), et la balise n existe
      // plus. Le Mitarbeiter se choisit par son nom, en EGALITE ; l Art par son
      // rang 0 (« 🤒 Krankmeldung (AU) », valeur `krank`, libelle traduit).
      const maWahl = await waehlen(page, null, { innerhalb: ".tel-form", index: 0 }, nom, { genau: true, marke: "tel-mitarbeiter" });
      await warten(300);
      const artWahl = maWahl.ok ? await waehlen(page, null, { innerhalb: ".tel-form", index: 1 }, 0, { marke: "tel-art" }) : null;
      await warten(300);
      const champs = {
        mitarbeiter: maWahl.ok ? maWahl.text : false,
        mitarbeiter_grund: maWahl.ok ? null : maWahl.grund,
        art: artWahl && artWahl.ok ? artWahl.text : false,
        von: await setzeFeld(page, ".tel-form input[type=date]", von, 0),
        bis: await setzeFeld(page, ".tel-form input[type=date]", bis, 1),
        notiz: await setzeFeld(page, ".tel-notiz input", notiz, 0),
      };
      if (!champs.mitarbeiter || !champs.von) {
        return { statut: "BLOCKED", lu: { essais, champs },
          grund: `le formulaire « ☎ » ne prend pas ses champs (Mitarbeiter=${champs.mitarbeiter}, von=${champs.von}) : la liste des Mitarbeiter ou le champ de date manque` };
      }
      await warten(300);

      // Le toast d AVANT le clic : il sert a ne pas prendre le refus de
      // l essai precedent pour celui-ci.
      const toastAvant = await toastLesen(page);
      const envoye = await klickSel(page, ".tel-akt .btn-dark", 0);
      if (!envoye) {
        return { statut: "BLOCKED", lu: { essais, champs },
          grund: "le bouton « ☎ Erfassen » (.tel-akt .btn-dark) est absent ou desactive" };
      }
      // 1. ON MESURE L EFFET, PAS LE CLIC. LE FAIT est que `telErfassen` FERME
      //    le formulaire quand elle a ecrit (App.jsx:8254 : setTeOffen(false))
      //    et le laisse ouvert quand elle a refuse.
      //
      //    UN REFUS EXIGE SON MOTIF (decision du 09.08), et le motif ne vit que
      //    dans le toast. Le lire APRES dix secondes d attente pleine, c etait
      //    le lire dix secondes apres sa disparition : le pupitre apprenait que
      //    trois hommes etaient refuses et RIEN sur la raison. Le toast se
      //    releve donc DANS la boucle, et la boucle s arrete des que le
      //    formulaire se ferme OU qu un toast « err » NEUF parait.
      const mesure = await warteAuf(page, (avant) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const l = [...document.querySelectorAll("[data-testid=toast]")];
        const d = l[l.length - 1];
        const toast = d ? { texte: n(d.innerText).slice(0, 240), typ: d.getAttribute("data-typ") || "" } : null;
        const ferme = !document.querySelector(".tel-form");
        const refusNeuf = !!(toast && toast.typ === "err" && toast.texte !== avant);
        if (!ferme && !refusNeuf) return null;
        return { ferme, toast, refus_neuf: refusNeuf };
      }, (toastAvant && toastAvant.texte) || null, 10);
      const ferme = !!(mesure && mesure.ferme);
      const toast = (mesure && mesure.toast) || await toastLesen(page);
      essais.push({ maId, nom, champs, formulaire_ferme: ferme, toast,
        motif_du_refus: mesure && mesure.refus_neuf ? toast.texte : null });

      // Un refus (chevauchement, forme de date) laisse le formulaire ouvert :
      // on essaie l homme suivant plutot que de conclure a tort.
      if (!ferme) continue;

      const ligne = await warteAuf(page, (marke) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const r = [...document.querySelectorAll(".antrag-row")].find((x) => n(x.innerText).includes(marke));
        if (!r) return null;
        const sec = r.closest("section.sec");
        return { ligne: n(r.innerText).slice(0, 320),
          groupe: sec ? n((sec.querySelector(".sec-t") || {}).innerText) : null };
      }, notiz, 20);

      if (ligne) {
        ETAT.telName = nom;
        ETAT.telVon = von;
        await schreibungenAbwarten(page, 60);
        return { statut: "PASS", lu: { mitarbeiter: nom, art: "krank", von, bis, notiz,
          toast: toast && toast.texte, ...ligne, essais } };
      }
      return { statut: "FAIL", lu: { essais, toast },
        grund: `« ☎ Erfassen » accepte sans erreur pour ${nom}, mais aucune .antrag-row ne porte « ${notiz} » apres 20 s : la saisie n est pas relue a l ecran` };
    }

    // Chaque refus rend SON motif, saisi au vol : un BLOCKED qui ne dit pas
    // pourquoi ne vaut rien au pupitre.
    const motifs = essais
      .map((e) => `${e.nom} : ${e.motif_du_refus || (e.toast && e.toast.texte) || "aucun toast rendu"}`)
      .join(" · ");
    return { statut: "BLOCKED", lu: { essais, motifs },
      grund: `les trois candidats (M15, M14, M13) sont refuses sur la periode ${von} au ${bis} : le formulaire « ☎ » reste ouvert apres chaque « Erfassen ». Motifs lus a l ecran — ${motifs}` };
  },

  // ============================================================
  //  ② ANTRAGE — L AU QUI MANQUE (AbwesenheitenView.jsx:291-334).
  //
  //  UNE LECTURE, et c est le fait meme de la fiche : la liste ignore le
  //  filtre « nur aktuelle & kommende », donc un Krank passe sans justificatif
  //  RESTE visible. La section vit sur l ecran Abwesenheiten, reperee par
  //  l emoji « 📎 » de son `.sec-n`. La porte de depot est un `<label
  //  class="filebtn">` qui cache un `<input type=file>` : on ne depose aucun
  //  fichier (une sonde n apporte pas de papier), on prouve que la porte EST
  //  la, ce que la fiche annonce en propre (« nachreichen accepte un fichier
  //  cote Dispo »).
  //
  //  L ancre ① vient de poser une Krankmeldung sans piece : si elle a reussi,
  //  l homme doit paraitre ICI. C est la relecture la plus forte possible.
  // ============================================================
  "einsatzleiter-antr-au-fehlt": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Abwesenheiten", "abwesenheiten");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Abwesenheiten non atteint : ${nav.grund}` };

    const lu = await warteAuf(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📎");
      if (!s) return null;
      const lignes = [...s.querySelectorAll(".kf-item")].map((k) => ({
        texte: n(k.innerText).slice(0, 220),
        porte_de_depot: !!k.querySelector("label.filebtn input[type=file]"),
      }));
      return { titre: n((s.querySelector(".sec-t") || {}).innerText), lignes,
        hinweis: n((s.querySelector(".hint") || {}).innerText).slice(0, 260) };
    }, null, 15);

    if (!lu) {
      return { statut: "BLOCKED", lu: { sections: await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 12)) },
        grund: "aucune section « 📎 » (KRANKMELDUNG OHNE AU-BESCHEINIGUNG) sur l ecran Abwesenheiten : `krankOhneAU` ne rend aucun dossier, la liste ne se monte pas (AbwesenheitenView.jsx:314 rend null quand elle est vide)" };
    }
    if (!lu.lignes.length) {
      return { statut: "FAIL", lu,
        grund: "la section « 📎 » se monte mais ne porte aucune ligne : elle ne devrait pas exister sans dossier (AbwesenheitenView.jsx:314)" };
    }

    const mien = ETAT.telName ? lu.lignes.find((l) => l.texte.includes(ETAT.telName)) : null;
    const avecPorte = lu.lignes.filter((l) => l.porte_de_depot).length;
    // LE VERDICT PORTE LE FAIT DE LA FICHE, pas le simple fait qu une liste a
    // des lignes. Compter les lignes rendait le MEME vert si la porte de depot
    // disparaissait de l ecran — or c est elle que la fiche annonce en propre
    // (« nachreichen accepte un fichier côté Dispo », AbwesenheitenView.jsx:
    // 322-334), et elle se rend des que `setAntraege` est passe, ce qui est le
    // cas pour ce profil (App.jsx:3387).
    if (!avecPorte) {
      return { statut: "FAIL", lu: { ...lu, dossiers: lu.lignes.length },
        grund: `les ${lu.lignes.length} dossiers sans AU se lisent, mais AUCUNE ligne ne porte la porte de depot (label.filebtn input[type=file]) : le guichet papier promis par la fiche n existe pas a l ecran, alors que setAntraege est bien passe a AbwesenheitenView pour ce profil (App.jsx:3387)` };
    }
    return { statut: "PASS", lu: { ...lu, dossiers: lu.lignes.length, avec_porte_de_depot: avecPorte,
      ligne_de_la_saisie_telefonique: mien ? mien.texte : null,
      note: mien ? "la Krankmeldung posee par l ancre einsatzleiter-antr-telephonique est bien reclamee ici"
        : "aucune ligne ne porte le nom pose par l ancre precedente : la liste lue est celle du monde joue" } };
  },

  // ============================================================
  //  ③ EINSATZ-FREIGABE — TRANCHER (AbwesenheitenView.jsx:80-242).
  //
  //  Un cas « offen » est un `.kf-item.orange` de la section « ⚖ ». Il porte
  //  le nom, la periode, le compte de Schichten touchees et, par Schicht, la
  //  marque « ✓ bestätigt » ou « ⏳ nicht bestätigt » (n°110). Le motif se
  //  saisit dans le `textarea` A COTE (facultatif pour freigeben, Pflicht pour
  //  ablehnen), puis `frage()` le relit avant le geste.
  //
  //  ON CHOISIT « FREIGEBEN » : « Ablehnen » laisse l homme dans ses Schichten
  //  malgre un conge accorde, et il exige un motif. L ancre ④ reprend ensuite
  //  CETTE decision-la, reconnue a son motif marque.
  //
  //  CE LOT NE PROMET PAS DE REMETTRE LA MAISON DANS L ETAT OU IL L A TROUVEE.
  //  ④ est une ancre a part : si elle est BLOCKED ou FAIL, la decision posee
  //  ici RESTE dans le monde, et c est un fait que le pupitre doit lire dans le
  //  rapport plutot que dans une promesse d en-tete.
  //
  //  LE MOIS CLOS REFUSE : `einsatzFreigabeEntscheiden` appelle
  //  `monatsWache(alt.von)` (verwaltung/repository.js:1891). Un conge de
  //  septembre rendra « Monat ist abgeschlossen … » dans un toast « err » : ce
  //  refus est un resultat honnete, rendu BLOCKED avec le mot exact.
  // ============================================================
  "einsatzleiter-freigabe-decider": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Abwesenheiten", "abwesenheiten");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Abwesenheiten non atteint : ${nav.grund}` };

    const etat = await warteAuf(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⚖");
      if (!s) return null;
      const offen = [...s.querySelectorAll(".kf-item.orange")].map((k) => ({
        nom: n((k.querySelector("b") || {}).innerText).replace(/^🏖\s*/, ""),
        texte: n(k.innerText).slice(0, 320),
        schichten: [...k.querySelectorAll(".abw-chip")].map((c) => n(c.innerText)).slice(0, 8),
        boutons: !!k.querySelector(".bst-ok") && !!k.querySelector(".bst-nein"),
        sans_droit: /⏳/.test(n((k.querySelector(".hint") || {}).innerText)) && !k.querySelector(".bst-ok"),
      }));
      return { titre: n((s.querySelector(".sec-t") || {}).innerText), offen,
        entschieden: [...s.querySelectorAll(".abw-fg-entschieden")].map((d) => n(d.innerText).slice(0, 200)) };
    }, null, 15);

    if (!etat) {
      // POURQUOI CE BLOCKED EST JUSTE, ET QUI DEVRAIT POSER LE FAIT.
      // `EinsatzFreigaben` rend null tant qu il n existe AUCUN cas — ni ouvert
      // ni tranche (AbwesenheitenView.jsx:180). Un cas nait d un SEUL fait :
      // un Urlaub GENEHMIGT qui recouvre des Schichten deja planifiees
      // (`einsatzFreigabeAnfordern`, App.jsx:8159 → verwaltung/repository.js:1824).
      // Ce fait est pose par CELUI QUI APPROUVE le conge — chefin, teamleiter
      // ou master (App.jsx:8125, urlaub) — jamais par l Einsatzleitung, qui ne
      // peut que TRANCHER (`darfEinsatzFreigabe`, verwaltung/repository.js:220 ;
      // domaine roles.js:776). La saisie telephonique de CE lot (①) n y aide
      // pas : pour l Einsatzleitung un Urlaub reste « eingereicht »
      // (App.jsx:8256 → sofort=false), donc jamais genehmigt, donc sans
      // Freigabe. Ce lot ne peut donc pas fabriquer sa propre precondition sans
      // qu un AUTRE profil approuve d abord un conge chevauchant une Schicht.
      return { statut: "BLOCKED", lu: null,
        grund: `${ENTSCHEIDUNG_3}. `
          + "aucune section « ⚖ » (EINSATZ FREIGEBEN) sur l ecran Abwesenheiten : `EinsatzFreigaben` rend null tant qu il n existe AUCUN cas, ni ouvert ni tranche (AbwesenheitenView.jsx:180). Le cas nait d un Urlaub GENEHMIGT qui recouvre des Schichten planifiees (App.jsx:8159 → verwaltung/repository.js:1824), pose par CELUI QUI APPROUVE le conge — chefin / teamleiter / master (App.jsx:8125), jamais par l Einsatzleitung, qui ne fait que trancher (roles.js:776). Sa propre saisie telephonique n y aide pas : un Urlaub saisi par l Einsatzleitung reste « eingereicht » (App.jsx:8256, sofort=false), jamais genehmigt." };
    }
    if (!etat.offen.length) {
      return { statut: "BLOCKED", lu: etat,
        grund: `${ENTSCHEIDUNG_3}. `
          + "la section « ⚖ » ne porte aucun cas « offen » : la precondition est un Urlaub GENEHMIGT qui recouvre des Schichten planifiees, et l Einsatzleitung ne peut pas l approuver elle meme (App.jsx:8086, urlaub = chefin / teamleiter / master)." };
    }
    // 24.09.2026 — SEUL LE CAS DU MOYEU SE TRANCHE. Un cas de la campagne
    // n est jamais pris : le decider ecrirait une decision de l Einsatzleitung
    // sur le conge d un homme reel, que seule une reprise a motif defait —
    // et la reprise efface le nom du decideur d origine.
    const istHubFall = (k) => norm(k.texte).includes(norm(BE_HUB.m01)) && /BE-EL2/.test(k.texte + " " + (k.schichten || []).join(" "));
    const cas = etat.offen.find((k) => k.boutons && istHubFall(k));
    if (!cas && etat.offen.some((k) => k.boutons)) {
      return { statut: "BLOCKED", lu: { offen: etat.offen.map((k) => k.texte.slice(0, 160)) },
        grund: `${ENTSCHEIDUNG_3}. La section porte ${etat.offen.length} cas « offen », mais AUCUN n est celui du moyeu (${BE_HUB.m01} sur une Schicht « BE-EL2 ») : ce sont des conges de la campagne, et ce lot ne les tranche pas.` };
    }
    if (!cas) {
      return { statut: "BLOCKED", lu: etat,
        grund: "le cas ouvert se lit mais ne porte ni « ✓ Freigeben » (.bst-ok) ni « ✕ Ablehnen » (.bst-nein) : `darfEinsatzFreigabe` refuse ce profil et l ecran rend « Entscheidung: Einsatzleitung » a la place des boutons (AbwesenheitenView.jsx:238-241)" };
    }

    // Le motif porte la marque, l ancre et le jour : il est saisi dans le
    // champ A COTE du cas, relu par la boite (details), et il est la SEULE
    // chose qui permette a ④ de reconnaitre SA propre decision plus tard.
    const motif = `${spur("einsatzleiter-freigabe-decider")} — Baustelle hält ohne ihn, Einsatz freigegeben`;
    const pose = await page.evaluate(({ nom, motif }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item.orange")]
        .find((x) => n(x.innerText).includes(nom) && x.querySelector(".bst-ok"));
      const ta = k && k.querySelector("textarea");
      if (!ta) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, motif);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { nom: cas.nom, motif });
    await warten(300);

    const clique = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item.orange")]
        .find((x) => n(x.innerText).includes(nom) && x.querySelector(".bst-ok"));
      const b = k && k.querySelector(".bst-ok");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, cas.nom);
    if (!clique) return { statut: "FAIL", lu: { etat, cas, pose }, grund: "le bouton « ✓ Freigeben » (.bst-ok) du cas ouvert est introuvable ou desactive" };

    // 2. LE CLIC OUVRE UNE QUESTION : elle nomme l homme, la periode et le
    //    nombre de Schichten touchees. On la relit, puis on confirme.
    //    La boite de « Freigeben » ne demandait aucun texte (AbwesenheitenView.jsx:
    //    120-130 : elle RELIT le motif du champ d a cote dans `details`). On lui
    //    presente tout de meme le motif marque : si elle gagne un champ
    //    « Grund », il est rempli d avance, et la recette ne reste pas plantee
    //    sur un bouton ferme.
    const boite = await frageBeantworten(page, motif, "einsatzleiter-freigabe-decider");
    if (!boite.ouverte) return { statut: "FAIL", lu: { etat, cas, pose, boite }, grund: "la boite de confirmation (frage(), Bestaetigen.jsx) ne s est pas ouverte apres « ✓ Freigeben »" };
    if (!boite.confirme) return { statut: "FAIL", lu: { etat, cas, boite }, grund: `la boite de « ✓ Freigeben » s ouvre mais elle ne se laisse pas confirmer : ${boite.raison || "son bouton (.m-actions .btn-prim) est absent"}` };

    await warten(1200);
    const toast = await toastLesen(page);
    if (toast && toast.typ === "err") {
      return { statut: "BLOCKED", lu: { etat, cas, boite, toast },
        grund: `la porte refuse la decision : « ${toast.texte} » (einsatzFreigabeEntscheiden passe par monatsWache(von), verwaltung/repository.js:1891)` };
    }

    // 3. LA RELECTURE MESURE UNE DIFFERENCE, PAS UN ETAT.
    //
    //    `einsatzFreigaben()` porte UNE entree par ANTRAG, pas par homme : le
    //    meme Mitarbeiter peut avoir deux conges approuves qui touchent des
    //    Schichten, l un deja tranche plus tot dans la campagne, l autre
    //    « offen ». Chercher « une ligne ✓ a son nom » acceptait alors la
    //    VIEILLE ligne et rendait vert un geste qui n avait rien pose.
    //    `etat.entschieden` a ete lu AVANT le clic : on exige une ligne qui n y
    //    etait pas.
    //
    //    ET ON EXIGE LE DEPLACEMENT que la fiche annonce en propre (« Une
    //    libération retire réellement l'homme de ses Schichten planifiées ») :
    //    le cas TRANCHE — celui-la, mot pour mot, pas un homonyme de dossier —
    //    doit avoir quitte la file « offen ». Les AUTRES cas ouverts du meme
    //    homme, eux, ont le droit de rester : ils ne sont pas ce geste.
    const apres = await warteAuf(page, ({ nom, avant, casTexte }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const neuves = [...document.querySelectorAll(".abw-fg-entschieden")]
        .map((x) => ({ el: x, t: n(x.innerText) }))
        .filter((o) => o.t.includes(nom) && !avant.includes(o.t.slice(0, 200)));
      if (!neuves.length) return null;
      const d = neuves[0];
      const orange = [...document.querySelectorAll(".kf-item.orange")].map((k) => n(k.innerText).slice(0, 320));
      return { ligne: d.t.slice(0, 260), signe_freigegeben: d.t.startsWith("✓"),
        reprise_offerte: !!d.el.querySelector("button"),
        lignes_neuves: neuves.length,
        ce_cas_encore_offen: orange.includes(casTexte),
        autres_cas_offen_au_nom: orange.filter((t) => t.includes(nom)).length };
    }, { nom: cas.nom, avant: etat.entschieden, casTexte: cas.texte }, 25);

    if (!apres) {
      return { statut: "FAIL", lu: { etat, cas, boite, toast },
        grund: `aucune ligne .abw-fg-entschieden NEUVE (absente des ${etat.entschieden.length} lignes tranchees lues AVANT le geste) ne porte « ${cas.nom} » apres 25 s : la decision n est pas relue a l ecran` };
    }
    if (!apres.signe_freigegeben) {
      return { statut: "FAIL", lu: { etat, cas, apres, toast },
        grund: `la ligne tranchee de « ${cas.nom} » ne commence pas par le signe « ✓ » de freigegeben : ${apres.ligne}` };
    }
    if (apres.ce_cas_encore_offen) {
      return { statut: "FAIL", lu: { etat, cas, apres, toast },
        grund: `la decision se relit, mais le cas tranche est TOUJOURS dans la file « offen » (le meme .kf-item.orange, mot pour mot) : l homme n est pas sorti de ses Schichten, ce que la fiche annonce comme l effet meme de la libération` };
    }
    ETAT.freigabeNom = cas.nom;
    await schreibungenAbwarten(page, 60);
    return { statut: "PASS", lu: { cas_ouvert: cas, motif, boite: boite.boite, toast: toast && toast.texte, apres } };
  },

  // ============================================================
  //  ④ EINSATZ-FREIGABE — REPRENDRE (AbwesenheitenView.jsx:154-178).
  //
  //  Le bouton « ↩ Entscheidung zurücknehmen » n existe QUE sur une decision
  //  HUMAINE (freigegeben / abgelehnt) : « ⊘ hinfällig » et « ⊘ entfallen » ne
  //  sont la decision de personne. La boite exige un MOTIF avant le geste.
  //
  //  ON NE REPREND QUE LA DECISION DE L ANCRE ③, reconnue a son motif marque :
  //  rouvrir un arbitrage du monde joue serait defaire ce qu on n a pas fait,
  //  et aucun chemin de sortie — surtout pas un FAIL — ne saurait le refermer.
  //  Sans ligne marquee, l ancre rend BLOCKED en nommant ce qui manque.
  //
  //  LA RELECTURE EST UN DEPLACEMENT, ET LE DEPART SE MESURE AUSSI : on compte
  //  AVANT le geste les `.kf-item.orange` deja au nom de l homme, puis on exige
  //  qu il y en ait UN DE PLUS apres, ET que la ligne tranchee reprise ait
  //  disparu, mot pour mot. Un homme qui portait deja un autre conflit ouvert
  //  ne suffit plus a rendre vert une reprise qui n a rien fait.
  // ============================================================
  "einsatzleiter-freigabe-zuruecknehmen": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Abwesenheiten", "abwesenheiten");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Abwesenheiten non atteint : ${nav.grund}` };

    const etat = await warteAuf(page, ({ prefere, marke }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⚖");
      if (!s) return null;
      const lignes = [...s.querySelectorAll(".abw-fg-entschieden")].map((d) => ({
        texte: n(d.innerText).slice(0, 240), reprise: !!d.querySelector("button"),
      }));
      // ON NE REPREND QUE CE QUE CE LOT A POSE. La ligne tranchee porte son
      // motif entre guillemets : celui de l ancre ③ est marque. Reprendre une
      // decision TROUVEE dans le monde rouvrirait un arbitrage de la campagne
      // que personne n a demande de rouvrir, et rien ne garantirait de le
      // refermer — surtout pas un chemin de sortie en FAIL.
      const choix = lignes.find((l) => l.reprise && l.texte.includes(marke) && prefere && l.texte.includes(prefere))
        || lignes.find((l) => l.reprise && l.texte.includes(marke)) || null;
      // LE DEPART SE MESURE AUSSI. Sans le compte des cas deja « offen », une
      // reprise qui n a rien fait paraissait vraie des que l homme portait un
      // AUTRE conflit ouvert — cas frequent, l ancre ③ vient d en trancher UN
      // parmi plusieurs.
      const offen = [...s.querySelectorAll(".kf-item.orange")].map((k) => n(k.innerText).slice(0, 320));
      return { lignes, choix, offen };
    }, { prefere: ETAT.freigabeNom || null, marke: MARKE }, 15);

    if (!etat) {
      // MEME CAUSE QUE ③ : sans aucun Urlaub GENEHMIGT chevauchant une Schicht,
      // `EinsatzFreigaben` rend null (AbwesenheitenView.jsx:180). Reprendre
      // suppose une decision HUMAINE deja posee par ③ (freigegeben/abgelehnt),
      // et ③ suppose lui-meme un cas « offen ». Ni l un ni l autre n existe tant
      // qu un profil habilite (chefin / teamleiter / master, App.jsx:8125) n a
      // pas approuve un conge qui touche une Schicht planifiee. L Einsatzleitung
      // ne peut pas creer ce fait, elle ne fait que trancher puis reprendre.
      return { statut: "BLOCKED", lu: null,
        grund: `${ENTSCHEIDUNG_3}. ` + "aucune section « ⚖ » sur l ecran Abwesenheiten : `EinsatzFreigaben` rend null sans aucun cas (AbwesenheitenView.jsx:180), il n y a donc ni cas ouvert ni cas tranche a reprendre. Reprendre exige une decision HUMAINE deja posee par ③, laquelle exige un cas « offen » ne d un Urlaub GENEHMIGT sur des Schichten planifiees. Ce conge s approuve par la GF, le teamleiter ou le master (App.jsx:8125), jamais par l Einsatzleitung. Le pupitre doit donc, avant ce lauf, faire approuver un tel conge puis laisser ③ le trancher" };
    }
    if (!etat.choix) {
      return { statut: "BLOCKED", lu: etat,
        grund: `${ENTSCHEIDUNG_3}. aucune ligne tranchee ne porte a la fois « ↩ Entscheidung zurücknehmen » ET le motif marque « ${MARKE} » de l ancre einsatzleiter-freigabe-decider. Ce qui manque : une decision POSEE PAR CE LOT a reprendre. Les decisions de la campagne se lisent bien, mais elles ne sont pas a nous : les rouvrir defairait un arbitrage du monde joue, ce que cette recette s interdit. Le pupitre doit faire approuver par la GF un conge qui recouvre des Schichten planifiees, pour que ③ ait un cas « offen » a trancher avant ④` };
    }

    // Le nom de l homme : premiere suite de mots apres le signe de la ligne.
    const nom = ETAT.freigabeNom && etat.choix.texte.includes(ETAT.freigabeNom)
      ? ETAT.freigabeNom
      : (etat.choix.texte.replace(/^[^ ]+ /, "").split(" · ")[0] || "").trim();
    // Le point de depart, lu AVANT le clic : combien de cas « offen » portent
    // deja ce nom. La reprise doit en ajouter un.
    const offenVorher = (etat.offen || []).filter((t) => t.includes(nom)).length;

    // ON CLIQUE LA LIGNE CHOISIE, PAS « une ligne a ce nom ». Un homme peut
    // porter deux decisions reprenables — la notre et une de la campagne : le
    // clic doit retomber sur celle qui porte la marque, mot pour mot.
    const clique = await page.evaluate(({ lignePrise, marke }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const d = [...document.querySelectorAll(".abw-fg-entschieden")]
        .find((x) => n(x.innerText).slice(0, 240) === lignePrise
          && n(x.innerText).includes(marke) && x.querySelector("button"));
      const b = d && d.querySelector("button");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, { lignePrise: etat.choix.texte, marke: MARKE });
    if (!clique) return { statut: "FAIL", lu: etat, grund: `le bouton « ↩ » de la ligne marquee de « ${nom} » est introuvable ou desactive (la ligne lue a l instant d avant n est plus la meme a l ecran)` };

    const motif = `${spur("einsatzleiter-freigabe-zuruecknehmen")} — Entscheidung war ein Irrtum, Konflikt wird neu entschieden`;
    const boite = await frageBeantworten(page, motif, "einsatzleiter-freigabe-zuruecknehmen");
    if (!boite.ouverte) return { statut: "FAIL", lu: { etat, boite }, grund: "la boite du motif (frage avec eingabe.pflicht) ne s est pas ouverte" };
    if (!boite.confirme) return { statut: "FAIL", lu: { etat, boite }, grund: `la boite du motif s ouvre mais elle ne se laisse pas confirmer : ${boite.raison || "son bouton « Zurücknehmen » (.m-actions .btn-prim) est absent"}` };

    await warten(1200);
    const toast = await toastLesen(page);
    if (toast && toast.typ === "err") {
      return { statut: "BLOCKED", lu: { etat, boite, toast },
        grund: `la porte refuse la reprise : « ${toast.texte} » (einsatzFreigabeZurueckziehen refuse un mois clos, verwaltung/repository.js:1952)` };
    }

    // LES DEUX MOITIES DU DEPLACEMENT, et pas une seule : il faut UN CAS
    // « offen » DE PLUS qu avant au nom de l homme, ET la disparition de la
    // ligne tranchee qu on vient de reprendre — la meme, mot pour mot. Les
    // deux comptes sont pris sur la meme coupe (240 caracteres) que `etat`,
    // sans quoi la comparaison ne colle jamais.
    const apres = await warteAuf(page, ({ cible, vorher, lignePrise }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const offen = [...document.querySelectorAll(".kf-item.orange")]
        .map((k) => n(k.innerText).slice(0, 320)).filter((t) => t.includes(cible));
      if (offen.length <= vorher) return null;
      const encore = [...document.querySelectorAll(".abw-fg-entschieden")].map((d) => n(d.innerText).slice(0, 240));
      return { rouvert: true, offen_avant: vorher, offen_apres: offen.length,
        ligne_offen: offen[0].slice(0, 260),
        ligne_tranchee_disparue: !encore.includes(lignePrise),
        lignes_tranchees_restantes: encore.filter((t) => t.includes(cible)) };
    }, { cible: nom, vorher: offenVorher, lignePrise: etat.choix.texte }, 25);

    if (!apres) {
      return { statut: "FAIL", lu: { etat, boite, toast, nom, offen_avant: offenVorher },
        grund: `le nombre de .kf-item.orange portant « ${nom} » n a pas augmente apres 25 s (${offenVorher} avant le geste, autant apres) : la reprise n a pas rendu le cas a la file « offen »` };
    }
    if (!apres.ligne_tranchee_disparue) {
      return { statut: "FAIL", lu: { etat, boite, toast, nom, apres },
        grund: `un cas « offen » de plus parait bien au nom de « ${nom} », mais la ligne tranchee reprise est TOUJOURS dans la liste des decisions, mot pour mot : le deplacement n est fait qu a moitie` };
    }
    await schreibungenAbwarten(page, 60);
    return { statut: "PASS", lu: { ligne_reprise: etat.choix.texte, nom, motif,
      boite: boite.boite, toast: toast && toast.texte, ...apres } };
  },

  // ============================================================
  //  ⑤ UNTERKUNFT — POSER UN SEJOUR (unterkunft/repository.js:214-313,
  //     UnterkunftHaeuser.jsx:578-700).
  //
  //  « + einquartieren » ouvre un `.fgrid` dans la carte de la maison : nom
  //  (libre ou de la liste `uk-manames`), von, bis, et le lit (facultatif,
  //  `select[data-testid^=uk-bett-]`). On pose un MITARBEITER REEL, pas un nom
  //  libre : c est le seul chemin ou l homme recoit « Unterkunft zugewiesen »,
  //  ce que la fiche nomme sous « Ce que voit l autre cote ».
  //
  //  RELECTURE : la ligne du tableau des Belegungen, `[data-testid^=uk-haus-zeile-]`
  //  (un identifiant, jamais un libelle), avec son lit et ses dates lues DANS
  //  les champs (un `DatumFeld` ne met pas sa valeur dans innerText).
  //
  //  PERIODE HORS CAMPAGNE (08 au 10.10) : le loyer par tete et par jour
  //  nourrit le Kasten ; aucune de ces nuits n est dans la fenetre de l oracle.
  // ============================================================
  "einsatzleiter-uk-bett-zuweisen": async (page, o, g) => {
    const nav = await zurSeite(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft", "unterkunft");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Unterkunft non atteint : ${nav.grund}` };
    // ② Unterkünfte, par son pictogramme 🏠 (la position a bouge le 30.09).
    const haeuserLa = await ukOnglet(page, "\u{1F3E0}");
    if (!haeuserLa.ok) return { statut: "BLOCKED", lu: haeuserLa.lu,
      grund: "l onglet « 🏠 Unterkünfte » du cockpit Unterkunft (.uk-bereich .seg2.wide) n est pas devenu actif en 30 s" };

    const nom = maName("m15");
    const von = "2026-10-08", bis = "2026-10-10";

    const maisons = await warteAuf(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const cartes = [...document.querySelectorAll(".uk-karte")].filter((c) => c.querySelector(".uk-akt"));
      return cartes.length ? cartes.map((c) => n((c.querySelector(".uk-name") || {}).innerText)) : null;
    }, null, 20);
    if (!maisons) {
      return { statut: "BLOCKED", lu: { onglet: await sektion(page, "🏠") },
        grund: "aucune carte de maison (.uk-karte) porteuse d une rangee d actions (.uk-akt) dans l onglet Unterkünfte : soit aucune Unterkunft n existe, soit `darfSchreiben(\"unterkunft\", …)` refuse ce profil et les actions ne se rendent pas (UnterkunftHaeuser.jsx:578)" };
    }
    const maison = maisons[0];

    // 4. IDEMPOTENCE : ce sejour est-il deja pose par un lauf precedent ?
    const deja = await page.evaluate(({ nom, von }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const tr = [...document.querySelectorAll("tr")].find((x) => {
        const c = x.querySelector("[data-testid^=uk-haus-zeile-]");
        if (!c || !n(c.innerText).includes(nom)) return false;
        const d = [...x.querySelectorAll("input[type=date]")].map((i) => i.value);
        return d.includes(von);
      });
      if (!tr) return null;
      return { ligne: n(tr.innerText).slice(0, 220),
        dates: [...tr.querySelectorAll("input[type=date]")].map((i) => i.value) };
    }, { nom, von });
    if (deja) return { statut: "PASS", lu: { deja_pose_dans_un_lauf_precedent: true, maison, nom, ...deja } };

    // DOCTRINE n°1 DE CE FICHIER : on vise ce que l i18n ne touche pas. Le
    // bouton s ecrit `+ {tt("einquartieren")}` (UnterkunftHaeuser.jsx:583-584)
    // et le MOT est traduit — « trimestre » en francais, « quarter » en
    // anglais, « çeyrek » en turc. Chercher « einquartieren » rendait donc
    // BLOCKED sur un ecran parfaitement sain des que l affichage n etait pas en
    // allemand. Le « + » est hors du tt() : il survit a toutes les langues, et
    // il est le seul de la rangee (les voisins commencent par ✏️, 💶, 🌍).
    const ouvre = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".uk-akt"));
      const b = c && [...c.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith("+"));
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!ouvre) {
      const rangee = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const c = [...document.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".uk-akt"));
        return c ? [...c.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText).slice(0, 40)) : [];
      });
      return { statut: "BLOCKED", lu: { maison, maisons, rangee_d_actions: rangee },
        grund: "aucun bouton de la rangee d actions de la premiere maison ne commence par « + » (celui de l einquartierung) : les actions se rendent, mais pas celle-la" };
    }
    await warten(900);

    const champs = await page.evaluate(({ nom, von, bis }) => {
      const c = [...document.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".fgrid input[list=uk-manames]"));
      if (!c) return { formulaire: false };
      const f = c.querySelector(".fgrid");
      const pose = (el, v, proto) => {
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      };
      const dates = [...f.querySelectorAll("input[type=date]")];
      return {
        formulaire: true,
        nom: pose(f.querySelector("input[list=uk-manames]"), nom, HTMLInputElement.prototype),
        von: pose(dates[0], von, HTMLInputElement.prototype),
        bis: pose(dates[1], bis, HTMLInputElement.prototype),
        bett: null,
      };
    }, { nom, von, bis });
    if (!champs.formulaire) return { statut: "FAIL", lu: { maison, champs }, grund: "le formulaire d einquartierung (.fgrid input[list=uk-manames]) ne s est pas ouvert apres le clic" };
    await warten(400);
    // AUDIT DU 08.10.2026 (lot 1) : le lit est une JosanWahl
    // (UnterkunftHaeuser.jsx l.696, `data-testid="uk-bett-<id>"` sur le
    // BOUTON) ; `select[data-testid^=uk-bett-]` ne trouvait plus rien et le
    // sejour partait sans lit. Le premier lit nomme est la ligne de rang 1
    // (rang 0 = « — kein bestimmtes Bett — ») ; le champ reste facultatif :
    // une maison sans lit nomme garde `bett: null`, comme avant.
    {
      const r = await waehlen(page, null, ".uk-karte .fgrid .jw-knopf[data-testid^=\"uk-bett-\"]", 1, { marke: "uk-bett" });
      champs.bett = r.ok ? r.text : null;
      champs.bett_wahl = { ok: r.ok, art: r.art || null, grund: r.ok ? null : r.grund };
      await warten(300);
    }

    const valide = await page.evaluate(() => {
      const c = [...document.querySelectorAll(".uk-karte")].find((x) => x.querySelector(".fgrid input[list=uk-manames]"));
      const b = c && c.querySelector(".fgrid .fakt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!valide) return { statut: "FAIL", lu: { maison, champs }, grund: "le bouton « Einquartieren » (.fgrid .fakt .btn-prim) est absent ou desactive" };
    await warten(1500);
    const toast = await toastLesen(page);

    const ligne = await warteAuf(page, ({ nom, von }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const tr = [...document.querySelectorAll("tr")].find((x) => {
        const c = x.querySelector("[data-testid^=uk-haus-zeile-]");
        if (!c || !n(c.innerText).includes(nom)) return false;
        const d = [...x.querySelectorAll("input[type=date]")].map((i) => i.value);
        return d.includes(von);
      });
      if (!tr) return null;
      const bett = tr.querySelector("[data-testid^=uk-bett-zeile-]");
      return { ligne: n(tr.innerText).slice(0, 220),
        bett: bett ? n(bett.innerText) : null,
        dates: [...tr.querySelectorAll("input[type=date]")].map((i) => i.value) };
    }, { nom, von }, 25);

    if (!ligne) {
      return { statut: "FAIL", lu: { maison, champs, toast },
        grund: `« Einquartieren » clique sans erreur, mais aucune ligne de Belegung ne porte « ${nom} » avec von=${von} apres 25 s : le sejour n est pas relu a l ecran` };
    }
    await schreibungenAbwarten(page, 60);
    return { statut: "PASS", lu: { maison, mitarbeiter: nom, von, bis, bett_demande: champs.bett,
      toast: toast && toast.texte, ...ligne,
      regle_15: "un lit deja pris ALERTE et ne bloque pas : la ligne existe dans tous les cas, le conflit se lit dans sa puce rouge" } };
  },

  // ============================================================
  //  ⑥ UNTERKUNFT › VERTRÄGE & ZAHLUNGEN (UnterkunftBereich.jsx:95,120-126 ;
  //     UnterkunftVertraege.jsx).
  //
  //  La fiche decrit une CONSULTATION : « l echeancier (planifie par
  //  unterkunftVertragRepository.planen) et les paiements
  //  (unterkunftZahlungRepository.erfassen) ». On va donc au quatrieme onglet
  //  et on RELIT ce que la fiche annonce, sans rien ecrire : poser une
  //  echeance ou un versement neuf changerait le Soll d un mois que le
  //  Statistiker additionne, et la fiche elle meme renvoie la mecanique fine
  //  au profil Unterkunft dedie.
  //
  //  On lit : le compte de contrats, pour chacun son nom, sa pastille d etat,
  //  son loyer mensuel, sa periode, et les lignes de son echeancier avec leur
  //  Monat, Soll, Ist, Differenz et le STAND lu dans sa pastille (`.wchip`),
  //  jamais dans un bouton qui propose « 💶 erfassen ».
  // ============================================================
  "einsatzleiter-uk-vertraege": async (page, o, g) => {
    const nav = await zurSeite(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft", "unterkunft");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Unterkunft non atteint : ${nav.grund}` };
    // ④ Verträge & Zahlungen, par son pictogramme 📄 (la position a bouge le 30.09).
    const ongletLa = await ukOnglet(page, "\u{1F4C4}");
    if (!ongletLa.ok) return { statut: "BLOCKED", lu: ongletLa.lu, grund: "l onglet « 📄 Verträge & Zahlungen » du cockpit Unterkunft (.uk-bereich .seg2.wide) n est pas devenu actif en 30 s" };

    const lu = await warteAuf(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📄");
      if (!sec) return null;
      const titre = n((sec.querySelector(".sec-t") || {}).innerText);
      const cartes = [...sec.querySelectorAll(".uk-karte")]
        .filter((c) => !/^\+/.test(n((c.querySelector(".uk-name") || {}).innerText)));
      const vertraege = cartes.map((c) => ({
        nom: n((c.querySelector(".uk-name") || {}).innerText),
        pastilles: [...c.querySelectorAll(".uk-kopf .wchip")].map((w) => n(w.innerText)),
        faits: [...c.querySelectorAll(".uk-fakten span")].map((s) => n(s.innerText)).slice(0, 6),
        echeancier: [...c.querySelectorAll("table.tbl tbody tr")].map((tr) => {
          const td = [...tr.querySelectorAll("td")];
          return {
            monat: n(td[0] && td[0].innerText), soll: n(td[1] && td[1].innerText),
            ist: n(td[2] && td[2].innerText), differenz: n(td[3] && td[3].innerText),
            // 2. Le statut se lit dans sa PASTILLE, jamais dans le bouton
            //    « 💶 erfassen » de la meme ligne, qui PROPOSE le geste.
            stand: n((td[4] && td[4].querySelector(".wchip") || {}).innerText),
          };
        }).slice(0, 24),
      }));
      const vide = !!sec.querySelector(".uk-empty");
      return { titre, vertraege, vide };
    }, null, 20);

    if (!lu) {
      return { statut: "BLOCKED", lu: { onglets: await page.evaluate(() => [...document.querySelectorAll(".seg2.wide button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())) },
        grund: "aucune section « 📄 » (VERTRÄGE) apres le clic sur l onglet « 📄 » : l ecran des contrats ne se monte pas" };
    }
    if (!lu.vertraege.length) {
      return { statut: "BLOCKED", lu,
        grund: "l ecran « Verträge & Zahlungen » est atteint et se lit, mais il ne porte AUCUN contrat (« Noch kein Vertrag hinterlegt ») : il n y a pas d echeancier a suivre. Le pupitre doit poser un Vertrag de logement (profil Unterkunft) avant ce lauf" };
    }

    const lignes = lu.vertraege.reduce((s, v) => s + v.echeancier.length, 0);
    return { statut: "PASS", lu: { ...lu, contrats: lu.vertraege.length, lignes_d_echeancier: lignes,
      note: lignes ? "l echeancier se relit contrat par contrat, avec Monat / Soll / Ist / Differenz et le Stand lu dans sa pastille"
        : "les contrats se lisent, mais aucun ne porte encore d echeance (le plan de paiement n a jamais ete genere)" } };
  },

  // ============================================================
  //  ⑦ FAHRGEMEINSCHAFT — VALIDER UN VORSCHLAG, SUR LE MOYEU BE (24.09.2026).
  //
  //  CE QUI A CHANGE, ET POURQUOI. Jusqu au 23.09 cette ancre confirmait un
  //  Vorschlag DE LA CAMPAGNE (07.10, B06 Nürnberg ou B02 Mannheim) et le
  //  laissait confirme : un fait neuf sur l equipage d hommes reels, que
  //  l en-tete assumait (« LE CHOIX N EXISTE PAS POUR ⑦ »). Le choix existe
  //  desormais : le moyeu du lot 2 (`beHubSichern`) pose, le jeudi qui suit
  //  le jour du geste, le Probekasten BE-EL2 avec m01 (conducteur, fz-05) et
  //  m02 (meme point de depart, 64293 Darmstadt), leurs Schichten confirmees
  //  a leur place. Aucune Schicht du monde ne vit apres le 07.10 : l analyse
  //  de ce jour et de ce chantier ne peut rendre qu un Vorschlag du moyeu.
  //
  //  LE GESTE, PUIS SON RETRAIT — ET LE PASS DEPEND DES DEUX :
  //   1. le jour du moyeu dans le champ de date, le Probekasten dans le
  //      selecteur de la section « 🎯 » (par son NOM), « 🔄 Analyse » ;
  //   2. la carte du Probekasten (m01 conducteur de preference), non
  //      Simulation, « ✓ Bestätigen », Treffpunkt MARQUE et unique a ce lauf ;
  //   3. la carte de la section « ✓ » qui porte ce Treffpunkt : pastille VERTE ;
  //   4. « ↩ Bestätigung zurücknehmen » (vise par `data-geste`, jamais par son
  //      libelle), motif obligatoire marque : la pastille quitte le vert et la
  //      ligne « ↩ … » porte le motif ;
  //   5. `schreibungenAbwarten(page, 240)`, UN rechargement, et la carte relue
  //      porte toujours le retrait : le serveur l a garde.
  //  Chaque attente se fait par element, 240 s au plus. Une confirmation
  //  marquee laissee VERTE par un lauf interrompu est d abord retiree (c est
  //  notre objet), puis le geste se rejoue en entier.
  // ============================================================
  "einsatzleiter-fg-vorschlag-valider": async (page, o, g) => {
    const tag = spaltenTag(g, BE_HUB.spalte(g));
    const probe = BE_HUB.titel(g);
    const lauf = new Date().toISOString().replace(/[-:]/g, "").slice(4, 15);
    const treff = `${MARKE} Treffpunkt ${lauf}`;
    const motif = `${spur("einsatzleiter-fg-vorschlag-valider")} — Probe-Fahrgemeinschaft des Moyeu BE, Bestätigung zurückgenommen`;
    const lu = { tag, probe, treff };

    const zumTag = async () => {
      const nav = await zurSeite(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "fahrgemeinschaft");
      if (!nav.ok) return { ok: false, grund: `ecran Fahrgemeinschaft non atteint : ${nav.grund}` };
      await onglet(page, 0);
      const feld = await warteAuf(page, () => !!document.querySelector(".kf-lt-akt input[type=date]"), null, SEK);
      if (!feld) return { ok: false, grund: "le champ de jour (.kf-lt-akt input[type=date]) ne parait pas" };
      await setzeFeld(page, ".kf-lt-akt input[type=date]", tag, 0);
      const sec = await warteAuf(page, () => !![...document.querySelectorAll("section.sec .sec-n")].find((x) => (x.innerText || "").trim() === "🎯"), null, SEK);
      return sec ? { ok: true } : { ok: false, grund: "la section « 🎯 » ne se rend pas apres le choix du jour" };
    };
    const unsere = async () => ((await fgKarten(page, "✓")) || { karten: [] }).karten.filter((k) => k.text.includes(`${MARKE} Treffpunkt`));

    const hin = await zumTag();
    if (!hin.ok) return { statut: "BLOCKED", lu, grund: hin.grund };

    // ⓪ Ce qu un lauf interrompu aurait laisse VERT : notre objet, retire.
    const liegengeblieben = (await unsere()).filter((k) => istGruen(k) && k.zuruecknehmen);
    if (liegengeblieben.length) {
      lu.vorlauf = [];
      for (const k of liegengeblieben) {
        const treffer = k.text.match(new RegExp(`${MARKE} Treffpunkt \\S+`));
        const r = await fgZuruecknehmen(page, treffer ? treffer[0] : `${MARKE} Treffpunkt`, motif);
        lu.vorlauf.push(r);
        if (!r.ok) return { statut: "BLOCKED", lu, grund: `une confirmation marquee d un lauf precedent est restee VERTE et ne se retire pas : ${r.grund}` };
      }
    }

    // ① Le Probekasten dans le selecteur, puis l analyse.
    // AUDIT DU 08.10.2026 (lot 1) : la Baustelle de la section 🎯 est une
    // JosanWahl a ancre (FgVorschlaege.jsx l.224, `fg.baustelle-wahl`), son
    // option s ecrit « <Baustelle> (N 👷) ». `.sec-h select` ne la trouvait
    // plus. Le nom se cherche suivi de « ( », pour ne pas elire un chantier
    // dont le nom CONTIENDRAIT celui du Probekasten.
    const wahl = await (async () => {
      const r = await waehlen(page, null, "fg.baustelle-wahl", [`${probe} (`], { marke: "fg-baustelle-wahl" });
      return r.ok ? { ok: true, option: r.text, art: r.art }
        : { ok: false, grund: `le selecteur ne propose pas « ${probe} » : ${r.grund}`, angeboten: r.optionen || null };
    })();
    lu.wahl = wahl;
    if (!wahl.ok) {
      return { statut: "BLOCKED", lu,
        grund: `${wahl.grund} (jour ${tag}) : \`baustellenMitBedarf\` ne l offre que si deux hommes au moins y partagent un depart. Precondition : le moyeu du lot einsatzleiter-2 (m01 et m02 sur « ${probe} », confirmes) — voir la mesure « be_el2_hub » du meme lauf` };
    }
    await warten(600);
    const analyse = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      // Audit lot 1 : le premier bouton de l en-tete est desormais celui de
      // la liste de la maison (FgVorschlaege.jsx l.224, avant l Analyse l.230) ;
      // l Analyse se vise par son ancre `fg.analyse`.
      const b = sec && (sec.querySelector('.sec-h button[data-anker="fg.analyse"]')
        || [...sec.querySelectorAll(".sec-h button:not(.jw-knopf)")].find((x) => !x.disabled));
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!analyse) return { statut: "BLOCKED", lu, grund: "le bouton « 🔄 Analyse aktualisieren » reste ferme apres le choix du Probekasten" };
    const karten = await warteAuf(page, (probe) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      if (!sec) return null;
      const k = [...sec.querySelectorAll(".uk-karte")].filter((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(probe));
      const warum = sec.querySelector(".ln-panel");
      return k.length || warum ? { anzahl: k.length, warum: warum ? n(warum.innerText).slice(0, 500) : null } : null;
    }, probe, SEK);
    lu.analyse = karten;
    const vorschlaege = ((await fgKarten(page, "🎯")) || { karten: [] }).karten.filter((k) => k.titel.includes(probe));
    const confirmables = vorschlaege.filter((k) => k.confirmable && !k.simulation);
    const karte = confirmables.find((k) => k.text.includes(BE_HUB.m01)) || confirmables[0] || null;
    if (!karte) {
      return { statut: "BLOCKED", lu: { ...lu, vorschlaege },
        grund: vorschlaege.length
          ? `les ${vorschlaege.length} Vorschlag(e) du Probekasten sont des SIMULATIONS (bouton ferme) : les Schichten de m01 et m02 ne sont pas confirmees. Precondition : le moyeu du lot einsatzleiter-2 (confirmation a leur place) — voir « be_el2_hub »`
          : `l analyse du ${tag} ne rend aucun Vorschlag pour « ${probe} »${karten && karten.warum ? ` : ${karten.warum}` : ""}` };
    }
    lu.vorschlag = { titel: karte.titel, fakten: karte.fakten };

    // ② Confirmer, Treffpunkt marque.
    const ouvre = await page.evaluate((idx) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      const b = sec && [...sec.querySelectorAll(".uk-karte")][idx] && [...sec.querySelectorAll(".uk-karte")][idx].querySelector(".uk-akt .btn-dark");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, karte.i);
    if (!ouvre) return { statut: "FAIL", lu, grund: "le bouton « ✓ Bestätigen » de la carte choisie est introuvable ou ferme au moment du clic" };
    const feld = await warteAuf(page, (idx) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
      return !!(c && c.querySelector(".uk-akt .w-kurz"));
    }, karte.i, SEK);
    if (!feld) return { statut: "BLOCKED", lu, grund: "le champ Treffpunkt ne s ouvre pas : la marque ne peut pas etre posee, rien n est confirme" };
    const gesetzt = await page.evaluate(({ idx, treff }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
      const inp = c && c.querySelector(".uk-akt .w-kurz");
      if (!inp) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(inp, treff);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { idx: karte.i, treff });
    if (!gesetzt) return { statut: "BLOCKED", lu, grund: "le champ Treffpunkt a disparu avant la pose de la marque : rien n est confirme" };
    await warten(300);
    const bestaetigt = await page.evaluate((idx) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🎯");
      const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
      const b = c && c.querySelector(".uk-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, karte.i);
    if (!bestaetigt) return { statut: "FAIL", lu, grund: "le bouton « ✓ Bestätigen » du formulaire est introuvable ou ferme" };

    // ③ La pastille verte, par element.
    const gruen = await warteAufNode(async () => {
      const t = await toastLesen(page);
      if (t && t.typ === "err") return { refus: t.texte };
      const k = (await unsere()).find((x) => x.text.includes(treff));
      return k && istGruen(k) ? { karte: k } : null;
    });
    if (!gruen.ok || gruen.wert.refus) {
      return { statut: gruen.wert && gruen.wert.refus ? "BLOCKED" : "FAIL", lu,
        grund: gruen.wert && gruen.wert.refus
          ? `la porte refuse la confirmation : « ${gruen.wert.refus} »`
          : `aucune carte « ✓ » ne porte le Treffpunkt « ${treff} » avec une pastille verte en ${gruen.s} s` };
    }
    lu.bestaetigt = { chips: gruen.wert.karte.chips, fakten: gruen.wert.karte.fakten };

    // ④ Le retrait, par sa porte, avec son motif.
    const zurueck = await fgZuruecknehmen(page, treff, motif);
    lu.zurueck = zurueck;
    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `la confirmation est posee et relue VERTE, mais son retrait ne se relit pas : ${zurueck.grund}. LA FG « ${treff} » RESTE CONFIRMEE sur le Probekasten (objet du moyeu) — a retirer au pupitre par « ↩ Bestätigung zurücknehmen »` };
    }

    // ⑤ Un seul rechargement, puis la relecture qui fait foi.
    lu.schreibungen = await schreibungenAbwarten(page, SEK);
    await page.reload({ waitUntil: "networkidle2" });
    const seite = await warteAuf(page, () => !!document.querySelector(".side-nav"), null, 60);
    if (!seite) return { statut: "FAIL", lu, grund: "aucune barre laterale apres le rechargement : le retrait n a pas pu etre relu" };
    const zurueckTag = await zumTag();
    if (!zurueckTag.ok) return { statut: "FAIL", lu, grund: `apres rechargement : ${zurueckTag.grund}` };
    const nachLaden = await warteAufNode(async () => (await unsere()).find((x) => x.text.includes(treff)) || null, { sekunden: 60 });
    lu.nach_neuladen = nachLaden.wert ? { chips: nachLaden.wert.chips, warn: nachLaden.wert.warn } : null;
    if (!nachLaden.ok) return { statut: "FAIL", lu, grund: `apres rechargement, la carte « ${treff} » n est plus dans la section « ✓ » : l etat du serveur ne se relit pas` };
    if (istGruen(nachLaden.wert) || !nachLaden.wert.warn.includes(motif.slice(0, 40))) {
      return { statut: "FAIL", lu,
        grund: `apres rechargement, la carte « ${treff} » ${istGruen(nachLaden.wert) ? "est de nouveau VERTE" : "ne porte plus le motif du retrait"} : le serveur n a pas garde le retrait` };
    }
    lu.laesst_im_monde = "une Fahrgemeinschaft du moyeu (Probekasten BE-EL2, jour du moyeu) au statut « Änderung erforderlich », motif du retrait lisible ; les cloches de confirmation et de retrait chez m01 et m02";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  ⑧ FAHRGEMEINSCHAFT — « FAHRER FEHLT », SEME, LU, RETIRE (24.09.2026).
  //
  //  AUCUN BOUTON NE PORTE CE FAIT : c est la cascade `fahrerAusgefallen`
  //  que pose le constat « ✗ Nicht durchgeführt » (durchfuehrung/
  //  repository.js, `fahrerAusfall`) sur la Schicht d un homme qui conduit une
  //  Fahrt LE MEME JOUR. Son inverse existe : rendre le constat rend le
  //  conducteur (`fahrerWiederDa` → `fahrerZurueck`, qui ne rend QUE ce que
  //  la cascade a retire).
  //
  //  CE LOT LA FABRIQUE SUR SES PROPRES OBJETS, ET LES RETIRE :
  //   1. un Kasten « BE-EL4 Fahrerprobe <jour> », 06:00-08:00, m01 dessus,
  //      sur un jour de la semaine du geste ou cette Schicht est TERMINEE a
  //      l horloge (le constat n existe que pour une Schicht terminee : jours
  //      passes et jour du geste), sans absence de m01 au jeu de donnees, sans
  //      carte de m01 d abord, sinon a cote de ses cartes sans les chevaucher
  //      (tour 6c : le lundi 05.10, seul jour libre, est un conge accorde de
  //      m01 et la porte le refuse — voir ⓪ ci-dessous) ;
  //   2. une Fahrt manuelle de ce jour vers ce chantier, conducteur m01,
  //      vehicule fz-05 ;
  //   3. « ✗ Nicht durchgeführt » sur SA Schicht (motif « sonstiges », note
  //      marquee), relu par la pastille ET le toast ;
  //   4. LA FONCTION : la carte de la Fahrt porte « ⚠ Fahrer fehlt » ;
  //   5. le constat retire (« ↩ Feststellung zurücknehmen », motif marque) :
  //      la ligne redevient « offen », la pastille ⚠ disparait et m01 redevient
  //      conducteur ;
  //   6. la Fahrt au Papierkorb (🗑, motif), le Kasten par son « × » (mot
  //      LÖSCHEN, motif) ;
  //   7. `schreibungenAbwarten(page, 240)`, UN rechargement : ni le Kasten ni
  //      la Fahrt ne reviennent.
  //  Le PASS exige les sept. Un jour ou m01 conduit une Fahrt de la campagne
  //  est ecarte AVANT toute ecriture : la cascade la toucherait aussi.
  //  CE QUE LE MONDE GARDE : les lignes de Verlauf des gestes, les cloches
  //  « neue Schicht / Baustelle geloescht » chez m01, la Fahrt au Papierkorb.
  // ============================================================
  "einsatzleiter-fg-fahrer-fehlt": async (page, o, g) => {
    const titel = `BE-EL4 Fahrerprobe ${(g && g.tag) || SPIELTAG}`;
    const ort = `${MARKE} Abfahrt Fahrerprobe`;
    const m01 = BE_HUB.m01;
    const motif = `${spur("einsatzleiter-fg-fahrer-fehlt")} — Probe des Moyeu BE`;
    const lu = { titel, fahrer: m01, fahrzeug: FZ_M01 };
    if (!FZ_M01) return { statut: "BLOCKED", lu, grund: "le jeu de donnees ne donne aucun vehicule a m01 (fahrzeugZuordnung) : pas de Fahrt a poser" };

    // ⓪ LES JOURS, LUS AVANT TOUTE ECRITURE (24.09.2026, tour 6c).
    //  Le tour 6c posait le Kasten le lundi 05.10, seul jour passe sans carte
    //  de m01, et la porte du plan refusait m01 sous ses trois fonctions :
    //  « Urlaub genehmigt · 05.10.26 ». C est le JEU DE DONNEES (Antrag
    //  `vt2609-urlaub-m01-2026-10-05`, datensatz.json kalender.mitarbeiter.m01
    //  .abwesenheit) et la porte a raison : `darfEingeplantWerden`
    //  (einsatzsteuerung/logic.js:475-481) refuse un homme qu un conge ACCORDE
    //  couvre ce jour-la (`abwesenheitAm`). Le monde ne laisse a m01 AUCUN jour
    //  passe libre : lundi en conge, mardi et mercredi sur des cartes de la
    //  campagne, la semaine d avant pleine (maladie le 02.10). La regle devient
    //  celle de la porte, lue dans le code :
    //   · un jour ou la Schicht d essai 06:00-08:00 est TERMINEE a l horloge de
    //     la page (`istFaellig`, durchfuehrung/logic.js:201-219) : les jours
    //     passes ET le jour du geste (horloge 10:00) ;
    //   · sans absence du jeu de donnees ce jour-la (krank, urlaub, formation
    //     « up » : ABWESEND et SCHULUNG, logic.js:475-490) ;
    //   · un jour sans carte de m01 d abord ; sinon un jour ou ses cartes ne
    //     CHEVAUCHENT PAS 06:00-08:00, ni une Schicht de nuit de la veille qui
    //     deborde sur ce matin. La porte ne juge pas la double affectation
    //     (`zellenEntscheidung` → `darfEingeplantWerden`, logic.js:3556 ; aucun
    //     motif « deja planifie » parmi ceux de la porte) : le plan la signale
    //     seulement (« Doppelschicht », App.jsx:3621) le temps de l essai ;
    //   · jamais un jour ou m01 CONDUIT une Fahrt de la campagne (⓪ bis).
    //  Si la porte refuse malgre tout (un fait du monde que le jeu de donnees
    //  ne porte pas), son motif est garde, le Kasten part par son « × », et le
    //  jour suivant est essaye.
    const w = await arbeitsWoche(page, o, g);
    if (!w.ok) return { statut: "BLOCKED", lu, grund: `Wochenplan : ${w.grund}` };
    const heute = tagIndex((g && g.tag) || SPIELTAG);
    const reihe = [heute - 1, heute - 2, heute - 3, heute].filter((x) => x >= 0);
    const seineKarten = (s) => ((s && s.karten) || []).filter((k) => !k.titel.includes(titel))
      .filter((k) => (k.team || []).some((t) => norm(t.nm) === norm(m01)));
    const gesehen = [];
    for (const x of reihe) {
      const tagX = spaltenTag(g, x);
      const seine = seineKarten(await kartenLesen(page, x));
      const vorNacht = x >= 1 ? seineKarten(await kartenLesen(page, x - 1)).filter((k) => nachtInDenMorgen(k.uhrzeit)) : [];
      const quer = seine.filter((k) => probeUeberschneidet(k.uhrzeit));
      const abw = abwesendLautDatensatz("m01", tagX);
      const klasse = abw ? "abwesend" : (quer.length || vorNacht.length) ? "ueberschneidet" : seine.length ? "neben" : "frei";
      gesehen.push({ spalte: x, tag: tagX, m01_belegt: seine.length > 0, klasse,
        karten: seine.map((k) => `${k.titel} ${k.uhrzeit || "?"}`),
        ...(vorNacht.length ? { nacht_der_veille: vorNacht.map((k) => `${k.titel} ${k.uhrzeit}`) } : {}),
        ...(abw ? { abwesend: `${abw.typ} ${abw.von}${abw.bis && abw.bis !== abw.von ? ` – ${abw.bis}` : ""}` } : {}) });
    }
    lu.tage = gesehen;
    const kandidaten = [...gesehen.filter((x) => x.klasse === "frei"), ...gesehen.filter((x) => x.klasse === "neben")];
    if (!kandidaten.length) {
      return { statut: "BLOCKED", lu,
        grund: `aucun jour de la semaine du geste ne se prete a la Schicht d essai de m01 (${PROBE_UHRZEIT}, terminee a l horloge) : ${gesehen.map((x) => `${x.tag} ${x.klasse}${x.abwesend ? ` (${x.abwesend})` : ""}${x.karten.length ? ` [${x.karten.join(" · ")}]` : ""}`).join(" ; ")}` };
    }

    // Le menage, sur TOUS les chemins de sortie apres la premiere ecriture.
    // `tag` est le jour ESSAYE : il suit la boucle ⓪ bis / ① ci-dessous.
    let tag = kandidaten[0].tag;
    const aufraeumen = async () => {
      const r = {};
      const fg = await fahrtenAmTag(page, o, tag);
      r.fahrt = fg.ok ? await fahrtenLoeschen(page, titel, `${motif} — Probe-Fahrt entfernt`) : { ok: false, grund: fg.grund };
      r.kasten = await beKastenLoeschen(page, o, g, titel, `${motif} — Probe-Kasten entfernt`);
      return r;
    };
    const mitMenage = async (ergebnis) => {
      lu.menage = await aufraeumen();
      if (!(lu.menage.fahrt.ok && lu.menage.kasten.ok)) {
        return { ...ergebnis, statut: ergebnis.statut === "PASS" ? "FAIL" : ergebnis.statut, lu,
          grund: `${ergebnis.grund ? ergebnis.grund + " — " : ""}ATTENTION : le menage n est pas complet (Fahrt : ${lu.menage.fahrt.ok ? "retiree" : lu.menage.fahrt.grund} ; Kasten : ${lu.menage.kasten.ok ? "retire" : lu.menage.kasten.grund}). A retirer au pupitre : la Fahrt « ${titel} » du ${tag} (🗑) et le Kasten « ${titel} » (×).` };
      }
      return { ...ergebnis, lu };
    };

    // ⓪ bis et ① — JOUR PAR JOUR, dans l ordre des candidats : la Fahrt de la
    // campagne d abord (lecture seule ; un jour ou m01 en CONDUIT une est
    // ecarte, la cascade la toucherait aussi), puis le Kasten d essai et m01
    // dessus, jusqu au premier jour que la porte du plan accepte.
    lu.versuche = [];
    let p = null;
    for (const c of kandidaten) {
      tag = c.tag;
      const fg0 = await fahrtenAmTag(page, o, tag);
      if (!fg0.ok) return { statut: "BLOCKED", lu, grund: fg0.grund };
      const fremdeFahrt = fg0.karten.filter((k) => !k.titel.includes(titel)).find((k) => k.fakten.some((f) => f.startsWith("👤") && f.includes(m01)));
      if (fremdeFahrt) {
        lu.versuche.push({ tag, klasse: c.klasse, ecarte: `m01 conduit deja la Fahrt de la campagne « ${fremdeFahrt.titel} » : le constat la toucherait aussi (la cascade vise toutes ses Fahrten du jour)` });
        continue;
      }
      const w1 = await arbeitsWoche(page, o, g);
      if (!w1.ok) return { statut: "BLOCKED", lu, grund: `Wochenplan : ${w1.grund}` };
      const k = await beKastenPosieren(page, o, g, titel, c.spalte, { uhrzeit: PROBE_UHRZEIT });
      lu.kasten = { tag, ok: k.ok, neu: k.neu, grund: k.grund || "" };
      if (!k.ok) return mitMenage({ statut: "BLOCKED", grund: `Kasten d essai (${tag}) : ${k.grund}` });
      const karten = (await eigeneKarten(page, titel)).filter((x) => x.d === c.spalte);
      const auf = karten.length ? await kastenOeffnen(page, o, karten[0]) : { ok: false, grund: "carte absente" };
      if (!auf.ok) return mitMenage({ statut: "BLOCKED", grund: `le Kasten d essai (${tag}) ne s ouvre pas : ${auf.grund}` });
      // `trotzBelegt` seulement sur un jour « neben » : ses cartes ont ete
      // lues AVANT et ne chevauchent pas la Schicht d essai.
      const pp = await bePersonImTag(page, o, c.spalte, [m01], c.klasse === "neben" ? { trotzBelegt: true } : {});
      await kastenSchliessen(page);
      if (pp.ok) { p = pp; lu.tag = tag; lu.klasse = c.klasse; break; }
      // La porte refuse ce jour-la : son motif est garde, le Kasten part.
      const weg = await beKastenLoeschen(page, o, g, titel, `${motif} — Probe-Kasten entfernt (Plan-Tür, ${tag})`);
      lu.versuche.push({ tag, klasse: c.klasse, person: pp, kasten_weg: weg.ok ? true : weg.grund });
      if (!weg.ok) {
        return { statut: "BLOCKED", lu,
          grund: `m01 est refuse par la porte du plan le ${tag} (${pp.grund}) et le Kasten d essai ne part pas : ${weg.grund}. A retirer au pupitre : le Kasten « ${titel} » (×)` };
      }
    }
    lu.person = p;
    if (!p) {
      const warum = (v) => v.ecarte || [(v.person && v.person.grund) || "?",
        ...new Set(((v.person && v.person.abgewiesen) || []).flatMap((a) => a.toasts || []))].join(" — ");
      return { statut: "BLOCKED", lu,
        grund: `m01 ne se pose sur le Kasten d essai aucun des jours candidats : ${lu.versuche.map((v) => `${v.tag} (${v.klasse}) : ${warum(v)}`).join(" ; ")}` };
    }

    // ② La Fahrt de m01 vers ce chantier, ce jour-la.
    const f = await fahrtAnlegen(page, o, tag, titel, ort, m01, FZ_M01);
    lu.fahrt = f;
    if (!f.ok) return mitMenage({ statut: "BLOCKED", grund: `la Fahrt d essai ne se pose pas : ${f.grund}` });

    // ③ Le constat « Nicht durchgeführt » sur SA Schicht.
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return mitMenage({ statut: "BLOCKED", grund: `Durchführung : ${an.grund}` });
    const zeile = await warteAufNode(async () => (await durchZeilen(page)).find((z) => norm(z.name) === norm(m01) && z.kopf.includes(titel)) || null);
    if (!zeile.ok) return mitMenage({ statut: "BLOCKED", grund: `la Schicht d essai de m01 (« ${titel} », ${tag}) ne parait pas dans « BEENDETE SCHICHTEN » en ${zeile.s} s` });
    const schluessel = { name: zeile.wert.name, kopf: zeile.wert.kopf };
    lu.zeile_vorher = { chip: zeile.wert.chip, stand: zeile.wert.stand };
    const c1 = await zeilenKlick(page, zeile.wert.i, "nein");
    if (!c1.ok) return mitMenage({ statut: "BLOCKED", grund: `« ✗ Nicht durchgeführt » : ${c1.grund}` });
    const form = await warteAuf(page, ({ name, titel }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const z = [...document.querySelectorAll(".kf-item")].find((x) => /^👤/.test(t(x.querySelector(".kf-item-t")))
        && t(x.querySelector(".kf-item-t")).includes(name) && t(x.querySelector(".kf-item-g")).includes(titel));
      // Audit lot 1 : le motif est une JosanWahl (DurchfuehrungBoard.jsx
      // l.569) ; `select.inp` seul ne voyait plus jamais le formulaire.
      return !!(z && z.querySelector(".kf-lt-form select.inp, .kf-lt-form .jw-knopf"));
    }, { name: m01, titel }, SEK);
    if (!form) return mitMenage({ statut: "FAIL", grund: "le formulaire du motif ne s ouvre pas apres « ✗ Nicht durchgeführt »" });
    // AUDIT DU 08.10.2026 (lot 1) : le formulaire de CETTE ligne recoit un
    // repere, puis le motif se choisit par waehlen() a son rang : rang 0 =
    // « — Grund wählen — », puis AUSFALL_GRUENDE (durchfuehrung/logic.js
    // l.48), « sonstiges » sixieme, donc rang 6 (les libelles passent par
    // tt()). La note part ensuite, dans un second appel.
    const markiert = await page.evaluate(({ name, titel }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const z = [...document.querySelectorAll(".kf-item")].find((x) => /^👤/.test(t(x.querySelector(".kf-item-t")))
        && t(x.querySelector(".kf-item-t")).includes(name) && t(x.querySelector(".kf-item-g")).includes(titel));
      const f = z && z.querySelector(".kf-lt-form");
      document.querySelectorAll("[data-be-ziel=\"durch-grund\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      if (!f) return false;
      f.setAttribute("data-be-ziel", "durch-grund");
      return true;
    }, { name: m01, titel });
    if (!markiert) return mitMenage({ statut: "FAIL", grund: "le formulaire du motif a disparu" });
    const grundWahl = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"durch-grund\"]", index: 0 }, 6, { marke: "durch-grund" });
    lu.grund_wahl = { ok: grundWahl.ok, art: grundWahl.art || null, text: grundWahl.text || null };
    if (!grundWahl.ok) return mitMenage({ statut: "FAIL", grund: `le motif « sonstiges » ne se choisit pas : ${grundWahl.grund}` });
    await warten(400);
    const pose = await page.evaluate(({ notiz }) => {
      const f = document.querySelector("[data-be-ziel=\"durch-grund\"]");
      if (!f) return { ok: false, grund: "le formulaire du motif a disparu" };
      const ta = f.querySelector("textarea");
      if (ta) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, notiz);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { ok: true };
    }, { notiz: `${motif} — wird unmittelbar zurückgenommen` });
    if (!pose.ok) return mitMenage({ statut: "FAIL", grund: pose.grund });
    await warten(500);
    const speichern = await page.evaluate(({ name, titel }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const z = [...document.querySelectorAll(".kf-item")].find((x) => /^👤/.test(t(x.querySelector(".kf-item-t")))
        && t(x.querySelector(".kf-item-t")).includes(name) && t(x.querySelector(".kf-item-g")).includes(titel));
      const b = z && z.querySelector(".kf-lt-form button.bst-ok");
      if (!b || b.disabled) return { ok: false, grund: "le bouton d enregistrement du motif est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, { name: m01, titel });
    if (!speichern.ok) return mitMenage({ statut: "FAIL", grund: speichern.grund });
    const q1 = await frageAntworten(page, { text: motif, anker: "fg-fahrer-fehlt/festhalten" });
    if (!q1.ok) { await frageAbbrechen(page); return mitMenage({ statut: "FAIL", grund: `la boite du constat : ${q1.grund}` }); }
    const konstat = await konstatAbwarten(page, schluessel, "nicht_durchgefuehrt");
    lu.konstat = { ok: konstat.ok, pastille_s: konstat.pastille_s, toast: konstat.toast };
    if (!konstat.ok) return mitMenage({ statut: "FAIL", grund: konstatGrund(konstat, "✗ Nicht durchgeführt") });

    // ④ LA FONCTION : la pastille « ⚠ Fahrer fehlt » sur la Fahrt d essai.
    const fehlt = await fahrtKarteAbwarten(page, o, tag, (karten) => {
      const kk = karten.find((x) => x.titel.includes(titel) && x.text.includes(ort));
      const pastille = kk ? kk.chips.find((c) => /\bred\b/.test(c.k) && c.t.startsWith("⚠")) : null;
      return pastille ? { karte: kk, pastille } : null;
    });
    lu.fahrer_fehlt = fehlt.wert ? { pastille: fehlt.wert.pastille, fakten: fehlt.wert.karte.fakten } : null;
    const funktion = fehlt.ok;

    // ⑤ Le constat retire : la ligne « offen », le conducteur rendu.
    const an2 = await zumDurchBrett(page, o);
    const z2 = an2.ok ? (await durchZeilen(page)).find((x) => norm(x.name) === norm(schluessel.name) && norm(x.kopf) === norm(schluessel.kopf)) : null;
    let zurueckOk = false;
    if (z2) {
      const c2 = await zeilenKlick(page, z2.i, "zurueck");
      if (c2.ok) {
        const q2 = await frageAntworten(page, { text: `${motif} — Feststellung zurückgenommen`, anker: "fg-fahrer-fehlt/zuruecknehmen" });
        if (q2.ok) {
          const offen = await konstatAbwarten(page, schluessel, "offen");
          lu.zurueck = { ok: offen.ok, pastille_s: offen.pastille_s, toast: offen.toast };
          zurueckOk = offen.ok;
        } else { await frageAbbrechen(page); lu.zurueck = { ok: false, grund: q2.grund }; }
      } else lu.zurueck = { ok: false, grund: c2.grund };
    } else lu.zurueck = { ok: false, grund: an2.ok ? "la ligne du constat n est plus dans la liste" : an2.grund };
    const rendu = zurueckOk ? await fahrtKarteAbwarten(page, o, tag, (karten) => {
      const kk = karten.find((x) => x.titel.includes(titel) && x.text.includes(ort));
      if (!kk) return null;
      const encore = kk.chips.some((c) => /\bred\b/.test(c.k) && c.t.startsWith("⚠"));
      return !encore && kk.fakten.some((x) => x.startsWith("👤") && x.includes(m01)) ? kk : null;
    }) : { ok: false, s: 0 };
    lu.fahrer_zurueck = rendu.ok;

    // ⑥ ⑦ Le menage, puis UN rechargement.
    const menage = await aufraeumen();
    lu.menage = menage;
    lu.schreibungen = await schreibungenAbwarten(page, SEK);
    await page.reload({ waitUntil: "networkidle2" });
    const seite = await warteAuf(page, () => !!document.querySelector(".side-nav"), null, 60);
    let reste = null;
    if (seite) {
      const w2 = await arbeitsWoche(page, o, g);
      const kastenReste = w2.ok ? (await eigeneKarten(page, titel)).length : null;
      const fg = await fahrtenAmTag(page, o, tag);
      const fahrtReste = fg.ok ? fg.karten.filter((x) => x.titel.includes(titel)).length : null;
      reste = { kasten: kastenReste, fahrt: fahrtReste };
    }
    lu.nach_neuladen = reste;
    const sauber = menage.fahrt.ok && menage.kasten.ok && reste && reste.kasten === 0 && reste.fahrt === 0;

    if (!funktion) {
      return { statut: "FAIL", lu,
        grund: `le constat « ✗ Nicht durchgeführt » est relu sur la Schicht de m01 (${tag}), et la Fahrt d essai qu il conduit ne porte pas « ⚠ Fahrer fehlt » en ${fehlt.s} s : la cascade fahrerAusgefallen ne s est pas vue`
          + (sauber ? "" : ` — ET LE MENAGE N EST PAS COMPLET (${JSON.stringify(reste)})`) };
    }
    if (!zurueckOk || !rendu.ok) {
      return { statut: "FAIL", lu,
        grund: `la pastille « ⚠ Fahrer fehlt » est relue, mais le retrait ${!zurueckOk ? "du constat ne se relit pas" : "ne rend pas m01 comme conducteur"} (${JSON.stringify(lu.zurueck)})`
          + (sauber ? "" : ` — ET LE MENAGE N EST PAS COMPLET (${JSON.stringify(reste)})`) };
    }
    if (!sauber) {
      return { statut: "FAIL", lu,
        grund: `la fonction et son retrait sont relus, mais le menage ne l est pas apres rechargement (${JSON.stringify(reste)} ; Fahrt : ${menage.fahrt.ok ? "ok" : menage.fahrt.grund} ; Kasten : ${menage.kasten.ok ? "ok" : menage.kasten.grund}). A retirer au pupitre : la Fahrt « ${titel} » du ${tag} et le Kasten « ${titel} »` };
    }
    lu.laesst_im_monde = "les lignes de Verlauf du constat, de son retrait, de la Fahrt et de la cascade du Kasten ; la Fahrt au Papierkorb ; les cloches « neue Schicht » puis « Baustelle gelöscht » chez m01";
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  ⑨ MITTEILUNGEN — ECRIRE A UN HOMME (App.jsx:8560-8760).
  //
  //  `send()` ecrit dans `msgs` et sonne par `mitteilungNotif`. On choisit
  //  l homme dans la liste de gauche (`.msgs-item`), on ecrit dans
  //  `.chat-ta`, on envoie par `.sendbtn`, et on RELIT la bulle dans le fil
  //  (`.bub.me .bub-t`).
  //
  //  ET ON MESURE CE QUE LA FICHE AFFIRME EN PROPRE : « 📢 An ALLE » ne
  //  s affiche PAS pour ce profil, parce que `allTopics` demande les SIX
  //  sujets et que l Einsatzleitung n en lit que deux (roles.js:651). Un
  //  bouton absent est ici le comportement JUSTE : on le constate, on ne le
  //  cherche pas comme un manque.
  // ============================================================
  "einsatzleiter-msgs-envoyer": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Mitteilungen", "msgs");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Mitteilungen non atteint : ${nav.grund}` };

    const cible = maName("m01");
    const texte = `${MARKE} Mitteilung an den Mitarbeiter`;

    const cadre = await warteAuf(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const liste = [...document.querySelectorAll(".msgs-item")].map((b) => n(b.innerText).slice(0, 60));
      if (!liste.length) return null;
      return { mitarbeiter_en_liste: liste.length,
        sujets: [...document.querySelectorAll(".msg-toolbar .tchip")].map((c) => n(c.innerText)),
        bouton_an_alle: [...document.querySelectorAll(".msg-toolbar button.btn-ghost")].map((b) => n(b.innerText)),
        champ: !!document.querySelector(".chat-input textarea.chat-ta"),
        envoi: !!document.querySelector(".chat-send-row .sendbtn") };
    }, null, 20);
    if (!cadre) return { statut: "BLOCKED", lu: null, grund: "aucune entree `.msgs-item` sur l ecran Mitteilungen : la liste des Mitarbeiter ne se rend pas" };
    if (!cadre.champ || !cadre.envoi) {
      return { statut: "BLOCKED", lu: cadre, grund: "l ecran Mitteilungen se rend sans zone de saisie (.chat-ta) ni bouton d envoi (.sendbtn) : ce profil n a peut-etre aucun sujet ouvert" };
    }

    const choisi = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".msgs-item")].find((x) => n(x.innerText).includes(nom));
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, cible);
    if (!choisi) return { statut: "BLOCKED", lu: cadre, grund: `aucune entree de la liste ne porte « ${cible} »` };
    await warten(1200);

    // 4. LE REJEU NE DUPLIQUE PAS : la bulle est-elle deja dans ce fil ?
    const deja = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".bubbles .bub.me .bub-t")].find((x) => n(x.innerText).includes(t));
      return b ? n(b.closest(".bub").innerText).slice(0, 260) : null;
    }, texte);
    if (deja) {
      return { statut: "PASS", lu: { deja_pose_dans_un_lauf_precedent: true, destinataire: cible,
        bulle: deja, bouton_an_alle: cadre.bouton_an_alle, sujets: cadre.sujets } };
    }

    const ecrit = await setzeFeld(page, ".chat-input textarea.chat-ta", texte, 0);
    if (!ecrit) return { statut: "FAIL", lu: cadre, grund: "la zone de saisie (.chat-input textarea.chat-ta) n a pas pris le texte" };
    await warten(300);
    const envoye = await klickSel(page, ".chat-send-row .sendbtn", 0);
    if (!envoye) return { statut: "FAIL", lu: cadre, grund: "le bouton d envoi (.chat-send-row .sendbtn) est absent ou desactive" };

    const bulle = await warteAuf(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".bubbles .bub.me .bub-t")].find((x) => n(x.innerText).includes(t));
      if (!b) return null;
      const bub = b.closest(".bub");
      return { texte: n(bub.innerText).slice(0, 260),
        auteur: n((bub.querySelector(".bub-who") || {}).innerText),
        sujet: n((bub.querySelector(".topic-chip") || {}).innerText) };
    }, texte, 20);

    if (!bulle) {
      return { statut: "FAIL", lu: cadre,
        grund: `le message a ete envoye sans erreur mais aucune bulle « moi » du fil de ${cible} ne porte « ${texte} » apres 20 s` };
    }
    await schreibungenAbwarten(page, 60);
    return { statut: "PASS", lu: { destinataire: cible, texte, bulle,
      sujets_lisibles: cadre.sujets,
      bouton_an_alle: cadre.bouton_an_alle,
      an_alle_absent: !cadre.bouton_an_alle.some((b) => b.includes("📢")),
      note: "« 📢 An ALLE » est ABSENT, et c est la regle : allTopics demande les six sujets, l Einsatzleitung n en lit que deux (roles.js:651)" } };
  },

  // ============================================================
  //  ⑩ SCHWARZES BRETT — PUBLIER (App.jsx:8672-8688 ;
  //     anschlaege/components/SchwarzesBrett.jsx:108-119, 231-248).
  //
  //  Le droit vient du domaine reglable `anschlaege` (roles.js:853), qui
  //  nomme l Einsatzleitung : le champ « Titel » et le bouton
  //  « Veröffentlichen » doivent donc EXISTER. S ils manquent, ce n est pas
  //  une absence de geste, c est un defaut de droit, et on le dit.
  //
  //  RELECTURE : l Anschlag paraît dans `.an-liste` avec son titre
  //  (`.an-item-titel`), sa Zielgruppe en pastille, et son compte de lectures.
  //  On relit le TITRE, pas le toast : un toast dure deux secondes, un Aushang
  //  reste.
  // ============================================================
  "einsatzleiter-brett-publier": async (page, o, g) => {
    const nav = await zurSeite(page, o, "KOMMUNIKATION", "Mitteilungen", "msgs");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Mitteilungen non atteint : ${nav.grund}` };
    await warten(1500);

    const titre = `${MARKE} Anschlag`;
    const corps = `${MARKE} Der Unterkunftsplan hat sich geändert, bitte am Schwarzen Brett bestätigen.`;

    const cadre = await warteAuf(page, (marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.sec.anschlaege");
      if (!sec) return null;
      const form = sec.querySelector(".an-form:not(.an-bearb)");
      const titres = [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText));
      return { section: n((sec.querySelector(".sec-t") || {}).innerText),
        formulaire: !!form,
        champ_titre: !!(form && form.querySelector("input.inp")),
        champ_texte: !!(form && form.querySelector("textarea.inp")),
        bouton: !!(form && form.querySelector("button.btn-prim")),
        // LA GARDE D IDEMPOTENCE LIT LA LISTE ENTIERE. `alleAnschlaege` trie du
        // plus recent au plus ancien (anschlaege/logic.js:164-168) et la
        // campagne publie depuis plusieurs profils et plusieurs lots : des que
        // douze avis plus recents existaient, la coupe a douze cachait le
        // notre, la recette republiait un doublon — et la relecture, qui ne
        // coupe pas, le retrouvait et rendait PASS. La coupe ne sert plus qu au
        // rapport.
        hat_marke: titres.some((t) => t.includes(marke)),
        anschlaege_total: titres.length,
        anschlaege: titres.slice(0, 12) };
    }, titre, 25);

    if (!cadre) {
      return { statut: "BLOCKED", lu: null,
        grund: "aucune section `.anschlaege` (SCHWARZES BRETT) sur l ecran Mitteilungen : le module ne se monte pas (chargement paresseux en echec, ou vue non autorisee)" };
    }
    // 4. LE REJEU NE DUPLIQUE PAS — sur la liste ENTIERE, jamais sur sa coupe.
    if (cadre.hat_marke) {
      const relu = await page.evaluate((t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const it = [...document.querySelectorAll(".an-item")].find((x) => n(x.innerText).includes(t));
        return it ? n(it.innerText).slice(0, 420) : null;
      }, titre);
      return { statut: "PASS", lu: { deja_publie_dans_un_lauf_precedent: true, titre, anschlag: relu } };
    }
    if (!cadre.formulaire || !cadre.champ_titre || !cadre.bouton) {
      return { statut: "BLOCKED", lu: cadre,
        grund: "la section SCHWARZES BRETT se monte mais sans formulaire de publication (ni champ « Titel » ni bouton « Veröffentlichen ») : `darfSchreiben(\"anschlaege\", …)` refuse ce profil, alors que roles.js:853 nomme l einsatzleiter dans le domaine" };
    }

    const champs = {
      titre: await setzeFeld(page, ".anschlaege .an-form:not(.an-bearb) input.inp", titre, 0),
      texte: await setzeFeld(page, ".anschlaege .an-form:not(.an-bearb) textarea.inp", corps, 0),
    };
    if (!champs.titre) return { statut: "FAIL", lu: { cadre, champs }, grund: "le champ « Titel » du formulaire n a pas pris sa valeur" };
    await warten(400);

    const publie = await klickSel(page, ".anschlaege .an-form:not(.an-bearb) button.btn-prim", 0);
    if (!publie) return { statut: "FAIL", lu: { cadre, champs }, grund: "le bouton « Veröffentlichen » est absent ou desactive" };
    await warten(1800);
    const toast = await toastLesen(page);

    const anschlag = await warteAuf(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const it = [...document.querySelectorAll(".an-item")].find((x) => {
        const ti = x.querySelector(".an-item-titel");
        return ti && n(ti.innerText).includes(t);
      });
      if (!it) return null;
      return { texte: n(it.innerText).slice(0, 420),
        titre_lu: n((it.querySelector(".an-item-titel") || {}).innerText),
        zielgruppe: n((it.querySelector(".an-item-h .wchip") || {}).innerText) };
    }, titre, 25);

    if (!anschlag) {
      return { statut: "FAIL", lu: { cadre, champs, toast },
        grund: `« Veröffentlichen » clique sans erreur, mais aucune ligne .an-item de la liste ne porte le titre « ${titre} » apres 25 s : l Aushang n est pas relu a l ecran` };
    }
    await schreibungenAbwarten(page, 60);
    return { statut: "PASS", lu: { titre, corps, toast: toast && toast.texte, ...anschlag,
      anschlaege_avant: cadre.anschlaege,
      note: "l accuse de lecture se compte par PERSONNE (doctrine n°54), jamais par role partage" } };
  },
};
