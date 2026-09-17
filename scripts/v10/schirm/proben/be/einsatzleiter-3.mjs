// ============================================================
//  BLOC BE · einsatzleiter · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S31  einsatzleiter-unbest-fall-erledigt  Bestätigungen — marquer un Planungs-Fall comme résolu
//   S32  einsatzleiter-wa-rueckmeldung  WhatsApp-Rückmeldung — envoyer le plan, relancer, marquer bestätigt, retirer un jour
//   S32  einsatzleiter-durch-alle-bestaetigen  Durchführung — « Alle offenen als durchgeführt bestätigen »
//   S32  einsatzleiter-durch-nicht-durchgefuehrt  Durchführung — « Nicht durchgeführt » (Schicht non payée, motif obligatoire)
//   S33  einsatzleiter-durch-zuruecknehmen  Durchführung — « Feststellung zurücknehmen »
//   S33  einsatzleiter-praesenz-kontrolle  Durchführung › Präsenz-Kontrolle — Plan ⇄ Realität
//   S33  einsatzleiter-durch-klaerung-ln  Durchführung › Klärungen des LN-Managements — répondre
//   S34  einsatzleiter-durch-klaerung-lohn  Durchführung › Klärungen des Lohnbüros — répondre (Bloc 13)
//   S34  einsatzleiter-antr-krank-decider  Anträge — décider une Krankmeldung (seule exception d'Anträge qu'elle tranche)
//   S34  einsatzleiter-antr-urlaub-voir  Anträge — voir un Urlaub ou un Tausch (sans pouvoir décider)
// ============================================================
//
//  CE QUE CE LOT SAIT DE SES ECRANS, ET OU IL L'A LU.
//
//  · Le menu. Les six entrees de ce lot vivent toutes dans le groupe
//    KOMMUNIKATION (App.jsx l.2035) : « WhatsApp » (vue `wa`),
//    « Bestätigungen » (vue `unbest`), « Durchführung » (vue `durchfuehrung`),
//    « Anträge » (vue `antr`). ATTENTION : « Bestätigungen » existe DEUX FOIS
//    dans le menu, a la lettre — l'autre est la Personalakte, sous PERSONAL &
//    KOSTEN. On passe donc par `data-view`, le seul nom unique de ce menu
//    (naviZu, option `vue`), jamais par le libelle seul.
//
//  · La semaine. Les quatre vues sont bornees a la SEMAINE affichee : le
//    WeekPicker est rendu pour `plan, bilanz, wa, unbest, fuel, material, ln,
//    durchfuehrung, msgs` (App.jsx l.3220) et l'index de semaine vit dans
//    l'ecran Dispo, il survit au changement de vue. On choisit donc la semaine
//    du geste UNE FOIS sur le Wochenplan (`wocheSichern`), puis on navigue.
//
//  · Les statuts se lisent dans leur PASTILLE, jamais dans un bouton. Sur le
//    board Durchführung, `DURCH_META` (durchfuehrung/logic.js l.40) donne la
//    CLASSE : `green` pour « Durchgeführt », `red` pour « Nicht durchgeführt »,
//    `slate` pour « Noch nicht bestätigt ». On lit la classe, pas le mot :
//    « Durchgeführt » est contenu dans « Nicht durchgeführt », et le libelle
//    est traduit dans six langues.
//
//  · Les boutons d'une ligne se visent par leur CLASSE, pour la meme raison :
//    `button.bst-ok` = « ✓ Durchgeführt », `button.btn-ghost.sm` = « ✗ Nicht
//    durchgeführt », `button.linkbtn` = « ↩ Feststellung zurücknehmen »
//    (DurchfuehrungBoard.jsx l.515-534). Se tromper de bouton retire une paie.
//
//  · Le bouton de MASSE (« ✓ Alle offenen als durchgeführt bestätigen (N) »)
//    porte la meme classe `bst-ok` que celui d'une ligne. Il s'en distingue
//    par le fait qu'il ne vit PAS dans un `.kf-item` (l.465-474). C'est ce
//    test-la qui le trouve, jamais un compte de boutons.
//
//  · Toute question passe par la boite de la maison (`frage()`,
//    components/Bestaetigen.jsx) : `.modal-bg .modal.frage-box`, champ
//    `.frage-voll`, validation `.m-actions button.btn-prim`. Un geste arrete
//    sur cette boite ne rend NI erreur NI compte : on confirme, puis on relit
//    la liste. C'est la 10e forme du faux vert.
//
//  CE QUE CE LOT S'INTERDIT DE TOUCHER. Le staging porte la campagne VT2609
//  jouee sur quatorze jours. Une recette a le droit de defaire CE QU'ELLE A
//  FABRIQUE ELLE-MEME ; elle n'a pas le droit de supprimer, annuler, defaire
//  ou rouvrir un objet TROUVE dans le monde — ni pour jouer sa fonction, ni
//  pour se fabriquer une precondition. Trois refus concrets vivent ici :
//   · « Feststellung zurücknehmen » ne joue QUE sur une ligne « Durchgeführt ».
//     Retracter un « Nicht durchgeführt » effacerait la penalite, la cloche et
//     le retrait de conduite d'un constat que la recette ne sait pas reposer.
//   · Le geste de MASSE ne joue que si la SEULE ligne ouverte est celle que la
//     recette vient d'ouvrir : il ecrit sur toutes les autres, et elles sont
//     des decisions de paie que personne n'a encore prises.
//   · La Krankmeldung remise en file est forcement une GENEHMIGT : une
//     abgelehnt ou une storniert rouverte ressortirait approuvee.
//  Quand la precondition ne peut pas se fabriquer sans toucher au monde, le
//  verdict est BLOCKED et il NOMME ce qui manque. Un BLOCKED honnete vaut mieux
//  qu'un vert paye par une donnee detruite.
//
//  CE QUE CE LOT REMET EN PLACE APRES LUI. Trois fonctions defont puis
//  refont une decision de paie (« Nicht durchgeführt », « zurücknehmen », le
//  geste de masse). Chacune note l'etat d'AVANT, joue son fait, le relit, PUIS
//  remet la ligne a « Durchgeführt » par la porte de l'application (jamais par
//  la base) et relit la remise en place — `wiederDurchgefuehrt` joue aussi le
//  formulaire de correction du mois clos, ou le bouton n'ecrit rien sans motif.
//  `lu.wiederhergestellt` (ou `schritte.wiederhergestellt`) porte ce second
//  constat. Quand la remise en place echoue, le verdict le DIT dans son
//  `grund` : la ligne reste ouverte et attend le pupitre. Ce n'est pas une
//  note de bas de page.
// ============================================================
import {
  warten, texte, verlauf, schreibungenAbwarten, norm,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import {
  zumWochenplan, wocheSichern, toastsHorchen, toastsHolen,
} from "../_rz-el-gemeinsam.mjs";

/** Le jour du lauf BE : l'horloge de la page y est posee par be-lauf.mjs
 *  (2026-10-07 a 10:00, heure de Berlin). La semaine du geste est donc celle
 *  du lundi 05.10.2026. */
const TAG = "2026-10-07";

/** Le motif que ce lot ecrit quand l'application en exige un. Il se relit
 *  dans le Verlauf et dit d'ou vient le geste : un journal ou personne ne
 *  sait pourquoi une decision a bouge ne vaut rien. */
const MOTIF = "VT2609 · Bloc BE — Funktionsprüfung am Bildschirm";
const MOTIF_ZURUECK = "VT2609 · Bloc BE — Wiederherstellung des Vorzustands";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT
// ------------------------------------------------------------

/** Un clic qui se MESURE. Trois pieges de la maison y sont fermes d'un coup :
 *  le bouton desactive (un clic qui ne peut rien faire n'est pas un clic), le
 *  bouton hors ecran (« un clic hors ecran reste vert »), et le bouton
 *  RECOUVERT par un voile — `elementFromPoint` dit qui recoit vraiment le
 *  doigt. Rend { ok, text, rect } ou { ok:false, grund }. */
const klickSicher = (page, opts) => page.evaluate((o) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wurzel = o.wurzelSel ? [...document.querySelectorAll(o.wurzelSel)][o.wurzelIndex || 0] : document;
  if (!wurzel) return { ok: false, grund: `la racine « ${o.wurzelSel} » n° ${o.wurzelIndex || 0} est absente de l'écran` };
  const kandidaten = [...wurzel.querySelectorAll(o.knopfSel)];
  const b = kandidaten[o.knopfIndex || 0];
  if (!b) return { ok: false, grund: `aucun « ${o.knopfSel} » n° ${o.knopfIndex || 0} dans « ${o.wurzelSel || "la page"} » (${kandidaten.length} trouvé(s))` };
  const txt = t(b);
  if (b.disabled || b.getAttribute("aria-disabled") === "true")
    return { ok: false, grund: `« ${txt} » est désactivé${b.title ? ` (« ${b.title} »)` : ""}`, text: txt, titel: b.title || "" };
  b.scrollIntoView({ block: "center" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${txt} » n'a aucune surface à l'écran`, text: txt };
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
    return { ok: false, grund: `« ${txt} » tombe hors de la fenêtre (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})`, text: txt };
  const dessus = document.elementFromPoint(cx, cy);
  const erreichbar = !!dessus && (dessus === b || b.contains(dessus) || dessus.contains(b));
  if (!erreichbar)
    return { ok: false, grund: `« ${txt} » est recouvert en ${cx},${cy} par « ${dessus ? (dessus.className || dessus.tagName) : "rien"} »`, text: txt };
  b.click();
  return { ok: true, text: txt, rect: { x: cx, y: cy, w: Math.round(r.width), h: Math.round(r.height) } };
}, opts);

/** Ce que la boite de la maison affiche, ou null si aucune n'est ouverte. */
const frageLesen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const ok = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: t(b.querySelector(".modal-h b")),
    text: t(b.querySelector(".frage-t")),
    details: t(b.querySelector(".frage-det")).slice(0, 300),
    feld: !!b.querySelector(".frage-voll"),
    okText: t(ok),
    okAus: !!(ok && ok.disabled),
    okTitel: (ok && ok.title) || "",
  };
});

/** Attend la boite de la maison, y pose `text` si elle porte un champ, la
 *  valide, et ATTEND QU'ELLE NE SOIT PLUS LA. Le clic n'est pas la preuve :
 *  `Bestaetigen.jsx` ne se demonte qu'une fois `onOk` traite par l'appelant,
 *  et l'ecriture peut prendre plusieurs secondes. Une boite REMPLACEE par une
 *  autre (chaine de deux questions) compte comme fermee : la question posee
 *  est faite. */
async function frageAntworten(page, { text = null, sekunden = 15, zuSekunden = 60 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let boite = null;
  for (;;) {
    boite = await frageLesen(page);
    if (boite) break;
    if (Date.now() > fin) return { da: false, ok: false, grund: `aucune boîte de la maison (.frage-box) en ${sekunden} s` };
    await warten(400);
  }
  let feldGesetzt = null;
  if (text != null) {
    feldGesetzt = await page.evaluate((v) => {
      const b = document.querySelector(".frage-box");
      if (!b) return "boite-partie";
      const c = b.querySelector(".frage-voll");
      if (!c) return "pas-de-champ";
      const proto = c.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(c, String(v));
      c.dispatchEvent(new Event("input", { bubbles: true }));
      c.dispatchEvent(new Event("change", { bubbles: true }));
      return c.value;
    }, text);
    // La saisie et le clic sont DEUX pas : sans un vrai `await` entre les
    // deux, React peut n'avoir pas committe `freitext` quand le clic le lit.
    await warten(350);
  }
  const clic = await klickSicher(page, { wurzelSel: ".frage-box", knopfSel: ".m-actions button.btn-prim" });
  if (!clic.ok) return { da: true, ok: false, boite, feldGesetzt, grund: `boîte « ${boite.titel} » : ${clic.grund}` };
  const finZu = Date.now() + zuSekunden * 1000;
  for (;;) {
    const jetzt = await frageLesen(page);
    if (!jetzt || jetzt.titel !== boite.titel)
      return { da: true, ok: true, boite, feldGesetzt, geklickt: clic.text, nachfolger: jetzt ? jetzt.titel : null };
    if (Date.now() > finZu)
      return { da: true, ok: false, boite, feldGesetzt, grund: `la boîte « ${boite.titel} » est restée ouverte ${zuSekunden} s après le clic sur « ${clic.text} »` };
    await warten(400);
  }
}

/** Referme une boite restee ouverte (nettoyage entre deux gestes). */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box");
  if (!b) return false;
  const a = b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".m-x");
  if (!a) return false;
  a.click();
  return true;
});

/** Les toasts vus depuis le dernier releve (texte seul, pour `lu`). */
const toastTexte = async (page) => (await toastsHolen(page).catch(() => [])).map((x) => norm(x.text)).filter(Boolean);

/** La semaine du geste, choisie sur le Wochenplan. L'index de semaine survit
 *  au changement de vue : on le pose une fois, puis on navigue. */
async function wocheSetzen(page, o) {
  const nav = await zumWochenplan(page, o);
  if (!nav.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${nav.grund || nav.aktiv}` };
  const w = await wocheSichern(page, o, TAG);
  if (!w.ok) return { ok: false, grund: `la semaine du ${TAG} n'est pas affichée : ${w.wie}` };
  return { ok: true, wie: w.wie, spanne: (w.kopf && w.kopf.spanne) || "", tage: (w.kopf && w.kopf.tage) || [] };
}

/** Une entree du groupe KOMMUNIKATION, visee par son `data-view` (le seul nom
 *  unique du menu : « Bestätigungen » y figure DEUX FOIS a la lettre). */
async function zurAnsicht(page, o, eintrag, vue) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", eintrag, { vue });
  if (!nav.ok) return { ok: false, grund: `l'entrée « ${eintrag} » (vue ${vue}) n'est pas ouverte : ${nav.grund || `active : ${nav.aktiv}`}` };
  await o.attendre(2200);
  await toastsHorchen(page);
  return { ok: true, aktiv: nav.aktiv };
}

/** Le chemin complet vers le board Durchführung, filtre « Alle » pose.
 *  « Nur offene » est le filtre par defaut et une ligne CONSTATEE quitte la
 *  liste (DurchfuehrungBoard l.96) : sans « Alle », la recette ne pourrait
 *  plus relire ce qu'elle vient de poser. */
async function zumDurchBrett(page, o) {
  const w = await wocheSetzen(page, o);
  if (!w.ok) return w;
  const nav = await zurAnsicht(page, o, "Durchführung", "durchfuehrung");
  if (!nav.ok) return nav;
  await o.attendre(1500);
  // Les deux boutons de filtre vivent dans la SECTION qui porte les KPI :
  // « Nur offene » puis « Alle » (l.443-448). On vise le second, par sa
  // position, jamais par son mot — il est traduit dans six langues.
  const filtre = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((s) => s.querySelector(".sec-b .kpis"));
    if (!sec) return { ok: false, grund: "aucune section « DURCHFÜHRUNG DER SCHICHTEN » (pas de .kpis)" };
    const btns = [...sec.querySelectorAll(".sec-h .sec-act button.btn-ghost.sm")];
    if (btns.length < 2) return { ok: false, grund: `la section des Schichten rend ${btns.length} bouton(s) de filtre au lieu de deux` };
    if (!btns[1].classList.contains("on")) btns[1].click();
    return { ok: true, gewaehlt: (btns[1].innerText || "").replace(/\s+/g, " ").trim() };
  });
  await o.attendre(1600);
  return { ok: true, woche: w, filtre };
}

/** Les lignes de « BEENDETE SCHICHTEN ». La section « WAS ANDERS WAR » emprunte
 *  la meme classe `.kf-item` : on ne garde que les lignes dont le titre est une
 *  PERSONNE (« 👤 … », l.495), jamais un chantier (« 🚧 … », l.350). */
const durchZeilen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))))
    .map((x, i) => {
      const chip = x.querySelector(".kf-item-h .kf-chip");
      const kl = chip ? String(chip.className) : "";
      return {
        i,
        name: t(x.querySelector(".kf-item-t")).replace(/^👤\s*/, ""),
        kopf: t(x.querySelector(".kf-item-g")),
        chip: t(chip),
        chipKlasse: kl,
        // Le STATUT se derive de la classe de la pastille (DURCH_META), jamais
        // de son mot : « Durchgeführt » est contenu dans « Nicht durchgeführt ».
        stand: /(^|\s)green(\s|$)/.test(kl) ? "durchgefuehrt"
          : /(^|\s)red(\s|$)/.test(kl) ? "nicht_durchgefuehrt"
            : /(^|\s)slate(\s|$)/.test(kl) ? "offen" : "unbekannt",
        zusatz: [...x.querySelectorAll(".kf-item-z")].map(t).slice(0, 3),
        knoepfe: [...x.querySelectorAll(".kf-lt-akt button")]
          .map((b) => ({ txt: t(b), kl: String(b.className), aus: !!b.disabled })),
        formOffen: !!x.querySelector(".kf-lt-form"),
      };
    });
});

/** Les quatre compteurs de l'en-tete (Beendet · Noch offen · Durchgeführt ·
 *  Nicht durchgeführt). Ils se MESURENT ; ils ne tranchent jamais (§7.17). */
const durchKpis = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kpis .kpi")].map((k) => ({ l: t(k.querySelector(".kl")), v: t(k.querySelector(".kv")) }));
});

/** Le bouton de masse : le seul `button.bst-ok` qui ne vit PAS dans une ligne.
 *
 *  `zahl` est le compte que le bouton ANNONCE, et ce n'est pas le meme que
 *  celui qui le fait paraitre : il se rend sous `df.bilanz.offen > 0` mais
 *  ecrit `machbareOffene.length`, qui EXCLUT les Schichten d'un mois clos
 *  (DurchfuehrungBoard.jsx:187-189,465-473). Un bouton « … (0) » sort de
 *  `alleBestaetigen` avant d'ouvrir la moindre boite : sans ce compte, la
 *  recette prendrait ce refus regulier pour une boite manquante. */
const massenKnopf = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zonen = [...document.querySelectorAll(".kf-lt-akt")].filter((z) => !z.closest(".kf-item"));
  for (const z of zonen) {
    const b = z.querySelector("button.bst-ok");
    if (b) {
      const txt = t(b);
      const m = /\((\d+)\)\s*$/.exec(txt);
      return { da: true, text: txt, zahl: m ? Number(m[1]) : null, aus: !!b.disabled, hinweis: t(z.querySelector(".fns")) };
    }
  }
  return { da: false };
});

/** Clic sur le bouton de masse (meme racine que `massenKnopf`). */
const massenKlick = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zonen = [...document.querySelectorAll(".kf-lt-akt")].filter((z) => !z.closest(".kf-item"));
  for (const z of zonen) {
    const b = z.querySelector("button.bst-ok");
    if (!b) continue;
    if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé` };
    b.scrollIntoView({ block: "center" });
    const r = b.getBoundingClientRect();
    const cx = Math.round(r.left + r.width / 2);
    const cy = Math.round(r.top + r.height / 2);
    const dessus = document.elementFromPoint(cx, cy);
    if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
      return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
    b.click();
    return { ok: true, text: t(b) };
  }
  return { ok: false, grund: "aucun bouton de masse hors des lignes" };
});

/** Clic sur un bouton d'une LIGNE de la Durchführung, vise par sa classe.
 *  `art` : "ok" (✓ Durchgeführt), "nein" (✗ Nicht durchgeführt), "zurueck"
 *  (↩ Feststellung zurücknehmen). */
const zeilenKlick = (page, i, art) => page.evaluate(({ i, art }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zeilen = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
  const z = zeilen[i];
  if (!z) return { ok: false, grund: `la ligne n° ${i} n'existe plus (l'écran en rend ${zeilen.length})` };
  const sel = art === "ok" ? ".kf-lt-akt button.bst-ok"
    : art === "nein" ? ".kf-lt-akt button.btn-ghost.sm"
      : ".kf-lt-akt button.linkbtn";
  const b = z.querySelector(sel);
  const mot = art === "ok" ? "✓ Durchgeführt" : art === "nein" ? "✗ Nicht durchgeführt" : "↩ Feststellung zurücknehmen";
  if (!b) return { ok: false, grund: `la ligne « ${t(z.querySelector(".kf-item-t"))} » n'offre pas « ${mot} » (sélecteur ${sel}) : droit refusé, ou l'état de la ligne le retire` };
  if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé sur cette ligne` };
  b.scrollIntoView({ block: "center" });
  const r = b.getBoundingClientRect();
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  const dessus = document.elementFromPoint(cx, cy);
  if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
    return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy} par « ${dessus ? (dessus.className || dessus.tagName) : "rien"} »` };
  b.click();
  return { ok: true, text: t(b) };
}, { i, art });

/** Relit les lignes jusqu'a ce que celle de `schluessel` porte `stand`, ou le
 *  cap. Doctrine B : une ecriture peut mettre plusieurs secondes a se relire ;
 *  une lecture unique deux secondes apres le clic rend FAIL pour un fait qui
 *  existe. Rend { ok, zeile, gewartet_s, zeilen }. */
async function standAbwarten(page, schluessel, stand, sekunden = 45) {
  const depart = Date.now();
  const fin = depart + sekunden * 1000;
  let zeilen = [];
  let zeile = null;
  for (;;) {
    zeilen = await durchZeilen(page);
    zeile = zeilen.find((z) => norm(z.name) === norm(schluessel.name) && norm(z.kopf) === norm(schluessel.kopf)) || null;
    if (zeile && zeile.stand === stand) break;
    if (Date.now() >= fin) break;
    await warten(1000);
  }
  return {
    ok: !!(zeile && zeile.stand === stand),
    zeile,
    gewartet_s: Math.round((Date.now() - depart) / 100) / 10,
    zeilen: zeilen.map((z) => ({ name: z.name, kopf: z.kopf, chip: z.chip, stand: z.stand })).slice(0, 24),
  };
}

/** Choisit une ligne du board : la premiere qui porte `stand`, en preferant
 *  les Schichten les plus anciennes de la semaine (leur decision de paie est
 *  deja arretee : le va-et-vient de la recette y derange le moins). */
const zeileWaehlen = (zeilen, stand) => zeilen.filter((z) => z.stand === stand)[0] || null;

/** Le bandeau des mois clos, s'il est affiche (DurchfuehrungBoard l.290-294).
 *  Il n'est pas un verdict : il DIT pourquoi le lot de masse peut annoncer
 *  zero alors que des lignes sont ouvertes. */
const monatsBanner = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kf-lt > .hint")].map(t).find((x) => /^🔒/.test(x)) || "";
});

/** Remet une ligne a « Durchgeführt » PAR LA PORTE DE L'APPLICATION, et le
 *  prouve en relisant sa pastille.
 *
 *  Le piege que ce helper ferme : dans un mois CLOS, « ✓ Durchgeführt » porte
 *  « 🔒 » et n'ecrit RIEN — il ouvre le formulaire de correction, ou le motif
 *  est obligatoire (DurchfuehrungBoard.jsx:519-551). Un `zeilenKlick(..,"ok")`
 *  nu rend donc `{ok:true}` en laissant la ligne OUVERTE : la recette croirait
 *  avoir remis en place une decision de paie qu'elle a defaite.
 *
 *  Rend { ok, wie, grund } ; `ok` n'est vrai que si la pastille est redevenue
 *  verte. */
async function wiederDurchgefuehrt(page, schluessel, motif) {
  const zeilen = await durchZeilen(page);
  const z = zeilen.find((x) => norm(x.name) === norm(schluessel.name) && norm(x.kopf) === norm(schluessel.kopf)) || null;
  if (!z) return { ok: false, grund: `la ligne « ${schluessel.name} · ${schluessel.kopf} » n'est plus dans la liste : rien n'a pu être remis en place` };
  if (z.stand === "durchgefuehrt") return { ok: true, wie: "war-schon" };
  const c = await zeilenKlick(page, z.i, "ok");
  if (!c.ok) return { ok: false, grund: `« ✓ Durchgeführt » : ${c.grund}` };
  await warten(1300);
  // Le clic a-t-il ECRIT, ou seulement ouvert le formulaire de correction ?
  // Le formulaire du mois clos porte un textarea et AUCUN select ; celui de
  // « Nicht durchgeführt » porte un select — il ne peut pas s'ouvrir ici.
  const korr = await page.evaluate(({ i, motif }) => {
    const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const zeilen = [...document.querySelectorAll(".kf-item")]
      .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
    const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
    if (!f) return { da: false };
    const ta = f.querySelector("textarea");
    if (!ta || f.querySelector("select")) return { da: true, ok: false, grund: `le formulaire ouvert n'est pas celui de la correction (« ${t(f.querySelector(".kf-k"))} »)` };
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(motif));
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return { da: true, ok: true, etikett: t(f.querySelector(".kf-k")), gesetzt: ta.value };
  }, { i: z.i, motif });
  if (korr.da && korr.ok) {
    await warten(500);
    const speichern = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      if (!b) return { ok: false, grund: "le bouton « ✓ Korrektur speichern » a disparu" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est resté désactivé malgré le motif` };
      b.scrollIntoView({ block: "center" });
      b.click();
      return { ok: true, text: t(b) };
    }, { i: z.i });
    if (!speichern.ok) return { ok: false, wie: "korrektur", grund: speichern.grund };
  } else if (korr.da) {
    return { ok: false, wie: "unbekanntes-formular", grund: korr.grund };
  }
  const fertig = await standAbwarten(page, schluessel, "durchgefuehrt");
  return {
    ok: fertig.ok,
    wie: korr.da ? "korrektur-im-abgeschlossenen-monat" : "direkt",
    stand: fertig.zeile ? fertig.zeile.stand : "zeile-weg",
    gewartet_s: fertig.gewartet_s,
    grund: fertig.ok ? "" : `la ligne se relit « ${fertig.zeile ? fertig.zeile.chip : "absente"} » et non « ✓ Durchgeführt »`,
  };
}

/** Les cartes de la Präsenz-Kontrolle et leurs lignes. Une carte CLOSE n'offre
 *  plus ni champ Ist ni bouton de presence (defaut n°95 corrige) : `offen` le
 *  dit par la presence de la colonne du geste, pas par un mot traduit. */
const praesenzKarten = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".pkx .pkx-card")].map((c, ci) => {
    const chip = c.querySelector(".pkx-h .wchip");
    return {
      ci,
      baustelle: t(c.querySelector(".pkx-h b")),
      tag: t(c.querySelector(".pkx-tag")),
      status: t(chip),
      statusKlasse: chip ? String(chip.className) : "",
      kopf: t(c.querySelector(".pkx-h")),
      bilanz: t(c.querySelector(".pkx-bilanz")),
      offen: !!c.querySelector(".pk-geste"),
      aktionen: [...c.querySelectorAll(".pkx-actions button")].map((b) => ({ txt: t(b), kl: String(b.className) })),
      zeilen: [...c.querySelectorAll(".pkx-row")].map((r, ri) => {
        const felder = [...r.querySelectorAll(".pkx-ist input")];
        const sc = r.querySelector(".pk-status .wchip");
        return {
          ri,
          name: t(r.querySelector(".pkx-name b")),
          soll: t(r.querySelector(".pk-soll")),
          felder: felder.length,
          // ATTENTION : `ist` est la valeur des DEUX CHAMPS, et ces champs sont
          // NON contrôlés (`defaultValue`, PraesenzKontrolle.jsx:569-574).
          // React n'y repose jamais rien : ils rendent ce que la sonde y a tapé,
          // que `state:ist` ait été écrit ou non. C'est une TRACE, jamais un
          // verdict — la preuve de l'écriture est le jeton `.pk-diff`, calculé
          // à partir de `p.real`, donc de la donnée GARDÉE.
          ist: felder.length ? { von: felder[0].value, bis: felder[1] ? felder[1].value : "" } : { text: t(r.querySelector(".pk-real")) },
          differenz: t(r.querySelector(".pk-diff")),
          differenzKlasse: String((r.querySelector(".pk-diff .wchip") || {}).className || ""),
          differenzLeer: !!r.querySelector(".pk-diff .pk-leer"),
          status: t(sc),
          statusKlasse: sc ? String(sc.className) : "",
          grund: t(r.querySelector(".pk-grund")),
          anw: [...r.querySelectorAll(".anw-btns button")].map((b) => ({ txt: t(b), an: b.classList.contains("on") })),
        };
      }),
    };
  });
});

/** Pose une Ist-Zeit. Les deux champs sont NON controles (`defaultValue`) et
 *  l'app n'ecrit qu'au BLUR (PraesenzKontrolle l.571-574) : on pose la valeur,
 *  puis on quitte le champ. */
const istSetzen = (page, ci, ri, idx, wert) => page.evaluate(({ ci, ri, idx, wert }) => {
  const c = [...document.querySelectorAll(".pkx .pkx-card")][ci];
  const r = c ? [...c.querySelectorAll(".pkx-row")][ri] : null;
  const el = r ? [...r.querySelectorAll(".pkx-ist input")][idx] : null;
  if (!el) return false;
  el.scrollIntoView({ block: "center" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, { ci, ri, idx, wert });

/** Les panneaux d'une section de Klärungen. `zeichen` distingue les deux :
 *  « ❓ » pour le LN-Management (l.385), « ⚖ » pour le Lohnbüro (l.414). La
 *  Präsenz-Kontrolle porte AUSSI « ⚖ » — elle ne porte aucun `.ln-panel`. */
const klaerungPanels = (page, zeichen) => page.evaluate((zeichen) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) {
    return {
      da: false,
      abschnitte: [...document.querySelectorAll("section.sec")]
        .map((s) => `${t(s.querySelector(".sec-n"))} ${t(s.querySelector(".sec-t"))}`).slice(0, 14),
    };
  }
  return {
    da: true,
    titel: t(sec.querySelector(".sec-t")),
    panels: [...sec.querySelectorAll(".ln-panel")].map((p, i) => ({
      i,
      kopf: t(p.querySelector(".fns")),
      text: t(p).slice(0, 400),
      knoepfe: [...p.querySelectorAll("button")].map((b) => ({ txt: t(b), kl: String(b.className) })),
      editor: !!p.querySelector("textarea"),
    })),
  };
}, zeichen);

/** Ouvre l'editeur d'un panneau de Klärung, y ecrit la reponse, et valide. */
const klaerungAntworten = (page, zeichen, i, antwort, schritt) => page.evaluate(({ zeichen, i, antwort, schritt }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) return { ok: false, grund: `la section « ${zeichen} » a disparu de l'écran` };
  const p = [...sec.querySelectorAll(".ln-panel")][i];
  if (!p) return { ok: false, grund: `le panneau n° ${i} n'est plus dans la section « ${zeichen} »` };
  if (schritt === "oeffnen") {
    const b = [...p.querySelectorAll("button.btn-mini")].find((x) => x.getClientRects().length > 0);
    if (!b) return { ok: false, grund: "aucun bouton « 💬 Antworten » sur ce panneau" };
    b.scrollIntoView({ block: "center" });
    b.click();
    return { ok: true, text: t(b) };
  }
  const ta = p.querySelector("textarea");
  if (!ta) return { ok: false, grund: "l'éditeur de réponse ne s'est pas ouvert (aucun textarea dans le panneau)" };
  ta.scrollIntoView({ block: "center" });
  ta.focus();
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(antwort));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gesetzt: ta.value };
}, { zeichen, i, antwort, schritt });

/** Valide la reponse d'un panneau (le `button.btn-mini` de la rangee d'edition). */
const klaerungSenden = (page, zeichen, i) => page.evaluate(({ zeichen, i }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) return { ok: false, grund: `la section « ${zeichen} » a disparu` };
  const p = [...sec.querySelectorAll(".ln-panel")][i];
  if (!p) return { ok: false, grund: `le panneau n° ${i} a disparu` };
  const b = p.querySelector(".rowbtns button.btn-mini");
  if (!b) return { ok: false, grund: "aucun bouton « Antworten » dans la rangée d'édition" };
  if (b.disabled) return { ok: false, grund: "le bouton « Antworten » est désactivé" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true, text: t(b) };
}, { zeichen, i });

/** Les lignes de l'ecran Anträge, a plat, avec le groupe qui les porte. Le
 *  TYPE se lit sur le pictogramme de `ANTRAG_META` (🤒 krank, 🏖 urlaub) :
 *  le libelle, lui, est traduit. */
const antragZeilen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".antrag-row")].map((r, i) => {
    const sec = r.closest("section.sec");
    const btns = r.querySelector(".antrag-btns");
    return {
      i,
      gruppe: sec ? t(sec.querySelector(".sec-t")) : "",
      ic: t(r.querySelector(".antrag-ic")),
      titel: t(r.querySelector(".antrag-t")),
      detail: t(r.querySelector(".antrag-d")).slice(0, 160),
      meta: t(r.querySelector(".antrag-m")),
      pill: t(r.querySelector(".stpill")),
      // La DECISION deja prise ne se lit PAS dans le mot de la pastille (il est
      // traduit) ni dans le nombre de liens : elle se lit dans sa CLASSE —
      // `"stpill "+(st==="genehmigt"?"g":"r")` (App.jsx:8511). « g » = genehmigt ;
      // « r » couvre ABGELEHNT ET STORNIERT, qu'on ne touche jamais.
      pillKlasse: String((r.querySelector(".stpill") || {}).className || ""),
      anhang: !!r.querySelector(".antrag-body button.linkbtn"),
      anhangText: t(r.querySelector(".antrag-body button.linkbtn")),
      hinweisFns: t(r.querySelector(".antrag-btns > .fns")) || t(r.querySelector("span.fns")),
      entscheidbar: !!(btns && btns.querySelector("button.ok")),
      okAus: !!(btns && btns.querySelector("button.ok") && btns.querySelector("button.ok").disabled),
      links: btns ? [...btns.querySelectorAll("button.linkbtn")].map((b) => t(b)) : [],
      knoepfe: btns ? [...btns.querySelectorAll("button")].map((b) => ({ txt: t(b), kl: String(b.className), aus: !!b.disabled })) : [],
    };
  });
});

/** Clic sur un bouton d'une ligne d'Antrag. `art` : "ok" / "no" / "pruefung"
 *  / "offen" (le DERNIER lien de la rangee, « → offen ») / "anhang". */
const antragKlick = (page, i, art) => page.evaluate(({ i, art }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const r = [...document.querySelectorAll(".antrag-row")][i];
  if (!r) return { ok: false, grund: `la ligne d'Antrag n° ${i} n'existe plus` };
  let b = null;
  if (art === "anhang") b = r.querySelector(".antrag-body button.linkbtn");
  else if (art === "ok") b = r.querySelector(".antrag-btns button.ok");
  else if (art === "no") b = r.querySelector(".antrag-btns button.no");
  else if (art === "pruefung") b = r.querySelector(".antrag-btns button.btn-ghost.sm");
  else if (art === "offen") {
    // « → offen » est TOUJOURS le dernier lien de la rangee de decision
    // (App.jsx l.8547) : on le vise par sa position, jamais par son mot.
    const l = [...r.querySelectorAll(".antrag-btns button.linkbtn")];
    b = l[l.length - 1] || null;
  }
  if (!b) return { ok: false, grund: `cette ligne n'offre pas la porte « ${art} »` };
  if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé${b.title ? ` (« ${b.title} »)` : ""}` };
  b.scrollIntoView({ block: "center" });
  const rect = b.getBoundingClientRect();
  const cx = Math.round(rect.left + rect.width / 2);
  const cy = Math.round(rect.top + rect.height / 2);
  const dessus = document.elementFromPoint(cx, cy);
  if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
    return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
  b.click();
  return { ok: true, text: t(b) };
}, { i, art });

// ------------------------------------------------------------
//  LA TABLE DES GESTES
//
//  L'ordre des cles suit l'ordre des pages du document (S31 → S34), qui est
//  aussi celui dans lequel be-lauf.mjs distribue les gestes (`planLesen` trie
//  par page). Chaque fonction reste NEANMOINS autonome : elle refait son
//  chemin d'ecran depuis le menu et ne suppose jamais l'etat laisse par la
//  precedente — un lauf partiel (`--anker`) doit rendre le meme verdict.
// ------------------------------------------------------------
export const GESTE = {

  // ==========================================================
  //  S31 — Bestätigungen › PLANUNGS-FÄLLE : « ✓ Als entschieden markieren »
  //
  //  CE QUE LA FICHE DIT. Un conflit d'ecriture documente automatiquement un
  //  Planungs-Fall ; une fois compris, on le clot par
  //  `rueckRepository.fallErledigt(f.id, wer)` (UnbestaetigtBoard l.492-496),
  //  trace `planungs_fall_entschieden`, aucun motif exige. Le cas sort de la
  //  liste ouverte et reste compte dans « (N entschieden) ».
  //
  //  CE QUE LA RECETTE NE PEUT PAS FABRIQUER. Ce cas n'a AUCUNE porte de
  //  creation a l'ecran : il naît de `rueckRepository.abwesenheitAbgleichen`
  //  (repository.js l.606), appelee a la LECTURE du Wochenplan (App.jsx
  //  l.4361), quand une Zuweisung deja VERTE porte un homme absent ce jour-la.
  //  Le fabriquer depuis ce compte demanderait de poser une absence sur une
  //  Schicht confirmee et payee de la campagne : on ne detruit pas de l'argent
  //  que l'oracle attend pour colorer une ligne. S'il n'y a aucun cas ouvert,
  //  le verdict est BLOCKED et il NOMME la precondition.
  // ==========================================================
  "einsatzleiter-unbest-fall-erledigt": async (page, o) => {
    await frageAbbrechen(page);
    const w = await wocheSetzen(page, o);
    if (!w.ok) return { statut: "BLOCKED", lu: null, grund: w.grund };
    const nav = await zurAnsicht(page, o, "Bestätigungen", "unbest");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => s.querySelector(".ub-fall") || /PLANUNGS/i.test(t(s.querySelector(".sec-t"))));
      if (!sec) return { abschnitt: null, faelle: [], hinweis: "", abschnitte: [...document.querySelectorAll("section.sec .sec-t")].map(t).slice(0, 10) };
      return {
        abschnitt: t(sec.querySelector(".sec-t")),
        hinweis: t(sec.querySelector(".sec-b > .hint")),
        faelle: [...sec.querySelectorAll(".ub-fall")].map((f, i) => ({
          i,
          kopf: t(f.querySelector(".ub-fall-t")),
          text: t(f.querySelector(".ub-fall-b")).slice(0, 220),
          knopf: t(f.querySelector("button")),
          knopfDa: !!f.querySelector("button"),
        })),
      };
    });

    const vorher = await lesen();
    o.mesure("be_el3_planungsfaelle_vorher", vorher);
    if (!vorher.faelle.length) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: w.spanne },
        grund: "aucun Planungs-Fall ouvert sur l'écran « Bestätigungen » de la semaine du "
          + `${TAG} : la section « ${vorher.abschnitt || "PLANUNGS-FÄLLE"} » rend « ${vorher.hinweis || "Keine offenen Planungs-Fälle."} » `
          + "et aucun bloc `.ub-fall`, donc aucun bouton « ✓ Als entschieden markieren ». "
          + "Ce cas n'a aucune porte de création à l'écran : il est posé par rueckRepository.abwesenheitAbgleichen "
          + "(src/modules/bestaetigung/repository.js:606), appelée à la lecture du Wochenplan (src/legacy/App.jsx:4361), "
          + "quand une Zuweisung DÉJÀ bestätigt (verte) porte un Mitarbeiter absent ce jour-là (Urlaub ou Krankmeldung "
          + "genehmigt, ou state:verf « nein »). Précondition à fabriquer par le pupitre : faire approuver une absence "
          + "couvrant un jour où l'homme porte une Schicht confirmée, puis ouvrir le Wochenplan de cette semaine.",
      };
    }

    const ziel = vorher.faelle[0];
    if (!ziel.knopfDa) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: w.spanne },
        grund: `le Planungs-Fall « ${ziel.kopf} » est affiché mais ne porte aucun bouton : `
          + "« ✓ Als entschieden markieren » ne se rend que sous `darf` (droit d'écriture du domaine "
          + "« bestaetigung », UnbestaetigtBoard.jsx:494). Le compte joué n'a donc pas ce domaine.",
      };
    }

    const clic = await klickSicher(page, { wurzelSel: ".ub-fall", wurzelIndex: 0, knopfSel: "button" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { ...vorher, clic }, grund: `« ✓ Als entschieden markieren » : ${clic.grund}` };

    // L'EFFET, jamais le clic : le cas quitte-t-il la liste des cas ouverts ?
    const depart = Date.now();
    let nachher = vorher;
    for (let k = 0; k < 60; k++) {
      await warten(800);
      nachher = await lesen();
      if (!nachher.faelle.some((f) => f.kopf === ziel.kopf && f.text === ziel.text)) break;
    }
    const toasts = await toastTexte(page);
    o.mesure("be_el3_planungsfaelle_nachher", { nachher, toasts, dauer_s: Math.round((Date.now() - depart) / 100) / 10 });
    const weg = !nachher.faelle.some((f) => f.kopf === ziel.kopf && f.text === ziel.text);

    const lu = {
      woche: w.spanne,
      fall: { kopf: ziel.kopf, text: ziel.text, knopf: clic.text },
      vorher: { abschnitt: vorher.abschnitt, offen: vorher.faelle.length },
      nachher: { abschnitt: nachher.abschnitt, offen: nachher.faelle.length, hinweis: nachher.hinweis },
      toasts,
      verlauf: await verlauf(page, 4),
    };
    if (!weg) {
      return {
        statut: "FAIL",
        lu,
        grund: `le cas « ${ziel.kopf} » est encore dans la liste des cas ouverts 48 s après le clic sur « ${clic.text} » `
          + `(la section se relit « ${nachher.abschnitt} »)`,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S32 — WhatsApp : envoyer le plan, relancer, retirer UN jour
  //
  //  Trois portes, trois preuves distinctes :
  //   1. « 📨 Plan an alle senden » → frage() qui NOMME les destinataires →
  //      une App-Mitteilung par homme. La seule relecture immediate sur CET
  //      ecran est le toast de l'application ; on le releve.
  //   2. « ⏰ Unbestätigte erinnern (N) » → meme mecanique, ciblee. Le bouton
  //      n'existe que s'il reste des non-confirmes (App.jsx l.8019).
  //   3. « ↩ Tag zurücknehmen » → `bestaetigungRepository.antwort({status:
  //      "offen"})`, la porte que la fiche nomme. C'est ELLE qui porte le
  //      verdict : la ligne du jour doit se relire « offen » et son bouton
  //      redevenir inerte. La ligne se relit par son INDEX — `.wax-tagn`
  //      n'affiche que le nom du jour, et un homme qui porte deux Schichten le
  //      meme jour donne deux lignes au meme libelle (App.jsx:7987-7989).
  //      Et l'absence de boite n'est pas forcement un defaut : `tagRuecknahme`
  //      teste la cloture du mois AVANT `frage()` et sort sur un simple toast
  //      (App.jsx:7992-7994) alors que le bouton reste cliquable — ce refus-la
  //      se rend BLOCKED en citant le toast, pas FAIL.
  //
  //  CE QUE LA RECETTE NE FAIT PAS. Elle ne touche pas « ✓ bestätigt » /
  //  « ↩ zurücknehmen » de l'en-tete : ce bouton-la appelle `toggleConf`, et
  //  son retour (`bestaetigungRepository.zuruecknehmen(tag, name)`) efface la
  //  SEMAINE ENTIERE de l'homme, motifs d'Ablehnung compris (App.jsx l.7920).
  //  Un geste dont le retour detruit plus que ce qu'il a pose n'est pas un
  //  geste de recette. Son existence et son libelle sont relus, rien de plus.
  // ==========================================================
  "einsatzleiter-wa-rueckmeldung": async (page, o) => {
    await frageAbbrechen(page);
    const w = await wocheSetzen(page, o);
    if (!w.ok) return { statut: "BLOCKED", lu: null, grund: w.grund };
    const nav = await zurAnsicht(page, o, "WhatsApp", "wa");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const bar = await page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const b = document.querySelector(".wax-bar");
      return {
        da: !!b,
        knoepfe: b ? [...b.querySelectorAll("button")].map((x) => ({ txt: t(x), kl: String(x.className) })) : [],
        fortschritt: t(document.querySelector(".wax-prog")),
        leute: [...document.querySelectorAll(".wax-row")].map((r) => ({
          name: t(r.querySelector(".wax-rn")),
          marke: t(r.querySelector(".wax-tag")),
          punkt: String((r.querySelector(".wax-dot") || {}).className || ""),
        })),
      };
    });
    o.mesure("be_el3_wa_bar", bar);
    if (!bar.da || !bar.leute.length) {
      return {
        statut: "BLOCKED",
        lu: { ...bar, woche: w.spanne },
        grund: `l'écran WhatsApp de la semaine du ${TAG} ne rend aucun destinataire `
          + `(« ${(await texte(page)).slice(0, 180)} ») : sans Einsatz dans la semaine, ni l'envoi ni le retrait jour par jour n'existent.`,
      };
    }

    const schritte = {};

    // ---- 1) « 📨 Plan an alle senden » : la boite NOMME les destinataires.
    const senden = await klickSicher(page, { wurzelSel: ".wax-bar", knopfSel: "button.btn-dark" });
    if (senden.ok) {
      const q = await frageAntworten(page);
      schritte.plan_senden = { clic: senden.text, frage: q.boite, bestaetigt: q.ok, grund: q.grund || "" };
      await warten(1500);
      schritte.plan_senden.toasts = await toastTexte(page);
    } else {
      schritte.plan_senden = { ok: false, grund: senden.grund };
    }

    // ---- 2) « ⏰ Unbestätigte erinnern (N) » : n'existe que s'il en reste.
    const erinnern = await page.evaluate(() => {
      const b = document.querySelector(".wax-bar button.btn-ghost");
      return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    if (erinnern && /⏰/.test(erinnern)) {
      const c = await klickSicher(page, { wurzelSel: ".wax-bar", knopfSel: "button.btn-ghost" });
      if (c.ok) {
        const q = await frageAntworten(page);
        await warten(1200);
        schritte.erinnern = { clic: c.text, frage: q.boite, bestaetigt: q.ok, toasts: await toastTexte(page) };
      } else schritte.erinnern = { ok: false, grund: c.grund };
    } else {
      schritte.erinnern = { da: false, grund: "« ⏰ Unbestätigte erinnern » ne s'affiche pas : plus aucun non-confirmé dans cette semaine (App.jsx:8019)" };
    }

    // ---- 3) « ↩ Tag zurücknehmen » : la porte que la fiche nomme.
    //     On cherche, homme par homme, le PREMIER jour au statut « bestaetigt »
    //     dont le bouton est actif. Le premier jour de la liste est le plus
    //     ancien de la semaine (tri par index de jour, App.jsx l.7987) : sa
    //     Schicht est deja constatee, le va-et-vient y derange le moins.
    const tageLesen = () => page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      return {
        wer: t(document.querySelector(".wax-dname")),
        kopf: t(document.querySelector(".wax-tage-h")),
        zeilen: [...document.querySelectorAll(".wax-tagz")].map((z, i) => {
          const st = z.querySelector(".wax-tagst");
          const b = z.querySelector("button");
          return {
            i,
            tag: t(z.querySelector(".wax-tagn")),
            status: t(st),
            statusKlasse: st ? String(st.className) : "",
            knopf: t(b),
            aus: !!(b && b.disabled),
          };
        }),
      };
    });

    let ziel = null;
    for (let k = 0; k < Math.min(bar.leute.length, 16) && !ziel; k++) {
      const gewaehlt = await page.evaluate((k) => {
        const r = [...document.querySelectorAll(".wax-row")][k];
        if (!r) return false;
        r.scrollIntoView({ block: "center" });
        r.click();
        return true;
      }, k);
      if (!gewaehlt) break;
      await warten(900);
      const tage = await tageLesen();
      const z = tage.zeilen.find((x) => /st-bestaetigt/.test(x.statusKlasse) && !x.aus);
      if (z) ziel = { k, name: bar.leute[k].name, tage, zeile: z };
    }
    // LE NOM DU JOUR N'IDENTIFIE PAS UNE LIGNE. `tagesZeilen` rend UNE ligne
    // par `schichtKey` (App.jsx:7987-7989) et `.wax-tagn` n'affiche que
    // `DAYS[z.tag]` : un homme qui porte deux Schichten le même jour donne
    // deux lignes au MÊME libellé. La ligne jouée se retient donc par son
    // INDEX, celui-là même qui sert au clic — et la relecture le vérifie.

    if (!ziel) {
      schritte.tag_zuruecknehmen = { da: false };
      return {
        statut: "BLOCKED",
        lu: { woche: w.spanne, bar, schritte },
        grund: "aucun jour au statut « bestätigt » avec un bouton « ↩ Tag zurücknehmen » actif parmi les "
          + `${Math.min(bar.leute.length, 16)} premiers hommes de la semaine du ${TAG} : le bloc du retrait jour par jour `
          + "ne se rend que sous le domaine « bestaetigung » (darfBest, App.jsx:7987) et le bouton n'est actif que "
          + "sur un jour au statut « bestaetigt » (App.jsx:8055). L'envoi du plan, lui, a été joué (voir lu.schritte).",
      };
    }

    // On vide la boîte aux toasts AVANT le clic : ce qui sera lu après lui
    // appartient à lui seul (le refus du mois clos arrive par là).
    await toastTexte(page);
    const clic = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const z = [...document.querySelectorAll(".wax-tagz")][i];
      if (!z) return { ok: false, grund: `la ligne du jour n° ${i} a disparu` };
      const b = z.querySelector("button");
      if (!b) return { ok: false, grund: "cette ligne de jour ne porte aucun bouton" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé (le jour n'est plus « bestätigt »)` };
      b.scrollIntoView({ block: "center" });
      const r = b.getBoundingClientRect();
      const cx = Math.round(r.left + r.width / 2);
      const cy = Math.round(r.top + r.height / 2);
      const dessus = document.elementFromPoint(cx, cy);
      if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
        return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
      b.click();
      return { ok: true, text: t(b) };
    }, { i: ziel.zeile.i });
    if (!clic.ok) {
      return { statut: "BLOCKED", lu: { woche: w.spanne, schritte, ziel }, grund: `« ↩ Tag zurücknehmen » : ${clic.grund}` };
    }

    const q = await frageAntworten(page, { text: MOTIF });
    schritte.tag_zuruecknehmen = { name: ziel.name, tag: ziel.zeile.tag, index: ziel.zeile.i, clic: clic.text, frage: q.boite, bestaetigt: q.ok, grund: q.grund || "" };
    if (!q.da) {
      // AUCUNE BOITE N'EST AUSSI UNE REPONSE. `tagRuecknahme` teste la clôture
      // du mois AVANT d'appeler `frage()` : elle pose un toast « … — Monat
      // abgeschlossen: keine Änderung mehr möglich. » et sort (App.jsx:7992-7994).
      // Le bouton, lui, n'est désactivé que par `z.st!=="bestaetigt"` (l.8055) :
      // rien à l'écran ne retient le clic. C'est un refus régulier de la maison,
      // pas un instrument muet — donc BLOCKED, et on le cite.
      const t0 = await toastTexte(page);
      schritte.tag_zuruecknehmen.toasts = t0;
      const monat = t0.find((x) => /abgeschlossen|Monat/i.test(x));
      const kein = t0.find((x) => /Schreibrecht|kein Recht/i.test(x));
      if (monat || kein) {
        return {
          statut: "BLOCKED",
          lu: { woche: w.spanne, schritte, toasts: t0 },
          grund: monat
            ? `« ↩ Tag zurücknehmen » a été refusé par la clôture du mois, avant toute boîte : « ${monat} » `
              + "(App.jsx:7992-7994). Le bouton reste cliquable, seul le toast le dit."
            : `« ↩ Tag zurücknehmen » a été refusé faute de droit d'écriture sur « bestaetigung » : « ${kein} » (App.jsx:7990).`,
        };
      }
      return {
        statut: "FAIL",
        lu: { woche: w.spanne, schritte, toasts: t0 },
        grund: `le clic sur « ${clic.text} » n'a ouvert aucune boîte de motif ET l'écran n'a rien répondu : ${q.grund}`,
      };
    }
    if (!q.ok) {
      const t0 = await toastTexte(page);
      await frageAbbrechen(page);
      return {
        statut: "BLOCKED",
        lu: { woche: w.spanne, schritte, toasts: t0 },
        grund: `la boîte « ${q.boite.titel} » n'a pas été validée : ${q.grund}`
          + (t0.length ? ` · l'écran a répondu : « ${t0.join(" · ").slice(0, 200)} »` : ""),
      };
    }

    // L'EFFET : CETTE ligne-là se relit-elle « offen » ? Par son INDEX, pas
    // par le nom du jour : deux Schichten du même jour donnent deux lignes au
    // même libellé, et `find` retomberait sur la première — celle qui était
    // peut-être déjà « offen » avant le geste.
    let apres = null;
    let neu = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      apres = await tageLesen();
      neu = apres.zeilen[ziel.zeile.i] || null;
      if (neu && /st-offen/.test(neu.statusKlasse)) break;
    }
    // La liste a-t-elle bougé sous la sonde ? Si l'index ne porte plus le même
    // jour, la relecture ne parle plus de la ligne jouée : on ne juge pas.
    if (neu && neu.tag !== ziel.zeile.tag) {
      return {
        statut: "BLOCKED",
        lu: {
          woche: w.spanne, schritte, mann: ziel.name,
          vorher: { index: ziel.zeile.i, tag: ziel.zeile.tag, status: ziel.zeile.status },
          nachher: { index: ziel.zeile.i, tag: neu.tag, status: neu.status },
          alle_tage: apres.zeilen.map((x) => `${x.i}:${x.tag}:${x.status}`),
        },
        grund: `la liste des jours a changé sous la sonde : la ligne n° ${ziel.zeile.i} portait « ${ziel.zeile.tag} » `
          + `au moment du clic et porte « ${neu.tag} » à la relecture. Le retrait n'est pas mesurable sur ce tour.`,
      };
    }
    const toasts = await toastTexte(page);
    const lu = {
      woche: w.spanne,
      schritte,
      mann: ziel.name,
      tag: ziel.zeile.tag,
      index: ziel.zeile.i,
      vorher: { status: ziel.zeile.status, klasse: ziel.zeile.statusKlasse },
      nachher: neu ? { tag: neu.tag, status: neu.status, klasse: neu.statusKlasse, knopfAus: neu.aus } : null,
      andere_tage: apres ? apres.zeilen.map((x) => `${x.i}:${x.tag}:${x.status}`) : [],
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      hinweis: "le jour retiré reste « offen » : seule l'app du Mitarbeiter peut le re-confirmer (la Bestätigung est une promesse, pas une décision de paie).",
    };
    o.mesure("be_el3_wa_tagruecknahme", lu);
    if (!neu) return { statut: "FAIL", lu, grund: `la ligne n° ${ziel.zeile.i} (« ${ziel.zeile.tag} ») n'est plus relisible après le retrait` };
    if (!/st-offen/.test(neu.statusKlasse)) {
      const monat = toasts.find((x) => /abgeschlossen|Monat/i.test(x));
      return {
        statut: monat ? "BLOCKED" : "FAIL",
        lu,
        grund: monat
          ? `le retrait a été refusé par la clôture du mois : « ${monat} »`
          : `le jour « ${ziel.zeile.tag} » se relit « ${neu.status} » (classe ${neu.statusKlasse}) et non « offen » après le retrait`,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S32 — Durchführung : « Alle offenen als durchgeführt bestätigen »
  //
  //  LE BORD EST DANS LA FICHE : « aucune Schicht ouverte → le bouton ne
  //  s'affiche pas » (l.465, `darf && df.bilanz.offen > 0`). La semaine du
  //  05.10 a ete jouee jusqu'au bout par la campagne : il n'y a normalement
  //  plus rien d'ouvert. La recette OUVRE donc elle-meme une ligne par la
  //  porte prevue pour cela — « ↩ Feststellung zurücknehmen », motif
  //  obligatoire — puis joue le geste de masse, qui la referme.
  //
  //  CE GESTE N'ECRIT PAS QUE SUR LA LIGNE QU'IL A OUVERTE, ET C'EST TOUT LE
  //  PROBLEME. `alleBestaetigen` (l.262) ecrit sur `machbareOffene`,
  //  c'est-a-dire TOUTES les lignes encore ouvertes de la semaine. Chacune de
  //  ces lignes est une decision de paie que le pupitre n'a pas encore prise :
  //  la trancher pour colorer un carre, puis ne pas savoir la remettre, serait
  //  detruire la campagne. La recette ne joue donc le geste QUE lorsque la
  //  seule ligne ouverte est CELLE QU'ELLE VIENT D'OUVRIR — sinon elle rend
  //  BLOCKED en nommant les lignes etrangeres. Le bilan de la semaine est alors
  //  vraiment identique avant et apres ; ce qui reste, ce sont deux lignes de
  //  Verlauf qui disent ce qui a ete fait et pourquoi.
  //
  //  ET LE BOUTON PEUT ANNONCER ZERO. Il paraît sous `df.bilanz.offen > 0`
  //  mais compte `machbareOffene.length`, qui exclut les mois clos : « … (0) »
  //  fait sortir `alleBestaetigen` sur `if (!offene.length) return;` AVANT
  //  toute boite. Ce n'est pas un instrument casse, c'est un refus que l'ecran
  //  affiche en clair dans son bandeau « 🔒 Abgeschlossener Monat » — donc un
  //  BLOCKED qui le cite, et la ligne preparee est remise en place avant.
  // ==========================================================
  "einsatzleiter-durch-alle-bestaetigen": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const zeilen = await durchZeilen(page);
    const kpiVorher = await durchKpis(page);
    o.mesure("be_el3_masse_vorher", { kpi: kpiVorher, zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand })).slice(0, 24) });
    if (!zeilen.length) {
      return {
        statut: "BLOCKED",
        lu: { kpi: kpiVorher, seite: (await texte(page)).slice(0, 400) },
        grund: `la liste « BEENDETE SCHICHTEN » de la semaine du ${TAG} est vide sous le filtre « Alle » : `
          + "aucune Schicht terminée à l'heure de la page, donc aucun lot à confirmer.",
      };
    }

    const schritte = {};
    const banner = await monatsBanner(page);
    schritte.abgeschlossener_monat = banner || null;

    // ---- LA GARDE, AVANT D'ECRIRE QUOI QUE CE SOIT. Toute ligne deja ouverte
    //      est une decision de paie que le pupitre n'a pas prise ; le geste de
    //      masse la trancherait, et la recette ne saurait pas la remettre (elle
    //      ne connaît ni son ancien statut ni son motif). On ne joue pas.
    const fremdeOffene = zeilen.filter((z) => z.stand === "offen");
    if (fremdeOffene.length) {
      return {
        statut: "BLOCKED",
        lu: {
          kpi: kpiVorher,
          schritte,
          fremde_offene: fremdeOffene.map((z) => `${z.name} · ${z.kopf}`).slice(0, 24),
          knopf: await massenKnopf(page),
        },
        grund: `${fremdeOffene.length} Schicht(en) de la semaine du ${TAG} attendent encore une décision du pupitre `
          + `(${fremdeOffene.map((z) => `${z.name} · ${z.kopf}`).slice(0, 8).join(" · ")}). `
          + "« Alle offenen als durchgeführt bestätigen » écrit sur `machbareOffene`, c'est-à-dire sur TOUTES les lignes "
          + "encore ouvertes (DurchfuehrungBoard.jsx:197,262) — pas seulement sur celle que la recette ouvrirait. "
          + "Chacune compterait pour le Lohn du mois sous le nom de l'Einsatzleitung, et la recette n'a aucun moyen de "
          + "les remettre où elles étaient. Le geste n'est joué que lorsque la seule ligne ouverte est celle qu'il a "
          + "fabriquée lui-même. Précondition : que ces Schichten soient tranchées par le pupitre.",
      };
    }

    // ---- LA PREPARATION. Aucune ligne n'est ouverte (c'est la garde qui
    //      precede), donc le bouton de masse n'existe pas encore : on ouvre
    //      UNE ligne « Durchgeführt » par la porte de la maison.
    const kandidat = zeileWaehlen(zeilen, "durchgefuehrt");
    if (!kandidat) {
      return {
        statut: "BLOCKED",
        lu: { kpi: kpiVorher, schritte, zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand, chip: z.chip })).slice(0, 24) },
        grund: "aucune ligne « ✓ Durchgeführt » ne peut être rouverte par « ↩ Feststellung zurücknehmen » pour fabriquer "
          + "le lot, et aucune Schicht n'est ouverte — le bouton « ✓ Alle offenen als durchgeführt bestätigen » ne "
          + "s'affiche donc pas (DurchfuehrungBoard.jsx:465).",
      };
    }
    const cz = await zeilenKlick(page, kandidat.i, "zurueck");
    if (!cz.ok) return { statut: "BLOCKED", lu: { kpi: kpiVorher, schritte, kandidat }, grund: `impossible d'ouvrir une Schicht pour le lot : ${cz.grund}` };
    const qz = await frageAntworten(page, { text: `${MOTIF} — Vorbereitung des Sammelgestes` });
    if (!qz.ok) {
      await frageAbbrechen(page);
      // Rien n'a été écrit : la boîte n'a pas été validée, la ligne n'a pas bougé.
      return { statut: "BLOCKED", lu: { kpi: kpiVorher, schritte, kandidat, frage: qz.boite }, grund: `la boîte « ${qz.boite && qz.boite.titel} » du retrait préparatoire n'a pas été validée : ${qz.grund}` };
    }
    const offenAb = await standAbwarten(page, kandidat, "offen");
    schritte.vorbereitung = { zeile: `${kandidat.name} · ${kandidat.kopf}`, clic: cz.text, offen: offenAb.ok, gewartet_s: offenAb.gewartet_s };
    if (!offenAb.ok) {
      return {
        statut: "FAIL",
        lu: { kpi: kpiVorher, schritte, relu: offenAb.zeile },
        grund: `la ligne « ${kandidat.name} · ${kandidat.kopf} » ne se relit pas « offen » après le retrait préparatoire `
          + `(lu « ${offenAb.zeile ? offenAb.zeile.chip : "ligne absente"} »)`,
      };
    }
    const vorbereitet = { ...kandidat, stand: "durchgefuehrt" };
    await o.attendre(1200);

    // ---- A PARTIR D'ICI, UNE LIGNE DE LA CAMPAGNE EST OUVERTE PAR NOUS.
    //      Toute sortie passe par `aufgeben`, qui la remet à « Durchgeführt »
    //      (formulaire de correction compris) et le dit dans le verdict.
    const aufgeben = async (statut, grund, extra = {}) => {
      const wieder = await wiederDurchgefuehrt(page, vorbereitet, MOTIF_ZURUECK);
      schritte.wiederhergestellt = wieder;
      return {
        statut,
        lu: { kpi: kpiVorher, kpi_nachher: await durchKpis(page), schritte, ...extra },
        grund: grund + (wieder.ok
          ? " · la ligne préparée a été remise à « ✓ Durchgeführt »."
          : ` · ⚠ la ligne préparée « ${vorbereitet.name} · ${vorbereitet.kopf} » n'a PAS pu être remise en place `
            + `(${wieder.grund || "raison non dite"}) : elle reste ouverte et attend le pupitre.`),
      };
    };

    const knopf = await massenKnopf(page);
    schritte.knopf = knopf;
    if (!knopf.da) {
      return aufgeben("BLOCKED",
        "après l'ouverture d'une Schicht, le bouton « ✓ Alle offenen als durchgeführt bestätigen » ne s'affiche toujours pas "
        + "(il exige `darf && df.bilanz.offen > 0`, DurchfuehrungBoard.jsx:465) : le compte joué n'a pas le domaine « durchfuehrung ».");
    }
    // LE COMPTE QUE LE BOUTON ANNONCE, lu AVANT de cliquer. « (0) » = la porte
    // dit non, et l'écran dit pourquoi dans son bandeau.
    if (knopf.zahl === 0) {
      return aufgeben("BLOCKED",
        `le bouton « ${knopf.text} » annonce zéro Schicht : la ligne rouverte appartient à un mois clos, que `
        + "`machbareOffene` exclut du lot (DurchfuehrungBoard.jsx:197,465-473). `alleBestaetigen` sort alors sur "
        + "`if (!offene.length) return;` (l.263) sans ouvrir de boîte — ce n'est pas un instrument muet, c'est un refus "
        + `de la maison. L'écran l'affiche : « ${banner || "aucun bandeau de mois clos lu, ce qui est contradictoire"} »`);
    }
    // La liste a-t-elle bougé sous la sonde entre la garde et le clic ?
    const zeilenJetzt = await durchZeilen(page);
    const fremdeJetzt = zeilenJetzt.filter((z) => z.stand === "offen"
      && !(norm(z.name) === norm(vorbereitet.name) && norm(z.kopf) === norm(vorbereitet.kopf)));
    if (fremdeJetzt.length || knopf.zahl !== 1) {
      return aufgeben("BLOCKED",
        `le lot ne contient pas seulement la ligne préparée : le bouton annonce ${knopf.zahl === null ? "un compte illisible" : knopf.zahl} `
        + `et l'écran rend ${fremdeJetzt.length} autre(s) Schicht(s) ouverte(s)`
        + (fremdeJetzt.length ? ` (${fremdeJetzt.map((z) => `${z.name} · ${z.kopf}`).slice(0, 8).join(" · ")})` : "")
        + ". Le geste de masse trancherait la paie de lignes que la recette n'a pas ouvertes et ne saurait pas remettre.",
        { fremde_offene: fremdeJetzt.map((z) => `${z.name} · ${z.kopf}`).slice(0, 24) });
    }

    const clic = await massenKlick(page);
    if (!clic.ok) return aufgeben("BLOCKED", `« ${knopf.text} » : ${clic.grund}`, { clic });
    // La boite NOMME les personnes du lot : on la relit avant de confirmer.
    const q = await frageAntworten(page);
    schritte.frage = q.boite;
    if (!q.ok) {
      await frageAbbrechen(page);
      return aufgeben("FAIL", `la boîte « ${q.boite && q.boite.titel} » du geste de masse : ${q.grund}`);
    }

    // L'EFFET : la ligne ouverte revient-elle « Durchgeführt » ? Le COMPTEUR se
    // mesure, il ne tranche pas (§7.17) : c'est la LIGNE qui porte le verdict.
    const pruefZeile = vorbereitet;
    const relu = await standAbwarten(page, pruefZeile, "durchgefuehrt");
    await schreibungenAbwarten(page, 90);
    const kpiNachher = await durchKpis(page);
    const knopfNachher = await massenKnopf(page);
    const toasts = await toastTexte(page);

    const lu = {
      woche: an.woche.spanne,
      knopf: knopf.text,
      frage: q.boite,
      schritte,
      kpi_vorher: kpiVorher,
      kpi_nachher: kpiNachher,
      massenknopf_nachher: knopfNachher,
      zeile: { name: pruefZeile.name, kopf: pruefZeile.kopf },
      zeile_nachher: relu.zeile ? { chip: relu.zeile.chip, klasse: relu.zeile.chipKlasse, stand: relu.zeile.stand } : null,
      gewartet_s: relu.gewartet_s,
      toasts,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_masse_nachher", lu);
    if (!relu.ok) {
      // Le lot n'a pas referme la ligne que la recette avait ouverte : elle la
      // remet elle-meme, et le FAIL dit si la remise en place a abouti.
      const wieder = await wiederDurchgefuehrt(page, pruefZeile, MOTIF_ZURUECK);
      lu.wiederhergestellt = wieder;
      return {
        statut: "FAIL",
        lu,
        grund: `la ligne « ${pruefZeile.name} · ${pruefZeile.kopf} » se relit « ${relu.zeile ? relu.zeile.chip : "absente"} » `
          + `et non « ✓ Durchgeführt » ${relu.gewartet_s} s après le geste de masse`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : "")
          + (wieder.ok ? " · la ligne préparée a été remise à « ✓ Durchgeführt » à la main."
            : ` · ⚠ elle n'a PAS pu être remise en place (${wieder.grund || "raison non dite"}) et reste ouverte.`),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S32 — Durchführung : « ✗ Nicht durchgeführt » (motif obligatoire)
  //
  //  Le geste retire une paie : la fiche le dit, la boite le dit
  //  (« Die Schicht wird nicht vergütet »), et l'app en tire une proposition
  //  de note pour le Mitarbeiter. La recette pose donc le motif le plus NEUTRE
  //  du catalogue (`sonstiges`, AUSFALL_GRUENDE l.54) : nommer n'est pas
  //  condamner, et « nicht erschienen » accuserait quelqu'un pour une mesure.
  //
  //  ELLE RELEVE AUSSI LE BORD : tant qu'aucun motif n'est choisi, le bouton
  //  est desactive et DIT ce qui manque (« ✓ Zuerst einen Grund wählen »,
  //  l.570-573). C'est lu AVANT de choisir le motif.
  //
  //  PUIS ELLE REMET LA LIGNE EN PLACE : « ↩ Feststellung zurücknehmen » avec
  //  son motif, puis « ✓ Durchgeführt ». La paie de cette Schicht revient
  //  exactement ou elle etait.
  // ==========================================================
  "einsatzleiter-durch-nicht-durchgefuehrt": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const zeilen = await durchZeilen(page);
    // Une ligne ouverte coûte moins qu'une ligne constatee ; a defaut, on
    // prend une ligne « Durchgeführt » et on la remet en place a la fin.
    const kandidat = zeileWaehlen(zeilen, "offen") || zeileWaehlen(zeilen, "durchgefuehrt");
    if (!kandidat) {
      return {
        statut: "BLOCKED",
        lu: { zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand, chip: z.chip })).slice(0, 24), kpi: await durchKpis(page) },
        grund: `aucune ligne de « BEENDETE SCHICHTEN » de la semaine du ${TAG} n'offre « ✗ Nicht durchgeführt » : `
          + "le bouton ne se rend que pour une ligne dont le statut n'est pas déjà « nicht_durchgefuehrt » "
          + "(DurchfuehrungBoard.jsx:525), et seulement sous le domaine « durchfuehrung ».",
      };
    }
    const ursprung = kandidat.stand;

    const cOeffnen = await zeilenKlick(page, kandidat.i, "nein");
    if (!cOeffnen.ok) return { statut: "BLOCKED", lu: { kandidat }, grund: `« ✗ Nicht durchgeführt » : ${cOeffnen.grund}` };
    await warten(900);

    // LE BORD, lu avant de choisir : le bouton dit ce qui manque.
    const bord = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const z = zeilen[i];
      const f = z ? z.querySelector(".kf-lt-form") : null;
      if (!f) return { da: false };
      const b = f.querySelector("button.bst-ok");
      const s = f.querySelector("select.inp");
      return {
        da: true,
        etikett: t(f.querySelector(".kf-k")),
        knopf: t(b),
        knopfAus: !!(b && b.disabled),
        knopfTitel: (b && b.title) || "",
        auswahl: s ? s.value : null,
        gruende: s ? [...s.options].map((x) => ({ v: x.value, l: (x.text || "").trim() })) : [],
      };
    }, { i: kandidat.i });
    if (!bord.da) {
      return { statut: "FAIL", lu: { kandidat, clic: cOeffnen.text }, grund: "le clic sur « ✗ Nicht durchgeführt » n'a ouvert aucun formulaire de motif (.kf-lt-form)" };
    }

    // Le motif le plus neutre du catalogue, et une note qui dit d'où vient le geste.
    const posiert = await page.evaluate(({ i, grund, notiz }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      if (!f) return { ok: false, grund: "le formulaire s'est refermé" };
      const s = f.querySelector("select.inp");
      if (!s) return { ok: false, grund: "aucun sélecteur de motif dans le formulaire" };
      const opt = [...s.options].find((x) => x.value === grund);
      if (!opt) return { ok: false, grund: `le catalogue des motifs ne porte pas « ${grund} » (${[...s.options].map((x) => x.value).join(", ")})` };
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, opt.value);
      s.dispatchEvent(new Event("change", { bubbles: true }));
      const ta = f.querySelector("textarea");
      if (ta) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, notiz);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { ok: true, grundWert: s.value, grundText: (opt.text || "").trim(), notiz: ta ? ta.value : null };
    }, { i: kandidat.i, grund: "sonstiges", notiz: `${MOTIF} — wird unmittelbar zurückgenommen` });
    if (!posiert.ok) return { statut: "FAIL", lu: { kandidat, bord }, grund: `le motif obligatoire n'a pas pu être choisi : ${posiert.grund}` };
    await warten(600);

    const bordNach = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      return b ? { knopf: t(b), aus: !!b.disabled } : { knopf: null };
    }, { i: kandidat.i });

    const cSpeichern = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      if (!b) return { ok: false, grund: "le bouton d'enregistrement du formulaire a disparu" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est encore désactivé après le choix du motif` };
      b.scrollIntoView({ block: "center" });
      b.click();
      return { ok: true, text: t(b) };
    }, { i: kandidat.i });
    if (!cSpeichern.ok) return { statut: "FAIL", lu: { kandidat, bord, bordNach, posiert }, grund: cSpeichern.grund };

    const q = await frageAntworten(page);
    if (!q.ok) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { kandidat, bord, bordNach, posiert, frage: q.boite }, grund: `la boîte « ${q.boite && q.boite.titel} » : ${q.grund}` };
    }

    const relu = await standAbwarten(page, kandidat, "nicht_durchgefuehrt");
    const toasts = await toastTexte(page);

    // ---- LA REMISE EN PLACE, par la porte de l'application.
    const wieder = { gewollt: ursprung };
    if (relu.ok) {
      const cz = await zeilenKlick(page, relu.zeile.i, "zurueck");
      wieder.zurueck = cz;
      if (cz.ok) {
        const qz = await frageAntworten(page, { text: MOTIF_ZURUECK });
        wieder.frage = qz.boite;
        if (!qz.ok) await frageAbbrechen(page);
        const offen = await standAbwarten(page, kandidat, "offen");
        wieder.offen = offen.ok;
        if (offen.ok && ursprung === "durchgefuehrt") {
          const ck = await zeilenKlick(page, offen.zeile.i, "ok");
          wieder.bestaetigt = ck;
          if (ck.ok) {
            const fertig = await standAbwarten(page, kandidat, "durchgefuehrt");
            wieder.stand = fertig.ok ? "durchgefuehrt" : (fertig.zeile ? fertig.zeile.stand : "unbekannt");
            wieder.ok = fertig.ok;
          } else wieder.ok = false;
        } else wieder.ok = offen.ok && ursprung === "offen";
      } else wieder.ok = false;
    }

    const lu = {
      woche: an.woche.spanne,
      zeile: { name: kandidat.name, kopf: kandidat.kopf, chip_vorher: kandidat.chip, stand_vorher: ursprung },
      bord_ohne_grund: { etikett: bord.etikett, knopf: bord.knopf, aus: bord.knopfAus, titel: bord.knopfTitel, auswahl_leer: bord.auswahl === "" },
      gruende: bord.gruende,
      gewaehlt: posiert,
      bord_mit_grund: bordNach,
      frage: q.boite,
      nachher: relu.zeile ? { chip: relu.zeile.chip, klasse: relu.zeile.chipKlasse, stand: relu.zeile.stand, zusatz: relu.zeile.zusatz } : null,
      gewartet_s: relu.gewartet_s,
      toasts,
      wiederhergestellt: wieder,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_nicht_durchgefuehrt", lu);
    if (!relu.ok) {
      return {
        statut: "FAIL",
        lu,
        grund: `la ligne « ${kandidat.name} · ${kandidat.kopf} » se relit « ${relu.zeile ? relu.zeile.chip : "absente"} » `
          + `(classe ${relu.zeile ? relu.zeile.chipKlasse : "—"}) et non « ✗ Nicht durchgeführt » ${relu.gewartet_s} s après l'enregistrement`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Durchführung : « ↩ Feststellung zurücknehmen »
  //
  //  Le motif est OBLIGATOIRE et la boite annonce ce qui tombe : « la décision
  //  de paie de cette Schicht tombe et devra être reprise » (l.249-260). La
  //  ligne doit se relire « Noch nicht bestätigt » — pastille `slate` — et son
  //  bouton « ↩ » doit avoir disparu, puisqu'il n'existe que pour un statut
  //  deja tranche (l.530).
  //
  //  UNE SEULE LIGNE EST JOUABLE : une ligne « Durchgeführt ». Sa remise en
  //  place est un simple « ✓ Durchgeführt », sans motif ni accusation.
  //
  //  POURQUOI « Nicht durchgeführt » EST REFUSE, ET PAS SEULEMENT DOCUMENTE.
  //  Retracter un constat negatif ne change pas qu'une pastille : le depot
  //  efface la penalite de fiabilite du Mitarbeiter (`nimmNoteZurueck`),
  //  retire la cloche `kritisch` « Sie wird nicht vergütet »
  //  (`ziehGlockeZurueck`) et le remet conducteur de sa Fahrgemeinschaft
  //  (`fahrerWiederDa`) — src/modules/durchfuehrung/repository.js:468-475. Or
  //  reposer ce constat exigerait de rechoisir un motif d'accusation, ce que
  //  la recette ne fait pas. Le constat de la campagne, son motif et son effet
  //  sur la paie disparaitraient du monde pour colorer une ligne. S'il n'y a
  //  aucune ligne « Durchgeführt », le verdict est BLOCKED et il nomme ce qui
  //  manque.
  // ==========================================================
  "einsatzleiter-durch-zuruecknehmen": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const zeilen = await durchZeilen(page);
    // SEULE une ligne « Durchgeführt » est jouable : voir l'en-tête. Le repli
    // sur « Nicht durchgeführt » n'existe pas — il détruirait un constat de la
    // campagne que la recette ne sait pas reposer.
    const kandidat = zeileWaehlen(zeilen, "durchgefuehrt");
    if (!kandidat) {
      const negativ = zeilen.filter((z) => z.stand === "nicht_durchgefuehrt");
      return {
        statut: "BLOCKED",
        lu: { zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand, chip: z.chip })).slice(0, 24), kpi: await durchKpis(page) },
        grund: `aucune Schicht « ✓ Durchgeführt » dans la semaine du ${TAG} : la recette refuse de retracter une `
          + "« ✗ Nicht durchgeführt », dont le retour exigerait de rechoisir un motif d'accusation — et dont le retrait "
          + "efface au passage la pénalité de fiabilité, la cloche « Sie wird nicht vergütet » et le retrait de conduite "
          + `(src/modules/durchfuehrung/repository.js:468-475). Lignes lues : ${zeilen.length}, dont `
          + `${negativ.length} « Nicht durchgeführt »${negativ.length ? ` (${negativ.map((z) => z.name).slice(0, 6).join(" · ")})` : ""}. `
          + `Précondition à fabriquer par le pupitre : une Schicht constatée « Durchgeführt » dans la semaine du ${TAG}.`,
      };
    }
    const ursprung = kandidat.stand;

    const clic = await zeilenKlick(page, kandidat.i, "zurueck");
    if (!clic.ok) return { statut: "BLOCKED", lu: { kandidat }, grund: `« ↩ Feststellung zurücknehmen » : ${clic.grund}` };

    const q = await frageAntworten(page, { text: MOTIF });
    if (!q.da) return { statut: "FAIL", lu: { kandidat, clic: clic.text }, grund: `le clic sur « ${clic.text} » n'a ouvert aucune boîte de motif : ${q.grund}` };
    if (!q.ok) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { kandidat, frage: q.boite }, grund: `la boîte « ${q.boite.titel} » : ${q.grund}` };
    }

    const relu = await standAbwarten(page, kandidat, "offen");
    const toasts = await toastTexte(page);

    // ---- LA REMISE EN PLACE. La ligne était « Durchgeführt » (c'est la seule
    //      que ce geste choisit) : elle le redevient par « ✓ Durchgeführt ».
    //      `wiederDurchgefuehrt` joue aussi le formulaire de correction du
    //      mois clos, ou ce bouton n'écrit rien tant qu'aucun motif n'est
    //      donné — sans quoi la ligne resterait ouverte et la promesse de
    //      cette en-tête serait fausse.
    const wieder = { gewollt: ursprung };
    if (relu.ok) Object.assign(wieder, await wiederDurchgefuehrt(page, kandidat, MOTIF_ZURUECK));
    else {
      wieder.ok = null;
      wieder.grund = "le retrait lui-même n'a pas été relu : la ligne n'a pas bougé, il n'y a rien à remettre en place.";
    }

    const lu = {
      woche: an.woche.spanne,
      zeile: { name: kandidat.name, kopf: kandidat.kopf, chip_vorher: kandidat.chip, stand_vorher: ursprung },
      frage: q.boite,
      nachher: relu.zeile ? { chip: relu.zeile.chip, klasse: relu.zeile.chipKlasse, stand: relu.zeile.stand, knoepfe: relu.zeile.knoepfe.map((b) => b.kl) } : null,
      zurueck_knopf_weg: relu.zeile ? !relu.zeile.knoepfe.some((b) => /linkbtn/.test(b.kl)) : null,
      gewartet_s: relu.gewartet_s,
      toasts,
      wiederhergestellt: wieder,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_zuruecknehmen", lu);
    if (!relu.ok) {
      return {
        statut: "FAIL",
        lu,
        grund: `la ligne « ${kandidat.name} · ${kandidat.kopf} » se relit « ${relu.zeile ? relu.zeile.chip : "absente"} » `
          + `et non « Noch nicht bestätigt » (pastille slate) ${relu.gewartet_s} s après le retrait`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // La fonction est prouvée ; si la remise en place a échoué, la ligne de la
    // campagne reste OUVERTE et cela se dit dans le verdict, pas seulement au
    // fond de `lu`.
    if (wieder.ok === false) {
      return {
        statut: "PASS",
        lu,
        grund: `⚠ la fonction est prouvée, mais « ${kandidat.name} · ${kandidat.kopf} » n'a PAS pu être remise à `
          + `« ✓ Durchgeführt » (${wieder.grund || "raison non dite"}) : elle reste ouverte et attend le pupitre.`,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Präsenz-Kontrolle : Plan ⇄ Realität
  //
  //  Trois ecritures, une decision :
  //   · 🟢 anwesend par personne (`anwesenSetzen`) — « anwesend » n'exige
  //     aucun motif, seul 🔴 en demande un (S05) ;
  //   · « Ist von / Ist bis » — champs NON controles, l'app n'ecrit qu'au
  //     BLUR (l.571-574) ; on pose les heures du PLAN, comme la campagne
  //     (REZEPTE §7.2 : les montants ne bougent pas) ;
  //   · « ✓ Situation bestätigen » — la carte passe « vom Einsatzleiter
  //     bestätigt », l'auteur et l'heure s'inscrivent dans l'en-tete, et
  //     « ↩ wieder öffnen » apparaît.
  //
  //  COMMENT CE GESTE SE MESURE, ET POURQUOI PAS AUTREMENT.
  //   · La carte jouee est une carte NON DECIDEE. « ↩ wieder öffnen » se rend
  //     des qu'une decision existe (`{e && …}`, l.624) et une carte deja
  //     « bestätigt » n'est pas `abgeschlossen` : elle garde sa colonne Aktion.
  //     Prendre une telle carte, c'est relire avant le clic la preuve qu'on
  //     cherche apres. On ne la prend pas ; s'il n'y en a pas d'autre, BLOCKED.
  //   · L'ecriture des heures NE SE LIT PAS dans les deux champs : ils sont
  //     `defaultValue`, donc non controles, et redisent la frappe de la sonde
  //     meme si `state:ist` n'a rien garde. Elle se lit sur le jeton `.pk-diff`,
  //     calcule sur `p.real` — vert quand Ist == Soll, « — » quand rien n'est
  //     garde (l.542,582-584). Et elle ne se juge que si la recette a VRAIMENT
  //     ecrit : des heures deja egales au plan ne prouvent rien de ce tour-ci.
  //
  //  CE QUE LA RECETTE NE CLIQUE PAS : « 🔒 Kontrolle abschließen ». La boite
  //  le dit elle-meme — les Ist-Zeiten et les presences « werden gesperrt und
  //  gehen so in den Lohn ». Verrouiller la paie d'une semaine deja close par
  //  la campagne pour colorer une ligne serait payer trop cher un vert. La
  //  porte est la MEME (`entscheiden`), et elle est exercee par
  //  « ✓ Situation bestätigen ».
  // ==========================================================
  "einsatzleiter-praesenz-kontrolle": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    let karten = await praesenzKarten(page);
    o.mesure("be_el3_praesenz_vorher", karten.map((k) => ({ b: k.baustelle, t: k.tag, st: k.status, offen: k.offen, n: k.zeilen.length })).slice(0, 20));
    if (!karten.length) {
      return {
        statut: "BLOCKED",
        lu: { seite: (await texte(page)).slice(0, 400) },
        grund: `la section « PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT » ne rend aucune carte pour la semaine du ${TAG} `
          + "(« Keine zählenden Schichten in dieser Woche. ») : `praesenzVergleich` ne voit que les postes NOMMÉS.",
      };
    }
    // LA CARTE DOIT ETRE **NON DECIDEE**. « ↩ wieder öffnen » (un `linkbtn`) se
    // rend sous `{e && …}` (PraesenzKontrolle.jsx:624), c'est-a-dire des qu'une
    // decision existe — et une carte deja « vom Einsatzleiter bestätigt » n'est
    // PAS `abgeschlossen` : elle garde sa colonne Aktion, donc `offen` est vrai
    // ET elle porte deja le lien qui sert de preuve. Sur le staging ou la
    // campagne a confirme des cartes, la boucle de relecture casserait au
    // premier tour sur un fait vrai AVANT le clic.
    const entschieden = (k) => k.aktionen.some((a) => /linkbtn/.test(a.kl));
    const karte = karten.find((k) => k.offen && !entschieden(k) && k.zeilen.length && k.zeilen.some((z) => z.felder >= 2));
    if (!karte) {
      const schon = karten.filter((k) => k.offen && entschieden(k));
      return {
        statut: "BLOCKED",
        lu: { karten: karten.map((k) => ({ b: k.baustelle, t: k.tag, st: k.status, offen: k.offen, entschieden: entschieden(k), aktionen: k.aktionen.map((a) => a.txt) })).slice(0, 20) },
        grund: schon.length
          ? `les ${schon.length} carte(s) encore ouvertes de la Präsenz-Kontrolle portent DÉJÀ leur décision `
            + `(${schon.map((k) => `${k.baustelle} · ${k.tag} — ${k.status}`).slice(0, 6).join(" · ")}) : elles rendent déjà `
            + "« ↩ wieder öffnen » (PraesenzKontrolle.jsx:624), donc la preuve que ce geste cherche existe avant le clic. "
            + "Les rejouer ne mesurerait rien, et les rouvrir d'abord défairait une décision de contrôle de la campagne. "
            + `Précondition à fabriquer par le pupitre : une Schicht nommée non encore contrôlée dans la semaine du ${TAG}.`
          : "toutes les cartes de la Präsenz-Kontrolle de cette semaine sont closes (aucune colonne « Aktion », aucun champ Ist : "
            + "`gesteSpalte = darf && !zu && setAnwesen`, PraesenzKontrolle.jsx:378). Un contrôle clos se rouvre par « ↩ wieder öffnen », "
            + "ce que la recette ne fait pas d'elle-même : rouvrir un contrôle clos défait un verrouillage de paie.",
      };
    }
    const zeile = karte.zeilen.find((z) => z.felder >= 2) || karte.zeilen[0];
    const schritte = { karte: { baustelle: karte.baustelle, tag: karte.tag, status: karte.status }, person: zeile.name };

    // ---- 1) Les Ist-Zeiten : celles du PLAN, sans écart.
    const soll = String(zeile.soll || "").replace(/[–—]/g, "-").split("-").map((x) => x.trim());
    const sollVon = soll[0] && /^\d{1,2}:\d{2}$/.test(soll[0]) ? soll[0] : null;
    const sollBis = soll[1] && /^\d{1,2}:\d{2}$/.test(soll[1]) ? soll[1] : null;
    schritte.soll = { von: sollVon, bis: sollBis, roh: zeile.soll };
    schritte.differenz_vorher = { text: zeile.differenz, klasse: zeile.differenzKlasse, leer: zeile.differenzLeer };
    let istGeschrieben = false;
    if (sollVon && norm(zeile.ist.von) !== norm(sollVon)) {
      schritte.ist_von = await istSetzen(page, karte.ci, zeile.ri, 0, sollVon);
      istGeschrieben = istGeschrieben || schritte.ist_von === true;
      await warten(1900);
    }
    if (sollBis && norm(zeile.ist.bis) !== norm(sollBis)) {
      schritte.ist_bis = await istSetzen(page, karte.ci, zeile.ri, 1, sollBis);
      istGeschrieben = istGeschrieben || schritte.ist_bis === true;
      await warten(1900);
    }
    schritte.ist_geschrieben = istGeschrieben;

    // ---- 2) La présence : 🟢 anwesend (aucun motif exigé, S05).
    const schonDa = (zeile.anw[0] || {}).an === true;
    if (!schonDa) {
      const c = await page.evaluate(({ ci, ri }) => {
        const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const c2 = [...document.querySelectorAll(".pkx .pkx-card")][ci];
        const r = c2 ? [...c2.querySelectorAll(".pkx-row")][ri] : null;
        const b = r ? r.querySelector(".anw-btns button") : null;
        if (!b) return { ok: false, grund: "la ligne n'offre aucun bouton de présence (colonne « Aktion » absente)" };
        b.scrollIntoView({ block: "center" });
        b.click();
        return { ok: true, text: t(b) };
      }, { ci: karte.ci, ri: zeile.ri });
      schritte.anwesend = c;
      await warten(2200);
      // 🟢 ne pose aucune question sur un mois ouvert ; sur un mois clos,
      // `korrekturFreigabe` en pose une (motif obligatoire) : on y répond.
      const boite = await frageLesen(page);
      if (boite) {
        const q = await frageAntworten(page, { text: MOTIF });
        schritte.anwesend_frage = { boite, ok: q.ok, grund: q.grund || "" };
        await warten(1500);
      }
    } else {
      schritte.anwesend = { schon: true, text: (zeile.anw[0] || {}).txt };
    }

    // ---- 3) « ✓ Situation bestätigen ».
    const cBest = await page.evaluate(({ ci }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const c2 = [...document.querySelectorAll(".pkx .pkx-card")][ci];
      if (!c2) return { ok: false, grund: "la carte a disparu de l'écran" };
      const btns = [...c2.querySelectorAll(".pkx-actions button.btn-ghost.sm")];
      if (!btns.length) return { ok: false, grund: "aucune action « ✓ Situation bestätigen » sur cette carte" };
      const b = btns[0];
      b.scrollIntoView({ block: "center" });
      const r = b.getBoundingClientRect();
      const cx = Math.round(r.left + r.width / 2);
      const cy = Math.round(r.top + r.height / 2);
      const dessus = document.elementFromPoint(cx, cy);
      if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
        return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
      b.click();
      return { ok: true, text: t(b), alle: btns.map(t) };
    }, { ci: karte.ci });
    schritte.bestaetigen = cBest;
    if (!cBest.ok) {
      return { statut: "BLOCKED", lu: { schritte, karte }, grund: `« ✓ Situation bestätigen » : ${cBest.grund}` };
    }
    await warten(1200);
    const boite2 = await frageLesen(page);
    if (boite2) {
      const q = await frageAntworten(page, { text: MOTIF });
      schritte.bestaetigen_frage = { boite: boite2, ok: q.ok, grund: q.grund || "" };
    }

    // ---- L'EFFET : la carte porte-t-elle sa décision ?
    let nach = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      karten = await praesenzKarten(page);
      nach = karten.find((k2) => k2.baustelle === karte.baustelle && k2.tag === karte.tag) || null;
      // « ↩ wieder öffnen » (un `linkbtn`) n'existe QUE lorsqu'une décision a
      // été écrite (`{e && …}`, PraesenzKontrolle.jsx:624) : c'est la preuve
      // la plus sûre, et elle ne dépend d'aucun mot traduit.
      if (nach && nach.aktionen.some((a) => /linkbtn/.test(a.kl))) break;
    }
    const toasts = await toastTexte(page);
    const zeileNach = nach ? (nach.zeilen.find((z) => z.name === zeile.name) || null) : null;

    const lu = {
      woche: an.woche.spanne,
      karte: { baustelle: karte.baustelle, tag: karte.tag },
      schritte,
      vorher: { status: karte.status, klasse: karte.statusKlasse, zeile: { name: zeile.name, soll: zeile.soll, ist: zeile.ist, status: zeile.status } },
      nachher: nach
        ? {
          status: nach.status,
          klasse: nach.statusKlasse,
          kopf: nach.kopf.slice(0, 220),
          bilanz: nach.bilanz,
          aktionen: nach.aktionen.map((a) => a.txt),
          wieder_oeffnen_da: nach.aktionen.some((a) => /linkbtn/.test(a.kl)),
          zeile: zeileNach ? {
            name: zeileNach.name, soll: zeileNach.soll,
            // TRACE, pas verdict : ces deux champs ne sont pas contrôlés.
            felder_im_dom: zeileNach.ist,
            differenz: zeileNach.differenz, differenzKlasse: zeileNach.differenzKlasse, differenzLeer: zeileNach.differenzLeer,
            status: zeileNach.status, anw: zeileNach.anw,
          } : null,
        }
        : null,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      hinweis: "« 🔒 Kontrolle abschließen » n'est PAS joué : il verrouille les Ist-Zeiten et les présences vers le Lohn "
        + "(PraesenzKontrolle.jsx:212-218). La même porte (`entscheiden` → kontrolleRepository.setzen) est exercée par « ✓ Situation bestätigen ».",
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_praesenz_nachher", lu);
    if (!nach) return { statut: "FAIL", lu, grund: `la carte « ${karte.baustelle} · ${karte.tag} » n'est plus relisible après la décision` };
    if (!nach.aktionen.some((a) => /linkbtn/.test(a.kl))) {
      return {
        statut: "FAIL",
        lu,
        grund: `la carte « ${karte.baustelle} · ${karte.tag} » se relit « ${nach.status} » sans « ↩ wieder öffnen » `
          + `${lu.dauer_s} s après « ${cBest.text} » : aucune décision de contrôle n'a été écrite`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // ---- L'ECRITURE DES HEURES : elle se juge sur le JETON DE DIFFERENCE,
    //      jamais sur les deux champs. `.pk-diff` rend `istAbweichung({plan,
    //      ist: p.real})` — donc la donnée GARDÉE — et il vaut `wchip green`
    //      quand Ist == Soll, `amber` sinon, et « — » (`.pk-leer`) tant que les
    //      quatre heures n'existent pas (PraesenzKontrolle.jsx:542,582-584 ;
    //      differenz.js:65-71). Les champs, eux, sont `defaultValue` : ils
    //      redisent ce que la sonde y a tapé, écriture ou pas.
    //      Le jugement n'a lieu QUE si la recette a vraiment écrit : un jeton
    //      déjà vert avant le geste ne prouverait rien de ce geste-ci.
    if (istGeschrieben && sollVon && sollBis) {
      const gruen = zeileNach && /(^|\s)green(\s|$)/.test(zeileNach.differenzKlasse);
      lu.ist_urteil = {
        gemessen: true,
        vorher: schritte.differenz_vorher,
        nachher: zeileNach ? { text: zeileNach.differenz, klasse: zeileNach.differenzKlasse, leer: zeileNach.differenzLeer } : null,
      };
      if (!gruen) {
        return {
          statut: "FAIL",
          lu,
          grund: `la recette a posé Ist = Soll (« ${sollVon}–${sollBis} ») pour « ${zeile.name} », mais le jeton de `
            + `différence se relit « ${zeileNach ? (zeileNach.differenz || "—") : "ligne absente"} »`
            + `${zeileNach && zeileNach.differenzKlasse ? ` (classe ${zeileNach.differenzKlasse})` : ""} au lieu d'un jeton `
            + "vert : `state:ist` n'a pas gardé les heures. Le jeton est calculé sur `p.real`, la donnée écrite — "
            + "les deux champs, eux, sont non contrôlés et redisent la frappe (PraesenzKontrolle.jsx:569-574)"
            + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
        };
      }
    } else {
      lu.ist_urteil = {
        gemessen: false,
        grund: istGeschrieben
          ? `le Soll de « ${zeile.name} » ne donne pas deux heures lisibles (« ${zeile.soll} ») : sans plan complet, `
            + "`istAbweichung` rend `null` et aucun jeton ne peut trancher l'écriture."
          : `les Ist-Zeiten de « ${zeile.name} » étaient déjà celles du plan : la recette n'a rien écrit, donc elle ne `
            + "prouve rien de `state:ist` ce tour-ci. Le verdict porte sur la décision de contrôle seule.",
        vorher: schritte.differenz_vorher,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Klärungen des LN-Managements : répondre
  //
  //  La section ne se rend que sous `darf && offeneFragen.length > 0`
  //  (DurchfuehrungBoard l.383) : une question du profil `lnb` au statut
  //  « offen » doit exister. Aucun ecran de l'Einsatzleitung ne peut la
  //  POSER — c'est le LN-Management qui la pose depuis son propre ecran.
  //  Sans question ouverte, le verdict est BLOCKED et il nomme la porte.
  // ==========================================================
  "einsatzleiter-durch-klaerung-ln": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const vorher = await klaerungPanels(page, "❓");
    o.mesure("be_el3_klaerung_ln_vorher", vorher);
    if (!vorher.da || !vorher.panels.length) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: an.woche.spanne },
        grund: `aucune section « KLÄRUNGEN DES LN-MANAGEMENTS » sur l'écran Durchführung de la semaine du ${TAG} : `
          + "elle ne se rend que sous `darf && offeneFragen.length > 0` (src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:383), "
          + "c'est-à-dire quand le LN-Management a posé au moins une Klärung au statut « offen » (klaerungRepository, src/modules/ln/klaerung.js). "
          + "L'Einsatzleitung n'a aucune porte pour la poser elle-même. Précondition à fabriquer par le pupitre : une Klärung déposée "
          + `sous le profil « lnb » sur une Schicht de la semaine du ${TAG}. Sections lues à l'écran : ${(vorher.abschnitte || []).join(" · ")}`,
      };
    }

    const p = vorher.panels[0];
    const oeffnen = await klaerungAntworten(page, "❓", 0, null, "oeffnen");
    if (!oeffnen.ok) return { statut: "BLOCKED", lu: { panel: p }, grund: `« 💬 Antworten » : ${oeffnen.grund}` };
    await warten(900);
    const antwort = `${MOTIF} — die Nacht war durchgehend besetzt; die Ist-Zeiten stehen in der Präsenz-Kontrolle.`;
    const schreiben = await klaerungAntworten(page, "❓", 0, antwort, "schreiben");
    if (!schreiben.ok) return { statut: "FAIL", lu: { panel: p, oeffnen }, grund: schreiben.grund };
    await warten(400);
    const senden = await klaerungSenden(page, "❓", 0);
    if (!senden.ok) return { statut: "FAIL", lu: { panel: p, oeffnen, schreiben }, grund: senden.grund };

    // L'EFFET : `antworten` passe la Klärung à « beantwortet » (ln/klaerung.js
    // l.100), et `offeneFragen` ne garde que les « offen » : CE panneau doit
    // quitter la section.
    let nach = vorher;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      nach = await klaerungPanels(page, "❓");
      if (!nach.da || !nach.panels.some((x) => x.kopf === p.kopf && x.text.slice(0, 120) === p.text.slice(0, 120))) break;
    }
    const toasts = await toastTexte(page);
    const weg = !nach.da || !nach.panels.some((x) => x.kopf === p.kopf && x.text.slice(0, 120) === p.text.slice(0, 120));
    const lu = {
      woche: an.woche.spanne,
      abschnitt_vorher: vorher.titel,
      panel: { kopf: p.kopf, text: p.text },
      antwort,
      abschnitt_nachher: nach.da ? nach.titel : null,
      offen_vorher: vorher.panels.length,
      offen_nachher: nach.da ? nach.panels.length : 0,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_klaerung_ln_nachher", lu);
    if (!weg) {
      return {
        statut: "FAIL",
        lu,
        grund: `la Klärung « ${p.kopf} » est encore ouverte ${lu.dauer_s} s après l'envoi de la réponse `
          + `(la section se relit « ${lu.abschnitt_nachher} »)`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Klärungen des Lohnbüros : répondre (Bloc 13)
  //
  //  Meme forme, autre section : `.sec-n` vaut « ⚖ » et les cas doivent être
  //  au statut « Frage gesendet » (DurchfuehrungBoard l.78 et 412). La porte
  //  refuse tout autre statut (« Keine offene Frage zu diesem Fall »,
  //  lohn/klaerung.js l.531). C'est ICI, et seulement ici, que
  //  l'Einsatzleitung peut répondre : l'onglet « Klärung » du module Lohn lui
  //  est fermé.
  //
  //  LA PRÄSENZ-KONTROLLE PORTE LE MEME « ⚖ » dans son en-tête ; elle ne
  //  porte aucun `.ln-panel`, et c'est ce test qui sépare les deux.
  // ==========================================================
  "einsatzleiter-durch-klaerung-lohn": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const vorher = await klaerungPanels(page, "⚖");
    o.mesure("be_el3_klaerung_lohn_vorher", vorher);
    if (!vorher.da || !vorher.panels.length) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: an.woche.spanne },
        grund: `aucune section « KLÄRUNGEN DES LOHNBÜROS » sur l'écran Durchführung de la semaine du ${TAG} : `
          + "elle ne se rend que sous `darf && lohnFragen.length > 0`, et `lohnFragen` ne garde que les cas au statut "
          + "« Frage gesendet » (DurchfuehrungBoard.jsx:78 et 412). L'Einsatzleitung n'a aucune porte pour ouvrir un tel cas : "
          + "il est posé depuis le module Lohn, onglet « Klärung », par le Lohnbüro (src/modules/lohn/klaerung.js), et cet onglet "
          + "lui est fermé (nurSuivi, LohnBereich.jsx:1471). Précondition à fabriquer par le pupitre : un cas Lohn-Klärung envoyé "
          + `sous le profil « lohn » vers l'Einsatzleitung. Sections lues à l'écran : ${(vorher.abschnitte || []).join(" · ")}`,
      };
    }

    const p = vorher.panels[0];
    const oeffnen = await klaerungAntworten(page, "⚖", 0, null, "oeffnen");
    if (!oeffnen.ok) return { statut: "BLOCKED", lu: { panel: p }, grund: `« 💬 Antworten » : ${oeffnen.grund}` };
    await warten(900);
    const antwort = `${MOTIF} — die Schicht wurde geleistet, die Feststellung ist in der Durchführung nachgetragen.`;
    const schreiben = await klaerungAntworten(page, "⚖", 0, antwort, "schreiben");
    if (!schreiben.ok) return { statut: "FAIL", lu: { panel: p, oeffnen }, grund: schreiben.grund };
    await warten(400);
    const senden = await klaerungSenden(page, "⚖", 0);
    if (!senden.ok) return { statut: "FAIL", lu: { panel: p, oeffnen, schreiben }, grund: senden.grund };

    // L'EFFET : le cas passe « Antwort erhalten » (lohn/klaerung.js l.533) et
    // quitte `lohnFragen`, qui ne garde que « Frage gesendet ».
    let nach = vorher;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      nach = await klaerungPanels(page, "⚖");
      if (!nach.da || !nach.panels.some((x) => x.kopf === p.kopf && x.text.slice(0, 120) === p.text.slice(0, 120))) break;
    }
    const toasts = await toastTexte(page);
    const weg = !nach.da || !nach.panels.some((x) => x.kopf === p.kopf && x.text.slice(0, 120) === p.text.slice(0, 120));
    const lu = {
      woche: an.woche.spanne,
      abschnitt_vorher: vorher.titel,
      panel: { kopf: p.kopf, text: p.text },
      antwort,
      abschnitt_nachher: nach.da ? nach.titel : null,
      offen_vorher: vorher.panels.length,
      offen_nachher: nach.da ? nach.panels.length : 0,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_klaerung_lohn_nachher", lu);
    if (!weg) {
      return {
        statut: "FAIL",
        lu,
        grund: `le cas « ${p.kopf} » est encore au statut « Frage gesendet » ${lu.dauer_s} s après l'envoi de la réponse`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Anträge : décider une Krankmeldung
  //
  //  C'est la SEULE exception d'Anträge que l'Einsatzleitung tranche
  //  (`darfEntscheiden`, App.jsx l.8085-8087) : il faut remplacer quelqu'un le
  //  matin meme. Une piece jointe (AU) doit d'abord etre OUVERTE avant que
  //  « Bestätigen » / « Ablehnen » soient cliquables (l.8496).
  //
  //  SI AUCUNE Krankmeldung N'EST EN ATTENTE, la recette en remet une dans la
  //  file par la porte prevue pour cela — « → offen » d'une Krankmeldung deja
  //  tranchee (l.8547) — puis la tranche a nouveau par « Bestätigen ».
  //
  //  ET ELLE NE REMET EN FILE QU'UNE KRANKMELDUNG **GENEHMIGT**. « → offen »
  //  existe aussi sous une demande ABGELEHNT et sous une demande STORNIERT :
  //  la rouvrir puis cliquer « Bestätigen » ferait ressortir GENEHMIGT un refus
  //  que la campagne avait posé — l'homme serait marque absent dans le plan,
  //  recevrait « ✅ Krankmeldung (AU) — bestätigt » dans sa langue, et
  //  `krankImUrlaubWirkung` avertirait Verwaltung et Lohn. La distinction
  //  n'existe pas dans le MOT de la pastille (il est traduit) ni dans le nombre
  //  de liens : elle vit dans la CLASSE, `stpill g` contre `stpill r`
  //  (App.jsx:8511). Sans Krankmeldung genehmigt, le verdict est BLOCKED.
  //
  //  CE QUE CE VA-ET-VIENT LAISSE QUAND MEME. Le STATUT revient exactement ou
  //  il etait (genehmigt → eingereicht → genehmigt), mais `setStatus` envoie
  //  une App-Mitteilung a chaque passage : l'homme recoit une SECONDE
  //  confirmation pour une demande qui n'avait pas bouge. C'est le prix,
  //  il est dit ici, il n'est pas cache.
  //
  //  ELLE NE JOUE PAS « Ablehnen » : ce refus part au Mitarbeiter dans sa
  //  langue avec son motif (n°214), et un refus fabrique pour une mesure
  //  laisserait un message faux dans la boite d'un homme.
  // ==========================================================
  "einsatzleiter-antr-krank-decider": async (page, o) => {
    await frageAbbrechen(page);
    const nav = await zurAnsicht(page, o, "Anträge", "antr");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    await o.attendre(1500);

    let zeilen = await antragZeilen(page);
    o.mesure("be_el3_antraege_vorher", zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel, e: z.entscheidbar })).slice(0, 30));
    const kranke = zeilen.filter((z) => z.ic === "🤒");
    if (!kranke.length) {
      return {
        statut: "BLOCKED",
        lu: {
          gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
          zeilen: zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel })).slice(0, 30),
          seite: (await texte(page)).slice(0, 300),
        },
        grund: "aucune Krankmeldung (pictogramme « 🤒 », ANTRAG_META.krank) sur l'écran Anträge : ni en attente, ni déjà tranchée. "
          + "Précondition à fabriquer par le pupitre : une Krankmeldung déposée par un Mitarbeiter (rz-ma-antrag, art « krank »).",
      };
    }

    const schritte = {};
    let ziel = kranke.find((z) => z.entscheidbar) || null;

    // La file est vide : on y remet une Krankmeldung déjà GENEHMIGT par
    // « → offen ». Une demande abgelehnt ou storniert porte le même lien et la
    // même absence de pastille verte — on ne la touche pas (voir l'en-tête).
    const istGenehmigt = (z) => /(^|\s)g(\s|$)/.test(z.pillKlasse);
    if (!ziel) {
      const wieder = kranke.find((z) => z.links.length > 0 && istGenehmigt(z));
      if (!wieder) {
        const getroffen = kranke.filter((z) => z.links.length > 0);
        return {
          statut: "BLOCKED",
          lu: { kranke: kranke.map((z) => ({ g: z.gruppe, t: z.titel, m: z.meta, pill: z.pill, kl: z.pillKlasse, links: z.links })) },
          grund: "aucune Krankmeldung en attente de décision, et aucune Krankmeldung **genehmigt** (pastille `stpill g`, "
            + "App.jsx:8511) ne peut être remise dans la file par « → offen » (App.jsx:8547). "
            + (getroffen.length
              ? `${getroffen.length} Krankmeldung(s) tranchée(s) portent bien ce lien, mais leur pastille est rouge `
                + `(abgelehnt ou storniert : ${getroffen.map((z) => `${z.titel} — ${z.pill}`).slice(0, 6).join(" · ")}) — `
                + "les rouvrir puis les confirmer ferait ressortir GENEHMIGT un refus posé par la campagne, "
                + "avec sa notification au Mitarbeiter. La recette ne le fait pas."
              : "Aucune Krankmeldung tranchée ne porte ce lien : le compte joué ne passe pas `darfEntscheiden(\"krank\")`.")
            + " Précondition à fabriquer par le pupitre : une Krankmeldung au statut « eingereicht ».",
        };
      }
      const c = await antragKlick(page, wieder.i, "offen");
      schritte.wieder_oeffnen = { zeile: wieder.titel, meta: wieder.meta, pill: wieder.pill, pillKlasse: wieder.pillKlasse, clic: c };
      if (!c.ok) return { statut: "BLOCKED", lu: { schritte }, grund: `impossible de remettre une Krankmeldung dans la file : ${c.grund}` };
      for (let k = 0; k < 30; k++) {
        await warten(800);
        zeilen = await antragZeilen(page);
        ziel = zeilen.find((z) => z.ic === "🤒" && z.titel === wieder.titel && z.meta === wieder.meta && z.entscheidbar) || null;
        if (ziel) break;
      }
      if (!ziel) {
        return {
          statut: "FAIL",
          lu: { schritte, zeilen: zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel, e: z.entscheidbar })).slice(0, 30) },
          grund: `la Krankmeldung « ${wieder.titel} · ${wieder.meta} » n'est pas revenue dans un groupe décidable après « ${c.text} »`,
        };
      }
    }

    const vorherZeile = { gruppe: ziel.gruppe, titel: ziel.titel, meta: ziel.meta, detail: ziel.detail, pill: ziel.pill };

    // LE BORD : une pièce jointe doit d'abord être ouverte (locked).
    if (ziel.okAus && ziel.anhang) {
      schritte.anhang_gesperrt = { knopf: ziel.anhangText, hinweis: ziel.hinweisFns };
      const ca = await antragKlick(page, ziel.i, "anhang");
      schritte.anhang_geoeffnet = ca;
      await warten(2500);
      zeilen = await antragZeilen(page);
      ziel = zeilen.find((z) => z.titel === vorherZeile.titel && z.meta === vorherZeile.meta) || ziel;
      schritte.nach_anhang = { okAus: ziel.okAus };
    }
    if (ziel.okAus) {
      return {
        statut: "BLOCKED",
        lu: { schritte, zeile: vorherZeile, knoepfe: ziel.knoepfe },
        grund: `« Bestätigen » reste désactivé sur « ${ziel.titel} »`
          + (ziel.anhang ? " malgré l'ouverture de la pièce jointe (locked, App.jsx:8496)" : " sans pièce jointe qui l'expliquerait"),
      };
    }

    const clic = await antragKlick(page, ziel.i, "ok");
    if (!clic.ok) return { statut: "BLOCKED", lu: { schritte, zeile: vorherZeile }, grund: `« Bestätigen » : ${clic.grund}` };
    // Cette porte n'ouvre aucune boîte (setStatus direct) ; s'il en surgit
    // une, on ne la laisse pas bloquer le geste en silence.
    await warten(1200);
    const boite = await frageLesen(page);
    if (boite) {
      const q = await frageAntworten(page, { text: MOTIF });
      schritte.frage = { boite, ok: q.ok, grund: q.grund || "" };
    }

    // L'EFFET : la demande porte-t-elle sa décision ? Une demande tranchée
    // quitte les groupes de travail et reçoit une pastille `.stpill`.
    let nach = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      zeilen = await antragZeilen(page);
      nach = zeilen.find((z) => z.titel === vorherZeile.titel && z.meta === vorherZeile.meta) || null;
      if (nach && nach.pill && !nach.entscheidbar) break;
    }
    const toasts = await toastTexte(page);
    const lu = {
      schritte,
      zeile: vorherZeile,
      geklickt: clic.text,
      nachher: nach ? { gruppe: nach.gruppe, pill: nach.pill, pillKlasse: nach.pillKlasse, entscheidbar: nach.entscheidbar, links: nach.links } : null,
      gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_antrag_krank", lu);
    if (!nach) return { statut: "FAIL", lu, grund: `la Krankmeldung « ${vorherZeile.titel} · ${vorherZeile.meta} » n'est plus relisible après la décision` };
    if (!nach.pill || nach.entscheidbar) {
      const rueck = toasts.find((x) => /Rückfrage|Überschneid|überschneid|Zeitraum/i.test(x));
      return {
        statut: rueck ? "BLOCKED" : "FAIL",
        lu,
        grund: rueck
          ? `la décision a été suspendue en Rückfrage par la garde des chevauchements : « ${rueck} »`
          : `la Krankmeldung se relit dans le groupe « ${nach.gruppe} » sans pastille de décision ${lu.dauer_s} s après « ${clic.text} »`
            + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // La pastille est là — dit-elle « genehmigt » ? Le MOT est traduit, la
    // classe ne l'est pas : `g` = genehmigt, `r` = abgelehnt ou storniert
    // (App.jsx:8511). Un « Bestätigen » qui laisse une pastille rouge n'est pas
    // un PASS.
    if (!/(^|\s)g(\s|$)/.test(nach.pillKlasse)) {
      return {
        statut: "FAIL",
        lu,
        grund: `« ${clic.text} » a laissé la Krankmeldung sous la pastille « ${nach.pill} » (classe ${nach.pillKlasse}) `
          + "et non sous celle de la décision positive (`stpill g`, App.jsx:8511)"
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Anträge : voir un Urlaub (sans pouvoir décider)
  //
  //  Une LECTURE, et c'est un refus de matrice, pas un defaut d'ecran :
  //  `sees(a)` montre l'Urlaub a l'Einsatzleitung, `darfEntscheiden("urlaub")`
  //  rend faux pour elle (App.jsx l.8086), et l'ecran le DIT en toutes
  //  lettres : « ⏳ Entscheidung: Geschäftsführung / Teamleiter » (l.8501),
  //  sous un bandeau permanent qui nomme son perimetre (l.8437).
  //
  //  Le verdict se prend sur TROIS faits relus : le bandeau est la, un Urlaub
  //  est visible, et cet Urlaub n'offre AUCUNE porte de decision. Le sort du
  //  Schicht-Tausch est mesure aussi : `sees()` l'ecarte de cette liste
  //  (l.8259, il vit dans la section dediee du module P5) — on le rapporte,
  //  on ne le juge pas.
  // ==========================================================
  "einsatzleiter-antr-urlaub-voir": async (page, o) => {
    await frageAbbrechen(page);
    const nav = await zurAnsicht(page, o, "Anträge", "antr");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    await o.attendre(1500);

    const banner = await page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const hints = [...document.querySelectorAll(".content .hint")].map(t);
      return {
        alle: hints.slice(0, 8),
        zugriff: hints.find((h) => /Einsatzleiter/i.test(h)) || null,
      };
    });
    const zeilen = await antragZeilen(page);
    const urlaube = zeilen.filter((z) => z.ic === "🏖");
    const tausch = zeilen.filter((z) => z.ic === "🔄");
    const vorschuss = zeilen.filter((z) => z.ic === "💶");
    const seite = await texte(page);

    const lu = {
      bandeau: banner.zugriff,
      alle_hinweise: banner.alle,
      gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
      urlaube: urlaube.map((z) => ({
        gruppe: z.gruppe, titel: z.titel, meta: z.meta, pill: z.pill,
        entscheidbar: z.entscheidbar, links: z.links,
        hinweis: z.hinweisFns, knoepfe: z.knoepfe.map((b) => b.txt),
      })).slice(0, 10),
      tausch_in_dieser_liste: tausch.length,
      vorschuss_in_dieser_liste: vorschuss.length,
      tausch_hinweis: "`sees()` (App.jsx:8258) écarte « tausch » et « vorschuss » de cette liste : ils vivent dans la section dédiée "
        + "SonstigeAntraegeBereich, rendue juste en dessous (App.jsx:3354).",
      krank_entscheidbar: zeilen.filter((z) => z.ic === "🤒" && z.entscheidbar).length,
      seite: seite.slice(0, 500),
    };
    o.mesure("be_el3_antrag_urlaub_lesung", lu);

    if (!urlaube.length) {
      return {
        statut: "BLOCKED",
        lu,
        grund: "aucun Urlaub (pictogramme « 🏖 », ANTRAG_META.urlaub) sur l'écran Anträge de ce compte : la lecture que la fiche "
          + "décrit (voir sans pouvoir décider) n'a aucun objet à l'écran. Précondition à fabriquer par le pupitre : un Urlaub "
          + "déposé par un Mitarbeiter (rz-ma-antrag, art « urlaub »).",
      };
    }
    if (!lu.bandeau) {
      return {
        statut: "FAIL",
        lu,
        grund: "le bandeau permanent « Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen … » (App.jsx:8437) "
          + `ne se lit pas sur l'écran Anträge ; les bandeaux lus sont : ${banner.alle.map((h) => `« ${h.slice(0, 80)} »`).join(" · ")}`,
      };
    }
    const entscheidbar = urlaube.filter((z) => z.entscheidbar || z.links.length > 0);
    if (entscheidbar.length) {
      return {
        statut: "FAIL",
        lu,
        grund: `${entscheidbar.length} Urlaub porte(nt) une porte de décision sur l'écran de l'Einsatzleitung `
          + `(« ${entscheidbar[0].titel} » : ${entscheidbar[0].knoepfe.map((b) => b.txt).join(" · ") || entscheidbar[0].links.join(" · ")}), `
          + "alors que `darfEntscheiden(\"urlaub\")` la lui refuse (App.jsx:8086)",
      };
    }
    return { statut: "PASS", lu };
  },
};
