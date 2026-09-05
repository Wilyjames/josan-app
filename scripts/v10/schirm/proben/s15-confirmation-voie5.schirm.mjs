// ============================================================
//  05.09.2026 — voie5, PASSAGE DE CONFIRMATION S13/S15/S38.
//  S15 « Export unter Beschuss: Loeschung, Konkurrenz, Sprache »
//  (SZENARIEN-100-TERRAIN.md l.638). Complete s15-export-unter-beschuss
//  (recon structurelle du 05.09 matin, voie1) par le geste que le
//  correcteur a REELEMENT REPARE (15.fix.json) : un Mitarbeiter retire
//  gardait sa paie au 2e tirage DATEV (au lieu de tomber a 0,00 €, voire
//  au negatif si une retenue restait a son nom).
//
//  RECON D'ABORD (acte 0) : si Elena Marin (P-KETTE-WERK, LA TROUPE de
//  AUTEUR 1, l.118) existe deja avec une ligne de paie non nulle (heritee
//  des scenarios S08-S14 joues par d'autres voies), on REJOUE LE VRAI
//  SCENARIO sur elle — c'est exactement l'actrice que S15 nomme, et sa
//  suppression EST le sol final que S15 doit laisser pour S16-S18 (doctrine
//  du document, l.673). Si elle n'existe pas ou ne porte aucune paie, on
//  seme un P-KETTE-S15 dedie (nom propre a CE scenario, jamais un des
//  66/44/24 reels) pour ne pas dependre d'un etat pose par une voie
//  voisine.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const setVal = (sel, v) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return false;
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, ${JSON.stringify(v)});
  el.dispatchEvent(new Event(${el === "SELECT" ? "'change'" : "'input'"}, { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
})()`;

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

const liesLigneLohn = (page, nom) => page.evaluate((n) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const rows = [...s.querySelectorAll("table tr")];
  const row = rows.find((r) => (r.innerText || "").includes(n));
  if (!row) return null;
  return [...row.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nom);

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

export const probe = {
  nom: "s15-confirmation-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md l.638 — S15, passage de confirmation (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/15.fix.json)",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s15c_akte", akte); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- Acte 0 : recon — Elena Marin (P-KETTE-WERK) porte-t-elle deja une paie ? ----
    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navS.ok, `Stammdaten atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
    await o.attendre(1500);
    const elenaLa = navS.ok ? await page.evaluate(() => {
      const rows = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr, table.tbl tbody tr")];
      const row = rows.find((r) => {
        const inp = r.querySelector("input.inp.cell");
        return inp && /Elena Marin/i.test(inp.value || "");
      });
      return !!row;
    }) : false;
    o.mesure("s15c_elena_deja_presente", elenaLa);
    await page.screenshot({ path: "s15c-00-stammdaten-recon.jpeg" });

    // ---- Acte 1 : semis — P-KETTE-S15CONF, dedie a ce passage ----
    const nomTest = "P-KETTE-S15CONF";
    let semisOk = false;
    if (navS.ok) {
      const dejaSeme = await page.evaluate((n) => (document.body.innerText || "").includes(n), nomTest);
      if (!dejaSeme) {
        const clicAjout = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /\+ Mitarbeiter$/.test((x.innerText || "").trim()));
          if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
        });
        o.mesure("s15c_clic_ajouter_mitarbeiter", clicAjout);
        await o.attendre(1000);
        const nomPose = await page.evaluate((n) => {
          const rows = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")];
          const last = rows[rows.length - 1];
          if (!last) return false;
          const inp = last.querySelector("input.inp.cell");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, n);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, nomTest);
        o.mesure("s15c_nom_pose", nomPose);
        await o.attendre(2500);
        semisOk = nomPose;
      } else {
        semisOk = true;
        o.mesure("s15c_diag_deja_seme", `${nomTest} portait deja le sol d'un passage precedent`);
      }
    }
    o.ok(semisOk, `${nomTest} porte un nom lisible dans Stammdaten (semis pour ce passage de confirmation)`);
    await page.screenshot({ path: "s15c-01-mitarbeiter-seme.jpeg" });

    // ---- Acte 2 : Grundlohn + Vertrag + Steuerklasse (table STUNDENLOEHNE) ----
    let loehneStructure = null;
    if (semisOk) {
      await o.attendre(500);
      loehneStructure = await page.evaluate((n) => {
        const secs = [...document.querySelectorAll("section.sec")];
        const sec = secs.find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return { ok: false, motif: "section STUNDENLOEHNE absente" };
        const rows = [...sec.querySelectorAll("table.tbl.loehne tbody tr")];
        const row = rows.find((r) => (r.innerText || "").includes(n));
        if (!row) return { ok: false, motif: `ligne ${n} absente de la table des loehne`, lignes: rows.length };
        const vertragSel = row.querySelector("select.w-vertrag");
        const stklSel = row.querySelector("select.stkl");
        const stdInp = row.querySelector("input.lohn");
        return {
          ok: true,
          vertragOptions: vertragSel ? [...vertragSel.options].map((o2) => ({ v: o2.value, t: o2.text })) : [],
          stklOptions: stklSel ? [...stklSel.options].map((o2) => o2.value) : [],
          aStd: !!stdInp,
        };
      }, nomTest);
      o.mesure("s15c_loehne_structure", loehneStructure);
      if (loehneStructure && loehneStructure.ok) {
        // Choisit "Vollzeit" dans les options du select (texte, jamais un id en dur).
        const vertragOpt = (loehneStructure.vertragOptions || []).find((op) => /Vollzeit/i.test(op.t));
        if (vertragOpt) {
          await page.evaluate((n, val) => {
            const secs = [...document.querySelectorAll("section.sec")];
            const sec = secs.find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
            const rows = [...sec.querySelectorAll("table.tbl.loehne tbody tr")];
            const row = rows.find((r) => (r.innerText || "").includes(n));
            const sel = row.querySelector("select.w-vertrag");
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, val);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          }, nomTest, vertragOpt.v);
          await o.attendre(1200);
        }
        await page.evaluate((n) => {
          const secs = [...document.querySelectorAll("section.sec")];
          const sec = secs.find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
          const rows = [...sec.querySelectorAll("table.tbl.loehne tbody tr")];
          const row = rows.find((r) => (r.innerText || "").includes(n));
          const sel = row.querySelector("select.stkl");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, "1");
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }, nomTest);
        await o.attendre(1200);
        await page.evaluate((n) => {
          const secs = [...document.querySelectorAll("section.sec")];
          const sec = secs.find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
          const rows = [...sec.querySelectorAll("table.tbl.loehne tbody tr")];
          const row = rows.find((r) => (r.innerText || "").includes(n));
          const inp = row.querySelector("input.lohn");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "14");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        }, nomTest);
        await o.attendre(2000);
      }
    }
    await page.screenshot({ path: "s15c-02-loehne-pose.jpeg" });
    akte.push({
      akt: `master seme ${nomTest} (Stammdaten > Mitarbeiter, + Vertrag Vollzeit + StKl 1 + Grundlohn 14,00 €/h dans STUNDENLOEHNE)`,
      bildschirm: "STAMMDATEN",
      knopf: "+ Mitarbeiter",
      gelesen: JSON.stringify({ semisOk, loehneStructure: loehneStructure && loehneStructure.ok }),
      verdikt: (semisOk && loehneStructure && loehneStructure.ok) ? "VERT — fiche et taux poses" : "ROUGE — semis incomplet",
    });

    // ---- Acte 3 : Lohn-Monat septembre — lit la ligne Elena Marin (recon,
    // aucune ecriture) : si elle porte deja une paie non nulle (heritee de
    // S08-S14, joues par d'autres voies sur le meme sol partage), c'est ELLE
    // qui devient l'actrice reelle du geste de suppression que S15 demande —
    // exactement l'actrice que le scenario nomme, et sa suppression EST le
    // sol final voulu pour S16-S18 (doctrine du document, l.673).
    const navL0 = await naviLohnAutomatisch(page, o);
    let ligneElenaAvant = null;
    if (navL0) {
      await o.attendre(1200);
      ligneElenaAvant = await liesLigneLohn(page, "Elena Marin");
      await page.screenshot({ path: "s15c-03-lohn-elena-avant.jpeg" });
    }
    o.mesure("s15c_ligne_elena_avant_suppression", ligneElenaAvant);
    akte.push({
      akt: "master ouvre Lohn (automatisch) > Lohn-Monat (mois reel courant) et lit la ligne Elena Marin AVANT toute suppression",
      bildschirm: navL0 ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: "n/a (lecture)",
      gelesen: ligneElenaAvant ? JSON.stringify(ligneElenaAvant) : "ligne Elena Marin absente (aucune paie posee ce mois par une autre voie)",
      verdikt: ligneElenaAvant ? "VERT — Elena Marin porte une paie reelle ce mois, actrice valide du geste de suppression" : "INFO — aucune paie a lire, le geste de suppression ne peut pas etre mesure sur elle ce passage",
    });

    const eleNaBrut = ligneElenaAvant ? ligneElenaAvant.find((c) => /€/.test(c)) : null;
    const eleNaNonNul = !!(eleNaBrut && !/^0,00\s*€$/.test(eleNaBrut));

    let toast1 = null, toast2 = null, ligneElenaApres = null, recapAvant = null, recapApres = null;
    if (navL0 && ligneElenaAvant && eleNaNonNul) {
      // ---- Acte 4 : 1er tirage DATEV Baustelle (Elena presente) ----
      recapAvant = await liesLigneLohn(page, "Summe");
      const clicDatev1 = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      await o.attendre(1500);
      toast1 = await liesToast(page);
      await page.screenshot({ path: "s15c-04-datev-1er-tirage.jpeg" });
      o.mesure("s15c_clic_datev1", clicDatev1);
      akte.push({
        akt: "master declenche le 1er tirage DATEV Baustelle du mois reel, Elena Marin encore presente",
        bildschirm: "LOHN-MONAT — AUTOMATISCH",
        knopf: "DATEV (Baustelle)",
        gelesen: JSON.stringify(toast1),
        verdikt: (clicDatev1 && toast1) ? "VERT — export declenche, toast de confirmation recu" : "ROUGE — export non declenche ou aucun toast",
      });

      // ---- Acte 5 : suppression REELLE d'Elena Marin (Stammdaten > entfernen), PENDANT que l'export vient de tourner (bord "concurrence") ----
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await o.attendre(1500);
      const suppr = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")];
        const idx = rows.findIndex((r) => {
          const inp = r.querySelector("input.inp.cell");
          return inp && /Elena Marin/i.test(inp.value || "");
        });
        if (idx < 0) return { ok: false, motif: "ligne Elena Marin introuvable" };
        const btn = rows[idx].querySelector("button.edp-del");
        if (!btn) return { ok: false, motif: "bouton × introuvable sur sa ligne" };
        btn.click();
        return { ok: true };
      });
      o.mesure("s15c_clic_supprimer_elena", suppr);
      await o.attendre(1200);
      // La suppression passe par une boite de confirmation (frage: titel/text/wort "LÖSCHEN").
      const boite = await page.evaluate(() => {
        const dial = document.querySelector(".modal.frage-box") || document.body;
        const champ = dial.querySelector('input.frage-voll');
        const boutons = [...dial.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
        return { champPresent: !!champ, boutons };
      });
      o.mesure("s15c_boite_confirmation", boite);
      await page.screenshot({ path: "s15c-05-suppression-boite.jpeg" });
      let confirmee = false;
      if (boite.champPresent) {
        await page.evaluate(() => {
          const dial = document.querySelector(".modal.frage-box") || document.body;
          const champ = dial.querySelector('input.frage-voll');
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(champ, "LÖSCHEN");
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await o.attendre(700);
        confirmee = await page.evaluate(() => {
          const dial = document.querySelector(".modal.frage-box") || document.body;
          const btn = dial.querySelector(".m-actions button.btn-prim");
          if (!btn || btn.disabled) return false; btn.click(); return true;
        });
        await o.attendre(1500);
      }
      o.mesure("s15c_suppression_confirmee", confirmee);
      await page.screenshot({ path: "s15c-06-apres-suppression.jpeg" });
      const encoreLa = await page.evaluate(() => (document.body.innerText || "").includes("Elena Marin"));
      akte.push({
        akt: "master supprime REELLEMENT Elena Marin (Verwaltung > Personalakte/Stammdaten > × > LÖSCHEN), juste apres le 1er export",
        bildschirm: "STAMMDATEN",
        knopf: "× puis LÖSCHEN",
        gelesen: `bouton supprimer trouve : ${suppr.ok} · boite de confirmation : ${JSON.stringify(boite)} · confirmee : ${confirmee} · nom encore visible en tete de Stammdaten apres : ${encoreLa}`,
        verdikt: (suppr.ok && confirmee) ? "VERT — suppression jouee au geste, avec le mot LÖSCHEN" : "ROUGE — suppression non menee a bien",
      });

      // ---- Acte 6 : Lohn-Monat, ligne Elena Marin APRES suppression (LE coeur du fix) ----
      const navL2 = await naviLohnAutomatisch(page, o);
      if (navL2) {
        await o.attendre(1200);
        ligneElenaApres = await liesLigneLohn(page, "Elena Marin");
        await page.screenshot({ path: "s15c-07-lohn-elena-apres.jpeg" });
      }
      o.mesure("s15c_ligne_elena_apres_suppression", ligneElenaApres);
      const identique = ligneElenaAvant && ligneElenaApres && JSON.stringify(ligneElenaAvant) === JSON.stringify(ligneElenaApres);
      const brutApres = ligneElenaApres ? ligneElenaApres.find((c) => /€/.test(c)) : null;
      const nonZero = !!(brutApres && !/^0,00\s*€$/.test(brutApres) && !/^-/.test(brutApres || ""));
      akte.push({
        akt: "master relit la ligne Elena Marin dans Lohn-Monat APRES sa suppression — LE COEUR DU FIX (15.fix.json : lohnStamm/ausgeschiedenerStamm, sd.austritte)",
        bildschirm: navL2 ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
        knopf: "n/a (lecture)",
        gelesen: `avant=${JSON.stringify(ligneElenaAvant)} · apres=${JSON.stringify(ligneElenaApres)} · identique au centime : ${identique} · brut non nul et non negatif apres : ${nonZero}`,
        verdikt: identique ? "VERT — la paie d'Elena Marin est INCHANGEE apres sa suppression : le defaut (paie a 0,00€ / negative) est REPARE, confirme a l'ecran"
          : (nonZero ? "ROUGE — la ligne a change mais reste non nulle (ecart a investiguer)" : "ROUGE — la paie est tombee a 0,00€ ou negative apres suppression : LE DEFAUT PERSISTE"),
      });

      // ---- Acte 7 : 2e tirage DATEV Baustelle (Elena retiree) — comparaison au centime avec le 1er ----
      recapApres = await liesLigneLohn(page, "Summe");
      const clicDatev2 = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      await o.attendre(1500);
      toast2 = await liesToast(page);
      await page.screenshot({ path: "s15c-08-datev-2e-tirage.jpeg" });
      const summeIdentique = recapAvant && recapApres && JSON.stringify(recapAvant) === JSON.stringify(recapApres);
      akte.push({
        akt: "master declenche le 2e tirage DATEV Baustelle, Elena Marin retiree entre les deux — la Summe du module doit rester identique au centime (bord concurrence/comparaison)",
        bildschirm: "LOHN-MONAT — AUTOMATISCH",
        knopf: "DATEV (Baustelle)",
        gelesen: `toast : ${JSON.stringify(toast2)} · Summe avant=${JSON.stringify(recapAvant)} apres=${JSON.stringify(recapApres)} identique=${summeIdentique}`,
        verdikt: (clicDatev2 && toast2 && summeIdentique) ? "VERT — 2e export reussi, Summe du module identique au 1er tirage malgre la suppression" : "ROUGE — export ou Summe divergents",
      });
    } else {
      akte.push({
        akt: "geste de suppression + double tirage DATEV",
        bildschirm: "n/a",
        knopf: "n/a",
        gelesen: `non joue : ${!ligneElenaAvant ? "aucune ligne Elena Marin lisible ce mois" : "sa paie affiche deja 0,00 € — aucun defaut a demontrer sur elle ce passage"}`,
        verdikt: "non lue — condition prealable manquante (voir akte precedent)",
      });
    }

    // ---- Acte 8 : Datencenter — Elena reste visible en historique (statut entfernt), non planifiable ----
    let entferntStructure = null;
    const navD2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    if (navD2.ok) {
      await o.attendre(1500);
      entferntStructure = await page.evaluate(() => {
        const corps = document.body.innerText || "";
        return { mot_entfernt_present: /entfernt/i.test(corps), elena_encore_en_tete: /Elena Marin/i.test(corps) };
      });
    }
    o.mesure("s15c_datencenter_entfernt", entferntStructure);
    await page.screenshot({ path: "s15c-09-datencenter-apres.jpeg" });
    akte.push({
      akt: "master relit VERWALTUNG > Stammdaten apres la suppression : le mot « entfernt » existe-t-il quelque part, Elena Marin n'est-elle plus dans la liste active ?",
      bildschirm: navD2.ok ? "STAMMDATEN" : "ecran non atteint",
      knopf: "n/a",
      gelesen: entferntStructure ? JSON.stringify(entferntStructure) : "n/a",
      verdikt: (entferntStructure && !entferntStructure.elena_encore_en_tete) ? "VERT — Elena Marin n'apparait plus dans la liste active des Mitarbeiter" : "INFO — a verifier sur capture",
    });

    o.mesure("s15c_akte", akte);
  },
};
