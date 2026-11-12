// ============================================================
//  BLOC BE · mitarbeiter · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S16  mitarbeiter-sonstige  Anträge › 📝 Sonstiger Antrag
//   S17  mitarbeiter-tausch  Anträge › 🔄 Schicht-Tausch beantragen
//   S17  mitarbeiter-tausch-antwort  Anträge › Répondre à une demande de Tausch d'un collègue
//   S17  mitarbeiter-vorschuss  Anträge › 💶 Vorschuss beantragen
//   S18  mitarbeiter-checkin  Anträge › 📍 Check-in « Ich bin vor Ort »
//   S18  mitarbeiter-material-qr  Material › QR-Code scannen & mitnehmen
//   S18  mitarbeiter-material-zurueck  Material › Zurückbringen (ins Lager) — Foto Pflicht
//   S18  mitarbeiter-material-uebergabe  Material › Übergabe am Einsatzort bestätigen (annehmen / teilweise / ablehnen)
//   S19  mitarbeiter-foto  Profil › Profilfoto ändern / entfernen
//   S19  mitarbeiter-lohnabrechnung  Profil › Lohnabrechnungen herunterladen
// ============================================================
//
//  CE QUE CE LOT A APPRIS DU CODE AVANT D ECRIRE UN SEUL CLIC.
//
//  1. LA COQUILLE DU MITARBEITER N EST PAS CELLE DES BUREAUX. Un compte mNN
//     ne rend ni `nav.side-nav` ni « Profil wechseln » : il rend `.maapp` et
//     sa `nav.tabbar` (App.jsx l.17086-17091). 01.10.2026 (clause 310) : son
//     ordre n est PAS fixe (« Heute » est entre en tete le 30.09) ; chaque
//     bouton porte `data-anker="ma-tab-<id>"` (heute, plan, stunden, chat,
//     material, antr, profil). On vise cette ANCRE, jamais un rang ni un libelle.
//
//  2. LES QUINZE HOMMES NE LISENT PAS L ALLEMAND. `datensatz.json` pose une
//     `sprache` par homme (M01 de, M02 tr, M03 fr, M04 en, M06 ro, M07 pl…)
//     et tout `tt()` de l ecran du Mitarbeiter suit cette langue. Le lauf BE
//     joue le profil « mitarbeiter » sous m01 (SPIELER_VON_PROFIL,
//     be-lauf.mjs), donc en allemand — mais le pupitre peut le rejouer sous
//     un autre homme avec `--spieler`. Toutes les prises de ce lot sont donc
//     des CLASSES CSS, des `data-testid` ou des VALEURS d option (jamais
//     traduites), et les seuls textes compares sont des DONNEES : le nom d un
//     article, celui d une Baustelle, et les marqueurs que la recette tape
//     elle-meme.
//
//  3. ON MESURE L EFFET, JAMAIS LE CLIC. Trois gestes de ce lot passent par
//     une boite `frage()` (le retrait de la photo, l acceptation et le refus
//     d une Übergabe) : le clic qui l ouvre ne rend ni erreur ni compte. On
//     confirme DANS la boite (`.modal.frage-box .m-actions .btn-prim`) puis
//     on relit la liste.
//
//     23.09.2026 — LE MOTIF OBLIGATOIRE. Les boites des gestes destructeurs
//     recoivent un champ `eingabe` `pflicht`, qui tient le bouton ferme tant
//     qu il est vide. `frageBestaetigen` remplit desormais TOUT ce que la
//     boite demande (motif ET mot), par la STRUCTURE et jamais par un
//     libelle, puis ne confirme que si le bouton s est ouvert. Deux remarques
//     pour ce lot-ci, verifiees dans le code de l app :
//       · les DEUX boites qu il traverse n ont ni `eingabe` ni `wort`
//         aujourd hui — « Material geprüft und ALLES erhalten? »
//         (MaterialMaBereich l.289) et « Profilfoto entfernen? » (App.jsx
//         l.15162) ; le remplisseur passe donc son chemin sans rien taper, et
//         reste juste le jour ou l une des deux gagnera son champ ;
//       · la « Bestätigung zurücknehmen? » du plan (toggleConf, App.jsx
//         l.7966) N EST PAS ATTEIGNABLE depuis ce lot : elle vit dans
//         `WhatsAppExport`, derriere `darfConf` = master · chefin ·
//         einsatzleiter (l.7957), et la coquille du Mitarbeiter (nav.tabbar)
//         ne la rend jamais. Aucun geste de ce fichier ne la touche.
//
//  4. UN REFUS DE PORTE N EST PAS UN DEFAUT. L ecran du Mitarbeiter garde
//     ses « non » ecrits sous le bouton (`[data-testid=antrag-absage]`,
//     MaSonstigeAntraege.jsx l.270) : la regle « un Vorschuss par homme et
//     par jour » ou « une Schicht ne porte qu UN echange en cours » y sont
//     lisibles. Quand l un de ces refus tombe, le geste rend BLOCKED en
//     citant la phrase exacte : c est un resultat honnete, et le pupitre
//     rejoue l ancre avec `--uhr <jour suivant>`.
//
//  5. REJOUER NE DOIT PAS DUPLIQUER (17.09, second tour). Ces recettes sont
//     rejouees plusieurs fois sur le MEME monde. Le Tausch et le Vorschuss
//     sont des DEPOTS, et le magasin refuse a raison le doublon : la demande
//     qui « court deja » etait celle que CETTE recette avait deposee la
//     veille. Les deux gestes cherchent donc D ABORD, dans « Meine … », une
//     demande encore ouverte qui porte la marque du lot (`marke()`, relue
//     dans `.kf-item-g`) ; s ils la trouvent, ils la RELISENT et ne
//     redeposent rien. Une demande ouverte SANS la marque est un objet du
//     monde (campagne VT2609) : on la nomme, on n y touche pas (13.09).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DATENSATZ, hatBetrag, warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase de verwaltung-1/-2, la garde d hote des lots master. Voir
// `mitarbeiter-vorschuss` (« UN VORSCHUSS NEUF »).
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix, joue le geste de cette forme, et la NOMME dans son verdict.
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------------
//  LES OUTILS DE CE LOT. Ils vivent ici et nulle part ailleurs : aucun
//  fichier partage n est touche par ce travail.
// ------------------------------------------------------------------

/** PNG 1×1 valide (signature 89 50 4E 47 0D 0A 1A 0A). Deux champs de ce lot
 *  exigent une image : la photo de la Rückgabe (Pflicht, MaterialMaBereich
 *  l.463) et le Profilfoto. Le meme fichier sert aux deux, comme dans
 *  rz-ma-rueckgabe.schirm.mjs. */
const PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
function pngDatei(nom) {
  const dir = join(tmpdir(), "vt2609-be-mitarbeiter-3");
  mkdirSync(dir, { recursive: true });
  const p = join(dir, String(nom).replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".png");
  writeFileSync(p, Buffer.from(PNG_B64, "base64"));
  return p;
}

/** Un marqueur que la recette tape elle-meme : c est une DONNEE, jamais
 *  passee a `tt()`, donc lisible dans les six langues de l ecran. Il porte
 *  l heure REELLE de la machine (Date.now() de node, pas l horloge feinte de
 *  la page) : deux lancements successifs ne se confondent jamais. */
const marke = (kurz) => `BE-${kurz}-${Date.now().toString(36).toUpperCase()}`;

/** 23.09.2026 (tour 3) — sous le balayage, une ecriture met une a trois
 *  minutes a rendre la main : la reponse de la porte s attend PAR ELEMENT
 *  jusqu a 240 s, jamais sur un delai d avant cette lecon. */
const ANTWORT_S = 240;

/** LA TRACE QU ON LAISSE DANS UN CHAMP DE MOTIF. Depuis le 23.09.2026 les
 *  boites des gestes destructeurs exigent un motif : ce champ obligatoire
 *  devient la meilleure trace que la recette puisse laisser. On y met la
 *  marque du lot, l ANCRE du document jouee (`g.ref.anker`, be-lauf.mjs
 *  l.96) et le JOUR joue (`g.tag`) — trois DONNEES, aucune passee a `tt()`.
 *  Au tour suivant, le Verlauf et les cartes disent quel geste de quelle
 *  ancre a pose quoi : c est ce qui permet a un rejeu de RETROUVER son
 *  propre geste au lieu d en poser un second (point 5 de l en-tete). */
const spur = (g, kurz) => [
  marke(kurz),
  (g && g.ref && g.ref.anker) || (g && g.id) || "be",
  (g && g.tag) || "",
].filter(Boolean).join(" · ");

/** Attend qu une lecture de page rende une valeur vraie, ou rend la derniere
 *  lue. On ne rend jamais une valeur avant que l ecran ait fini d ecrire. */
async function bis(page, lecture, { sekunden = 20, pas = 500 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let dernier = null;
  for (;;) {
    try { dernier = await lecture(); } catch (e) { dernier = null; }
    if (dernier) return dernier;
    if (Date.now() >= fin) return dernier;
    await warten(pas);
  }
}

/** La coquille du Mitarbeiter est-elle la ? On ne navigue que si elle manque :
 *  une navigation pendant une lecture tue la mesure. */
async function maSchale(page, o) {
  const da = () => page.evaluate(() => !!document.querySelector("nav.tabbar") || !!document.querySelector(".maapp"));
  if (await da().catch(() => false)) return true;
  await schreibungenAbwarten(page, 60);
  await page.goto(o.base, { waitUntil: "networkidle2" });
  return !!(await bis(page, da, { sekunden: 30 }));
}

/** Ouvre un onglet de la barre du bas par son ANCRE `data-anker="ma-tab-<id>"`
 *  (App.jsx l.17086-17091 ; id : heute, plan, stunden, chat, material, antr,
 *  profil) et rend true seulement si l onglet porte ensuite la classe `on` :
 *  on mesure l effet du clic, pas le clic. 01.10.2026 (clause 310) : l « ordre
 *  fixe » vise par INDEX ne tenait plus, « Heute » est entre en tete le 30.09
 *  (l index 4 ouvrait Material, le 3 le Chat, le 5 les Anträge). */
async function tabOeffnen(page, id, { erzwingen = false } = {}) {
  const etat = await page.evaluate((id) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
    if (!b) return { ok: false, grund: `aucun onglet d ancre « ma-tab-${id} » dans la barre du bas`, n: document.querySelectorAll("nav.tabbar button").length };
    if (!String(b.className || "").split(/\s+/).includes("on")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    return { ok: true };
  }, id);
  if (!etat.ok) return etat;
  await warten(erzwingen ? 300 : 900);
  const actif = await bis(page, () => page.evaluate((id) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`);
    return !!b && String(b.className || "").split(/\s+/).includes("on");
  }, id), { sekunden: 10 });
  return { ok: !!actif, grund: actif ? "" : `l onglet « ma-tab-${id} » ne prend pas la classe « on » apres le clic` };
}

/** L ecran « Anträge » remis a sa GRILLE. `bereich` est un etat interne de
 *  MaAntraege (App.jsx l.14793) : aucune porte ne le remet a null. Mais
 *  l onglet est un rendu CONDITIONNEL — quitter l onglet demonte le
 *  composant, y revenir le remonte a zero. C est la seule remise a zero que
 *  l ecran offre, et c est celle-la qu on emprunte. */
async function antraegeGrid(page) {
  const grille = () => page.evaluate(() => !!document.querySelector(".antr-btns")
    && !!document.querySelector('[data-testid="antrag-sonstige"]'));
  const t = await tabOeffnen(page, "antr");
  if (!t.ok) return { ok: false, grund: t.grund };
  if (await grille()) return { ok: true };
  // Un bereich est ouvert : on sort de l onglet et on y revient.
  const p = await tabOeffnen(page, "plan");
  if (!p.ok) return { ok: false, grund: p.grund };
  const r = await tabOeffnen(page, "antr");
  if (!r.ok) return { ok: false, grund: r.grund };
  const la = await bis(page, grille, { sekunden: 12 });
  return la ? { ok: true } : { ok: false, grund: "la grille des huit entrees (.antr-btns) ne se rend pas sur l onglet Anträge" };
}

/** Pose une valeur dans un champ REACT : le setter NATIF du prototype (React
 *  surveille le sien, et une affectation directe ne le reveille pas), puis
 *  `input` et `change`.
 *
 *  Pourquoi `window.__beSetze` et pas une chaine passee a `eval` : une page
 *  servie avec une politique de securite de contenu refuse `eval`, et le
 *  geste mourrait sur une erreur qui ne parlerait pas du geste. La fonction
 *  est donc DECLAREE dans la page, une fois, par le canal normal de
 *  puppeteer. On la repose avant chaque usage : un rechargement (le lien
 *  profond ?mat=) efface `window`. */
/** LE FORMULAIRE DU SCHICHT-TAUSCH : aucune ancre, mais une classe de
 *  section stable (MaSonstigeAntraege.jsx l.354). */
const TAUSCH_FORM = "section.sec.antrag-einzeln.tausch .fp-form";

const setzerInstallieren = (page) => page.evaluate(() => {
  window.__beSetze = (el, wert) => {
    if (!el) return false;
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
});

/** CE QUE LA BOITE MAISON DEMANDE, lu sur sa STRUCTURE et jamais sur un
 *  libelle : tout texte de `.modal.frage-box` passe par `tt()` et la maison
 *  parle six langues (de, tr, fr, en, ro, pl).
 *
 *  DEUX CHAMPS PORTENT LA MEME CLASSE `.inp.frage-voll` (Bestaetigen.jsx
 *  l.105, l.109 et l.120), et depuis le 23.09.2026 ils peuvent COEXISTER :
 *    · LE MOTIF (`eingabe`) — un `textarea.inp.frage-voll` quand
 *      `eingabe.mehrzeilig`, sinon un `input.inp.frage-voll` SANS
 *      `autocapitalize` ; son bloc est rendu AVANT celui du mot ;
 *    · LE MOT (`wort`) — TOUJOURS un `input.inp.frage-voll` portant
 *      `autocapitalize="characters"`, et dont le `placeholder` EST le mot a
 *      saisir (l.121-124).
 *  Le discriminateur est donc l ATTRIBUT, pas l ordre seul : l ordre sert
 *  uniquement de garde-fou quand la boite ne porte qu un seul champ.
 *
 *  `frei` (l.47) exige les DEUX a la fois — le bon mot ET le motif non vide
 *  quand il est `pflicht` — et le titre du bouton ferme nomme ce qui manque
 *  (l.146-149). C est ce titre-la qu on rapporte quand on renonce. */
const frageFelder = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box");
  if (!b) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const voll = [...b.querySelectorAll(".inp.frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const wortEl = voll.find(istWort) || null;
  const grundEl = voll.find((e) => !istWort(e)) || null;
  const prim = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: n((b.querySelector(".modal-h") || {}).innerText || "").slice(0, 120),
    texte: n(b.innerText).slice(0, 220),
    grund: grundEl ? { tag: grundEl.tagName.toLowerCase(), wert: n(grundEl.value) } : null,
    wort: wortEl ? { verlangt: wortEl.getAttribute("placeholder") || "", wert: n(wortEl.value) } : null,
    knopf: prim
      ? { offen: !prim.disabled, titel: n(prim.getAttribute("title") || ""), text: n(prim.innerText).slice(0, 60) }
      : null,
  };
});

/** La boite maison (`.modal.frage-box`, Bestaetigen.jsx l.72) : on remplit
 *  TOUT ce qu elle demande — le motif avec la trace du lot, le mot avec le
 *  mot qu elle affiche elle-meme — puis on confirme.
 *
 *  ON NE CONTOURNE RIEN. Si le bouton reste ferme APRES le remplissage, on
 *  ne force pas le clic et on n appelle pas la porte du magasin par-dessus
 *  l ecran : on rend un echec qui NOMME le champ reste vide et le titre du
 *  bouton ferme. Un clic sur un bouton `disabled` ne rendrait ni erreur ni
 *  compte — c est le 10e faux vert. */
async function frageBestaetigen(page, { text = null, sekunden = 12 } = {}) {
  const boite = await bis(page, () => frageFelder(page), { sekunden });
  if (!boite) return { ok: false, grund: "aucune boite « .modal.frage-box » ne s est ouverte" };

  let etat = boite;
  if (boite.grund || boite.wort) {
    const grundText = text || spur(null, "FRAGE");
    await setzerInstallieren(page);
    await page.evaluate((t) => {
      const b = document.querySelector(".modal.frage-box");
      if (!b) return false;
      const voll = [...b.querySelectorAll(".inp.frage-voll")];
      const istWort = (e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const wortEl = voll.find(istWort) || null;
      const grundEl = voll.find((e) => !istWort(e)) || null;
      // Le motif d abord : c est lui qui porte la trace, et le rendu qui
      // suit le mot doit deja le voir.
      if (grundEl) window.__beSetze(grundEl, t);
      if (wortEl) window.__beSetze(wortEl, wortEl.getAttribute("placeholder") || "");
      return true;
    }, grundText);
    // On attend le FAIT — que le bouton s ouvre — et non un delai : `frei`
    // se recalcule au rendu que React declenche sur nos evenements `input`.
    etat = (await bis(page, async () => {
      const f = await frageFelder(page);
      return f && f.knopf && f.knopf.offen ? f : null;
    }, { sekunden: 8 })) || (await frageFelder(page)) || boite;
  }

  if (!etat.knopf)
    return { ok: false, boite: etat.texte, felder: etat, grund: `la boite « ${etat.titel} » ne rend aucun bouton « .m-actions button.btn-prim »` };
  if (!etat.knopf.offen) {
    const manque = [];
    if (etat.grund && !etat.grund.wert) manque.push(`le champ du motif (${etat.grund.tag}.inp.frage-voll) est reste vide malgre le remplissage`);
    if (etat.wort && etat.wort.wert !== etat.wort.verlangt) manque.push(`le champ du mot (input.inp.frage-voll[autocapitalize=characters]) porte « ${etat.wort.wert} » la ou la boite exige « ${etat.wort.verlangt} »`);
    if (!etat.grund && !etat.wort) manque.push("la boite ne rend aucun champ « .inp.frage-voll » : rien a remplir, et le bouton reste pourtant ferme");
    return {
      ok: false, boite: etat.texte, felder: etat,
      grund: `la boite « ${etat.titel} » garde son bouton « ${etat.knopf.text} » ferme apres avoir rempli tout ce qu elle demande — ${manque.join(" ; ") || "aucun champ manquant n est identifiable"}${etat.knopf.titel ? ` ; le bouton dit : « ${etat.knopf.titel} »` : ""}`,
    };
  }

  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions button.btn-prim");
    if (!b) return "bouton_absent";
    if (b.disabled) return "bouton_desactive";
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return "ok";
  });
  if (clique !== "ok") return { ok: false, grund: `boite maison : ${clique}`, boite: etat.texte, felder: etat };
  const fermee = await bis(page, () => page.evaluate(() => !document.querySelector(".modal.frage-box")), { sekunden: 12 });
  return {
    ok: !!fermee, boite: etat.texte,
    grund: fermee ? "" : "la boite maison ne se referme pas apres la confirmation",
    gegeben: { grund: etat.grund ? etat.grund.wert : null, wort: etat.wort ? etat.wort.wert : null },
  };
}

/** Le refus que l ecran GARDE sous le bouton d envoi (S10 du 05.09 :
 *  « un non qu on ne peut plus relire est un non qui n a pas ete dit »). */
const absageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const a = document.querySelector('[data-testid="antrag-absage"]');
  const f = document.querySelector(".kf-lt-akt .fns.neg");
  return { absage: a ? n(a.innerText) : "", formfehler: f ? n(f.innerText) : "" };
});

/** La carte de MES demandes qui porte mon marqueur. La couleur du STATUT est
 *  lue sur la carte elle-meme (`kf-item <farbe>`, MaSonstigeAntraege.jsx,
 *  `className={"kf-item " + st.farbe}`), jamais sur un bouton qui proposerait
 *  une action.
 *
 *  23.09.2026 (tour 3) — LE MOT D UNE PASTILLE SE LIT PAR `textContent`.
 *  `.kf-chip` porte `text-transform:uppercase` (styles.js), et `innerText`
 *  rend le texte TEL QUE L ECRAN LE PEINT : « WARTET AUF DIE ZUSAGE DES
 *  KOLLEGEN ». Compare a la phrase de `statusInfo` en casse normale, il ne
 *  valait jamais rien — c est tout le FAIL du tour 3. Le mot ne sert plus
 *  qu au rapport ; le verdict se lit dans la CLASSE (voir `statusOrange`). */
const kfItemMitMarke = (page, mark) => page.evaluate((m) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const el = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(m));
  if (!el) return null;
  const klasse = String(el.className || "").trim();
  const chips = [...el.querySelectorAll(".kf-chip")].map((c) => ({ klasse: String(c.className || "").trim(), texte: n(c.textContent) }));
  const kopf = [...el.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ klasse: String(c.className || "").trim(), texte: n(c.textContent) }));
  return {
    klasse,
    farbe: klasse.split(/\s+/).filter((x) => x && x !== "kf-item")[0] || "",
    texte: n(el.innerText).slice(0, 260),
    grund: n((el.querySelector(".kf-item-g") || {}).textContent || ""),
    chips,
    statusChip: kopf.length ? kopf[kopf.length - 1] : null,
  };
}, mark);

/** La ligne de MES Anträge (ecran legacy, `.antr-item`) qui porte mon
 *  marqueur, avec la pastille de statut (`.st-chip <status>`). */
const antrItemMitMarke = (page, mark) => page.evaluate((m) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const el = [...document.querySelectorAll(".antr-item")].find((x) => n(x.innerText).includes(m));
  if (!el) return null;
  const chip = el.querySelector(".st-chip");
  return {
    texte: n(el.innerText).slice(0, 260),
    chipKlasse: chip ? String(chip.className || "").trim() : null,
    chipTexte: chip ? n(chip.innerText) : null,
  };
}, mark);

// ------------------------------------------------------------------
//  REJOUER SANS DUPLIQUER (point 5 de l en-tete).
//
//  Le second tour du 17.09 a rendu deux BLOCKED de la forme « rejouer
//  duplique » : « Für diese Schicht läuft schon ein Antrag » et « Heute
//  läuft schon ein Vorschuss-Antrag ». Le magasin avait raison : la demande
//  qui courait etait celle que CE lot avait deposee la veille. La faute
//  etait dans la recette, qui ne reconnaissait pas sa propre demande.
//
//  Comment elle la reconnait : par la MARQUE DU LOT. `marke()` ecrit
//  `BE-<kurz>-<Date.now() en base 36>` dans le MOTIF de la demande, et la
//  carte de « Meine … » relit ce motif tel quel dans `.kf-item-g`
//  (MaSonstigeAntraege l.400, `{a.grund && <div className="kf-item-g">}`) :
//  une DONNEE, jamais passee a `tt()`, donc lisible dans les six langues.
// ------------------------------------------------------------------

/** La marque du lot dans un texte relu. Le suffixe est Date.now() en base
 *  36 majuscule (huit caracteres aujourd hui, jamais moins de six). */
const markeMuster = (kurz) => new RegExp(`\\bBE-${kurz}-([0-9A-Z]{6,})\\b`);

/** La date REELLE du depot, relue dans la marque elle-meme : son suffixe est
 *  l instant de la machine qui a joue ce tour-la. C est la seule date que la
 *  carte porte (elle n affiche ni createdAt ni jour). Nulle si la valeur n a
 *  pas la forme d un instant plausible : on ne fabrique pas une date. */
const markeDatum = (m) => {
  const t = String(m || "").match(/-([0-9A-Z]{6,})$/);
  const ms = t ? parseInt(t[1], 36) : NaN;
  if (!Number.isFinite(ms) || ms < Date.UTC(2025, 0, 1) || ms > Date.now() + 86400000) return null;
  return new Date(ms).toISOString();
};

/** LES DEUX FINS QUI PARTAGENT LEUR COULEUR AVEC UN ETAT OUVERT. « Ouvert »
 *  est ici celui de `antragOffen` (logic.js l.84) : tout ce qui n est pas
 *  abgelehnt, abgezogen, umgesetzt, entfallen — c est cette definition-la que
 *  la porte du Tausch applique (repository.js l.331). La couleur de la carte
 *  (`kf-item <farbe>`, statusInfo l.195-224) suffit pour deux fins : « rot »
 *  = abgelehnt, « grau » = entfallen. Mais « gruen » sert a genehmigt
 *  (ouvert : le plan ou la coupe attendent) ET a umgesetzt (clos), « blau »
 *  a pruefung (ouvert) ET a abgezogen (clos). Ces deux fins se lisent donc
 *  par leur MOT, que l ecran passe a `tt()` — d ou les six langues, comme
 *  pour KOLLEGE_WARTET. */
const GESCHLOSSEN_WORTE = [
  "Im Plan getauscht", "Échangé dans le plan", "Swapped in the plan",
  "Planda değiştirildi", "Zamienione w planie", "Schimbat în plan",
  "vom Lohn abgezogen", "déduit du salaire", "deducted from wages",
  "maaştan düşüldü", "potrącone z wynagrodzenia", "reținut din salariu",
];
const karteOffen = (k) => {
  if (!k) return false;
  if (k.farbe === "rot" || k.farbe === "grau") return false;
  return !GESCHLOSSEN_WORTE.includes(k.statusChip ? k.statusChip.texte : "");
};

/** Les cartes de « MEINE TAUSCHANTRÄGE » / « MEINE VORSCHÜSSE ». La section
 *  se reconnait a son icone « ≣ » (`.sec-n`, une DONNEE non traduite,
 *  MaSonstigeAntraege l.383) et ne liste que les demandes de l homme qui
 *  joue, du plus recent au plus ancien (`antraegeVon`, logic.js l.348).
 *  La pastille de STATUT est toujours la DERNIERE de l en-tete (l.398-399 :
 *  le montant, quand il existe, la precede — et il est « grau », comme le
 *  serait une pastille « entfallen » : la position tranche, pas la classe).
 *
 *  24.09.2026 (contre-verification) — LA PASTILLE SE LIT PAR `textContent`,
 *  ICI AUSSI. `kfItemMitMarke` a recu la lecon du tour 3 ; cette lecture-ci
 *  ne l avait pas, et c est ELLE que `karteOffen` juge : `.kf-chip` porte
 *  `text-transform:uppercase` (styles.js), `innerText` rendait « VOM LOHN
 *  ABGEZOGEN » / « IM PLAN GETAUSCHT », que `GESCHLOSSEN_WORTE` (casse de
 *  `statusInfo`) ne contient pas. Une carte CLOSE comptait donc ouverte :
 *  un Vorschuss deja coupe au salaire se relisait comme depot en cours
 *  (PASS sans depot), et un Tausch deja inscrit au plan tenait sa case dans
 *  `belegt`. Mesure au registre (BEWEIS-BE-mitarbeiter, 23.09 19:48Z) : la
 *  pastille y est relue « WARTET AUF DIE ZUSAGE DES KOLLEGEN ». */
const meineAntragKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-n");
    return ic && n(ic.innerText) === "≣";
  });
  if (!sec) return [];
  return [...sec.querySelectorAll(".kf-item")].map((el) => {
    const chips = [...el.querySelectorAll(".kf-item-h .kf-chip")]
      .map((c) => ({ klasse: String(c.className || "").trim(), texte: n(c.textContent) }));
    const klasse = String(el.className || "").trim();
    return {
      klasse,
      farbe: klasse.split(/\s+/).filter((x) => x && x !== "kf-item")[0] || "",
      texte: n(el.innerText).slice(0, 260),
      grund: n((el.querySelector(".kf-item-g") || {}).textContent || ""),
      chips,
      statusChip: chips.length ? chips[chips.length - 1] : null,
    };
  });
});

/** Attend que la liste de mes demandes soit LA. Elle vient du magasin et se
 *  rend APRES le formulaire ; lue trop tot, elle est vide, et la recette
 *  redeposerait — c est exactement le doublon qu on corrige. Sans carte au
 *  bout de `sekunden`, l homme n en a aucune (la section « ≣ » n existe que
 *  si `meine.length > 0`), et le geste depose. */
async function meineAntragKartenAbwarten(page, sekunden = 10) {
  const k = await bis(page, async () => {
    const l = await meineAntragKarten(page);
    return l.length ? l : null;
  }, { sekunden });
  return k || [];
}

/** 24.09.2026 (contre-verification) — UNE LISTE PAS ENCORE RENDUE N EST PAS
 *  UNE LISTE VIDE. La section « ≣ » n existe que si `meine.length > 0` et
 *  rien dans le DOM ne dit « la lecture est revenue, elle est vide » : dix
 *  secondes sans elle valaient « aucun depot », alors que la lecture du
 *  magasin (`uebersicht`, qui passe d abord par `schichtenAbgleichen`) prend
 *  sous le balayage le meme temps qu une ecriture. Lue trop tot, la liste
 *  faisait redeposer — le doublon meme que le point 5 interdit.
 *
 *  Ce qui dit COMBIEN attendre : le miroir de l appareil
 *  (`localStorage["spiegel:state:sonstige_antraege"]`, storage.js `spiegel`,
 *  pose a chaque lecture ou ecriture reussie). On n y lit que des DONNEES —
 *  la marque que la recette a tapee, le nom de l homme que l en-tete
 *  `.ma-name` affiche (App.jsx, coquille du Mitarbeiter) — jamais un mot de
 *  `tt()`, et on n en tire AUCUN verdict : seulement la duree d attente, et
 *  le refus de deposer a l aveugle. */
const spiegelKenntDepot = (page, kurz) => page.evaluate((k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const re = new RegExp("\\bBE-" + k + "-[0-9A-Z]{6,}\\b");
  const wer = n((document.querySelector(".maapp .ma-name") || {}).textContent || "");
  let alle = 0, eigene = 0, gelesen = false;
  for (const schl of ["spiegel:state:sonstige_antraege", "spiegel:demo:state:sonstige_antraege"]) {
    let s = null;
    try { const v = localStorage.getItem(schl); s = v ? JSON.parse(v) : null; } catch (e) { s = null; }
    if (!s || !Array.isArray(s.antraege)) continue;
    gelesen = true;
    for (const a of s.antraege) {
      if (!a || a.geloescht || !re.test(String(a.grund || ""))) continue;
      alle++;
      if (wer && n(a.name) === wer) eigene++;
    }
  }
  return gelesen ? { alle, eigene, wer: wer || null } : null;
}, kurz);

/** Mes cartes, attendues aussi longtemps que le miroir dit qu il y a quelque
 *  chose a attendre. `blind` : le miroir connait un depot de ce lot pour cet
 *  homme, la liste ne s est pas rendue dans ANTWORT_S, et le miroir — relu
 *  apres l attente, donc rafraichi si la lecture est revenue — le connait
 *  toujours. Deposer serait alors ecrire a l aveugle : l appelant s arrete. */
async function meineDepotsAbwarten(page, kurz) {
  const zaehlen = async () => { try { return await spiegelKenntDepot(page, kurz); } catch (e) { return null; } };
  const vorher = await zaehlen();
  const treffer = (sp) => !!sp && (sp.wer ? sp.eigene > 0 : sp.alle > 0);
  const sekunden = treffer(vorher) ? ANTWORT_S : 10;
  const karten = await meineAntragKartenAbwarten(page, sekunden);
  if (karten.length || !treffer(vorher)) return { karten, sekunden, spiegel: vorher, blind: false };
  const nachher = await zaehlen();
  return { karten, sekunden, spiegel: vorher, spiegelNachher: nachher, blind: treffer(nachher) };
}

/** Parmi MES cartes, celles qui portent la marque de ce lot pour ce geste
 *  et attendent encore quelqu un : les depots des tours precedents. */
const vorherigeDepots = (karten, kurz) => {
  const re = markeMuster(kurz);
  return (karten || []).map((k) => {
    const t = String(k.texte || "").match(re);
    return t ? { ...k, mark: t[0], abgegebenAm: markeDatum(t[0]) } : null;
  }).filter((k) => k && karteOffen(k));
};

/** Mes demandes ouvertes qui NE portent PAS la marque du lot : des objets
 *  du monde (campagne VT2609, saisie a la main). On les nomme, jamais plus. */
const fremdeOffene = (karten, kurz) => {
  const re = markeMuster(kurz);
  return (karten || []).filter((k) => karteOffen(k) && !re.test(String(k.texte || "")));
};

/** Une carte nommee en une ligne, pour un motif de BLOCKED. */
const karteNennen = (k) => `« ${k.texte.slice(0, 120)} » [${k.klasse}${k.statusChip ? ` · ${k.statusChip.texte}` : ""}]`;

/** La Schicht qu un depot de ce lot tient, relue dans son motif : la recette
 *  l ecrit desormais entre crochets a la fin (« Tausch-Wunsch BE-… [<label>] »)
 *  parce que la carte, elle, ne montre PAS `schichtRef` (l.389-407). Un depot
 *  d avant cette forme rend null. */
const schichtImMotiv = (k) => {
  const t = String((k && k.grund) || "").match(/\[([^\]]+)\]\s*$/);
  return t ? t[1] : null;
};

/** Les cartes de « NOCH BEI MIR » (section `.ma-mat-open`). */
const meineKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = document.querySelector("section.ma-mat-open");
  if (!sec) return null;
  return [...sec.querySelectorAll("article.ma-mat-card")].map((k) => {
    const w = k.querySelector(".okrow.warte span");
    const b = k.querySelector("button.ma-mat-return");
    const chiffre = w ? n(w.textContent).match(/^\d+/) : null;
    return {
      // `kopf` + `baustelle` sont l IDENTITE de la carte. `kopf` ne bouge pas
      // quand la ligne « zur Prüfung eingereicht » s ajoute plus bas — un
      // prefixe du texte ENTIER, lui, bougerait, et la relecture chercherait
      // une carte qui a change de forme sans changer d objet. Mais `kopf`
      // SEUL ne suffit pas : voir la Baustelle, juste en dessous.
      kopf: n((k.querySelector(".ma-mat-card-top") || {}).innerText || ""),
      // Les cartes de « NOCH BEI MIR » sont une par couple (article,
      // Baustelle) — `key={m.artikelId+"|"+m.baustelle}`, MaterialMaBereich
      // l.346 — mais `.ma-mat-card-top` ne porte QUE l article, sa categorie
      // et la quantite : deux Baustelles du meme article de meme quantite y
      // sont indiscernables. La Baustelle vit dans `.ma-mat-meta` (l.349,
      // « 🚧 <nom> »), et c est le couple qui identifie la carte.
      baustelle: n(((k.querySelector(".ma-mat-meta span") || {}).textContent || "")).replace(/^🚧\s*/, ""),
      texte: n(k.innerText).slice(0, 300),
      menge: n((k.querySelector(".ma-mat-qty") || {}).innerText || ""),
      inPruefung: chiffre ? Number(chiffre[0]) || 0 : 0,
      retourOffen: !!b && !b.disabled,
    };
  });
});

/** La premiere ligne de « MEIN VERLAUF » — tracabilite, jamais un verdict. */
const verlaufKopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const l = document.querySelector(".ma-mat-history-row");
  return l ? n(l.innerText).slice(0, 200) : null;
});

/** Ferme la fiche ouverte (`.m-x`) sans rien ecrire. */
const sheetSchliessen = async (page) => {
  await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) b.click();
  }).catch(() => {});
  await warten(400);
};

// ------------------------------------------------------------------
//  MEMOIRE DU LAUF. `mitarbeiter-material-qr` sort un article du Lager ;
//  `mitarbeiter-material-zurueck` le rend. La seconde n a donc pas a
//  redecouvrir ce que la premiere vient de poser — et si la premiere n a pas
//  pu jouer, la seconde retombe sur n importe quelle carte ouverte de
//  l homme, ce qui reste un geste vrai.
// ------------------------------------------------------------------
const MITGENOMMEN = { artikel: null, baustelle: null };

const ARTIKEL = ((DATENSATZ.material || {}).artikel || []).map((a) => ({ id: a.id, name: a.name }));

/** Le debut du texte de l Anliegen : la phrase de la vie reelle que le
 *  document cite lui-meme (« il me manque un pantalon de travail depuis deux
 *  semaines »). Le marqueur la suit, pour que la relecture ne confonde ma
 *  demande avec aucune autre. */
const ANLIEGEN = "Arbeitshose Groesse 52 fehlt seit zwei Wochen";

/** LE LIBELLE DE LA PASTILLE « kollege », DANS LES SIX LANGUES DE LA MAISON.
 *  La COULEUR ne suffit pas : `statusInfo` (antraege/logic.js l.195-224) rend
 *  « orange » pour `kollege`, pour `rueckfrage` ET pour le `default`, qui est
 *  `beantragt` — c est-a-dire pour l etat meme que le defaut du 11.08 avait
 *  fait apparaitre a la place. Une regression ou la demande partirait droit a
 *  la Disposition sans passer par la Zusage du collegue laisserait la carte
 *  orange : on juge donc sur le MOT, que MaSonstigeAntraege l.399 passe a
 *  `tt()` (la clef allemande, plus ses cinq traductions de i18n.auto.js).
 *
 *  23.09.2026 (tour 3) — CE MOT NE JUGE PLUS RIEN. Il n a jamais rien juge :
 *  `.kf-chip` est peinte en capitales (`text-transform:uppercase`, styles.js)
 *  et `innerText` rendait « WARTET AUF DIE ZUSAGE DES KOLLEGEN », que
 *  `includes()` ne trouvait dans aucune des six phrases — le FAIL du tour 3
 *  ne venait que de la. Ordre du 23.09 : aucun verdict sur un mot que `tt()`
 *  traduit. Le verdict se lit dans la CLASSE (`statusOrange`) et la naissance
 *  « kollege » se prouve par la PORTE (`NAISSANCE_KOLLEGE`) ; la liste ne
 *  sert plus qu au rapport, sur le `textContent` de la pastille. */
const KOLLEGE_WARTET = [
  "wartet auf die Zusage des Kollegen",
  "attend l'accord du collègue",
  "waiting for the colleague's agreement",
  "meslektaşın onayını bekliyor",
  "czeka na zgodę kolegi",
  "așteaptă acordul colegului",
];

/** L ETAT D UNE DEMANDE, LU DANS SA CLASSE. `statusInfo` (antraege/logic.js,
 *  `export function statusInfo`) donne « orange » aux trois etats OUVERTS qui
 *  attendent quelqu un — `kollege`, `beantragt`, `rueckfrage` —, « gruen » a
 *  genehmigt/umgesetzt, « blau » a pruefung/abgezogen, « rot » a abgelehnt,
 *  « grau » a entfallen. La CARTE (`kf-item <farbe>`) et sa PASTILLE DE
 *  STATUT (la derniere de l en-tete) doivent porter toutes deux « orange ».
 *  Rend la pastille, ou null. */
const statusOrange = (carte) => {
  if (!carte || carte.farbe !== "orange") return null;
  const c = carte.statusChip;
  return c && String(c.klasse).split(/\s+/).includes("orange") ? c : null;
};
const FARBE_BEDEUTUNG = {
  gruen: "« gruen » = genehmigt ou umgesetzt : la demande est deja decidee",
  blau: "« blau » = pruefung ou abgezogen : elle est deja chez la Disposition",
  rot: "« rot » = abgelehnt",
  grau: "« grau » = entfallen",
};

/** CE QUE LA CLASSE NE SEPARE PAS, LA PORTE LE SEPARE. Lu dans le code :
 *  `antragFehler` (antraege/logic.js) refuse un Tausch sans collegue nomme
 *  (`if (!x.zielMitarbeiterId) return …`, decision 37), au formulaire ET au
 *  magasin (`antragStellen` l appelle avant tout) ; et `antragStellen` fait
 *  naitre `status: (a.typ === "tausch" && a.zielMitarbeiterId) ? "kollege" : "beantragt"`.
 *  Une carte NEUVE, portant la marque de CE depot, orange, avec le collegue
 *  RELU dans le formulaire juste avant l envoi, est donc nee « kollege ».
 *  `beantragt` et `rueckfrage` ne viennent qu APRES une reponse du collegue
 *  (`tauschKollegeAntwort`) ou de la Disposition. */
const NAISSANCE_KOLLEGE = "collegue relu dans le <select> « Tausch mit » avant l envoi + garde `antragFehler` (pas de Tausch sans `zielMitarbeiterId`) + regle de naissance de `antragStellen` (`zielMitarbeiterId` ⇒ \"kollege\") + carte neuve orange : la demande est nee « kollege » et attend la Zusage du collegue";

/** 24.09.2026 (contre-verification) — CE QUE LE DEPOT LAISSE DANS LE MONDE,
 *  ecrit dans chaque PASS du Tausch. Le verdict ne change pas ; il cesse de
 *  taire son residu. Lu dans le code, pas suppose. */
const RUECKSTAND_TAUSCH = "le depot reste ouvert : l ecran du Mitarbeiter n offre AUCUNE porte de retrait (MaSonstigeAntraege.jsx : ni retrait ni suppression ; seuls le collegue nomme — `tauschKollegeAntwort` — ou l Einsatzleitung — `antragBearbeiten` — le ferment, et aucune recette BE ne le fait) ; tant qu il court, la case semaine|bloc|jour est refusee a TOUT homme du meme bloc (antraege/repository.js : `schichtSchluessel` ne porte pas le nom, `SCHICHT_HAT_SCHON_ANTRAG`), le collegue nomme porte une carte « TAUSCH-ANFRAGEN AN MICH » et une cloche `tausch_anfrage`, dispo:verwaltung une cloche `antrag_neu`";

/** 24.09.2026 (contre-verification) — UN RECHARGEMENT NE PROUVE PAS LE
 *  SERVEUR TANT QUE LA FILE HORS LIGNE PORTE LA CLE. `sSet` (storage.js),
 *  sur une ecriture tombee pour le reseau, met la valeur en file
 *  (`localStorage["ausstand:schreiben"]`, une entree par cle, cause `netz`)
 *  et REND LA MAIN SANS ERREUR ; au rechargement, `sGet` sert d ABORD cette
 *  entree (`ausstandWert`, « ce qui attend encore de partir est ce que la
 *  personne doit revoir ») avant la valeur du serveur. La carte se relit
 *  donc apres le rechargement meme quand le serveur ne l a jamais recue.
 *  `window.__josanInFlight` retombe a zero des que `window.storage.set` a
 *  echoue : il ne le voit pas.
 *
 *  On relit la file comme `ausstandWert` la lit : une entree retenue
 *  (`HALTEGRUENDE` = sitzung, kollision, verweigert) ou signee d un autre
 *  compte (`window.storage.kontoId()`) n est PAS servie ; toute autre l est.
 *  Des DONNEES de l app, aucun mot traduit. */
const warteschlangeLesen = (page) => page.evaluate(() => {
  let o = null;
  try { o = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}") || {}; } catch (e) { return { lesbar: false, serviert: 0, eintraege: [] }; }
  let konto = null;
  try {
    const f = window.storage && window.storage.kontoId;
    const id = typeof f === "function" ? f.call(window.storage) : null;
    konto = typeof id === "string" && id ? id : null;
  } catch (e) { konto = null; }
  const HALTE = ["sitzung", "kollision", "verweigert"];
  const eintraege = Object.keys(o)
    .filter((k) => k === "state:sonstige_antraege" || k.endsWith(":state:sonstige_antraege"))
    .map((k) => ({ key: k, grund: String((o[k] && o[k].grund) || ""), konto: (o[k] && o[k].konto) || null, ts: (o[k] && o[k].ts) || null }));
  const serviert = eintraege.filter((e) => !HALTE.includes(e.grund) && !(e.konto && konto && e.konto !== konto)).length;
  return { lesbar: true, serviert, eintraege };
});

/** Apres LE rechargement : la carte portant `mark` se relit-elle encore, et
 *  toujours orange ? `weg` dit que le chemin jusqu a la liste n a pas pu
 *  etre refait (la preuve manque : BLOCKED), sans `weg` c est la carte.
 *  `inFile` (24.09) : la carte se relit, mais la file hors ligne sert encore
 *  la cle — elle peut venir de l appareil et non du serveur (BLOCKED). */
async function tauschNachNeuladen(page, o, mark) {
  // La coquille d abord, 60 s : sans elle `maSchale` referait un `goto`,
  // soit un SECOND chargement de la page.
  await bis(page, () => page.evaluate(() => !!document.querySelector("nav.tabbar") || !!document.querySelector(".maapp")), { sekunden: 60 });
  if (!(await maSchale(page, o))) return { ok: false, weg: true, grund: "coquille du Mitarbeiter introuvable apres le rechargement" };
  const grid = await antraegeGrid(page);
  if (!grid.ok) return { ok: false, weg: true, grund: grid.grund };
  const entre = await page.evaluate(() => {
    const b = document.querySelector("button.kf-entry.antr-tausch");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return true;
  });
  if (!entre) return { ok: false, weg: true, grund: "entree « 🔄 Schicht-Tausch » (button.kf-entry.antr-tausch) absente apres le rechargement" };
  const carte = await bis(page, () => kfItemMitMarke(page, mark), { sekunden: ANTWORT_S, pas: 700 });
  if (!carte) return { ok: false, grund: `aucune carte de « MEINE TAUSCHANTRÄGE » ne porte ${mark} ${ANTWORT_S} s apres le rechargement` };
  const chip = statusOrange(carte);
  if (!chip)
    return { ok: false, grund: `apres le rechargement, la carte ${mark} n est plus orange (carte « ${carte.klasse} », pastille « ${carte.statusChip ? carte.statusChip.klasse : "aucune"} ») — ${FARBE_BEDEUTUNG[carte.farbe] || "couleur inconnue"}` };
  // La file doit s etre VIDEE de cette cle : le rejeu de demarrage de l app
  // peut la faire partir juste apres le rechargement, on lui laisse le meme
  // delai qu a une ecriture. Illisible = pas de preuve, jamais un zero.
  const file = await bis(page, async () => {
    const w = await warteschlangeLesen(page);
    return w && w.lesbar && w.serviert === 0 ? w : null;
  }, { sekunden: ANTWORT_S, pas: 1000 }) || (await warteschlangeLesen(page).catch(() => null));
  if (!file || !file.lesbar || file.serviert > 0)
    return { ok: false, inFile: true, warteschlange: file,
      grund: `la carte ${mark} se relit orange apres le rechargement, mais la file hors ligne de l appareil (localStorage « ausstand:schreiben ») ${file && file.lesbar ? `sert encore la cle state:sonstige_antraege ${ANTWORT_S} s plus tard (${JSON.stringify(file.eintraege)})` : "n a pas pu etre relue"} : \`sGet\` sert cette entree avant le serveur (storage.js, \`ausstandWert\`), la carte peut venir de l appareil et non du serveur` };
  return { ok: true, klasse: carte.klasse, status_klasse: chip.klasse, status_wort: chip.texte, warteschlange: file };
}

export const GESTE = {
  // ============================================================
  //  S16 · Anträge › 📝 Sonstiger Antrag
  //
  //  Quand : le huitieme bouton de la grille (S37 du 05.09), celui de « tout
  //  le reste ». Avant : le texte de l Anliegen est Pflicht — sans lui ni le
  //  destinataire, ni le journal, ni la cloche n auraient de contenu.
  //  Etapes : texte libre (+ piece optionnelle) → « Senden » →
  //  submit("sonstige", …) avec grund = le texte tape. Cloche ciblee au seul
  //  dispo:teamleiter.
  //  RELECTURE : la demande reparait dans « Meine Anträge » de cet ecran
  //  meme — `.antr-item` portant MON texte, avec sa pastille `st-chip
  //  eingereicht`. C est la pastille qui dit le statut, jamais un bouton.
  // ============================================================
  "mitarbeiter-sonstige": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const grid = await antraegeGrid(page);
    if (!grid.ok) return { statut: "BLOCKED", lu: null, grund: grid.grund };

    const mark = marke("SONST");
    const ouvert = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="antrag-sonstige"]');
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive:" + (b.getAttribute("title") || "");
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (ouvert !== "ok") return { statut: "BLOCKED", lu: null, grund: `bouton « 📝 Sonstiger Antrag » ([data-testid=antrag-sonstige]) : ${ouvert}` };

    const modal = await bis(page, () => page.evaluate(() => !!document.querySelector('[data-testid="sonstige-text"]')), { sekunden: 12 });
    if (!modal) return { statut: "BLOCKED", lu: null, grund: "le modal ne rend pas son champ [data-testid=sonstige-text] (AntragModal typ=\"sonstige\")" };

    await setzerInstallieren(page);
    await page.evaluate((t) => {
      window.__beSetze(document.querySelector('[data-testid="sonstige-text"]'), t);
    }, `${ANLIEGEN} ${mark}`);
    await warten(300);

    const envoye = await page.evaluate(() => {
      const b = document.querySelector('.modal-bg .modal:not(.frage-box) .m-actions button.btn-prim');
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (envoye !== "ok") return { statut: "BLOCKED", lu: null, grund: `bouton « Senden » du modal : ${envoye}` };

    // L effet, jamais le clic : le modal ne se referme que sur un depot
    // accepte (App.jsx `submit` : setModal(null) apres la porte). S il reste
    // ouvert, son refus est ECRIT au-dessus du bouton (n°124).
    const ferme = await bis(page, () => page.evaluate(() => !document.querySelector('.modal-bg .modal:not(.frage-box)')), { sekunden: 25 });
    if (!ferme) {
      const fehler = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const e = document.querySelector('.modal-bg .modal [role="alert"]');
        return e ? n(e.innerText) : "";
      });
      return { statut: "BLOCKED", lu: { fehler }, grund: fehler ? `le modal refuse le depot : « ${fehler} »` : "le modal ne se referme pas et n ecrit aucun motif" };
    }

    const ligne = await bis(page, () => antrItemMitMarke(page, mark), { sekunden: 25 });
    if (!ligne) return { statut: "FAIL", lu: { mark }, grund: `le modal s est referme mais aucune ligne « .antr-item » de « Meine Anträge » ne porte le texte ${mark}` };
    // 24.09 : « C est la pastille qui dit le statut » — l en-tete le promettait,
    // le juge ne la lisait pas. La CLASSE de la pastille est le statut-machine
    // (`className={"st-chip "+a.status}`, App.jsx MaAntraege) ; un depot du
    // Mitarbeiter nait `status:"eingereicht"` (App.jsx, `submit`). Aucun mot.
    const eingereicht = String(ligne.chipKlasse || "").split(/\s+/).includes("eingereicht");
    if (!eingereicht)
      return { statut: "FAIL", lu: { mark, ...ligne }, grund: `la ligne ${mark} est dans « Meine Anträge » mais sa pastille n est pas « st-chip eingereicht » : classe lue « ${ligne.chipKlasse || "aucune pastille"} » — un depot du Mitarbeiter nait « eingereicht » (App.jsx, \`submit\`)` };
    return { statut: "PASS", lu: { mark, ...ligne } };
  },

  // ============================================================
  //  S17 · Anträge › 🔄 Schicht-Tausch beantragen
  //
  //  Quand : bouton « 🔄 Schicht-Tausch » (« Eigener Bereich ») →
  //  MaSonstigeAntraege ansicht="tausch", un module SEPARE de l AntragModal.
  //  Avant : la Schicht ET le collegue sont Pflicht depuis la decision 37
  //  (les deux premieres <option> sont des INVITES `disabled`), le motif
  //  aussi. Une Schicht qui porte deja un echange en cours est refusee AU
  //  DEPOT, et ce refus reste ecrit sous le bouton.
  //  Etapes : choisir sa Schicht de la semaine, nommer un collegue, taper le
  //  motif, « Antrag senden ».
  //  RELECTURE : la carte nait en `status:"kollege"` — la demande part
  //  D ABORD chez le collegue. 23.09.2026 (tour 3) : on le lit dans la
  //  CLASSE de la carte et de sa pastille (`statusOrange`), jamais dans le
  //  mot, que `tt()` traduit et que la feuille peint en capitales ; et ce
  //  que la classe ne separe pas (kollege / beantragt / rueckfrage), la
  //  PORTE le separe (`NAISSANCE_KOLLEGE`) : le collegue est relu dans le
  //  formulaire avant l envoi, et le magasin ne fait naitre un Tausch
  //  nommant un collegue qu en « kollege ». La fiche d Abbildung du 05.09
  //  decrit encore une branche « — egal — » sans collegue (status
  //  beantragt) : la decision 37 (06.09) l a retiree des deux <select> et de
  //  `antragFehler`, elle n existe plus a l ecran — la recette joue la seule
  //  forme que l app offre, celle AVEC collegue.
  //  REJEU (point 5) : si « MEINE TAUSCHANTRÄGE » porte deja un depot de ce
  //  lot encore ouvert et qui attend le collegue, on le RELIT et on ne
  //  redepose rien. Sinon on vise une Schicht qu aucun de mes depots ouverts
  //  ne tient (la regle du magasin est « une Schicht, un echange en cours »),
  //  et la Schicht visee s ecrit dans le motif, pour que le tour suivant
  //  sache laquelle ce depot tient — la carte ne le montre pas.
  // ============================================================
  "mitarbeiter-tausch": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const grid = await antraegeGrid(page);
    if (!grid.ok) return { statut: "BLOCKED", lu: null, grund: grid.grund };

    const entre = await page.evaluate(() => {
      const b = document.querySelector("button.kf-entry.antr-tausch");
      if (!b) return "bouton_absent";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (entre !== "ok") return { statut: "BLOCKED", lu: null, grund: "entree « 🔄 Schicht-Tausch » (button.kf-entry.antr-tausch) absente de la grille" };

    // CLAUSE 459 — les deux listes du formulaire sont des JosanWahl
    // (MaSonstigeAntraege.jsx l.224 et l.233) : leurs options n existent dans
    // le DOM qu une fois la feuille OUVERTE, et leur valeur n y est pas. Le
    // releve ouvre donc chaque feuille et la referme, et chaque option porte
    // son RANG (`i`) — la seule clef qui vaille des deux cotes. `v` garde son
    // nom pour les appelants, et vaut null sur cette forme : un champ qui ne
    // peut plus dire la valeur le DIT.
    const forme = await bis(page, async () => {
      const da = await page.evaluate((sel) => !!document.querySelector(sel), TAUSCH_FORM);
      if (!da) return null;
      const a = await wahlOptionenLesen(page, { innerhalb: TAUSCH_FORM, index: 0 });
      const b = await wahlOptionenLesen(page, { innerhalb: TAUSCH_FORM, index: 1 });
      if (!a.ok || !b.ok) return null;
      const offen = (r) => r.optionen.map((x, i) => ({ i, v: x.wert, t: x.text, gesperrt: !!x.gesperrt }))
        .filter((x) => !x.gesperrt);
      return { selects: 2, art: a.art, schichten: offen(a), kollegen: offen(b) };
    }, { sekunden: 15 });
    if (!forme) return { statut: "BLOCKED", lu: null, grund: "le formulaire « SCHICHT-TAUSCH BEANTRAGEN » (.antrag-einzeln.tausch .fp-form) ne se rend pas" };
    if (!forme.schichten.length)
      return { statut: "BLOCKED", lu: forme, grund: "aucune Schicht choisissable cette semaine (le <select> « Welche Schicht » n offre que son invite disabled) : l homme n a pas de Schicht qui a lieu dans la semaine de l horloge" };
    if (!forme.kollegen.length)
      return { statut: "BLOCKED", lu: forme, grund: "aucun collegue choisissable (le <select> « Tausch mit » n offre que son invite disabled)" };

    // LE STATUT SE LIT DANS SA CLASSE (23.09.2026, tour 3). L ancien juge
    // cherchait le MOT de la pastille dans `innerText`, que la feuille peint
    // en capitales : il ne le trouvait jamais. Le meme juge sert au depot du
    // jour et a la relecture d un depot d hier : la carte et sa pastille de
    // statut portent « orange » (`statusOrange`). Pour un depot d hier, la
    // naissance en « kollege » tient a la meme porte que pour celui du jour
    // (voir `NAISSANCE_KOLLEGE`) ; la classe dit qu il attend encore.
    const chipKollegeVon = (carte) => statusOrange(carte);
    const wortInfo = (chip) => (chip ? { status_wort: chip.texte, status_wort_bekannt: KOLLEGE_WARTET.includes(chip.texte) } : {});

    // 24.09.2026 — LE COLLEGUE NOMME EST TOUJOURS M02. Le lot prenait
    // `forme.kollegen[0]` : au tour 3 c etait « BE-Probe Verwaltung », une
    // fiche d essai du lot verwaltung-1 SANS COMPTE — personne ne pouvait
    // repondre, et la demande (« BE-TAUSCH-MUEF5PKD ») tient sa case tant que
    // cette fiche vit (le « × » de la fiche la ferait « entfallen » :
    // antraege/repository.js `mitarbeiterEntfernt`, ENTFALLEN_KOLLEGE_WEG).
    // M02 a un joueur (profil Chrome profil-vt2609-m02) : l ancre
    // mitarbeiter-tausch-antwort, rejouee sous lui (UMSPIELER), REPOND et
    // ferme la demande a chaque tour. Le nom est une DONNEE (Stammdaten).
    const kollegeZiel = forme.kollegen.find((k) => k.t === M02_NAME);
    if (!kollegeZiel)
      return { statut: "BLOCKED", lu: { kollegen: forme.kollegen.map((k) => k.t) },
        grund: `le selecteur « Tausch mit » n offre pas « ${M02_NAME} » : le lot ne nomme que lui (un collegue qui a un joueur, pour que mitarbeiter-tausch-antwort, sous M02, ferme la demande) ; rien n a ete envoye` };

    // AVANT DE DEPOSER : mes depots des tours precedents. La section « ≣ »
    // vit dans cette vue et arrive du magasin apres le formulaire ; on
    // l attend, parce que lue vide elle ferait redeposer — le doublon meme
    // que le magasin refuse.
    const liste = await meineDepotsAbwarten(page, "TAUSCH");
    if (liste.blind)
      return {
        statut: "BLOCKED", lu: { liste_s: liste.sekunden, spiegel: liste.spiegel, spiegelNachher: liste.spiegelNachher },
        grund: `le miroir de l appareil (localStorage « spiegel:state:sonstige_antraege ») porte encore un depot « BE-TAUSCH-… » de cet homme, et « MEINE TAUSCHANTRÄGE » (section « ≣ ») ne s est pas rendue en ${liste.sekunden} s : deposer maintenant serait ecrire a l aveugle — le doublon que le point 5 interdit. Rien n a ete envoye`,
      };
    const karten = liste.karten;
    const vorher = vorherigeDepots(karten, "TAUSCH");
    // 24.09 : seul un depot dont le motif NOMME M02 (forme « … mit <M02> [<case>] »)
    // se relit comme le fait de la fiche ; un depot d avant cette forme ne dit
    // pas a qui il s adresse (MUEF5PKD visait une fiche sans joueur). Il reste
    // compte dans `belegt` (sa case est tenue), jamais relu comme un PASS.
    const wieder = vorher.find((k) => chipKollegeVon(k) && String(k.grund || k.texte || "").includes(`mit ${M02_NAME}`));
    if (wieder) {
      // Le fait que la fiche veut prouver est deja a l ecran, sur MA demande
      // d un tour precedent, encore ouverte. « orange » = kollege, beantragt
      // (le collegue a dit oui) OU rueckfrage : la classe ne dit PAS qu elle
      // est encore chez le collegue, seulement qu elle attend quelqu un. On
      // la relit ; on ne fabrique pas un second echange sur la meme case.
      // 24.09 : les AUTRES depots ouverts du lot sont nommes — deux cartes
      // BE-TAUSCH ouvertes sont le doublon que ce point 5 devait empecher.
      return {
        statut: "PASS",
        lu: {
          mark: wieder.mark, ausTourVorher: true, abgegebenAm: wieder.abgegebenAm,
          schicht: schichtImMotiv(wieder) || `${forme.schichten[0].t} (forme d hier : la Schicht n est pas ecrite sur la carte, et la recette visait alors la premiere de la liste)`,
          kollege: null, statusChip: chipKollegeVon(wieder), ...wortInfo(wieder.statusChip),
          klasse: wieder.klasse, texte: wieder.texte, chips: wieder.chips,
          liste_s: liste.sekunden,
          weitereOffeneDepots: vorher.filter((k) => k !== wieder).map(karteNennen),
          rueckstand: RUECKSTAND_TAUSCH,
          hinweis: `relecture d un depot du tour precedent (${wieder.abgegebenAm || "date illisible dans la marque"}) ; rien n a ete redepose. Carte et pastille « orange » : la demande attend encore quelqu un (kollege, beantragt ou rueckfrage — la classe ne les separe pas) ; nee avec un collegue nomme, seule forme que la porte accepte depuis la decision 37 (\`antragFehler\`), donc nee « kollege » — preuve lue dans le CODE, pas a l ecran`,
        },
      };
    }

    // LA SCHICHT QU ON VISE. Regle du magasin : une case du plan (semaine,
    // bloc, jour) ne porte qu UN echange en cours. Celles que MES depots
    // ouverts tiennent se lisent dans leur motif (crochets) ; un depot
    // d avant cette forme visait la premiere de la liste, seul choix que la
    // recette faisait alors. On prend la premiere Schicht libre de ce point
    // de vue — c est l autre branche du rejeu : une Schicht qu on sait libre.
    const belegt = new Set(vorher.map((k) => schichtImMotiv(k) || forme.schichten[0].t));
    const ziel = forme.schichten.find((s) => !belegt.has(s.t));
    if (!ziel)
      return {
        statut: "BLOCKED", lu: { vorher: vorher.map(karteNennen), schichten: forme.schichten.map((s) => s.t) },
        grund: `les ${forme.schichten.length} Schicht(en) choisissable(s) sont toutes tenues par un depot de ce lot encore ouvert, et aucun n est plus « orange » (carte et pastille de statut) : ${vorher.map(karteNennen).join(" · ")} — ces demandes sont deja chez la Disposition ou decidees (« gruen » / « blau »), et redeposer sur la meme case serait refuse par le magasin`,
      };

    const mark = marke("TAUSCH");
    await setzerInstallieren(page);
    // CLAUSE 459 — les deux choix passent par leur RANG, lu dans le releve
    // juste au-dessus ; la note reste un champ, et son setter ne change pas.
    const wSchicht = await waehlen(page, null, { innerhalb: TAUSCH_FORM, index: 0 }, ziel.i, { marke: "tausch_schicht" });
    const wKollege = wSchicht.ok
      ? await waehlen(page, null, { innerhalb: TAUSCH_FORM, index: 1 }, kollegeZiel.i, { marke: "tausch_kollege" })
      : { ok: false, grund: "la Schicht n a pas ete posee" };
    // La Schicht visee ferme le motif, entre crochets : la carte ne montre
    // pas `schichtRef`, et le tour suivant doit savoir quelle case ce depot
    // tient (schichtImMotiv).
    const rempli = !wSchicht.ok ? `liste « Welche Schicht » : ${wSchicht.grund}`
      : !wKollege.ok ? `liste « Tausch mit » : ${wKollege.grund}`
        : await page.evaluate((args) => {
          const s = document.querySelector(args.form);
          if (!s) return "formulaire_absent";
          const ta = s.querySelector("textarea.inp.ta");
          if (!ta) return "champs_absents";
          window.__beSetze(ta, args.text);
          return "ok";
        }, { form: TAUSCH_FORM, text: `Tausch-Wunsch ${mark} mit ${M02_NAME} [${ziel.t}]` });
    if (rempli !== "ok") return { statut: "BLOCKED", lu: { forme, wSchicht, wKollege }, grund: `formulaire du Tausch : ${rempli}` };
    await warten(400);

    // LE COLLEGUE NOMME, RELU DANS LE FORMULAIRE AVANT L ENVOI : la moitie
    // du fait que la fiche decrit (« si un collegue est nomme »). Le <select>
    // « Tausch mit » est CONTROLE par React : une valeur que l etat n a pas
    // prise retombe sur l invite vide au rendu suivant. Sa valeur et le nom
    // de l option choisie sont des DONNEES (un id, un nom), jamais traduites.
    // CLAUSE 459 — la valeur n est plus lisible sur cette forme : c est le NOM
    // affiche qui fait foi, et c est une DONNEE (un nom d homme), jamais un
    // mot traduit. Le fait reste le meme : le collegue nomme a tenu.
    const kollegeImFormular = await lireWahl(page, { innerhalb: TAUSCH_FORM, index: 1 });
    const steht = kollegeImFormular.ok ? String(kollegeImFormular.text || "") : "";
    const gutGesetzt = kollegeImFormular.ok
      && (kollegeImFormular.art === "nativ"
        ? kollegeImFormular.wert === kollegeZiel.v
        : steht.replace(/\s+/g, " ").trim() === String(kollegeZiel.t || "").replace(/\s+/g, " ").trim());
    if (!gutGesetzt) {
      return { statut: "BLOCKED", lu: { forme, kollegeImFormular },
        grund: `le collegue choisi (« ${kollegeZiel.t} ») n a pas tenu dans la liste « Tausch mit » : relu « ${steht} »${kollegeImFormular.ok ? "" : ` (${kollegeImFormular.grund})`}. Rien n a ete envoye` };
    }

    const envoye = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="antrag-senden"]');
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (envoye === "bouton_desactive") {
      const r = await absageLesen(page);
      return { statut: "BLOCKED", lu: r, grund: `« Antrag senden » reste ferme : ${r.formfehler || "aucun motif ecrit a cote du bouton"}` };
    }
    if (envoye !== "ok") return { statut: "BLOCKED", lu: null, grund: `« Antrag senden » ([data-testid=antrag-senden]) : ${envoye}` };

    // Deux issues possibles, et une seule des deux est un PASS : la carte
    // dans « MEINE TAUSCHANTRÄGE », ou le refus du magasin qui RESTE ecrit
    // (`[data-testid=antrag-absage]`, il survit au toast). Par element,
    // jusqu a 240 s : `antragStellen` ecrit, puis trace, puis sonne deux fois.
    const t0 = Date.now();
    const issue = await bis(page, async () => {
      const carte = await kfItemMitMarke(page, mark);
      if (carte) return { carte };
      const r = await absageLesen(page);
      return r.absage ? { absage: r.absage } : null;
    }, { sekunden: ANTWORT_S, pas: 700 });
    const antwortS = Math.round((Date.now() - t0) / 1000);

    if (!issue) return { statut: "FAIL", lu: { mark, schicht: ziel.t, kollege: kollegeImFormular.name }, grund: `ni carte dans « MEINE TAUSCHANTRÄGE » ni refus ecrit ${ANTWORT_S} s apres « Antrag senden » (marqueur ${mark})` };
    if (issue.absage) {
      // Le magasin refuse : POUR QUI ? On relit mes cartes, que le magasin
      // vient de re-rendre. Un depot de ce lot vu seulement maintenant (la
      // liste est arrivee apres ma premiere lecture) et qui tient bien la
      // case visee se relit et passe, comme plus haut. Une demande ouverte
      // SANS la marque est un objet du monde : on la nomme et on s arrete.
      // Sinon le refus vient d une demande que cet ecran ne montre pas —
      // celle d un AUTRE homme sur la meme case : la cle du magasin est
      // semaine|bloc|jour, sans le nom (repository.js l.151-154).
      // 24.09 : la liste s ATTEND ici aussi (elle rend la main des qu elle
      // porte une carte) — lue une seule fois, pas encore rendue, elle
      // imputait a « un autre homme » un refus cause par NOTRE depot d hier.
      const jetzt = await meineAntragKartenAbwarten(page, ANTWORT_S);
      const spaet = vorherigeDepots(jetzt, "TAUSCH")
        .find((k) => chipKollegeVon(k) && (schichtImMotiv(k) || forme.schichten[0].t) === ziel.t);
      if (spaet)
        return {
          statut: "PASS",
          lu: {
            mark: spaet.mark, ausTourVorher: true, abgegebenAm: spaet.abgegebenAm, schicht: ziel.t, kollege: null,
            statusChip: chipKollegeVon(spaet), klasse: spaet.klasse, texte: spaet.texte, chips: spaet.chips,
            absage: issue.absage,
            hinweis: `relecture d un depot du tour precedent, vu seulement apres le refus du magasin (« ${issue.absage} ») ; le nouveau depot ${mark} n a pas ete ecrit`,
          },
        };
      const fremd = fremdeOffene(jetzt, "TAUSCH");
      if (fremd.length)
        return {
          statut: "BLOCKED", lu: { absage: issue.absage, schicht: ziel.t, fremde: fremd.map(karteNennen) },
          grund: `le magasin refuse le depot et le DIT : « ${issue.absage} » ; la case est tenue par une demande qui n est PAS de ce lot — ${fremd.map(karteNennen).join(" · ")} — un objet du monde (campagne VT2609) auquel on ne touche pas (ordre du 13.09)`,
        };
      return {
        statut: "BLOCKED", lu: { absage: issue.absage, schicht: ziel.t, meine: jetzt.map(karteNennen) },
        grund: `le magasin refuse le depot et le DIT : « ${issue.absage} » (regle : une Schicht ne porte qu UN echange en cours, antraege/repository.js, \`throw new Error(SCHICHT_HAT_SCHON_ANTRAG)\`) ; aucune de MES demandes ouvertes ne tient cette case, le refus vient d une demande d un autre homme sur la meme case (semaine|bloc|jour), invisible depuis cet ecran`,
      };
    }

    // LE VERDICT, PAR CLASSE. La carte NEUVE (sa marque est celle de CE
    // depot) et sa pastille de statut portent « orange » ; avec le collegue
    // relu plus haut, la porte ne laisse qu une naissance : « kollege ».
    const carte = issue.carte;
    const lu = { mark, schicht: ziel.t, kollege: kollegeImFormular.name, kollegeId: kollegeImFormular.wert,
      antwort_s: antwortS, ...carte, ...wortInfo(carte.statusChip), beweis: NAISSANCE_KOLLEGE };
    if (!chipKollegeVon(carte)) {
      return { statut: "FAIL", lu,
        grund: `la carte ${mark} existe mais n attend pas la Zusage du collegue : carte « ${carte.klasse} », pastille de statut « ${carte.statusChip ? carte.statusChip.klasse : "aucune"} » — ${FARBE_BEDEUTUNG[carte.farbe] || "couleur inconnue"}. Un Tausch qui NOMME un collegue nait « kollege », orange (antraege/logic.js, \`statusInfo\`, \`case "kollege"\`), et part D ABORD chez lui (antraege/repository.js, \`async antragStellen\`)` };
    }

    // UN SEUL RECHARGEMENT, file videe d abord : la carte doit se relire
    // apres lui, toujours orange — sinon React l affichait sans que le
    // serveur l ait gardee. On ne recharge jamais par-dessus une ecriture.
    lu.schreibungen = await schreibungenAbwarten(page, ANTWORT_S);
    if (!lu.schreibungen.ok) {
      return { statut: "BLOCKED", lu,
        grund: `la carte ${mark} se relit orange a l ecran, mais la page a encore ${lu.schreibungen.inFlight} ecriture(s) en vol apres ${ANTWORT_S} s (\`window.__josanInFlight\`) : la preuve apres rechargement couperait l ecriture. Rien n a ete recharge ; le tour suivant RELIRA ce depot (rejeu, point 5) au lieu d en poser un second` };
    }
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture suivante tranche */ }
    lu.nach_neuladen = await tauschNachNeuladen(page, o, mark);
    if (!lu.nach_neuladen.ok) {
      return { statut: (lu.nach_neuladen.weg || lu.nach_neuladen.inFile) ? "BLOCKED" : "FAIL", lu,
        grund: lu.nach_neuladen.inFile
          ? lu.nach_neuladen.grund
          : lu.nach_neuladen.weg
          ? `la carte ${mark} se relisait orange avant le rechargement, mais le chemin jusqu a « MEINE TAUSCHANTRÄGE » n a pas pu etre refait apres lui : ${lu.nach_neuladen.grund}`
          : `la carte ${mark} se relisait orange AVANT le rechargement, plus APRES : ${lu.nach_neuladen.grund}` };
    }
    lu.rueckstand = RUECKSTAND_TAUSCH;
    return { statut: "PASS", lu, grund: "" };
  },

  // ============================================================
  //  S17 · Anträge › Repondre a une demande de Tausch d un collegue
  //
  //  Quand : section « 🙋 TAUSCH-ANFRAGEN AN MICH » — un collegue a NOMME cet
  //  homme pour echanger SA Schicht a lui. Avant : « c est TA Schicht qui
  //  changerait, sans ta Zusage rien ne se passe » ; un refus exige son
  //  motif (boite `frage`, `pflicht: true`).
  //  Etapes : « ✓ Ich tausche mit dir » (`.bst-ok`) ou « ✕ Geht bei mir
  //  nicht » (`.bst-nein`).
  //
  //  24.09.2026 — CE GESTE SE JOUE SOUS LE COMPTE M02 (UMSPIELER de
  //  be-treiben : `be-lauf --profil mitarbeiter --spieler m02 --anker
  //  mitarbeiter-tausch-antwort`). La demande qu il consomme est CELLE DU LOT :
  //  « mitarbeiter-tausch », joue sous M01, depose un Tausch marque
  //  « BE-TAUSCH-<base36> » qui nomme TOUJOURS M02 (jamais une fiche sans
  //  joueur). Sur l ecran du Disponent, un Tausch « kollege » n offre AUCUN
  //  bouton (SonstigeAntraegeBereich.jsx) et le demandeur ne peut pas le
  //  retirer : la seule porte qui le ferme est la reponse du collegue nomme,
  //  ICI. Sous M01 (le lauf principal du profil), ce geste ne trouve donc rien
  //  a repondre et le dit, sans rien toucher.
  //
  //  CE QU IL TOUCHE : les SEULES cartes de « 🙋 » dont le motif porte la
  //  marque du lot ET dont le demandeur (`.kf-item-t`) est M01 — TOUTES, une a
  //  une (« BE-TAUSCH-MU55FOK3 » du 17.09 tient sa case depuis ; un depot plus
  //  recent la rejoint). Une demande du monde adressee a M02 se nomme dans
  //  `lu`, jamais on n y repond.
  //
  //  POURQUOI « ✕ » ET PAS « ✓ ». La fiche offre les deux. « ✓ » remet la
  //  demande a l Einsatzleitung (`status: "beantragt"`), qui l accorderait un
  //  jour par `tauschUmsetzen` — une ecriture du PLAN — et elle continuerait de
  //  tenir sa case. « ✕ » la ferme (`abgelehnt`) avec son motif Pflicht : c est
  //  le RETRAIT de la semence de mitarbeiter-tausch, et la case se libere.
  //  (Le retour de CE geste, s il le fallait, est la porte de la Disposition
  //  « Antwort zurücknehmen », tauschKollegeAntwortZuruecknehmen : hors de
  //  cette session, elle se nomme et ne se mesure pas.)
  //
  //  RELECTURE, PAR CLASSE ET PAR MARQUE : chaque carte marquee SORT de la
  //  section (le filtre `anMich` exige `status === "kollege"`), un toast `err`
  //  contredit ; puis UN rechargement (file videe d abord, 240 s) : aucune ne
  //  revient, et la file hors ligne ne sert pas la cle des Anträge (sans quoi
  //  l absence pourrait venir de l appareil).
  // ============================================================
  "mitarbeiter-tausch-antwort": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const auf = await tauschAnsichtOeffnen(page);
    if (!auf.ok) return { statut: "BLOCKED", lu: null, grund: auf.grund };

    const unsere = (s) => ((s && s.items) || []).filter((x) => LOT_TAUSCH_MUSTER.test(x.texte) && x.titre.includes(M01_NAME));
    const sec = await bis(page, async () => { const s = await anMichLesen(page); return s && unsere(s).length ? s : null; }, { sekunden: 20 }) || await anMichLesen(page);
    const eigene = unsere(sec);
    const fremde = ((sec && sec.items) || []).filter((x) => !eigene.includes(x)).map((x) => x.texte.slice(0, 100));
    if (!eigene.length) {
      return {
        statut: "BLOCKED", lu: { section: sec ? sec.kopf : null, fremde },
        grund: `aucune demande de Tausch du lot (motif « BE-TAUSCH-… », demandeur « ${M01_NAME} ») adressee a l homme qui joue${sec ? ` (la section « 🙋 » porte ${sec.items.length} demande(s) d autres, auxquelles on ne repond pas)` : " (section « 🙋 TAUSCH-ANFRAGEN AN MICH » non rendue : `anMich` vide)"}. Ce geste se joue sous M02 (UMSPIELER de be-treiben) ; son semoir est l ancre mitarbeiter-tausch sous M01, qui nomme M02`,
      };
    }

    const beantwortet = [];
    for (let n = 0; n < eigene.length; n++) {
      const jetzt = unsere(await anMichLesen(page));
      const cible = jetzt[0];
      if (!cible) break;
      const mark = (cible.texte.match(LOT_TAUSCH_MUSTER) || [""])[0];
      // LA PORTE, MESUREE AVANT LE CLIC : les deux reponses sont libres.
      if (!cible.nein || !cible.ja) {
        return { statut: "BLOCKED", lu: { cible, beantwortet }, grund: `la demande ${mark} est la, mais ses deux reponses ne sont pas libres (✓ ${cible.ja ? "libre" : "fermee"}, ✕ ${cible.nein ? "libre" : "fermee"}) : vue empruntee (nurLesen) ?` };
      }
      await toastGuetteur(page);
      const clique = await page.evaluate((m) => {
        const q = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sc = [...document.querySelectorAll("section.sec")].find((s) => {
          const ic = s.querySelector(".sec-n");
          return ic && q(ic.innerText) === "🙋" && s.querySelector("button.bst-ok");
        });
        if (!sc) return "section_absente";
        const k = [...sc.querySelectorAll(".kf-item")].find((x) => q(x.textContent).includes(m));
        if (!k) return "carte_absente";
        const b = k.querySelector("button.bst-nein.solid");
        if (!b || b.disabled) return "bouton_ferme";
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return "ok";
      }, mark);
      if (clique !== "ok") return { statut: "BLOCKED", lu: { cible, beantwortet }, grund: `« ✕ Geht bei mir nicht » sur ${mark} : ${clique}` };
      const boite = await frageBestaetigen(page, { text: `${spur(g, "TAUSCHNEIN")} · Absage auf die Probe-Anfrage ${mark} (Rücknahme der Semence)`, sekunden: 15 });
      if (!boite.ok) return { statut: "BLOCKED", lu: { cible, beantwortet, boite }, grund: `boite du refus de ${mark} : ${boite.grund}` };
      const t0 = Date.now();
      const issue = await bis(page, async () => {
        const t = await toastsGesehen(page);
        const err = t.find((x) => x.typ === "err");
        if (err) return { err, toasts: t };
        const s = await anMichLesen(page);
        return s && s.items.some((x) => x.texte.includes(mark)) ? null : { toasts: t };
      }, { sekunden: ANTWORT_S, pas: 700 });
      if (!issue) return { statut: "FAIL", lu: { cible, beantwortet, boite: boite.boite }, grund: `apres « ✕ Geht bei mir nicht » et son motif, la demande ${mark} est toujours dans « TAUSCH-ANFRAGEN AN MICH » ${ANTWORT_S} s plus tard : l Antrag n a pas quitte l etat « kollege »` };
      if (issue.err) return { statut: "FAIL", lu: { cible, beantwortet, toasts: issue.toasts }, grund: `l ecran refuse le refus de ${mark} : « ${issue.err.text} » (toast err)` };
      beantwortet.push({ mark, demandeur: cible.titre, schicht: cible.chip, antwort: "nein", motif: boite.gegeben, antwort_s: Math.round((Date.now() - t0) / 1000), toasts: issue.toasts });
    }

    // UN SEUL RECHARGEMENT, file videe d abord : aucune ne doit revenir.
    const w = await schreibungenAbwarten(page, ANTWORT_S);
    if (!w.ok) return { statut: "BLOCKED", lu: { beantwortet, schreibungen: w }, grund: `les demandes ont quitte la section, mais ${w.inFlight} ecriture(s) sont encore en vol apres ${ANTWORT_S} s : on ne recharge pas par-dessus, le tour suivant relira` };
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: { beantwortet }, grund: "apres le rechargement, la coquille du Mitarbeiter ne revient pas" };
    const auf2 = await tauschAnsichtOeffnen(page);
    if (!auf2.ok) return { statut: "BLOCKED", lu: { beantwortet }, grund: `apres le rechargement : ${auf2.grund}` };
    // La liste des Anträge se rend apres le formulaire : on lui laisse le
    // temps de revenir (miroir de l appareil pour la duree, jamais pour le
    // verdict), puis on relit deux fois, a dix secondes d ecart.
    await meineDepotsAbwarten(page, "TAUSCH");
    const marken = beantwortet.map((b) => b.mark);
    const zurueck = [];
    for (const pause of [0, 10000]) {
      if (pause) await warten(pause);
      const s = await anMichLesen(page);
      for (const x of ((s && s.items) || [])) for (const m of marken) if (x.texte.includes(m) && !zurueck.includes(m)) zurueck.push(m);
    }
    if (zurueck.length) return { statut: "FAIL", lu: { beantwortet, zurueck }, grund: `apres le rechargement, ${zurueck.join(", ")} REVIENT dans « TAUSCH-ANFRAGEN AN MICH » : le refus n a pas tenu au magasin` };
    const file = await warteschlangeLesen(page).catch(() => ({ lesbar: false, serviert: 0, eintraege: [] }));
    if (file.serviert > 0) {
      return { statut: "BLOCKED", lu: { beantwortet, file }, grund: "les demandes ne reviennent pas apres le rechargement, mais la file hors ligne (« ausstand:schreiben ») sert encore la cle des Anträge : l absence peut venir de l appareil et non du serveur ; le tour suivant relira" };
    }
    return { statut: "PASS", lu: { beantwortet, schreibungen: w, file, fremde_nicht_beruehrt: fremde,
      rueckstand: "chaque demande du lot est « abgelehnt » avec le motif de M02 (elle reste lisible chez M01, fermee) ; M01 a recu la cloche « Dein Kollege sagt ab » ; la case du plan est liberee" } };
  },

  // ============================================================
  //  S17 · Anträge › 💶 Vorschuss beantragen
  //
  //  Quand : bouton « 💶 Vorschuss » (« Eigener Bereich ») →
  //  MaSonstigeAntraege ansicht="vorschuss". Avant : le montant est Pflicht ;
  //  un double envoi rapide du meme montant est reconnu, et surtout la
  //  decision 9 de le propriétaire tient la porte — UN Vorschuss ouvert par homme et
  //  PAR JOUR (repository.js l.309-310). Ce refus-la nomme le Vorschuss du
  //  jour, son montant et son heure de Berlin, et il RESTE ecrit.
  //  Etapes : montant € + motif → « Antrag senden ». Cloches a
  //  dispo:verwaltung ET dispo:lohn.
  //  RELECTURE : la carte dans « MEINE VORSCHÜSSE » porte le montant FORMATE
  //  (« 137,00 € », euro() — l espace avant l euro est INSECABLE, d ou
  //  `hatBetrag`) et la pastille de statut.
  //  REJEU (point 5) : si « MEINE VORSCHÜSSE » porte deja un depot de ce lot
  //  encore ouvert, on le RELIT (montant, pastille, date decodee de la
  //  marque) et on ne redepose rien — le magasin refuserait de toute facon
  //  un second Vorschuss du meme jour, et c est le notre qui court.
  // ============================================================
  "mitarbeiter-vorschuss": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const grid = await antraegeGrid(page);
    if (!grid.ok) return { statut: "BLOCKED", lu: null, grund: grid.grund };

    const entre = await page.evaluate(() => {
      const b = document.querySelector("button.kf-entry.antr-vorschuss");
      if (!b) return "bouton_absent";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (entre !== "ok") return { statut: "BLOCKED", lu: null, grund: "entree « 💶 Vorschuss » (button.kf-entry.antr-vorschuss) absente de la grille" };

    const forme = await bis(page, () => page.evaluate(() => !!document.querySelector("section.sec.antrag-einzeln.vorschuss .fp-form")), { sekunden: 15 });
    if (!forme) return { statut: "BLOCKED", lu: null, grund: "le formulaire « VORSCHUSS BEANTRAGEN » (.antrag-einzeln.vorschuss .fp-form) ne se rend pas" };

    // 137 € : un montant qu aucune ligne du monde VT2609 ne porte, pour que
    // la relecture ne puisse pas confondre ma carte avec une autre.
    const BETRAG = 137;

    // La relecture d une carte de ce lot : le meme juge pour le depot du
    // jour et pour un depot d hier — le montant formate, rien de moins.
    // 24.09.2026 (contre-verification) — CE QUE LA PORTE DU JOUR COMPTE.
    // `offenerVorschussAmTag` (timeline.js) ne refuse un second depot que
    // devant un Vorschuss VORSCHUSS_UNENTSCHIEDEN (beantragt · pruefung ·
    // rueckfrage) du MEME jour de Berlin. « gruen » (genehmigt) est ouvert
    // pour `antragOffen`, mais NE TIENT PAS cette porte : relire un tel depot
    // n est pas « eviter un refus », c est ne pas rejouer le geste. Mesure au
    // registre : PASS du 23.09 18:14Z sur BE-VORSCH-MU55GHEV, pastille
    // « kf-chip gruen ». Le verdict ne change pas ici (choix de conception,
    // a le propriétaire) ; le rapport cesse de le taire.
    const tagestuer = (k) => (k.farbe === "gruen"
      ? "NON : « gruen » = genehmigt — la porte du jour (`offenerVorschussAmTag`, VORSCHUSS_UNENTSCHIEDEN = beantragt · pruefung · rueckfrage) ne le compte pas, un nouveau depot serait accepte ; ce PASS relit un depot DECIDE, il ne rejoue pas le geste"
      : `seulement s il a ete depose le meme jour de Berlin que l horloge de la page (« ${k.farbe} » = ${k.farbe === "blau" ? "pruefung" : "beantragt ou rueckfrage"}) — la carte ne montre pas sa date de depot, et la marque porte l heure de la MACHINE (${k.abgegebenAm || "illisible"}), pas celle de la page`);
    const relesen = (k, extra) => {
      const montantLu = hatBetrag(k.texte, BETRAG);
      return {
        statut: montantLu ? "PASS" : "FAIL",
        lu: { mark: k.mark, ausTourVorher: true, abgegebenAm: k.abgegebenAm, betrag: BETRAG,
          statusChip: k.statusChip, klasse: k.klasse, texte: k.texte, chips: k.chips,
          tagestuer: tagestuer(k), ...(extra || {}) },
        grund: montantLu ? "" : `la carte d un tour precedent (${k.mark}) existe mais ne relit pas « ${BETRAG.toFixed(2).replace(".", ",")} € » : lu « ${k.texte} »`,
      };
    };

    // AVANT DE DEPOSER : mes depots des tours precedents. La section « ≣ »
    // vit dans cette vue et arrive du magasin apres le formulaire ; on
    // l attend, parce que lue vide elle ferait redeposer — et le magasin
    // refuserait a raison (« un par jour », decision 9). Le plus recent est
    // en tete (antraegeVon) ; on prefere celui qui relit le montant du lot.
    const liste = await meineDepotsAbwarten(page, "VORSCH");
    if (liste.blind)
      return {
        statut: "BLOCKED", lu: { betrag: BETRAG, liste_s: liste.sekunden, spiegel: liste.spiegel, spiegelNachher: liste.spiegelNachher },
        grund: `le miroir de l appareil (localStorage « spiegel:state:sonstige_antraege ») porte encore un depot « BE-VORSCH-… » de cet homme, et « MEINE VORSCHÜSSE » (section « ≣ ») ne s est pas rendue en ${liste.sekunden} s : deposer maintenant serait ecrire a l aveugle un second Vorschuss. Rien n a ete envoye`,
      };
    const karten = liste.karten;
    const vorher = vorherigeDepots(karten, "VORSCH");
    // 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : UN
    // VORSCHUSS NEUF. Hors fenetre, un depot du lot deja la se RELIT (point 5) :
    // au tour 5 c etait BE-VORSCH-MU55GHEV, deja « genehmigt », et
    // chefin-vorschuss n avait donc jamais de carte decidable. La porte du jour
    // (`offenerVorschussAmTag`, timeline.js) ne compte pas un Vorschuss decide :
    // un nouveau depot est accepte. Dans la fenetre photo A → restauration de A,
    // `state:sonstige_antraege` (STATE_KEYS) est rendu par la restauration : on
    // depose donc un Vorschuss NEUF, sous une marque neuve, des qu AUCUN depot du
    // lot n attend encore une decision (« orange » = beantragt ; « blau » =
    // pruefung ou abgezogen, que la classe ne separe pas : on s abstient). Il
    // ouvre la chaine d argent de la fenetre : chefin-vorschuss l accorde,
    // lohn-abzuege-vorschuss le coupe au 15, lohn-abzuege-vorschuss-storno rend
    // la coupe. Hors du staging : BLOCKED, rien n est depose.
    const fensterNeu = SCHLUSS_PHASE === "spielen" && vorher.length > 0
      && !vorher.some((x) => x.farbe === "orange" || x.farbe === "blau");
    if (fensterNeu) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache }, vorher: vorher.map((x) => x.mark) },
        grund: `mitarbeiter-vorschuss · SEQUENCE FINALE REFUSEE, RIEN N A ETE DEPOSE : ${wache.grund}` };
    }
    if (vorher.length && !fensterNeu) {
      const k = vorher.find((x) => hatBetrag(x.texte, BETRAG)) || vorher[0];
      return relesen(k, { hinweis: `relecture d un depot du tour precedent (${k.abgegebenAm || "date illisible dans la marque"}) ; rien n a ete redepose` });
    }

    const mark = marke("VORSCH");
    await setzerInstallieren(page);
    const rempli = await page.evaluate((args) => {
      const s = document.querySelector("section.sec.antrag-einzeln.vorschuss .fp-form");
      if (!s) return "formulaire_absent";
      const betrag = [...s.querySelectorAll("input.inp")].find((x) => x.type !== "file");
      const ta = s.querySelector("textarea.inp.ta");
      if (!betrag || !ta) return "champs_absents";
      window.__beSetze(betrag, args.betrag);
      window.__beSetze(ta, args.text);
      return "ok";
    }, { betrag: String(BETRAG), text: `Vorschuss-Grund ${mark}` });
    if (rempli !== "ok") return { statut: "BLOCKED", lu: null, grund: `formulaire du Vorschuss : ${rempli}` };
    await warten(400);

    const envoye = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="antrag-senden"]');
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (envoye === "bouton_desactive") {
      const r = await absageLesen(page);
      return { statut: "BLOCKED", lu: r, grund: `« Antrag senden » reste ferme : ${r.formfehler || "aucun motif ecrit a cote du bouton"}` };
    }
    if (envoye !== "ok") return { statut: "BLOCKED", lu: null, grund: `« Antrag senden » ([data-testid=antrag-senden]) : ${envoye}` };

    const issue = await bis(page, async () => {
      const carte = await kfItemMitMarke(page, mark);
      if (carte) return { carte };
      const r = await absageLesen(page);
      return r.absage ? { absage: r.absage } : null;
    // 24.09 : la MEME porte que le Tausch (`antragStellen` ecrit, trace, puis
    // sonne DEUX fois pour un Vorschuss : verwaltung ET lohn) — la lecon du
    // tour 3 (240 s par element) vaut ici ; 30 s rendaient un FAIL pour une
    // ecriture encore en route, relue ensuite comme « depot d hier ».
    }, { sekunden: ANTWORT_S, pas: 700 });

    if (!issue) return { statut: "FAIL", lu: { mark, betrag: BETRAG }, grund: `ni carte dans « MEINE VORSCHÜSSE » ni refus ecrit ${ANTWORT_S} s apres « Antrag senden » (marqueur ${mark})` };
    if (issue.absage) {
      // Le magasin refuse : POUR QUI ? La regle du jour ne compte que les
      // Vorschüsse de CET homme (offenerVorschussAmTag, timeline.js l.366),
      // donc le Vorschuss qui court est forcement dans MA liste, que le
      // magasin vient de re-rendre. Un depot de ce lot vu seulement
      // maintenant (la liste est arrivee apres ma premiere lecture) se relit
      // et passe, comme plus haut. Une demande ouverte SANS la marque est un
      // objet du monde : on la nomme et on s arrete. Ni l un ni l autre :
      // le refus reste ecrit, et on le cite tel quel.
      // 24.09 : la liste s ATTEND (elle rend la main des qu elle porte une
      // carte) — lue une seule fois avant son rendu, elle faisait dire « le
      // refus et l ecran ne disent pas la meme chose » a tort.
      const jetzt = await meineAntragKartenAbwarten(page, ANTWORT_S);
      const spaet = vorherigeDepots(jetzt, "VORSCH");
      if (spaet.length) {
        const k = spaet.find((x) => hatBetrag(x.texte, BETRAG)) || spaet[0];
        return relesen(k, { absage: issue.absage, hinweis: `relecture d un depot du tour precedent, vu seulement apres le refus du magasin (« ${issue.absage} ») ; le nouveau depot ${mark} n a pas ete ecrit` });
      }
      const fremd = fremdeOffene(jetzt, "VORSCH");
      if (fremd.length)
        return {
          statut: "BLOCKED", lu: { absage: issue.absage, betrag: BETRAG, fremde: fremd.map(karteNennen) },
          grund: `le magasin refuse le depot et le DIT : « ${issue.absage} » ; le Vorschuss du jour n est PAS de ce lot — ${fremd.map(karteNennen).join(" · ")} — un objet du monde (campagne VT2609) auquel on ne touche pas (ordre du 13.09)`,
        };
      return {
        statut: "BLOCKED", lu: { absage: issue.absage, betrag: BETRAG, meine: jetzt.map(karteNennen) },
        grund: `le magasin refuse le depot et le DIT : « ${issue.absage} » (decision 9 de le propriétaire : un Vorschuss ouvert par homme et par jour, repository.js l.309), mais « MEINE VORSCHÜSSE » ne montre aucun Vorschuss ouvert de cet homme : le refus et l ecran ne disent pas la meme chose. Rejouer l ancre a un autre jour (--uhr 2026-10-08T10:00:00+02:00) ou sous un homme sans Vorschuss ouvert`,
      };
    }

    // 24.09 : LE MONTANT ET LA NAISSANCE. `antragStellen` fait naitre un
    // Vorschuss « beantragt » (seul un Tausch nommant un collegue nait
    // autrement) et `statusInfo` le peint « orange » — carte ET pastille de
    // statut, par leur CLASSE, jamais par le mot. Une carte NEUVE d une autre
    // couleur contredit la porte : FAIL. (L en-tete promettait deja « et la
    // pastille de statut » ; le juge ne la regardait pas.)
    const montantLu = hatBetrag(issue.carte.texte, BETRAG);
    const neuOrange = statusOrange(issue.carte);
    return {
      statut: montantLu && neuOrange ? "PASS" : "FAIL",
      lu: { mark, betrag: BETRAG, ...issue.carte },
      grund: !montantLu
        ? `la carte existe mais ne relit pas « ${BETRAG.toFixed(2).replace(".", ",")} € » : lu « ${issue.carte.texte} »`
        : !neuOrange
        ? `la carte ${mark} relit bien « ${BETRAG.toFixed(2).replace(".", ",")} € » mais n est pas nee « beantragt » : carte « ${issue.carte.klasse} », pastille de statut « ${issue.carte.statusChip ? issue.carte.statusChip.klasse : "aucune"} » — ${FARBE_BEDEUTUNG[issue.carte.farbe] || "couleur inconnue"} (antraege/repository.js, \`async antragStellen\` : un Vorschuss nait « beantragt », orange)`
        : "",
    };
  },

  // ============================================================
  //  S18 · Anträge › 📍 Check-in « Ich bin vor Ort »
  //
  //  Quand : bouton « 📍 Check-in » → MaSonstigeAntraege ansicht="checkin",
  //  la liste des Schichten de la SEMAINE de l horloge, une par une.
  //  Avant : uniquement une Schicht qui a reellement lieu (schichtFindetStatt)
  //  et pas deja pointee (schonEingecheckt).
  //  Etapes : « 📍 Ich bin vor Ort » → checkinBuchen() → horodate au SERVEUR,
  //  jamais antidate.
  //  RELECTURE : la meme carte remplace son bouton par `.checkin-ok`, qui
  //  porte la pastille de ponctualite et l heure. On relit LA carte, par son
  //  titre (jour + Baustelle, deux DONNEES non traduites).
  // ============================================================
  "mitarbeiter-checkin": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const grid = await antraegeGrid(page);
    if (!grid.ok) return { statut: "BLOCKED", lu: null, grund: grid.grund };

    const entre = await page.evaluate(() => {
      const b = document.querySelector("button.kf-entry.antr-checkin");
      if (!b) return "bouton_absent";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (entre !== "ok") return { statut: "BLOCKED", lu: null, grund: "entree « 📍 Check-in » (button.kf-entry.antr-checkin) absente de la grille" };

    const lire = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const liste = document.querySelector(".kf-liste");
      const hint = document.querySelector(".kf-lt .hint");
      if (!liste) return { items: [], hint: hint ? n(hint.innerText) : "" };
      return {
        hint: "",
        items: [...liste.querySelectorAll(".kf-item")].map((k) => ({
          titre: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          gemeldet: n((k.querySelector(".checkin-ok") || {}).innerText || ""),
          knopf: !!k.querySelector("button.checkin-btn:not([disabled])"),
        })),
      };
    });

    const etat = await bis(page, async () => {
      const e = await lire();
      return (e.items.length || e.hint) ? e : null;
    }, { sekunden: 15 });
    if (!etat) return { statut: "BLOCKED", lu: null, grund: "l ecran « CHECK-IN — ICH BIN VOR ORT » ne rend ni liste ni phrase d absence" };
    if (!etat.items.length)
      return { statut: "BLOCKED", lu: etat, grund: `aucune Schicht pointable dans la semaine de l horloge : l ecran dit « ${etat.hint} » (weekEinsaetze filtre sur le nom de l homme et schichtFindetStatt)` };

    const cible = etat.items.find((x) => x.knopf);
    if (!cible)
      return {
        statut: "BLOCKED", lu: etat,
        grund: `les ${etat.items.length} Schicht(en) de la semaine portent deja leur Check-in (« ${etat.items[0].gemeldet} ») : le bouton « 📍 Ich bin vor Ort » n est plus offert (schonEingecheckt, antraege/logic.js l.403). La campagne des quatorze jours a pointe ces jours-la par la recette rz-ma-schicht ; pour rejouer l ancre il faut un homme ou une semaine dont une Schicht n est pas encore pointee`,
      };

    const clique = await page.evaluate((titre) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-liste .kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === titre);
      if (!k) return "carte_absente";
      const b = k.querySelector("button.checkin-btn");
      if (!b || b.disabled) return "bouton_ferme";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    }, cible.titre);
    if (clique !== "ok") return { statut: "BLOCKED", lu: cible, grund: `« 📍 Ich bin vor Ort » sur « ${cible.titre} » : ${clique}` };

    const apres = await bis(page, async () => {
      const e = await lire();
      const k = e.items.find((x) => x.titre === cible.titre);
      return k && k.gemeldet ? k : null;
    }, { sekunden: 30 });
    if (!apres) return { statut: "FAIL", lu: { cible, etat: await lire() }, grund: `la carte « ${cible.titre} » ne relit aucun « .checkin-ok » 30 s apres le pointage` };
    return { statut: "PASS", lu: { schicht: cible.titre, gemeldet: apres.gemeldet } };
  },

  // ============================================================
  //  S18 · Material › QR-Code scannen & mitnehmen
  //
  //  Quand : prendre du materiel au Lager pour un chantier. La fiche nomme
  //  DEUX entrees pour le meme ecran : le bouton « 📷 QR-Code scannen » en
  //  tete de l onglet Material, OU « le lien direct ?mat=<id> ouvert par
  //  l appareil photo natif du telephone ». Un lanceur n a pas de camera :
  //  on CONSTATE d abord que la porte du scan est rendue et armee
  //  (`button.ma-mat-scan`), puis on emprunte la seconde entree, celle que la
  //  fiche nomme elle-meme. Les deux ouvrent la MEME feuille (onErkannt →
  //  setAktiv, MaterialMaBereich l.402-406 ; openId → setAktiv, l.157-168).
  //  Avant : l unite ne doit pas etre deja dehors chez quelqu un d autre, et
  //  l ecran n offre « Mitnehmen » que si l homme ne detient rien de cet
  //  article (kannNehmen, l.441).
  //  Etapes : feuille → « ➡ Mitnehmen (auf die Baustelle) » → Baustelle,
  //  quantite, zustand → « ✓ Mitnehmen » → bewegungBuchen({typ:"ausgabe"}).
  //  RELECTURE : l article rejoint « NOCH BEI MIR » (une carte de plus,
  //  portant le nom de l article et la Baustelle) et « MEIN VERLAUF » porte
  //  la ligne « mitgenommen ».
  // ============================================================
  "mitarbeiter-material-qr": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const t = await tabOeffnen(page, "material");
    if (!t.ok) return { statut: "BLOCKED", lu: null, grund: `onglet « Material » (ancre ma-tab-material) : ${t.grund}` };

    const scanPorte = await bis(page, () => page.evaluate(() => {
      const b = document.querySelector("button.ma-mat-scan");
      return b ? { da: true, offen: !b.disabled, titre: b.getAttribute("title") || "" } : null;
    }), { sekunden: 20 });
    if (!scanPorte) return { statut: "BLOCKED", lu: null, grund: "l onglet Material ne rend pas le bouton « 📷 QR-Code scannen » (button.ma-mat-scan)" };
    if (!scanPorte.offen) return { statut: "BLOCKED", lu: scanPorte, grund: `le bouton « 📷 QR-Code scannen » est ferme : ${scanPorte.titre || "sans motif ecrit"}` };

    if (!ARTIKEL.length) return { statut: "BLOCKED", lu: null, grund: "le monde VT2609 ne nomme aucun article (datensatz.material.artikel vide)" };

    const avant = (await meineKarten(page)) || [];
    const essais = [];
    for (const art of ARTIKEL) {
      // Le lien profond RECHARGE la page : on attend que l app ait fini
      // d ecrire avant, sinon le rechargement coupe une ecriture en vol.
      await schreibungenAbwarten(page, 60);
      await page.goto(`${String(o.base).replace(/\/$/, "")}/?mat=${encodeURIComponent(art.id)}`, { waitUntil: "networkidle2" });
      const fiche = await bis(page, () => page.evaluate(() => {
        const m = document.querySelector(".modal.ma-mat-sheet");
        if (!m) return null;
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const akt = m.querySelector(".kf-lt-akt");
        const prim = akt && akt.querySelector("button.btn-prim");
        const refus = [...m.querySelectorAll(".fns")].map((x) => n(x.innerText)).find((x) => x.indexOf("🚫") === 0) || "";
        return { titre: n((m.querySelector(".modal-h") || {}).innerText || ""), nehmen: !!prim && !prim.disabled, refus };
      }), { sekunden: 30 });
      if (!fiche) { essais.push({ artikel: art.name, etat: "feuille absente" }); continue; }
      if (!fiche.nehmen) { essais.push({ artikel: art.name, etat: fiche.refus || "aucun bouton « ➡ Mitnehmen » (l homme en detient deja, ou l unite est dehors)" }); await sheetSchliessen(page); continue; }

      // « ➡ Mitnehmen (auf die Baustelle) » : le seul `.btn-prim` de la
      // rangee d actions de la feuille neutre (l.509), jamais son libelle.
      await page.evaluate(() => {
        const b = document.querySelector(".modal.ma-mat-sheet .kf-lt-akt button.btn-prim");
        if (b) b.click();
      });
      const form = await bis(page, () => page.evaluate(() => {
        const f = document.querySelector(".modal.ma-mat-sheet .fp-form");
        if (!f) return null;
        const bs = f.querySelector("input[list]");
        const menge = f.querySelector('input[type="number"]');
        return bs && menge ? { baustelle: String(bs.value || "").trim() } : null;
      }), { sekunden: 12 });
      if (!form) { essais.push({ artikel: art.name, etat: "le formulaire « Mitnehmen » ne se rend pas" }); await sheetSchliessen(page); continue; }
      if (!form.baustelle) {
        await sheetSchliessen(page);
        return { statut: "BLOCKED", lu: { artikel: art.name, essais }, grund: "le champ « Für welche Baustelle? » est vide et aucune Baustelle n est proposee : l homme n est planifie sur aucun chantier (meineBaustellen, MaterialMaBereich l.70-81), et bewegungBuchen refuse un chantier hors plan" };
      }

      await setzerInstallieren(page);
      await page.evaluate(() => {
        const f = document.querySelector(".modal.ma-mat-sheet .fp-form");
        if (!f) return;
        window.__beSetze(f.querySelector('input[type="number"]'), "1");
        const z = f.querySelector("select");
        if (z) window.__beSetze(z, "einsatzbereit");
      });
      await warten(400);

      const envoi = await page.evaluate(() => {
        const b = document.querySelector(".modal.ma-mat-sheet .fp-form button.btn-prim");
        if (!b) return "bouton_absent";
        if (b.disabled) return "bouton_desactive:" + (b.getAttribute("title") || "");
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return "ok";
      });
      if (envoi !== "ok") { essais.push({ artikel: art.name, etat: `« ✓ Mitnehmen » : ${envoi}` }); await sheetSchliessen(page); continue; }

      // L EFFET : la feuille se referme (buchen → onClose) et une carte de
      // plus porte cet article et cette Baustelle dans « NOCH BEI MIR ».
      const carte = await bis(page, async () => {
        const k = (await meineKarten(page)) || [];
        return k.find((x) => x.texte.includes(art.name) && x.texte.includes(form.baustelle)) || null;
      }, { sekunden: 40 });
      if (!carte) {
        const err = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const e = document.querySelector(".ma-mat-form-error");
          return e ? n(e.innerText) : "";
        });
        return { statut: "FAIL", lu: { artikel: art.name, baustelle: form.baustelle, avant: avant.length, essais, fehler: err }, grund: `« ✓ Mitnehmen » clique, mais aucune carte « ${art.name} · ${form.baustelle} » dans « NOCH BEI MIR » 40 s plus tard${err ? ` (l ecran ecrit : « ${err} »)` : ""}` };
      }
      MITGENOMMEN.artikel = art.name;
      MITGENOMMEN.baustelle = form.baustelle;
      return {
        statut: "PASS",
        lu: { scanPorte: "button.ma-mat-scan rendu et arme", wegDerFiche: `?mat=${art.id}`, artikel: art.name, baustelle: form.baustelle, karte: carte.texte, verlauf: await verlaufKopf(page), essais },
      };
    }
    return { statut: "BLOCKED", lu: { essais }, grund: `aucun des ${ARTIKEL.length} articles du monde n offre « ➡ Mitnehmen » a cet homme (il en detient deja, ou le Lager est vide) : ${essais.map((e) => `${e.artikel} : ${e.etat}`).join(" · ").slice(0, 400)}` };
  },

  // ============================================================
  //  S18 · Material › Zurückbringen (ins Lager) — Foto Pflicht
  //
  //  Quand : materiel encore chez lui, section « NOCH BEI MIR » →
  //  « ↩ Ins Lager zurückbringen » (`button.ma-mat-return`) ou rescan du QR.
  //  Avant : une photo du materiel rendu est PFLICHT (« Foto der Rückgabe ist
  //  Pflicht », l.463) — sans elle le bouton d envoi reste ferme AVEC son
  //  motif. La quantite ne peut depasser ce qui lui est attribue moins ce qui
  //  est deja en cours de verification (rueckMax).
  //  Etapes : Baustelle, quantite, photo, zustand → « ✓ Zur Prüfung senden ».
  //  La Baustelle se POSE : la feuille s ouvre par l ARTICLE et preselectionne
  //  toujours la premiere des Baustelles de cet homme pour cet article, pas
  //  celle de la carte cliquee.
  //  RELECTURE : le stock du Lager ne bouge PAS (« erst nach der Freigabe
  //  durch den Material-Manager ») — la preuve est donc la mention
  //  « n zur Prüfung eingereicht » qui apparait SUR LA CARTE (`.okrow.warte`),
  //  et non un compteur de stock.
  // ============================================================
  "mitarbeiter-material-zurueck": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const t = await tabOeffnen(page, "material");
    if (!t.ok) return { statut: "BLOCKED", lu: null, grund: `onglet « Material » (ancre ma-tab-material) : ${t.grund}` };

    const cartes = await bis(page, async () => {
      const k = await meineKarten(page);
      return k && k.length ? k : null;
    }, { sekunden: 25 });
    if (!cartes)
      return { statut: "BLOCKED", lu: (await meineKarten(page)) || null, grund: "la section « NOCH BEI MIR » ne porte aucune carte : l homme n a rien du Lager chez lui, il n y a rien a rapporter (jouer d abord l ancre mitarbeiter-material-qr)" };

    // On prefere la carte que « mitarbeiter-material-qr » vient de poser :
    // la creation precede la restitution, et le monde reste tel qu on l a
    // trouve. A defaut, n importe quelle carte ouverte est un geste vrai.
    const prefere = (MITGENOMMEN.artikel && MITGENOMMEN.baustelle)
      ? cartes.find((k) => k.retourOffen && k.texte.includes(MITGENOMMEN.artikel) && k.texte.includes(MITGENOMMEN.baustelle))
      : null;
    const cible = prefere || cartes.find((k) => k.retourOffen);
    if (!cible) return { statut: "BLOCKED", lu: cartes, grund: "toutes les cartes de « NOCH BEI MIR » ont leur bouton « ↩ Ins Lager zurückbringen » ferme (Rückgabe deja en cours de verification pour toute la quantite)" };

    const signature = cible.kopf;
    if (!signature) return { statut: "BLOCKED", lu: cartes, grund: "la carte de « NOCH BEI MIR » ne rend pas son en-tete (.ma-mat-card-top) : impossible de la retrouver apres l ecriture" };
    if (!cible.baustelle) return { statut: "BLOCKED", lu: cartes, grund: "la carte de « NOCH BEI MIR » ne rend pas sa Baustelle (.ma-mat-meta) : l en-tete seul ne distingue pas deux cartes du meme article, et la feuille ecrit sur UNE Baustelle" };
    // La carte se retrouve par le COUPLE (en-tete, Baustelle) : c est la clef
    // du composant, et l en-tete seul ne l est pas.
    const gleicheKarte = (k) => k.kopf === signature && k.baustelle === cible.baustelle;
    const ouvrir = await page.evaluate((args) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll("section.ma-mat-open article.ma-mat-card")]
        .find((x) => n((x.querySelector(".ma-mat-card-top") || {}).innerText || "") === args.sig
          && n(((x.querySelector(".ma-mat-meta span") || {}).textContent || "")).replace(/^🚧\s*/, "") === args.bs);
      if (!k) return "carte_absente";
      const b = k.querySelector("button.ma-mat-return");
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive:" + n(b.innerText);
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    }, { sig: signature, bs: cible.baustelle });
    if (ouvrir !== "ok") return { statut: "BLOCKED", lu: cible, grund: `carte de « NOCH BEI MIR » : ${ouvrir}` };

    // Feuille neutre : le mode « zurueck » est le `.btn-ghost` de la rangee
    // d actions (MaterialMaBereich l.565), jamais son libelle — il est traduit.
    // Les formulaires « nehmen » / « zurueck » ont AUSSI un `.btn-ghost` dans
    // leur `.kf-lt-akt` : « Abbrechen » (l.592, l.623), classe `.sm`, ferme
    // pendant `busy` et SANS titre. C est lui que le second tour lisait
    // « ferme : sans motif » ; le vrai Zurückbringen ferme porte toujours son
    // titre (l.566). On ne juge donc que la rangee NEUTRE (aucun `.fp-form`
    // ouvert) et son bouton `:not(.sm)` ; un formulaire encore affiche fait
    // attendre, pas rendre.
    const modus = await bis(page, async () => {
      const r = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const m = document.querySelector(".modal.ma-mat-sheet");
        if (!m) return null;
        if (m.querySelector(".fp-form")) return null;
        const akt = m.querySelector(".kf-lt-akt");
        if (!akt) return null;
        const b = akt.querySelector("button.btn-ghost:not(.sm)");
        if (!b) return { pret: false, grund: "bouton « ↩ Zurückbringen » absent de la rangee neutre de la feuille (.kf-lt-akt button.btn-ghost:not(.sm))" };
        if (b.disabled) {
          const feuille = n((m.querySelector(".mat-sheet-kompakt") || {}).innerText || "");
          return { pret: false, grund: "bouton « ↩ Zurückbringen » ferme : " + (n(b.getAttribute("title")) || "sans motif ecrit") + (feuille ? " · la feuille dit : " + feuille : "") };
        }
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { pret: true };
      });
      return r;
    }, { sekunden: 15 });
    if (!modus) { await sheetSchliessen(page); return { statut: "BLOCKED", lu: cible, grund: "la feuille (.modal.ma-mat-sheet) ne s ouvre pas depuis la carte" }; }
    if (!modus.pret) { await sheetSchliessen(page); return { statut: "BLOCKED", lu: cible, grund: modus.grund }; }

    // CLAUSE 459 — les deux listes de la feuille sont des JosanWahl
    // (MaterialMaBereich.jsx l.606 et l.614). ET LEUR LIBELLE N EST PAS LEUR
    // VALEUR : l option de Baustelle s ecrit « <nom> (<quantite>) »
    // (l.607), tandis que sa valeur est le nom seul. La Baustelle se cherche
    // donc par un libelle qui COMMENCE par le nom, puis se pose par son RANG
    // — jamais par une inclusion, qui elirait « B01 » dans « B012 ».
    const form = await bis(page, async () => {
      const struktur = await page.evaluate(() => {
        const f = document.querySelector(".modal.ma-mat-sheet .fp-form");
        if (!f) return null;
        const menge = f.querySelector('input[type="number"]');
        const datei = f.querySelector('input[type="file"]');
        const listen = f.querySelectorAll("select, .jw-knopf").length;
        if (!listen || !menge || !datei) return null;
        return { listen, menge: String(menge.value || "") };
      });
      if (!struktur) return null;
      const bs = await wahlOptionenLesen(page, { innerhalb: ".modal.ma-mat-sheet .fp-form", index: 0 });
      if (!bs.ok) return null;
      return { art: bs.art, menge: struktur.menge,
        optionen: bs.optionen.map((x, i) => ({ i, wert: x.wert, text: x.text })),
        baustellen: bs.optionen.map((x) => (x.wert !== null ? x.wert : x.text)) };
    }, { sekunden: 12 });
    if (!form) { await sheetSchliessen(page); return { statut: "BLOCKED", lu: cible, grund: "le formulaire de Rückgabe (.fp-form avec ses deux listes de choix, sa quantite et son champ photo) ne se rend pas" }; }
    const bsOpt = form.optionen.find((x) => x.wert === cible.baustelle)
      || form.optionen.find((x) => String(x.text || "").trim().startsWith(cible.baustelle));
    if (!bsOpt) {
      await sheetSchliessen(page);
      return { statut: "BLOCKED", lu: { cible, form }, grund: `la liste « Von welcher Baustelle? » n offre pas « ${cible.baustelle} », la Baustelle de la carte cliquee (elle offre : ${form.optionen.map((x) => x.text).join(" · ") || "rien"})` };
    }

    // ON POSE LA BAUSTELLE DE LA CARTE, on ne la subit pas. La feuille est
    // ouverte par l ARTICLE : son bouton « ↩ Zurückbringen » preselectionne
    // toujours `meineDavon[0]` (MaterialMaBereich l.515-517), c est-a-dire la
    // PREMIERE Baustelle de cet article — pas celle de la carte sur laquelle
    // l homme a clique. Sans ce geste, un depot parti de la seconde carte
    // s ecrit sur la premiere, dont le `rueckMax` peut valoir 0 : le bouton
    // reste ferme et l ancre rendrait « bouton_desactive » sur un ecran ou le
    // geste etait parfaitement jouable.
    await setzerInstallieren(page);
    const RUECK_FORM = ".modal.ma-mat-sheet .fp-form";
    const gesetzt = await waehlen(page, null, { innerhalb: RUECK_FORM, index: 0 }, bsOpt.i, { marke: "rueckgabe_baustelle" });
    if (!gesetzt.ok) { await sheetSchliessen(page); return { statut: "BLOCKED", lu: { cible, form }, grund: `formulaire de Rückgabe, liste Baustelle : ${gesetzt.grund}` }; }
    await warten(400);
    // Garde-fou, pas un verdict : si la feuille n a pas suivi, on s arrete
    // plutot que d ecrire sur une autre Baustelle que celle qu on a choisie.
    // Sur une JosanWahl c est le LIBELLE qui se relit, et il COMMENCE par le
    // nom de la Baustelle (« <nom> (<quantite>) ») : la comparaison est donc
    // un debut de chaine, jamais une inclusion.
    const gelesen = await lireWahl(page, { innerhalb: RUECK_FORM, index: 0 });
    const steht = gelesen.ok ? (gelesen.wert !== null ? gelesen.wert : String(gelesen.text || "").trim()) : null;
    const sitzt = gelesen.ok && (gelesen.wert !== null
      ? gelesen.wert === cible.baustelle
      : String(gelesen.text || "").trim().startsWith(cible.baustelle));
    if (!sitzt) {
      await sheetSchliessen(page);
      return { statut: "BLOCKED", lu: { cible, form, steht }, grund: `la feuille refuse de se poser sur « ${cible.baustelle} » (elle reste sur « ${steht} ») : le depot partirait d une autre Baustelle que la carte cliquee` };
    }

    await page.evaluate((sel) => {
      const f = document.querySelector(sel);
      if (!f) return;
      window.__beSetze(f.querySelector('input[type="number"]'), "1");
    }, RUECK_FORM);
    // « Zustand bei Rückgabe » : son premier choix est « Einsatzbereit », et
    // les cinq libelles passent par tt() (MaterialMaBereich.jsx l.614). Le
    // RANG 0 le designe dans toutes les langues.
    await waehlen(page, null, { innerhalb: RUECK_FORM, index: 1 }, 0, { marke: "rueckgabe_zustand" });
    await warten(300);

    // La photo : le bouton d envoi reste ferme sans elle, et il le DIT
    // (« ohne Foto kann die Rückgabe nicht geprüft werden »).
    const fermeSansFoto = await page.evaluate(() => {
      const b = document.querySelector(".modal.ma-mat-sheet .fp-form button.btn-prim");
      return b ? { ferme: !!b.disabled, motif: b.getAttribute("title") || "" } : null;
    });

    const champ = await page.$(".modal.ma-mat-sheet .fp-form input[type=file]");
    if (!champ) { await sheetSchliessen(page); return { statut: "BLOCKED", lu: cible, grund: "champ photo introuvable dans le formulaire de Rückgabe (la photo est Pflicht, le geste est impossible sans lui)" }; }
    await champ.uploadFile(pngDatei("be-rueckgabe"));
    await warten(500);

    const envoi = await page.evaluate(() => {
      const b = document.querySelector(".modal.ma-mat-sheet .fp-form button.btn-prim");
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive:" + (b.getAttribute("title") || "");
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (envoi !== "ok") { await sheetSchliessen(page); return { statut: "BLOCKED", lu: { cible, fermeSansFoto }, grund: `« ✓ Zur Prüfung senden » : ${envoi}` }; }

    const ziel = (cible.inPruefung || 0) + 1;
    const apres = await bis(page, async () => {
      const k = (await meineKarten(page)) || [];
      const x = k.find(gleicheKarte) || null;
      return x && x.inPruefung === ziel ? x : null;
    }, { sekunden: 45 });
    if (!apres) {
      const k = (await meineKarten(page)) || [];
      const x = k.find(gleicheKarte) || null;
      return { statut: "FAIL", lu: { cible, apres: x, ziel, fermeSansFoto }, grund: `la carte « ${signature} · ${cible.baustelle} » ne relit pas ${ziel} « zur Prüfung eingereicht » 45 s apres l envoi (lu ${x ? x.inPruefung : "carte disparue"}, avant ${cible.inPruefung})` };
    }
    return { statut: "PASS", lu: { karte: apres.texte, baustelle: apres.baustelle, inPruefung: apres.inPruefung, fotoPflicht: fermeSansFoto, verlauf: await verlaufKopf(page) } };
  },

  // ============================================================
  //  S18 · Material › Übergabe am Einsatzort bestätigen
  //
  //  Quand : le Lager a livre du materiel DIRECTEMENT sur chantier, sans
  //  passage physique du salarie — section « ÜBERGABE AM EINSATZORT
  //  BESTÄTIGEN ». Avant : la photo du lieu de depose, si elle existe, doit
  //  avoir ete VUE avant de pouvoir confirmer — et l ecran mesure cela au
  //  CHARGEMENT de l image (`onLoaded` de <img>, l.206-207 ; l absence de
  //  fichier debloque aussi), pas a l ouverture de l apercu. La recette
  //  ouvre quand meme l apercu, parce que c est ce que l homme fait, mais
  //  elle sait que le verrou ne tient pas a ce clic-la. Un refus complet
  //  exige un motif dans « Zustand / Besonderheiten ».
  //  Etapes : trois issues — « ✓ Alles annehmen », « ◐ Nur teilweise … »,
  //  « ✗ Ablehnen ». Chacune passe par une boite `frage()` : le clic seul ne
  //  rend ni erreur ni compte, on confirme DANS la boite.
  //  RELECTURE : la carte quitte la section (la remise a recu sa reponse,
  //  `uebergabeUnbeantwortet` devient faux) et ce qui a ete accepte alimente
  //  « NOCH BEI MIR ». On compte les cartes qui portent l en-tete de la
  //  mienne, avant et apres : le texte entier d une carte se reecrit tout
  //  seul quand sa photo arrive, et une disparition mesuree dessus serait
  //  vraie meme si rien n avait ete ecrit.
  //
  //  PRECONDITION HORS DE PORTEE D UN LAUF MONO-COMPTE : seule une ecriture
  //  du profil Material (`bewegungBuchen` avec `uebergabeArt: "depot"`, la
  //  seule qui rende `uebergabeUnbeantwortet` vrai, material/logic.js l.1213)
  //  fabrique cette carte. La sortie que le Mitarbeiter fait pour lui-meme
  //  (ancre mitarbeiter-material-qr) ne porte PAS ce champ et n en cree
  //  jamais. Quand la section manque, le geste le dit exactement.
  //
  //  24.09.2026 — LA REMISE DU SEMOIR, ET ELLE SEULE.
  //  Le semoir `SAAT["material-uebergabe-saat"]` de be/material-2.mjs
  //  (profil material, joue par le conducteur en tete de tour, AVANT le
  //  profil mitarbeiter) depose vers M01 une remise « am Ausgabeort ablegen »
  //  dont la NACHRICHT porte la marque du lot, « BE-MAT2 <jour> » (`notizVon`).
  //  Ce geste ne vise que les remises qui la portent. Celles des autres chaines
  //  — le transfert de material-3 (« BE-MAT3 Transfer … »), qu attendent
  //  material-nicht-angekommen et material-uebergabe-korrigieren — et celles
  //  de la campagne se nomment dans `lu`, jamais on n y repond.
  //  CE QUI RESTE : la remise acceptee met ses pieces chez M01 (« NOCH BEI
  //  MIR ») ; aucun retrait n est ecrit ici — il appartient au lot qui seme
  //  (un « ↩ Zurücknehmen » ou le Storno de SA ligne marquee).
  // ============================================================
  "mitarbeiter-material-uebergabe": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const t = await tabOeffnen(page, "material");
    if (!t.ok) return { statut: "BLOCKED", lu: null, grund: `onglet « Material » (ancre ma-tab-material) : ${t.grund}` };

    /** Les cartes de remise : celles qui portent `.ma-mat-handover-info`
     *  (une classe, jamais un libelle traduit).
     *
     *  `kopf` (`.ma-mat-card-top`) est l IDENTITE de la carte : nom de
     *  l article, Baustelle et quantite encore dehors. Le texte ENTIER, lui,
     *  se REECRIT tout seul — `UebergabeFoto` (MaterialMaBereich l.33-55)
     *  part sur « Foto wird geladen … » puis remplace cette phrase par le
     *  bouton de l apercu ou par la ligne « Foto nicht verfügbar … ». Une
     *  disparition mesuree sur ce texte-la serait vraie meme quand la carte
     *  n a pas bouge. `laedt` dit si cette mue est encore en cours. */
    const remises = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll("article.ma-mat-card")]
        .filter((k) => k.querySelector(".ma-mat-handover-info"))
        .map((k, i) => {
          const annehmen = k.querySelector("button.ma-mat-return");
          return {
            i,
            kopf: n((k.querySelector(".ma-mat-card-top") || {}).innerText || ""),
            // La NACHRICHT du Lager (`b.notiz`, rendue telle quelle dans
            // `.ma-mat-handover-info`) : c est la que la semence porte sa marque.
            info: n((k.querySelector(".ma-mat-handover-info") || {}).textContent || ""),
            artikel: n((k.querySelector(".ma-mat-card-top b") || {}).textContent || ""),
            baustelle: n((k.querySelector(".ma-mat-card-top small") || {}).textContent || ""),
            texte: n(k.innerText).slice(0, 320),
            menge: n((k.querySelector(".ma-mat-qty") || {}).innerText || ""),
            laedt: !!k.querySelector(".mat-laedt"),
            foto: !!k.querySelector("button.mat-foto-btn"),
            fotoFehlt: !!k.querySelector(".warnrow"),
            annehmenOffen: !!annehmen && !annehmen.disabled,
            annehmenMotif: annehmen ? (annehmen.getAttribute("title") || "") : null,
          };
        });
    });

    // ON ATTEND LE FAIT, PAS LE MONTAGE. `section.ma-mat-open` est rendue SANS
    // CONDITION (MaterialMaBereich l.318) — elle montre meme un squelette
    // pendant `mat.laedt` : l attendre, c est n attendre rien. La section des
    // remises, elle, depend de `bewegungen`, qui arrive avec la reponse de
    // `useMaterial()` ; et l ancre precedente recharge la page (?mat=). On
    // attend donc que la liste porte une carte ET que la photo de chacune ait
    // fini de se rendre, avant de declarer la precondition absente.
    const liste = await bis(page, async () => {
      const l = await remises();
      return l.length && l.every((x) => !x.laedt) ? l : null;
    }, { sekunden: 30 }) || (await remises());
    // LA SEULE CARTE A NOUS : celle dont la Nachricht porte la marque du
    // semoir. On attend encore un peu qu elle arrive (les remises viennent du
    // magasin apres les autres), puis on tranche.
    const markiert = (l) => (l || []).filter((x) => x.info.includes(UEB_M01_MARKE));
    const eigene = markiert(liste).length ? markiert(liste)
      : markiert(await bis(page, async () => { const l = await remises(); return markiert(l).length ? l : null; }, { sekunden: 15 }));
    const fremde = (await remises()).filter((x) => !x.info.includes(UEB_M01_MARKE)).map((x) => `${x.kopf} — ${x.info.slice(0, 120)}`);
    if (!eigene.length)
      return {
        statut: "BLOCKED", lu: { cartes: liste.length, fremde },
        grund: `aucune remise MARQUEE « ${UEB_M01_MARKE} » en attente dans « ÜBERGABE AM EINSATZORT BESTÄTIGEN »${fremde.length ? ` (${fremde.length} remise(s) d autres chaines, jamais touchees ici : ${fremde.join(" | ")})` : " (section non rendue : `uebergaben` vide, MaterialMaBereich.jsx)"}. Semoir : SAAT « material-uebergabe-saat » de be/material-2.mjs, joue par le conducteur sous le profil material en tete de tour (Ausgabe « am Ausgabeort ablegen » vers M01, Nachricht « BE-MAT2 <jour> ») ; il seme et ce geste consomme au MEME tour. Il ne repose pas une remise deja repondue : quand la sienne l est, il faut qu il en pose une autre`,
      };

    const carte = eigene[0];
    if (carte.laedt)
      return { statut: "BLOCKED", lu: { carte, cartes: liste.length }, grund: "la photo du lieu de depose de la premiere remise ne finit pas de se charger (« Foto wird geladen … » toujours la 30 s apres) : tant qu elle n a pas rendu, `fotoGeprueft` reste faux et « ✓ Alles annehmen » reste ferme (MaterialMaBereich l.255)" };
    if (!carte.kopf)
      return { statut: "BLOCKED", lu: carte, grund: "la carte de remise ne rend pas son en-tete (.ma-mat-card-top) : impossible de la retrouver apres l ecriture sans se fier a un texte qui se reecrit tout seul" };

    // Combien de cartes portent CET en-tete avant le geste : c est ce nombre
    // qui doit baisser d une unite, et lui seul. Deux remises du meme article
    // sur la meme Baustelle et de meme quantite auraient le meme en-tete — le
    // compte les distingue la ou une egalite de texte mentirait.
    //  24.09 : le compte ne porte que sur les remises MARQUEES (les autres
    //  chaines peuvent bouger pendant l attente sans rien dire de ce geste).
    const gleiche = (l) => (l || []).filter((x) => x.kopf === carte.kopf && x.info.includes(UEB_M01_MARKE)).length;
    const vorher = gleiche(await remises());
    const motif = `Empfang geprueft ${marke("UEB")}`;

    // 1. la photo du lieu de depose : l homme la regarde avant de confirmer,
    //    comme la fiche le demande. (Le verrou du bouton, lui, se leve au
    //    CHARGEMENT de l image — `onLoaded` de <img>, MaterialMaBereich
    //    l.206-207 — et non a l ouverture de l apercu.)
    //    L apercu n est PAS un `.modal-bg` : `DateiVorschau` rend un
    //    `.datei-vorschau-bg` pose en portail sur <body> (DateiVorschau.jsx
    //    l.116 et l.151). On vise donc sa vraie croix, et on VERIFIE qu il
    //    s est referme — un voile qu on croit ferme reste sinon au-dessus de
    //    tout le reste du lauf.
    let vorschau = null;
    if (carte.foto) {
      await page.evaluate(({ i, m }) => {
        const k = [...document.querySelectorAll("article.ma-mat-card")].filter((x) => x.querySelector(".ma-mat-handover-info"))[i];
        if (!k || !String((k.querySelector(".ma-mat-handover-info") || {}).textContent || "").includes(m)) return;
        const b = k.querySelector("button.mat-foto-btn");
        if (b) b.click();
      }, { i: carte.i, m: UEB_M01_MARKE });
      const offen = await bis(page, () => page.evaluate(() => !!document.querySelector(".datei-vorschau-bg")), { sekunden: 8 });
      await page.evaluate(() => {
        const x = document.querySelector(".datei-vorschau-bg .m-x") || document.querySelector(".modal-bg .m-x");
        if (x) x.click();
      });
      const zu = await bis(page, () => page.evaluate(() => !document.querySelector(".datei-vorschau-bg")), { sekunden: 8 });
      vorschau = { geoeffnet: !!offen, geschlossen: !!zu };
      if (!zu)
        return { statut: "BLOCKED", lu: { carte, vorschau }, grund: "l apercu de la photo (.datei-vorschau-bg, portail sur <body>) ne se referme pas : le laisser ouvert poserait un voile au-dessus de toutes les ancres suivantes du lot" };
    }

    // 2. le motif : Pflicht pour le refus, et de toute facon la trace de ce
    //    que l homme a constate sur place.
    await setzerInstallieren(page);
    await page.evaluate((args) => {
      const k = [...document.querySelectorAll("article.ma-mat-card")].filter((x) => x.querySelector(".ma-mat-handover-info"))[args.i];
      if (!k || !String((k.querySelector(".ma-mat-handover-info") || {}).textContent || "").includes(args.m)) return;
      const inp = [...k.querySelectorAll("label.lbl input.inp")][0];
      if (inp) window.__beSetze(inp, args.motif);
    }, { i: carte.i, motif, m: UEB_M01_MARKE });
    await warten(400);

    const clique = await page.evaluate(({ i, m }) => {
      const k = [...document.querySelectorAll("article.ma-mat-card")].filter((x) => x.querySelector(".ma-mat-handover-info"))[i];
      if (!k) return "carte_absente";
      // La marque se verifie DANS le meme evaluate que le clic : la liste se
      // rebatit, et le rang seul pourrait designer la remise d une autre chaine.
      if (!String((k.querySelector(".ma-mat-handover-info") || {}).textContent || "").includes(m)) return "carte_non_marquee (la liste a bouge sous la recette : rien n a ete clique)";
      const b = k.querySelector("button.ma-mat-return");
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive:" + (b.getAttribute("title") || "la photo du lieu de depose n a pas fini de se charger (fotoGeprueft encore faux)");
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    }, { i: carte.i, m: UEB_M01_MARKE });
    if (clique !== "ok") return { statut: "BLOCKED", lu: { carte, vorschau }, grund: `« ✓ Alles annehmen » : ${clique}` };

    // 3. la boite : un geste arrete sur une question ne rend rien. Le motif
    //    qu elle demanderait porte la MEME trace que la note de la carte :
    //    les deux ecritures du geste se reconnaissent ensuite ensemble.
    const boite = await frageBestaetigen(page, { text: `${motif} · ${(g && g.ref && g.ref.anker) || "mitarbeiter-material-uebergabe"} · ${(g && g.tag) || ""}`.trim(), sekunden: 15 });
    if (!boite.ok) return { statut: "BLOCKED", lu: { carte, vorschau, boite }, grund: boite.grund };

    // 4. l effet : la remise a recu sa reponse, sa carte quitte la section —
    //    mesure sur le COMPTE des cartes de cet en-tete, la seule chose qui ne
    //    bouge pas toute seule pendant les 45 s d attente.
    const partie = await bis(page, async () => {
      const l = await remises();
      const jetzt = gleiche(l);
      return jetzt < vorher ? { reste: l.length, gleichVorher: vorher, gleichNachher: jetzt } : null;
    }, { sekunden: ANTWORT_S, pas: 700 });
    if (!partie) {
      const l = await remises();
      return { statut: "FAIL", lu: { carte, vorschau, boite, remises: l, gleichVorher: vorher, gleichNachher: gleiche(l) }, grund: `la carte « ${carte.kopf} » est toujours ${gleiche(l)} fois dans « ÜBERGABE AM EINSATZORT BESTÄTIGEN » ${ANTWORT_S} s apres la confirmation (${vorher} avant) : la reponse n a pas ete ecrite — le magasin a peut-etre refuse (toast d erreur du catch de uebergabeBestaetigen, MaterialMaBereich l.262)` };
    }
    // 5. LA RELECTURE QUI COMPTE : apres UN rechargement, file videe d abord
    //    (240 s). Une liste VIDE ne prouve rien (le magasin n a peut-etre pas
    //    encore repondu) : on attend un FAIT POSITIF, le couple accepte
    //    (article, Baustelle) dans « NOCH BEI MIR » (`section.ma-mat-open`),
    //    puis seulement on compte les remises marquees.
    const w = await schreibungenAbwarten(page, ANTWORT_S);
    if (!w.ok) return { statut: "BLOCKED", lu: { carte, boite: boite.boite, partie, schreibungen: w }, grund: `la remise marquee a quitte la section, mais ${w.inFlight} ecriture(s) sont encore en vol apres ${ANTWORT_S} s : on ne recharge pas par-dessus` };
    try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: { carte, partie }, grund: "apres le rechargement, la coquille du Mitarbeiter ne revient pas" };
    const t2 = await tabOeffnen(page, "material");
    if (!t2.ok) return { statut: "BLOCKED", lu: { carte, partie }, grund: `apres le rechargement, onglet « Material » : ${t2.grund}` };
    const beiMir = await bis(page, async () => {
      const k = (await meineKarten(page)) || [];
      return k.find((x) => x.baustelle === carte.baustelle && x.kopf.includes(carte.artikel)) || null;
    }, { sekunden: ANTWORT_S, pas: 1000 });
    if (!beiMir) {
      return { statut: "FAIL", lu: { carte, boite: boite.boite, partie, nochBeiMir: ((await meineKarten(page)) || []).map((x) => `${x.kopf} · ${x.baustelle}`) }, grund: `apres le rechargement, « NOCH BEI MIR » ne porte pas « ${carte.artikel} » sur « ${carte.baustelle} » ${ANTWORT_S} s durant : l acceptation « alles » n a pas mis le materiel chez cet homme` };
    }
    await bis(page, async () => { const l = await remises(); return l.every((x) => !x.laedt) ? l : null; }, { sekunden: 30 });
    const nachLaden = gleiche(await remises());
    if (nachLaden >= vorher) {
      return { statut: "FAIL", lu: { carte, boite: boite.boite, partie, gleichNachNeuladen: nachLaden, gleichVorher: vorher }, grund: `la remise marquee « ${carte.kopf} » avait quitte la section, et elle y REVIENT apres le rechargement (${nachLaden} carte(s) marquee(s), ${vorher} avant) : la reponse n a pas tenu au magasin` };
    }
    return { statut: "PASS", lu: { angenommen: carte.kopf, nachricht: carte.info.slice(0, 160), menge: carte.menge, vorschau, boite: boite.boite, restRemises: partie.reste, gleichVorher: vorher, gleichNachher: partie.gleichNachher, gleichNachNeuladen: nachLaden, nochBeiMir: beiMir, fremde_nicht_beruehrt: fremde, schreibungen: w, meineKarten: ((await meineKarten(page)) || []).length } };
  },

  // ============================================================
  //  S19 · Profil › Profilfoto ändern / entfernen
  //
  //  Quand : section « ☺ PROFILFOTO ». Avant : aucune condition pour le
  //  depot ; la suppression est protegee par une confirmation irreversible
  //  (`frage({gefahr:true})`).
  //  Etapes : « Foto ändern » → compression locale → sSet("foto:"+me.id) ;
  //  « 🗑 Foto entfernen » → boite → suppression.
  //  RELECTURE : l Avatar de la section rend une `<img class="av-img">` quand
  //  la photo existe, et un `<div class="av">` d initiales quand elle manque
  //  (App.jsx l.528-529). C est cette bascule-la qu on relit, deux fois.
  //
  //  CE QUE CETTE RECETTE DEFAIT, ET CE QU ELLE NE TOUCHE PAS. Le retrait
  //  n est PAS reversible pour un lanceur : `sSet("foto:"+me.id,null)` efface
  //  la data-URL (App.jsx l.14974) et la recette ne l a jamais lue — elle ne
  //  releve que la PRESENCE d une `img.av-img`, jamais son contenu. Elle ne
  //  peut donc rien remettre. Le geste ne se joue ENTIER que sur un homme
  //  SANS portrait : la recette depose le sien, puis retire exactement celui
  //  qu elle vient de poser. Si l homme porte deja un portrait — un portrait
  //  du monde VT2609 — les deux moities sont refusees et l ancre rend
  //  BLOCKED (ordre du 13.09 : ne pas effacer les donnees de test). Ni
  //  retrait, ni depot : un depot ECRASERAIT le portrait (sSet sans
  //  avertissement), ce qui est la meme destruction avec un pas de plus.
  //  Le seul residu possible est le PNG 1×1 de la recette, sur un homme qui
  //  n avait pas de portrait, si le retrait echoue apres un depot reussi :
  //  la moitie ② n est alors pas jouee, le FAIL le dit, et ce residu est une
  //  donnee de la recette — jamais une donnee du monde.
  //
  //  ET ON NE CONCLUT « PAS DE PHOTO » QU APRES AVOIR ATTENDU LE FAIT :
  //  `FOTO` (App.jsx l.509) est un cache de MODULE, vide apres chaque
  //  chargement de page ; l Avatar part donc toujours sur les initiales et
  //  ne bascule qu au retour de `sGet("foto:"+id)` (l.511-515). Une lecture
  //  qui se contente de trouver la section rend « pas de photo » pour un
  //  homme qui en a une.
  // ============================================================
  "mitarbeiter-foto": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const t = await tabOeffnen(page, "profil");
    if (!t.ok) return { statut: "BLOCKED", lu: null, grund: `onglet « Profil » (ancre ma-tab-profil) : ${t.grund}` };

    const lire = () => page.evaluate(() => {
      const s = document.querySelector(".prof-photo");
      if (!s) return null;
      return {
        bild: !!s.querySelector("img.av-img"),
        initialen: !!s.querySelector("div.av"),
        aendernDa: !!s.querySelector("label.filebtn input[type=file]"),
        entfernenDa: !!s.querySelector("button.btn-ghost"),
      };
    });
    // La FENETRE porte sur le FAIT cherche — « cet homme a-t-il un portrait »
    // — et non sur la presence de la section : elle n est consommee que
    // lorsque la reponse est « non ».
    const vorhanden = await bis(page, async () => {
      const e = await lire();
      return e && (e.bild || e.entfernenDa) ? e : null;
    }, { sekunden: 15 });
    const avant = vorhanden || (await lire());
    if (!avant) return { statut: "BLOCKED", lu: null, grund: "la section « ☺ PROFILFOTO » (.prof-photo) ne se rend pas sur l onglet Profil" };
    if (!avant.aendernDa) return { statut: "BLOCKED", lu: avant, grund: "le champ de « Foto ändern » (label.filebtn > input[type=file]) est absent de la section PROFILFOTO" };

    // Rien n est ecrit tant que deux lectures espacees n ont pas dit la meme
    // chose : le prix d une erreur est ici la perte d une donnee du monde.
    let zweiteLesung = null;
    if (!vorhanden) { await warten(2500); zweiteLesung = await lire(); }
    const hatFoto = !!(vorhanden || (zweiteLesung && (zweiteLesung.bild || zweiteLesung.entfernenDa)));

    if (hatFoto) {
      return {
        statut: "BLOCKED",
        lu: { avant, bestaetigung: zweiteLesung },
        grund: "l homme qui joue porte DEJA un Profilfoto, et ce portrait n a pas ete depose par cette recette. Le retirer l effacerait definitivement (App.jsx l.14974 : `await sSet(\"foto:\"+me.id,null); delete FOTO[me.id]`) et la recette ne l a jamais lu — elle ne releve que la presence d une « img.av-img », jamais la data-URL — donc elle ne pourrait pas le remettre ; le deposer par-dessus l ecraserait de la meme facon. Ordre du 13.09 : ne pas effacer les donnees de test. Pour jouer les deux moities du geste, rejouer l ancre sous un homme SANS Profilfoto (--spieler)",
      };
    }

    const etapes = { avant, bestaetigung: zweiteLesung };

    // ① DEPOSER. Le champ est cache derriere son label : on le remplit
    //    directement, comme le ferait le selecteur de fichiers du systeme.
    const champ = await page.$(".prof-photo label.filebtn input[type=file]");
    if (!champ) return { statut: "BLOCKED", lu: avant, grund: "champ fichier du Profilfoto introuvable" };
    await champ.uploadFile(pngDatei("be-profilfoto"));
    const pose = await bis(page, async () => {
      const e = await lire();
      return e && e.bild ? e : null;
    }, { sekunden: 40 });
    if (!pose) return { statut: "FAIL", lu: { ...etapes, apres: await lire() }, grund: "40 s apres le depot, l Avatar de la section PROFILFOTO ne rend toujours pas d « img.av-img » : la photo n a pas ete enregistree" };
    etapes.nachAendern = pose;
    if (!pose.entfernenDa) return { statut: "FAIL", lu: etapes, grund: "la photo est posee et relue, mais le bouton « 🗑 Foto entfernen » ne parait pas (il est conditionne a FOTO[me.id], App.jsx l.14970)" };

    // ② RETIRER — et ce qui part est EXACTEMENT ce que ① vient de poser : le
    //    bloc n est atteint que par le chemin du depot. C est la troisieme
    //    porte du meme geste, et elle passe par la boite.
    const clique = await page.evaluate(() => {
      const b = document.querySelector(".prof-photo button.btn-ghost");
      if (!b) return "bouton_absent";
      if (b.disabled) return "bouton_desactive:" + (b.getAttribute("title") || "");
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    });
    if (clique !== "ok") return { statut: "FAIL", lu: etapes, grund: `« 🗑 Foto entfernen » : ${clique}` };

    const boite = await frageBestaetigen(page, { text: spur(g, "FOTO"), sekunden: 15 });
    if (!boite.ok) return { statut: "BLOCKED", lu: { ...etapes, boite }, grund: boite.grund };

    const apres = await bis(page, async () => {
      const e = await lire();
      return e && !e.bild && e.initialen ? e : null;
    }, { sekunden: 40 });
    if (!apres) return { statut: "FAIL", lu: { ...etapes, boite, apres: await lire() }, grund: "40 s apres la confirmation, l Avatar rend toujours une photo : le retrait n a pas ete ecrit" };
    return { statut: "PASS", lu: { ...etapes, boite: boite.boite, nachEntfernen: apres } };
  },

  // ============================================================
  //  S19 · Profil › Lohnabrechnungen herunterladen
  //
  //  Quand : section « ≡ MEINE LOHNABRECHNUNGEN ». Avant : lecture pure,
  //  aucune ecriture. Etapes : « Herunterladen » → down(l) → getFile puis
  //  downloadDataUrl. Bords : aucun bulletin depose → la phrase
  //  « Noch keine Lohnabrechnungen abgelegt — die Disposition stellt sie hier
  //  bereit. »
  //
  //  COMMENT ON PROUVE UN TELECHARGEMENT. `downloadDataUrl` (lib/files.js
  //  l.122) fabrique un <a download>, le clique et le retire : il ne laisse
  //  AUCUNE trace dans le DOM une fois fini. On pose donc, AVANT le geste, un
  //  ecouteur en phase de CAPTURE sur le document — il observe sans rien
  //  changer — et on relit le nom de fichier qu il a vu passer. Un toast
  //  « Datei nicht gefunden » est l autre issue possible : elle contredit, et
  //  c est un FAIL.
  //
  //  24.09.2026 — LE BULLETIN VIENT D UN SEMOIR MARQUE. Aucun bulletin n est
  //  depose pour M01 dans le monde. Le semoir `SAAT["lohnabrechnung-m01"]` de
  //  be/lohn-4.mjs (profil lohn, ecran « Lohnabrechnungen ») depose un PDF
  //  temoin dont le NOM DE FICHIER porte « BE-LOHN4-M01 » ; la ligne le rend
  //  dans `.fns` (`l.fname`, une donnee) et le telechargement le rend dans
  //  `a[download]` (`f.name`). Ce geste ne telecharge QUE ce bulletin-la, et
  //  exige que le nom telecharge porte la marque. Il seme au tour N (lohn joue
  //  apres mitarbeiter) ; ce geste le lit au tour N+1 ; le retrait est au lot
  //  qui seme (`SAAT["lohnabrechnung-m01-zurueck"]`, la croix de SA ligne).
  // ============================================================
  "mitarbeiter-lohnabrechnung": async (page, o, g) => {
    if (!(await maSchale(page, o))) return { statut: "BLOCKED", lu: null, grund: "coquille du Mitarbeiter (nav.tabbar / .maapp) introuvable" };
    const t = await tabOeffnen(page, "profil");
    if (!t.ok) return { statut: "BLOCKED", lu: null, grund: `onglet « Profil » (ancre ma-tab-profil) : ${t.grund}` };

    /** La section se reconnait a son SIGNE de section (« ≡ »), qui n est pas
     *  un mot et n est donc jamais traduit ; il est unique sur cet ecran. */
    const lire = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => {
        const ic = s.querySelector(".sec-n");
        return ic && n(ic.innerText) === "≡";
      });
      if (!sec) return null;
      return {
        kopf: n((sec.querySelector(".sec-t") || {}).innerText || ""),
        leer: n((sec.querySelector(".empty") || {}).innerText || ""),
        zeilen: [...sec.querySelectorAll(".drow")].map((d) => ({
          texte: n(d.innerText).slice(0, 160),
          knopf: !!d.querySelector("button.linkbtn"),
        })),
      };
    });

    const sec = await bis(page, lire, { sekunden: 25 });
    if (!sec) return { statut: "BLOCKED", lu: null, grund: "la section « ≡ MEINE LOHNABRECHNUNGEN » ne se rend pas sur l onglet Profil" };
    if (!sec.zeilen.length)
      return { statut: "BLOCKED", lu: sec, grund: `aucun bulletin depose : la section dit « ${sec.leer} ». Le geste « Herunterladen » n existe pas tant que la Lohnbuchhaltung n a pas depose de Lohnabrechnung pour cet homme (precondition a poser sous le profil lohn, puis rejouer cette ancre)` };

    const cible = sec.zeilen.find((z) => z.knopf && z.texte.includes(LOHN_M01_MARKE));
    if (!cible) return { statut: "BLOCKED", lu: sec, grund: `aucune ligne de bulletin ne porte la marque « ${LOHN_M01_MARKE} » (${sec.zeilen.length} ligne(s) du monde, jamais telechargees ici : ${sec.zeilen.map((z) => z.texte.slice(0, 60)).join(" | ")}). Semoir : SAAT « lohnabrechnung-m01 » de be/lohn-4.mjs, joue par le conducteur sous le profil lohn` };

    // L observateur : capture, passif, et il ne touche a rien.
    await page.evaluate(() => {
      window.__beDownloads = [];
      if (!window.__beDlHook) {
        window.__beDlHook = true;
        document.addEventListener("click", (e) => {
          const a = e.target && e.target.closest ? e.target.closest("a[download]") : null;
          if (a) window.__beDownloads.push({ name: a.getAttribute("download") || "", laenge: String(a.getAttribute("href") || "").length });
        }, true);
      }
    });

    const clique = await page.evaluate((sig) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => {
        const ic = s.querySelector(".sec-n");
        return ic && n(ic.innerText) === "≡";
      });
      if (!sec) return "section_absente";
      // 24.09 : la ligne se reconnait a la MARQUE de son nom de fichier.
      const d = [...sec.querySelectorAll(".drow")].find((x) => n((x.querySelector(".fns") || {}).textContent || "").includes(sig));
      if (!d) return "ligne_absente";
      const b = d.querySelector("button.linkbtn");
      if (!b || b.disabled) return "bouton_ferme";
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return "ok";
    }, LOHN_M01_MARKE);
    if (clique !== "ok") return { statut: "BLOCKED", lu: cible, grund: `« Herunterladen » : ${clique}` };

    const vu = await bis(page, () => page.evaluate(() => {
      const d = (window.__beDownloads || [])[0];
      return d ? d : null;
    }), { sekunden: 30 });
    if (!vu) {
      const toast = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const el = document.querySelector(".toast, .toasts, [role=status]");
        return el ? n(el.innerText).slice(0, 160) : "";
      });
      return { statut: "FAIL", lu: { zeile: cible.texte, toast }, grund: `aucun telechargement 30 s apres « Herunterladen » (aucun <a download> clique)${toast ? ` ; l ecran ecrit : « ${toast} »` : " ; le fichier est peut-etre introuvable (down() rend « Datei nicht gefunden »)"}` };
    }
    if (!String(vu.name || "").includes(LOHN_M01_MARKE)) {
      return { statut: "FAIL", lu: { zeile: cible.texte, datei: vu.name, datenlaenge: vu.laenge }, grund: `le telechargement est parti, mais sous le nom « ${vu.name} » qui ne porte pas la marque « ${LOHN_M01_MARKE} » : ce n est pas le bulletin vise` };
    }
    if (!(vu.laenge > 30)) {
      return { statut: "FAIL", lu: { zeile: cible.texte, datei: vu.name, datenlaenge: vu.laenge }, grund: `le telechargement « ${vu.name} » est parti sans contenu (lien de ${vu.laenge} caracteres) : le fichier du bulletin manque au magasin` };
    }
    return { statut: "PASS", lu: { zeile: cible.texte, datei: vu.name, datenlaenge: vu.laenge, zeilen: sec.zeilen.length } };
  },
};

// ============================================================
//  24.09.2026 — LES TROIS SEMENCES QUE CE LOT CONSOMME.
//
//  Trois ancres de ce lot attendaient un objet qu un AUTRE compte pose. Chaque
//  objet porte une MARQUE dans un texte que l ecran du Mitarbeiter REND
//  (jamais `tt()`), et chaque ancre ne touche que la carte qui la porte :
//   . « BE-TAUSCH-<base36> » dans le MOTIF du Tausch que CE lot depose sous
//     M01 (ancre mitarbeiter-tausch), qui nomme TOUJOURS M02 — consommee par
//     « mitarbeiter-tausch-antwort », jouee sous M02 (UMSPIELER de be-treiben) ;
//   . « BE-MAT2 » dans la NACHRICHT (`notiz`) de la remise « am Ausgabeort
//     ablegen » vers M01 que le semoir `SAAT["material-uebergabe-saat"]` de
//     be/material-2.mjs depose (notiz `BE-MAT2 <jour>`) — consommee par
//     « mitarbeiter-material-uebergabe » ;
//   . « BE-LOHN4-M01 » dans le NOM DE FICHIER d une Lohnabrechnung deposee
//     pour M01 (semoir `SAAT["lohnabrechnung-m01"]` de be/lohn-4.mjs) —
//     consommee par « mitarbeiter-lohnabrechnung ».
//  Ces chaines sont le CONTRAT entre les lots : les changer ici, c est les
//  changer dans le lot qui seme.
// ============================================================
/** La marque des Tausch du lot, telle que `marke("TAUSCH")` l ecrit. */
const LOT_TAUSCH_MUSTER = /\bBE-TAUSCH-[0-9A-Z]{6,}\b/;
const UEB_M01_MARKE = "BE-MAT2";
const LOHN_M01_MARKE = "BE-LOHN4-M01";
/** Les noms tels que les Stammdaten les rendent (des DONNEES du monde). M02
 *  est le collegue que le Tausch du lot nomme : un homme qui a un JOUEUR
 *  (profil Chrome profil-vt2609-m02), donc quelqu un qui peut repondre. */
const M01_NAME = (((DATENSATZ.mitarbeiter || []).find((m) => m.id === "m01")) || {}).name || "Jonas Weber";
const M02_NAME = (((DATENSATZ.mitarbeiter || []).find((m) => m.id === "m02")) || {}).name || "Emre Kaya";

/** « Anträge » › « 🔄 Schicht-Tausch » : la vue du Tausch, sa section
 *  rendue. Le meme chemin que « mitarbeiter-tausch ». */
async function tauschAnsichtOeffnen(page) {
  const grid = await antraegeGrid(page);
  if (!grid.ok) return { ok: false, grund: grid.grund };
  const entre = await page.evaluate(() => {
    const b = document.querySelector("button.kf-entry.antr-tausch");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return true;
  });
  if (!entre) return { ok: false, grund: "entree « 🔄 Schicht-Tausch » (button.kf-entry.antr-tausch) absente de la grille" };
  const da = await bis(page, () => page.evaluate(() => !!document.querySelector("section.sec.antrag-einzeln.tausch")), { sekunden: 15 });
  return da ? { ok: true } : { ok: false, grund: "la section « SCHICHT-TAUSCH BEANTRAGEN » (.antrag-einzeln.tausch) ne se rend pas" };
}

/** La section « 🙋 TAUSCH-ANFRAGEN AN MICH » : son icone (`.sec-n` = 🙋, une
 *  donnee) et ses deux reponses opposees. Chaque carte rend son texte ENTIER
 *  par `textContent` (le motif du demandeur, qui porte la marque, vit dans
 *  `.kf-item-z`), le demandeur (`.kf-item-t`), la Schicht visee (`.kf-chip`)
 *  et l etat de ses boutons. */
const anMichLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => {
    const ic = s.querySelector(".sec-n");
    return ic && n(ic.innerText) === "🙋" && s.querySelector("button.bst-ok");
  });
  if (!sec) return null;
  return {
    kopf: n((sec.querySelector(".sec-t") || {}).textContent || ""),
    items: [...sec.querySelectorAll(".kf-item")].map((k) => ({
      titre: n((k.querySelector(".kf-item-t") || {}).textContent || ""),
      texte: n(k.textContent).slice(0, 400),
      chip: n((k.querySelector(".kf-chip") || {}).textContent || "") || null,
      ja: !!k.querySelector("button.bst-ok:not([disabled])"),
      nein: !!k.querySelector("button.bst-nein.solid:not([disabled])"),
    })),
  };
}).catch(() => null);

/** LE GUETTEUR DE TOASTS, arme AVANT le clic : un observateur passif qui
 *  retient chaque `[data-testid=toast]` qui NAIT (App.jsx, `.toasts`), avec
 *  sa classe de type (`data-typ`). Un toast qui passe en trois secondes est
 *  ainsi relu meme s il a disparu quand on regarde. */
const toastGuetteur = (page) => page.evaluate(() => {
  window.__beToasts = [];
  if (window.__beToastObs) { try { window.__beToastObs.disconnect(); } catch (e) { /* deja parti */ } }
  const lesen = (el) => ({ typ: el.getAttribute("data-typ") || "", text: String(el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200), zeit: Date.now() });
  const obs = new MutationObserver((muts) => {
    for (const m of muts) for (const nd of m.addedNodes) {
      if (!(nd instanceof Element)) continue;
      const els = nd.matches('[data-testid="toast"]') ? [nd] : [...nd.querySelectorAll('[data-testid="toast"]')];
      for (const el of els) window.__beToasts.push(lesen(el));
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
  window.__beToastObs = obs;
  return true;
}).catch(() => false);
const toastsGesehen = (page) => page.evaluate(() => (window.__beToasts || []).slice()).catch(() => []);
