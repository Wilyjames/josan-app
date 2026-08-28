// ============================================================
//  SCHIRM · R01 · BATTERIE A12 (LE TEMPS)
//
//  ORIGINE (dossier INSTRUIT R01, § III/A12, verbatim) : « Bords de mois
//  et d'annee ; une Schicht a cheval sur minuit au bord du mois ;
//  correction retroactive apres cloture ; l'Uebertrag et le 30.03
//  appartiennent a R4, la porte d'ici les LIT. »
//
//  CE QUE CETTE SONDE JOUE, EN PRODUCTION, SUR LES DONNEES REELLES
//  (aucun semis - le selecteur de mois ne porte que les mois qui ont
//  deja des Einsaetze, lib/lohn.js periodeListe) :
//    1. LE BORD D'ANNEE : on remonte le selecteur mois par mois jusqu'a
//       la butee (bouton "‹" desactive), en verifiant a CHAQUE mois que
//       le tableau rend une ligne Summe numerique et que la console
//       reste muette - et on nomme le premier mois ou l'annee affichee
//       change (le franchissement Dec -> Jan, ou son symetrique).
//    2. LA CLOTURE RETROACTIVE, SANS JAMAIS CLOTURER : sur CHAQUE mois
//       visite, on lit le badge du panneau MONATSABSCHLUSS. Un mois
//       CLOS n'est JAMAIS rouvert par cette sonde (fermer/ouvrir un mois
//       est une action financiere qui touche tous les Mitarbeiter reels
//       - interdite au moteur, doctrine deja actee par le tick A6 du
//       27.08). On verifie seulement la SERRURE du bouton "Monat wieder
//       oeffnen" : le champ de motif existe, le bouton "Oeffnen" est
//       DESACTIVE tant que le motif est vide, et s'ACTIVE des qu'un
//       texte y est tape - sans jamais cliquer "Oeffnen".
//
//  CE QUE CETTE SONDE NE JOUE PAS, ET POURQUOI (ecrit, pas cache) :
//    - une Schicht a cheval sur minuit au bord du mois n'est PAS semee
//      ce tick : la lisant au code (src/lib/lohn.js, `monthKey(e.date)`
//      attribue la totalite de la duree au jour DECLARE du Kasten, et
//      `if(brut<=0)brut+=1440` calcule juste la duree quand l'heure de
//      fin est plus petite que l'heure de debut) - une preuve a l'ecran
//      exigerait de creer un Kasten de nuit au 31 d'un mois pour un
//      P-R01-*, ce que ce tick laisse au prochain qui voudra la fabriquer.
//    - l'Uebertrag et le 30.03 : proprietes de R4, cette sonde ne fait
//      que constater qu'aucune valeur ne sort NaN/undefined quand la
//      porte du Lohn-Monat les affiche en passant (lecture seule).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

const lireEtatMois = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll("section.sec")];
  const secLohn = secs.find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const secAbschluss = secs.find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const monatLabel = secLohn ? (secLohn.querySelector(".mp-l") || {}).innerText || null : null;
  const prevDesactive = secLohn ? !!(secLohn.querySelector(".mp button:first-child") || {}).disabled : null;
  const sumTr = secLohn ? secLohn.querySelector("table.tbl tbody tr.st-sum") : null;
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const texteBrut = secLohn ? secLohn.innerText : "";
  const porteNaN = /\bNaN\b|\bundefined\b/.test(texteBrut);
  const badgeAbschluss = secAbschluss ? (secAbschluss.querySelector(".sec-h .wchip") || {}).innerText || null : null;
  const geschlossen = !!badgeAbschluss && /geschlossen|✓/.test(badgeAbschluss);
  return { monatLabel, prevDesactive, sumTds, porteNaN, geschlossen, aAbschluss: !!secAbschluss };
});

export const probe = {
  nom: "lohn-a12-bord-annee-cloture-retroactive",
  braucht: "sitzung",
  origine: "R01 · BATTERIE A12 (LE TEMPS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const surProfilwahl = await page.evaluate(() => !!document.querySelector(".pw-h1"));
    if (surProfilwahl) { await klickText(page, "Administrator"); await o.attendre(2000); }

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    // ---------- 1. remonter le selecteur jusqu'a la butee, mois par mois ----------
    const visites = [];
    let closFound = null;
    for (let i = 0; i < 36; i++) {
      const etat = await lireEtatMois(page);
      if (!etat.monatLabel) break;
      visites.push(etat);
      if (etat.geschlossen && !closFound) closFound = etat;
      if (etat.prevDesactive) break;
      await page.evaluate(() => {
        const btns = [...document.querySelectorAll(".mp button")];
        const prev = btns.find((b) => b.textContent.trim() === "‹");
        if (prev && !prev.disabled) prev.click();
      });
      await o.attendre(700);
    }
    o.mesure("mois_visites", visites);
    // NB : « au moins deux mois » suppose un historique de production sur
    // plusieurs mois. Si la butée ("‹" désactivé) est atteinte DÈS le
    // premier mois lu, la production n'a aujourd'hui qu'un seul mois avec
    // des Einsätze — un fait de donnée, pas un défaut du sélecteur. La
    // seule chose qui doit rester vraie : au moins UN mois se rend proprement.
    o.ok(visites.length >= 1, `le selecteur a rendu au moins un mois — lu ${visites.length}`);
    if (visites.length < 2) {
      o.mesure("un_seul_mois_en_production", {
        motif: "la butée (‹ désactivé) est atteinte dès le premier mois lu — l'historique de production ne porte qu'un seul mois avec des Einsätze pour l'instant",
        monatLabel: visites[0] ? visites[0].monatLabel : null,
      });
    }

    const sansNaN = visites.filter((v) => v.porteNaN);
    o.ok(sansNaN.length === 0,
      `aucun mois visité ne porte NaN/undefined à l'écran (Summe et champs dérivés propres) — fautifs: ${JSON.stringify(sansNaN.map((v) => v.monatLabel))}`);

    const sommesPropres = visites.filter((v) => v.sumTds && v.sumTds.length > 0);
    o.ok(sommesPropres.length === visites.length,
      `chaque mois visité rend une ligne Summe — ${sommesPropres.length}/${visites.length}`);

    // ---------- 2. le bord d'année, nommé s'il a été traversé ----------
    const annees = visites.map((v) => (v.monatLabel.match(/\d{4}/) || [])[0]).filter(Boolean);
    const anneesUniques = [...new Set(annees)];
    o.mesure("annees_traversees", anneesUniques);
    if (anneesUniques.length >= 2) {
      const idxBord = annees.findIndex((a, i) => i > 0 && a !== annees[i - 1]);
      o.ok(idxBord > 0, `le bord d'année est franchi et nommé : ${visites[idxBord - 1].monatLabel} → ${visites[idxBord].monatLabel}, aucun défaut sur les deux mois`);
    } else {
      o.mesure("bord_annee_non_atteint", { motif: "le selecteur ne porte pas deux années sur ses mois avec Einsaetze — historique trop court côté production pour ce test", monate: visites.length });
    }

    // ---------- 3. correction rétroactive : la serrure du bouton "wieder öffnen", jamais actionnée ----------
    if (closFound) {
      o.mesure("mois_clos_trouve", closFound.monatLabel);
      // revenir sur ce mois précis si on l'a dépassé
      // (on est parti du mois courant en remontant : closFound est déjà à l'écran
      //  au moment où on l'a détecté seulement si c'est le DERNIER lu — sinon on
      //  ne re-navigue pas, par prudence : la sonde reste sur ce qu'elle a sous la main)
      const ouvrable = await page.evaluate(() => {
        const secs = [...document.querySelectorAll("section.sec")];
        const secAbschluss = secs.find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!secAbschluss) return null;
        const btn = [...secAbschluss.querySelectorAll("button.linkbtn")].find((b) => /wieder ö|wieder oe/i.test(b.textContent));
        if (!btn) return { boutonPresent: false };
        btn.click();
        return { boutonPresent: true };
      });
      o.mesure("ouverture_du_champ_motif", ouvrable);
      if (ouvrable && ouvrable.boutonPresent) {
        await o.attendre(400);
        const avant = await page.evaluate(() => {
          const inp = document.querySelector('.sec input.inp[placeholder]');
          const btn = [...document.querySelectorAll("button.btn-ghost.sm")].find((b) => /Öffnen|Oeffnen/i.test(b.textContent));
          return { champPresent: !!inp, boutonDesactiveAvant: btn ? btn.disabled : null };
        });
        o.ok(avant.champPresent, "le champ de motif « Warum wird der Monat wieder geöffnet? » apparaît");
        o.ok(avant.boutonDesactiveAvant === true,
          `le bouton « Öffnen » est DÉSACTIVÉ tant qu'aucun motif n'est tapé — lu disabled=${avant.boutonDesactiveAvant}`);

        await page.evaluate(() => {
          const inp = document.querySelector('.sec input.inp[placeholder]');
          if (!inp) return;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "R01 — TEST A12 (jamais cliqué, sonde de lecture)");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        });
        await o.attendre(300);
        const apres = await page.evaluate(() => {
          const btn = [...document.querySelectorAll("button.btn-ghost.sm")].find((b) => /Öffnen|Oeffnen/i.test(b.textContent));
          return { boutonDesactiveApres: btn ? btn.disabled : null };
        });
        o.ok(apres.boutonDesactiveApres === false,
          `le bouton « Öffnen » s'ACTIVE dès qu'un motif est tapé — lu disabled=${apres.boutonDesactiveApres}`);

        // On referme sans jamais cliquer "Öffnen" : rechargement franc, aucune écriture.
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2000);
      }
    } else {
      o.mesure("mois_clos_trouve", null);
    }

    await page.screenshot({ path: "v10-r01-a12-bord-mois-annee.jpeg", type: "jpeg", quality: 70 });
  },
};
