// ============================================================
//  05.09.2026 — voie1 (Sonnet) · PASSAGE DE CONFIRMATION S25 / S36.
//  Rejoue les DEUX portes que le correcteur dit avoir réparées le
//  05.09 : (S36) la SAISIE BUREAU (telErfassen) refuse désormais un
//  chevauchement AVANT écriture, motif nommé ; (S25) l'ACCORD
//  (setStatus/Genehmigen) refuse désormais un chevauchement avec une
//  absence DÉJÀ en vigueur, motif nommé — la faille mesurée le 05.09
//  (deux lignes GENEHMIGT pour les mêmes jours, déduction nulle mais
//  aucun refus nommé).
//
//  Réutilise la troupe DÉJÀ SEMÉE (Adem Kılıç P-A2-MA1, Ionuț Barbu
//  P-A2-MA3) — ne la sème pas une seconde fois, ne la rend pas
//  (troupe/sol partagés entre voies). Toutes les dates nouvelles créées
//  ici sont propres à ce scénario et notées dans le rendu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function setNativ(page, handle, valeur) {
  await page.evaluate((el, v) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}

const mainTexte = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return ((m ? m.innerText : document.body.innerText) || "").replace(/\s+/g, " ");
});

async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}

async function ligneAvecTexte(page, tableSel, nom) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const txt = await page.evaluate((el) => el.innerText || "", tr);
    if (txt.includes(nom)) return tr;
  }
  return null;
}

async function lireKontoLigne(page, o, cle, nom) {
  const ligne = await ligneAvecTexte(page, "table.tbl", nom);
  if (!ligne) { o.mesure(`${cle}_ligne_absente`, true); return null; }
  const texte = await page.evaluate((tr) => tr.innerText.replace(/\s+/g, " "), ligne);
  o.mesure(cle, texte);
  return texte;
}

// Ouvre « ☎ Abwesenheit erfassen », remplit, clique « ☎ Erfassen », lit
// le résultat (toast d'erreur si refusé, ligne neuve si accepté). Le
// Mitarbeiter se choisit par INDEX d'option (contournement unicode
// Kılıç/Ionuț — même geste que s36-voie2-final.schirm.mjs). Robuste à un
// formulaire DÉJÀ ouvert (échec de validation du passage précédent) :
// si le bouton bascule ne se retrouve plus, on continue si `.tel-form`
// est déjà visible, on n'échoue que sinon.
async function saisieBureau(page, o, cle, { nom, art, von, bis, notiz }) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  o.ok(nav.ok, `${cle} : écran « KOMMUNIKATION > Anträge » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1000);
  let dejaOuvert = await page.$(".tel-form select");
  if (!dejaOuvert) {
    const ouvrir = await klickText(page, "Abwesenheit erfassen");
    await o.attendre(700);
    dejaOuvert = await page.$(".tel-form select");
    o.ok(!!ouvrir || !!dejaOuvert, `${cle} : « ☎ Abwesenheit erfassen » se clique (ou formulaire déjà ouvert)`);
    if (!ouvrir && !dejaOuvert) return { ok: false };
  } else {
    o.ok(true, `${cle} : formulaire déjà ouvert (passage précédent) — réutilisé`);
  }
  const selMitarbeiter = await page.$(".tel-form select");
  if (!selMitarbeiter) { o.mesure(`${cle}_select_mitarbeiter_absent`, true); return { ok: false }; }
  const options = await page.evaluate((sel) => [...sel.options].map((op, i) => ({ i, t: op.textContent })), selMitarbeiter);
  const motCle = nom.split(" ")[0];
  const trouve = options.find((x) => x.t.includes(motCle)) || options.find((x) => new RegExp(motCle, "i").test(x.t));
  o.mesure(`${cle}_option_mitarbeiter_trouvee`, trouve || null);
  if (!trouve) { o.ok(false, `${cle} : option Mitarbeiter « ${nom} » introuvable dans le select (par index)`); return { ok: false }; }
  await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, trouve.i);
  await o.attendre(250);
  const selects = await page.$$(".tel-form select");
  if (selects.length < 2) { o.mesure(`${cle}_selects_trouves`, selects.length); return { ok: false }; }
  await setNativ(page, selects[1], art);
  await o.attendre(250);
  const dates = await page.$$(".tel-form input[type=date]");
  if (dates.length < 2) { o.mesure(`${cle}_dates_trouvees`, dates.length); return { ok: false }; }
  await setNativ(page, dates[0], von);
  await o.attendre(150);
  await setNativ(page, dates[1], bis);
  await o.attendre(150);
  if (notiz) {
    const notizInput = await page.$(".tel-notiz input");
    if (notizInput) await setNativ(page, notizInput, notiz);
  }
  await o.attendre(300);
  const clicErfassen = await klickText(page, "Erfassen");
  o.ok(!!clicErfassen, `${cle} : « ☎ Erfassen » se clique`);
  await o.attendre(1400);
  const toast = await toastTexte(page);
  const corps = await mainTexte(page);
  o.mesure(`${cle}_resultat`, { toast, corps_extrait: corps.slice(0, 500) });
  return { ok: true, toast, corps };
}

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1400);
  return { ok: true };
}

async function ligneAntrag(page, nom, filtreDate) {
  const rows = await page.$$(".antrag-row");
  for (const r of rows) {
    const txt = await page.evaluate((el) => el.innerText || "", r);
    if (txt.includes(nom) && (!filtreDate || txt.includes(filtreDate))) return { handle: r, texte: txt.replace(/\s+/g, " ") };
  }
  return null;
}

async function decider(page, o, cle, nom, filtreDate, bouton) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  if (!nav.ok) { o.mesure(`${cle}_nav_echec`, nav.grund); return { ok: false }; }
  await o.attendre(900);
  const ligne = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_ligne_avant`, ligne ? ligne.texte.slice(0, 300) : null);
  if (!ligne) return { ok: false, raison: "ligne introuvable" };
  const aBouton = await page.evaluate((el, b) => [...el.querySelectorAll("button")].some((x) => new RegExp(b, "i").test(x.innerText || "")), ligne.handle, bouton);
  if (!aBouton) { o.mesure(`${cle}_bouton_absent`, bouton); return { ok: false, raison: `bouton « ${bouton} » absent` }; }
  await page.evaluate((el, b) => { const x = [...el.querySelectorAll("button")].find((y) => new RegExp(b, "i").test(y.innerText || "")); if (x) x.click(); }, ligne.handle, bouton);
  await o.attendre(1400);
  const toast = await toastTexte(page);
  const ligneApres = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_apres`, { toast, ligne: ligneApres ? ligneApres.texte.slice(0, 350) : null });
  return { ok: true, toast, ligneApresTexte: ligneApres ? ligneApres.texte : null };
}

export const probe = {
  nom: "s25-36-voie1-confirm",
  braucht: "sitzung",
  origine: "REMESURE 05.09.2026 voie1 — confirmation des portes réparées par le correcteur pour S25 (setStatus) et S36 (telErfassen), sur 36.fix.json / 25.fix.json",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au départ");

    // ============================================================
    // (S36) CONFIRMATION — Adem Kılıç, guard telErfassen.
    // Kılıç porte déjà (sol laissé la nuit dernière) un Urlaub GENEHMIGT
    // 05.10→09.10.2026. Trois dépôts bureau : chevauchement TOTAL
    // (06–07.10), chevauchement PARTIEL (09–10.10), et AUCUN
    // chevauchement (12–13.10).
    // ============================================================
    await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    await o.attendre(900);
    const toutesLignesAdem = await page.evaluate(() => [...document.querySelectorAll(".antrag-row")]
      .map((r) => (r.innerText || "").replace(/\s+/g, " "))
      .filter((t) => /Adem|K.l.[cç]/i.test(t)));
    o.mesure("s36c_toutes_lignes_adem_kilic", toutesLignesAdem.slice(0, 10));
    const ligneKilicAvant = toutesLignesAdem.find((t) => /10[.\-]0?5|05[.\-]10|09-05|2026-10-05/.test(t)) || null;
    o.mesure("s36c_ligne_kilic_sol_existant", ligneKilicAvant || "ABSENTE parmi les lignes Adem/Kılıç trouvées — sol S36 introuvable ou date formatée autrement, à semer");

    if (!ligneKilicAvant) {
      // Sol manquant : le seme (dépôt + décision), avant toute chose.
      await saisieBureau(page, o, "s36c_sol_semis", { nom: "Adem Kılıç", art: "urlaub", von: "2026-10-05", bis: "2026-10-09", notiz: "S36 confirm — sol reseme (absent)" });
      await decider(page, o, "s36c_sol_semis_pruefung", "Adem K", "05.10", "in Prüfung");
      await decider(page, o, "s36c_sol_semis_genehmigen", "Adem K", "05.10", "^genehmigen$");
    }

    const r1 = await saisieBureau(page, o, "s36c_chevauchement_total", { nom: "Adem Kılıç", art: "urlaub", von: "2026-10-06", bis: "2026-10-07", notiz: "S36 confirm — chevauchement total (attendu : refus)" });
    o.ok(!!(r1.toast && /05\.10|bereits erfasst|bereits/i.test(r1.toast)), `S36 confirm — chevauchement TOTAL (06–07.10 dans 05–09.10) : REFUS nommé attendu — toast lu : « ${r1.toast || "∅"} »`);

    const r2 = await saisieBureau(page, o, "s36c_chevauchement_partiel", { nom: "Adem Kılıç", art: "urlaub", von: "2026-10-09", bis: "2026-10-10", notiz: "S36 confirm — chevauchement partiel (attendu : refus)" });
    o.ok(!!(r2.toast && /bereits/i.test(r2.toast)), `S36 confirm — chevauchement PARTIEL (09–10.10 touche la fin de 05–09.10) : REFUS nommé attendu — toast lu : « ${r2.toast || "∅"} »`);

    const r3 = await saisieBureau(page, o, "s36c_sans_chevauchement", { nom: "Adem Kılıç", art: "urlaub", von: "2026-10-12", bis: "2026-10-13", notiz: "S36 confirm — 12–13.10, aucun chevauchement (attendu : accepté)" });
    await o.attendre(600);
    const ligne1213 = await ligneAntrag(page, "Adem K", "12.10");
    o.ok(!!ligne1213, `S36 confirm — 12–13.10 (aucun chevauchement) : dépôt ACCEPTÉ attendu — ligne présente=${!!ligne1213}, toast=« ${r3.toast || "∅"} »`);

    if (ligne1213) {
      await decider(page, o, "s36c_1213_pruefung", "Adem K", "12.10", "in Prüfung");
      const dec = await decider(page, o, "s36c_1213_genehmigen", "Adem K", "12.10", "^genehmigen$");
      o.mesure("s36c_1213_decision_toast", dec.toast || null);
    }

    await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    await o.attendre(1100);
    await lireKontoLigne(page, o, "s36c_konto_kilic_final", "Adem Kılıç");

    // Clarification du faux rouge S36 : le bouton « Freigeben » du terrain
    // vit dans KOMMUNIKATION > Abwesenheiten (section EINSATZ FREIGEBEN),
    // pas dans Anträge — et l'Einsatzleitung y a le droit.
    {
      const bascule = await klickText(page, "Profil wechseln");
      if (bascule) {
        await o.attendre(1000);
        await klickText(page, "Einsatzleitung");
        await o.attendre(1400);
        const nav = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
        o.ok(nav.ok, `S36 confirm (faux rouge) — Einsatzleitung atteint KOMMUNIKATION > Abwesenheiten${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          await o.attendre(1200);
          const corps = await mainTexte(page);
          const aSection = /EINSATZ FREIGEBEN/i.test(corps);
          const aBouton = corps.includes("Freigeben");
          o.ok(aSection, `S36 confirm — section « EINSATZ FREIGEBEN » présente sous Einsatzleitung=${aSection}`);
          o.mesure("s36c_einsatzleitung_freigeben_extrait", corps.slice(0, 500));
          o.mesure("s36c_einsatzleitung_a_bouton_freigeben_texte", aBouton);
        }
        await klickText(page, "Profil wechseln");
        await o.attendre(1000);
        await klickText(page, "Administrator");
        await o.attendre(1400);
      }
    }

    // ============================================================
    // (S25) CONFIRMATION — Ionuț Barbu, guard setStatus/Genehmigen.
    // Deux Anträge FRAIS, mutuellement chevauchants, SANS chevaucher
    // les Anträge déjà GENEHMIGT du sol (14–18.09, 17–19.09) : A =
    // 25–26.09, B = 26–27.09 (chevauchent sur le 26.09). Déposés SOUS
    // VERWALTUNG (hors de darfEntscheiden : le dépôt reste OFFEN, pas
    // d'auto-approbation comme sous Administrator/master) : ni A ni B
    // n'est en vigueur au moment du dépôt, la porte telErfassen ne
    // s'arme donc pas ici. A est ensuite décidé sous Administrator —
    // et DEVIENT en vigueur. B doit alors être REFUSÉ À LA DÉCISION
    // (porte setStatus, réparée le 05.09 par le correcteur S25).
    // ============================================================
    await profilWechseln(page, o, "Verwaltung");
    await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    await o.attendre(900);
    const rA = await saisieBureau(page, o, "s25c_antrag_A", { nom: "Ionuț Barbu", art: "urlaub", von: "2026-09-25", bis: "2026-09-26", notiz: "S25 confirm — antrag A (25-26.09)" });
    o.ok(!!(!rA.toast || !/bereits/i.test(rA.toast)), `S25 confirm — dépôt A (25–26.09, aucun chevauchement avec le sol existant) accepté — toast=« ${rA.toast || "∅"} »`);
    const rB = await saisieBureau(page, o, "s25c_antrag_B", { nom: "Ionuț Barbu", art: "urlaub", von: "2026-09-26", bis: "2026-09-27", notiz: "S25 confirm — antrag B (26-27.09, chevauche A à la décision)" });
    o.ok(!!(!rB.toast || !/bereits/i.test(rB.toast)), `S25 confirm — dépôt B (26–27.09, ni A ni B n'est encore GENEHMIGT) accepté au dépôt — toast=« ${rB.toast || "∅"} »`);

    // Décide A d'abord (le fait entrer « en vigueur »), sous Administrator.
    await profilWechseln(page, o, "Administrator");
    await decider(page, o, "s25c_A_pruefung", "Ionuț Barbu", "25.09", "in Prüfung");
    const decA = await decider(page, o, "s25c_A_genehmigen", "Ionuț Barbu", "25.09", "^genehmigen$");
    o.ok(!!(decA.ligneApresTexte && /genehmigt/i.test(decA.ligneApresTexte)), `S25 confirm — A (25–26.09) GENEHMIGT — ligne lue : « ${decA.ligneApresTexte || "∅"} »`);

    // Tente de décider B — DOIT être refusé désormais (porte setStatus).
    await decider(page, o, "s25c_B_pruefung", "Ionuț Barbu", "26.09", "in Prüfung");
    const decB = await decider(page, o, "s25c_B_genehmigen", "Ionuț Barbu", "26.09", "^genehmigen$");
    const bRefuse = decB.toast && /bereits/i.test(decB.toast) ? true
      : (decB.ligneApresTexte && !/genehmigt/i.test(decB.ligneApresTexte));
    o.ok(!!bRefuse, `S25 confirm — B (26–27.09, chevauche A désormais GENEHMIGT sur le 26.09) : REFUS attendu à la décision — toast=« ${decB.toast || "∅"} », ligne après=« ${decB.ligneApresTexte || "∅"} »`);

    await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    await o.attendre(1100);
    await lireKontoLigne(page, o, "s25c_konto_barbu_final", "Ionuț Barbu");

    o.mesure("bilan_voie1_confirm", {
      sol_laisse: "Kılıç : jusqu'à trois nouveaux Anträge (06-07.10 et 09-10.10 REFUSÉS donc non créés si la porte tient ; 12-13.10 créé et GENEHMIGT). Barbu : deux nouveaux Anträge 25-26.09 (GENEHMIGT) et 26-27.09 (refusé à la décision, reste non-genehmigt si la porte tient). Rien de global basculé.",
      note: "Ce lauf ne rend AUCUN de ces objets (troupe/sol partagés entre voies, doctrine de la vague) — seuls des réglages globaux se rendraient, et aucun n'a été touché.",
    });
  },
};
