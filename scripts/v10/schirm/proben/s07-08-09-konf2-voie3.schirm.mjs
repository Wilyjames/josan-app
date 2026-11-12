// ============================================================
//  05.09.2026 (soir) — voie3 · KONF2, LOT S07/S08/S09.
//
//  ORDRE DE LE PROPRIÉTAIRE (19h50) : « je ne veux absolument pas que tu rejoues
//  les tests — je veux JUSTE que tu confirmes les corrections a l'ecran,
//  c'est tout. » Cette sonde ne rejoue AUCUN scenario et ne relit AUCUN
//  tableau d'impact : elle prend, ligne par ligne, le tableau repariert[]
//  de S07.fix.json / 08.fix.json / 09.fix.json (2026-09-05) et construit,
//  pour chacune, la situation minimale qui la declenche.
//
//  S07.fix.json — repariert[0] (UNE ligne) : lohnRepository.nachweisErzeugt
//    — trace Verlauf « nachweis_erzeugt » (libelle « Stundenzettel erzeugt »)
//    + cloche AU Mitarbeiter (an: ma:<id>). Geste : PDF Stundenzettel de
//    Marek Nowak (P-KETTE-TZ80), sous le role Lohnbuchhaltung — l'akteur
//    nomme par le correcteur (Irina Petrova) — puis PROTOKOLL > Verlauf,
//    puis la cloche DE Marek lue via la vue empruntee « Mitarbeiter-Ansicht »
//    (seule fenetre du cadre sur la cloche d'UN salarie precis — a9-r06/r17).
//
//  CORRIGEE LE 05.09 A 21 H — LE ROUGE « cloche » DE S07 ETAIT UN FAUX
//    ROUGE DE CETTE SONDE, pas un defaut de la maison. Deux fautes dans le
//    SEUL bloc (F) : le repere (les initiales de l'avatar precedent le nom
//    dans `button.innerText`, donc `startsWith` ne matchait personne) et la
//    preuve d'absence (`.slice(0, 30)` coupait la liste a la lettre J, avant
//    « Marek »). Les deux sont reparees plus bas, au commentaire du bloc.
//    A REJOUER : le verdikt S07 doit etre repris a partir de cette sonde-ci.
//
//  REPRISE DU 05.09 A 23 H — LA MEME COUPE VIVAIT ENCORE VINGT LIGNES PLUS
//    BAS, ET ELLE ETAIT PIRE. La lecture de la cloche rendait
//    `.slice(0, 900)` du panneau. Or l'avis du Stundenzettel part en
//    `prioritaet:"info"` ; `istOffen` rend FALSE pour `info` ; `gruppiere`
//    le range dans `infos` ; et NotificationCenter rend `infos` APRES tout
//    « Zu erledigen » et apres son intitule. L'entree que S07 doit prouver
//    est donc, PAR CONSTRUCTION, la DERNIERE du panneau — la premiere que
//    perd une lecture coupee par la tete. Un second faux rouge attendait la,
//    du meme genre que le premier. Repare : plus aucune coupe, le compte des
//    entrees est rendu, la periode est mise sur « Alle » et les groupes sont
//    deplies AVANT de lire, et le verdikt cite le MOIS lu a l'ecran.
//
//  08.fix.json — QUATRE lignes, toutes sur Piotr Kowal (P-KETTE-OHNE-SATZ,
//    aucun taux saisi) et Marek Nowak (P-KETTE-TZ80, 15,00 geerbt + 1,50
//    eigen sur 325 BÜP — table LA TROUPE, SZENARIEN-100-TERRAIN.md l.122-127) :
//     (1) PruefassistentPanel — chip d'en-tete + tuile « Null-Euro-Schicht »
//         + ligne rouge nominative, cliquable vers Stundenloehne ;
//     (2) satzHerkunft (src/lib/lohn.js) — fonction PURE, sans ecran a elle :
//         verifiee par ses deux ecrans consommateurs, lignes (3) et (4) ;
//     (3) LohnBereich.jsx — cellule Grundlohn de la ligne depliee (Lohn-Monat) ;
//     (4) App.jsx l.8141 — title de la case FUNKTIONEN (Stundenloehne).
//
//  09.fix.json — repariert[0] (UNE ligne) : un BANC VITEST
//    (agenten-szenario-S09-cent-sonntagabend.test.js). Son "wo" ne nomme
//    aucun ecran — ni un composant, ni une sonde SCHIRM : « kein Bildschirm »,
//    aucun geste de navigateur. Le fichier est verifie present au depot par
//    lecture directe (hors de cette sonde).
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle ne seme rien (P-KETTE-TZ80 et
//  P-KETTE-OHNE-SATZ sont des temoins DEJA semes par des vagues precedentes,
//  toujours en place au 05.09 apres le reset — ce sont eux, jamais un des
//  66 Mitarbeiter reels, qui recoivent le geste d'ecriture de cette sonde :
//  UN clic « PDF (Vorlage) »). Elle ne detruit rien et ne tranche aucun des
//  points « offen » des trois fix.json (ils ne sont pas repariert[] : hors
//  mandat de ce lot).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { preambule, atteindre, roleOuAdmin, profilWechseln } from "./_s07-09-60-voie2-gemeinsam.mjs";
// K-1414/K-1417 (lecon lohn-monat-suchen.mjs) — la barre des mois du Lohn
// n'ouvre PAS forcement sur 2026-09 : un temoin d'une autre volee peut la
// faire atterrir ailleurs (mesure : 2027-02 au premier passage de cette
// sonde meme, "T4-MA-STORNO"). On la deplace jusqu'au temoin cherche AVANT
// de lire — sinon on mesure l'instrument, pas l'ecran.
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const MAREK = "Marek Nowak";
const PIOTR = "Piotr Kowal";
const IMG = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/${n}`;

export const probe = {
  nom: "s07-08-09-konf2-voie3",
  braucht: "sitzung",
  origine: "KONF2 voie3, lot S07/S08/S09 — CONFIRMATION ECRAN des repariert[] SEULEMENT (ordre le propriétaire 19h50, 05.09.2026)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "k2v3"))) return;

    // ============================================================
    //  (A) S08 repariert[0] — PruefassistentPanel. Premier onglet ouvert
    //  par defaut sous VERWALTUNG > Lohn (automatisch) (meme lecon que
    //  s07-confirm-voie2) : on le lit AVANT tout clic d'onglet.
    // ============================================================
    const lohnAuto = await atteindre(page, o, "k2v3_lohn_auto", "VERWALTUNG", "Lohn (automatisch)", "Administrator");
    if (!lohnAuto.ok) {
      o.mesure("k2v3_bilan", { motif: "ROUGE bloquant : ecran VERWALTUNG > Lohn (automatisch) inatteignable — rien de plus mesure pour S07/S08." });
      return;
    }
    await o.attendre(1300);

    // La barre des mois (partagee par Pruefassistent ET les lignes lm-row de
    // cet ecran) peut ouvrir ailleurs qu'en 2026-09 : on la deplace jusqu'a
    // trouver Piotr Kowal (P-KETTE-OHNE-SATZ), le temoin de repariert[0].
    const moisPiotr = await monatMitZeileSuchen(page, o, PIOTR);
    o.mesure("s08_k1_mois_recherche_piotr", moisPiotr);
    await o.attendre(900);
    await page.screenshot({ path: IMG("s08-k1-00-pruefassistent.png") }).catch(() => {});

    const pruef = await page.evaluate(() => {
      const chipEl = document.querySelector(".lohn-pruef .sec-h .kf-chip");
      const zahlen = [...document.querySelectorAll(".kf-zahlen .kf-zahl")].map((z) => ({
        val: (z.querySelector("b")?.textContent || "").trim(),
        classe: z.querySelector("b")?.className || "",
        label: (z.querySelector("span")?.textContent || "").trim(),
      }));
      const itemsRot = [...document.querySelectorAll(".kf-liste .kf-item.rot")].map((it) => ({
        nom: (it.querySelector(".kf-item-t")?.textContent || "").trim(),
        chip: (it.querySelector(".kf-chip.rot")?.textContent || "").trim(),
        cliquable: !!it.querySelector("button.kf-item-z-klick"),
      }));
      return {
        panneauPresent: !!chipEl,
        chip: chipEl ? (chipEl.textContent || "").trim() : null,
        chipClasse: chipEl ? chipEl.className : null,
        tuileNullEuro: zahlen.find((z) => /Null-Euro-Schicht/i.test(z.label)) || null,
        itemsRot,
      };
    });
    o.mesure("s08_k1_pruefassistent_lu", pruef);
    const piotrLigne = (pruef.itemsRot || []).find((it) => it.nom.includes(PIOTR));
    const s08k1_ok = !!(pruef.panneauPresent && pruef.tuileNullEuro && Number(pruef.tuileNullEuro.val) > 0
      && /red/.test(pruef.tuileNullEuro.classe || "") && /rot/.test(pruef.chipClasse || "") && piotrLigne);
    o.ok(s08k1_ok, `s08_k1 (repariert[0], Pruefassistent) : chip d'en-tete rouge + tuile "Null-Euro-Schicht">0 (classe red) `
      + `+ ligne rouge nominative "${PIOTR}" cliquable — mois atteint : ${moisPiotr.trouve ? moisPiotr.mois : "NON — " + monatFehlschlagSatz(PIOTR, moisPiotr)} ; `
      + `lu : chip="${pruef.chip}" (classe ${pruef.chipClasse}), tuile=${JSON.stringify(pruef.tuileNullEuro)}, ligne_piotr=${JSON.stringify(piotrLigne)}`);

    // ============================================================
    //  (B) S07 repariert[0], PARTIE 1 — genere le PDF Stundenzettel de
    //  Marek Nowak sous le role Lohnbuchhaltung (l'akteur nomme par le
    //  correcteur). `roleOuAdmin` quitte l'ecran courant : on y retourne.
    // ============================================================
    const rLo = await roleOuAdmin(page, o, "s07_k1", "Lohnbuchhaltung");
    const lohnAuto2 = await atteindre(page, o, "s07_k1_lohn_auto", "VERWALTUNG", "Lohn (automatisch)", rLo.role);
    let pdfClic = false, selectionne = null, moisNachweis = null;
    if (lohnAuto2.ok) {
      await o.attendre(900);
      const ongletNachweis = await klickText(page, "Nachweis");
      o.mesure("s07_k1_onglet_nachweis_clique", ongletNachweis);
      await o.attendre(1200);
      selectionne = await page.evaluate((noms) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => noms.includes(op.value)));
        if (!sel) return { ok: false, motif: "select Mitarbeiter introuvable" };
        const opt = [...sel.options].find((op) => noms.includes(op.value));
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, nom: opt.value };
      }, [MAREK]);
      o.mesure("s07_k1_selection_mitarbeiter", selectionne);
      await o.attendre(1500);
      await page.screenshot({ path: IMG("s07-k1-01-nachweis-avant.png") }).catch(() => {});
      // 05.09.2026 (23 h) — ON NOTE LE MOIS QUE L'ECRAN A REELLEMENT
      // EMPLOYE, au lieu de le supposer. La cloche du Stundenzettel porte
      // le mois (`textTeile:[{t:"Stundenzettel"},{v:"2026-09"},…]`) et il
      // est la SEULE chose qui distingue deux Stundenzettel du meme homme :
      // sans lui, un avis de septembre validerait un clic d'octobre. La
      // barre des mois de cet onglet peut s'ouvrir ailleurs (K-1414) —
      // donc on la LIT, on ne la decrete pas.
      moisNachweis = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")]
          .find((s) => /^\d{4}-\d{2}$/.test(s.value || ""));
        return sel ? sel.value : null;
      });
      o.mesure("s07_k1_monat_des_nachweises", moisNachweis);
      pdfClic = !!(await klickText(page, "PDF (Vorlage)") || await klickText(page, "PDF"));
      o.mesure("s07_k1_pdf_bouton_clique", pdfClic);
      await o.attendre(2200);
      await page.screenshot({ path: IMG("s07-k1-02-nachweis-apres-pdf.png") }).catch(() => {});
    }
    o.ok(pdfClic, `s07_k1 (repariert[0], geste) : le PDF Stundenzettel de ${MAREK} a ete declenche `
      + `(onglet Nachweis atteint : ${lohnAuto2.ok}, selection : ${JSON.stringify(selectionne)}, bouton clique : ${pdfClic})`);

    // ============================================================
    //  (C) S08 repariert[3] — App.jsx l.8141 : title de la case FUNKTIONEN
    //  dans Stundenloehne, ligne Marek Nowak, colonne 325 BUEP.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const stundenl = await atteindre(page, o, "s08_k4_stundenloehne", "VERWALTUNG", "Stundenlöhne", "Administrator");
    let titresMarek = null, tooltipGeerbt = null;
    if (stundenl.ok) {
      await o.attendre(1600);
      // Diagnostic SEUL, sans ecriture : le sol a-t-il bouge depuis ce matin ?
      const grundlohnMarek = await page.evaluate((nom) => {
        const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
          .find((r) => (r.querySelector("td.b")?.textContent || "").trim().startsWith(nom));
        if (!tr) return { ok: false, motif: "ligne introuvable" };
        const stdInp = tr.querySelectorAll("td input.inp.cell.lohn")[0];
        return { ok: true, std: stdInp ? stdInp.value : null };
      }, MAREK);
      o.mesure("s08_k4_diag_grundlohn_marek", grundlohnMarek);
      titresMarek = await page.evaluate((nom) => {
        const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
          .find((r) => (r.querySelector("td.b")?.textContent || "").trim().startsWith(nom));
        if (!tr) return { ok: false, motif: "ligne Marek Nowak introuvable dans Stundenloehne" };
        const cells = [...tr.querySelectorAll("td input.inp.cell.lohn")];
        return { ok: true, titres: cells.map((c) => c.title || null) };
      }, MAREK);
      o.mesure("s08_k4_stundenloehne_titres_marek", titresMarek);
      if (titresMarek.ok) tooltipGeerbt = (titresMarek.titres || []).find((t) => t && /geerbt/i.test(t)) || null;
      await page.screenshot({ path: IMG("s08-k4-01-stundenloehne-marek.png") }).catch(() => {});
    }
    o.ok(!!tooltipGeerbt, `s08_k4 (repariert[3], App.jsx title FUNKTIONEN) : au moins une case FUNKTIONEN de ${MAREK} porte `
      + `un title compose "…€ geerbt … eigen/Ausgangswert … €/h" — lu : ${JSON.stringify(titresMarek)}`);

    // ============================================================
    //  (D) S08 repariert[2] — LohnBereich.jsx : cellule Grundlohn de la
    //  ligne Marek Nowak DEPLIEE (tr.lm-row cliquable → tr.lm-det suivants).
    // ============================================================
    const lohnmonat = await atteindre(page, o, "s08_k3_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
    let detailMarek = null, texteDetail = null, moisMarek = null;
    if (lohnmonat.ok) {
      await o.attendre(1600);
      // Cet ecran porte SA PROPRE barre des mois (nouvelle navigation depuis
      // (C) — rien ne garantit qu'elle rouvre au meme mois que (A)) : meme
      // recherche, cette fois sur Marek Nowak.
      moisMarek = await monatMitZeileSuchen(page, o, MAREK);
      o.mesure("s08_k3_mois_recherche_marek", moisMarek);
      await o.attendre(900);
      const ouvert = await page.evaluate((nom) => {
        const tr = [...document.querySelectorAll("tr.lm-row")].find((r) => (r.querySelector("td.b")?.textContent || "").includes(nom));
        if (!tr) return { ok: false, motif: "ligne lm-row Marek Nowak introuvable" };
        tr.scrollIntoView({ block: "center" });
        tr.click();
        return { ok: true };
      }, MAREK);
      o.mesure("s08_k3_ligne_marek_depliee", ouvert);
      await o.attendre(1000);
      if (ouvert.ok) {
        detailMarek = await page.evaluate((nom) => {
          const tr = [...document.querySelectorAll("tr.lm-row")].find((r) => (r.querySelector("td.b")?.textContent || "").includes(nom));
          if (!tr) return { ok: false, motif: "ligne disparue apres clic" };
          const dets = [];
          let cur = tr.nextElementSibling;
          while (cur && cur.classList && cur.classList.contains("lm-det")) {
            const cell = cur.querySelector('td[data-lbl="Grundlohn"]');
            if (cell) dets.push((cell.innerText || "").replace(/\s+/g, " ").trim());
            cur = cur.nextElementSibling;
          }
          return { ok: true, lignes: dets };
        }, MAREK);
        o.mesure("s08_k3_lohnmonat_detail_marek", detailMarek);
        texteDetail = (detailMarek && detailMarek.ok) ? (detailMarek.lignes || []).find((t) => /geerbt|eigen|fest/i.test(t)) || null : null;
        await page.screenshot({ path: IMG("s08-k3-01-lohnmonat-marek-depliee.png") }).catch(() => {});
      }
    }
    o.ok(!!texteDetail, `s08_k3 (repariert[2], LohnBereich.jsx cellule depliee) : au moins une ligne Grundlohn depliee de ${MAREK} `
      + `porte "…geerbt/eigen/fest…" sous le montant — mois atteint : ${moisMarek && moisMarek.trouve ? moisMarek.mois : "NON — " + (moisMarek ? monatFehlschlagSatz(MAREK, moisMarek) : "ecran inatteignable")} ; `
      + `lu : ${JSON.stringify(detailMarek)}`);

    // S08 repariert[1] — satzHerkunft (src/lib/lohn.js) : fonction PURE,
    // AUCUN ecran a elle (son "wo" ne nomme qu'un fichier lib) ; ce
    // qu'elle calcule est exactement ce que (C) et (D) viennent de lire
    // — elle n'a pas de troisieme surface propre a mesurer.
    const s08k2_ok = !!tooltipGeerbt || !!texteDetail;
    o.mesure("s08_k2_satzherkunft_verifie_via", {
      motif: "fonction pure (src/lib/lohn.js), aucun ecran nomme par le fix — verifiee PAR ses deux ecrans consommateurs (repariert[2] et [3] ci-dessus, memes lectures)",
      stundenloehne_ok: !!tooltipGeerbt, lohnmonat_ok: !!texteDetail,
    });
    o.ok(s08k2_ok, `s08_k2 (repariert[1], satzHerkunft) : la provenance geerbt/eigen calculee par satzHerkunft PARAIT reellement `
      + `a l'ecran, sur au moins un de ses deux consommateurs (Stundenloehne: ${!!tooltipGeerbt}, Lohn-Monat: ${!!texteDetail})`);

    // ============================================================
    //  (E) S07 repariert[0], PARTIE 2 — PROTOKOLL > Verlauf : la ligne
    //  « Stundenzettel erzeugt » (libelle traduit d'AKTION_LABEL).
    // ============================================================
    const verlauf = await atteindre(page, o, "s07_k1_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    let traceOk = false, traceExtrait = null;
    if (verlauf.ok) {
      await o.attendre(1600);
      const mainSeul = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
      traceOk = /stundenzettel erzeugt/i.test(mainSeul);
      const idx = mainSeul.search(/stundenzettel erzeugt/i);
      traceExtrait = idx >= 0 ? mainSeul.slice(Math.max(0, idx - 150), idx + 250) : null;
      o.mesure("s07_k1_verlauf_lu", { present: traceOk, extrait: traceExtrait });
      await page.screenshot({ path: IMG("s07-k1-03-verlauf.png") }).catch(() => {});
    }

    // ============================================================
    //  (F) S07 repariert[0], PARTIE 3 — la cloche AU Mitarbeiter. Seule
    //  fenetre du cadre sur la cloche d'UN salarie precis : la vue
    //  empruntee « Mitarbeiter-Ansicht » (a9-r06 / a9-r17, meme geste).
    // ============================================================
    const dispo = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("s07_k1_depart_disposition", dispo);
    let clocheTexte = null, clocheOk = false, maAnsichtChoisi = null, clocheLa = false, clocheLecture = null;
    if (dispo.ok) {
      const grpOuvert = await page.evaluate(() => {
        const h = [...document.querySelectorAll(".side-grp-h")].find((b) => /Mitarbeiter-Ansicht/i.test(b.innerText || ""));
        if (!h) return false;
        h.scrollIntoView({ block: "center" });
        h.click();
        return true;
      });
      o.mesure("s07_k1_ma_ansicht_groupe_ouvert", grpOuvert);
      await o.attendre(900);
      if (grpOuvert) {
        // K-1928 (relu sur le premier passage de CETTE sonde) : `.side-grp-items
        // button` seul ratisse TOUS les groupes montes au DOM, pas seulement
        // celui qu'on vient d'ouvrir (le premier passage a rendu 30 entrees de
        // menu meles — Zahlen-Cockpit, Berichte… — au lieu d'une liste de
        // salaries). a9-r06 le sait deja : on scope au conteneur `.mvs-grp`
        // (le groupe Mitarbeiter-Ansicht, seul a porter cette classe).
        // ------------------------------------------------------------
        //  05.09.2026 (21 h) — LE FAUX ROUGE DE S07, ET SA CAUSE EXACTE.
        //  Le passage de 19h41 a rendu ROUGE « la cloche de Marek Nowak »
        //  avec le motif « la liste ne contient AUCUN temoin P-KETTE ».
        //  Les DEUX moities de ce motif etaient fausses, et c'est CETTE
        //  fonction qui mentait :
        //   (a) LE REPERE. `button.innerText` commence par les INITIALES de
        //       l'avatar — la mesure elle-meme a enregistre
        //       « AP\nAlain Pierre Nguemnang ». `startsWith(nom)` ne pouvait
        //       matcher AUCUN salarie sans photo, ni reel ni temoin. Le nom
        //       vit dans le <span> (App.jsx l.1873) : on lit LUI.
        //   (b) LA PREUVE D'ABSENCE. La branche d'echec rendait
        //       `.slice(0, 30)` : la liste rapportee s'arretait a « Jojo
        //       Marco… », c.-a-d. a la lettre J — « Marek » (M) etait
        //       DERRIERE la coupe. On ne coupe plus, et on dit le compte :
        //       une liste tronquee ne prouve pas une absence.
        //  (Sol : la MEME session avait selectionne « Marek Nowak » dans le
        //  select du Nachweis, alimente par le MEME tableau
        //  `sd.mitarbeiter` que ce groupe — il etait donc bien la.)
        // ------------------------------------------------------------
        maAnsichtChoisi = await page.evaluate((nom) => {
          const grp = [...document.querySelectorAll(".mvs-grp, .side-grp")]
            .find((g) => /Mitarbeiter-Ansicht/i.test((g.querySelector(".side-grp-h") || {}).innerText || ""));
          if (!grp) return { ok: false, motif: "conteneur .mvs-grp introuvable apres ouverture du groupe" };
          const items = [...grp.querySelectorAll(".side-grp-items button")];
          const nomDe = (x) => {
            const s = x.querySelector("span");
            return ((s ? s.textContent : x.innerText) || "").replace(/\s+/g, " ").trim();
          };
          const b = items.find((x) => nomDe(x) === nom) || items.find((x) => nomDe(x).includes(nom));
          if (!b) return { ok: false, motif: "nom absent de la liste (lecture NON tronquee)",
            anzahl: items.length, offerts: items.map(nomDe) };
          b.scrollIntoView({ block: "center" });
          b.click();
          return { ok: true, anzahl: items.length, nom: nomDe(b) };
        }, MAREK);
        o.mesure("s07_k1_ma_ansicht_choisi", maAnsichtChoisi);
        await o.attendre(2800);
        if (maAnsichtChoisi.ok) {
          // ------------------------------------------------------------
          //  05.09.2026 (23 h) — LA MEME COUPE, UNE FONCTION PLUS LOIN.
          //  Le faux rouge de 19h41 est ne d'un `.slice(0, 30)` sur une
          //  preuve d'ABSENCE. La lecture de la cloche, vingt lignes plus
          //  bas, faisait EXACTEMENT la meme chose — `.slice(0, 900)` sur
          //  le panneau — et c'etait pire ici, parce que la coupe tombe
          //  pile sur l'entree que S07 doit prouver. CHIFFRES, lus dans le
          //  code du panneau :
          //   · `nachweisErzeugt` emet avec `prioritaet:"info"`
          //     (lohn/repository.js) ;
          //   · `istOffen` (notifications/logic.js) rend FALSE pour `info` ;
          //   · `gruppiere` range donc l'avis dans `infos`, et
          //     NotificationCenter rend `infos` APRES la totalite de
          //     « Zu erledigen » et apres l'intitule « Infos ».
          //  Le Stundenzettel est donc, par construction, la DERNIERE chose
          //  du panneau : une lecture coupee par la TETE le perd des que
          //  Marek a quelques Schicht en attente. On ne coupe plus, et on
          //  rend le compte des entrees — la lecon du fix de 21 h,
          //  appliquee la ou elle manquait.
          //  Deux variables de moins, tant qu'a ouvrir le panneau :
          //   (a) PERIODE. Le panneau s'ouvre sur « Woche »
          //       (`useState("woche")`) : un avis plus vieux que la semaine
          //       glissante n'y est repeche que s'il est encore non lu
          //       (`ergaenzeOffene`). On clique « Alle » AVANT de lire — la
          //       fenetre de temps cesse d'etre une inconnue du verdikt.
          //   (b) REGROUPEMENT. Au-dela de six `zuErledigen`, le panneau
          //       replie par probleme (`GRUPPE_AB = 6`) et les entrees ne
          //       sont PAS dans le DOM tant que le groupe est ferme. On
          //       deplie tout. (Un `info` n'y tombe jamais — mais un verdikt
          //       ne doit pas dependre de ce raisonnement-la.)
          //  Enfin le verdikt se prononce sur l'entree NOMMEE (le mot ET le
          //  mois), plus sur le mot seul : deux mois de Stundenzettel se
          //  ressemblent, et S07 parle de 2026-09.
          // ------------------------------------------------------------
          clocheLa = await page.evaluate(() => {
            const b = document.querySelector(".nbell");
            if (!b) return false;
            b.click();
            return true;
          });
          await o.attendre(1300);
          await page.evaluate(() => {
            const p = document.querySelector(".nbell-panel");
            if (!p) return;
            const alle = [...p.querySelectorAll(".nc-filter button")]
              .find((b) => /^(alle|all|tout|tous|wszystk|toate|tüm|tum)/i.test((b.textContent || "").trim()));
            if (alle) alle.click();
          });
          await o.attendre(700);
          await page.evaluate(() => {
            const p = document.querySelector(".nbell-panel");
            if (!p) return;
            for (const h of p.querySelectorAll(".nc-gruppe-h")) {
              const pf = h.querySelector(".nc-gruppe-pf");
              if (pf && (pf.textContent || "").indexOf("▸") >= 0) h.click();
            }
          });
          await o.attendre(600);
          clocheLecture = await page.evaluate((mois) => {
            const p = document.querySelector(".nbell-panel");
            if (!p) return { ok: false, motif: "panneau .nbell-panel absent apres clic sur .nbell" };
            const plat = (x) => ((x && x.innerText) || "").replace(/\s+/g, " ").trim();
            const items = [...p.querySelectorAll(".nc-item")];
            const eintraege = items.map((it) => ({
              titel: plat(it.querySelector(".nc-t")),
              text: plat(it.querySelector(".nc-x")),
              zeit: plat(it.querySelector(".nc-zeit")),
              ungelesen: !!it.querySelector(".nc-neu"),
            }));
            const badge = document.querySelector(".nbell-badge");
            const passt = (e) => /stundenzettel|feuille d'heures|timesheet|puantaj|karta godzin|pontaj/i
              .test(e.titel + " " + e.text);
            const treffer = eintraege.filter(passt);
            return {
              // La preuve se rend ENTIERE : ni coupe, ni resumee.
              anzahl: eintraege.length, eintraege,
              panneau: plat(p),
              badge: badge ? (badge.textContent || "").trim() : null,
              leer: !!p.querySelector(".nc-leer"),
              periode_aktiv: plat(p.querySelector(".nc-filter button.on")) || null,
              monat_erwartet: mois || null,
              treffer,
              treffer_mit_monat: mois ? treffer.filter((e) => (e.titel + " " + e.text).includes(mois)) : null,
              ok: !!mois && treffer.some((e) => (e.titel + " " + e.text).includes(mois)),
            };
          }, moisNachweis);
          clocheTexte = clocheLecture.panneau || null;
          // Sans mois lu a l'ecran (barre absente), on ne durcit pas au
          // hasard : le mot suffit, et le rapport DIT que le mois manquait.
          clocheOk = !!(clocheLa && (moisNachweis ? clocheLecture.ok : clocheLecture.treffer.length > 0));
          o.mesure("s07_k1_cloche_marek", { bouton_trouve: clocheLa, ...clocheLecture });
          await page.screenshot({ path: IMG("s07-k1-04-cloche-marek.png") }).catch(() => {});
          try {
            await page.evaluate(() => {
              const b = [...document.querySelectorAll(".side-out, button")].find((x) => (x.innerText || "").includes("Zurück zur Disposition"));
              if (b) b.click();
            });
            await o.attendre(1200);
          } catch { /* sortie de confort — le sol partage n'en depend pas */ }
        }
      }
    }
    const s07k1_ok = pdfClic && traceOk && clocheOk;
    o.ok(s07k1_ok, `s07_k1 (repariert[0], bilan complet) : Verlauf "Stundenzettel erzeugt" ${traceOk ? "PRESENT" : "ABSENT"} `
      + `(extrait: ${JSON.stringify(traceExtrait)}) ; cloche de ${MAREK} ${clocheOk ? "PRESENTE" : "ABSENTE/NON LUE"} `
      + `(vue empruntee atteinte: ${!!(maAnsichtChoisi && maAnsichtChoisi.ok)}, cloche trouvee: ${clocheLa}, `
      + `mois attendu: ${moisNachweis || "NON LU a l'ecran"}, entrees du panneau: ${clocheLecture ? clocheLecture.anzahl : "—"}, `
      + `periode active: ${clocheLecture ? clocheLecture.periode_aktiv : "—"}, badge: ${clocheLecture ? clocheLecture.badge : "—"})`);

    // ============================================================
    //  (G) S09 repariert[0] — un BANC VITEST, aucun ecran. Ordre de
    //  le propriétaire : aucune replay de test. « kein Bildschirm » se pose ici
    //  sans un seul geste de navigateur.
    // ============================================================
    o.mesure("s09_k1_kein_bildschirm", {
      wo: "src/modules/lohn/__tests__/agenten-szenario-S09-cent-sonntagabend.test.js",
      motif: "le seul repariert[] de 09.fix.json nomme un BANC vitest (15 cas) — aucun composant, aucune sonde SCHIRM. "
        + "Aucun fichier de src/ n'a ete touche par ce correcteur (chaine de paie deja saine, cf. 09.fix.json.notes) : rien a rejouer a l'ecran.",
    });

    o.mesure("k2v3_bilan", {
      motif: `LOT S07/S08/S09 (KONF2 voie3). S07 repariert[0] (nachweisErzeugt) : pdf=${pdfClic}, verlauf=${traceOk}, cloche=${clocheOk} `
        + `=> ${s07k1_ok ? "VRAI" : "ROUGE"}. S08 repariert[0] (Pruefassistent) : ${s08k1_ok ? "VRAI" : "ROUGE"}. `
        + `S08 repariert[1] (satzHerkunft) : ${s08k2_ok ? "VRAI (via ses 2 ecrans)" : "ROUGE"}. `
        + `S08 repariert[2] (Lohn-Monat detail) : ${texteDetail ? "VRAI" : "ROUGE"}. `
        + `S08 repariert[3] (Stundenloehne title) : ${tooltipGeerbt ? "VRAI" : "ROUGE"}. `
        + `S09 repariert[0] : kein Bildschirm (banc vitest, aucun geste).`,
    });
  },
};
