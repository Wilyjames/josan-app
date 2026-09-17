// ============================================================
//  BLOC BE · gf · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S45  chefin-aufgabe-pruefen  Alle Aufgaben › Aufgabe prüfen (abschließen ou renvoyer « unzureichend »)
//   S45  chefin-ziel-pruefen  Ziele › Ziel prüfen (jour/semaine)
//   S45  chefin-ueberwachung  Überwachung › radar des escalades
//   S45  chefin-schuldfrage  Notation & Stellungnahme › Schuldfrage entscheiden
//   S46  chefin-note-korrektur  Notation & Stellungnahme › Note corriger (retirer un point manuellement)
//   S46  chefin-vorschuss  Anträge › Vorschuss genehmigen / ablehnen
//   S46  chefin-fuel-annehmen  Kraftstoff › Anfrage freigeben (« Annehmen »)
//   S46  chefin-fuel-ablehnen  Kraftstoff › Anfrage ablehnen
//   S47  chefin-einsatzfreigabe-zurueck  Urlaub › Einsatz-Freigabe zurücknehmen
//   S47  chefin-nachtrag  Projekte › Nachtrag genehmigen / ablehnen
// ============================================================
//
//  CE QUI A ETE LU AVANT D ECRIRE (jamais devine) :
//    · koordination/components/TeamleiterBereich.jsx — AufgabeZeile (l.505-717),
//      aufgabeUnzureichendFrage (l.640), AlleAufgaben + sa barre de filtres
//      (l.723-930), ZielBlock et ZieleTab (l.967-1145), UeberwachungTab
//      (l.1193-1360), KoordCockpit et sa section ESKALATIONEN & RADAR (l.287-385).
//    · notation/components/StellungnahmeBereich.jsx — Formular (l.56-100),
//      SchuldZeile (l.263-390 : « ↺ Entscheidung zurücknehmen », motif Pflicht),
//      NotenPosten (l.425-476 : la ligne .noten-posten-z et son bouton ferme
//      sans motif), NOTEN-ÜBERSICHT (l.800-880) ; notation/logic.js SCHULD_WORT
//      et schuldStand (l.365-425), notationFuerMa (ordre des ereignisse) ;
//      notation/repository.js schuldEntscheiden (« offen » RETIRE le malus) et
//      bewertungHinzufuegen (le point neuf est AJOUTE en fin de tableau).
//    · antraege/components/SonstigeAntraegeBereich.jsx — AntragKarte (l.34-268),
//      `dateiGeprueft = !a.dateiId` (l.37), « ✓ Genehmigen » disabled (l.192),
//      `zurueckziehbar` qui couvre abgelehnt AUTANT que genehmigt (l.108).
//    · kraftstoff/components/LeitstandAnfragen.jsx — AnfrageKarte (l.52-400),
//      `.bst-ok` et `.bst-nein` tous deux disabled={!dateiGeprueft} (l.343-348),
//      DateiLink.jsx (`.kf-datei button.linkbtn`) et components/DateiVorschau.jsx
//      (l Échap qui referme l apercu) ;
//      KraftstoffLeitstand.jsx (l.70-82, les cinq onglets .seg2.wide).
//    · abwesenheit/components/AbwesenheitenView.jsx — EinsatzFreigaben (l.93-290).
//    · projekte/components/ProjekteBereich.jsx — cartes de projet (l.400-510),
//      section NACHTRÄGE (l.930-1032) ; projekte/nachtrag.js NACHTRAG_UEBERGANG.
//    · components/Bestaetigen.jsx et lib/frage.js — la boite de la maison :
//      `.modal.frage-box`, son champ `.frage-voll` et son `.m-actions .btn-prim`.
//    · legacy/App.jsx NAVG (l.2017-2062) — les groupes et entrees du menu.
//
//  DOCTRINE APPLIQUEE. On mesure l EFFET, jamais le clic : chaque geste qui
//  passe par une `frage()` confirme DANS la boite puis RELIT la ligne. Un
//  statut se lit dans sa pastille (`.kf-chip`, `.wchip`), jamais dans le
//  libelle d un bouton qui propose l action — « ✓ Abschließen (geprüft) » est
//  un bouton, « geprüft » est un etat. Les comparaisons de mot se font en
//  minuscules (le CSS met certaines pastilles en capitales) et les montants
//  passent par `hatBetrag` (espace insecable devant le €).
//
//  LES PRECONDITIONS SE FABRIQUENT, ELLES NE SE PRENNENT PAS. Quatre fonctions
//  de ce lot ne peuvent pas etre jouees sur le monde de la campagne sans le
//  detruire : on fabrique donc l objet a juger sous le compte de la
//  Geschaeftsfuehrung, avec un marqueur stable (`BE-GF2 · …`) qui rend le lot
//  REJOUABLE — un second lauf retrouve l objet du premier au lieu d en creer un
//  second (§7.17). Chaque fabrication est nommee dans `lu.vorbedingung`.
//
//  ET QUAND LA PRECONDITION NE PEUT PAS ETRE FABRIQUEE, LE GESTE REND BLOCKED
//  EN NOMMANT CE QUI MANQUE. Une recette a le droit de defaire CE QU ELLE A
//  FABRIQUE elle-meme, sous sa marque. Elle n a pas le droit de supprimer,
//  annuler, rouvrir ni ecraser un objet TROUVE dans le monde — ni pour jouer la
//  fonction, ni pour se donner de quoi la jouer, ni pour faire le menage. Le
//  staging porte quatorze jours de campagne VT2609 et l ordre du 13.09 est
//  « ne pas effacer les donnees de test » : un BLOCKED honnete vaut infiniment
//  mieux qu un vert paye par une donnee detruite.
//
//  DEUX GESTES DE CE LOT TOUCHENT LA NOTE D UN HOMME REEL (`chefin-schuldfrage`,
//  `chefin-note-korrektur`) : ils POSENT le point qu ils vont reprendre, et la
//  reprise est tentee sur TOUS les chemins de sortie, FAIL et timeouts compris.
//  Quand elle echoue malgre tout, le rapport ne se tait pas : `lu.rueckstand`
//  nomme en toutes lettres le point reste et la porte qui le retire. Aucun des
//  deux ne rend PASS sans ses DEUX lectures — la pose, puis le retour.
//
//  `lu.rueckstand` est renseigne par chaque geste qui laisse quelque chose
//  derriere lui, et vaut « aucun » quand la maison est rendue telle quelle.
// ============================================================
import {
  warten, klick, feld, baustelleName, eur, hatBetrag, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// ------------------------------------------------------------
//  Les outils de ce lot — ecrits ici parce qu ils n appartiennent qu a lui.
// ------------------------------------------------------------

/** Le marqueur des objets que ce lot fabrique pour avoir quelque chose a
 *  juger. Stable a dessein : rejouer le lot ne doit pas doubler les lignes. */
const MARKE = "BE-GF2";

/** Atteint un ecran par le menu lateral et laisse au magasin le temps de se
 *  peupler. Rend { ok, grund } tel que `naviZu` le donne. */
async function ecran(page, o, gruppe, eintrag, ruhe = 2500) {
  const r = await naviZu(page, o, gruppe, eintrag);
  if (r && r.ok) await warten(ruhe);
  return r || { ok: false, grund: "naviZu n'a rien rendu" };
}

/** Relit jusqu a ce que `pruefen` soit content, ou jusqu au plafond.
 *  Doctrine B : une ecriture peut mettre plusieurs secondes a se relire
 *  (REZEPTE §7.7) — on attend le FAIT, jamais une duree devinee. */
async function bis(lire, pruefen, sekunden = 15, pas = 500) {
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  let lu = null;
  for (;;) {
    lu = await lire();
    if (pruefen(lu)) return { ok: true, lu, wartete_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() >= fin) return { ok: false, lu, wartete_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Ce que la boite de la maison affiche, si elle est ouverte. */
const frageLesen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const ok = b.querySelector(".m-actions button.btn-prim");
  return {
    texte: (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 320),
    hatEingabe: !!b.querySelector(".frage-voll"),
    okFrei: !!ok && !ok.disabled,
  };
});

/** Attend la boite `frage()`, remplit son champ quand elle en a un
 *  (`eingabe.pflicht` ferme sinon le bouton), puis clique son bouton
 *  principal. Rend { ok, boite, grund } — `ok` faux si la boite ne s ouvre
 *  pas ou si son bouton reste ferme : un geste arrete sur une question ne
 *  rend ni erreur ni compte, c est le 10e faux vert de la maison. */
async function frageBeantworten(page, text = null, sekunden = 10) {
  const auf = await bis(() => frageLesen(page), (b) => !!b, sekunden, 300);
  if (!auf.ok) return { ok: false, grund: "la boite de confirmation (.frage-box) ne s'est pas ouverte", boite: null };
  if (auf.lu.hatEingabe) {
    const pose = await page.evaluate((t) => {
      const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
      const el = b && b.querySelector(".frage-voll");
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus(); setter.call(el, String(t == null ? "" : t));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, text == null ? "" : text);
    if (!pose) return { ok: false, grund: "le champ .frage-voll de la boite est introuvable", boite: auf.lu };
    await warten(300);
  }
  const frei = await bis(() => frageLesen(page), (b) => b && b.okFrei, 6, 300);
  if (!frei.ok) {
    return { ok: false, boite: frei.lu,
      grund: `le bouton principal de la boite reste ferme (champ obligatoire vide ?) — « ${(frei.lu && frei.lu.texte) || ""} »` };
  }
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".frage-box");
    const el = b && b.querySelector(".m-actions button.btn-prim");
    if (!el || el.disabled) return false;
    el.click(); return true;
  });
  if (!clic) return { ok: false, boite: frei.lu, grund: "le bouton principal de la boite n'a pas pu etre clique" };
  // La boite doit AVOIR DISPARU : tant qu'elle est la, rien n'est parti.
  const zu = await bis(() => frageLesen(page), (b) => !b, 10, 300);
  return { ok: true, boite: auf.lu, geschlossen: zu.ok };
}

/** Le texte du dernier toast, quand il y en a un (le refus d une porte y
 *  arrive mot pour mot : c est lui qui nomme un Monatssperre). */
const toastLesen = (page) => page.evaluate(() => {
  const t = [...document.querySelectorAll(".toast, .toasts > *, [class*='toast']")]
    .filter((x) => x.getBoundingClientRect().height > 0);
  const el = t[t.length - 1];
  return el ? (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) : null;
});

/** Clique, DANS la carte qui porte TOUS les fragments de `marke`, le premier
 *  bouton dont le texte contient `wort` (comparaison sans casse ni
 *  ponctuation). On vise la FEUILLE : un `button`, jamais son emballage.
 *
 *  `marke` accepte une LISTE parce qu un seul fragment ne designe pas toujours
 *  une carte : le Leitstand Kraftstoff porte trois demandes du meme homme sur
 *  la meme Baustelle. On nomme alors deux faits stables — le nom et l heure de
 *  depot — plutot qu un prefixe de texte qui change des que le statut change. */
const knopfInKarte = (page, { karteSel, marke, wort, btnSel = "button" }) => page.evaluate(
  ({ karteSel, marke, wort, btnSel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();
    const teile = [].concat(marke).filter(Boolean).map(String);
    const karte = [...document.querySelectorAll(karteSel)].find((c) => teile.every((t) => n(c.innerText).includes(t)));
    if (!karte) return { ok: false, grund: "carte absente" };
    const btns = [...karte.querySelectorAll(btnSel)]
      .filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true");
    const el = btns.find((b) => nb(b.innerText).includes(nb(wort)));
    if (!el) return { ok: false, grund: "bouton absent ou desactive", boutons: btns.map((b) => n(b.innerText)).slice(0, 14) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return { ok: true };
  }, { karteSel, marke, wort, btnSel });

/** Pose une valeur dans un champ situe DANS la carte qui porte `marke`
 *  (meme regle de designation que `knopfInKarte`). */
const feldInKarte = (page, { karteSel, marke, feldSel, wert, nth = 0 }) => page.evaluate(
  ({ karteSel, marke, feldSel, wert, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const teile = [].concat(marke).filter(Boolean).map(String);
    const karte = [...document.querySelectorAll(karteSel)].find((c) => teile.every((t) => n(c.innerText).includes(t)));
    if (!karte) return { ok: false, grund: "carte absente" };
    const el = [...karte.querySelectorAll(feldSel)].filter((x) => x.getBoundingClientRect().width > 0)[nth];
    if (!el) return { ok: false, grund: `champ « ${feldSel} » absent de la carte` };
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
      : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { karteSel, marke, feldSel, wert, nth });

/** La premiere Baustelle du monde — son nom d affichage, jamais ecrit en dur. */
const B01 = baustelleName((DATENSATZ.baustellen || [{ key: "B01" }])[0].key);

// ============================================================
//  LA TABLE DES GESTES. L ORDRE COMPTE : ce qui CREE precede ce qui JUGE.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S45 · Alle Aufgaben › Aufgabe prüfen.
  //
  //  La fiche nomme DEUX issues sur une tache rendue « erledigt » :
  //  `unzureichend` (elle repart chez le porteur AVEC ce qui manque) et
  //  `geprueft` (elle se ferme, terminal). Les deux se jouent sur le MEME
  //  objet, dans cet ordre, parce que « unzureichend » compte encore comme
  //  ouverte (istOffen) et garde donc son bouton d Endabnahme.
  //
  //  PRECONDITION FABRIQUEE A L ECRAN : la Geschaeftsfuehrung se donne une
  //  tache par « ＋ Aufgabe zuweisen » puis la declare « ✓ Erledigt » — le pas
  //  du porteur, joue ici faute d une session d Abteilung. On ne touche AUCUNE
  //  tache du monde : une Endabnahme posee sur la tache d autrui la fermerait
  //  pour de bon.
  // ------------------------------------------------------------
  "chefin-aufgabe-pruefen": async (page, o, g) => {
    const titel = `${MARKE} · Aufgabe prüfen`;
    const nachbesserung = "Der Nachweis der Prüfung fehlt noch — bitte ergänzen (BE-Lauf).";
    const nav = await ecran(page, o, "KOORDINATION", "Alle Aufgaben");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Alle Aufgaben » (todosall) inatteignable : ${nav.grund}` };

    // La barre de filtres porte une recherche libre sur le titre : on ne lit
    // jamais « la premiere ligne de la liste », on lit LA NOTRE.
    await feld(page, "Suche", titel);
    await warten(1200);

    const zeileLesen = () => page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n(x.innerText).includes(titel));
      if (!z) return { da: false, zeilen: [...document.querySelectorAll(".taa-zeile")].map((x) => n(x.innerText).slice(0, 80)).slice(0, 6) };
      const chip = z.querySelector(".w150.dchip .wchip");
      const pruef = z.querySelector(".taa-marken .kf-chip.gruen");
      const hint = z.querySelector(".hint.orange");
      return {
        da: true,
        status: chip ? n(chip.innerText) : null,
        pruefer: pruef ? n(pruef.innerText) : null,
        nachzubessern: hint ? n(hint.innerText) : null,
        texte: n(z.innerText).slice(0, 320),
        boutons: [...z.querySelectorAll(".taa-akt button")].map((b) => n(b.innerText)).filter(Boolean).slice(0, 12),
      };
    }, titel);

    let lu = await zeileLesen();
    const vorbedingung = [];

    // Rejouable : si la tache du lot precedent est deja « geprüft », le fait
    // est acquis et on ne repose rien (§7.17 — on ne repose jamais ce qui est la).
    if (lu.da && String(lu.status || "").toLowerCase() === "geprüft") {
      return { statut: "PASS", lu: { ...lu, vorbedingung: "la tache du lot existait deja, close au lauf precedent" } };
    }

    // ① La tache — creee si elle manque.
    if (!lu.da) {
      if (!await klick(page, "Aufgabe zuweisen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Aufgabe zuweisen » est absent de l'en-tete d'ALLE AUFGABEN : aucune tache ne peut etre fabriquee pour la Prüfung" };
      }
      await warten(900);
      const abt = await page.evaluate(() => {
        const f = document.querySelector(".taa-form");
        const s = f && f.querySelector("select");
        if (!s) return null;
        const opt = [...s.options].find((x) => x.value);
        if (!opt) return null;
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(s, opt.value);
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return opt.text;
      });
      if (!abt) return { statut: "BLOCKED", lu, grund: "le formulaire « Aufgabe zuweisen » n'offre aucune Abteilung (select vide)" };
      await feld(page, "Titel", titel);
      await warten(200);
      if (!await klick(page, "Zuweisen", { tag: ".taa-form-akt button" })) {
        return { statut: "FAIL", lu: { abteilung: abt }, grund: "le bouton « Zuweisen » du formulaire est introuvable ou desactive" };
      }
      const erschien = await bis(zeileLesen, (x) => x.da, 20);
      if (!erschien.ok) {
        return { statut: "FAIL", lu: erschien.lu, grund: `la tache « ${titel} » ne se relit pas dans ALLE AUFGABEN 20 s apres « Zuweisen »` };
      }
      lu = erschien.lu;
      vorbedingung.push(`Aufgabe fabriquee a l'ecran (Abteilung « ${abt} »)`);
    }

    // ② La Rückmeldung du porteur : « ✓ Erledigt ». C'est elle qui ouvre les
    //    deux issues de la Prüfung — sans elle, aucun des deux boutons n'existe.
    if (String(lu.status || "").toLowerCase() !== "erledigt"
      && String(lu.status || "").toLowerCase() !== "unzureichend") {
      const r = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Erledigt" });
      if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ✓ Erledigt » manque sur la ligne (${r.grund}) : la Prüfung n'a rien a juger` };
      const nach = await bis(zeileLesen, (x) => x.da && String(x.status || "").toLowerCase() === "erledigt", 20);
      if (!nach.ok) return { statut: "FAIL", lu: nach.lu, grund: "la pastille de la ligne ne passe pas a « erledigt » (20 s accordees)" };
      lu = nach.lu;
      vorbedingung.push("Rückmeldung du porteur posee a l'ecran (« ✓ Erledigt »)");
    }

    // ③ PREMIERE ISSUE — « ↩ Unzureichend » : la boite EXIGE le texte de ce
    //    qui manque (`aufgabeUnzureichendFrage`, eingabe.pflicht).
    const lu0 = lu;
    if (String(lu.status || "").toLowerCase() !== "unzureichend") {
      const r = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Unzureichend" });
      if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ↩ Unzureichend » manque sur une tache « erledigt » (${r.grund})` };
      const b = await frageBeantworten(page, nachbesserung);
      if (!b.ok) return { statut: "FAIL", lu: { vorher: lu0, boite: b.boite }, grund: `renvoi « unzureichend » : ${b.grund}` };
      const nach = await bis(zeileLesen,
        (x) => x.da && String(x.status || "").toLowerCase() === "unzureichend" && String(x.nachzubessern || "").includes(nachbesserung.slice(0, 24)),
        20);
      if (!nach.ok) {
        return { statut: "FAIL", lu: nach.lu, grund: "la ligne ne relit ni la pastille « unzureichend » ni la ligne « ↩ Nachzubessern: … » (20 s accordees)" };
      }
      lu = nach.lu;
    }
    const luUnzureichend = lu;

    // ④ SECONDE ISSUE — « ✓ Abschließen (geprüft) » : terminal, pastille verte,
    //    et le jeton du verificateur (🔎 geprüftVon) que la ligne pose alors.
    const r2 = await knopfInKarte(page, { karteSel: ".taa-zeile", marke: titel, wort: "Abschließen" });
    if (!r2.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r2 }, grund: `le bouton « ✓ Abschließen (geprüft) » manque sur la tache rendue (${r2.grund})` };
    const nach2 = await bis(zeileLesen, (x) => x.da && String(x.status || "").toLowerCase() === "geprüft", 20);
    if (!nach2.ok) {
      return { statut: "FAIL", lu: { unzureichend: luUnzureichend, danach: nach2.lu }, grund: "la pastille de la ligne ne passe pas a « geprüft » (20 s accordees)" };
    }
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        rueckstand: `une Aufgabe « ${titel} », close (geprüft), reste dans ALLE AUFGABEN`,
        aufgabe: titel,
        issue_1_unzureichend: { status: luUnzureichend.status, nachzubessern: luUnzureichend.nachzubessern },
        issue_2_geprueft: { status: nach2.lu.status, pruefer_chip: nach2.lu.pruefer, texte: nach2.lu.texte },
        wartete_s: nach2.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Ziele › Ziel prüfen (jour/semaine).
  //
  //  ZIEL_URTEIL porte quatre mots ; la fiche en nomme deux — « erreicht » et
  //  « verfehlt ». On joue les DEUX sur le meme Tagesziel, en finissant sur
  //  « erreicht » (l ecran ecrit alors « ✓ erreicht am <jour> », la preuve
  //  demandee par S74). Le Ziel du jour se fabrique ici : `zieleDerPeriode`
  //  ne rend que les objectifs de l horloge courante (07.10.2026), et aucun
  //  objectif du monde ne porte cette date.
  // ------------------------------------------------------------
  "chefin-ziel-pruefen": async (page, o, g) => {
    const titel = `${MARKE} · Ziel prüfen`;
    const nav = await ecran(page, o, "KOORDINATION", "Ziele");
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Ziele » inatteignable : ${nav.grund}` };

    const zielLesen = () => page.evaluate((titel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(titel));
      if (!k) return { da: false, bloecke: [...document.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 6) };
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      return {
        da: true,
        status: chips.length ? n(chips[chips.length - 1].innerText) : null,
        zeile: n(k.innerText).slice(0, 260),
        erreichtAm: /erreicht am/i.test(n(k.innerText)) ? n(k.innerText).split(/erreicht am/i)[1].trim().slice(0, 14) : null,
        boutons: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter(Boolean),
      };
    }, titel);

    let lu = await zielLesen();
    const vorbedingung = [];

    if (!lu.da) {
      if (!await klick(page, "Ziel anlegen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Ziel anlegen » est absent de l'en-tete « ZIELE — TAG & WOCHE »" };
      }
      await warten(900);
      // Periode « Tag » et Datum du jour sont les valeurs de depart du
      // formulaire (LEER_ZIEL) : on ne pose que le titre.
      await feld(page, "Titel", titel);
      await warten(200);
      if (!await klick(page, "Speichern", { tag: ".koo-form button" })) {
        return { statut: "FAIL", lu, grund: "le bouton « Speichern » du formulaire de Ziel est introuvable" };
      }
      const erschien = await bis(zielLesen, (x) => x.da, 20);
      if (!erschien.ok) return { statut: "FAIL", lu: erschien.lu, grund: `le Ziel « ${titel} » ne se relit pas dans TAGESZIELE HEUTE 20 s apres « Speichern »` };
      lu = erschien.lu;
      vorbedingung.push("Tagesziel du 07.10 fabrique a l'ecran");
    }

    // ① « ✗ verfehlt » — le premier des deux jugements.
    const r1 = await knopfInKarte(page, { karteSel: ".kf-item", marke: titel, wort: "verfehlt" });
    if (!r1.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r1 }, grund: `le bouton « ✗ verfehlt » manque sur la ligne du Ziel (${r1.grund})` };
    const nach1 = await bis(zielLesen, (x) => x.da && String(x.status || "").toLowerCase() === "verfehlt", 20);
    if (!nach1.ok) return { statut: "FAIL", lu: nach1.lu, grund: "la pastille du Ziel ne passe pas a « verfehlt » (20 s accordees)" };

    // ② « ✓ erreicht » — le second, et l'etat dans lequel le Ziel reste.
    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke: titel, wort: "erreicht" });
    if (!r2.ok) return { statut: "FAIL", lu: { verfehlt: nach1.lu, clic: r2 }, grund: `le bouton « ✓ erreicht » manque apres un « verfehlt » (${r2.grund})` };
    const nach2 = await bis(zielLesen, (x) => x.da && String(x.status || "").toLowerCase() === "erreicht", 20);
    if (!nach2.ok) return { statut: "FAIL", lu: { verfehlt: nach1.lu, danach: nach2.lu }, grund: "la pastille du Ziel ne passe pas a « erreicht » (20 s accordees)" };

    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        rueckstand: `un Tagesziel « ${titel} » du 07.10, « erreicht », reste dans TAGESZIELE HEUTE`,
        ziel: titel,
        urteil_1_verfehlt: nach1.lu.status,
        urteil_2_erreicht: nach2.lu.status,
        erreicht_am: nach2.lu.erreichtAm,
        zeile: nach2.lu.zeile,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Überwachung › radar des escalades. LECTURE PURE.
  //
  //  DEFAUT DE DOCUMENT, PAS D APPLICATION (consigne dans le rapport) : la
  //  fiche range le radar sous « Überwachung », et `eskalationen()`
  //  (koordination/logic.js:952-1013) n est rendu que par `KoordCockpit`,
  //  c est-a-dire sous l entree « Koordination ». On relit donc les DEUX
  //  ecrans : les deux tableaux de l Überwachung, puis la section
  //  « ESKALATIONEN & RADAR » du cockpit, qui est l objet de la fiche.
  // ------------------------------------------------------------
  "chefin-ueberwachung": async (page, o, g) => {
    const navU = await ecran(page, o, "KOORDINATION", "Überwachung");
    if (!navU.ok) return { statut: "BLOCKED", lu: navU, grund: `ecran « Überwachung » (ueberwachung) inatteignable : ${navU.grund}` };

    const ueberwachung = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const titre = (s) => n(((s.querySelector(".sec-t") || {}).innerText) || "");
      const abt = secs.find((s) => /ÜBERWACHUNG — ALLE ABTEILUNGEN/i.test(titre(s)));
      const zug = secs.find((s) => /ÜBERWACHUNG — ZUGEWIESENE AUFGABEN/i.test(titre(s)));
      const zeilen = abt ? [...abt.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText))) : null;
      return {
        titel_abteilungen: abt ? titre(abt) : null,
        spalten: abt ? [...abt.querySelectorAll("thead th")].map((th) => n(th.innerText)) : null,
        zeilen: zeilen ? zeilen.slice(0, 16) : null,
        leer_abteilungen: abt ? /Noch keine Aufgaben in den Abteilungen/i.test(n(abt.innerText)) : null,
        titel_zugewiesen: zug ? titre(zug) : null,
        zugewiesene: zug ? [...zug.querySelectorAll(".kf-liste .kf-item")].map((k) => n(k.innerText).slice(0, 140)).slice(0, 8) : null,
        leer_zugewiesen: zug ? /Keine zugewiesenen Aufgaben/i.test(n(zug.innerText)) : null,
      };
    });
    if (!ueberwachung.titel_abteilungen && !ueberwachung.titel_zugewiesen) {
      return { statut: "FAIL", lu: ueberwachung, grund: "l'ecran Überwachung est atteint mais ne rend aucune de ses deux sections (ALLE ABTEILUNGEN / ZUGEWIESENE AUFGABEN)" };
    }

    // Le RADAR lui-meme — la section que `eskalationen()` construit.
    const navK = await ecran(page, o, "KOORDINATION", "Koordination");
    if (!navK.ok) {
      return { statut: "BLOCKED", lu: { ueberwachung, navK },
        grund: `les deux tableaux de l'Überwachung sont relus, mais l'ecran « Koordination » — le SEUL qui rende « ESKALATIONEN & RADAR » (eskalationen(), logic.js:952-1013) — est inatteignable : ${navK.grund}` };
    }
    const radar = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const titre = (s) => n(((s.querySelector(".sec-t") || {}).innerText) || "");
      const r = secs.find((s) => /ESKALATIONEN/i.test(titre(s)));
      if (!r) return { da: false, sektionen: secs.map(titre).slice(0, 8) };
      const lignes = [...r.querySelectorAll(".esk-liste .kf-item")].map((k) => ({
        text: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
        schwere: (k.className.match(/\b(rot|orange|gruen|grau|blau)\b/) || [null])[0],
        objekte: n((k.querySelector(".kf-item-g") || {}).innerText || "") || null,
        oeffnen: !!k.querySelector(".kf-item-h button"),
      }));
      const lage = secs.find((s) => /KOORDINATION — LAGE HEUTE/i.test(titre(s)));
      return {
        da: true,
        titel: titre(r),
        anzahl: lignes.length,
        zeilen: lignes.slice(0, 12),
        nichts_offen: /Keine Eskalation/i.test(n(r.innerText)),
        lage: lage ? n(lage.innerText).slice(0, 260) : null,
      };
    });
    if (!radar.da) {
      return { statut: "FAIL", lu: { ueberwachung, radar },
        grund: "l'ecran Koordination est atteint mais ne rend aucune section « ESKALATIONEN & RADAR »" };
    }
    return {
      statut: "PASS",
      lu: {
        bemerkung: "la fiche range le radar sous « Überwachung » ; l'application le rend sous « Koordination » (KoordCockpit). Les deux ecrans sont relus.",
        ueberwachung,
        radar,
      },
    };
  },

  // ------------------------------------------------------------
  //  S45 · Notation & Stellungnahme › Schuldfrage entscheiden.
  //
  //  « Verschuldet » EXIGE son motif (le bouton reste ferme sans lui) et pose
  //  un malus UNE fois pour toutes.
  //
  //  L AFFAIRE EST FABRIQUEE, MAIS L HOMME EST REEL. Le selecteur
  //  `.st-verursacher` ne liste que les Mitarbeiter VIVANTS de la campagne :
  //  nommer le premier et le declarer fautif pose `verursacherEreignis` (≈ −5)
  //  sur SA note interne, affiche le signalement partout ou la Disposition le
  //  planifie (`maStellungnahmeHinweise`) et nourrit son Dashboard. Le malus ne
  //  frappe pas l affaire, il frappe l homme.
  //
  //  LA DECISION SE MESURE, PUIS SE REPREND — ET LA REPRISE EST TENTEE QUEL QUE
  //  SOIT LE VERDICT. « ↺ Entscheidung zurücknehmen » (StellungnahmeBereich.jsx
  //  l.337-350) exige son motif et RETIRE l evenement de note
  //  (repository `schuldEntscheiden`, entscheidung « offen » : le malus de cette
  //  decision est filtre hors de `bewertungEreignisse`, aucun nouveau n est
  //  pose). Le PASS porte les DEUX lectures : la pastille « Verschulden
  //  festgestellt » avec son malus, puis le retour a « Schuldfrage offen » sans
  //  jeton negatif. Si la reprise echoue, le lot ne rend PAS la main en vert :
  //  il rend FAIL et NOMME le malus reste sur l homme.
  // ------------------------------------------------------------
  "chefin-schuldfrage": async (page, o, g) => {
    const betreff = `${MARKE} · Schuldfrage`;
    const begruendung = "BE-Lauf 07.10 — Verschulden zur Prüfung der Funktion festgestellt.";
    const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Notation & Stellungnahme » inatteignable : ${nav.grund}` };

    const affaireLesen = () => page.evaluate((betreff) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n(x.innerText).includes(betreff));
      if (!k) return { da: false };
      const zeile = k.querySelector(".st-schuld");
      const chips = zeile ? [...zeile.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)) : [];
      return {
        da: true,
        kopf: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
        name: zeile ? n((zeile.querySelector("b") || {}).innerText || "") : null,
        chips,
        schuldwort: chips[0] || null,
        zeile: zeile ? n(zeile.innerText).slice(0, 300) : null,
        boutons: zeile ? [...zeile.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean) : [],
      };
    }, betreff);

    let lu = await affaireLesen();
    const vorbedingung = [];

    /** La reprise de la decision — le geste qui rend ses points a l'homme.
     *  `ok` faux dit que le malus EST RESTE. Elle est appelee aussi bien apres
     *  une mesure reussie qu'apres un echec : une sonde qui pose un malus sur
     *  un homme reel ne rend jamais la main sans l'avoir retire, ou sans le
     *  dire en clair. */
    const zuruecknehmen = async () => {
      const jetzt = await affaireLesen();
      if (!jetzt.da) return { ok: false, grund: "l'affaire a disparu de STELLUNGNAHMEN : la reprise n'a plus de porte", lu: jetzt };
      if (String(jetzt.schuldwort || "").toLowerCase().includes("offen")) {
        return { ok: true, noetig: false, grund: "rien a reprendre : la question est deja ouverte", lu: jetzt };
      }
      const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Entscheidung zurücknehmen" });
      if (!r.ok) return { ok: false, grund: `le bouton « ↺ Entscheidung zurücknehmen » manque sur l'affaire (${r.grund})`, lu: jetzt };
      const b = await frageBeantworten(page, "BE-Lauf 07.10 — Prüfung der Funktion beendet, die Feststellung wird zurückgenommen.");
      if (!b.ok) return { ok: false, grund: `« Entscheidung zur Schuldfrage zurücknehmen? » : ${b.grund}`, lu: jetzt };
      // Deux faits, pas un : le mot revient a « offen » ET le jeton du malus
      // a disparu de la ligne (l'evenement de note a ete retire, pas masque).
      const zurueck = await bis(affaireLesen,
        (x) => x.da && String(x.schuldwort || "").toLowerCase().includes("offen")
          && !(x.chips || []).some((c) => /^[-−–]\d/.test(c)), 25);
      if (!zurueck.ok) {
        const toast = await toastLesen(page);
        return { ok: false, lu: zurueck.lu, toast,
          grund: `la ligne ne revient pas a « Schuldfrage offen » sans jeton negatif (25 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
      }
      return { ok: true, noetig: true, lu: zurueck.lu, wartete_s: zurueck.wartete_s };
    };

    // ① L affaire — creee si elle manque, avec UN Mitarbeiter nomme.
    if (!lu.da) {
      if (!await klick(page, "Erfassen", { tag: "button" })) {
        return { statut: "BLOCKED", lu, grund: "le bouton « ＋ Erfassen » est absent de l'en-tete STELLUNGNAHMEN : aucune affaire ne peut etre fabriquee" };
      }
      await warten(900);
      const f = await page.evaluate(({ betreff, baustelle }) => {
        const form = document.querySelector(".st-formular");
        if (!form) return { ok: false, grund: "le formulaire .st-formular ne s'est pas ouvert" };
        const setI = (el, v) => {
          const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const inputs = [...form.querySelectorAll(".fp-form input.inp")];
        if (inputs.length < 2) return { ok: false, grund: "le formulaire ne porte pas ses deux champs (Baustelle, Betreff)" };
        setI(inputs[0], baustelle);
        setI(inputs[1], betreff);
        const ta = form.querySelector(".fp-form textarea.inp");
        if (ta) setI(ta, "BE-Lauf 07.10 — Vorfall zur Prüfung der Schuldfrage.");
        const sel = form.querySelector(".st-verursacher select");
        if (!sel) return { ok: false, grund: "le selecteur des Mitarbeiter nommes est absent" };
        const opt = [...sel.options].find((x) => x.value);
        if (!opt) return { ok: false, grund: "aucun Mitarbeiter a nommer dans le selecteur" };
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, mitarbeiter: opt.text };
      }, { betreff, baustelle: B01 });
      if (!f.ok) return { statut: "BLOCKED", lu, grund: `fabrication de l'affaire impossible : ${f.grund}` };
      await warten(400);
      if (!await klick(page, "Speichern", { tag: ".st-formular button" })) {
        return { statut: "FAIL", lu: f, grund: "le bouton « Speichern » du formulaire de Stellungnahme est introuvable" };
      }
      const erschien = await bis(affaireLesen, (x) => x.da, 20);
      if (!erschien.ok) return { statut: "FAIL", lu: erschien.lu, grund: `l'affaire « ${betreff} » ne se relit pas dans STELLUNGNAHMEN 20 s apres « Speichern »` };
      lu = erschien.lu;
      vorbedingung.push(`Stellungnahme fabriquee a l'ecran, ${f.mitarbeiter} nomme`);
    }

    // ② UN LAUF PRECEDENT A PU LAISSER SA DECISION. L'affaire porte notre
    //    marque : la reprendre, c'est defaire ce que le lot a fabrique, jamais
    //    une decision du monde. Sans cela le geste n'aurait rien a trancher.
    if (!String(lu.schuldwort || "").toLowerCase().includes("offen")) {
      const alt = await zuruecknehmen();
      if (!alt.ok) {
        return { statut: "BLOCKED", lu: { ...lu, ruecknahme: alt },
          grund: `l'affaire du lot porte encore la decision d'un lauf precedent et ne se rouvre pas : ${alt.grund}` };
      }
      if (alt.noetig) vorbedingung.push("decision du lauf precedent reprise (l'affaire porte la marque du lot)");
      lu = alt.lu;
    }
    const standVorher = { schuldwort: lu.schuldwort, chips: lu.chips };

    // ③ « ⚖ Schuldfrage entscheiden » ouvre le champ du motif ; sans motif le
    //    bouton « ⚠ Verschulden festgestellt » RESTE FERME (n°203).
    const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Schuldfrage entscheiden" });
    if (!r.ok) return { statut: "BLOCKED", lu: { ...lu, clic: r }, grund: `le bouton « ⚖ Schuldfrage entscheiden » manque sur l'affaire (${r.grund})` };
    await warten(500);
    const pose = await feldInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, feldSel: ".st-schuld input.inp", wert: begruendung });
    if (!pose.ok) return { statut: "FAIL", lu: { ...lu, champ: pose }, grund: `le champ « Begründung » de la Schuldfrage ne s'est pas ouvert : ${pose.grund}` };
    await warten(300);
    const r2 = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke: betreff, wort: "Verschulden festgestellt" });
    if (!r2.ok) {
      // Le clic n'est pas parti : rien n'a ete pose, rien n'est a reprendre —
      // on le VERIFIE quand meme avant de rendre la main.
      const sauber = await zuruecknehmen();
      return { statut: "FAIL", lu: { ...lu, clic: r2, ruecknahme: sauber },
        grund: `le bouton « ⚠ Verschulden festgestellt » est absent ou ferme alors que le motif est saisi (${r2.grund})` };
    }

    // ④ PREMIERE LECTURE : la pastille de la ligne dit « Verschulden
    //    festgestellt », et le malus du bareme se lit a cote, en rouge.
    const nach = await bis(affaireLesen,
      (x) => x.da && String(x.schuldwort || "").toLowerCase().includes("verschulden festgestellt")
        && !String(x.schuldwort || "").toLowerCase().includes("kein"), 25);
    const malus = (nach.lu && (nach.lu.chips || []).find((c) => /^[-−–]\d/.test(c))) || null;

    // ⑤ SECONDE LECTURE, ET LA MAISON RENDUE. La reprise est tentee dans les
    //    DEUX cas : un timeout de relecture ne prouve pas que le malus n'a pas
    //    ete ecrit.
    let zurueck = await zuruecknehmen();
    if (!nach.ok && zurueck.noetig === false) {
      // La relecture a echoue et la ligne se dit « offen » : l'ecriture a-t-elle
      // atterri EN RETARD ? On laisse cinq secondes de plus avant de jurer que
      // rien n'est reste sur la note d'un homme.
      await warten(5000);
      zurueck = await zuruecknehmen();
    }

    if (!nach.ok) {
      const toast = await toastLesen(page);
      return { statut: "FAIL",
        lu: { ...nach.lu, toast, ruecknahme: zurueck,
          rueckstand: !zurueck.ok
            ? `⚠ LE MALUS EST RESTE sur la note INTERNE de ${lu.name || "l'homme nomme"} — a reprendre au pupitre par « ↺ Entscheidung zurücknehmen » sur « ${betreff} » : ${zurueck.grund}`
            : (zurueck.noetig
              ? "la decision avait bien ete posee, en retard ; elle a ete reprise et la note est revenue ou elle etait"
              : "aucune decision ne se lit sur la ligne, meme cinq secondes plus tard : rien ne semble avoir ete ecrit sur la note") },
        grund: `la ligne ne relit pas « Verschulden festgestellt » (25 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
    }
    if (!zurueck.ok) {
      return { statut: "FAIL",
        lu: { affaire: betreff, mitarbeiter: nach.lu.name, schuldwort: nach.lu.schuldwort, malus_chip: malus,
          ruecknahme: zurueck,
          rueckstand: `⚠ LE MALUS ${malus || "du bareme"} EST RESTE sur la note INTERNE de ${nach.lu.name} — a reprendre au pupitre par « ↺ Entscheidung zurücknehmen » sur « ${betreff} »` },
        grund: `la decision se lit bien, mais elle ne se REPREND pas : ${zurueck.grund}` };
    }
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune",
        // La maison est rendue : le malus a ete retire, la note de l'homme est
        // revenue ou elle etait. Reste la Stellungnahme que le lot a FABRIQUEE,
        // marquee, et que le lauf suivant reprendra au lieu d'en creer une
        // seconde.
        rueckstand: `une Stellungnahme « ${betreff} », question ouverte et sans malus, reste dans STELLUNGNAHMEN ; ${nach.lu.name} ne porte aucun point de ce lot`,
        affaire: betreff,
        mitarbeiter: nach.lu.name,
        stand_vorher: standVorher.schuldwort,
        urteil_1_verschuldet: nach.lu.schuldwort,
        malus_chip: malus,
        begruendung_relue: String(nach.lu.zeile || "").includes(begruendung.slice(0, 24)),
        urteil_2_zurueckgenommen: zurueck.lu.schuldwort,
        chips_nachher: zurueck.lu.chips,
        zeile: zurueck.lu.zeile,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Notation & Stellungnahme › Note corriger (retirer un point).
  //
  //  `NotenPosten` ne rend son « ✎ Bearbeiten » que pour un role habilite
  //  (darfNoteKorrigieren) ET pour un Mitarbeiter qui porte DEJA des
  //  evenements de note. Le geste POSE donc d abord son propre point (un des
  //  boutons `objektivAktionen` de la carte), puis le REPREND avec son motif.
  //
  //  LE POINT EST POSE SUR UN HOMME REEL — la carte vient de NOTEN-ÜBERSICHT,
  //  qui ne liste que les Mitarbeiter de la campagne. Deux consequences, et
  //  elles commandent tout ce qui suit.
  //
  //  ① ON NE LE NOMME PAS PAR SON TEXTE. Une ligne `.noten-posten-z` s ecrit
  //     {delta} {quelle} {notiz} {jour} (StellungnahmeBereich.jsx l.436-448) :
  //     deux points de meme source poses le meme jour sont TEXTUELLEMENT
  //     IDENTIQUES, et une difference d ensembles rendrait `undefined`. Le
  //     magasin AJOUTE en fin de tableau (`bewertungHinzufuegen` :
  //     `[...S.bewertungEreignisse, neu]`) et `notationFuerMa` conserve cet
  //     ordre : le point que l on vient de poser est LA DERNIERE ligne de la
  //     carte. Le motif et le bouton visent ce MEME noeud — une seule
  //     designation pour les deux gestes, jamais une egalite ici et un prefixe
  //     de vingt-quatre signes la.
  //
  //  ② LA REPRISE EST TENTEE SUR TOUS LES CHEMINS DE SORTIE, y compris les
  //     FAIL et les timeouts : une sonde qui pose un malus sur un homme reel ne
  //     rend jamais la main sans l avoir retire. Quand elle echoue malgre tout,
  //     le rapport NOMME le point reste, en toutes lettres, dans `rueckstand`.
  // ------------------------------------------------------------
  "chefin-note-korrektur": async (page, o, g) => {
    const grund = "BE-Lauf 07.10 — Punkt versehentlich gesetzt, wird zurückgenommen.";
    const nav = await ecran(page, o, "PLANUNG", "Notation & Stellungnahme", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Notation & Stellungnahme » inatteignable : ${nav.grund}` };

    // La carte sur laquelle on travaille : la PREMIERE de NOTEN-ÜBERSICHT qui
    // offre a la fois les boutons de notation et la porte de correction.
    const karte = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const sec = secs.find((s) => /NOTEN-ÜBERSICHT/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) return { da: false, grund: "aucune section « NOTEN-ÜBERSICHT » sur l'ecran" };
      const k = [...sec.querySelectorAll(".st-liste .kf-item")]
        .find((x) => x.querySelector(".kf-lt-akt.st-akt button"));
      if (!k) return { da: false, grund: "aucune carte de Mitarbeiter dans NOTEN-ÜBERSICHT (« Noch keine Bewertungen. »)" };
      return { da: true, name: n((k.querySelector(".kf-item-t") || {}).innerText || "") };
    });
    if (!karte.da) return { statut: "BLOCKED", lu: karte, grund: `la porte de correction n'a aucun objet : ${karte.grund}` };
    const marke = karte.name;

    const postenLesen = () => page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === marke);
      if (!k) return { da: false };
      const zeilen = [...k.querySelectorAll(".noten-posten-z")].map((z) => n(z.innerText));
      const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
      return {
        da: true,
        offen: !!k.querySelector(".noten-posten-z"),
        anzahl: zeilen.length,
        // La DERNIERE ligne est celle que le magasin vient d'ajouter : c'est
        // elle, et son rang, qui designent le point — jamais son texte.
        letzte: zeilen.length ? zeilen[zeilen.length - 1] : null,
        zeilen: zeilen.slice(0, 20),
        bearbeiten: n((k.querySelector(".noten-posten .linkbtn") || {}).innerText || "") || null,
        kopf_chips: chips,
      };
    }, marke);

    // ① Ouvrir la liste des points telle qu'elle est AVANT le geste.
    let avant = await postenLesen();
    if (!avant.da) return { statut: "FAIL", lu: { marke }, grund: "la carte du Mitarbeiter a disparu entre la reconnaissance et la lecture" };
    if (!avant.offen) {
      const r = await knopfInKarte(page, { karteSel: ".st-liste .kf-item", marke, wort: "Bearbeiten", btnSel: ".noten-posten .linkbtn" });
      if (!r.ok) {
        return { statut: "BLOCKED", lu: { marke, avant, clic: r },
          grund: `la carte de ${marke} n'offre pas « ✎ Bearbeiten » (NotenPosten) : darfNoteKorrigieren refuse ce profil, ou la carte ne porte aucun evenement de note (${r.grund})` };
      }
      const auf = await bis(postenLesen, (x) => x.da && x.offen, 10);
      if (!auf.ok) return { statut: "FAIL", lu: auf.lu, grund: "« ✎ Bearbeiten » ne deplie aucune ligne de points (.noten-posten-z)" };
      avant = auf.lu;
    }
    const kopfVorher = avant.kopf_chips;

    /** LA REPRISE DU POINT — le geste que la fiche nomme, et le seul chemin par
     *  lequel la note de l'homme revient ou elle etait.
     *
     *  Elle vise LA DERNIERE ligne de la carte, une seule fois, pour le motif
     *  comme pour le bouton : deux designations differentes choisiraient deux
     *  lignes des que deux points se ressemblent. Elle est idempotente — appelee
     *  une seconde fois alors que le compte est revenu a celui d'avant, elle ne
     *  touche a rien et le dit (`noetig: false`). */
    const zuruecknehmen = async () => {
      const jetzt = await postenLesen();
      if (!jetzt.da) return { ok: false, grund: `la carte de ${marke} a disparu de NOTEN-ÜBERSICHT`, lu: jetzt };
      if (jetzt.anzahl <= avant.anzahl) {
        return { ok: true, noetig: false, grund: "rien a reprendre : le compte des postes est celui d'avant le geste", lu: jetzt };
      }
      const zeile = jetzt.letzte;
      // Le motif est DEVANT le geste : le bouton « ↺ Zurücknehmen » de la ligne
      // reste ferme tant qu'il manque (`disabled={!clean(grund[e.id])}`).
      const motif = await page.evaluate(({ marke: m, zeile: z, grund: gr }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === m);
        const zeilen = k ? [...k.querySelectorAll(".noten-posten-z")] : [];
        const el = zeilen.length ? zeilen[zeilen.length - 1] : null;
        if (!el) return { ok: false, grund: "la carte ne deplie plus aucune ligne de points (.noten-posten-z)" };
        if (n(el.innerText) !== z) return { ok: false, grund: `la derniere ligne n'est plus celle du point pose (« ${n(el.innerText).slice(0, 60)} » au lieu de « ${String(z).slice(0, 60)} »)` };
        const feldEl = el.querySelector("input.inp");
        if (!feldEl) return { ok: false, grund: "la ligne ne porte pas son champ « Begründung »" };
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(feldEl, String(gr));
        feldEl.dispatchEvent(new Event("input", { bubbles: true }));
        feldEl.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, { marke, zeile, grund });
      if (!motif.ok) return { ok: false, grund: motif.grund, zeile, lu: jetzt };
      await warten(400);

      const klick2 = await page.evaluate(({ marke: m, zeile: z }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === m);
        const zeilen = k ? [...k.querySelectorAll(".noten-posten-z")] : [];
        const el = zeilen.length ? zeilen[zeilen.length - 1] : null;
        if (!el) return { ok: false, grund: "la ligne du point a disparu entre le motif et le clic" };
        // MEME designation qu'a la ligne du motif : egalite exacte sur le meme
        // rang. Le texte d'une ligne ne bouge pas quand on remplit son champ
        // (`notiz` vient du magasin, pas de l'input).
        if (n(el.innerText) !== z) {
          return { ok: false, grund: `la derniere ligne a change entre le motif et le clic (« ${n(el.innerText).slice(0, 60)} »)` };
        }
        // On vise la FEUILLE : le bouton lui-meme, jamais son emballage.
        const b = [...el.querySelectorAll("button")].find((x) => /zur[üu]cknehmen/i.test(n(x.innerText)));
        if (!b) return { ok: false, grund: "la ligne ne porte aucun bouton « ↺ Zurücknehmen »" };
        if (b.disabled) return { ok: false, grund: "le bouton « ↺ Zurücknehmen » reste ferme alors que le motif vient d'etre saisi (le champ n'a pas ete pris ?)" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, wort: n(b.innerText) };
      }, { marke, zeile });
      if (!klick2.ok) return { ok: false, grund: klick2.grund, zeile, lu: jetzt };

      const b = await frageBeantworten(page);
      if (!b.ok) return { ok: false, grund: `« Notenpunkt zurücknehmen? » : ${b.grund}`, zeile, boite: b.boite, lu: jetzt };

      const zurueck = await bis(postenLesen, (x) => x.da && x.anzahl === avant.anzahl, 25);
      if (!zurueck.ok) {
        const toast = await toastLesen(page);
        return { ok: false, zeile, lu: zurueck.lu, toast,
          grund: `le compte des postes de ${marke} ne revient pas a ${avant.anzahl} (25 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
      }
      return { ok: true, noetig: true, zeile, lu: zurueck.lu, wartete_s: zurueck.wartete_s };
    };

    /** Le mot qui dit au pupitre ce qu'il reste a faire, quel que soit le
     *  verdict — jamais un silence. */
    const rueckstandWort = (r) => {
      if (!r.ok) {
        return `⚠ LE POINT « ${r.zeile || "pose par la sonde"} » EST RESTE sur la note INTERNE de ${marke}`
          + ` — a reprendre au pupitre dans NOTEN-ÜBERSICHT › ✎ Bearbeiten › ↺ Zurücknehmen : ${r.grund}`;
      }
      return r.noetig === false
        ? `aucun : la carte de ${marke} ne porte aucun poste de plus qu'avant le geste`
        : `aucun : le point pose sur ${marke} a ete repris et le compte est revenu a ${avant.anzahl}`;
    };

    // ② Poser NOTRE point — le dernier bouton de notation de la carte.
    const setzen = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".st-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText || "") === marke);
      const b = k && [...k.querySelectorAll(".kf-lt-akt.st-akt button")].filter((x) => !x.disabled && x.getBoundingClientRect().width > 0)[0];
      if (!b) return { ok: false, grund: "aucun bouton de notation (objektivAktionen) sur la carte" };
      const wort = n(b.innerText);
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, wort };
    }, marke);
    if (!setzen.ok) return { statut: "BLOCKED", lu: { marke, avant, setzen }, grund: `le point a reprendre ne peut pas etre pose : ${setzen.grund}` };

    // A PARTIR D'ICI, UN POINT PEUT EXISTER SUR LA NOTE D'UN HOMME REEL :
    // aucun chemin de sortie ne rend la main sans avoir tente la reprise.
    const gesetzt = await bis(postenLesen, (x) => x.da && x.anzahl === avant.anzahl + 1, 25);
    if (!gesetzt.ok) {
      // Un timeout de relecture ne prouve pas que rien n'a ete ecrit : on
      // tente la reprise avant de rendre le FAIL, et on laisse cinq secondes de
      // plus a une ecriture en retard avant de jurer que rien n'est reste.
      let notfall = await zuruecknehmen();
      if (notfall.noetig === false) {
        await warten(5000);
        notfall = await zuruecknehmen();
      }
      const toast = await toastLesen(page);
      return { statut: "FAIL",
        lu: { marke, avant, danach: gesetzt.lu, toast, ruecknahme: notfall, rueckstand: rueckstandWort(notfall) },
        grund: `le point « ${setzen.wort} » ne se relit pas comme UN poste de plus dans la carte de ${marke} (${avant.anzahl} avant, ${gesetzt.lu && gesetzt.lu.anzahl} apres, 25 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
    }
    const neueZeile = gesetzt.lu.letzte;

    // ③ + ④ LE GESTE MESURE : motif, bouton, question, puis relecture du
    //    compte. C'est la fonction de la fiche, et c'est aussi ce qui rend la
    //    maison — les deux ne font qu'un.
    let ruecknahme = await zuruecknehmen();
    if (ruecknahme.ok && ruecknahme.noetig === false) {
      // Le poste a disparu sans que le geste ait ete joue : rien n'a ete
      // mesure, et un PASS ici serait le verdict qui ne mesure rien.
      return { statut: "FAIL",
        lu: { marke, avant, gesetzt: gesetzt.lu, neueZeile, danach: ruecknahme.lu,
          rueckstand: `aucun : le compte des postes de ${marke} est revenu a ${avant.anzahl} de lui-meme` },
        grund: "le point pose a quitte la carte AVANT que « ↺ Zurücknehmen » ne soit clique : la fonction de la fiche n'a pas ete jouee" };
    }
    if (!ruecknahme.ok) {
      // Un second essai, parce qu'un echec ici laisse un malus sur un homme.
      const zweiter = await zuruecknehmen();
      if (!zweiter.ok) {
        return { statut: "FAIL",
          lu: { marke, avant, gesetzt: gesetzt.lu, neueZeile,
            erster_versuch: ruecknahme.grund, zweiter_versuch: zweiter,
            rueckstand: rueckstandWort(zweiter) },
          grund: `la reprise du point ne se relit pas a l'ecran, deux essais : ${ruecknahme.grund}` };
      }
      ruecknahme = { ...zweiter, zweiterVersuch: true, ersterGrund: ruecknahme.grund };
    }

    return {
      statut: "PASS",
      lu: {
        vorbedingung: `point « ${setzen.wort} » pose a l'ecran pour avoir quelque chose a reprendre`,
        rueckstand: "aucun : le point pose a ete repris, le compte des postes est celui d'avant le geste",
        mitarbeiter: marke,
        posten_vorher: avant.anzahl,
        posten_nach_setzen: gesetzt.lu.anzahl,
        posten_nach_ruecknahme: ruecknahme.lu.anzahl,
        zurueckgenommene_zeile: neueZeile,
        zweiter_versuch: !!ruecknahme.zweiterVersuch,
        note_chips_vorher: kopfVorher,
        note_chips_nachher: ruecknahme.lu.kopf_chips,
        wartete_s: ruecknahme.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Anträge › Vorschuss genehmigen / ablehnen.
  //
  //  `kannBearbeiten(chefin,"vorschuss")` est vrai : la carte porte ses
  //  boutons tant que le statut est beantragt / pruefung / rueckfrage.
  //
  //  UN BOUTON FERME N EST PAS UN BOUTON ABSENT. « ✓ Genehmigen » porte
  //  `disabled={!dateiGeprueft}` et `dateiGeprueft` part de `!a.dateiId`
  //  (SonstigeAntraegeBereich.jsx l.37 et l.192) : une demande accompagnee d un
  //  justificatif a son bouton ferme tant que la piece n est pas ouverte. La
  //  recette lit donc DEUX faits distincts — `hatGenehmigen` (presence) et
  //  `genehmigenFrei` (ouvert) — et ouvre la piece (`.antrag-upload-pruefung
  //  .linkbtn`) avant de declarer une carte indecidable.
  //
  //  ON NE ROUVRE AUCUNE DECISION DU MONDE, ET IL N Y A PLUS DE BRANCHE POUR LE
  //  FAIRE. `zurueckziehbar` (l.108) vaut pour « genehmigt » AUTANT que pour
  //  « abgelehnt » : rouvrir puis accorder retournerait le refus prononce sur un
  //  homme reel, ferait naitre une `abzugFaelligkeit` et une coupe au salaire du
  //  15 que l oracle du monde ne porte pas — et le `notiz` de la carte, garde
  //  entre les deux rendus, ecrirait le motif de la reouverture dans la
  //  `bearbeitungNotiz` de l Antrag. Quand aucune demande n est decidable :
  //  BLOCKED, en nommant ce qui manque.
  //
  //  L IDENTITE DE LA CARTE SE COMPTE, ELLE NE SE DEVINE PAS. En-tete (type +
  //  homme), jeton du montant et jour de depot (« 📅 », l.153) peuvent se
  //  repeter sur quatorze jours : on releve donc AVANT le geste le NOMBRE de
  //  cartes identiques deja « genehmigt », et on exige ce nombre PLUS UN apres.
  //  Un `some()` seul rendrait vert sur la demande du voisin.
  // ------------------------------------------------------------
  "chefin-vorschuss": async (page, o, g) => {
    const nav = await ecran(page, o, "KOMMUNIKATION", "Anträge", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Anträge » (antr) inatteignable : ${nav.grund}` };

    const kartenLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nb = (s) => n(s).toLowerCase();
      return [...document.querySelectorAll(".kf-item")]
        .filter((k) => /Vorschuss/i.test(n((k.querySelector(".kf-item-t") || {}).innerText || "")))
        .map((k, i) => {
          const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
          const sichtbar = [...k.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0);
          const gen = sichtbar.find((b) => nb(b.innerText).includes("genehmigen"));
          return {
            i,
            kopf: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
            // Le jour de DEPOT (« 📅 », `.kf-item-z`) entre dans l'identite : le
            // meme homme porte plusieurs Vorschüsse du meme montant.
            stempel: [...k.querySelectorAll(".kf-item-z span")]
              .map((s) => n(s.innerText)).find((t) => t.startsWith("📅")) || null,
            status: chips.length ? chips[chips.length - 1] : null,
            betrag: chips.length > 1 ? chips[0] : null,
            boutons: sichtbar.filter((b) => !b.disabled).map((b) => n(b.innerText)),
            // PRESENCE et OUVERTURE sont deux faits : « ✓ Genehmigen » existe
            // mais reste ferme tant que le justificatif n'a pas ete ouvert.
            hatGenehmigen: !!gen,
            genehmigenFrei: !!gen && !gen.disabled,
            belegKnopf: !!k.querySelector(".antrag-upload-pruefung .linkbtn"),
            belegZuOeffnen: /Vor der Entscheidung öffnen/i.test(n(k.innerText)),
            texte: n(k.innerText).slice(0, 200),
          };
        });
    });

    let alle = await kartenLesen();
    if (!alle.length) {
      return { statut: "BLOCKED", lu: { karten: 0 },
        grund: "aucune carte « Vorschuss » sur l'ecran Anträge au 07.10 : la fonction n'a rien a trancher. Un Vorschuss se depose sous le compte d'un Mitarbeiter (rz-ma-vorschuss) — hors de portee de la Geschaeftsfuehrung" };
    }

    // ① LE JUSTIFICATIF S'OUVRE AVANT LA DECISION. Sans ce clic, « ✓ Genehmigen »
    //    reste ferme et une demande parfaitement decidable serait lue comme
    //    indecidable. Ouvrir une piece ne change rien au monde : on la lit.
    const vorbedingung = [];
    const zuOeffnen = alle.filter((k) => k.hatGenehmigen && !k.genehmigenFrei && k.belegKnopf);
    for (const k of zuOeffnen) {
      const m = [k.kopf, k.betrag, k.stempel].filter(Boolean);
      const clic = await page.evaluate((m2) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const c = [...document.querySelectorAll(".kf-item")].find((x) => m2.every((t) => n(x.innerText).includes(t)));
        const b = c && c.querySelector(".antrag-upload-pruefung .linkbtn");
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, m);
      if (!clic) continue;
      await warten(1200);
      await page.keyboard.press("Escape").catch(() => {});
      await warten(300);
      vorbedingung.push(`justificatif ouvert avant la decision (${k.kopf})`);
    }
    if (zuOeffnen.length) {
      await warten(500);
      alle = await kartenLesen();
    }

    const ziel = alle.find((k) => k.genehmigenFrei);
    if (!ziel) {
      const gefangen = alle.filter((k) => k.hatGenehmigen && !k.genehmigenFrei);
      return { statut: "BLOCKED", lu: { karten: alle },
        grund: gefangen.length
          ? `${gefangen.length} carte(s) Vorschuss portent « ✓ Genehmigen » ENCORE FERME apres l'ouverture du justificatif (« Vor der Entscheidung öffnen » toujours affiche ?) : la decision ne peut pas etre prise a l'ecran`
          : "aucune carte Vorschuss n'est decidable au 07.10 (aucune au statut beantragt / in Prüfung / Rückfrage). La recette NE ROUVRE PAS une decision deja prise : `zurueckziehbar` couvre le refus autant que l'accord, et rouvrir puis accorder retournerait le refus prononce sur un homme reel — une `abzugFaelligkeit` naitrait et la Lohnbuchhaltung verrait au 15 une coupe que l'oracle ne prevoit pas. Precondition a fabriquer par le pupitre : un Vorschuss depose sous un compte Mitarbeiter (rz-ma-vorschuss)" };
    }

    // ② L'identite se COMPTE : trois faits stables, et le nombre de cartes
    //    identiques deja « genehmigt » avant le geste.
    const marke = [ziel.kopf, ziel.betrag, ziel.stempel].filter(Boolean);
    const gleiche = (k) => k.kopf === ziel.kopf && k.betrag === ziel.betrag && k.stempel === ziel.stempel;
    const istGenehmigt = (k) => String(k.status || "").toLowerCase() === "genehmigt";
    const genehmigtVorher = alle.filter((k) => gleiche(k) && istGenehmigt(k)).length;
    const vorher = ziel;
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Genehmigen" });
    if (!r.ok) return { statut: "FAIL", lu: { vorher, clic: r }, grund: `le bouton « ✓ Genehmigen » manque sur la carte (${r.grund})` };
    const b = await frageBeantworten(page);
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Diesen Antrag genehmigen? » : ${b.grund}` };

    const nach = await bis(kartenLesen,
      (l) => l.filter((k) => gleiche(k) && istGenehmigt(k)).length > genehmigtVorher, 30);
    if (!nach.ok) {
      const toast = await toastLesen(page);
      return { statut: "FAIL", lu: { vorher, genehmigt_vorher: genehmigtVorher, danach: (nach.lu || []).filter(gleiche), toast },
        grund: `le nombre de cartes « ${marke.join(" · ")} » au statut « genehmigt » n'a pas augmente (${genehmigtVorher} avant, autant apres, 30 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
    }
    const karten = nach.lu.filter(gleiche);
    const karte = karten.find(istGenehmigt) || karten[0];
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : la demande etait ouverte et decidable",
        rueckstand: "aucun : la recette n'a rien fabrique et n'a rouvert aucune decision",
        karte: marke.join(" · "),
        status_vorher: vorher.status,
        status_nachher: karte.status,
        genehmigt_vorher: genehmigtVorher,
        genehmigt_nachher: nach.lu.filter((k) => gleiche(k) && istGenehmigt(k)).length,
        betrag_chip: karte.betrag,
        texte: karte.texte,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Kraftstoff › Anfrage freigeben (« Annehmen »).
  //
  //  La Geschaeftsfuehrung entre dans le domaine `kraftstoff` depuis le 08.08
  //  (SCHREIB_BEREICHE.kraftstoff = master, chefin, kraftstoff) : les deux
  //  boutons d argent lui sont donc offerts. Le « ✓ Annehmen » ne s ouvre
  //  qu apres ouverture de TOUS les justificatifs (dateiGeprueft) — la
  //  recette ouvre chaque piece jointe, puis referme l apercu par Échap.
  //
  //  SI AUCUNE ANFRAGE N EST « EINGEREICHT » : BLOCKED, et on n utilise PAS la
  //  reouverture d un refus comme precondition. Une Freigabe fait naitre une
  //  transaction, un Tankbeleg « fehlt » et parfois une Aufrechnung : elle
  //  ajoute au monde de l argent que le sol ne porte pas, et le sol fait foi
  //  (REZEPTE §8.10). Le pupitre fabrique alors la demande sous un compte
  //  Mitarbeiter (rz-ma-kraftstoff-anfrage).
  // ------------------------------------------------------------
  "chefin-fuel-annehmen": async (page, o, g) => {
    const notiz = "BE-Lauf 07.10 — Freigabe zur Prüfung der Funktion, Betrag = Vorschlag.";
    const nav = await ecran(page, o, "PLANUNG", "Kraftstoff", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Kraftstoff » (fuel) inatteignable : ${nav.grund}` };
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
      if (b) b.click();
    });
    await warten(1500);

    const anfragenLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((k, i) => {
        const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
        const okBtn = k.querySelector(".kf-lt-akt .bst-ok");
        return {
          i,
          name: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          // L'heure de DEPOT (tsLabel, `.kf-item-d`) ne bouge plus jamais : avec
          // le nom, elle designe UNE carte meme quand trois demandes du meme
          // homme se suivent. Un prefixe de texte, lui, change des que le
          // statut change — et on perdrait la carte apres la decision.
          stempel: n((k.querySelector(".kf-item-d") || {}).innerText || ""),
          status: chips[0] || null,
          schicht: n((k.querySelector(".kf-item-g") || {}).innerText || ""),
          offen: !!okBtn,
          annehmenFrei: !!okBtn && !okBtn.disabled,
          dateien: k.querySelectorAll(".kf-datei button.linkbtn").length,
          verrou: /Kein Schreibrecht/i.test(n(k.innerText)),
          betraege: n((k.querySelector(".kf-lt-betraege") || {}).innerText || ""),
          texte: n(k.innerText).slice(0, 260),
        };
      });
    });

    const alle = await anfragenLesen();
    const offene = alle.filter((a) => a.offen);
    if (!offene.length) {
      const verrou = alle.some((a) => a.verrou);
      return {
        statut: "BLOCKED",
        lu: { karten: alle.length, statuts: alle.map((a) => a.status).slice(0, 20), verrou },
        grund: verrou
          ? "les cartes portent « 🔒 Kein Schreibrecht „Kraftstoff“ » : le domaine kraftstoff a ete retire a ce compte au tableau des Schreibrechte"
          : "aucune Anfrage au statut « EINGEREICHT » sur l'ecran Kraftstoff au 07.10 — les demandes du monde sont toutes tranchees. La recette ne rouvre PAS un refus pour s'en fabriquer une : une Freigabe fait naitre une transaction, un Tankbeleg « fehlt » et une eventuelle Aufrechnung, c'est-a-dire de l'argent que le sol du monde ne porte pas (REZEPTE §8.10). Precondition a fabriquer par le pupitre : une Anfrage deposee sous un compte Mitarbeiter (rz-ma-kraftstoff-anfrage)",
      };
    }

    // Une Anfrage d'OCTOBRE de preference : `monatsTor` refuse une Freigabe
    // sur un mois clos, et septembre l'est au 07.10.
    const ziel = offene.find((a) => /\.10\./.test(a.schicht) || /\.10\./.test(a.texte)) || offene[0];
    const marke = [ziel.name, ziel.stempel].filter(Boolean);
    const gleiche = (a) => marke.every((t) => a.texte.includes(t) || a.name === t || a.stempel === t);
    const vorher = ziel;

    // ① Ouvrir CHAQUE justificatif — la garde compte tous les documents.
    for (let d = 0; d < ziel.dateien; d++) {
      const clic = await page.evaluate(({ marke, d }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".kf-item")].find((x) => marke.every((t) => n(x.innerText).includes(t)));
        const b = k && [...k.querySelectorAll(".kf-datei button.linkbtn")][d];
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, { marke, d });
      if (!clic) break;
      await warten(1200);
      await page.keyboard.press("Escape").catch(() => {});
      await warten(300);
    }
    await warten(500);

    // ② « ✓ Annehmen » ouvre le formulaire (montant + Notiz Pflicht).
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Annehmen", btnSel: ".kf-lt-akt .bst-ok" });
    if (!r.ok) {
      return { statut: "BLOCKED", lu: { vorher, clic: r },
        grund: `le bouton « ✓ Annehmen » est absent ou ferme (${r.grund}) — la garde « Bitte zuerst den hochgeladenen Beleg öffnen » n'a peut-etre pas ete levee : ${ziel.dateien} piece(s) jointe(s) sur la carte` };
    }
    await warten(600);

    // Le champ du montant est prerempli avec le Vorschlag : on le RELIT au
    // lieu de l'ecrire, un montant invente ferait diverger la Freigabe.
    const betragLu = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((x) => marke.every((t) => n(x.innerText).includes(t)));
      const el = k && k.querySelector("input.kf-betrag");
      return el ? el.value : null;
    }, marke);
    if (betragLu == null || betragLu === "") {
      return { statut: "BLOCKED", lu: { vorher, betrag: betragLu },
        grund: "le champ « Freigegeben » est vide et aucun Vorschlag n'est propose : la porte refuse explicitement un montant absent (un montant absent n'est PAS zero)" };
    }
    const pose = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-form textarea", wert: notiz });
    if (!pose.ok) return { statut: "FAIL", lu: { vorher, champ: pose }, grund: `le champ « Bearbeitungs-Notiz (Pflicht) » ne s'est pas ouvert : ${pose.grund}` };
    await warten(400);

    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Annehmen", btnSel: ".kf-lt-form .bst-ok" });
    if (!r2.ok) return { statut: "FAIL", lu: { vorher, clic: r2 }, grund: `le bouton « ✓ Annehmen & senden » du formulaire est introuvable ou ferme (${r2.grund})` };
    const b = await frageBeantworten(page);
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Anfrage freigeben? » : ${b.grund}` };

    // ③ RELECTURE : la pastille passe a « angenommen » et le montant libere
    //    se lit en clair sous « Freigegeben » (l'ecriture journalise avant de
    //    rendre la main — REZEPTE §7.14 : jusqu'a 45 s).
    const betragZahl = Number(String(betragLu).replace(",", "."));
    const nach = await bis(anfragenLesen,
      (l) => l.some((a) => gleiche(a) && String(a.status || "").toLowerCase() === "angenommen"), 45);
    if (!nach.ok) {
      const toast = await toastLesen(page);
      return { statut: "FAIL", lu: { vorher, danach: (nach.lu || []).filter(gleiche), toast },
        grund: `la carte ne relit pas la pastille « angenommen » (45 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
    }
    const karte = nach.lu.find((a) => gleiche(a));
    return {
      statut: "PASS",
      lu: {
        vorbedingung: "aucune : l'Anfrage etait « eingereicht »",
        anfrage: karte.name,
        schicht: karte.schicht,
        status_vorher: vorher.status,
        status_nachher: karte.status,
        betrag_freigegeben: betragLu,
        betrag_am_schirm: karte.betraege,
        betrag_relu: Number.isFinite(betragZahl) ? hatBetrag(karte.betraege, betragZahl) : null,
        notiz_relue: karte.texte.includes(notiz.slice(0, 20)),
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S46 · Kraftstoff › Anfrage ablehnen.
  //
  //  Meme droit que la Freigabe ; le motif est OBLIGATOIRE et le Mitarbeiter
  //  le recoit. Contrairement a l acceptation, un refus ne deplace AUCUN
  //  argent : quand plus aucune demande n est ouverte, la recette rouvre donc
  //  un refus deja pose (« ↩ Entscheidung zurücknehmen », motif obligatoire)
  //  et le repose avec son propre motif. L Anfrage finit « abgelehnt » comme
  //  elle l etait, et le sol du monde compte toujours zero euro dessus. Ce
  //  chemin est le DERNIER : il ne sert que si plus aucune demande ne porte son
  //  bouton de refus.
  //
  //  UN BOUTON FERME N EST PAS UN BOUTON ABSENT. `.bst-nein` porte
  //  `disabled={!dateiGeprueft}` (LeitstandAnfragen.jsx l.346) : une Anfrage
  //  « eingereicht » accompagnee d un Beleg — le cas normal — a son refus FERME
  //  tant que la piece n est pas ouverte. La carte se choisit donc sur la
  //  PRESENCE du bouton (`offen`), comme le fait la soeur `chefin-fuel-annehmen`,
  //  et son ouverture (`ablehnenFrei`) se relit APRES avoir ouvert les
  //  justificatifs. Confondre les deux lisait toute demande ouverte comme
  //  fermee et jetait la recette dans la reouverture d un refus du monde.
  // ------------------------------------------------------------
  "chefin-fuel-ablehnen": async (page, o, g) => {
    const grund = "BE-Lauf 07.10 — nicht erstattungsfähig: keine Schicht rechtfertigt diese Fahrt.";
    const nav = await ecran(page, o, "PLANUNG", "Kraftstoff", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Kraftstoff » (fuel) inatteignable : ${nav.grund}` };
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
      if (b) b.click();
    });
    await warten(1500);

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item")].map((k, i) => {
        const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
        const nein = k.querySelector(".kf-lt-akt .bst-nein");
        return {
          i,
          name: n((k.querySelector(".kf-item-t") || {}).innerText || ""),
          stempel: n((k.querySelector(".kf-item-d") || {}).innerText || ""),
          status: chips[0] || null,
          schicht: n((k.querySelector(".kf-item-g") || {}).innerText || ""),
          // PRESENCE, pas etat : `.bst-nein` porte `disabled={!dateiGeprueft}`
          // (LeitstandAnfragen.jsx l.346) et reste donc FERME tant que les
          // justificatifs ne sont pas ouverts. Confondre les deux faisait lire
          // toute Anfrage « eingereicht » AVEC beleg — le cas normal — comme
          // fermee, et jetait la recette dans la reouverture d'un refus.
          offen: !!nein,
          ablehnenFrei: !!nein && !nein.disabled,
          dateien: k.querySelectorAll(".kf-datei button.linkbtn").length,
          abgelehnt: !!k.querySelector(".kf-abl"),
          motif: n((k.querySelector(".kf-abl") || {}).innerText || "") || null,
          rueckweg: [...k.querySelectorAll(".kf-lt-akt button")].some((b) => /zur[üu]cknehmen/i.test(n(b.innerText))),
          verrou: /Kein Schreibrecht/i.test(n(k.innerText)),
          texte: n(k.innerText).slice(0, 260),
        };
      });
    });

    const alle = await lesen();
    if (!alle.length) return { statut: "BLOCKED", lu: { karten: 0 }, grund: "l'onglet « ⛽ Anfragen » du Leitstand ne rend aucune carte (.kf-item)" };

    const vorbedingung = [];
    let ziel = alle.find((a) => a.offen);

    if (!ziel) {
      // On prefere un refus d'OCTOBRE : `monatsTor` refuse la reouverture sur
      // un mois clos, et septembre l'est au 07.10.
      const kandidaten = alle.filter((a) => a.abgelehnt && a.rueckweg);
      const refus = kandidaten.find((a) => /\.10\./.test(a.schicht) || /\.10\./.test(a.texte)) || kandidaten[0];
      if (!refus) {
        return { statut: "BLOCKED", lu: { karten: alle.length, statuts: alle.map((a) => a.status).slice(0, 20), verrou: alle.some((a) => a.verrou) },
          grund: "aucune Anfrage « eingereicht », et aucun refus ne porte « ↩ Entscheidung zurücknehmen » : le geste n'a rien a refuser. Precondition a fabriquer par le pupitre : une Anfrage deposee sous un compte Mitarbeiter (rz-ma-kraftstoff-anfrage)" };
      }
      const marke0 = [refus.name, refus.stempel].filter(Boolean);
      const gleich0 = (a) => marke0.every((t) => a.name === t || a.stempel === t || a.texte.includes(t));
      const r = await knopfInKarte(page, { karteSel: ".kf-item", marke: marke0, wort: "Entscheidung zurücknehmen" });
      if (!r.ok) return { statut: "BLOCKED", lu: { refus, clic: r }, grund: `la porte de retour du refus est fermee (${r.grund})` };
      await warten(500);
      const pose = await feldInKarte(page, { karteSel: ".kf-item", marke: marke0, feldSel: ".kf-lt-form textarea", wert: "BE-Lauf 07.10 — Anfrage zur erneuten Entscheidung geöffnet." });
      if (!pose.ok) return { statut: "FAIL", lu: { refus, champ: pose }, grund: `le champ « Grund (Pflicht) » de la reouverture ne s'est pas ouvert : ${pose.grund}` };
      await warten(400);
      const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke: marke0, wort: "Wieder öffnen", btnSel: ".kf-lt-form button" });
      if (!r2.ok) return { statut: "FAIL", lu: { refus, clic: r2 }, grund: `le bouton « ↩ Wieder öffnen » reste ferme alors que le motif est saisi (${r2.grund})` };
      const auf = await bis(lesen, (l) => l.some((a) => gleich0(a) && a.offen), 30);
      if (!auf.ok) {
        const toast = await toastLesen(page);
        return { statut: "BLOCKED", lu: { refus, danach: (auf.lu || []).filter(gleich0), toast },
          grund: `l'Anfrage ne revient pas a « eingereicht » apres la reouverture (30 s)${toast ? ` — l'ecran dit : « ${toast} » (mois clos ?)` : ""}` };
      }
      ziel = auf.lu.find((a) => gleich0(a) && a.offen);
      vorbedingung.push("refus deja pose rouvert a l'ecran (motif obligatoire) — geste sans effet sur l'argent");
    }

    const marke = [ziel.name, ziel.stempel].filter(Boolean);
    const gleiche = (a) => marke.every((t) => a.name === t || a.stempel === t || a.texte.includes(t));
    const vorher = ziel;

    // Le refus, lui aussi, exige d'avoir ouvert les justificatifs — c'est
    // pour cela que la carte a ete choisie sur la PRESENCE du bouton.
    const dateien = ziel.dateien != null ? ziel.dateien : await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")].find((x) => marke.every((t) => n(x.innerText).includes(t)));
      return k ? k.querySelectorAll(".kf-datei button.linkbtn").length : 0;
    }, marke);
    for (let d = 0; d < dateien; d++) {
      const clic = await page.evaluate(({ marke, d }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const k = [...document.querySelectorAll(".kf-item")].find((x) => marke.every((t) => n(x.innerText).includes(t)));
        const b = k && [...k.querySelectorAll(".kf-datei button.linkbtn")][d];
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      }, { marke, d });
      if (!clic) break;
      await warten(1200);
      await page.keyboard.press("Escape").catch(() => {});
      await warten(300);
    }

    // Le bouton est-il OUVERT, maintenant que les pieces sont lues ? La
    // reponse separe un ecran qui refuse (garde non levee) d'un ecran qui
    // n'offre pas le geste.
    await warten(500);
    const bereit = (await lesen()).find(gleiche) || {};
    const r = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Ablehnen", btnSel: ".kf-lt-akt .bst-nein" });
    if (!r.ok) {
      return { statut: "BLOCKED", lu: { vorher, clic: r, ablehnen_frei: bereit.ablehnenFrei, dateien },
        grund: bereit.offen && bereit.ablehnenFrei === false
          ? `« ✕ Ablehnen » est present mais RESTE FERME apres l'ouverture des ${dateien} piece(s) jointe(s) : la garde « Bitte zuerst den hochgeladenen Beleg öffnen » n'a pas ete levee`
          : `le bouton « ✕ Ablehnen » est absent de la carte (${r.grund}) — ${dateien} piece(s) jointe(s)` };
    }
    await warten(500);
    const pose = await feldInKarte(page, { karteSel: ".kf-item", marke, feldSel: ".kf-lt-form textarea", wert: grund });
    if (!pose.ok) return { statut: "FAIL", lu: { vorher, champ: pose }, grund: `le champ « Ablehnungsgrund (Pflicht) » ne s'est pas ouvert : ${pose.grund}` };
    await warten(400);
    const r2 = await knopfInKarte(page, { karteSel: ".kf-item", marke, wort: "Ablehnen", btnSel: ".kf-lt-form .bst-nein" });
    if (!r2.ok) return { statut: "FAIL", lu: { vorher, clic: r2 }, grund: `le bouton « ✕ Ablehnen » du formulaire est introuvable ou ferme (${r2.grund})` };
    const b = await frageBeantworten(page);
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Anfrage ablehnen? » : ${b.grund}` };

    // RELECTURE : la pastille dit « abgelehnt » ET la carte porte le motif
    // (`.kf-abl`) — un statut se lit dans sa pastille, jamais dans un bouton.
    const nach = await bis(lesen,
      (l) => l.some((a) => gleiche(a)
        && String(a.status || "").toLowerCase() === "abgelehnt"
        && String(a.motif || "").includes(grund.slice(0, 24))), 45);
    if (!nach.ok) {
      const toast = await toastLesen(page);
      return { statut: "FAIL", lu: { vorher, danach: (nach.lu || []).filter(gleiche), toast },
        grund: `la carte ne relit pas le refus avec son motif (45 s accordees)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
    }
    const karte = nach.lu.find((a) => gleiche(a));
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : l'Anfrage etait « eingereicht »",
        anfrage: karte.name,
        schicht: karte.schicht,
        status_vorher: vorher.status,
        status_nachher: karte.status,
        motif_relu: karte.motif,
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S47 · Urlaub › Einsatz-Freigabe zurücknehmen.
  //
  //  L ECRAN N EST PAS CELUI QUE LA FICHE NOMME EN PREMIER : la file des
  //  Einsatz-Freigaben est rendue par `abwesenheit/components/
  //  AbwesenheitenView.jsx` (section « EINSATZ FREIGEBEN — … »), donc sous
  //  KOMMUNIKATION > Abwesenheiten ; `urlaubverw` (Verwaltung > Urlaub) ne la
  //  porte pas. La fiche nomme les deux, on prend celui qui existe.
  //
  //  La reprise n est offerte que sur une decision HUMAINE (freigegeben /
  //  abgelehnt) : ⊘ hinfällig et ⊘ entfallen ne sont la decision de personne.
  //  Quand rien n est tranche, on tranche d abord « ✕ Ablehnen — Schicht
  //  bleibt » : ce cote-la ne sort AUCUN homme de ses Schichten, donc ne
  //  touche ni le plan ni la paie que l oracle attend.
  // ------------------------------------------------------------
  "chefin-einsatzfreigabe-zurueck": async (page, o, g) => {
    const nav = await ecran(page, o, "KOMMUNIKATION", "Abwesenheiten", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Abwesenheiten » inatteignable : ${nav.grund}` };

    const lesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /EINSATZ FREIGEBEN/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) return { da: false, sektionen: [...document.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 10) };
      const offen = [...sec.querySelectorAll(".kf-item.orange")].map((k) => ({
        texte: n(k.innerText).slice(0, 220),
        kannEntscheiden: !!k.querySelector(".fakt .bst-nein"),
      }));
      const entschieden = [...sec.querySelectorAll(".abw-fg-entschieden")].map((z) => ({
        texte: n(z.innerText).slice(0, 220),
        rueckweg: [...z.querySelectorAll("button")].some((b) => /zur[üu]cknehmen/i.test(n(b.innerText))),
      }));
      return { da: true, titel: n(((sec.querySelector(".sec-t") || {}).innerText) || ""), offen, entschieden };
    });

    let lu = await lesen();
    if (!lu.da) {
      return { statut: "BLOCKED", lu,
        grund: "la section « EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT » n'est pas rendue : `EinsatzFreigaben` ne s'affiche QUE s'il existe au moins une Freigabe (offene ou entschiedene). Precondition a fabriquer par le pupitre : un Urlaub approuve qui rencontre une Schicht planifiee" };
    }

    const vorbedingung = [];
    let ziel = (lu.entschieden || []).find((z) => z.rueckweg);

    // Precondition fabriquee a l'ecran, du cote qui ne bouge rien.
    if (!ziel) {
      const auf = (lu.offen || []).find((k) => k.kannEntscheiden);
      if (!auf) {
        return { statut: "BLOCKED", lu,
          grund: "aucune Einsatz-Freigabe tranchee ne porte « ↩ Entscheidung zurücknehmen », et aucune demande ouverte n'offre ses deux boutons : le geste n'a rien a reprendre" };
      }
      const marke = auf.texte.slice(0, 40);
      const pose = await feldInKarte(page, { karteSel: ".kf-item.orange", marke, feldSel: "textarea.inp.ta", wert: "BE-Lauf 07.10 — Schicht bleibt stehen, Baustelle hält ohne Ersatz nicht." });
      if (!pose.ok) return { statut: "FAIL", lu: { auf, champ: pose }, grund: `le champ « Grund (bei Ablehnung Pflicht) » est introuvable : ${pose.grund}` };
      await warten(400);
      const r = await knopfInKarte(page, { karteSel: ".kf-item.orange", marke, wort: "Ablehnen", btnSel: ".fakt .bst-nein" });
      if (!r.ok) return { statut: "FAIL", lu: { auf, clic: r }, grund: `le bouton « ✕ Ablehnen — Schicht bleibt » reste ferme alors que le motif est saisi (${r.grund})` };
      const b = await frageBeantworten(page);
      if (!b.ok) return { statut: "FAIL", lu: { auf, boite: b.boite }, grund: `« Freigabe wirklich ablehnen? » : ${b.grund}` };
      const nach = await bis(lesen, (x) => x.da && (x.entschieden || []).some((z) => z.rueckweg), 30);
      if (!nach.ok) {
        const toast = await toastLesen(page);
        return { statut: "BLOCKED", lu: { auf, danach: nach.lu, toast },
          grund: `la decision ne se relit pas dans la liste des tranchees (30 s)${toast ? ` — l'ecran dit : « ${toast} » (mois clos ?)` : ""}` };
      }
      lu = nach.lu;
      ziel = (lu.entschieden || []).find((z) => z.rueckweg);
      vorbedingung.push("Einsatz-Freigabe tranchee a l'ecran du cote « ✕ Ablehnen — Schicht bleibt » (le plan ne bouge pas) pour avoir une decision a reprendre");
    }

    const vorher = ziel;
    const marke = ziel.texte.slice(0, 40);
    const r = await page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".abw-fg-entschieden")].find((x) => n(x.innerText).startsWith(marke));
      const b = z && [...z.querySelectorAll("button")].find((x) => /zur[üu]cknehmen/i.test(n(x.innerText)) && !x.disabled);
      if (!b) return { ok: false, grund: "le bouton « ↩ Entscheidung zurücknehmen » est absent ou ferme sur la ligne" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, marke);
    if (!r.ok) return { statut: "BLOCKED", lu: { vorher, clic: r }, grund: r.grund };

    // La boite EXIGE son motif (« Warum wird die Entscheidung zurückgenommen? »).
    const b = await frageBeantworten(page, "BE-Lauf 07.10 — Ersatz ist abgesprungen, der Konflikt muss erneut entschieden werden.");
    if (!b.ok) return { statut: "FAIL", lu: { vorher, boite: b.boite }, grund: `« Entscheidung zurücknehmen — Grund ist Pflicht » : ${b.grund}` };

    // RELECTURE : la ligne tranchee a disparu, la demande est revenue au
    // groupe des OUVERTES (elle y reprend ses deux boutons de decision).
    const nach = await bis(lesen,
      (x) => x.da && !(x.entschieden || []).some((z) => z.texte.startsWith(marke.slice(0, 24)))
        && (x.offen || []).length > (lu.offen || []).length, 30);
    if (!nach.ok) {
      const toast = await toastLesen(page);
      // Deuxieme lecture, plus tolerante : la ligne a-t-elle au moins quitte
      // les tranchees ? Le compte des ouvertes peut se recalculer plus tard.
      const partie = !(nach.lu.entschieden || []).some((z) => z.texte.startsWith(marke.slice(0, 24)));
      if (!partie) {
        return { statut: "FAIL", lu: { vorher, danach: nach.lu, toast },
          grund: `la decision se relit encore comme tranchee apres la reprise (30 s accordees)${toast ? ` — l'ecran dit : « ${toast} » (mois clos ?)` : ""}` };
      }
      return { statut: "FAIL", lu: { vorher, danach: nach.lu, toast },
        grund: "la decision a quitte les tranchees mais la demande ne reparait pas dans les Freigaben OUVERTES : l'ecran ne redit pas « wieder offen »" };
    }
    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : une decision etait deja prise",
        ecran: "KOMMUNIKATION > Abwesenheiten (la file vit dans AbwesenheitenView, pas dans urlaubverw)",
        zeile_vorher: vorher.texte,
        offene_vorher: (lu.offen || []).length,
        offene_nachher: (nach.lu.offen || []).length,
        offene_zeilen: (nach.lu.offen || []).map((k) => k.texte).slice(0, 4),
        wartete_s: nach.wartete_s,
      },
    };
  },

  // ------------------------------------------------------------
  //  S47 · Projekte › Nachtrag genehmigen / ablehnen.
  //
  //  §9.3 : « nur die Geschäftsführung entscheidet über einen Nachtrag », et
  //  NACHTRAG_UEBERGANG n autorise genehmigt/abgelehnt QUE depuis
  //  « eingereicht ». Les deux issues se jouent donc sur UN Nachtrag fabrique
  //  ici a 0,00 € : un Nachtrag genehmigt entre dans `nachtragErloesCt`, donc
  //  dans le Gewinn du Zahlen-Cockpit — a zero euro il exerce la porte sans
  //  ajouter un centime que l oracle du monde ne connait pas.
  //
  //  Le chemin joue : erfasst → pruefung → eingereicht → ABGELEHNT (motif
  //  obligatoire) → pruefung → eingereicht → GENEHMIGT. Les deux verdicts du
  //  titre, relus chacun dans sa pastille.
  // ------------------------------------------------------------
  "chefin-nachtrag": async (page, o, g) => {
    const betreff = `${MARKE} · Nachtrag`;
    const nav = await ecran(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", 3000);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran « Projekte & Nachträge » (projekte) inatteignable : ${nav.grund}` };

    // ① Ouvrir un projet — l'etage 1 est une liste de cartes cliquables.
    const projekt = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item.klickbar")][0];
      if (!k) return { ok: false, grund: "aucune carte de projet a l'ecran (« Noch kein Projekt »)" };
      const titel = n((k.querySelector(".kf-item-t") || {}).innerText || "");
      k.scrollIntoView({ block: "center", behavior: "instant" }); k.click();
      return { ok: true, titel };
    });
    if (!projekt.ok) {
      return { statut: "BLOCKED", lu: projekt,
        grund: `${projekt.grund} : un Nachtrag ne peut exister sans projet. Precondition a fabriquer par le pupitre : un Projekt (« ➕ Neues Projekt », ou repris des numeros du plan)` };
    }
    await warten(2500);

    // `marke` designe la ligne : par defaut le betreff du temoin BE-GF2 (les
    // deux verdicts du titre), sinon la liste de fragments que le maillon de
    // service ⑦ lui passe (numero + betreff d un Nachtrag BE-PM). Meme regle
    // que `knopfInKarte` : tous les fragments doivent etre dans la ligne.
    const nachtragLesen = (marke = betreff) => page.evaluate((marke) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const teile = [].concat(marke).filter(Boolean).map(String);
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
      if (!sec) return { sektion: false };
      const k = [...sec.querySelectorAll(".kf-liste .kf-item")].find((x) => teile.every((t) => n(x.innerText).includes(t)));
      if (!k) return { sektion: true, da: false, titel: n(((sec.querySelector(".sec-t") || {}).innerText) || "") };
      const chipEls = [...k.querySelectorAll(".kf-item-h .kf-chip")];
      const chips = chipEls.map((c) => n(c.innerText));
      return {
        sektion: true, da: true,
        nr: chips[0] || null,
        status: chips[1] || null,
        // La CLASSE de la pastille (STATUS_CHIP : eingereicht = orange,
        // genehmigt = gruen) : le mot se traduit, la classe non.
        statusKlasse: chipEls[1] ? n(chipEls[1].className).replace("kf-chip", "").trim() : null,
        boutons: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter(Boolean),
        entscheidzeile: (() => { const f = [...k.querySelectorAll(".fns")].map((x) => n(x.innerText)).find((t) => /^⚖/.test(t)); return f || null; })(),
        texte: n(k.innerText).slice(0, 300),
      };
    }, marke);

    let lu = await nachtragLesen();
    if (!lu.sektion) {
      return { statut: "BLOCKED", lu: { projekt, lu },
        grund: `le projet « ${projekt.titel} » est ouvert mais sa section « NACHTRÄGE » n'est pas rendue` };
    }
    const vorbedingung = [];

    // ② Le Nachtrag — fabrique a 0,00 € s'il manque.
    if (!lu.da) {
      // « ➕ Nachtrag frei erfassen » — la saisie LIBRE, pour ce que la machine
      // ne detecte pas. Son absence signifie que le profil n'a pas le domaine
      // `nachtrag` (darfSchreiben), et alors rien de ce lot n'est jouable ici.
      if (!await klick(page, "Nachtrag frei erfassen", { tag: "button" })) {
        return { statut: "BLOCKED", lu: { projekt, lu },
          grund: "le bouton « ➕ Nachtrag frei erfassen » est absent de la section NACHTRÄGE : le droit d'ecriture `nachtrag` manque a ce profil, ou aucun Nachtrag ne peut etre fabrique" };
      }
      await warten(900);
      const f = await page.evaluate((betreff) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const setI = (el, v) => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const grid = [...document.querySelectorAll(".fgrid")]
          .find((x) => [...x.querySelectorAll("button")].some((b) => /Erfassen/i.test(n(b.innerText))));
        if (!grid) return { ok: false, grund: "le volet de saisie libre ne s'est pas ouvert" };
        const champs = [...grid.querySelectorAll("input.inp")];
        if (!champs.length) return { ok: false, grund: "le volet ne porte aucun champ" };
        setI(champs[0], betreff);                       // Betreff
        const betrag = grid.querySelector("input.w-betrag");
        if (betrag) setI(betrag, "0");                  // 0,00 € — aucun euro invente
        const letzte = champs[champs.length - 1];
        if (letzte !== champs[0]) setI(letzte, "BE-Lauf 07.10 — Prüfung der Entscheidungs-Tür (§9.3).");
        return { ok: true, felder: champs.length };
      }, betreff);
      if (!f.ok) return { statut: "BLOCKED", lu: { projekt, f }, grund: `fabrication du Nachtrag impossible : ${f.grund}` };
      await warten(400);
      if (!await klick(page, "Erfassen", { tag: ".fgrid button" })) {
        return { statut: "FAIL", lu: { projekt, f }, grund: "le bouton « ⚖ Erfassen » du volet libre est introuvable" };
      }
      const erschien = await bis(nachtragLesen, (x) => x.da, 25);
      if (!erschien.ok) return { statut: "FAIL", lu: erschien.lu, grund: `le Nachtrag « ${betreff} » ne se relit pas dans la section NACHTRÄGE 25 s apres « Erfassen »` };
      lu = erschien.lu;
      vorbedingung.push("Nachtrag fabrique a l'ecran, 0,00 € (l'Erlös du projet ne bouge pas)");
    }

    /** Un pas du circuit : le bouton « → <mot> », sa boite quand il tranche,
     *  puis la pastille relue. */
    const pas = async (wort, erwartet, notiz, marke = betreff) => {
      if (notiz) {
        const p = await feldInKarte(page, { karteSel: ".kf-liste .kf-item", marke, feldSel: "input.inp", wert: notiz });
        if (!p.ok) return { ok: false, grund: `le champ « Grund der Entscheidung » est introuvable : ${p.grund}` };
        await warten(300);
      }
      const r = await knopfInKarte(page, { karteSel: ".kf-liste .kf-item", marke, wort });
      if (!r.ok) return { ok: false, grund: `le bouton « → ${wort} » manque sur le Nachtrag (${r.grund})`, clic: r };
      if (notiz) {
        const b = await frageBeantworten(page);
        if (!b.ok) return { ok: false, grund: `« Bist du sicher? » sur « ${wort} » : ${b.grund}`, boite: b.boite };
      }
      const nach = await bis(() => nachtragLesen(marke),
        (x) => x.da && String(x.status || "").toLowerCase() === erwartet, 30);
      if (!nach.ok) {
        const toast = await toastLesen(page);
        return { ok: false, lu: nach.lu, toast, grund: `la pastille du Nachtrag ne passe pas a « ${erwartet} » (30 s)${toast ? ` — l'ecran dit : « ${toast} »` : ""}` };
      }
      return { ok: true, lu: nach.lu };
    };

    const etappen = [];
    const status0 = String(lu.status || "").toLowerCase();

    // ③ Jusqu'a « eingereicht » — les deux verdicts ne partent que de la.
    if (status0 !== "eingereicht" && status0 !== "genehmigt" && status0 !== "abgelehnt") {
      if (status0 === "erfasst") {
        const p = await pas("Prüfung", "pruefung", null);
        if (!p.ok) return { statut: "BLOCKED", lu: { etappen, ...p }, grund: `le circuit s'arrete avant la decision : ${p.grund}` };
        etappen.push({ nach: "pruefung", status: p.lu.status });
      }
      const p2 = await pas("einreichen", "eingereicht", null);
      if (!p2.ok) return { statut: "BLOCKED", lu: { etappen, ...p2 }, grund: `le circuit s'arrete avant la decision : ${p2.grund}` };
      etappen.push({ nach: "eingereicht", status: p2.lu.status });
      lu = p2.lu;
    }

    // ④ PREMIER VERDICT — « abgelehnt (Kunde) », motif obligatoire.
    if (String(lu.status || "").toLowerCase() === "eingereicht") {
      const p = await pas("abgelehnt", "abgelehnt", "BE-Lauf 07.10 — der Kunde erkennt den Nachtrag nicht an.");
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: p.grund };
      etappen.push({ nach: "abgelehnt", status: p.lu.status, zeile: p.lu.entscheidzeile });
      lu = p.lu;
    }

    // ⑤ Le refus se RETRAVAILLE (NACHTRAG_UEBERGANG.abgelehnt = ["pruefung"]).
    if (String(lu.status || "").toLowerCase() === "abgelehnt") {
      const p = await pas("Prüfung", "pruefung", null);
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: `un refus doit pouvoir repartir en Prüfung : ${p.grund}` };
      etappen.push({ nach: "pruefung", status: p.lu.status });
      const p2 = await pas("einreichen", "eingereicht", null);
      if (!p2.ok) return { statut: "FAIL", lu: { etappen, ...p2 }, grund: p2.grund };
      etappen.push({ nach: "eingereicht", status: p2.lu.status });
      lu = p2.lu;
    }

    // ⑥ SECOND VERDICT — « genehmigt (Kunde) ».
    if (String(lu.status || "").toLowerCase() === "eingereicht") {
      const p = await pas("genehmigt", "genehmigt", "BE-Lauf 07.10 — Kunde bestätigt, Auftragsnummer folgt.");
      if (!p.ok) return { statut: "FAIL", lu: { etappen, ...p }, grund: p.grund };
      etappen.push({ nach: "genehmigt", status: p.lu.status, zeile: p.lu.entscheidzeile });
      lu = p.lu;
    }

    const abgelehnt = etappen.find((e) => e.nach === "abgelehnt");
    const genehmigt = etappen.find((e) => e.nach === "genehmigt");
    if (!abgelehnt || !genehmigt) {
      return { statut: "FAIL", lu: { projekt, etappen, letzter: lu },
        grund: `une seule des deux issues du titre a ete jouee et relue (abgelehnt: ${!!abgelehnt}, genehmigt: ${!!genehmigt})` };
    }

    // ⑦ MAILLON DE SERVICE — la precondition de « pm-nachtrag-abrechnen ».
    //
    //  POURQUOI ICI. Le lot projektmanager-1 depose (pm-nachtrag-circuit) un
    //  Nachtrag « eingereicht » marque BE-PM, puis veut le facturer
    //  (pm-nachtrag-abrechnen) ; ce dernier pas ne part que de « genehmigt »,
    //  et accorder est reserve a la Geschäftsführung (SCHREIB_BEREICHE.
    //  nachtrag_entscheiden = master, chefin). Le compte projektmanager ne
    //  peut donc jamais fabriquer sa propre precondition : il reste BLOCKED.
    //  La chefin, elle, est deja sur cet ecran, avec ce droit. Elle accorde
    //  ici ce que le lot PM cherchera — et RIEN d autre.
    //
    //  CE QUI EST PRIS POUR CIBLE, ET CE QUI NE L EST PAS. Seule une ligne
    //  « eingereicht » dont la Begründung (« 💬 BE-PM <lauf> … ») ou le
    //  betreff porte « BE-PM », dans les projets dont le titre commence par
    //  « BE- » (BE_PREFIX du lot PM), les huit premiers : exactement la
    //  fenetre que pm-nachtrag-abrechnen ouvre. Les Nachträge de la campagne
    //  (sans marque) et le temoin BE-GF2 de cette recette (betreff
    //  « BE-GF2 · Nachtrag », Begründung « BE-Lauf 07.10 … ») ne portent pas
    //  « BE-PM » et ne sont donc jamais vises. pm-nachtrag-abrechnen
    //  reconnait sa cible par `begruendung.startsWith("BE-PM")` : on note
    //  pour chaque accord si CE critere est rempli (`abrechnen_findet`), pour
    //  que le pupitre sache d avance si le rejeu du lot PM la trouvera.
    //
    //  CE MAILLON NE JUGE PAS. Les deux verdicts du titre sont rendus plus
    //  haut ; ce qui echoue ici se consigne dans lu.pm_vorbereitet_fehler et
    //  ne devient ni un FAIL de la chefin ni un PASS de complaisance. Une
    //  exception ne fait pas tomber la recette : try/catch, consigne.
    //  Rejoue, il ne trouve plus rien d « eingereicht » (accorde hier, ou
    //  deja facture par le lot PM) et rend pm_vorbereitet = [].
    const PM_MARKE = "BE-PM";
    const PM_NOTIZ = "BE-Lauf 07.10 — Freigabe für pm-nachtrag-abrechnen (Vorbedingung)";
    const pmVorbereitet = [];
    const pmFehler = [];
    try {
      /** Toutes les lignes de la section NACHTRÄGE du projet ouvert ; null
       *  tant que la section n est pas rendue (etage 1, ou projet en cours
       *  d ouverture). Memes ancres que `nachtraegeLesen` du lot PM, pour
       *  que ce qu on accorde soit ce qu il relira. */
      const nachtraegeAlle = () => page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => /^NACHTR[ÄA]GE/i.test(n(((s.querySelector(".sec-t") || {}).innerText) || "")));
        if (!sec) return null;
        return [...sec.querySelectorAll(".kf-liste .kf-item")].map((k) => {
          const chipEls = [...k.querySelectorAll(".kf-item-h .kf-chip")];
          return {
            nr: chipEls[0] ? n(chipEls[0].innerText) : null,
            status: chipEls[1] ? n(chipEls[1].innerText) : null,
            statusKlasse: chipEls[1] ? n(chipEls[1].className).replace("kf-chip", "").trim() : null,
            betreff: n((k.querySelector(".kf-item-t") || {}).innerText),
            // La Begründung, rendue « 💬 <texte> » dans la ligne meta
            // (ProjekteBereich.jsx) : la seule marque DURABLE du lot PM.
            begruendung: (() => {
              const s = [...k.querySelectorAll(".kf-item-z .fns")].map((x) => n(x.innerText)).find((t) => t.startsWith("💬"));
              return s ? s.replace(/^💬\s*/, "") : "";
            })(),
            // Le champ « Grund der Entscheidung » n est rendu QUE devant une
            // ligne d ou genehmigt/abgelehnt partent — « eingereicht », pour
            // un profil qui decide. Un temoin de STRUCTURE, qui ne se
            // traduit pas, la ou le mot de la pastille passe par tt().
            grundFeld: !!k.querySelector("label.lbl input.inp"),
            uebergaenge: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)).filter((t) => t.startsWith("→")),
          };
        });
      });
      // « eingereicht » : le mot de la pastille (sans la casse, un CSS la
      // met en capitales), OU la pastille orange avec le champ de decision
      // (pruefung est orange aussi, mais n a pas ce champ).
      const istEingereicht = (z) => /^eingereicht$/i.test(String(z.status || ""))
        || (z.grundFeld && String(z.statusKlasse || "").split(/\s+/).includes("orange"));
      const traegtPM = (z) => String(z.begruendung || "").includes(PM_MARKE) || String(z.betreff || "").includes(PM_MARKE);

      /** L etage 1, la liste des projets — sans section NACHTRÄGE et avec
       *  des cartes cliquables. */
      const listeDa = () => page.evaluate(() => document.querySelectorAll(".kf-item.klickbar").length > 0
        && ![...document.querySelectorAll("section.sec .sec-t")].some((t) => /^NACHTR[ÄA]GE/i.test((t.innerText || "").replace(/\s+/g, " ").trim())));

      /** Retour a l etage 1 : le bouton « ← Alle Projekte » de l en-tete du
       *  projet (la fleche ne se traduit pas, le mot si). A defaut, sortir de
       *  la vue et y revenir REMONTE le composant (offenId repart a null),
       *  comme le fait `zurListe` du lot PM. */
      const zurListe = async () => {
        await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const b = [...document.querySelectorAll(".sec-act button")].find((x) => n(x.innerText).startsWith("←"));
          if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
        });
        let da = await bis(listeDa, (x) => x === true, 15, 400);
        if (!da.ok) {
          await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben", { vue: "todos" });
          await warten(600);
          await ecran(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", 1500);
          da = await bis(listeDa, (x) => x === true, 15, 400);
        }
        return da.ok;
      };

      /** Les titres des cartes du bloc BE, dans l ordre de l ecran — le meme
       *  filtre (`startsWith("BE-")`) que pm-nachtrag-abrechnen. */
      const beProjekte = () => page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll(".kf-item.klickbar")]
          .map((k) => n((k.querySelector(".kf-item-t") || {}).innerText)).filter((t) => t.startsWith("BE-"));
      });

      /** Ouvre la carte au titre exact et attend la section NACHTRÄGE. */
      const oeffnen = async (titel) => {
        const ok = await page.evaluate((t) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const k = [...document.querySelectorAll(".kf-item.klickbar")]
            .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText) === t);
          if (!k) return false;
          k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return true;
        }, titel);
        if (!ok) return { ok: false, grund: `aucune carte ne porte le titre « ${titel} »` };
        const auf = await bis(nachtraegeAlle, (x) => Array.isArray(x), 20, 400);
        return auf.ok ? { ok: true, zeilen: auf.lu }
          : { ok: false, grund: "la carte est cliquee mais la section NACHTRÄGE ne se rend pas (20 s)" };
      };

      if (!await zurListe()) {
        pmFehler.push({ schritt: "zur Liste",
          grund: "l etage 1 (liste des projets) ne se rend pas, ni apres « ← Alle Projekte » ni apres le detour par Meine Aufgaben" });
      } else {
        const fenster = (await beProjekte()).slice(0, 8);
        for (const titel of fenster) {
          const auf = await oeffnen(titel);
          if (!auf.ok) {
            pmFehler.push({ projekt: titel, schritt: "öffnen", grund: auf.grund });
            if (!await zurListe()) break;
            continue;
          }
          const ziele = auf.zeilen.filter((z) => istEingereicht(z) && traegtPM(z));
          for (const z of ziele) {
            // Le numero ET le betreff designent la ligne : le numero seul
            // repart a N-001 dans chaque projet, le betreff seul peut se
            // repeter d un lancement a l autre.
            const marke = [z.nr, z.betreff].filter(Boolean);
            const p = await pas("genehmigt", "genehmigt", PM_NOTIZ, marke);
            if (!p.ok) {
              pmFehler.push({ projekt: titel, nr: z.nr, betreff: z.betreff, schritt: "genehmigt", grund: p.grund });
              continue;
            }
            // La pastille relue deux fois : le MOT (par `pas`) et la CLASSE
            // verte de STATUS_CHIP.genehmigt — celle que le lot PM filtre.
            const nach = await bis(() => nachtragLesen(marke),
              (x) => x.da && String(x.statusKlasse || "").split(/\s+/).includes("gruen"), 15, 400);
            pmVorbereitet.push({
              projekt: titel, nr: z.nr, betreff: z.betreff, begruendung: z.begruendung,
              status_vorher: z.status,
              status_nachher: (nach.lu && nach.lu.status) || (p.lu && p.lu.status) || null,
              klasse_nachher: (nach.lu && nach.lu.statusKlasse) || null,
              pastille_gruen: nach.ok,
              abrechnen_findet: String(z.begruendung || "").startsWith(PM_MARKE),
              notiz: PM_NOTIZ,
            });
            if (!nach.ok) {
              pmFehler.push({ projekt: titel, nr: z.nr, schritt: "Pastille",
                grund: `le mot dit « ${nach.lu && nach.lu.status} » mais la classe « ${nach.lu && nach.lu.statusKlasse} » n est pas verte (15 s)` });
            }
          }
          if (!await zurListe()) {
            pmFehler.push({ projekt: titel, schritt: "zur Liste", grund: "retour a l etage 1 impossible apres ce projet" });
            break;
          }
        }
      }
    } catch (e) {
      pmFehler.push({ schritt: "Ausnahme", grund: String((e && e.message) || e).slice(0, 300) });
    }

    return {
      statut: "PASS",
      lu: {
        vorbedingung: vorbedingung.join(" ; ") || "aucune : le Nachtrag du lot existait deja",
        rueckstand: `un Nachtrag « ${betreff} » a 0,00 € reste « genehmigt » sur le projet ${projekt.titel} — il n'ajoute aucun euro a l'Erlös`,
        projekt: projekt.titel,
        nachtrag: `${lu.nr || "?"} · ${betreff} · ${eur(0).trim()}`,
        urteil_1_abgelehnt: abgelehnt,
        urteil_2_genehmigt: genehmigt,
        etappen,
        texte: lu.texte,
        // ⑦ — ce que la chefin a accorde pour le lot PM ; [] quand rien
        // d « eingereicht » ne portait BE-PM. Les echecs du maillon, s il y
        // en a, sous pm_vorbereitet_fehler : jamais dans le verdict.
        pm_vorbereitet: pmVorbereitet,
        ...(pmFehler.length ? { pm_vorbereitet_fehler: pmFehler } : {}),
      },
    };
  },
};
