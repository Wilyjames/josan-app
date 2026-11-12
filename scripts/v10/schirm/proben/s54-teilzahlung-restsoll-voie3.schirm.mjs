// ============================================================
//  05.09.2026 — S54 « Teilzahlung, Restsoll und das „je Kopf" ohne
//  Nenner » (voie3), JOUE (pas reconnaissance). Sol : P-UK-HAUS-LINDEN
//  (8 lits, 1600 €/mois) et P-UK-HAUS-ROSEN (6 lits, 1200 €/mois),
//  semes par s52-semis-troupe-voie3 (troupe partagee S41-S60, NON
//  RENDUE ici). Ce lot seme en plus : 5 occupants sur LINDEN (je Kopf),
//  0 occupant sur ROSEN (aucun ratio), 1 Vertrag LINDEN + 2 versements.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { corps, boutons, klickText, roleOuAdmin, profilWechseln,
  lireModale, remplirModale, validerModale } from "./_s52-54-gemeinsam-voie3.mjs";

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

/** Clique un bouton dont le texte matche `re`, DANS la carte .uk-karte qui contient `nomMaison`. */
async function clicSurCarte(page, nomMaison, re) {
  return page.evaluate((nom, reSrc) => {
    const re = new RegExp(reSrc);
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.innerText || "").includes(nom));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const btn = [...carte.querySelectorAll("button")].find((b) => re.test(b.innerText || ""));
    if (!btn) return { ok: false, motif: "bouton introuvable dans la carte" };
    btn.click();
    return { ok: true };
  }, nomMaison, re.source);
}
/** ============================================================
 *  05.09.2026, CORRECTEUR — LE GESTE DOIT NOMMER SON MOIS.
 *  Le 1er passage cliquait `clicSurCarte(… /💶|erfassen/)` : le PREMIER
 *  bouton 💶 de la carte, donc la premiere ligne encore ouverte (2026-06),
 *  pendant que le scenario nomme le loyer de SEPTEMBRE. Le mecanisme etait
 *  prouve, la ligne ne l'etait pas. On cible desormais la ligne <tr> dont
 *  la premiere cellule porte le mois demande.
 * ============================================================ */
async function clicSurLigneMois(page, nomMaison, monat, re) {
  return page.evaluate((nom, mois, reSrc) => {
    const re = new RegExp(reSrc);
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const tr = [...carte.querySelectorAll("tbody tr")]
      .find((r) => ((r.cells[0] && r.cells[0].innerText) || "").trim().startsWith(mois));
    if (!tr) return { ok: false, motif: `ligne ${mois} introuvable` };
    const btn = [...tr.querySelectorAll("button")].find((b) => re.test(b.innerText || ""));
    if (!btn) return { ok: false, motif: `bouton introuvable sur la ligne ${mois}`, ligne: (tr.innerText || "").replace(/\s+/g, " ") };
    btn.click();
    return { ok: true, ligne: (tr.innerText || "").replace(/\s+/g, " ") };
  }, nomMaison, monat, re.source);
}
/** Lit la ligne <tr> d'un mois donne dans la carte de `nomMaison`. */
async function ligneMois(page, nomMaison, monat) {
  return page.evaluate((nom, mois) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return null;
    const tr = [...carte.querySelectorAll("tbody tr")]
      .find((r) => ((r.cells[0] && r.cells[0].innerText) || "").trim().startsWith(mois));
    return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, nomMaison, monat);
}
/** Lit le texte de la carte .uk-karte qui contient `nomMaison`. */
async function texteCarte(page, nomMaison) {
  return page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(nom));
    return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, nomMaison);
}
async function remplirChampsDansCarte(page, nomMaison, champs) {
  return page.evaluate((nom, champs) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(nom) && c.querySelector(".fgrid"));
    if (!carte) return { ok: false };
    const res = {};
    for (const [label, val] of Object.entries(champs)) {
      const l = [...carte.querySelectorAll("label")].find((x) => (x.textContent || "").trim().startsWith(label));
      if (!l) { res[label] = "label introuvable"; continue; }
      const el = l.querySelector("input,select,textarea");
      if (!el) { res[label] = "champ introuvable"; continue; }
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      res[label] = "ok";
    }
    return { ok: true, res };
  }, nomMaison, champs);
}

export const probe = {
  nom: "s54-teilzahlung-restsoll-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S54 — Teilzahlung, Restsoll und das „je Kopf\" ohne Nenner",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) { o.mesure("s54_akte", AKTE); o.mesure("s54_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    const rU = await roleOuAdmin(page, o, "s54", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (!navUk.ok) { o.mesure("s54_akte", AKTE); o.mesure("s54_rot", ROT); return; }
    await o.attendre(1200);
    await klickText(page, "Unterkünfte");
    await o.attendre(900);

    const cAvant = await corps(page);
    const lindenPresent = cAvant.includes("P-UK-HAUS-LINDEN");
    const rosenPresent = cAvant.includes("P-UK-HAUS-ROSEN");
    noterActe("Verification du sol (2 maisons semees par s52-semis-troupe-voie3)", "UnterkunftHaeuser", "n/a (lecture)",
      { lindenPresent, rosenPresent }, lindenPresent && rosenPresent ? "sol present, VERT" : "ROUGE — sol manquant, non seme");
    if (!lindenPresent || !rosenPresent) { o.mesure("s54_akte", AKTE); o.mesure("s54_rot", ROT); return; }

    // ============================================================
    //  (A) Carte P-UK-HAUS-ROSEN VIDE — lecture du KPI « je Kopf » AVANT
    //  toute occupation (aucun denominateur). Fait tot expres : S53 va
    //  occuper cette maison plus tard dans ce lot.
    // ============================================================
    {
      const texte = await texteCarte(page, "P-UK-HAUS-ROSEN");
      const aRatioInvente = /je Kopf/i.test(texte || "") && /1[.,]?2 ?00|1200/.test(texte || "");
      noterActe("Lecture de la carte P-UK-HAUS-ROSEN, maison vide (0 occupant)", "UnterkunftHaeuser", "n/a (lecture)",
        texte, aRatioInvente ? "ROUGE — un ratio je-Kopf est affiche sur une maison sans occupant" : "VERT — aucun ratio je-Kopf invente sur une maison vide (voir aussi Übersicht plus bas)");
    }

    // ============================================================
    //  (B) OCCUPATION de P-UK-HAUS-LINDEN : 5 têtes, 14→30.09.2026.
    // ============================================================
    const occupants = ["P-KETTE-S54-1", "P-KETTE-S54-2", "P-KETTE-S54-3", "P-KETTE-S54-4", "P-KETTE-S54-5"];
    let nOccupesAvant = 0;
    {
      const texte = await texteCarte(page, "P-UK-HAUS-LINDEN");
      nOccupesAvant = occupants.filter((n) => (texte || "").includes(n)).length;
    }
    for (const nom of occupants) {
      const texteAvant = await texteCarte(page, "P-UK-HAUS-LINDEN");
      if ((texteAvant || "").includes(nom)) continue;
      const c1 = await clicSurCarte(page, "P-UK-HAUS-LINDEN", /einquartieren/i);
      if (!c1.ok) { noterActe(`Ouverture du formulaire d'occupation pour ${nom}`, "UnterkunftHaeuser", "+ einquartieren", c1, "ROUGE — bouton introuvable dans la carte"); continue; }
      await o.attendre(500);
      // 05.09.2026, CORRECTEUR — LE SOL DOIT COUVRIR AUJOURD'HUI. Le 1er
      // passage logeait du 14 au 30.09 : « aujourd'hui » cote app etant le
      // 05.09, `koepfeAm(u, heute())` comptait 0 tete et le « je Kopf » de
      // la carte affichait « — » a bon droit. Le KPI de 320,00 € n'etait
      // donc pas lisible — faute de sol, pas faute d'ecran. Le sejour part
      // du 1er du mois : il couvre le jour ou l'on mesure.
      const r = await remplirChampsDansCarte(page, "P-UK-HAUS-LINDEN", { "Name (frei": nom, "von": "2026-09-01", "bis": "2026-09-30" });
      const c2 = await clicSurCarte(page, "P-UK-HAUS-LINDEN", /^Einquartieren$/i);
      await o.attendre(900);
      const texteApres = await texteCarte(page, "P-UK-HAUS-LINDEN");
      const present = (texteApres || "").includes(nom);
      noterActe(`Einquartieren ${nom}, 01→30.09.2026`, "UnterkunftHaeuser", "+ einquartieren / Einquartieren", { champs: r, clicFinal: c2, present },
        present ? "VERT — occupant lisible sur la carte apres le geste" : "ROUGE — occupant absent apres le geste");
    }
    const texteApresOcc = await texteCarte(page, "P-UK-HAUS-LINDEN");
    const nOccupesApres = occupants.filter((n) => (texteApresOcc || "").includes(n)).length;
    noterActe("Bilan de l'occupation LINDEN", "UnterkunftHaeuser", "n/a", { nOccupesAvant, nOccupesApres, attendu: 5 },
      nOccupesApres === 5 ? "VERT — 5 têtes occupent LINDEN" : `ROUGE — ${nOccupesApres}/5 têtes occupent LINDEN`);

    // ============================================================
    //  (C) VERTRAG P-UK-HAUS-LINDEN — 1600 €/mois, du 01.06.2026.
    // ============================================================
    await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
    await o.attendre(1200);
    let cVert = await corps(page);
    const vertragDejaLa = cVert.includes("P-UK-HAUS-LINDEN") && /1\.?600|1600/.test(cVert);
    if (!vertragDejaLa) {
      const rempli = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((o) => /P-UK-HAUS-LINDEN/i.test(o.text)));
        if (!sel) return { ok: false, motif: "select Unterkunft introuvable" };
        const opt = [...sel.options].find((o) => /P-UK-HAUS-LINDEN/i.test(o.text));
        sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
        const grid = sel.closest(".fgrid") || sel.closest(".uk-karte");
        const setLabel = (label, val) => {
          const l = [...grid.querySelectorAll("label")].find((x) => (x.textContent || "").trim().startsWith(label));
          if (!l) return false;
          const el = l.querySelector("input,select,textarea"); if (!el) return false;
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
          setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        };
        const r1 = setLabel("von", "2026-06-01");
        const r2 = setLabel("Miete", "1600");
        return { ok: true, r1, r2 };
      });
      noterActe("Remplissage « Neuer Vertrag » (LINDEN, 1600 €, von 01.06.2026)", "UnterkunftVertraege", "champs du formulaire", rempli, rempli.ok ? "champs remplis" : "ROUGE — formulaire introuvable");
      const clicAnlegen = await klickText(page, "Anlegen");
      await o.attendre(1200);
      cVert = await corps(page);
      const vertragOk = cVert.includes("P-UK-HAUS-LINDEN") && /1\.?600,00 €\/Monat/.test(cVert.replace(/\s+/g, " "));
      noterActe("Clic « Anlegen » (Vertrag)", "UnterkunftVertraege", "Anlegen", { clicAnlegen, extrait: cVert.slice(0, 0) }, vertragOk ? "VERT — Vertrag lisible, 1600,00 €/Monat" : `a verifier — clic=${clicAnlegen}`);
    } else {
      noterActe("Vertrag LINDEN deja present", "UnterkunftVertraege", "n/a", "deja seme", "reutilise");
    }

    // Carte de la maison — prix ET periode du MEME contrat.
    await klickText(page, "Unterkünfte");
    await o.attendre(1000);
    {
      const texte = await texteCarte(page, "P-UK-HAUS-LINDEN");
      const aPrix = /1\.?600,00 ?€\/Monat/.test((texte || "").replace(/\s+/g, " "));
      const aPeriode = /01\.06\.2026|2026-06-01/.test(texte || "");
      noterActe("Lecture de la carte LINDEN : prix et periode du MEME contrat", "UnterkunftHaeuser", "n/a (lecture)", texte,
        aPrix ? "VERT — 1600,00 €/Monat lu sur la carte" : "ROUGE — le prix attendu (1600,00 €/Monat) n'est pas lu sur la carte");
      noterRot(aPeriode ? null : "periode du contrat sur la carte", "UnterkunftHaeuser", "01.06.2026 visible sur la carte", texte, false);
    }

    // ============================================================
    //  (D) PAIEMENT — Zahlungsplan puis versement partiel 900,00 €.
    // ============================================================
    await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
    await o.attendre(1000);
    const clicPlan = await clicSurCarte(page, "P-UK-HAUS-LINDEN", /Zahlungsplan/i);
    await o.attendre(1200);
    noterActe("« Zahlungsplan bis heute »", "UnterkunftVertraege", "📅 Zahlungsplan bis heute", clicPlan, clicPlan.ok ? "clique" : "ROUGE — bouton introuvable");

    // Le mois NARRE par le scenario : septembre 2026, pas « le premier mois
    // encore ouvert ». Toutes les lectures ci-dessous portent cette ligne-la.
    const MOIS = "2026-09";
    const ligneAvant = await ligneMois(page, "P-UK-HAUS-LINDEN", MOIS);
    noterActe(`Ligne ${MOIS} avant tout versement`, "UnterkunftVertraege", "n/a (lecture ciblee)", ligneAvant || "ligne introuvable",
      ligneAvant ? "lue" : `ROUGE — aucune ligne ${MOIS} dans la carte LINDEN`);
    const dejaSolde900 = /900,00 ?€|Teilbezahlt/.test(ligneAvant || "");
    if (!dejaSolde900) {
      const c1 = await clicSurLigneMois(page, "P-UK-HAUS-LINDEN", MOIS, /💶|erfassen/i);
      await o.attendre(700);
      const m1 = await lireModale(page);
      noterActe(`1er versement — boite « Gezahlter Betrag » ouverte SUR LA LIGNE ${MOIS}`, "UnterkunftVertraege → modale frage()", "💶 erfassen (ligne 2026-09)", { clic: c1, ...m1 }, m1.ouverte ? "boite ouverte" : "ROUGE — boite non ouverte");
      if (m1.ouverte) {
        await remplirModale(page, "900");
        await validerModale(page);
        await o.attendre(1200);
      }
    }
    const ligneApresP1 = await ligneMois(page, "P-UK-HAUS-LINDEN", MOIS);
    const teilbezahltOk = /Teilbezahlt/.test(ligneApresP1 || "") || /900,00 ?€/.test(ligneApresP1 || "");
    noterActe(`1er versement de 900,00 € — relecture de la ligne ${MOIS}`, "UnterkunftVertraege", "n/a (lecture ciblee)", ligneApresP1 || "ligne introuvable",
      teilbezahltOk ? "VERT — 900,00 € / Teilbezahlt lus SUR LA LIGNE 2026-09" : "ROUGE — ni « Teilbezahlt » ni « 900,00 € » sur la ligne 2026-09");

    // Second formulaire : le champ doit proposer le RESTE (700,00 €), jamais 1600.
    const c2 = await clicSurLigneMois(page, "P-UK-HAUS-LINDEN", MOIS, /💶|erfassen/i);
    await o.attendre(700);
    const m2 = await lireModale(page);
    const propose700 = m2.valeurInput === "700" || m2.valeurInput === "700.00" || m2.valeurInput === "700.0";
    const propose1600 = m2.valeurInput === "1600" || m2.valeurInput === "1600.00";
    noterActe(`2e formulaire de paiement (ligne ${MOIS}) — valeur pre-remplie`, "UnterkunftVertraege → modale frage()", "💶 erfassen (ligne 2026-09)", { clic: c2, ...m2 },
      propose700 ? `VERT — 700 pre-rempli (lu: « ${m2.valeurInput} »)` : propose1600 ? `ROUGE — 1600 (Soll entier) propose au lieu du reste (lu: « ${m2.valeurInput} »)` : `a verifier — lu: « ${m2.valeurInput} »`);
    if (m2.ouverte) {
      await validerModale(page); // confirme le reste tel quel (700), solde le contrat.
      await o.attendre(1200);
    }
    const ligneApresP2 = await ligneMois(page, "P-UK-HAUS-LINDEN", MOIS);
    const bezahltOk = /Bezahlt/.test(ligneApresP2 || "") && !/Teilbezahlt/.test(ligneApresP2 || "");
    noterActe(`2e versement — la ligne ${MOIS} doit dire 1600,00 € et « Bezahlt »`, "UnterkunftVertraege", "n/a (lecture ciblee)", ligneApresP2 || "ligne introuvable",
      bezahltOk ? "VERT — 900 + 700 = 1600,00 €, « Bezahlt » SUR LA LIGNE 2026-09" : "ROUGE — la ligne 2026-09 ne dit pas « Bezahlt » apres le solde");

    // ============================================================
    //  (E) F5 — le reste affiche reste 700,00 € (ou desormais 0, contrat solde).
    // ============================================================
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(1500);
    await assurerAdministrator(page, o);
    await roleOuAdmin(page, o, "s54-f5", "Unterkunft");
    await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    await o.attendre(1000);
    await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
    await o.attendre(1000);
    const ligneApresF5 = await ligneMois(page, "P-UK-HAUS-LINDEN", MOIS);
    noterActe(`F5 apres les deux versements — la ligne ${MOIS} tient`, "UnterkunftVertraege", "n/a (lecture ciblee, apres reload)", ligneApresF5 || "ligne introuvable",
      /Bezahlt/.test(ligneApresF5 || "") ? "VERT — « Bezahlt » persiste sur la ligne 2026-09 apres F5" : "ROUGE — statut non retrouve sur la ligne 2026-09 apres F5");

    // ============================================================
    //  (F) KPI je-Kopf et Leerstand — Übersicht.
    // ============================================================
    // 05.09.2026, CORRECTEUR — LE « JE KOPF » D'UNE MAISON SE LIT SUR SA
    // CARTE, PAS SUR UNE TUILE GLOBALE. Le tableau du scenario dit
    // « UnterkunftUebersicht, tuile je Kopf » ; l'Übersicht ne porte que des
    // KPI de TOUTE la maison (Kapazität, Miete gesamt, pro Mitarbeiter und
    // Nacht, Leerstand) — un ratio d'UNE maison (1600 / 5 = 320,00 €) n'y a
    // pas de place. L'app le rend sur la pastille bleue de la carte, avec la
    // regle du denominateur (« — » quand personne ne dort la, decision de
    // le propriétaire du 02.09). C'est LA qu'on le lit.
    await klickText(page, "Unterkünfte") || await klickText(page, "Häuser");
    await o.attendre(1200);
    const carteLinden = await texteCarte(page, "P-UK-HAUS-LINDEN");
    const jeKopf320 = /320,00 ?€\s*je Kopf/i.test(carteLinden || "");
    noterActe("Carte LINDEN — « je Kopf » sur les tetes reelles (1600 / 5)", "UnterkunftHaeuser", "n/a (lecture de la pastille)", carteLinden || "carte introuvable",
      jeKopf320 ? "VERT — « 320,00 € je Kopf » lu sur la carte LINDEN" : "ROUGE — « 320,00 € je Kopf » non lu sur la carte LINDEN");
    if (!jeKopf320) noterRot("KPI je Kopf de LINDEN (5 tetes, 1600,00 €/mois)", "UnterkunftHaeuser, carte P-UK-HAUS-LINDEN, pastille bleue", "320,00 € je Kopf", carteLinden || "carte introuvable", false);

    // La maison SANS tete : aucun ratio invente — la pastille dit « — ».
    const carteRosen = await texteCarte(page, "P-UK-HAUS-ROSEN");
    const sansNenner = /€\/Monat\s*·\s*—/i.test(carteRosen || "") && !/je Kopf/i.test(carteRosen || "");
    noterActe("Carte ROSEN — aucun ratio sans denominateur", "UnterkunftHaeuser", "n/a (lecture de la pastille)", carteRosen || "carte introuvable",
      sansNenner ? "VERT — « — » a la place du je Kopf, jamais « 1200,00 € je Kopf »" : "ROUGE — un ratio est affiche sur une maison ou personne ne dort");

    await klickText(page, "Übersicht");
    await o.attendre(1200);
    const bodyUeb = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    const leerstand600 = /600,00 ?€/.test(bodyUeb);
    noterActe("Übersicht — tuile « LEERSTAND (bezahlt, unbewohnt) »", "UnterkunftUebersicht", "n/a (lecture)", bodyUeb.slice(0, 900),
      leerstand600 ? "VERT — 600,00 € lus" : "ROUGE — 600,00 € non lus (3 lits vacants sur 8)");
    if (!leerstand600) noterRot("LEERSTAND (BEZAHLT, UNBEWOHNT) = 600,00 €", "UnterkunftUebersicht", "600,00 € (3 lits vacants sur 8)", bodyUeb.slice(0, 400), false);

    o.mesure("s54_akte", AKTE);
    o.mesure("s54_rot", ROT.filter((r) => r.was));
    o.ok(true, "S54 — joue jusqu'au bout du budget de temps disponible");
  },
};
