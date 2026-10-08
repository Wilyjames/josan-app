// ============================================================
//  VT2609 · rz-ma-chat-team — L'HOMME ÉCRIT AU CHAT DE SON ÉQUIPE (famille
//  « chat-team », pas 1, profil mNN). 11.09.2026.
//
//  LE GESTE, TEL QUE LE DREHBUCH LE NOMME (ajouté par drehbuch.mjs,
//  CHAT_TEAM_GESTEN) : « M01 écrit au chat d'équipe (B05 06:00-18:00) avec
//  M02 : message de groupe relu et répondu, message privé et pièce jointe
//  relus, édition et suppression sous 30 min, édition refusée au-delà ».
//  Cette recette pose TOUT ce que la phrase nomme, sauf la relecture par le
//  collègue (rz-ma-chat-kollege, pas 2) et par l'Einsatzleitung (rz-el-chat-
//  lesen, pas 3, qui ne voit que le fil de groupe).
//
//  CE QUE LE CODE DIT (lu dans src/modules/chat/, jamais deviné) :
//   . Le chat du Mitarbeiter (MaChatSchichten.jsx) est le 3e onglet du
//     tabbar (App.jsx l.13169 : Plan, Stunden, Chat, Material, Anträge,
//     Profil) — le libellé est traduit (« Discuter », « Sohbet », « Czat »
//     selon la langue de l'homme, i18n.auto.js), jamais le mot : la position
//     fixe (index 2) est la seule cible sûre, comme l'a déjà réglé
//     _vt2609-frei-gemeinsam.mjs (MA_TAB.chat) pour les gestes libres.
//   . UN FIL DE GROUPE PAR (SEMAINE, BLOCK) — pas par jour (maBaustellen,
//     logic.js l.170 : `useMaBaustellen` est ce que MaChatSchichten liste et
//     ouvre, agrégeant TOUS les jours du chantier de la semaine). Deux
//     hommes qui partagent un Kasten (même Baustelle, mêmes heures) un jour
//     donné sont donc déjà coéquipiers dans CE fil, quels que soient les
//     autres jours de la semaine — exactement ce que rz-el-schicht vient de
//     poser juste avant (campagne : les Schichten du jour, puis les
//     Mitarbeiter, REZEPTE.md §6.3).
//   . La carte du fil est `.chat-schicht-karte` (`.csk-bst` = le nom complet
//     de la Baustelle, donc contient toujours la clé courte « B05 ») ; le fil
//     ouvert est `.chat-fil-head` / `.bubbles .bub` ; l'équipe DU FIL est
//     `.chat-team-liste button.chat-team-pill` — chaque pastille ouvre le
//     privé avec CE coéquipier (ChatFil, l.354-360).
//   . Le nom affiché sur une pastille est `mmb.name.split(" ")[0]` où
//     `mmb.name` est le nom « gemeldet » posé dans le Kasten par
//     rz-el-schicht — donc « M02 Emre Kaya » dans CE monde de test (le code
//     de test, jamais le mot allemand), et son premier mot est le CODE
//     (« M02 »). On cherche les deux (code puis prénom réel) et on RELIT ce
//     qui est trouvé, sans jamais le supposer d'avance.
//   . Édition/suppression (ChatFil.jsx l.399-424) : pictogrammes « ✎ » et
//     « 🗑 », jamais traduits (contrairement à leur `title`, lui traduit —
//     piège déjà mesuré dans _vt2609-frei-gemeinsam.mjs#chatBullesLire, dont
//     les champs aEditer/aSupprimer visent le `title` allemand : cette
//     recette ne s'y fie pas et lit le pictogramme elle-même).
//   . La suppression (`zieheZurueck`) passe par la boîte frage() — donc PAR
//     UNE CONFIRMATION (Bestaetigen.jsx : `.modal-bg .frage-box .m-actions
//     button.btn-prim`), jamais rendue par le seul clic sur 🗑. Le libellé du
//     bouton (« Ja, zurückziehen ») est traduit ; la classe ne l'est pas.
//     _vt2609-frei-gemeinsam.mjs#chatDerniereBulleSupprimer clique 🗑 mais ne
//     confirme jamais cette boîte : cette recette ne l'appelle pas et pose sa
//     propre confirmation, sans y toucher (fichier partagé, laissé intact).
//   . La fenêtre des 30 minutes (logic.js#darfBearbeiten, BEARBEITEN_FENSTER
//     _MIN=30) se calcule sur `Date.now()`, qui EST l'horloge de test tant
//     que window.__josanUhr est installée (schirm.mjs patch `window.Date`
//     avant tout script de la page) : avancer l'horloge avec `uhrSetzen`
//     avance donc RÉELLEMENT la fenêtre, sans attendre 30 minutes réelles.
//     Mais `korrigierbar` (l'affichage de ✎/🗑) ne se recalcule qu'au
//     RE-RENDU : avancer l'horloge seule ne fait rien voir de neuf tant que
//     React ne redessine pas. La preuve définitive rechargent donc la page
//     après le saut d'horloge.
//
//  Doctrine (REZEPTE.md §2.3, §7.6) : PASS seulement si l'écran RELIT chaque
//  fait posé ; un rouge d'écriture lente se rejoue dans la boucle d'attente,
//  jamais conclu au premier relevé.
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gestenLesen, gesteErgebnis, uhrSetzen, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTab, MA_TAB, chatSchichtCartesLire, chatSchichtOuvrir, chatPriveOuvrir, chatEnvoyer } from "./_vt2609-frei-gemeinsam.mjs";

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();
const marque = (g) => `[VT2609 ${g.id}]`;

/** Un PNG 1×1 minuscule, écrit dans le dossier temporaire du système — jamais
 *  un fichier du dépôt, jamais un secret (contrat §4.3). Même octets que
 *  rz-ma-tankbeleg.schirm.mjs (une seule vérité pour cette pièce jointe de
 *  test, pas une seconde qui diverge). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngEcrire(g) {
  const p = join(tmpdir(), `vt2609-chat-${g.id.replace(/[^a-z0-9]+/gi, "-")}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Skip du modal d'accueil (FirstLogin, App.jsx) — geste honnête, sans
 *  incidence si absent (voir rz-ma-schicht.schirm.mjs pour le détail). */
async function fermerErstLogin(page) {
  return page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (!b) return false; b.click(); return true; });
}

/** Session Mitarbeiter vivante, modal d'accueil fermé, onglet Chat actif. */
async function depart(page, o) {
  const s = await sessionMitarbeiter(page, o, 30);
  if (!s.ok) return s;
  if (await fermerErstLogin(page)) await warten(1000);
  const okTab = await maTab(page, MA_TAB.chat);
  if (!okTab) return { ok: false, grund: "l'onglet Chat (3e bouton du tabbar) est introuvable" };
  await warten(500);
  return { ok: true };
}

/** Les bulles visibles, les plus récentes en dernier — pictogrammes lus
 *  directement (jamais le `title`, traduit). */
async function bullesLire(page) {
  return page.evaluate(() => {
    const t = (s) => (s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".bubbles .bub")].map((b) => {
      const bt = b.querySelector(".bub-t");
      const boutons = [...b.querySelectorAll(".bub-akt button")].map((x) => t(x.innerText));
      return {
        mine: b.classList.contains("me"),
        texte: t(bt ? bt.innerText : b.innerText),
        editer: boutons.some((x) => x.includes("✎")),
        supprimer: boutons.some((x) => x.includes("🗑")),
        bearbeite: !!b.querySelector(".bub-korr"),
        geloescht: !!(bt && bt.querySelector("em")),
        aPieceJointe: !!b.querySelector(".chat-anhang, .chat-datei"),
      };
    });
  });
}
const derniereMienne = (bulles) => { const m = bulles.filter((b) => b.mine); return m[m.length - 1] || null; };

/** Combien de bulles portent déjà ce texte, à cet instant. */
const compteBulles = (bulles, contient, mine = true) =>
  (bulles || []).filter((b) => (!mine || b.mine) && b.texte.includes(contient)).length;

/** ============================================================
 *  Attend qu'une bulle contenant `contient` apparaisse (mienne par défaut).
 *
 *  13.09.2026 — CETTE BARRIÈRE ÉTAIT VERTE À 0 ms SUR LA BULLE DE LA VEILLE.
 *  Elle sonde AVANT de regarder l'horloge et accepte n'importe quelle bulle
 *  contenant la sous-chaîne. Or `marque(g)` est identique d'un tour à l'autre :
 *  sur un fil qui porte déjà la bulle du tour précédent, elle rendait `ok` sans
 *  rien avoir attendu, et l'acte suivant partait pendant que l'envoi en cours
 *  était encore en vol. C'est l'origine mesurée du rouge du quatrième envoi de
 *  `2026-09-24|mitarbeiter|18`.
 *
 *  `mindestens` ferme ce trou : l'appelant compte les bulles AVANT son geste et
 *  exige d'en voir une de plus. Sans lui, le comportement ne change pas — une
 *  seule bulle suffit, comme avant.
 *  ============================================================ */
async function attendreBulle(page, contient, { mine = true, sekunden = 12, mindestens = 1 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const bulles = await bullesLire(page);
    const miennes = (bulles || []).filter((b) => (!mine || b.mine) && b.texte.includes(contient));
    if (miennes.length >= mindestens) return { ok: true, bulle: miennes[miennes.length - 1], bulles };
    if (Date.now() > fin) return { ok: false, bulle: null, bulles, vues: miennes.length, mindestens };
    await warten(500);
  }
}

/** La pastille du coéquipier — cherchée par CODE (« M02 ») d'abord, par
 *  prénom réel ensuite (voir l'en-tête : le nom « gemeldet » commence par le
 *  code dans ce monde de test, mais on ne le suppose pas sans le lire). */
async function pilleCollegue(page, kollegeId) {
  const code = kollegeId.toUpperCase();
  // 08.10.2026, audit lot 6 : la pastille porte le PREMIER mot du nom
  // (`mmb.name.split(" ")[0]`) et `maName` rend le nom du monde sans code
  // (« Emre Kaya ») : `slice(1)[0]` visait le nom de famille, que la pastille
  // ne montre jamais. Premier mot qui n'est pas le code.
  const prenom = maName(kollegeId).split(" ").find((w) => w && w.toUpperCase() !== code) || code;
  const pills = await page.evaluate(() => [...document.querySelectorAll(".chat-team-pill")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
  const cible = pills.find((p) => p.includes(code)) || pills.find((p) => p.includes(prenom));
  return { pills, cible: cible || null };
}

/** Clique ✎ sur la DERNIÈRE bulle mienne, saisit `texte`, clique Speichern
 *  (`.bub-edit button.btn-ghost` — jamais son mot, traduit) et attend la
 *  conclusion (boîte fermée = accepté ; `.chat-note[role=alert]` = refusé).
 *  Ne referme JAMAIS la boîte elle-même si elle reste ouverte sans refus —
 *  l'appelant décide (le cas « au-delà de 30 min » veut lire l'état exact). */
// ============================================================
//  13.09.2026 — « LA DERNIERE BULLE » N'EST PAS LA BULLE DU GESTE.
//
//  L'envoi, la relecture et la piece jointe sont verts depuis la correction de
//  `chatEnvoyer` du meme jour. Restait « bouton ✎ absent sur la derniere bulle
//  mienne » — et la bulle visee n'etait pas celle qu'on venait d'ecrire : c'etait
//  celle qu'un tour PRECEDENT avait SUPPRIMEE. Une bulle retiree porte
//  `zurueckgezogen`, donc `korrigierbar` faux (MaChatSchichten.jsx), donc ni ✎
//  ni 🗑. La recette se condamnait elle-meme d'un tour sur l'autre.
//
//  Les bulles sont d'ailleurs triees par `ts` (chat/logic.js) alors que
//  l'horloge de test repart a la meme heure a chaque lauf : un message d'hier
//  peut donc se ranger APRES celui d'aujourd'hui. « La derniere » ne veut rien
//  dire ici.
//
//  On vise donc la bulle PAR SON TEXTE, celui qu'on vient d'ecrire. Et si elle
//  n'est pas trouvee, on le dit — au lieu d'agir sur une voisine.
// ============================================================
/** La bulle a moi qui porte ce texte — jamais « la derniere ». */
function bulleParTexte(page, contient, picto) {
  return page.evaluate(({ contient, picto }) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const bulles = [...document.querySelectorAll(".bubbles .bub.me")];
    // 13.09.2026, second essai — ON NE NORMALISAIT QU'UN COTE. `n()` reduisait
    // les blancs du TEXTE DE L'ECRAN, mais pas ceux du texte cherche : un seul
    // espace de trop dans la chaine envoyee, et la comparaison ne pouvait plus
    // aboutir alors que la bulle etait bien la (mesure : « aucune bulle ne
    // porte … » avec 16 bulles miennes a l'ecran, juste apres un envoi reussi).
    const cherche = n(contient);
    const mienne = bulles.filter((b) => n(b.innerText).includes(cherche));
    const cible = mienne[mienne.length - 1];
    if (!cible) return { ok: false,
      grund: `aucune bulle a moi ne porte « ${String(contient).slice(0, 40)} » (${bulles.length} bulle(s) mienne(s) a l'ecran)`,
      // 13.09 — sans cette liste on devine. Les trois dernieres bulles miennes,
      // telles que l'ecran les peint : si le texte cherche y figure sous une
      // autre forme, il se verra ici.
      dernieres: bulles.slice(-3).map((b) => n(b.innerText).slice(0, 120)),
      fil: n((document.querySelector(".chat-kopf, .chat-titel, .mchat-h") || {}).innerText).slice(0, 80) || null };
    const btn = [...cible.querySelectorAll(".bub-akt button")].find((b) => (b.innerText || "").includes(picto));
    if (!btn) return { ok: false, grund: `la bulle visee n'offre pas « ${picto} » (retiree, ou fenetre de correction fermee)`,
      boutons: [...cible.querySelectorAll(".bub-akt button")].map((b) => n(b.innerText)) };
    btn.click();
    return { ok: true };
  }, { contient, picto });
}

async function editer(page, texte, cible, { sekundenAttente = 20 } = {}) {
  const ouvert = await bulleParTexte(page, cible, "✎");
  if (!ouvert.ok) return { ok: false, ouvert: false, grund: ouvert.grund, boutons: ouvert.boutons };
  await warten(500);
  const saisi = await page.evaluate((texte) => {
    const ta = document.querySelector(".bub-edit textarea.chat-ta-ed");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, texte);
  if (!saisi) return { ok: false, ouvert: true, grund: "textarea .chat-ta-ed introuvable après le clic ✎" };
  return { ok: true, ouvert: true };
}
async function speichern(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".bub-edit button.btn-ghost");
    if (!b) return false;
    b.click(); return true;
  });
}
async function editAbbrechen(page) {
  return page.evaluate(() => {
    const b = [...document.querySelectorAll(".bub-edit button.linkbtn")][0];
    if (!b) return false;
    b.click(); return true;
  });
}
/** Lit ce que la boîte d'édition dit APRÈS Speichern : fermée (conclu),
 *  ou un refus (`.chat-note[role=alert]`, motif traduit — on le rapporte
 *  tel quel, jamais interprété par un mot d'écran). */
async function editionConclusion(page, { sekunden = 15 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const etat = await page.evaluate(() => ({
      editOuvert: !!document.querySelector(".bub-edit"),
      refus: (document.querySelector('.chat-note[role="alert"]') || {}).innerText || null,
    }));
    if (!etat.editOuvert) return { conclu: true, refus: null };
    if (etat.refus) return { conclu: false, refus: etat.refus };
    if (Date.now() > fin) return { conclu: false, refus: null, timeout: true };
    await warten(400);
  }
}

/** Supprime la dernière bulle mienne : clic 🗑, PUIS confirmation de la
 *  boîte frage() (Bestaetigen.jsx : `.frage-box .m-actions button.btn-prim`)
 *  — l'étape que _vt2609-frei-gemeinsam.mjs#chatDerniereBulleSupprimer
 *  n'accomplit pas encore (elle s'arrête au clic 🗑, la boîte reste ouverte
 *  sans confirmation ; ce fichier partagé n'est pas modifié ici, seulement
 *  contourné). */
async function supprimer(page, cible, { sekunden = 20 } = {}) {
  const ouvert = await bulleParTexte(page, cible, "🗑");
  if (!ouvert.ok) return { ok: false, grund: ouvert.grund, boutons: ouvert.boutons };
  await warten(500);
  // 08.10.2026, audit du LAUF 3 (lot 6). Depuis le 23.09 (Gate Sweep ⑤,
  // MaChatSchichten.jsx `zieheZurueck`), la boîte demande un MOTIF
  // obligatoire (`eingabe: { label: "Grund (Pflicht)", pflicht: true }`) et
  // Bestaetigen.jsx garde son bouton fermé (`disabled={!frei}`) tant que le
  // champ `.frage-voll` est vide. Le clic tombait sur un bouton fermé et la
  // suppression rendait « bouton indisponible » à chaque lauf. On écrit le
  // motif, puis on confirme.
  const motif = await page.evaluate(() => {
    const el = document.querySelector(".modal-bg .frage-box .frage-voll");
    if (!el) return "absent";
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, "VT2609 : message de test retire par la recette");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return "pose";
  });
  await warten(300);
  const confirme = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  if (!confirme) return { ok: false, grund: `boîte de confirmation (.frage-box) absente ou bouton .btn-prim fermé après le clic 🗑 (motif ${motif})` };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const etat = await page.evaluate(() => ({
      boiteOuverte: !!document.querySelector(".modal-bg .frage-box"),
    }));
    if (!etat.boiteOuverte) return { ok: true };
    if (Date.now() > fin) return { ok: false, grund: "la boîte de confirmation reste ouverte" };
    await warten(400);
  }
}

async function avancerDe(page, minutes) {
  const maintenant = await page.evaluate(() => new Date().toISOString());
  const cible = new Date(new Date(maintenant).getTime() + minutes * 60000).toISOString();
  await uhrSetzen(page, cible);
  return cible;
}

async function capture(page, nom) {
  try { await page.screenshot({ path: `v10-rz-ma-chat-team-${nom}.jpeg`, type: "jpeg", quality: 70 }); }
  catch { /* confort de mise au point, pas une mesure */ }
}

export const probe = {
  nom: "rz-ma-chat-team",
  braucht: "sitzung",
  origine: "VT2609 · famille chat-team, pas 1 (Drehbuch, profil mNN) — l'homme écrit au chat de groupe et en privé, joint une pièce, édite et supprime sous 30 min, se voit refuser au-delà",
  joue: async (page, o) => {
    const gestes = gestenLesen();
    if (!gestes.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const depGeste = gestes[0];
    const d = await depart(page, o);
    o.mesure("chat_team_depart", d);
    o.ok(d.ok, `session Mitarbeiter sur l'onglet Chat${d.ok ? "" : " — " + d.grund}`);
    if (!d.ok) { for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", d, `écran Chat non atteint : ${d.grund}`); return; }
    await capture(page, "ouverture");

    for (const g of gestes) {
      const { maId, baustelle, von, bis, kollegeId } = g.params || {};
      if (!maId || !baustelle || !kollegeId) { gesteErgebnis(o, g, "BLOCKED", g.params || null, "paramètres incomplets (maId/baustelle/kollegeId attendus)"); continue; }
      const notes = [];
      try {
        // ---------- 0. la carte de l'équipe, et le coéquipier attendu ----------
        const cartes = await chatSchichtCartesLire(page);
        o.mesure(`geste:${g.id}:cartes`, cartes);
        const ouverte = await chatSchichtOuvrir(page, baustelle);
        if (!ouverte) { gesteErgebnis(o, g, "BLOCKED", { cartes }, `aucune carte de chat pour ${baustelleName(baustelle)} — dépend de la famille schicht (rz-el-schicht) posée ce jour`); continue; }
        await warten(900);
        const titreGroupe = await page.evaluate(() => { const b = document.querySelector(".cfh-titel b"); return b ? b.innerText.trim() : null; });
        o.mesure(`geste:${g.id}:titre_groupe`, titreGroupe);

        const { pills, cible } = await pilleCollegue(page, kollegeId);
        o.mesure(`geste:${g.id}:pastilles_equipe`, pills);
        const teamOk = !!cible;
        o.ok(teamOk, `${g.id} · ${maName(kollegeId)} apparaît dans l'équipe du fil (pastilles lues : ${JSON.stringify(pills)})`);
        if (!teamOk) { gesteErgebnis(o, g, "BLOCKED", { titreGroupe, pills }, `le coéquipier ${maName(kollegeId)} n'apparaît pas dans .chat-team-liste — le Kasten de ce jour ne porte peut-être pas encore cette équipe`); continue; }

        // ---------- 1. message de GROUPE ----------
        // 12.09.2026 — LE MESSAGE PORTE SA SIGNATURE, LA RECETTE PEUT SE RELIRE.
        // MESURE : le 06.10, ce geste a rendu FAIL, puis PASS, puis FAIL. Celui
        // du milieu porte la preuve complete — message poste et relu. Ce sont
        // les REJEUX qui echouent, et comme le dernier verdict l'emporte, un
        // geste reussi finit compte rouge. Le texte porte pourtant sa marque,
        // « [VT2609 <id du geste>] » : on la cherche AVANT d'ecrire. Un fil de
        // discussion accepte les repetitions — c'est precisement pourquoi rien
        // n'avertissait, et pourquoi la recette doit se souvenir elle-meme.
        const texteGroupe = `${marque(g)} Bonjour equipe, Schicht ${baustelleName(baustelle)} ${von || ""}-${bis || ""}. Merci de confirmer.`;
        const dejaGroupe = await attendreBulle(page, marque(g), { mine: true, sekunden: 2 });
        if (dejaGroupe.ok) o.mesure(`geste:${g.id}:groupe_deja_poste`, true);
        const posteGroupe = dejaGroupe.ok ? true : await chatEnvoyer(page, texteGroupe);
        const luGroupe = await attendreBulle(page, marque(g), { mine: true, sekunden: 15 });
        notes.push(`groupe envoyé=${posteGroupe} relu=${luGroupe.ok}`);
        o.ok(posteGroupe && luGroupe.ok, `${g.id} · le message de groupe se relit dans le fil (« ${texteGroupe.slice(0, 60)}… »)${luGroupe.ok ? "" : " — non relu"}`);
        await capture(page, `${g.id}-groupe`);

        // ---------- 2. message PRIVÉ ----------
        let clicPille = await chatPriveOuvrir(page, cible);
        // 11.09.2026 (LAUF 2) — LE FIL NE BASCULE PAS EN NEUF CENTS MILLISECONDES.
        // La pastille était bien cliquée, mais l'entête portait encore le titre du
        // GROUPE ; la recette envoyait alors dans le groupe, relisait sa propre
        // bulle de groupe (« relu=true ») et concluait FAIL sur l'envoi. On attend
        // que l'entête porte le NOM DU COÉQUIPIER, jusqu'à 25 s, et un entête qui
        // ne bascule pas est dit tel quel — jamais un envoi dans le mauvais fil.
        const nomKollege = maName(kollegeId);
        const ouvert = (t) => !!(t && (t.includes(kollegeId.toUpperCase()) || t.includes(nomKollege)));
        let titrePrive = null;
        // `oeffneDirekt` (MaChatSchichten.jsx l.109-125) part en RPC et ABANDONNE EN
        // SILENCE quand il échoue (console.warn, aucun message à l'écran) : le clic
        // reste sans effet visible. On lui laisse trois chances, huit secondes
        // chacune, avant de conclure — et on conclut alors sans rien envoyer.
        for (let essai = 0; essai < 3 && clicPille && !ouvert(titrePrive); essai++) {
          if (essai) { clicPille = await chatPriveOuvrir(page, cible); }
          for (let i = 0; i < 16; i++) {
            titrePrive = await page.evaluate(() => { const b = document.querySelector(".cfh-titel b"); return b ? b.innerText.trim() : null; });
            if (ouvert(titrePrive)) break;
            await warten(500);
          }
        }
        const ouvreDirect = !!(clicPille && ouvert(titrePrive));
        o.mesure(`geste:${g.id}:titre_prive`, { clic_pille: clicPille, titrePrive, attendu: nomKollege, ouvreDirect });
        if (!ouvreDirect) { gesteErgebnis(o, g, "BLOCKED", { titreGroupe, titrePrive, pills }, `le fil privé ne s'ouvre pas : après trois clics sur la pastille « ${cible} » et 24 s, l'entête porte encore « ${titrePrive || "—"} » au lieu de « ${nomKollege} » — l'app n'affiche aucun message (oeffneDirekt abandonne en silence, MaChatSchichten.jsx l.118-124)`); continue; }
        const texteInitial = `${marque(g)} Message prive : on se retrouve au meme point ?`;
        const dejaPrive = ouvreDirect && await attendreBulle(page, marque(g), { mine: true, sekunden: 2 });
        if (dejaPrive && dejaPrive.ok) o.mesure(`geste:${g.id}:prive_deja_poste`, true);
        const posteInitial = ouvreDirect && (dejaPrive && dejaPrive.ok ? true : await chatEnvoyer(page, texteInitial));
        const luInitial = ouvreDirect && await attendreBulle(page, marque(g), { mine: true, sekunden: 15 });
        notes.push(`prive ouvert=${ouvreDirect} envoyé=${!!posteInitial} relu=${!!(luInitial && luInitial.ok)}`);
        o.ok(!!(ouvreDirect && posteInitial && luInitial && luInitial.ok), `${g.id} · le fil privé s'ouvre avec ${maName(kollegeId)} et le premier message s'y relit${ouvreDirect ? "" : " — le fil privé ne s'est pas ouvert (pastille cliquée : « " + cible + " »)"}`);
        if (!ouvreDirect) { gesteErgebnis(o, g, "FAIL", { titreGroupe, titrePrive, pills }, "le fil privé ne s'ouvre pas depuis la pastille du coéquipier"); continue; }

        // ---------- 3. PIÈCE JOINTE ----------
        // 13.09.2026 — SEUL ACTE DE CETTE RECETTE SANS GARDE D'IDEMPOTENCE.
        // Les actes 1 et 2 sautent leur envoi quand la bulle du tour précédent
        // est là (`groupe_deja_poste`, `prive_deja_poste`) ; celui-ci renvoyait
        // la pièce jointe à CHAQUE rejeu, pendant que sa barrière relisait
        // l'ancienne bulle et rendait la main aussitôt. C'est ce vol non attendu
        // qui vidait le composeur sous l'acte 4. Il reçoit la même garde que ses
        // voisins, et sa barrière exige désormais une bulle DE PLUS.
        const marqueAnnexe = `${marque(g)} Photo`;
        const texteAnnexe = `${marqueAnnexe} pour ce chantier.`;
        const dejaAnnexe = await attendreBulle(page, marqueAnnexe, { mine: true, sekunden: 2 });
        const annexeDeja = !!(dejaAnnexe.ok && dejaAnnexe.bulle && dejaAnnexe.bulle.aPieceJointe);
        if (annexeDeja) o.mesure(`geste:${g.id}:annexe_deja_postee`, true);
        const avantAnnexe = compteBulles(dejaAnnexe.bulles, marqueAnnexe);
        const posteAnnexe = annexeDeja
          ? true
          : await chatEnvoyer(page, texteAnnexe, { pieceJointe: pngEcrire(g) });
        const luAnnexe = annexeDeja
          ? dejaAnnexe
          : await attendreBulle(page, marqueAnnexe, { mine: true, sekunden: 15, mindestens: avantAnnexe + 1 });
        const annexeVisible = !!(luAnnexe.ok && luAnnexe.bulle && luAnnexe.bulle.aPieceJointe);
        notes.push(`piece_jointe envoyee=${posteAnnexe} relue=${luAnnexe.ok} visible=${annexeVisible}`);
        o.ok(annexeVisible, `${g.id} · la pièce jointe se relit sur la bulle (« ${texteAnnexe} »)${luAnnexe.ok ? "" : " — bulle non relue"}${luAnnexe.ok && !annexeVisible ? " — bulle relue SANS marque de pièce jointe (.chat-anhang/.chat-datei)" : ""}`);
        await capture(page, `${g.id}-piece-jointe`);

        // ---------- 4. ÉDITION PUIS SUPPRESSION, SOUS 30 MINUTES ----------
        const texteAvant = `${marque(g)} Test correction : rendez-vous a 6h30`;
        const texteApres = `${marque(g)} Correction : rendez-vous a 6h00 (pas 6h30)`;
        const posteCorrigible = await chatEnvoyer(page, texteAvant);
        // 13.09.2026 — CE RESULTAT ETAIT CALCULE PUIS JETE. Quand l'envoi de la
        // bulle a corriger echoue, tout l'acte 4 s'effondre derriere lui et le
        // verdict accuse l'EDITION d'etre impossible, alors que c'est l'ENVOI qui
        // n'a pas eu lieu. On le mesure et on l'asserte, pour que le rouge nomme
        // le bon pas.
        o.mesure(`geste:${g.id}:envoi_bulle_a_corriger`, { poste: posteCorrigible, echec: chatEnvoyer.dernierEchec || null });
        o.ok(!!posteCorrigible, `${g.id} · la bulle a corriger est envoyee${posteCorrigible ? "" : " — non : " + JSON.stringify(chatEnvoyer.dernierEchec || {})}`);
        const luAvant = await attendreBulle(page, texteAvant, { mine: true, sekunden: 15 });
        const avantBoutons = luAvant.ok ? luAvant.bulle : null;
        o.mesure(`geste:${g.id}:avant_edition`, avantBoutons);
        o.ok(!!(luAvant.ok && avantBoutons && avantBoutons.editer && avantBoutons.supprimer), `${g.id} · la bulle fraîche offre ✎ et 🗑 (moins de 30 minutes)`);

        const ed = await editer(page, texteApres, texteAvant);   // la bulle A EDITER porte le texte AVANT correction
        let editOk = false, apresEdit = null;
        if (ed.ok) {
          await speichern(page);
          const concl = await editionConclusion(page);
          const relit = await attendreBulle(page, texteApres, { mine: true, sekunden: 12 });
          apresEdit = relit.bulle;
          editOk = concl.conclu && relit.ok && !!(relit.bulle && relit.bulle.bearbeite);
          notes.push(`edition conclu=${concl.conclu} relu=${relit.ok} bearbeite=${!!(relit.bulle && relit.bulle.bearbeite)}`);
        } else notes.push(`edition impossible : ${ed.grund}`);
        o.ok(editOk, `${g.id} · l'édition se relit (texte corrigé + marque « bearbeitet »)${ed.ok ? "" : " — " + ed.grund}`);
        await capture(page, `${g.id}-edite`);

        // 08.10.2026, audit lot 6 : « la dernière bulle mienne retirée »
        // pouvait être celle d'un tour précédent (l'en-tête de bulleParTexte le
        // dit : l'ordre par `ts` ne vaut rien quand l'horloge repart à la même
        // heure). On compte les bulles retirées AVANT, et on exige une de plus.
        const retireesAvant = (await bullesLire(page)).filter((b) => b.mine && b.geloescht).length;
        const supp = editOk ? await supprimer(page, texteApres) : { ok: false, grund: "édition non conclue, suppression non tentée" };   // apres edition, la bulle porte le texte APRES
        // 11.09.2026 (LAUF 2) — DIX SECONDES NE SUFFISENT PAS AU RETRAIT. La
        // suppression écrit la conversation PUIS state:eventlog (250 Ko) et son
        // archive ; la bulle ne porte « Gelöscht » qu'après. On attend le fait
        // jusqu'à 60 s (REZEPTE §7.14) au lieu de conclure au bout de dix.
        const relitSupp = supp.ok ? await (async () => {
          for (let i = 0; i < 120; i++) {
            const bulles = await bullesLire(page);
            const retirees = bulles.filter((b) => b.mine && b.geloescht);
            const encore = bulles.some((b) => b.mine && !b.geloescht && b.texte.includes(texteApres));
            if (retirees.length > retireesAvant && !encore) return { ok: true, bulle: retirees[retirees.length - 1], sekunden: i / 2, retireesAvant };
            await warten(500);
          }
          return { ok: false };
        })() : { ok: false };
        notes.push(`suppression ok=${supp.ok} relue=${relitSupp.ok}`);
        o.ok(!!(supp.ok && relitSupp.ok), `${g.id} · la suppression se relit (« Gelöscht »)${supp.ok ? "" : " — " + supp.grund}`);
        await capture(page, `${g.id}-supprime`);

        // ---------- 5. ÉDITION REFUSÉE AU-DELÀ DE 30 MINUTES ----------
        const texteChrono = `${marque(g)} Message chrono pour la regle des 30 minutes.`;
        await chatEnvoyer(page, texteChrono);
        const luChrono = await attendreBulle(page, texteChrono, { mine: true, sekunden: 15 });
        const avant30 = luChrono.bulle;
        o.mesure(`geste:${g.id}:avant_30min`, avant30);
        o.ok(!!(luChrono.ok && avant30 && avant30.editer), `${g.id} · le message chrono offre encore ✎ juste après l'envoi`);

        let refusTexte = null, refusTimeout = false;
        if (luChrono.ok && avant30 && avant30.editer) {
          const edChrono = await editer(page, texteChrono + " (tentative tardive)", texteChrono);
          if (edChrono.ok) {
            await avancerDe(page, 35);
            await speichern(page);
            const conclChrono = await editionConclusion(page, { sekunden: 8 });
            refusTexte = conclChrono.refus;
            refusTimeout = !!conclChrono.timeout;
            // Referme la boîte si elle traîne encore (elle ne doit rien avoir écrit).
            if (!conclChrono.conclu) await editAbbrechen(page);
          }
        }
        o.mesure(`geste:${g.id}:refus_tardif_texte`, { refusTexte, refusTimeout });

        // La preuve définitive : après rechargement (donc un VRAI nouveau
        // rendu), la bulle ne doit plus offrir ✎ ni 🗑.
        await page.reload({ waitUntil: "networkidle2" });
        await warten(1500);
        const d2 = await depart(page, o);
        let boutonsDisparus = false, apres30 = null;
        if (d2.ok) {
          await chatSchichtOuvrir(page, baustelle);
          await warten(900);
          const { cible: cible2 } = await pilleCollegue(page, kollegeId);
          if (cible2) {
            await chatPriveOuvrir(page, cible2);
            await warten(900);
            const bulles = await bullesLire(page);
            // 08.10.2026, audit lot 6 : la « dernière » bulle chrono pouvait
            // être celle d'un tour précédent, déjà vieille, sans ✎ depuis
            // longtemps : le vert ne disait rien de la bulle de ce tour. Toutes
            // les bulles chrono de ce geste doivent avoir perdu ✎ et 🗑.
            const chronos = bulles.filter((b) => b.mine && b.texte.includes(texteChrono));
            apres30 = chronos[chronos.length - 1] || null;
            boutonsDisparus = chronos.length > 0 && chronos.every((b) => !b.editer && !b.supprimer);
          }
        }
        o.mesure(`geste:${g.id}:apres_30min`, { d2ok: d2.ok, apres30 });
        o.ok(boutonsDisparus, `${g.id} · après rechargement et 35 minutes simulées, ✎/🗑 ont disparu de la bulle chrono (refus lu pendant la tentative : « ${refusTexte || "aucun — voir apres30"} »)`);
        await capture(page, `${g.id}-apres-30min`);

        const lu = {
          groupe: { titreGroupe, posteGroupe, luGroupe: luGroupe.bulle },
          prive: { titrePrive, posteInitial: !!posteInitial, luInitial: luInitial && luInitial.bulle },
          piece_jointe: { annexeVisible, bulle: luAnnexe.bulle },
          edition: { avantBoutons, apresEdit },
          suppression: { supp, relitSupp: relitSupp.bulle },
          refus_30min: { refusTexte, refusTimeout, boutonsDisparus, apres30 },
        };

        const toutOk = teamOk && posteGroupe && luGroupe.ok && ouvreDirect && !!posteInitial && !!(luInitial && luInitial.ok)
          && annexeVisible && editOk && !!(supp.ok && relitSupp.ok) && boutonsDisparus;
        if (toutOk) gesteErgebnis(o, g, "PASS", lu);
        else gesteErgebnis(o, g, "FAIL", lu, notes.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
