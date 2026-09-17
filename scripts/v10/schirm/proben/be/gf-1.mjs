// ============================================================
//  BLOC BE · gf · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S42  chefin-digest  Zahlen-Cockpit › Morgen-Digest — « Heute zuerst »
//   S42  chefin-kacheln  Zahlen-Cockpit › Dashboards je Abteilung — la tuile cliquable
//   S42  chefin-mitarbeiter-dashboard  Zahlen-Cockpit › Mitarbeiter-Dashboard — la ligne qui ouvre le dossier
//   S43  chefin-zuweisen  Zahlen-Cockpit › Aufgabe zuweisen
//   S43  chefin-bericht-lesen  Berichte › Bericht lesen
//   S43  chefin-bericht-archivieren  Berichte › Bericht archivieren
//   S44  chefin-bericht-wiederherstellen  Berichte › Archiv › Bericht wiederherstellen
//   S44  chefin-bericht-loeschen  Berichte › Bericht löschen
//   S44  chefin-organisation-zuruecknehmen  Koordination › Organisation d'une tâche — la retirer
//   S44  chefin-pruefung-aufheben  Koordination › Prüfung d'une tâche — l'annuler
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. LA LANGUE DE L ECRAN N EST PAS UNE PREUVE. Tous les libelles de ces
//     ecrans passent par tt() ; un poste laisse en francais ou en turc
//     rendrait « Ouvrir » au lieu de « Öffnen ». Chaque lecture vise donc une
//     CLASSE ou un data-testid que la traduction ne touche pas :
//       · le digest       → .koo-digest, .koo-digest-z, .warnrow.koo-warnzeile
//       · les tuiles      → .gf-kacheln .kf-item(.klickbar), .gf-kachel-haupt
//       · le personnel    → .ts-karten table.tbl tbody tr.klickbar
//       · l assignation   → la section dont le .sec-n porte « 📌 »
//       · les rapports    → [data-testid="bericht-gelesen"], [data-testid="bericht-f-suche"]
//       · une tache       → .taa-zeile, sa pastille .wchip (amber/green/blue)
//       · la boite        → .modal-bg .modal.frage-box, .m-actions .btn-prim
//     Les emojis (📌 📤 🌅 🔎 🗂 🗑) ne sont jamais traduits non plus : ils
//     servent d ancre quand aucune classe ne distingue deux sections.
//
//  2. ON MESURE L EFFET, JAMAIS LE CLIC. Les quatre gestes du bas passent par
//     la boite de la maison (frage) : le clic sur le bouton de la ligne
//     n ouvre qu une question, il ne decide rien. Chaque geste confirme DANS
//     la boite, puis relit la liste jusqu a ce que le fait paraisse.
//
//  3. UN STATUT SE LIT DANS SA PASTILLE. « geprueft » se prouve par le jeton
//     « 🔎 <prüfer> » de .taa-marken, jamais par la presence du bouton qui
//     PROPOSE de lever la Prüfung. Et la levee se prouve par la DISPARITION
//     de ce meme jeton, apres l avoir vu present : une absence seule ne
//     prouverait rien, puisqu elle est aussi l etat de depart.
//
//  4. LES PRECONDITIONS SE FABRIQUENT A L ECRAN. Trois de ces fonctions
//     exigent un objet qui n existe pas dans le monde des quatorze jours :
//     un Bericht a lire, ranger, restaurer et effacer ; une Aufgabe dont une
//     Organisation a ete acceptee ; une Aufgabe deja geprueft. Ils sont
//     crees ici, par les ecrans de la maison (BERICHT AN DIE LEITUNG du coin
//     « Meine Aufgaben », AUFGABE ZUWEISEN du Zahlen-Cockpit), jamais par la
//     base. Le nom porte le tampon du lancement (LAUF) : deux lancements ne
//     se marchent pas dessus, et aucun objet de la campagne n est touche.
//
//  5. AUCUNE DONNEE DE LA CAMPAGNE N EST EFFACEE (ordre du 13.09). Le geste
//     « Bericht löschen » n efface QUE le rapport que ce lot vient d ecrire.
//
//  6. ON NE CONFIRME QUE CE QU ON A LU. Un `.btn-prim` de boite est le bouton
//     de danger de N IMPORTE QUELLE boite ouverte a cet instant — « Ja,
//     löschen », « Ja, stornieren », « Ja, Prüfung aufheben » portent tous la
//     meme classe, et un modal survivant d un geste precedent se laisserait
//     confirmer en aveugle sur un objet de la campagne. Toutes les boites de
//     ces ecrans NOMMENT leur objet : en en-tete pour la lecture
//     (frage({titel: b.titel})), dans la ligne de texte pour les questions de
//     danger (frage({text: b.titel}) ou {text: t.titel}). Aucun `boxOk` n est
//     donc appele nu dans ce fichier : tout passe par `boxOkFuer(page, titre)`,
//     qui relit la boite, exige que le titre de CE lot y paraisse, et referme
//     par le bouton gris toute boite etrangere sans rien decider. Une boite
//     etrangere rend BLOCKED, jamais FAIL : ce n est pas la fonction qui a
//     failli, c est la recette qui refuse de decider a l aveugle.
// ============================================================
import {
  warten, maName, DATENSATZ, schreibungenAbwarten,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";

// Le tampon de CE lancement : les objets fabriques ici s en servent pour
// porter un nom unique, relisible, et jamais confondu avec ceux d hier.
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
const NOM_BERICHT = `BE-GF Lagebericht ${LAUF}`;
const NOM_ZUWEISEN = `BE-GF Zuweisung ${LAUF}`;
const NOM_ORG = `BE-GF Organisation ${LAUF}`;
const NOM_PRUEF = `BE-GF Pruefung ${LAUF}`;
// Le jour du lauf BE : l horloge de la page y est posee par le lanceur.
const TAG_ISO = "2026-10-07";

// ------------------------------------------------------------
//  Les outils de ce lot. Tout ce qui lit vise une classe, jamais un mot.
// ------------------------------------------------------------

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, pas une duree. */
async function bisWahr(lire, pruefen, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(400);
  }
}

/** L entree active de la barre laterale : son libelle ET sa vue quand le
 *  build la porte (data-view, pose le 06.09). Le libelle est traduit, la vue
 *  ne l est pas : quand elle est la, c est elle qui tranche. */
const aktivesMenue = (page) => page.evaluate(() => {
  const b = document.querySelector(".side-grp-items button.on");
  if (!b) return { text: null, vue: null };
  return {
    // 17.09.2026 — le badge de compte est COLLE au libelle (« Rechnungen52 ») :
    // \s+ exigeait un espace et lisait l entree comme absente. \s* le retire
    // dans les deux cas ; aucun libelle de la maison ne finit par un chiffre.
    text: (b.innerText || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, ""),
    vue: b.getAttribute("data-view") || null,
  };
});

/** Atteint un ecran par le menu, et rend le verdict de navigation. */
async function zumSchirm(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  await warten(600);
  return r;
}

/** LES HUIT COUPLES QUE LA FICHE `chefin-kacheln` NOMME, indexes par ce qui
 *  ne se traduit pas. Le titre de la tuile est « <ic> <tt(titel)> » : le mot
 *  change avec la langue du poste, l icone non (`abteilungIc`, logic.js). La
 *  destination est celle de `ABTEILUNG_VIEW` (logic.js), c est-a-dire l `id`
 *  du menu, que la barre laterale expose en `data-view`.
 *  Le selecteur de variante (U+FE0F) est retire des deux cotes : « 🗂️ »
 *  (verwaltung) s ecrit avec, « 🗂 » sans, et les deux designent la meme
 *  Abteilung. */
const KACHEL_ZIEL = {
  "🧭": { rolle: "einsatzleiter", view: "unbest" },
  "⛽": { rolle: "kraftstoff", view: "fuel" },
  "🚐": { rolle: "fuhrpark", view: "fzliste" },
  "🗂": { rolle: "verwaltung", view: "dokumente" },
  "💶": { rolle: "lohn", view: "lohnauto" },
  "✅": { rolle: "lnb", view: "ln" },
  "📦": { rolle: "material", view: "material" },
  "📊": { rolle: "statistiker", view: "rentab" },
};
/** Le SELECTEUR DE VARIANTE U+FE0F, ecrit par son point de code et non colle
 *  dans la source : c est un caractere INVISIBLE, et un caractere invisible
 *  dans une expression reguliere se perd au premier copier-coller sans que
 *  rien ne le dise. */
const VARIANTE_16 = new RegExp(String.fromCodePoint(0xFE0F), "g");
/** L icone de tete d un libelle, sans selecteur de variante. */
const icVon = (s) => String(s || "").trim().split(/\s+/)[0].replace(VARIANTE_16, "");

const zumCockpit = (page, o) => zumSchirm(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", "gfcockpit");
const zuBerichte = (page, o) => zumSchirm(page, o, "GESCHÄFTSFÜHRUNG", "Berichte", "berichte");
const zuMeineAufgaben = (page, o) => zumSchirm(page, o, "MEINE AUFGABEN", "Meine Aufgaben", "todos");
const zuAlleAufgaben = (page, o) => zumSchirm(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
const zuUeberwachung = (page, o) => zumSchirm(page, o, "KOORDINATION", "Überwachung", "ueberwachung");

/** Ce que la boite de la maison a sous les yeux (Bestaetigen.jsx). */
const boxLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    hatEingabe: !!m.querySelector(".frage-voll"),
  };
});

/** Pose le texte du champ obligatoire de la boite (input OU textarea). */
const boxEingabe = (page, wert) => page.evaluate((w) => {
  const el = document.querySelector(".modal-bg .modal.frage-box .frage-voll");
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

/** Confirme la boite. Rend false si le bouton reste ferme (champ Pflicht vide). */
const boxOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.click(); return true;
});

/** Referme la boite sans rien decider (le bouton gris). */
const boxAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const boxOffen = (page) => page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));

/** La boite NOMME-T-ELLE cet objet ? Les deux places possibles, mesurees dans
 *  les sources : `frage({titel: b.titel, …})` pour la lecture d un Bericht
 *  (GfCockpit.jsx, lesen) → le titre est dans `.modal-h` ; et
 *  `frage({titel: "<la question>", text: b.titel|t.titel, …})` pour toutes les
 *  questions de danger (löschen, wiederherstellen, stornieren, Prüfung
 *  aufheben, Organisation zurücknehmen) → le titre est dans `.frage-t`.
 *  Le nom cherche porte le tampon du lauf : aucun objet de la campagne ne peut
 *  le porter par hasard. */
const boxNennt = (b, titel) => !!b && !!titel
  && (String(b.kopf || "").includes(titel) || String(b.text || "").includes(titel));

/** LE SEUL CHEMIN DE CONFIRMATION DE CE FICHIER. Relit la boite, exige
 *  qu elle nomme `titel`, remplit le champ Pflicht quand la boite en porte un,
 *  puis confirme. Une boite qui ne nomme pas l objet de ce lot est REFERMEE
 *  par le bouton gris et rien n est decide : c est l ordre du 13.09 applique
 *  a la lettre — on ne tranche jamais au nom d un objet trouve dans le monde.
 *  Rend { ok, grund, box, fremd } ; `fremd` distingue « ce n etait pas la
 *  notre » (BLOCKED) de « le bouton etait ferme » (FAIL). */
async function boxOkFuer(page, titel, { eingabe = null } = {}) {
  const b = await boxLesen(page);
  if (!b) return { ok: false, box: null, grund: "aucune boite (.modal.frage-box) n est ouverte a confirmer" };
  if (!boxNennt(b, titel)) {
    await boxAbbrechen(page).catch(() => {});
    return { ok: false, fremd: true, box: b,
      grund: `une boite ETRANGERE est ouverte — en-tete « ${b.kopf} », texte « ${b.text} » : elle ne nomme pas « ${titel} ». Elle a ete refermee par le bouton gris, rien n a ete confirme` };
  }
  if (eingabe != null && b.hatEingabe) {
    if (!(await boxEingabe(page, eingabe))) {
      await boxAbbrechen(page).catch(() => {});
      return { ok: false, box: b, grund: "le champ obligatoire de la boite n a pas accepte de valeur" };
    }
    await warten(300);
  }
  if (!(await boxOk(page))) {
    return { ok: false, box: b, grund: "le bouton de confirmation de la boite est desactive" };
  }
  return { ok: true, box: b };
}

// ------------------------------------------------------------
//  FABRIQUE D UNE AUFGABE, par l ecran AUFGABE ZUWEISEN du Zahlen-Cockpit.
//  La section est reperee par son numero « 📌 », que la traduction ne touche
//  pas. L Abteilung visee est « chefin » (valeur BRUTE de l option, jamais
//  son libelle traduit) : la tache tombe alors dans le coin « Meine
//  Aufgaben » de la GF elle-meme, ce qui rend jouables, sous un seul compte,
//  la proposition d Organisation puis son acceptation puis son retrait.
// ------------------------------------------------------------
async function aufgabeZuweisen(page, o, titel, { rolle = "chefin", prio = "wichtig", deadline = "2026-10-09", text = "" } = {}) {
  const nav = await zumCockpit(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

  const geoeffnet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📌 » (AUFGABE ZUWEISEN) sur le Zahlen-Cockpit" };
    if (sek.querySelector(".fp-form")) return { ok: true, schon: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Neue Aufgabe » de la section « 📌 » est absent" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, schon: false };
  });
  if (!geoeffnet.ok) return { ok: false, grund: geoeffnet.grund };
  await warten(500);

  const gefuellt = await page.evaluate(({ titel, rolle, prio, deadline, text }) => {
    const setze = (el, w) => {
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    const form = sek && sek.querySelector(".fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.fp-form) ne s est pas ouvert" };
    const selects = [...form.querySelectorAll("select")];
    if (selects.length < 2) return { ok: false, grund: `le formulaire porte ${selects.length} listes deroulantes, deux sont attendues (Abteilung, Priorität)` };
    // Les OPTIONS portent un libelle traduit et une valeur brute : on vise la valeur.
    const optA = [...selects[0].options].find((x) => x.value === rolle);
    if (!optA) return { ok: false, grund: `la liste « An Abteilung » n offre pas la valeur « ${rolle} »` };
    setze(selects[0], optA.value);
    const optP = [...selects[1].options].find((x) => x.value === prio);
    if (optP) setze(selects[1], optP.value);
    const datum = form.querySelector('input[type="date"]');
    if (datum && deadline) setze(datum, deadline);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » est absent du formulaire" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (ta && text) setze(ta, text);
    return { ok: true, abteilung: optA.value, titel };
  }, { titel, rolle, prio, deadline, text });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);

  const abgeschickt = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📌");
    });
    const b = sek && sek.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!abgeschickt) return { ok: false, grund: "le bouton « Zuweisen » (.kf-lt-akt .btn-prim) est absent ou desactive" };

  // L EFFET, pas le clic : le formulaire se referme quand la porte a repondu.
  const zu = await bisWahr(
    () => page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const n = s.querySelector(".sec-n");
        return n && (n.innerText || "").includes("📌");
      });
      return { offen: !!(sek && sek.querySelector(".fp-form")) };
    }),
    (x) => !x.offen, 30);
  await schreibungenAbwarten(page, 45);
  return { ok: true, titel, formularZu: zu.ok };
}

/** La ligne d une tache dans « Alle Aufgaben », lue par sa pastille. */
const aufgabeZeileLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // `icVon` vit dans le module ; la page ne le connait pas. Meme regle, ecrite
  // ici pour le contexte du navigateur.
  const ic1 = (s) => n(s).split(" ")[0]
    .replace(new RegExp(String.fromCodePoint(0xFE0F), "g"), "");
  const zeilen = [...document.querySelectorAll(".taa-zeile")]
    .filter((z) => n((z.querySelector(".taa-t") || {}).innerText).includes(t));
  if (!zeilen.length) return { da: false, anzahl: 0 };
  const z = zeilen[0];
  const chip = z.querySelector(".drow .wchip");
  const marken = [...z.querySelectorAll(".taa-marken .kf-chip")].map((c) => n(c.innerText));
  const roh = n((z.querySelector(".taa-t") || {}).innerText);
  // Le BLOC D ABTEILUNG qui contient la ligne : « Alle Aufgaben » range une
  // tache sous le groupe de son besitzerRolle, et le groupe porte son icone
  // NON TRADUITE (.taa-gruppe-ic = abteilungIc(rolle)) a cote de son libelle,
  // lui traduit. C est la seule lecture d ecran qui dise CHEZ QUI la tache est
  // tombee.
  const grp = z.closest(".taa-gruppe");
  const grpIc = grp ? grp.querySelector(".kf-item-h .taa-gruppe-ic") : null;
  return {
    da: true, anzahl: zeilen.length,
    titel: roh,
    // La SOURCE de la tache, imprimee en tete du titre par `quelleInfo` :
    // 📌 zugewiesen · ✍️ selbst erstellt · 🤖 System-Vorschlag. L icone ne se
    // traduit pas, le libelle de la sous-ligne si.
    quelleIc: ic1(roh),
    gruppe: grp ? {
      ic: grpIc ? ic1(grpIc.innerText) : null,
      label: n((grp.querySelector(".kf-item-h .kf-item-t") || {}).innerText),
    } : null,
    // La classe de la pastille ne se traduit pas : amber = offen/zugewiesen,
    // green = erledigt ET geprueft, blue = in Bearbeitung, red = blockiert.
    pastille: chip ? chip.className.replace("wchip", "").trim() : null,
    pastilleText: n((chip || {}).innerText),
    marken,
    // « 🔎 <prüfer> » : le SEUL jeton qui distingue geprueft d erledigt.
    geprueft: marken.some((m) => m.includes("🔎")),
    zeile: n(z.innerText).slice(0, 320),
  };
}, titel);

/** Clique, DANS la ligne de cette tache, le bouton dont le texte porte `marke`. */
const aufgabeKnopf = (page, titel, marke, { imOffenen = false } = {}) => page.evaluate(({ t, m, imOffenen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const z = [...document.querySelectorAll(".taa-zeile")]
    .find((x) => n((x.querySelector(".taa-t") || {}).innerText).includes(t));
  if (!z) return { ok: false, grund: "ligne introuvable" };
  const akt = z.querySelector(".kf-lt-akt");
  if (!akt) return { ok: false, grund: "la barre d actions (.kf-lt-akt) de la ligne est absente" };
  // ATTENTION, PIEGE MESURE DANS LE CODE : cette barre porte DEJA un
  // `input.inp.sm.w-text` en permanence, celui du « ＋ Unteraufgabe ». Tester
  // la PRESENCE d un `input.w-text` pour savoir si le bloc du motif est
  // ouvert rendrait donc TOUJOURS « ouvert », et le premier « ↺ Prüfung »
  // ne serait jamais clique. Ce qui distingue les deux etats, c est le
  // NOMBRE : un champ quand c est ferme, deux quand le motif est demande.
  // Le champ du motif est le PREMIER des deux (il est rendu avant, dans le
  // bloc `t.status === "geprueft"`).
  const felder = [...akt.querySelectorAll("input.w-text")];
  const offen = felder.length >= 2;
  if (imOffenen && !offen) return { ok: false, grund: `le champ du motif n est pas ouvert (${felder.length} champ(s) dans la barre, deux attendus)` };
  if (!imOffenen && offen) return { ok: false, grund: "le champ du motif est deja ouvert" };
  const kandidaten = [...akt.querySelectorAll("button")]
    .filter((b) => n(b.innerText).includes(m) && !b.disabled && b.getBoundingClientRect().height > 0);
  // La feuille, jamais l emballage : ces candidats sont deja des <button>.
  const b = kandidaten[0];
  if (!b) {
    return { ok: false, grund: `aucun bouton actif portant « ${m} » dans la ligne`,
      knoepfe: [...akt.querySelectorAll("button")].map((x) => n(x.innerText) + (x.disabled ? " [zu]" : "")) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { t: titel, m: marke, imOffenen });

/** Pose le motif dans le champ ouvert de la ligne (Prüfung aufheben). */
const aufgabeMotiv = (page, titel, motiv) => page.evaluate(({ t, w }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const z = [...document.querySelectorAll(".taa-zeile")]
    .find((x) => n((x.querySelector(".taa-t") || {}).innerText).includes(t));
  // Le PREMIER `input.w-text` de la barre est celui du motif ; le second est
  // le « ＋ Unteraufgabe », qui vit la en permanence (voir aufgabeKnopf).
  const felder = z ? [...z.querySelectorAll(".kf-lt-akt input.w-text")] : [];
  if (felder.length < 2) return false;
  const el = felder[0];
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { t: titel, w: motiv });

/** Le champ de recherche de « Alle Aufgaben » : le seul .taa-f.wide. */
const aufgabenSuche = (page, wert) => page.evaluate((w) => {
  const el = document.querySelector(".taa-filter .taa-f.wide input");
  if (!el) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

// ------------------------------------------------------------
//  FABRIQUE D UN BERICHT, par la boite « BERICHT AN DIE LEITUNG » du coin
//  « Meine Aufgaben » (TodoEcke). La section est reperee par son « 📤 ».
//  Le rapport nait sous l Abteilung « chefin » : il arrive donc dans la boite
//  ALLE BERICHTE de la GF sans toucher un seul rapport de la campagne.
// ------------------------------------------------------------
async function berichtSchreiben(page, o, titel, text) {
  const nav = await zuMeineAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Meine Aufgaben » non atteint : ${nav.grund || "?"}` };

  const auf = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    if (!sek) return { ok: false, grund: "aucune section « 📤 » (BERICHT AN DIE LEITUNG) sur l ecran Meine Aufgaben" };
    if (sek.querySelector(".fp-form")) return { ok: true };
    const b = sek.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "le bouton « ＋ Bericht » de la section « 📤 » est absent" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  });
  if (!auf.ok) return { ok: false, grund: auf.grund };
  await warten(500);

  const gefuellt = await page.evaluate(({ titel, text, tag }) => {
    const setze = (el, w) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    const form = sek && sek.querySelector(".fp-form");
    if (!form) return { ok: false, grund: "le formulaire du Bericht (.fp-form) ne s est pas ouvert" };
    // Periode : « ☀ » = Tagesbericht, « 🗓 » = Wochenbericht. Les deux mots
    // sont traduits, les deux signes ne le sont pas.
    const tagKnopf = [...form.querySelectorAll(".seg2 button")]
      .find((b) => (b.innerText || "").includes("☀"));
    if (tagKnopf && !tagKnopf.classList.contains("on")) tagKnopf.click();
    const datum = form.querySelector('input[type="date"]');
    if (!datum) return { ok: false, grund: "le champ de date du Bericht est absent" };
    setze(datum, tag);
    const titelFeld = [...form.querySelectorAll("input")].find((i) => i.type !== "date");
    if (!titelFeld) return { ok: false, grund: "le champ « Titel » du Bericht est absent" };
    setze(titelFeld, titel);
    const ta = form.querySelector("textarea");
    if (ta) setze(ta, text);
    return { ok: true };
  }, { titel, text, tag: TAG_ISO });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
  await warten(300);

  const gesendet = await page.evaluate(() => {
    const sek = [...document.querySelectorAll("section.sec")].find((s) => {
      const n = s.querySelector(".sec-n");
      return n && (n.innerText || "").includes("📤");
    });
    const b = sek && sek.querySelector(".kf-lt-akt .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!gesendet) return { ok: false, grund: "le bouton « Senden » du Bericht est absent ou desactive" };

  // L EFFET DE LA PORTE, ET LA OU IL EST VRAI. `senden` (TodoEcke.jsx) ne
  // referme le formulaire (`setF(null)`) qu apres une ecriture reussie : un
  // refus le laisse ouvert avec son toast rouge. La fermeture est donc la
  // reponse de la porte, pas le clic.
  //
  // CE QU ON NE REGARDE PLUS, ET POURQUOI. Le bloc « Meine Berichte » du meme
  // ecran ne garde que les TROIS derniers rapports (TodoEcke.jsx, .slice(0,3),
  // tri par `datum` decroissant) et il n est meme pas rendu tant que le
  // formulaire est ouvert. Avec la date figee de ce lot (TAG_ISO), trois
  // rapports deja dates du 07.10.2026 ou apres suffisent a en tenir un
  // quatrieme hors de la fenetre : l attendre rendait BLOCKED les quatre
  // gestes Bericht sur un rapport POURTANT CREE, qui restait ensuite dans le
  // monde. La creation se confirme la ou le geste va s en servir — la boite
  // ALLE BERICHTE de l ecran Berichte, dans `berichtSichern` juste apres.
  const zu = await bisWahr(
    () => page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const n = s.querySelector(".sec-n");
        return n && (n.innerText || "").includes("📤");
      });
      return { offen: !!(sek && sek.querySelector(".fp-form")) };
    }),
    (x) => !x.offen, 30);
  await schreibungenAbwarten(page, 45);
  return { ok: zu.ok, titel, formularZu: zu.ok,
    grund: zu.ok ? "" : "le formulaire du Bericht est reste ouvert apres « Senden » : la porte a refuse l ecriture (un envoi accepte referme le formulaire)" };
}

/** Le champ de recherche de la boite des Berichte (data-testid, non traduit). */
const berichtSuche = (page, wert) => page.evaluate((w) => {
  const el = document.querySelector('[data-testid="bericht-f-suche"]');
  if (!el) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

/** Deplie la section ARCHIV (repliee par defaut) et rend son compte. */
const archivAufklappen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // L ARCHIV est la DERNIERE section « 🗂 » de l ecran ; la premiere est
  // « ALLE BERICHTE », qui porte le meme numero et n a pas de bouton de repli.
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); })
    .filter((s) => !!s.querySelector(".sec-h button"));
  const s = sek[sek.length - 1];
  if (!s) return { ok: false, grund: "la section ARCHIV (« 🗂 » avec bouton de repli) est absente de l ecran Berichte" };
  const kopf = n((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)/.exec(kopf);
  if (!s.querySelector(".sec-b")) {
    const b = s.querySelector(".sec-h button");
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, geoeffnet: true, anzahl: m ? +m[1] : null, kopf };
  }
  return { ok: true, geoeffnet: false, anzahl: m ? +m[1] : null, kopf };
});

/** Ou se trouve ce rapport sur l ecran Berichte : liste active, archive, nulle part.
 *  On compte les sections « 🗂 » pour distinguer ALLE BERICHTE de ARCHIV sans
 *  jamais lire un titre traduit. */
const berichtOrt = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); });
  const mitKnopf = sek.filter((s) => !!s.querySelector(".sec-h button"));
  const archiv = mitKnopf[mitKnopf.length - 1] || null;
  const aktiv = sek.find((s) => s !== archiv) || null;
  const karten = (s) => (s ? [...s.querySelectorAll(".kf-item")]
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).includes(t)) : []);
  const inAktiv = karten(aktiv);
  const inArchiv = karten(archiv);
  const k = inAktiv[0] || inArchiv[0] || null;
  return {
    inAktiv: inAktiv.length, inArchiv: inArchiv.length,
    archivOffen: !!(archiv && archiv.querySelector(".sec-b")),
    karte: k ? n(k.innerText).slice(0, 320) : null,
    gelesenZeile: k && k.querySelector('[data-testid="bericht-gelesen"]')
      ? n(k.querySelector('[data-testid="bericht-gelesen"]').innerText) : null,
    statusChip: k && k.querySelector('[data-testid="bericht-status"]')
      ? n(k.querySelector('[data-testid="bericht-status"]').innerText) : null,
  };
}, titel);

/** Clique, DANS la carte de ce rapport, le bouton dont le texte porte `marke`.
 *  `wo` : "aktiv" (ALLE BERICHTE) ou "archiv". Les boutons de la carte sont
 *  des .linkbtn qui stoppent la propagation ; on vise la feuille. */
const berichtKnopf = (page, titel, marke, wo) => page.evaluate(({ t, m, wo }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .filter((s) => { const x = s.querySelector(".sec-n"); return x && (x.innerText || "").includes("🗂"); });
  const mitKnopf = sek.filter((s) => !!s.querySelector(".sec-h button"));
  const archiv = mitKnopf[mitKnopf.length - 1] || null;
  const aktiv = sek.find((s) => s !== archiv) || null;
  const s = wo === "archiv" ? archiv : aktiv;
  if (!s) return { ok: false, grund: `la section « ${wo} » est absente de l ecran Berichte` };
  const k = [...s.querySelectorAll(".kf-item")]
    .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!k) return { ok: false, grund: `aucune carte « ${t} » dans la section « ${wo} »` };
  const b = [...k.querySelectorAll(".kf-lt-akt button")]
    .find((x) => n(x.innerText).includes(m) && !x.disabled && x.getBoundingClientRect().height > 0);
  if (!b) {
    return { ok: false, grund: `aucun bouton « ${m} » actif sur la carte`,
      knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((x) => n(x.innerText)) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { t: titel, m: marke, wo });

/** S assure qu un Bericht de ce lot existe et est visible dans ALLE BERICHTE. */
async function berichtSichern(page, o) {
  const nav = await zuBerichte(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran Berichte non atteint : ${nav.grund || "?"}` };
  await berichtSuche(page, NOM_BERICHT);
  await warten(700);
  let ort = await berichtOrt(page, NOM_BERICHT);
  if (ort.inAktiv || ort.inArchiv) return { ok: true, ort, neu: false };
  const geschrieben = await berichtSchreiben(page, o, NOM_BERICHT,
    `Lage der Geschaeftsfuehrung am ${TAG_ISO} — Pruefung der Abbildung, Block BE.`);
  if (!geschrieben.ok) return { ok: false, grund: geschrieben.grund };
  const nav2 = await zuBerichte(page, o);
  if (!nav2.ok) return { ok: false, grund: `ecran Berichte non atteint apres l envoi : ${nav2.grund || "?"}` };
  await berichtSuche(page, NOM_BERICHT);
  const da = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0 || x.inArchiv > 0, 30);
  ort = da.wert;
  if (!da.ok) return { ok: false, grund: "le rapport ecrit par ce lot n apparait pas dans la boite ALLE BERICHTE de la GF", ort };
  return { ok: true, ort, neu: true };
}

/** S assure qu une Aufgabe de ce lot existe dans « Alle Aufgaben ». */
async function aufgabeSichern(page, o, titel, opts) {
  const nav = await zuAlleAufgaben(page, o);
  if (!nav.ok) return { ok: false, grund: `ecran « Alle Aufgaben » non atteint : ${nav.grund || "?"}` };
  await aufgabenSuche(page, titel);
  await warten(700);
  const da = await aufgabeZeileLesen(page, titel);
  if (da.da) return { ok: true, zeile: da, neu: false };
  const gelegt = await aufgabeZuweisen(page, o, titel, opts);
  if (!gelegt.ok) return { ok: false, grund: gelegt.grund };
  const nav2 = await zuAlleAufgaben(page, o);
  if (!nav2.ok) return { ok: false, grund: `ecran « Alle Aufgaben » non atteint apres la pose : ${nav2.grund || "?"}` };
  await aufgabenSuche(page, titel);
  const wieder = await bisWahr(() => aufgabeZeileLesen(page, titel), (x) => x.da, 30);
  if (!wieder.ok) return { ok: false, grund: `la tache « ${titel} » ne reparait pas dans « Alle Aufgaben »` };
  return { ok: true, zeile: wieder.wert, neu: true };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit l ordre utile : ce qui se lit d abord,
//  ce qui se cree ensuite, ce qui se defait en dernier.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Morgen-Digest — « Heute zuerst »
  //
  //  Fiche : lecture pure, huit compteurs, le point de plus haute valeur mis
  //  en avant, et chaque ligne porte un « Öffnen » qui NAVIGUE. On relit donc
  //  deux choses a l ecran : (1) que la ligne « Heute zuerst » porte bien le
  //  PLUS GRAND des nombres affiches — la regle que la fiche annonce, lue sur
  //  les chiffres de l ecran lui-meme, sans oracle exterieur ; (2) que le
  //  « Öffnen » de la premiere ligne change reellement d ecran, puisqu un
  //  aiguillage qui n aiguille pas n est pas joue.
  //  Digest vide (« Alles im grünen Bereich ») : c est un etat legitime de la
  //  fonction, relu comme tel, sans Öffnen a exercer.
  // ----------------------------------------------------------
  "chefin-digest": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const lire = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🌅");
      });
      if (!sek) return { da: false };
      const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
      const m = /\((\d+)\)/.exec(kopf);
      const gruss = sek.querySelector(".koo-digest");
      const zuerst = sek.querySelector(".koo-digest-z");
      const zeilen = [...sek.querySelectorAll(".warnrow.koo-warnzeile")].map((z) => {
        const t = n(z.innerText);
        const zahl = /(\d+)/.exec(t);
        return { text: t.slice(0, 120), n: zahl ? +zahl[1] : null,
          ic: (t.match(/^\S+/) || [""])[0], knopf: !!z.querySelector("button") };
      });
      return {
        da: true, kopf, gemeldet: m ? +m[1] : null,
        gruss: gruss ? n(gruss.innerText).slice(0, 160) : null,
        zuerst: zuerst ? n(zuerst.innerText) : null,
        zeilen,
        leer: !!sek.querySelector(".okrow"),
      };
    });

    const d = await lire();
    if (!d.da) return { statut: "BLOCKED", lu: d, grund: "aucune section « 🌅 » (MORGEN-DIGEST) sur le Zahlen-Cockpit" };
    if (!d.gruss) return { statut: "FAIL", lu: d, grund: "la carte du digest (.koo-digest) ne se rend pas" };

    if (!d.zeilen.length) {
      // Etat « rien ne presse » : l ecran doit le DIRE, pas rester muet.
      if (!d.leer || !d.zuerst) {
        return { statut: "FAIL", lu: d, grund: "le digest ne porte aucune ligne et n affiche pas non plus l etat « rien ne presse » (.okrow + .koo-digest-z)" };
      }
      return { statut: "PASS", lu: { ...d, geoeffnet: null, hinweis: "digest vide : aucun « Öffnen » a exercer, l ecran annonce l etat calme" } };
    }

    // (1) la regle de la fiche, lue sur les chiffres de l ecran.
    const zahlen = d.zeilen.map((z) => z.n).filter((x) => typeof x === "number");
    const max = zahlen.length ? Math.max(...zahlen) : null;
    const zuerstZahl = d.zuerst ? (/(\d+)/.exec(d.zuerst) || [])[1] : null;
    if (max == null || zuerstZahl == null) {
      return { statut: "FAIL", lu: d, grund: "impossible de lire le nombre de la ligne « Heute zuerst » ou celui des lignes du digest" };
    }
    if (+zuerstZahl !== max) {
      return { statut: "FAIL", lu: { ...d, max, zuerstZahl: +zuerstZahl },
        grund: `« Heute zuerst » annonce ${zuerstZahl} alors que la plus haute valeur affichee est ${max}` };
    }

    // (2) le « Öffnen » de la premiere ligne aiguille pour de vrai.
    const vorher = await aktivesMenue(page);
    const geklickt = await page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("🌅");
      });
      const z = sek && sek.querySelector(".warnrow.koo-warnzeile");
      const b = z && z.querySelector("button");
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });
    if (!geklickt) return { statut: "FAIL", lu: d, grund: "la ligne du digest ne porte pas de bouton « Öffnen »" };

    const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.text && a.text !== vorher.text, 20);
    const nachher = gewechselt.wert;
    await zumCockpit(page, o);
    if (!gewechselt.ok) {
      return { statut: "FAIL", lu: { ...d, vorher, nachher },
        grund: `« Öffnen » n a change aucun ecran : l entree active reste « ${vorher.text} »` };
    }
    return { statut: "PASS", lu: { ...d, max, zuerstZahl: +zuerstZahl, vorher, geoeffnet: nachher } };
  },

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Dashboards je Abteilung — la tuile cliquable
  //
  //  Fiche : la carte n est une porte que si `c.view` existe ; sinon elle est
  //  INERTE au clic et au clavier, et c est voulu. Les deux moities se
  //  jouent : une tuile .klickbar doit changer d ecran, une tuile sans
  //  .klickbar ne doit RIEN changer. La seconde moitie est ce que la fiche
  //  appelle « Bords », et une inertie ne se prouve qu en cliquant.
  //
  //  CE QUE LA FICHE ANNONCE ET QUE CE GESTE MESURE VRAIMENT : HUIT COUPLES,
  //  pas « un ecran different ». Einsatzleitung→unbest, Kraftstoff→fuel,
  //  Fuhrpark→fzliste, Verwaltung→dokumente, Lohn→lohnauto, LN→ln,
  //  Material→material, Statistiker→rentab. Exercer une seule tuile et se
  //  contenter de « l entree active a change » laisserait passer huit portes
  //  qui ouvriraient toutes le meme ecran. Chaque tuile cliquable est donc
  //  jouee, et sa destination confrontee a `KACHEL_ZIEL` par le `data-view`
  //  de l entree active — le seul nom de menu que la traduction ne touche pas.
  //  Si la barre laterale ne porte pas ce `data-view`, la destination n est
  //  pas nommable : BLOCKED, jamais PASS.
  //
  //  ET LA TUILE MUETTE NE SE PROUVE PAS PAR DEUX SILENCES : « l ecran n a
  //  pas change » se lisait `v2.text === n2.text`, vrai aussi quand les DEUX
  //  lectures rendent null (barre pas encore prete). L inertie ne se conclut
  //  donc que sur deux lectures REELLES ; sinon BLOCKED.
  // ----------------------------------------------------------
  "chefin-kacheln": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const kacheln = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const g = document.querySelector(".gf-kacheln");
      if (!g) return null;
      return [...g.querySelectorAll(".kf-item")].map((k, i) => ({
        i,
        titel: n((k.querySelector(".kf-item-t") || {}).innerText),
        haupt: n((k.querySelector(".gf-kachel-haupt") || {}).innerText),
        metriken: [...k.querySelectorAll(".gf-metrik")].map((m) => n(m.innerText)).slice(0, 4),
        klickbar: k.classList.contains("klickbar"),
        rolle: k.getAttribute("role") || null,
        farbe: ["gruen", "orange", "rot", "grau", "blau"].find((c) => k.classList.contains(c)) || null,
      }));
    });
    if (!kacheln) return { statut: "BLOCKED", lu: null, grund: "aucune grille « .gf-kacheln » (DASHBOARDS JE ABTEILUNG) sur le Zahlen-Cockpit" };
    if (!kacheln.length) return { statut: "FAIL", lu: { kacheln }, grund: "la grille des Abteilungen ne porte aucune tuile" };

    const offene = kacheln.filter((k) => k.klickbar);
    if (!offene.length) {
      return { statut: "BLOCKED", lu: { kacheln },
        grund: "aucune tuile ne porte la classe « klickbar » : la fiche en attend huit (Einsatzleitung, Kraftstoff, Fuhrpark, Verwaltung, Lohn, LN, Material, Statistiker)" };
    }

    // Le nom de menu doit etre lisible, sinon aucune destination n est nommable.
    const anfang = await aktivesMenue(page);
    if (!anfang.vue) {
      return { statut: "BLOCKED", lu: { kacheln, aktiv: anfang },
        grund: "l entree active de la barre laterale ne porte pas d attribut « data-view » : la destination d une tuile ne peut etre confrontee a aucun des huit couples de la fiche" };
    }

    // La moitie qui ouvre — LES HUIT PORTES, une par une.
    const gefahren = [];
    for (const t of offene) {
      const ziel = KACHEL_ZIEL[icVon(t.titel)] || null;
      if (!ziel) {
        return { statut: "BLOCKED", lu: { kacheln, tuile: t, bekannt: Object.keys(KACHEL_ZIEL) },
          grund: `la tuile cliquable « ${t.titel} » ne porte aucune des huit icones d Abteilung que la fiche nomme : sa destination attendue est inconnue de cette recette, rien ne peut etre prouve a son sujet` };
      }
      const vorher = await aktivesMenue(page);
      const geklickt = await page.evaluate((i) => {
        const k = [...document.querySelectorAll(".gf-kacheln .kf-item")][i];
        if (!k) return false;
        k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); return true;
      }, t.i);
      if (!geklickt) return { statut: "FAIL", lu: { kacheln, tuile: t, gefahren }, grund: `la tuile « ${t.titel} » a disparu de la grille avant le clic` };
      // On attend le NOM de la vue, pas « quelque chose a bouge ».
      const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.vue && a.vue !== vorher.vue, 20);
      const geoeffnet = gewechselt.wert;
      await zumCockpit(page, o);
      if (!gewechselt.ok) {
        return { statut: "FAIL", lu: { kacheln, tuile: t, erwartet: ziel, vorher, geoeffnet, gefahren },
          grund: `la tuile « ${t.titel} » porte « klickbar » mais n ouvre aucun ecran : la vue active reste « ${vorher.vue} » (« ${ziel.view} » attendu)` };
      }
      if (geoeffnet.vue !== ziel.view) {
        return { statut: "FAIL", lu: { kacheln, tuile: t, erwartet: ziel, vorher, geoeffnet, gefahren },
          grund: `la tuile « ${t.titel} » (${ziel.rolle}) ouvre la vue « ${geoeffnet.vue} » ; la fiche annonce « ${ziel.view} »` };
      }
      gefahren.push({ tuile: t.titel, rolle: ziel.rolle, view: geoeffnet.vue, menue: geoeffnet.text });
    }

    // Les huit couples de la fiche doivent TOUS avoir ete exerces : une porte
    // absente de la grille est une porte que personne ne mesure.
    const gedeckt = new Set(gefahren.map((g) => g.rolle));
    const fehlendeZiele = Object.values(KACHEL_ZIEL)
      .filter((z) => !gedeckt.has(z.rolle)).map((z) => `${z.rolle}→${z.view}`);
    if (fehlendeZiele.length) {
      return { statut: "FAIL", lu: { kacheln, gefahren, fehlendeZiele },
        grund: `la grille n offre pas les huit portes de la fiche : manquent ${fehlendeZiele.join(", ")}` };
    }

    // La moitie qui n ouvre pas — le bord que la fiche nomme.
    let inert = null;
    const stumme = kacheln.filter((k) => !k.klickbar);
    await zumCockpit(page, o);
    if (stumme.length) {
      const v2 = await aktivesMenue(page);
      if (!v2.vue) {
        return { statut: "BLOCKED", lu: { kacheln, gefahren, aktiv: v2 },
          grund: `l entree active ne se lit pas avant le clic sur la tuile muette « ${stumme[0].titel} » : une inertie ne se prouve pas par deux lectures vides` };
      }
      await page.evaluate((i) => {
        const k = [...document.querySelectorAll(".gf-kacheln .kf-item")][i];
        if (k) { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
      }, stumme[0].i);
      await warten(1500);
      const n2 = await aktivesMenue(page);
      if (!n2.vue) {
        return { statut: "BLOCKED", lu: { kacheln, gefahren, vorher: v2, nachher: n2 },
          grund: `l entree active ne se lit plus apres le clic sur la tuile muette « ${stumme[0].titel} » : impossible de dire si l ecran a bouge ou si la barre n est pas rendue` };
      }
      inert = { tuile: stumme[0].titel, vorher: v2.vue, nachher: n2.vue, geblieben: v2.vue === n2.vue };
      if (!inert.geblieben) {
        return { statut: "FAIL", lu: { kacheln, gefahren, inert },
          grund: `une tuile SANS « klickbar » (« ${stumme[0].titel} ») a pourtant navigue vers la vue « ${n2.vue} »` };
      }
    }

    return { statut: "PASS", lu: {
      anzahl: kacheln.length, klickbare: offene.length, stumme: stumme.length,
      gefahren, inert, kacheln,
      hinweis: stumme.length ? "" : "aucune tuile sans « klickbar » sur cette grille : le bord « carte inerte » de la fiche n a pas d exemplaire a exercer ici",
    } };
  },

  // ----------------------------------------------------------
  //  S42 · Zahlen-Cockpit › Mitarbeiter-Dashboard — la ligne qui ouvre
  //
  //  Fiche : une ligne par salarie, Netto-Stunden issues du plan, Note issue
  //  de stammdaten.noten (chip vert >= 4, orange >= 2,5, rouge en dessous),
  //  et la LIGNE ENTIERE ouvre les Stammdaten — sans s y positionner sur la
  //  personne, limite que le code documente lui-meme. On relit les lignes, on
  //  verifie qu au moins un nom du monde VT2609 y figure, on relit la classe
  //  de la pastille de note (jamais son libelle), puis on ouvre.
  // ----------------------------------------------------------
  "chefin-mitarbeiter-dashboard": async (page, o) => {
    const nav = await zumCockpit(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav, grund: `ecran Zahlen-Cockpit non atteint : ${nav.grund || "?"}` };

    const tab = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")].find((s) => {
        const x = s.querySelector(".sec-n");
        return x && (x.innerText || "").includes("👥");
      });
      if (!sek) return { da: false };
      const leer = !!sek.querySelector(".empty");
      const t = sek.querySelector("table.tbl");
      if (!t) return { da: true, tabelle: false, leer, kopf: n((sek.querySelector(".sec-t") || {}).innerText) };
      const zeilen = [...t.querySelectorAll("tbody tr")].map((r, i) => {
        const td = [...r.querySelectorAll("td")].map((c) => n(c.innerText));
        const chip = r.querySelector(".kf-chip");
        return { i, name: td[0] || null, funktion: td[1] || null, stunden: td[2] || null,
          note: td[3] || null,
          noteFarbe: chip ? (["gruen", "orange", "rot"].find((c) => chip.classList.contains(c)) || null) : null,
          klickbar: r.classList.contains("klickbar") };
      });
      return { da: true, tabelle: true, leer,
        kopf: n((sek.querySelector(".sec-t") || {}).innerText), zeilen };
    });

    if (!tab.da) return { statut: "BLOCKED", lu: tab, grund: "aucune section « 👥 » (MITARBEITER-DASHBOARD) sur le Zahlen-Cockpit" };
    if (!tab.tabelle) {
      return { statut: "BLOCKED", lu: tab,
        grund: `le Mitarbeiter-Dashboard n affiche aucun tableau${tab.leer ? " (etat vide « Noch keine Einsatzdaten »)" : ""} : aucune ligne a ouvrir` };
    }
    if (!tab.zeilen.length) return { statut: "FAIL", lu: tab, grund: "le tableau du Mitarbeiter-Dashboard est rendu sans aucune ligne" };

    // Le monde VT2609 doit s y reconnaitre : au moins un des quinze noms.
    const namen = (DATENSATZ.mitarbeiter || []).map((m) => maName(m.id));
    const bekannt = tab.zeilen.filter((z) => namen.some((nm) => nm && z.name && z.name.includes(nm)));
    if (!bekannt.length) {
      return { statut: "FAIL", lu: { ...tab, erwarteteNamen: namen.slice(0, 4) },
        grund: "aucune ligne du Mitarbeiter-Dashboard ne porte un nom du monde VT2609" };
    }
    const offene = tab.zeilen.filter((z) => z.klickbar);
    if (!offene.length) {
      return { statut: "BLOCKED", lu: tab,
        grund: "aucune ligne du tableau ne porte la classe « klickbar » : la ligne n ouvre pas le dossier" };
    }

    const vorher = await aktivesMenue(page);
    await page.evaluate((i) => {
      const r = [...document.querySelectorAll("section.sec table.tbl tbody tr")][i];
      if (r) { r.scrollIntoView({ block: "center", behavior: "instant" }); r.click(); }
    }, offene[0].i);
    const gewechselt = await bisWahr(() => aktivesMenue(page), (a) => a.text && a.text !== vorher.text, 20);
    const geoeffnet = gewechselt.wert;
    await zumCockpit(page, o);
    if (!gewechselt.ok) {
      return { statut: "FAIL", lu: { ...tab, vorher, geoeffnet },
        grund: `la ligne « ${offene[0].name} » n a ouvert aucun ecran : l entree active reste « ${vorher.text} »` };
    }
    if (geoeffnet.vue && geoeffnet.vue !== "stamm") {
      return { statut: "FAIL", lu: { ...tab, vorher, geoeffnet },
        grund: `la ligne a ouvert la vue « ${geoeffnet.vue} », la fiche annonce « stamm » (Stammdaten)` };
    }
    return { statut: "PASS", lu: {
      kopf: tab.kopf, zeilen: tab.zeilen.length, bekannteNamen: bekannt.length,
      erste: tab.zeilen.slice(0, 3), geklickt: offene[0], vorher, geoeffnet,
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Zahlen-Cockpit › Aufgabe zuweisen
  //
  //  Fiche : « ＋ Neue Aufgabe », Abteilung + Titre obligatoires, la tache
  //  nait a l etat OFFEN avec sa source « zugewiesen », et l Abteilung visee
  //  la voit dans « Meine Aufgaben » comme le poseur dans « Alle Aufgaben ».
  //  La preuve est donc la LIGNE relue ailleurs, jamais le toast : on va la
  //  chercher dans « Alle Aufgaben » (le filtre de recherche pose le titre).
  //
  //  TROIS FAITS, PAS UN. La fiche fait du coeur de ce geste trois choses, et
  //  chacune se lit sur la ligne :
  //   · l ETAT — pastille « amber » (offen). Une pastille ABSENTE est un FAIL,
  //     pas un laissez-passer : sans elle, l etat de naissance n est pas dit.
  //   · la SOURCE — « quelle: zugewiesen », imprimee en tete du titre par
  //     `quelleInfo` sous la forme « 📌 ». C est elle qui rendra la tache
  //     eligible a l escalade des 24 h ; une tache nee « ✍️ selbst » ne joue
  //     pas la meme fonction.
  //   · L ABTEILUNG VISEE — « l Abteilung visee la voit ». La ligne vit dans
  //     le bloc `.taa-gruppe` de son besitzerRolle, dont l icone « 💼 » dit
  //     « chefin » sans passer par un mot traduit. Une tache tombee chez la
  //     mauvaise Abteilung passait jusqu ici pour un succes.
  // ----------------------------------------------------------
  "chefin-zuweisen": async (page, o) => {
    const gelegt = await aufgabeZuweisen(page, o, NOM_ZUWEISEN, {
      rolle: "chefin", prio: "wichtig", deadline: "2026-10-09",
      text: "Abbildung Block BE — Pruefung der Funktion « Aufgabe zuweisen ».",
    });
    if (!gelegt.ok) return { statut: "BLOCKED", lu: gelegt, grund: gelegt.grund };

    const nav = await zuAlleAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { gelegt, nav }, grund: `la tache est posee mais l ecran « Alle Aufgaben » n est pas atteint pour la relire : ${nav.grund || "?"}` };
    await aufgabenSuche(page, NOM_ZUWEISEN);
    const da = await bisWahr(() => aufgabeZeileLesen(page, NOM_ZUWEISEN), (x) => x.da, 30);
    if (!da.ok) {
      return { statut: "FAIL", lu: { gelegt, gesucht: NOM_ZUWEISEN, gefunden: da.wert },
        grund: "la tache assignee ne reparait pas dans « ALLE AUFGABEN — ALLE ABTEILUNGEN »" };
    }
    const z = da.wert;
    if (z.pastille !== "amber") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: z.pastille == null
          ? "la ligne de la tache ne porte AUCUNE pastille d etat (.drow .wchip) : l etat de naissance « offen » n est dit nulle part"
          : `la tache nait avec la pastille « ${z.pastille} » ; la fiche annonce l etat « offen » (pastille amber)` };
    }
    if (z.quelleIc !== "📌") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: `la ligne porte la source « ${z.quelleIc} » ; la fiche annonce « quelle: zugewiesen » (📌), la seule qui rende la tache eligible a l escalade des 24 h` };
    }
    if (!z.gruppe) {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: "la ligne ne vit dans aucun bloc d Abteilung (.taa-gruppe) : impossible de lire CHEZ QUI la tache est tombee" };
    }
    if (z.gruppe.ic !== "💼") {
      return { statut: "FAIL", lu: { gelegt, zeile: z },
        grund: `la tache est tombee dans le bloc « ${z.gruppe.ic} ${z.gruppe.label} » ; elle a ete assignee a « chefin » (💼)` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_ZUWEISEN, formularZu: gelegt.formularZu, zeile: z,
      geprueft: { zustand: "amber (offen)", quelle: "📌 (zugewiesen)", abteilung: `💼 ${z.gruppe.label}` },
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Berichte › Bericht lesen
  //
  //  Fiche : la carte entiere ou « 📖 Lesen » ouvre frage() avec le TITRE, la
  //  ligne d en-tete « Abteilung · Periode · Zeitraum », le texte ET les
  //  Kennzahlen, et un seul bouton « Schließen ». C EST TOUT : la fiche ecrit
  //  « Pure lecture — aucune ecriture, aucune trace » et, cote auteur, « Rien
  //  de visible pour l auteur du rapport — la lecture n ecrit ni accuse ni
  //  notification ». Le VERDICT de ce geste porte donc sur le CONTENU de la
  //  boite, et sur rien d autre.
  //
  //  UNE DIVERGENCE CONNUE, NOMMEE ICI ET NON TRANCHEE. Le code ne dit plus la
  //  meme chose que le document : `lesen()` de
  //  src/modules/koordination/components/GfCockpit.jsx pose
  //  `ko.berichtGelesen(...)` AVANT d ouvrir la boite (« OUVRIR, C EST LIRE …
  //  Best-effort : un droit refuse ou une porte muette n empeche jamais la
  //  LECTURE »), et l accuse « gelesen von … » parait alors sur la carte.
  //  L en-tete de cette recette annoncait cet accuse comme s il venait de la
  //  fiche : il n en vient pas. La marque est donc RELUE et RAPPORTEE dans
  //  `lu.abweichung`, dans les deux sens, pour que le pupitre tranche qui du
  //  document ou du code doit etre corrige. Elle n est jamais EXIGEE : le
  //  verdict ne peut pas dependre d un fait que la fiche nie.
  //
  //  Le rapport lu est celui que CE LOT ecrit : aucun rapport de la campagne
  //  n est ouvert, marque ni derange.
  // ----------------------------------------------------------
  "chefin-bericht-lesen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    if (sicher.ort.inArchiv && !sicher.ort.inAktiv) {
      const auf = await archivAufklappen(page);
      if (!auf.ok) return { statut: "BLOCKED", lu: { sicher, auf }, grund: auf.grund };
      await warten(500);
    }
    const wo = sicher.ort.inAktiv ? "aktiv" : "archiv";

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "📖", wo);
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { sicher, geklickt }, grund: `le bouton « 📖 Lesen » n est pas atteignable : ${geklickt.grund}` };

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) return { statut: "FAIL", lu: { sicher }, grund: "le clic sur « 📖 Lesen » n a ouvert aucune boite (.modal.frage-box)" };
    const b = box.wert;

    const fehlt = [];
    if (!b.kopf.includes(NOM_BERICHT)) fehlt.push("le titre du rapport dans l en-tete de la boite");
    // La ligne d en-tete nomme la PERIODE et le temps couvert : pour un
    // Tagesbericht du 07.10.2026, la date en JJ.MM.AAAA (jamais 07.10.26).
    if (!b.text.includes("07.10.2026")) fehlt.push("le Zeitraum « 07.10.2026 » dans la ligne d en-tete");
    if (!b.details.includes("Block BE")) fehlt.push("le texte du rapport dans le corps de la boite");
    if (!b.okFrei) fehlt.push("un bouton de fermeture actif");
    if (fehlt.length) {
      // On REFERME, on ne confirme pas : une boite dont on vient de dire
      // qu elle n est pas celle attendue ne se laisse pas cliquer au primaire.
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: `la boite de lecture ne porte pas : ${fehlt.join(" ; ")}` };
    }

    const zuOk = await boxOkFuer(page, NOM_BERICHT);
    if (!zuOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: zuOk.fremd ? "BLOCKED" : "FAIL", lu: { box: b, bestaetigung: zuOk.box }, grund: zuOk.grund };
    }
    const zu = await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    if (!zu.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le bouton « Schließen » de la boite de lecture ne la referme pas" };
    }

    // L accuse « 👁 gelesen von … » : OBSERVE, jamais exige — voir l en-tete.
    const gelesen = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => !!x.gelesenZeile, 30);
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, wo, box: b,
      gelesenZeile: gelesen.wert ? gelesen.wert.gelesenZeile : null,
      statusChip: gelesen.wert ? gelesen.wert.statusChip : null,
      // LE DESACCORD DOCUMENT / CODE, rendu tel quel au pupitre.
      abweichung: {
        dokument: "fiche chefin-bericht-lesen : « Pure lecture — aucune ecriture, aucune trace » ; « Rien de visible pour l auteur du rapport — la lecture n ecrit ni accuse ni notification »",
        code: "src/modules/koordination/components/GfCockpit.jsx, lesen() : « OUVRIR, C EST LIRE » — ko.berichtGelesen({id, akteur, rolle}) est appele avant frage(), best-effort, et l accuse parait sur la carte",
        amSchirm: gelesen.ok
          ? "la marque « gelesen von … » EST parue apres la fermeture : c est le CODE qui dit vrai, et la fiche du document est perimee sur ce point"
          : "aucune marque « gelesen von … » n est parue dans les 30 s : conforme au document, en desaccord avec le code (droit refuse, porte muette, ou marque deja posee par une lecture anterieure)",
        fuerDasPult: "divergence a trancher hors de ce lot : la recette ne choisit pas entre le document et le code, elle les oppose",
      },
    } };
  },

  // ----------------------------------------------------------
  //  S43 · Berichte › Bericht archivieren
  //
  //  Fiche : « 🗂 Archivieren » sur une carte de ALLE BERICHTE, AUCUNE
  //  question de danger (le geste est reversible), toast, trace Verlauf, et
  //  le rapport DISPARAIT de la liste active pour REPARAITRE dans ARCHIV.
  //  Les deux moities de cet effet sont relues : absent d un cote, present de
  //  l autre. Une disparition seule ne prouverait pas un rangement.
  // ----------------------------------------------------------
  "chefin-bericht-archivieren": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    if (!sicher.ort.inAktiv) {
      return { statut: "BLOCKED", lu: sicher,
        grund: `le rapport « ${NOM_BERICHT} » n est pas dans la liste active (deja archive : ${sicher.ort.inArchiv}) : rien a ranger` };
    }

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "🗂", "aktiv");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { sicher, geklickt }, grund: `le bouton « 🗂 Archivieren » n est pas atteignable : ${geklickt.grund}` };

    // Le geste est reversible : aucune boite ne doit s ouvrir. Si une boite
    // paraissait, ce serait un ecart a la fiche, mesure et dit.
    await warten(900);
    const boite = await boxOffen(page);

    await schreibungenAbwarten(page, 45);
    const weg = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv === 0, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { vorher: sicher.ort, nachher: weg.wert, boite },
        grund: "le rapport reste dans la liste active apres « 🗂 Archivieren »" };
    }
    const auf = await archivAufklappen(page);
    if (!auf.ok) return { statut: "FAIL", lu: { nachher: weg.wert, auf }, grund: auf.grund };
    await warten(600);
    const drin = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inArchiv > 0, 20);
    if (!drin.ok) {
      return { statut: "FAIL", lu: { nachher: drin.wert, archiv: auf },
        grund: "le rapport a quitte la liste active mais ne reparait pas dans la section ARCHIV" };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, vorher: sicher.ort, nachher: drin.wert,
      archivKopf: auf.kopf, keineFrage: !boite,
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Berichte › Archiv › Bericht wiederherstellen
  //
  //  Fiche : section ARCHIV depliee, « ↩ Wiederherstellen », puis une boite
  //  avec un MOTIF OBLIGATOIRE (eingabe pflicht mehrzeilig) — « c est une
  //  decision qu on defait ». Sans motif le geste ne part pas. On mesure les
  //  deux : d abord que le bouton de confirmation est FERME tant que le champ
  //  est vide (la regle que la fiche annonce), puis, motif pose, que le
  //  rapport revient dans ALLE BERICHTE et quitte l ARCHIV.
  // ----------------------------------------------------------
  "chefin-bericht-wiederherstellen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    // Precondition : il faut qu il soit range. S il ne l est pas, on le range
    // par le meme ecran (c est la fonction voisine, jouee ici en preparation).
    let ort = sicher.ort;
    if (!ort.inArchiv) {
      const geklickt = await berichtKnopf(page, NOM_BERICHT, "🗂", "aktiv");
      if (!geklickt.ok) return { statut: "BLOCKED", lu: { ort, geklickt }, grund: `impossible de preparer l archive : ${geklickt.grund}` };
      await schreibungenAbwarten(page, 45);
      await archivAufklappen(page);
      await warten(600);
      const r = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inArchiv > 0, 30);
      if (!r.ok) return { statut: "BLOCKED", lu: { nachher: r.wert }, grund: "le rapport n a pas pu etre range dans l ARCHIV : rien a restaurer" };
      ort = r.wert;
    } else if (!ort.archivOffen) {
      const auf = await archivAufklappen(page);
      if (!auf.ok) return { statut: "BLOCKED", lu: { ort, auf }, grund: auf.grund };
      await warten(600);
      ort = await berichtOrt(page, NOM_BERICHT);
    }

    const geklickt = await berichtKnopf(page, NOM_BERICHT, "↩", "archiv");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { ort, geklickt }, grund: `le bouton « ↩ Wiederherstellen » n est pas atteignable : ${geklickt.grund}` };

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) return { statut: "FAIL", lu: { ort }, grund: "« ↩ Wiederherstellen » n a ouvert aucune boite : le motif n est donc demande nulle part" };
    const b = box.wert;
    // Avant toute chose : est-ce BIEN la boite de NOTRE rapport ? On ne pose
    // pas un motif, et surtout pas une confirmation, dans une boite dont on
    // n a pas lu le nom (§6 de l entete).
    if (!boxNennt(b, NOM_BERICHT)) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "BLOCKED", lu: { box: b },
        grund: `la boite ouverte par « ↩ Wiederherstellen » ne nomme pas « ${NOM_BERICHT} » (en-tete « ${b.kopf} », texte « ${b.text} ») : rien n est confirme` };
    }
    if (!b.hatEingabe) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "la boite de restauration ne porte aucun champ de motif (.frage-voll), alors que la fiche le dit obligatoire" };
    }
    if (b.okFrei) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le bouton de confirmation est OUVERT alors que le motif est encore vide : le motif n est pas obligatoire a l ecran" };
    }

    const motiv = `Rueckfrage der Direktion am ${TAG_ISO} — Abbildung Block BE.`;
    if (!(await boxEingabe(page, motiv))) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b }, grund: "le champ du motif de la boite n a pas accepte de valeur" };
    }
    await warten(300);
    const bereit = await boxLesen(page);
    if (!bereit || !bereit.okFrei) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: bereit }, grund: "le bouton de confirmation reste ferme alors que le motif est saisi" };
    }
    const wOk = await boxOkFuer(page, NOM_BERICHT);
    if (!wOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: wOk.fremd ? "BLOCKED" : "FAIL", lu: { box: wOk.box, motiv }, grund: wOk.grund };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    const zurueck = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0 && x.inArchiv === 0, 30);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { vorher: ort, nachher: zurueck.wert, motiv },
        grund: "apres la restauration, le rapport n est pas revenu dans ALLE BERICHTE (ou il est encore dans l ARCHIV)" };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, box: b, motiv, vorher: ort, nachher: zurueck.wert,
      pflichtGeprueft: "bouton de confirmation ferme tant que le motif etait vide",
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Berichte › Bericht löschen
  //
  //  Fiche : « 🗑 » ouvre frage({gefahr:true, okLabel:"Ja, löschen"}) et la
  //  reponse est un BOOLEEN ; sans confirmation, rien ne part. Le rapport
  //  disparait pour de bon, et rien ne le ramene.
  //  Le geste s exerce d abord a VIDE : on ouvre la boite, on ANNULE, et on
  //  verifie que le rapport est toujours la — c est la moitie de la regle que
  //  la fiche nomme (« le double clic est neutralise par la boite »). Puis on
  //  efface pour de bon, et on relit l absence des DEUX listes.
  //
  //  Ce geste n efface QUE le rapport ecrit par ce lot (ordre du 13.09 : les
  //  donnees de la campagne ne s effacent pas).
  // ----------------------------------------------------------
  "chefin-bericht-loeschen": async (page, o) => {
    const sicher = await berichtSichern(page, o);
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };
    let ort = sicher.ort;
    if (!ort.inAktiv) {
      // Le 🗑 vit sur la carte de la liste active : on la ramene d abord.
      if (!ort.archivOffen) { await archivAufklappen(page); await warten(600); }
      const zurueck = await berichtKnopf(page, NOM_BERICHT, "↩", "archiv");
      if (!zurueck.ok) return { statut: "BLOCKED", lu: { ort, zurueck }, grund: `le rapport est range et ne peut etre ramene pour l effacer : ${zurueck.grund}` };
      // LE POINT LE PLUS DANGEREUX DU FICHIER, ET LA RAISON DU §6 DE L ENTETE.
      // « ↩ Wiederherstellen » demande un motif dans une boite ; confirmer un
      // `.btn-prim` sans avoir lu la boite reviendrait a confirmer n importe
      // quelle question survivante — « Ja, löschen », « Ja, stornieren » — sur
      // un objet de la campagne. On relit, on exige le nom de CE rapport.
      const vorbox = await bisWahr(() => boxLesen(page), (b) => !!b, 15);
      if (!vorbox.ok) {
        return { statut: "BLOCKED", lu: { ort, zurueck },
          grund: "« ↩ Wiederherstellen » n a ouvert aucune boite : le rapport ne peut pas etre ramene dans la liste active, et le 🗑 n y est pas offert" };
      }
      const vorOk = await boxOkFuer(page, NOM_BERICHT, { eingabe: "Vorbereitung Loeschen — Abbildung Block BE." });
      if (!vorOk.ok) {
        return { statut: "BLOCKED", lu: { ort, box: vorOk.box, fremd: !!vorOk.fremd },
          grund: `preparation du Loeschen (restauration du rapport de ce lot) : ${vorOk.grund}` };
      }
      await bisWahr(() => boxOffen(page), (x) => x === false, 15);
      await schreibungenAbwarten(page, 45);
      const r = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv > 0, 30);
      if (!r.ok) return { statut: "BLOCKED", lu: { nachher: r.wert }, grund: "le rapport n a pas pu etre ramene dans la liste active : le 🗑 n y est pas offert" };
      ort = r.wert;
    }

    // 1. La question s ouvre, et un refus ne detruit rien.
    const auf1 = await berichtKnopf(page, NOM_BERICHT, "🗑", "aktiv");
    if (!auf1.ok) return { statut: "BLOCKED", lu: { ort, auf1 }, grund: `le bouton « 🗑 » n est pas atteignable : ${auf1.grund}` };
    const box1 = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box1.ok) {
      const jetzt = await berichtOrt(page, NOM_BERICHT);
      return { statut: "FAIL", lu: { ort, nachher: jetzt },
        grund: "le « 🗑 » n a ouvert AUCUNE boite de confirmation : un rapport partirait au premier clic" };
    }
    const b1 = box1.wert;
    // La boite doit NOMMER le rapport de ce lot (fiche : frage({text: b.titel}))
    // avant qu on lui accorde le moindre verdict : une boite etrangere ouverte
    // ici ferait juger la protection du 🗑 sur l objet de quelqu un d autre.
    if (!boxNennt(b1, NOM_BERICHT)) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "BLOCKED", lu: { box: b1 },
        grund: `la boite ouverte par « 🗑 » ne nomme pas « ${NOM_BERICHT} » (en-tete « ${b1.kopf} », texte « ${b1.text} ») : rien n est confirme` };
    }
    if (b1.hatEingabe) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: b1 }, grund: "la boite du 🗑 porte un champ de saisie ; la fiche dit la reponse BOOLEENNE (sans eingabe)" };
    }
    await boxAbbrechen(page);
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await warten(800);
    const nachAbbruch = await berichtOrt(page, NOM_BERICHT);
    if (!nachAbbruch.inAktiv) {
      return { statut: "FAIL", lu: { box: b1, nachAbbruch },
        grund: "le rapport a disparu alors que la question a ete ANNULEE : la boite ne protege rien" };
    }

    // 2. L effacement, confirme.
    const auf2 = await berichtKnopf(page, NOM_BERICHT, "🗑", "aktiv");
    if (!auf2.ok) return { statut: "FAIL", lu: { auf2 }, grund: `le « 🗑 » n est plus atteignable au second passage : ${auf2.grund}` };
    const box2 = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box2.ok) return { statut: "FAIL", lu: {}, grund: "la boite de confirmation ne s est pas rouverte au second passage" };
    // LE SEUL CLIC IRREVERSIBLE DE CE FICHIER. Il ne part que si la boite
    // nomme le rapport que ce lot a ecrit lui-meme.
    const weg1 = await boxOkFuer(page, NOM_BERICHT);
    if (!weg1.ok) {
      if (weg1.fremd) {
        return { statut: "BLOCKED", lu: { box: weg1.box }, grund: weg1.grund };
      }
      await boxAbbrechen(page).catch(() => {});
      return { statut: "FAIL", lu: { box: box2.wert }, grund: `le bouton « Ja, löschen » de la boite est desactive : ${weg1.grund}` };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    // 3. Absent des DEUX listes : effacer n est pas ranger.
    await archivAufklappen(page);
    await warten(600);
    const weg = await bisWahr(() => berichtOrt(page, NOM_BERICHT), (x) => x.inAktiv === 0 && x.inArchiv === 0, 30);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { vorher: ort, nachher: weg.wert, box: box2.wert },
        grund: "apres confirmation, le rapport est encore visible (liste active ou ARCHIV)" };
    }
    return { statut: "PASS", lu: {
      titel: NOM_BERICHT, box: box2.wert, nachAbbruch, nachher: weg.wert,
      abbruchGeprueft: "question annulee : le rapport etait toujours la",
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Koordination › Organisation d une tache — la retirer
  //
  //  Fiche : la garde darfOrganisationZuruecknehmen laisse passer la GF quel
  //  que soit le poseur (KOORD_UEBER), le motif est saisi AVANT le geste, une
  //  question le confirme, et l Organisation retombe de « akzeptiert » a
  //  « vorgeschlagen ».
  //
  //  LA CHAINE COMPLETE, TOUTE A L ECRAN ET SOUS LE SEUL COMPTE DE LA GF :
  //   1. une Aufgabe assignee a « chefin » (source zugewiesen) ;
  //   2. le porteur — ici la GF elle-meme, dans « Meine Aufgaben » — PROPOSE
  //      une Organisation (« 📤 An Auftraggeber:in melden ») ;
  //   3. dans « Überwachung », le poseur ACCEPTE (« ✓ Organisation akzeptieren ») ;
  //   4. puis il la RETIRE — c est la fonction jouee.
  //  Le verdict se lit sur la ligne « 🗂 Organisation: … » de la carte de
  //  surveillance, apres avoir vu l etat accepte : sans cette lecture
  //  intermediaire, « vorgeschlagen » serait aussi l etat de depart.
  // ----------------------------------------------------------
  "chefin-organisation-zuruecknehmen": async (page, o) => {
    const sicher = await aufgabeSichern(page, o, NOM_ORG, {
      rolle: "chefin", prio: "wichtig", deadline: "2026-10-09",
      text: "Abbildung Block BE — cycle Organisation.",
    });
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    // 2. La proposition, cote porteur.
    const nav1 = await zuMeineAufgaben(page, o);
    if (!nav1.ok) return { statut: "BLOCKED", lu: { nav1 }, grund: `ecran « Meine Aufgaben » non atteint : ${nav1.grund || "?"}` };
    const vorschlag = await page.evaluate(({ t, d }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      if (!k) return { ok: false, grund: `la tache « ${t} » n est pas dans le coin « Meine Aufgaben » de la GF` };
      const org = k.querySelector(".td-org");
      if (!org) return { ok: false, grund: "le bloc « Organisation vorschlagen » (.td-org) n est pas offert sur cette carte",
        karte: n(k.innerText).slice(0, 240) };
      const datum = org.querySelector('input[type="date"]');
      if (datum) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(datum, d);
        datum.dispatchEvent(new Event("input", { bubbles: true }));
        datum.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const b = org.querySelector("button");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « 📤 An Auftraggeber:in melden » est absent ou desactive" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, { t: NOM_ORG, d: "2026-10-09" });
    if (!vorschlag.ok) return { statut: "BLOCKED", lu: { sicher, vorschlag }, grund: vorschlag.grund };
    await schreibungenAbwarten(page, 45);

    // 3. L acceptation, cote poseur — puis 4, le retrait.
    const nav2 = await zuUeberwachung(page, o);
    if (!nav2.ok) return { statut: "BLOCKED", lu: { nav2 }, grund: `ecran « Überwachung » non atteint : ${nav2.grund || "?"}` };

    const karteLesen = () => page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      if (!k) return { da: false };
      const zeile = [...k.querySelectorAll(".kf-item-z span")].map((s) => n(s.innerText))
        .find((s) => s.startsWith("🗂")) || null;
      return {
        da: true,
        orgZeile: zeile,
        wartet: !!k.querySelector(".koo-wartet"),
        // La barre d actions de la ruecknahme : elle n existe QUE quand
        // l Organisation est acceptee ET que la garde laisse passer.
        aktionen: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText)),
        hatMotivFeld: !!k.querySelector(".kf-lt-akt input.w-text"),
        karte: n(k.innerText).slice(0, 320),
      };
    }, NOM_ORG);

    const vorgeschlagen = await bisWahr(karteLesen, (x) => x.da && !!x.orgZeile, 30);
    if (!vorgeschlagen.ok) {
      return { statut: "BLOCKED", lu: { karte: vorgeschlagen.wert },
        grund: "la carte de surveillance ne porte aucune ligne « 🗂 Organisation » : la proposition n est pas arrivee" };
    }

    const akzeptiert = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && k.querySelector(".kf-lt-akt .btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, NOM_ORG);
    if (!akzeptiert) {
      return { statut: "BLOCKED", lu: { karte: vorgeschlagen.wert },
        grund: "le bouton « ✓ Organisation akzeptieren » est absent : impossible d amener la tache a l etat que la fonction defait" };
    }
    await schreibungenAbwarten(page, 45);

    // L ETAT ACCEPTE, VU. C est lui qui donne son sens a la suite.
    const angenommen = await bisWahr(karteLesen, (x) => x.da && x.aktionen.length > 0 && !x.aktionen.some((a) => a.includes("✓")), 30);
    if (!angenommen.ok) {
      return { statut: "FAIL", lu: { nachher: angenommen.wert },
        grund: "apres « ✓ Organisation akzeptieren », la carte ne montre pas le geste de retrait (↺ Organisation) : l acceptation ne s est pas relue" };
    }
    const vorZustand = angenommen.wert;

    // 4. Le retrait : ouvrir, motiver, confirmer.
    const auf = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && [...k.querySelectorAll(".kf-lt-akt button")].find((x) => n(x.innerText).includes("↺") && !x.disabled);
      if (!b) return { ok: false, grund: "aucun bouton « ↺ Organisation » sur la carte acceptee (la garde refuse-t-elle la GF ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true };
    }, NOM_ORG);
    if (!auf.ok) return { statut: "BLOCKED", lu: { vorZustand, auf }, grund: auf.grund };
    await warten(500);

    const motiv = `Lage geaendert am ${TAG_ISO} — Abbildung Block BE.`;
    const gesetzt = await page.evaluate(({ t, w }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const el = k && k.querySelector(".kf-lt-akt input.w-text");
      if (!el) return { ok: false, grund: "le champ « Begründung » ne s est pas ouvert sur la carte" };
      const zu = [...k.querySelectorAll(".kf-lt-akt button")].filter((b) => n(b.innerText).includes("↺") && b.disabled).length;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(w));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, vorherGesperrt: zu > 0 };
    }, { t: NOM_ORG, w: motiv });
    if (!gesetzt.ok) return { statut: "FAIL", lu: { vorZustand, gesetzt }, grund: gesetzt.grund };
    await warten(400);

    const ausgeloest = await page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".kf-item")]
        .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
      const b = k && [...k.querySelectorAll(".kf-lt-akt button")]
        .find((x) => n(x.innerText).includes("↺") && !x.disabled);
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    }, NOM_ORG);
    if (!ausgeloest) return { statut: "FAIL", lu: { vorZustand, motiv }, grund: "le bouton « ↺ Zurücknehmen » reste ferme alors que le motif est saisi" };

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) return { statut: "FAIL", lu: { vorZustand, motiv }, grund: "le retrait n a ouvert aucune boite de confirmation" };
    // La boite du retrait porte `text: todo.titel` (TeamleiterBereich.jsx,
    // OrganisationRuecknahme) : elle NOMME la tache. On ne confirme que la notre.
    const rOk = await boxOkFuer(page, NOM_ORG);
    if (!rOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: rOk.fremd ? "BLOCKED" : "FAIL", lu: { box: rOk.box || box.wert, motiv }, grund: rOk.grund };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    // L EFFET : le geste d acceptation revient, donc l Organisation est
    // retombee a « vorgeschlagen ». On le lit sur la carte, pas sur un toast.
    const zurueck = await bisWahr(karteLesen,
      (x) => x.da && x.aktionen.some((a) => a.includes("✓")) && !x.hatMotivFeld, 30);
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { vorZustand, nachher: zurueck.wert, motiv },
        grund: "apres le retrait, la carte ne repropose pas « ✓ Organisation akzeptieren » : l Organisation n est pas retombee a « vorgeschlagen »" };
    }
    return { statut: "PASS", lu: {
      titel: NOM_ORG, motiv,
      vorherGesperrt: gesetzt.vorherGesperrt,
      akzeptiert: vorZustand, box: box.wert, nachher: zurueck.wert,
    } };
  },

  // ----------------------------------------------------------
  //  S44 · Koordination › Prüfung d une tache — l annuler
  //
  //  Fiche : darfPruefungAufheben laisse passer la GF systematiquement ; la
  //  tache redevient ouverte, l historique reste intact, trace
  //  aufgabe_pruefung_aufgehoben.
  //
  //  LA CHAINE, sur l ecran « Alle Aufgaben » ou vit AufgabeZeile :
  //   1. une Aufgabe de ce lot ;
  //   2. « ✓ Erledigt » ;
  //   3. « ✓ Abschließen (geprüft) » — on VOIT alors le jeton « 🔎 <prüfer> » ;
  //   4. « ↺ Prüfung » ouvre le champ du motif, on le remplit, on redeclenche,
  //      et la boite « Ja, Prüfung aufheben » confirme.
  //  Le verdict : le jeton « 🔎 » etait la, il n y est plus, et la pastille
  //  reste verte (erledigt). Un statut se lit dans sa pastille et dans ce
  //  jeton, jamais dans le bouton qui PROPOSE la levee.
  // ----------------------------------------------------------
  "chefin-pruefung-aufheben": async (page, o) => {
    const sicher = await aufgabeSichern(page, o, NOM_PRUEF, {
      rolle: "chefin", prio: "info", deadline: "2026-10-09",
      text: "Abbildung Block BE — cycle Prüfung.",
    });
    if (!sicher.ok) return { statut: "BLOCKED", lu: sicher, grund: sicher.grund };

    const nav = await zuAlleAufgaben(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran « Alle Aufgaben » non atteint : ${nav.grund || "?"}` };
    await aufgabenSuche(page, NOM_PRUEF);
    const start = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da, 30);
    if (!start.ok) return { statut: "BLOCKED", lu: { zeile: start.wert }, grund: `la tache « ${NOM_PRUEF} » ne se lit pas dans « Alle Aufgaben »` };

    // 2. Erledigt, si elle ne l est pas deja.
    let zeile = start.wert;
    if (!zeile.geprueft && zeile.pastille !== "green") {
      const k = await aufgabeKnopf(page, NOM_PRUEF, "✓");
      if (!k.ok) return { statut: "BLOCKED", lu: { zeile, k }, grund: `impossible de porter la tache a « erledigt » : ${k.grund}` };
      await schreibungenAbwarten(page, 45);
      const e = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && x.pastille === "green", 30);
      if (!e.ok) return { statut: "BLOCKED", lu: { nachher: e.wert }, grund: "la tache n a pas pris la pastille verte (« erledigt ») : la chaine ne peut pas atteindre la Prüfung" };
      zeile = e.wert;
    }

    // 3. Geprüft — et le jeton « 🔎 » qui le prouve.
    if (!zeile.geprueft) {
      const k = await aufgabeKnopf(page, NOM_PRUEF, "✓");
      if (!k.ok) return { statut: "BLOCKED", lu: { zeile, k }, grund: `le geste « Abschließen (geprüft) » n est pas offert : ${k.grund}` };
      await schreibungenAbwarten(page, 45);
      const g = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && x.geprueft, 30);
      if (!g.ok) {
        return { statut: "BLOCKED", lu: { nachher: g.wert },
          grund: "le jeton « 🔎 <prüfer> » ne parait pas sur la ligne : la tache n est pas geprueft, il n y a donc rien a lever" };
      }
      zeile = g.wert;
    }
    const vorZustand = zeile;

    // 4. La levee.
    const auf = await aufgabeKnopf(page, NOM_PRUEF, "↺");
    if (!auf.ok) return { statut: "BLOCKED", lu: { vorZustand, auf }, grund: `le bouton « ↺ Prüfung » n est pas offert sur la ligne geprueft : ${auf.grund}` };
    await warten(500);

    const motiv = `Endabnahme irrtuemlich gesetzt — Abbildung Block BE, ${TAG_ISO}.`;
    if (!(await aufgabeMotiv(page, NOM_PRUEF, motiv))) {
      return { statut: "FAIL", lu: { vorZustand }, grund: "le champ « Begründung » ne s est pas ouvert dans la ligne de la tache" };
    }
    await warten(400);
    const ausgeloest = await aufgabeKnopf(page, NOM_PRUEF, "↺", { imOffenen: true });
    if (!ausgeloest.ok) {
      return { statut: "FAIL", lu: { vorZustand, motiv, ausgeloest },
        grund: `le bouton « ↺ Prüfung » du bloc ouvert reste ferme ou introuvable : ${ausgeloest.grund}` };
    }

    const box = await bisWahr(() => boxLesen(page), (b) => !!b, 20);
    if (!box.ok) {
      return { statut: "FAIL", lu: { vorZustand, motiv },
        grund: "la levee de la Prüfung n a ouvert aucune boite : une Endabnahme se deferait sans un mot" };
    }
    // La boite de la levee porte `text: t.titel` (TeamleiterBereich.jsx,
    // pruefungAufheben) : elle NOMME la tache. Une boite « Ja, stornieren »
    // survivante de la meme barre d actions porterait le meme `.btn-prim`.
    const pOk = await boxOkFuer(page, NOM_PRUEF);
    if (!pOk.ok) {
      await boxAbbrechen(page).catch(() => {});
      return { statut: pOk.fremd ? "BLOCKED" : "FAIL", lu: { box: pOk.box || box.wert, motiv }, grund: pOk.grund };
    }
    await bisWahr(() => boxOffen(page), (x) => x === false, 15);
    await schreibungenAbwarten(page, 45);

    const nach = await bisWahr(() => aufgabeZeileLesen(page, NOM_PRUEF), (x) => x.da && !x.geprueft, 30);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { vorZustand, nachher: nach.wert, motiv },
        grund: "apres la confirmation, le jeton « 🔎 <prüfer> » est encore sur la ligne : la Prüfung n a pas ete levee" };
    }
    const n = nach.wert;
    if (n.pastille !== "green") {
      return { statut: "FAIL", lu: { vorZustand, nachher: n, motiv },
        grund: `la Prüfung est levee mais la pastille est « ${n.pastille} » : la fiche annonce un retour a « erledigt » (pastille green)` };
    }
    return { statut: "PASS", lu: {
      titel: NOM_PRUEF, motiv,
      geprueft: { pastille: vorZustand.pastille, marken: vorZustand.marken, jeton: true },
      nachher: { pastille: n.pastille, marken: n.marken, jeton: false },
      box: box.wert,
    } };
  },
};
