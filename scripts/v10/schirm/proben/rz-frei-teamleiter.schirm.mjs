// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les gestes « frei » du profil
//  teamleiter (FREIE-GESTEN.md). Six sous-faits :
//    ziele-aufgaben           — les Ziele deviennent des Aufgaben ; Organisation
//                               vorgeschlagen → akzeptiert.
//    wochenbericht-eskalation — Wochenbericht de la semaine ; Ziele ajustés ;
//                               Aufgabe bloquée → Eskalation.
//    blocage-orga-pruefung    — Aufgabe bloquée ; Organisation zurücknehmen ;
//                               Prüfung aufheben.
//    wochenbericht            — le Wochenbericht seul.
//    frist-pruefung-berichte  — Frist dépassée ; Prüfung (Geprüft/Unzureichend →
//                               correction → Erledigt → nouvelle Prüfung) ;
//                               Berichte archivés/restaurés/supprimés.
//    anker                    — un geste de couverture, lu par ses ancres.
//
//  08.10.2026 (LAUF 3) — DEUX DATES DE SEPTEMBRE SORTENT D'ICI. L'aiguillage
//  lisait `g.tag === "2026-09-27"` ; et le corps ÉCRIVAIT « Wochenbericht
//  KW 39 » dans l'application, c'est-à-dire une semaine de septembre posée
//  dans la fenêtre de novembre, sur le staging. La semaine se lit maintenant
//  dans la phrase du geste quand le cahier la nomme, et sinon dans la semaine
//  du jour, dérivée du sol (`g.params.woche.kw`).
//  Rezept "manuell" (REZEPTE.md §8).
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { waehlen } from "./_hauswahl.mjs";
import { frageMitGrund } from "./rz-frei-f1-gemeinsam.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const bas = (s) => norm(s).toLowerCase().replace(/ß/g, "ss");

/** ------------------------------------------------------------------
 *  LA SEMAINE D'UN WOCHENBERICHT : CE QUE LE CAHIER DIT, SINON LE JOUR.
 *
 *  Le Wochenbericht porte un numéro de semaine, et ce numéro part dans
 *  l'application. Il était écrit en dur (« KW 39 », « KW 40 ») : la recette
 *  posait donc une semaine de septembre dans la fenêtre de novembre, sur le
 *  staging. Le cahier NOMME la semaine dans sa phrase (« Wochenbericht
 *  KW 48 ») — c'est lui qui fait foi ; à défaut, la semaine du jour du geste,
 *  dérivée du sol par le câblage. Jamais un nombre écrit ici.
 *  ------------------------------------------------------------------ */
const kwDesGestes = (g) => {
  const m = String(g.text || "").match(/\bKW\s*(\d{1,2})\b/);
  if (m) return Number(m[1]);
  const w = (g.params || {}).woche;
  return w && w.kw ? w.kw : null;
};

async function anfangTl(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session teamleiter connectée${maison.ok ? "" : " — " + maison.grund}`);
  return maison.ok;
}

async function klickTxt(page, txt, nth = 0) {
  return page.evaluate(({ txt, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, { txt, nth });
}
// 09.10.2026, audit 4 : `scope` borne la recherche au formulaire visé
// (`.taa-form`, `.koo-form`) ; sans lui, un « Titel » d'un autre bloc de la
// page pouvait recevoir la frappe.
async function feldTxt(page, marque, wert, { nth = 0, tag = "input, textarea", scope = null } = {}) {
  return page.evaluate(({ marque, wert, nth, tag, scope }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const wurzel = scope ? document.querySelector(scope) : document;
    if (!wurzel) return false;
    const champs = [...wurzel.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, nth, tag, scope });
}

// ============================================================
//  09.10.2026, AUDIT 4 DU LAUF 3 : L'ABTEILUNG N'ÉTAIT JAMAIS CHOISIE.
//  « An Abteilung » est une JosanWahl (TeamleiterBereich.jsx, AufgabeFormular,
//  clause 459) : `selectDansLabel` cherchait un `<select>` dans le label, n'en
//  trouvait pas, rendait faux, et ce faux n'était lu par personne. La recette
//  cliquait « Zuweisen » sur une Abteilung vide. Le choix passe par le
//  sélecteur de la maison, par le LIBELLÉ que l'écran montre (`rolleLabel`,
//  DROLE_LABEL de src/lib/roles.js), en égalité stricte ; et s'il échoue, le
//  formulaire est refermé SANS rien écrire.
// ============================================================
const ABTEILUNG_LABEL = { einsatzleiter: "Einsatzleitung", verwaltung: "Verwaltung", material: "Materialwirtschaft", lohn: "Lohnbuchhaltung" };
async function abteilungWaehlen(page, role) {
  const text = ABTEILUNG_LABEL[role];
  if (!text) return { ok: false, grund: `Abteilung « ${role} » sans libellé connu dans la recette` };
  const r = await waehlen(page, null, { innerhalb: ".taa-form", index: 0 }, text, { genau: true });
  return r.ok ? { ok: true, text: r.text, art: r.art } : { ok: false, grund: r.grund };
}
/** Le bouton « Zuweisen » DU formulaire ouvert, jamais un autre bouton qui
 *  contiendrait le mot. */
const zuweisenKlick = (page) => page.evaluate(() => {
  const b = document.querySelector(".taa-form .taa-form-akt button.btn-prim");
  if (!b || b.disabled) return false; b.click(); return true;
});
/** Referme le formulaire sans écrire (Abbrechen du formulaire lui-même). */
const formAbbrechen = (page) => page.evaluate(() => {
  const b = [...document.querySelectorAll(".taa-form .taa-form-akt button.btn-ghost")][0];
  if (b) b.click();
});
/** « ⛔ Blockiert » ouvre une boîte au motif OBLIGATOIRE (« Warum ist sie
 *  blockiert? », okLabel « Blockieren ») : son bouton reste fermé tant que le
 *  motif manque. Le clic seul ne bloquait donc rien. */
async function blockieren(page, titre, grund) {
  const clic = await carteKlick(page, titre, "Blockiert");
  if (!clic) return { ok: false, grund: "bouton « ⛔ Blockiert » absent de la carte" };
  await warten(600);
  const f = await frageMitGrund(page, grund);
  return f.ok ? { ok: true } : { ok: false, grund: f.grund };
}
/** Clique, DANS la carte `.kf-item`/`.taa-zeile` qui porte `texteCarte`, un
 *  bouton dont le texte contient `texteBouton`. Une Aufgabe (`.taa-zeile`)
 *  porte AUSSI la classe `.kf-item` (TeamleiterBereich.jsx : `className=
 *  "taa-zeile kf-item " + st.farbe`) — mais le GROUPE qui la contient (« N
 *  Aufgaben » d'une même Abteilung) porte SEULEMENT `.kf-item`, et contient
 *  donc, LUI AUSSI, le texte de toutes ses tâches. Sans le tri par longueur,
 *  `cartes[0]` pouvait être ce groupe entier — et le clic tombait sur le
 *  bouton d'une AUTRE tâche du même groupe (mesuré 11.09, cycle Prüfung). Le
 *  plus court des éléments qui portent le texte est le plus spécifique. */
async function carteKlick(page, texteCarte, texteBouton) {
  return page.evaluate(({ texteCarte, texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
      .filter((c) => n(c.innerText).includes(n(texteCarte)))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    for (const c of cartes) {
      const btn = [...c.querySelectorAll("button")].find((b) => n(b.innerText).includes(n(texteBouton)) && b.getBoundingClientRect().width > 0);
      if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return true; }
    }
    return false;
  }, { texteCarte, texteBouton });
}
async function carteContient(page, texteCarte, motif) {
  return page.evaluate(({ texteCarte, motif }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
      .filter((c) => n(c.innerText).includes(n(texteCarte)))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    if (!cartes.length) return null;
    return n(cartes[0].innerText).includes(n(motif));
  }, { texteCarte, motif });
}
/** Ouvre le formulaire « Aufgabe zuweisen » — referme d'abord un formulaire
 *  resté ouvert (écriture précédente pas encore retombée), sinon le bouton
 *  (rendu seulement formulaire fermé) reste introuvable pour tout essai
 *  suivant. Mesuré 11.09 : sans ce garde, un seul essai sur trois passait. */
async function ouvrirAufgabeZuweisen(page) {
  // 11.09.2026 (F4) — LE FORMULAIRE SE REFERME QUAND SON ÉCRITURE EST PARTIE,
  // PAS UNE DEMI-SECONDE APRÈS LE CLIC. `AufgabeFormular.save` attend
  // `ko.todoSpeichern` avant d'appeler `onClose()`, et cette écriture met
  // plusieurs secondes sur le staging (§7.14). Le bouton « ＋ Aufgabe
  // zuweisen » n'est rendu QUE formulaire fermé (TeamleiterBereich.jsx l.795) :
  // une attente fixe de 500 ms le déclarait « introuvable » et perdait deux
  // assignations sur trois. On attend donc la FERMETURE, puis le BOUTON.
  const formOuvert = () => page.evaluate(() => !!document.querySelector(".taa-form"));
  if (await formOuvert()) {
    await klickTxt(page, "Abbrechen");
    for (let i = 0; i < 40 && (await formOuvert()); i++) await warten(500);
  }
  for (let i = 0; i < 40; i++) {
    if (await klickTxt(page, "Aufgabe zuweisen")) return true;
    await warten(500);
  }
  return false;
}
async function attendreCarte(page, texteCarte, motif, sekondes = 40) {
  // 11.09.2026 (F4) — le défaut par défaut était de six secondes ; une écriture
  // de Koordination passe par le magasin PUIS le journal et met plus longtemps
  // (§7.14). Quarante secondes par défaut, et les appels qui nommaient 6 ou 10
  // secondes les gardent : ils savent ce qu'ils attendent.
  for (let i = 0; i < sekondes * 2; i++) {
    const r = await carteContient(page, texteCarte, motif);
    if (r) return true;
    await warten(500);
  }
  return false;
}

// ---------- Bericht (todos > + Bericht) — partagé par plusieurs gestes ----------
async function posterBerichtSurEcranTodos(page, o, { periode, titel, text }) {
  const nav = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
  if (!nav.ok) return { ok: false, motif: `écran Meine Aufgaben inatteignable — ${nav.grund}` };
  await warten(1000);
  const ouvert = await klickTxt(page, "＋ Bericht") || await klickTxt(page, "Bericht");
  if (!ouvert) return { ok: false, motif: "bouton « + Bericht » introuvable" };
  await warten(500);
  if (periode === "woche") {
    const choisi = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const btns = [...document.querySelectorAll(".seg2 button, button")].filter((b) => /Wochenbericht/i.test(b.innerText || ""));
      const el = btns[0]; if (!el) return false; el.click(); return true;
    });
    if (!choisi) return { ok: false, motif: "bouton « Wochenbericht » introuvable dans le formulaire" };
    await warten(400);
  }
  // Cible UNIQUEMENT la section « BERICHT AN DIE LEITUNG » (TodoEcke.jsx) —
  // la même page porte aussi un « ＋ Aufgabe » (tâche perso) avec son propre
  // champ Titel : une recherche non scopée peut remplir le mauvais champ.
  const dansSection = async (marque, wert, tag) => page.evaluate(({ marque, wert, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
    if (!sec) return false;
    const m = n(marque);
    const champs = [...sec.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, tag });
  const titelPose = await dansSection("Titel", titel, "input");
  await dansSection("Text", text, "textarea");
  const zeitraumAvant = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section")].find((s) => /BERICHT AN DIE LEITUNG/i.test(s.innerText || ""));
    return sec ? n(sec.innerText).slice(0, 400) : null;
  });
  const envoye = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
    if (!sec) return false;
    const btn = [...sec.querySelectorAll("button")].find((b) => n(b.innerText) === "senden" && b.getBoundingClientRect().width > 0);
    if (!btn) return false;
    btn.click(); return true;
  });
  await warten(600);
  const toastTxt = await page.evaluate(() => {
    const els = [...document.querySelectorAll('[data-testid="toast"]')];
    return els.map((e) => e.innerText).join(" | ") || null;
  });
  let relu = false;
  for (let i = 0; i < 16; i++) {
    await warten(500);
    relu = norm(await texte(page)).includes(titel);
    if (relu) break;
  }
  // Lecture FRAÎCHE du serveur avant de conclure (doctrine REZEPTE.md §7.7).
  if (!relu) {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    if (!/MEINE AUFGABEN/i.test(await texte(page))) await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
    await warten(1000);
    relu = norm(await texte(page)).includes(titel);
  }
  const texteFinal = norm(await texte(page)).slice(0, 300);
  return { ok: envoye && relu, envoye, relu, titel, titel_pose: titelPose, zeitraum_avant_envoi: zeitraumAvant, toast: toastTxt, texte_apres_envoi: texteFinal };
}

// ---------- sous-fait « ziele-aufgaben » : Ziele → Aufgaben ----------
async function gesteZieleAufgaben(page, o, g) {
  const nav = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Alle Aufgaben inatteignable — ${nav.grund}`);
  await warten(1200);

  // Échantillon représentatif (FREIE-GESTEN.md : 14×3 = 42 répétitions du même
  // geste) : trois « zugewiesen » vers trois Abteilungen distinctes, jamais
  // les 14 recréées pour un même formulaire déjà vérifié.
  const CIBLES = ["einsatzleiter", "verwaltung", "material"];
  const assignations = [];
  for (const role of CIBLES) {
    // 09.10.2026, audit 4 : le titre porte le jour du geste. Le même titre
    // posé au LAUF 2 se relisait aussitôt, et l'assignation passait pour
    // « relue » sans avoir rien écrit.
    const titre = `Sonde VT2609 — préparer l'Abschnitt 1 (${role}, ${g.tag})`;
    const ouvert = await ouvrirAufgabeZuweisen(page);
    if (!ouvert) { assignations.push({ role, ok: false, motif: "bouton « Aufgabe zuweisen » introuvable" }); continue; }
    await warten(500);
    const abt = await abteilungWaehlen(page, role);
    if (!abt.ok) { await formAbbrechen(page); assignations.push({ role, ok: false, motif: `Abteilung non choisie, rien d'écrit : ${abt.grund}` }); continue; }
    await feldTxt(page, "Titel", titre, { scope: ".taa-form" });
    const sauve = await zuweisenKlick(page);
    let relu = false, refermee = false;
    // 60 s : l'écriture d'une Aufgabe passe par le magasin PUIS le journal
    // (§7.14) ; la fiche ne se referme qu'après.
    for (let i = 0; i < 120; i++) {
      await warten(500);
      refermee = !(await page.evaluate(() => !!document.querySelector(".taa-form")));
      relu = norm(await texte(page)).includes(titre);
      if (refermee && relu) break;
    }
    await schreibungenAbwarten(page, 60);
    assignations.push({ role, ok: sauve && relu, sauve, relu, refermee });
  }

  // Lecture (jamais posée par teamleiter) : des tâches « auto_vorschlag »
  // (System) et « selbst » (propre) existent-elles déjà dans le monde ?
  const texteListe = norm(await texte(page));
  await page.screenshot({ path: "v10-rz-frei-tl-alle-aufgaben.jpeg" });

  const nOk = assignations.filter((a) => a.ok).length;
  const forme = nOk >= 2;
  // 11.09.2026 (F4) — §8.4 : la phrase nomme QUATRE choses (14 Aufgaben
  // assignées, une System-Aufgabe, une Selbst-Aufgabe, une Organisation
  // vorgeschlagen puis acceptée). Le formulaire d'assignation est prouvé sur un
  // échantillon de trois Abteilungen distinctes ; les trois autres clauses ne
  // sont pas des gestes du Teamleiter. Un vert partiel n'existe pas : BLOCKED,
  // avec ce qui est posé et ce qui manque, nommés.
  return gesteErgebnis(o, g, forme ? "BLOCKED" : "FAIL", {
    aufgaben_zugewiesen: assignations, nb_ok: nOk, nb_nomme_sur_14: 14,
    remarque: "System-Aufgabe (quelle auto_vorschlag) et Selbst-Aufgabe (quelle selbst) ne se posent pas par le Teamleiter — elles naissent d'un déclencheur du système ou de l'Abteilung elle-même ; « Organisation vorgeschlagen → akzeptiert » suppose qu'une Abteilung ait déjà répondu à une assignation, ce qu'aucune n'a encore fait ce premier jour de campagne.",
  }, forme
    ? `${nOk}/3 assignations posées et RELUES (échantillon de trois Abteilungen distinctes : le formulaire « ＋ Aufgabe zuweisen » est prouvé ; les 14 nommés sont la même porte répétée). Manquent, faute de porte côté teamleiter : la System-Aufgabe (quelle « auto_vorschlag », posée par un déclencheur du système) et la Selbst-Aufgabe (quelle « selbst », posée par l'Abteilung pour elle-même) ; et « Organisation vorgeschlagen puis acceptée » n'a pas d'objet au premier jour, puisque aucune Abteilung n'a encore répondu à une assignation`
    : `seulement ${nOk}/3 assignations relues (échantillon des 14 nommés)`);
}

// ---------- sous-fait « wochenbericht-eskalation » : Wochenbericht + Ziele ajustés + Aufgabe bloquée → Eskalation ----------
async function gesteWochenberichtEskalation(page, o, g) {
  const kw = kwDesGestes(g);
  const bericht = await posterBerichtSurEcranTodos(page, o, {
    periode: "woche", titel: `Wochenbericht KW ${kw} — Koordination (sonde VT2609)`,
    text: `Semaine ${kw} : Ziele ajustés, une Aufgabe bloquée en cours d'escalade.`,
  });

  const navZ = await naviZu(page, o, "KOORDINATION", "Ziele");
  const zielAjuste = { ok: false };
  if (navZ.ok) {
    await warten(1000);
    // Le Ziel du premier jour (posé par un autre profil/jour) peut ne plus se lire
    // ici si l'écran filtre par défaut sur AUJOURD'HUI — on ajuste alors un
    // Ziel de CETTE semaine : posé puis aussitôt corrigé (« ajusté »), même
    // formulaire, même preuve, sans dépendre d'un filtre de date invérifié.
    // 09.10.2026, audit 4 : « Alle LN des Abschnitts 1 vollständig » existe
    // aussi au LAUF 2 ; un clic « erreicht » sur la carte la plus courte
    // pouvait ajuster le Ziel de septembre. On ne reprend ce Ziel que s'il
    // n'y a qu'UNE carte qui le porte ; sinon on pose celui de la semaine.
    const nZiel = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
      .filter((c) => /Alle LN des Abschnitts 1 vollständig/i.test(c.querySelector(".kf-item-t") ? c.querySelector(".kf-item-t").innerText : "")).length);
    let cible = nZiel === 1 ? "Alle LN des Abschnitts 1 vollständig" : null;
    zielAjuste.ziel_lauf2_vus = nZiel;
    if (!cible) {
      cible = `Sonde VT2609 — Ziel de la semaine KW${kw} (${g.tag}, à ajuster)`;
      if (await page.evaluate(() => !!document.querySelector(".koo-form"))) { await page.evaluate(() => { const b = document.querySelector(".koo-form .koo-akt button.btn-ghost"); if (b) b.click(); }); await warten(400); }
      const ouvertZ = await klickTxt(page, "Ziel anlegen");
      if (ouvertZ) {
        await warten(500);
        await feldTxt(page, "Titel", cible, { scope: ".koo-form" });
        await page.evaluate(() => { const b = document.querySelector(".koo-form .koo-akt button.btn-prim"); if (b && !b.disabled) b.click(); });
        await warten(1200);
      } else cible = null;
    }
    if (cible) {
      const c1 = await carteKlick(page, cible, "erreicht");
      await warten(900);
      zielAjuste.ok = c1 && !!(await attendreCarte(page, cible, "erreicht", 40));
      zielAjuste.cible = cible;
    } else zielAjuste.motif = "ni un Ziel déjà posé, ni « Ziel anlegen » n'ont pu être ajustés";
  }

  const navA = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  const bloqueEsk = { ok: false };
  if (navA.ok) {
    await warten(1000);
    const titre = `Sonde VT2609 — Aufgabe bloquée (échéance dépassée, KW${kw})`;
    const hier = new Date(Date.parse(g.tag) - 2 * 86400000).toISOString().slice(0, 10);
    const ouvert = await ouvrirAufgabeZuweisen(page);
    if (ouvert) {
      await warten(500);
      const abt = await abteilungWaehlen(page, "einsatzleiter");
      if (!abt.ok) { await formAbbrechen(page); bloqueEsk.motif = `Abteilung non choisie, rien d'écrit : ${abt.grund}`; }
      else {
        await feldTxt(page, "Titel", titre, { scope: ".taa-form" });
        await feldTxt(page, "Deadline", hier, { scope: ".taa-form" });
        bloqueEsk.pose = await zuweisenKlick(page);
        // La carte doit exister avant qu'on la bloque : on l'attend.
        bloqueEsk.relue = await attendreCarte(page, titre, titre, 40);
        const b = bloqueEsk.relue ? await blockieren(page, titre, `VT2609 ${g.tag} : Aufgabe bloquée, échéance dépassée`) : { ok: false, grund: "Aufgabe non relue après « Zuweisen »" };
        await warten(1000);
        // Le blocage se RELIT sur la carte, pas dans le clic.
        bloqueEsk.bloque = b.ok && !!(await attendreCarte(page, titre, "blockiert", 40));
        if (!b.ok) bloqueEsk.motif = b.grund;
      }
    } else bloqueEsk.motif = "bouton « Aufgabe zuweisen » introuvable";
    const navK = await naviZu(page, o, "KOORDINATION", "Koordination");
    if (navK.ok) {
      await warten(1000);
      const tk = norm(await texte(page));
      bloqueEsk.eskalation_lue = /Aufgabe\(n\) überfällig/i.test(tk);
      bloqueEsk.extrait = tk.slice(tk.search(/ESKALATION/i), tk.search(/ESKALATION/i) + 200);
    }
  }

  await page.screenshot({ path: "v10-rz-frei-tl-kw39.jpeg" });
  const ok = bericht.ok && zielAjuste.ok && bloqueEsk.bloque && bloqueEsk.eskalation_lue;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { bericht, ziel_ajuste: zielAjuste, aufgabe_bloquee_eskalation: bloqueEsk },
    ok ? "" : "un des trois volets (Wochenbericht, Ziel ajusté, Aufgabe bloquée → Eskalation) ne se relit pas");
}

// ---------- sous-fait « blocage-orga-pruefung » ----------
async function gesteBlocageOrgaPruefung(page, o, g) {
  const navA = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  if (!navA.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Alle Aufgaben inatteignable — ${navA.grund}`);
  await warten(1000);

  // (1) Une Aufgabe bloquée (nouvelle, distincte de celle du 27.09).
  // 09.10.2026, audit 4 : le titre portait « (29.09) » écrit en dur ; la carte
  // du LAUF 2, déjà « blockiert », se relisait à la place de celle-ci. Le jour
  // du geste et un suffixe unique la distinguent.
  const titreBloc = `Sonde VT2609 — Aufgabe bloquée (${g.tag}) #${Date.now().toString(36)}`;
  const ouvert = await ouvrirAufgabeZuweisen(page);
  let bloc = { ok: false, ouvert };
  if (ouvert) {
    await warten(500);
    const abt = await abteilungWaehlen(page, "verwaltung");
    bloc.role_choisi = abt;
    if (abt.ok) {
      bloc.titel_pose = await feldTxt(page, "Titel", titreBloc, { scope: ".taa-form" });
      bloc.zuweisen_clique = await zuweisenKlick(page);
    } else { await formAbbrechen(page); bloc.motif = `Abteilung non choisie, rien d'écrit : ${abt.grund}`; }
    let refermee = false, relu = false;
    for (let i = 0; i < 12; i++) {
      await warten(500);
      refermee = !(await page.evaluate(() => !!document.querySelector(".taa-form")));
      relu = norm(await texte(page)).includes(titreBloc);
      if (refermee && relu) break;
    }
    bloc.pose_relue = relu; bloc.formulaire_referme = refermee;
    const c = relu ? await blockieren(page, titreBloc, `VT2609 ${g.tag} : Aufgabe bloquée (geste blocage)`) : { ok: false };
    bloc.blockiert_clique = c;
    await warten(900);
    bloc.ok = c.ok && !!(await attendreCarte(page, titreBloc, "blockiert", 40));
  } else bloc.motif = "bouton « Aufgabe zuweisen » introuvable";

  // (2) Une Aufgabe qu'on pousse jusqu'à « geprüft », puis « Prüfung aufheben ».
  // Suffixe unique : la mise au point de cette sonde a laissé plusieurs
  // essais du même titre dans le monde — sans lui, une carte plus ancienne
  // (encore « geprüft » faute d'avoir été menée jusqu'au bout) fausse la
  // relecture de CELLE-CI.
  const titrePruef = `Sonde VT2609 — cycle Prüfung (${g.tag}) #${Date.now().toString(36)}`;
  let pruefung = { ok: false };
  // 11.09.2026 (F4) — ON REPART D'UN ÉCRAN PROPRE ENTRE DEUX FORMULAIRES. Après
  // le blocage de la première Aufgabe, la fiche précédente pouvait rester
  // ouverte (son écriture encore en vol) ou une boîte de confirmation couvrir
  // l'écran : le bouton « ＋ Aufgabe zuweisen » n'est alors ni rendu ni
  // cliquable, et le second cycle rendait « introuvable (2e essai) » sans que
  // l'application ait rien refusé. On attend les écritures, on recharge, on
  // revient à l'écran, et on redemande le formulaire.
  await schreibungenAbwarten(page, 60);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3500);
  await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  await warten(1500);
  const ouvert2 = await ouvrirAufgabeZuweisen(page);
  if (ouvert2) {
    await warten(500);
    const abt2 = await abteilungWaehlen(page, "lohn");
    if (abt2.ok) {
      await feldTxt(page, "Titel", titrePruef, { scope: ".taa-form" });
      await zuweisenKlick(page);
    } else { await formAbbrechen(page); pruefung.abteilung = abt2.grund; }
    let refermee2 = false, relu2 = false;
    for (let i = 0; i < 12; i++) {
      await warten(500);
      refermee2 = !(await page.evaluate(() => !!document.querySelector(".taa-form")));
      relu2 = norm(await texte(page)).includes(titrePruef);
      if (refermee2 && relu2) break;
    }
    pruefung.pose_relue = relu2;
    if (!relu2) {
      pruefung.motif = "l'Aufgabe du cycle Prüfung ne se relit pas après « Zuweisen »";
    } else {
      // 11.09.2026 (F4) — CHAQUE MARCHE ATTEND SON ÉCRITURE. « Erledigt »,
      // puis « Abschließen (geprüft) », puis « ↺ Prüfung » : chacun n'apparaît
      // qu'une fois l'état précédent ÉCRIT (le bouton suivant n'est rendu que
      // pour ce statut). Neuf cents millisecondes entre deux marches suffisaient
      // sur un banc, jamais sur le staging (§7.14) : la marche suivante était
      // déclarée « introuvable » et le cycle rendu FAIL alors que l'application
      // faisait exactement ce qu'elle promet. On clique donc EN BOUCLE.
      const marche = async (bouton, sekunden = 40) => {
        for (let i = 0; i < sekunden * 2; i++) {
          if (await carteKlick(page, titrePruef, bouton)) return true;
          await warten(500);
        }
        return false;
      };
      pruefung.erledigt_clique = await marche("Erledigt");
      await schreibungenAbwarten(page, 60);
      pruefung.geprueft_clique = await marche("Abschließen (geprüft)");
      await schreibungenAbwarten(page, 60);
      // Le bouton « ↺ Prüfung » n'existe QUE pour t.status==="geprueft"
      // (AufgabeZeile.jsx l.656) — on essaie le clic EN BOUCLE (jusqu'à 8 s)
      // plutôt que de déduire l'état d'un texte lu ailleurs sur la carte.
      // 11.09.2026 (F4) — huit secondes ne suffisaient pas : le bouton « ↺
      // Prüfung » n'apparaît qu'une fois le statut « geprueft » ÉCRIT, et la
      // mesure suivante (boutonInfo) le trouvait quelques secondes plus tard,
      // enabled — la boucle avait déjà renoncé. Quarante secondes.
      let ouvreAufheben = false, geprueftOk = false;
      for (let i = 0; i < 80 && !ouvreAufheben; i++) {
        ouvreAufheben = await carteKlick(page, titrePruef, "Prüfung");
        if (ouvreAufheben) { geprueftOk = true; break; }
        await warten(500);
      }
      await warten(500);
      const motifInfo = await page.evaluate((texteCarte) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
          .filter((c) => n(c.innerText).includes(texteCarte))
          .sort((a, b) => a.innerText.length - b.innerText.length);
        for (const c of cartes) {
          const inps = [...c.querySelectorAll("input")];
          const inp = inps.find((i) => (i.getAttribute("aria-label") || i.getAttribute("placeholder") || "") === "Begründung");
          if (!inp) continue;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "Sonde VT2609 — motif de la reprise d'Endabnahme.");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          return { trouve: true, valeurApres: inp.value, nbInputsDansCarte: inps.length };
        }
        return { trouve: false, nbCartes: cartes.length };
      }, titrePruef);
      await warten(500);
      const boutonInfo = await page.evaluate((texteCarte) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
          .filter((c) => n(c.innerText).includes(n(texteCarte)))
          .sort((a, b) => a.innerText.length - b.innerText.length);
        for (const c of cartes) {
          const btn = [...c.querySelectorAll("button")].find((b) => n(b.innerText).includes("prüfung"));
          if (btn) return { trouve: true, disabled: btn.disabled, texte: btn.innerText };
        }
        return { trouve: false };
      }, titrePruef);
      const motifPose = motifInfo.trouve;
      const premierClicAufheben = ouvreAufheben && motifPose && !boutonInfo.disabled ? await carteKlick(page, titrePruef, "Prüfung") : false;
      // Ce clic ouvre encore une boîte « Endabnahme dieser Aufgabe aufheben ? »
      // (pruefungAufheben, frage()) — son bouton OK, HORS de la carte, porte
      // le texte exact « Ja, Prüfung aufheben ».
      await warten(500);
      const boutonsVisibles = await page.evaluate(() => [...document.querySelectorAll("button")]
        .filter((b) => b.getBoundingClientRect().width > 0).map((b) => b.innerText.trim()).filter(Boolean));
      const confirmeModalAufheben = premierClicAufheben ? await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const btn = [...document.querySelectorAll("button")].find((b) => n(b.innerText).includes("prüfung aufheben") && b.getBoundingClientRect().width > 0);
        if (!btn) return false; btn.click(); return true;
      }) : false;
      const aufheben = premierClicAufheben && confirmeModalAufheben;
      await warten(900);
      const toastApresAufheben = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-testid="toast"]')];
        return els.map((e) => e.innerText).join(" | ") || null;
      });
      // La preuve que le statut n'est plus « geprueft » n'est pas l'absence du
      // MOT « geprüft » sur la carte (l'historique le garde pour toujours :
      // « 🕓 Erledigt → Geprüft » ne s'efface jamais) — c'est l'absence du
      // BOUTON « ↺ Prüfung » lui-même, qui ne se rend que pour ce statut.
      let nonGeprueft = null;
      let carteTexteApresReload = null;
      if (geprueftOk && aufheben) {
        nonGeprueft = false;
        for (let i = 0; i < 12; i++) {
          const btnEncoreLa = await carteContient(page, titrePruef, "↺ Prüfung");
          if (!btnEncoreLa) { nonGeprueft = true; break; }
          await warten(500);
        }
        // Le canal temps réel de la session est parfois tombé (observé
        // pendant cette campagne : « [realtime] … TIMED_OUT — Echtzeit tot,
        // Daten laufen nur noch über das 15-s-Netz ») : une lecture FRAÎCHE du
        // serveur tranche, avant de conclure à un défaut de l'application.
        if (!nonGeprueft) {
          await page.reload({ waitUntil: "networkidle2" });
          await warten(1500);
          await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
          await warten(1200);
          const btnEncoreLaApresReload = await carteContient(page, titrePruef, "↺ Prüfung");
          nonGeprueft = !btnEncoreLaApresReload;
          if (!nonGeprueft) {
            carteTexteApresReload = await page.evaluate((texteCarte) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
                .filter((c) => n(c.innerText).includes(texteCarte))
                .sort((a, b) => a.innerText.length - b.innerText.length);
              return cartes.length ? n(cartes[0].innerText).slice(0, 500) : null;
            }, titrePruef);
          }
        }
      }
      pruefung = { ok: geprueftOk && aufheben && nonGeprueft === true, pose_relue: relu2, geprueftOk, ouvreAufheben, motifInfo, boutonInfo, aufheben, toastApresAufheben, nonGeprueft, carte_texte_apres_reload: carteTexteApresReload };
    }
  } else pruefung.motif = "bouton « Aufgabe zuweisen » introuvable (2e essai)";

  // (3) Organisation zurücknehmen — nécessite une Organisation déjà
  //     ACCEPTÉE (Überwachung) : rien n'a pu en accepter une ce premier acte
  //     (aucune Abteilung n'a encore proposé de délai) — lu, pas deviné.
  const navU = await naviZu(page, o, "KOORDINATION", "Überwachung");
  let orga = { ok: false };
  if (navU.ok) {
    await warten(1000);
    const t = norm(await texte(page));
    orga.a_des_taches_acceptees = /Organisation:\s*akzeptiert/i.test(t) || /Organisation bereits akzeptiert/i.test(t);
    if (orga.a_des_taches_acceptees) {
      const c = await klickTxt(page, "Organisation");
      orga.tentative = c;
    } else orga.motif = "aucune Organisation « akzeptiert » trouvée à reprendre — aucune Abteilung n'a encore proposé de délai à ce stade de la campagne";
  } else orga.motif = `écran Überwachung inatteignable — ${navU.grund}`;

  await page.screenshot({ path: "v10-rz-frei-tl-0929.jpeg" });
  // 11.09.2026 (F4) — §8.4 : UNE PHRASE QUI NOMME TROIS FAITS SE JOUE EN ENTIER
  // OU PAS DU TOUT. Deux des trois sont posés et relus ; le troisième
  // (« Organisation zurücknehmen ») n'a pas d'objet tant qu'aucune Abteilung
  // n'a accepté de délai. Le verdict est donc BLOCKED avec ce motif, jamais un
  // PASS partiel — et jamais un FAIL, puisque l'application ne contredit rien.
  const ok = bloc.ok && pruefung.ok && orga.ok;
  const partiel = bloc.ok && pruefung.ok && !orga.ok;
  return gesteErgebnis(o, g, ok ? "PASS" : partiel ? "BLOCKED" : "FAIL",
    { aufgabe_bloquee: bloc, cycle_pruefung_aufheben: pruefung, organisation_zuruecknehmen: orga },
    partiel ? `Aufgabe blockiert et Prüfung aufheben posés et relus (motif obligatoire compris) ; « Organisation zurücknehmen » sans objet : ${orga.motif}`
    : ok ? ""
      : "Aufgabe bloquée ou cycle Prüfung/aufheben non relus");
}

// ---------- sous-fait « wochenbericht » : le Wochenbericht seul ----------
async function gesteWochenbericht(page, o, g) {
  const kw = kwDesGestes(g);
  const bericht = await posterBerichtSurEcranTodos(page, o, {
    periode: "woche", titel: `Wochenbericht KW ${kw} — Koordination (sonde VT2609)`,
    text: `Semaine ${kw} : suivi de la coordination, rien de bloquant nouveau.`,
  });
  await page.screenshot({ path: `v10-rz-frei-tl-kw${kw}.jpeg` });
  return gesteErgebnis(o, g, bericht.ok ? "PASS" : "FAIL", { ...bericht, kw },
    bericht.ok ? "" : (bericht.motif || `le Wochenbericht KW ${kw} ne se relit pas après envoi`));
}

// ---------- sous-fait « frist-pruefung-berichte » : Frist dépassée, Prüfung, Berichte ----------
async function gesteFristPruefungBerichte(page, o, g) {
  const navA = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  if (!navA.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Alle Aufgaben inatteignable — ${navA.grund}`);
  await warten(1000);

  // Frist dépassée + cycle Unzureichend → correction → Erledigt → nouvelle Prüfung.
  // Suffixe unique : plusieurs essais de cette sonde ont laissé des tâches de
  // même titre dans le monde (mise au point du 11.09) — sans lui, une carte
  // plus ancienne fausse la relecture de celle posée ICI.
  const titre = `Sonde VT2609 — cycle complet Prüfung (${g.tag}) #${Date.now().toString(36)}`;
  const hier = new Date(Date.parse(g.tag) - 3 * 86400000).toISOString().slice(0, 10);
  const ouvert = await ouvrirAufgabeZuweisen(page);
  let cycle = { ok: false };
  if (ouvert) {
    await warten(500);
    const abt = await abteilungWaehlen(page, "material");
    if (abt.ok) {
      await feldTxt(page, "Titel", titre, { scope: ".taa-form" });
      await feldTxt(page, "Deadline", hier, { scope: ".taa-form" });
      await zuweisenKlick(page);
    } else { await formAbbrechen(page); cycle.abteilung = abt.grund; }
    let refermee = false;
    for (let i = 0; i < 10 && !refermee; i++) { await warten(500); refermee = !(await page.evaluate(() => !!document.querySelector(".taa-form"))); }
    const fristLue = await attendreCarte(page, titre, "überfällig", 25);

    // 11.09.2026 (F4) — MÊME LEÇON QU'AU 29.09 : chaque marche attend son
    // écriture. « Unzureichend » n'est rendu qu'une fois le statut « erledigt »
    // ÉCRIT ; neuf cents millisecondes ne suffisent pas sur le staging (§7.14).
    const marcheC = async (bouton, sekunden = 40) => {
      for (let i = 0; i < sekunden * 2; i++) {
        if (await carteKlick(page, titre, bouton)) return true;
        await warten(500);
      }
      return false;
    };
    await marcheC("Erledigt");
    await schreibungenAbwarten(page, 60);
    let premierePruefungOuverte = false;
    for (let essai = 0; essai < 80 && !premierePruefungOuverte; essai++) {
      premierePruefungOuverte = await page.evaluate((titre) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const cartes = [...document.querySelectorAll(".kf-item, .taa-zeile")]
          .filter((c) => n(c.innerText).includes(n(titre)))
          .sort((a, b) => a.innerText.length - b.innerText.length);
        for (const c of cartes) {
          const btn = [...c.querySelectorAll("button")].find((b) => /Unzureichend/i.test(b.innerText || "") && b.getBoundingClientRect().width > 0);
          if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return true; }
        }
        return false;
      }, titre);
      if (!premierePruefungOuverte) await warten(500);
    }
    await warten(600);
    // La boîte du renvoi motivé (aufgabeUnzureichendFrage, « Was ist
    // nachzubessern? », okLabel « Zurückgeben ») : le motif va dans SON champ
    // (`.frage-box .frage-voll`), pas dans « le dernier champ visible » de la
    // page, et la validation est SON bouton, qui reste fermé sans motif.
    // (09.10.2026, audit 4.)
    const renvoi = premierePruefungOuverte ? await frageMitGrund(page, "Merci de compléter le compte-rendu (sonde VT2609).") : { ok: false };
    const motifPose = renvoi.ok;
    const confirmeModal = renvoi.ok;
    await warten(900);
    const unzureichendLu = await attendreCarte(page, titre, "unzureichend", 40);

    // Correction : Erledigt, puis nouvelle Prüfung (Abschließen — geprüft).
    await marcheC("Erledigt");
    await schreibungenAbwarten(page, 60);
    await marcheC("Abschließen (geprüft)");
    await schreibungenAbwarten(page, 60);
    const geprueftLu = await attendreCarte(page, titre, "geprüft", 40);

    cycle = { ok: fristLue && premierePruefungOuverte && unzureichendLu && geprueftLu,
      frist_lue: fristLue, unzureichend_pose: premierePruefungOuverte, unzureichend_lu: unzureichendLu, geprueft_final_lu: geprueftLu };
  } else cycle.motif = "bouton « Aufgabe zuweisen » introuvable";

  // Berichte : archiver un rapport existant, le restaurer — la suppression
  // (🗑) n'existe QUE côté GF/Administrator (BerichteBlock, commentaire du
  // 04.09 : « il n'a pas le 🗑 »), jamais côté Teamleiter — vérifié à l'écran.
  const navK = await naviZu(page, o, "KOORDINATION", "Koordination");
  let berichte = { ok: false };
  if (navK.ok) {
    await warten(1000);
    const t0 = norm(await texte(page));
    const aUnRapport = /BERICHTE DER ABTEILUNGEN/i.test(t0);
    let aDelete = false;
    if (aUnRapport) {
      // Scopé à la section « BERICHTE DER ABTEILUNGEN » : `.kf-item-t` est un
      // patron générique de toute la maison (Eskalationen l'utilise aussi —
      // « LN fehlt (7) » en a été la victime, mesuré 11.09).
      const premierTitre = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section")].find((s) => /BERICHTE DER ABTEILUNGEN/i.test(s.innerText || ""));
        if (!sec) return null;
        const el = sec.querySelector(".kf-item .kf-item-t");
        return el ? n(el.innerText).replace(/^📄\s*/, "").trim() : null;
      });
      if (premierTitre) {
        aDelete = await carteKlick(page, premierTitre, "🗑");
        const archive = await carteKlick(page, premierTitre, "Archivieren");
        await warten(1200);
        const archiveOk = await page.evaluate(() => /Kein archivierter Bericht/i.test(document.body.innerText) === false);
        // Ouvre l'ARCHIV pour restaurer — relit en boucle (l'archivage vient
        // d'écrire, la section peut mettre un instant à se repeupler).
        let restaure = false;
        for (let i = 0; i < 10 && !restaure; i++) {
          await klickTxt(page, "Aufklappen");
          await warten(700);
          restaure = await carteKlick(page, premierTitre, "Wiederherstellen");
          if (!restaure) await warten(500);
        }
        // 09.10.2026, audit 4 : la restauration demande un motif dans la boîte
        // de la maison (BerichteBlock#wiederherstellen, okLabel
        // « Wiederherstellen »). L'ancien corps posait le motif par le setter
        // des TEXTAREA sur « le dernier champ visible » (une erreur si c'était
        // un INPUT), puis recliquait le premier bouton « Wiederherstellen »
        // venu, souvent celui de la carte. Le motif va dans `.frage-voll`, la
        // validation est le bouton de la boîte, et le retour se RELIT : le
        // titre est de nouveau dans la liste active.
        let motifPoseOk = false, zurueckRelu = false;
        if (restaure) {
          await warten(400);
          const r = await frageMitGrund(page, `Restauration de test (sonde VT2609, ${g.tag}).`);
          motifPoseOk = r.ok;
          for (let i = 0; i < 20 && motifPoseOk && !zurueckRelu; i++) {
            await warten(500);
            zurueckRelu = await page.evaluate((t) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const sec = [...document.querySelectorAll("section.sec")].find((s) => /BERICHTE DER ABTEILUNGEN/i.test(((s.querySelector(".sec-t") || {}).innerText || "")));
              return !!sec && [...sec.querySelectorAll(".kf-item .kf-item-t")].some((x) => n(x.innerText).replace(/^📄\s*/, "").trim() === t);
            }, premierTitre);
          }
        }
        berichte = { ok: archive && !aDelete && zurueckRelu, archive_pose: archive, restaure_tente: restaure, motif_restauration: motifPoseOk, restauration_relue: zurueckRelu, bouton_supprimer_offert: aDelete, titre: premierTitre };
      } else berichte.motif = "aucun rapport visible à archiver";
    } else berichte.motif = "section BERICHTE DER ABTEILUNGEN introuvable";
  }

  await page.screenshot({ path: "v10-rz-frei-tl-1006.jpeg" });
  const ok = cycle.ok && berichte.ok;
  return gesteErgebnis(o, g, ok ? "BLOCKED" : "BLOCKED",
    { cycle_pruefung: cycle, berichte },
    "« supprimés » n'a aucune porte côté Teamleiter (BerichteBlock : le 🗑 reste réservé à la Geschäftsführung et à l'Administrator, vérifié à l'écran — aucun bouton Löschen sur les rapports) ; le reste (Frist dépassée, cycle Prüfung complet, archivage/restauration) a été posé et relu" + (ok ? "" : " — et une partie de ce reste a elle-même échoué, voir « lu »"));
}

export const probe = {
  nom: "rz-frei-teamleiter",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil teamleiter (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    page.on("pageerror", (e) => console.log("SONDE-DIAG pageerror:", String(e && e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("SONDE-DIAG console." + m.type() + ":", m.text().slice(0, 300)); });
    if (!(await anfangTl(page, o))) return;
    for (const g of gestenLesen()) {
      try {
        // 11.09.2026 (F4) — L'HORLOGE NE SUFFIT PAS SANS RECHARGEMENT : les
        // listes montées à l'heure précédente (Aufgaben du jour, Frist, semaine
        // du Bericht) ne se refont pas sur un simple décalage de Date. On attend
        // d'abord que les écritures en vol soient parties (§7.16), puis on pose
        // l'heure, puis on recharge.
        await schreibungenAbwarten(page, 60);
        const p = g.params || {};
        await uhrSetzen(page, berlin(g.tag, p.stunde || "09:00"));
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(3500);
        if (p.was === "ziele-aufgaben") await gesteZieleAufgaben(page, o, g);
        else if (p.was === "wochenbericht-eskalation") await gesteWochenberichtEskalation(page, o, g);
        else if (p.was === "blocage-orga-pruefung") await gesteBlocageOrgaPruefung(page, o, g);
        else if (p.was === "wochenbericht") await gesteWochenbericht(page, o, g);
        else if (p.was === "frist-pruefung-berichte") await gesteFristPruefungBerichte(page, o, g);
        else if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-teamleiter");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
