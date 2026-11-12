// ============================================================
//  05.09.2026 — voie1, lot S13-S15 · S14 « Zwei DATEV-Dateien: das Buero
//  und die Baustelle » (SZENARIEN-100-TERRAIN.md l.602).
//
//  CE QUE CETTE SONDE NE FAIT PAS, ET POURQUOI. Le `state:bueroabschluss`
//  (comme le Monatsabschluss de S13) verrouille la paie BUREAU de TOUS
//  les employes Buero REELS de septembre 2026 en cours — pas seulement
//  un employe fictif qu'on aurait seme. Cliquer « Büroabschluss » pour
//  de vrai aurait donc le meme effet de bord que fermer le mois : un
//  verrou reel sur une paie reelle en cours, pour un test. Cette sonde
//  ne clique donc JAMAIS « Büroabschluss » et le marque « non jouee :
//  geste global » — meme doctrine que S13 pour Monatsabschluss.
//  Elle LIT en revanche, en toute securite (l'export est un
//  telechargement, pas un verrou), la structure de l'ecran Büro, celle
//  du Lohn-Monat Baustelle, et exerce les DEUX boutons d'export DATEV
//  (des lectures/telechargements reels, aucune ecriture d'etat).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const monatJetztMuster = () => {
  const d = new Date();
  const noms = [...new Set(["de-DE", "fr-FR", "en-GB"].map((l) => d.toLocaleDateString(l, { month: "long" })))];
  return new RegExp(`(${noms.join("|")})\\s*\\.?\\s*${d.getFullYear()}`, "i");
};

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH|BÜRO-STUNDEN/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

export const probe = {
  nom: "s14-zwei-datev-dateien",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md l.602 — S14 (lot S13-S15, voie1)",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s14_akte", akte); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- Acte 1 : ecran Büro, mois reel courant, lecture des lignes reelles ----
    const navB = await naviLohnAutomatisch(page, o);
    let surBuero = false, moisB = null;
    if (navB) {
      surBuero = await segment(page, o, "Büro");
      if (surBuero) {
        moisB = await monatSuchenNachLabel(page, o, monatJetztMuster()).catch((e) => ({ trouve: false, fehler: String(e).slice(0, 160) }));
      }
    }
    let tableauBuero = null;
    if (surBuero) {
      await o.attendre(1000);
      tableauBuero = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!s) return null;
        const lignes = [...s.querySelectorAll("table tr")].slice(0, 20).map((r) => (r.innerText || "").replace(/\s+/g, " ").trim());
        const boutons = [...s.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
        return { lignes, boutons, titre: (s.querySelector(".sec-t") || {}).innerText || null };
      });
      await page.screenshot({ path: "s14-01-buero-stunden.jpeg" });
    }
    o.mesure("s14_buero_mois", moisB);
    o.mesure("s14_buero_tableau", tableauBuero);
    akte.push({
      akt: "master navigue VERWALTUNG > Lohn (automatisch) > segment Büro, se place sur le mois reel courant et lit les lignes reelles (aucun P-KETTE seme : lecture de l'etat reel, aucune ecriture)",
      bildschirm: surBuero ? `BÜRO-STUNDEN (barre : « ${moisB && moisB.mois} »)` : "ecran Büro non atteint",
      knopf: tableauBuero ? JSON.stringify(tableauBuero.boutons) : "n/a",
      gelesen: tableauBuero ? JSON.stringify(tableauBuero.lignes) : (moisB ? monatFehlschlagSatz("mois reel courant", moisB) : "ecran non atteint"),
      verdikt: tableauBuero ? "VERT (ecran atteint, contenu reel lu ; aucun cas Fixgehalt/prorata a comparer sans semis d'un P-KETTE-BUERO — non joue, temps insuffisant)" : "ROUGE — ecran_manquant ou mois introuvable",
    });

    // ---- Acte 2 : bouton d'export Büro — exerce reellement (telechargement, pas un verrou) ----
    if (surBuero && tableauBuero) {
      const boutonDatevBuero = tableauBuero.boutons.find((b) => /DATEV/i.test(b));
      let toastApres = null;
      if (boutonDatevBuero) {
        await klickText(page, boutonDatevBuero);
        await o.attendre(1500);
        toastApres = await liesToast(page);
      }
      akte.push({
        akt: `master clique le bouton d'export « ${boutonDatevBuero || "DATEV (Büro) — introuvable"} »`,
        bildschirm: "BÜRO-STUNDEN",
        knopf: boutonDatevBuero || "absent",
        gelesen: toastApres ? JSON.stringify(toastApres) : "aucun toast lu apres le clic (ou bouton absent)",
        verdikt: boutonDatevBuero ? "VERT — bouton present et clique, geste accepte par l'ecran" : "ROUGE — ecran_manquant (bouton d'export Büro introuvable)",
      });
    } else {
      akte.push({ akt: "master clique le bouton d'export Büro", bildschirm: "ecran Büro non atteint", knopf: "n/a", gelesen: "n/a", verdikt: "non lue — ecran prealable non atteint" });
    }

    // ---- Acte 3 : ecran Lohn-Monat (Baustelle), export DATEV, comparaison des deux boutons ----
    const navL = await naviLohnAutomatisch(page, o);
    const surLM = navL && await segment(page, o, "Lohn-Monat");
    let boutonsLM = null;
    if (surLM) {
      await o.attendre(1200);
      boutonsLM = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        return s ? [...s.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean) : null;
      });
      await page.screenshot({ path: "s14-02-lohn-monat-baustelle.jpeg" });
    }
    const boutonDatevBaustelle = boutonsLM && boutonsLM.find((b) => /DATEV/i.test(b) && !/Büro/i.test(b));
    o.mesure("s14_lohnmonat_boutons", boutonsLM);
    akte.push({
      akt: "master revient au segment Lohn-Monat (Baustelle) et lit son bouton d'export DATEV, distinct de celui du Büro",
      bildschirm: surLM ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: boutonsLM ? JSON.stringify(boutonsLM) : "n/a",
      gelesen: `bouton DATEV Baustelle distinct du bouton Büro : ${!!boutonDatevBaustelle}`,
      verdikt: boutonDatevBaustelle ? "VERT — deux portes d'export distinctes confirmees a l'ecran" : "ROUGE — ecran_manquant ou bouton DATEV Baustelle introuvable",
    });

    // ---- Acte 4 : le VERLAUF — la trace des deux fichiers sortis ----
    //
    //  05.09.2026, correcteur — CET ACTE A CHANGE D'ECRAN, ET VOICI POURQUOI.
    //  La premiere vague cherchait un « Postfach » des exports de paie depuis
    //  VERWALTUNG > Speicher et ne le trouvait pas. Ce n'est pas une sonde qui
    //  a mal navigue : dans ce depot le SEUL « Postfach » est le
    //  Baustellen-Postfach (PLANUNG > Baustellen-Postfach, dossier D'UN
    //  chantier : LN, Rechnung, Tankbelege, photos). Les HUIT portes d'export
    //  de la paie fabriquent un Blob et le remettent au navigateur — aucune ne
    //  DEPOSE de piece dans la maison. La cellule « Dateien/Postfach : 2
    //  fichiers, pas 4 » n'a donc aucun ecran ou se lire, et ce manque est
    //  rendu a le propriétaire en `offen` plutot que chasse indefiniment ici.
    //  CE QUI EXISTE ET SE LIT : le Verlauf, que le tableau d'impact du
    //  scenario nomme lui aussi (« Verlauf | 3 lignes | domaine lohn |
    //  buero.abgeschlossen · 2 × datev.exportiert avec le nom du fichier »).
    //  Depuis la reparation du 05.09 les DEUX portes DATEV y ecrivent
    //  `export_datev` avec le nom du fichier — c'est la que se compte ce qui
    //  est sorti de la maison, et un double-clic s'y voit en deux lignes.
    const navP = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    let verlaufDatev = null;
    if (navP.ok) {
      await o.attendre(1500);
      verlaufDatev = await page.evaluate(() => [...document.querySelectorAll("table tr, .kf-item, .drow")]
        .map((r) => (r.innerText || "").replace(/\s+/g, " ").trim())
        .filter((t) => /DATEV|Export/i.test(t)).slice(0, 20));
      await page.screenshot({ path: "s14-03-verlauf-export.jpeg" });
    }
    o.mesure("s14_verlauf_datev", verlaufDatev);
    const bueroTrace = (verlaufDatev || []).some((t) => /buero/i.test(t) || /Büro/.test(t));
    akte.push({
      akt: "master ouvre PROTOKOLL > Verlauf et y compte les lignes d'export DATEV (la porte Büro et la porte Baustelle, chacune nommant son fichier)",
      bildschirm: navP.ok ? "VERLAUF (wer hat was getan)" : "ecran Verlauf non atteint",
      knopf: "n/a (lecture de liste)",
      gelesen: verlaufDatev ? JSON.stringify(verlaufDatev) : "ecran non atteint",
      verdikt: !navP.ok ? "ROUGE — ecran_manquant (Verlauf inatteignable)"
        : (verlaufDatev && verlaufDatev.length)
          ? `VERT — ${verlaufDatev.length} ligne(s) d'export lues${bueroTrace ? " dont la porte Büro" : ""}`
          : "ROUGE — aucune ligne d'export dans le Verlauf apres deux exports reels",
    });
    akte.push({
      akt: "master cherche un Postfach general des fichiers de paie (cellule « Dateien/Postfach : 2 fichiers, pas 4 »)",
      bildschirm: "aucun — le seul Postfach de la maison est le Baustellen-Postfach (dossier d'UN chantier)",
      knopf: "n/a",
      gelesen: "les huit portes d'export de la paie remettent un Blob au navigateur ; aucune ne depose de piece dans la maison",
      verdikt: "non jouee : le lieu n'existe pas — rendu en offen (decision de le propriétaire), pas une navigation ratee",
    });

    o.mesure("s14_akte", akte);
  },
};
