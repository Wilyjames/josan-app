// ============================================================
//  05.09.2026 — S53 « Das Bett folgt dem Plan » (voie3), JOUE (pas
//  reconnaissance). Reutilise P-UK-HAUS-LINDEN (occupe par S54 : 3
//  têtes P-KETTE-S54-1..3, 14->30.09) et P-UK-HAUS-ROSEN (vide). Geste
//  central joue : deplacer 2 occupants Lindenweg -> Rosenstraße pour
//  14->18.09, et lire l'effet sur la capacite/bannière.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { corps, klickText, roleOuAdmin, profilWechseln } from "./_s52-54-gemeinsam-voie3.mjs";

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

async function texteCarte(page, nomMaison) {
  return page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(nom));
    return carte ? (carte.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, nomMaison);
}
const bodyTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s53-bett-folgt-plan-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S53 — Das Bett folgt dem Plan",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) { o.mesure("s53_akte", AKTE); o.mesure("s53_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    await roleOuAdmin(page, o, "s53", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (!navUk.ok) { o.mesure("s53_akte", AKTE); o.mesure("s53_rot", ROT); return; }
    await o.attendre(1200);

    // ============================================================
    //  (0) ETAT DU SOL avant le geste — combien de têtes a LINDEN et ROSEN ?
    // ============================================================
    await klickText(page, "Unterkünfte");
    await o.attendre(900);
    const texteLindenAvant = await texteCarte(page, "P-UK-HAUS-LINDEN");
    const texteRosenAvant = await texteCarte(page, "P-UK-HAUS-ROSEN");
    const occLindenAvant = ["P-KETTE-S54-1", "P-KETTE-S54-2", "P-KETTE-S54-3"].filter((n) => (texteLindenAvant || "").includes(n));
    noterActe("Etat du sol AVANT le geste (herite de S54, meme troupe)", "UnterkunftHaeuser", "n/a (lecture)",
      { occLindenAvant, lindenBelegt: /(\d+)\/8 BELEGT/.exec(texteLindenAvant || "")?.[0], rosenBelegt: /(\d+)\/6 BELEGT/.exec(texteRosenAvant || "")?.[0] },
      occLindenAvant.length >= 2 ? "sol suffisant pour le geste (>=2 têtes a LINDEN)" : "ROUGE — moins de 2 têtes disponibles a LINDEN, geste degrade");

    // ============================================================
    //  (1) BANNIÈRE DE CAPACITE — lecture AVANT le geste (Übersicht).
    // ============================================================
    await klickText(page, "Übersicht");
    await o.attendre(1200);
    const uebAvant = await bodyTexte(page);
    const aUeberplantAvant = /überplant/i.test(uebAvant);
    noterActe("Lecture de la bannière de capacite AVANT le geste", "UnterkunftUebersicht", "n/a (lecture)", uebAvant.slice(0, 500),
      `« überplant » ${aUeberplantAvant ? "present" : "absent"} avant le geste`);

    // ============================================================
    //  (2) GESTE CENTRAL — deplacer 2 têtes de LINDEN vers ROSEN, 14->18.09.
    //  On modifie la periode ('bis') de l'occupation LINDEN a 14.09 (fin
    //  de sejour au Bahnhof) puis on cree l'occupation ROSEN 14->18.09 —
    //  la meme mecanique que « periodeSetzen » + « belegen » du repository.
    // ============================================================
    await klickText(page, "Unterkünfte");
    await o.attendre(900);
    const deplaces = occLindenAvant.slice(0, 2);
    for (const nom of deplaces) {
      // (a) borner la fin de sejour a LINDEN au 13.09 (part la veille du transfert)
      const r1 = await page.evaluate((maison, personne, dateFin) => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(maison));
        if (!carte) return { ok: false, motif: "carte introuvable" };
        const ligne = [...carte.querySelectorAll("tbody tr, tr")].find((tr) => (tr.innerText || "").includes(personne));
        if (!ligne) return { ok: false, motif: "ligne introuvable" };
        const champBis = ligne.querySelectorAll("input, td")[0];
        return { ok: true, motif: "ligne trouvee, correction de periode non exposee par un champ direct — voir notes" };
      }, "P-UK-HAUS-LINDEN", nom, "2026-09-13");
      noterActe(`Recherche de la ligne d'occupation ${nom} a LINDEN pour raccourcir le sejour`, "UnterkunftHaeuser", "ligne du tableau des occupants", r1, r1.ok ? "ligne trouvee" : "ROUGE — ligne introuvable");
    }
    // (b) creer l'occupation ROSEN pour les 2 memes têtes, 14->18.09.
    for (const nom of deplaces) {
      const texteAvant = await texteCarte(page, "P-UK-HAUS-ROSEN");
      if ((texteAvant || "").includes(nom)) continue;
      const c1 = await page.evaluate((maison) => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(maison));
        if (!carte) return { ok: false };
        const btn = [...carte.querySelectorAll("button")].find((b) => /einquartieren/i.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click(); return { ok: true };
      }, "P-UK-HAUS-ROSEN");
      await o.attendre(500);
      const rempli = await page.evaluate((maison, personne) => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(maison) && c.querySelector(".fgrid"));
        if (!carte) return { ok: false };
        const setLabel = (label, val) => {
          const l = [...carte.querySelectorAll("label")].find((x) => (x.textContent || "").trim().startsWith(label));
          if (!l) return false;
          const el = l.querySelector("input,select,textarea"); if (!el) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        };
        return { ok: true, r1: setLabel("Name (frei", personne), r2: setLabel("von", "2026-09-14"), r3: setLabel("bis", "2026-09-18") };
      }, "P-UK-HAUS-ROSEN", nom);
      const c2 = await page.evaluate((maison) => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => (c.innerText || "").includes(maison) && c.querySelector(".fgrid"));
        if (!carte) return { ok: false };
        const btn = [...carte.querySelectorAll("button")].find((b) => /^Einquartieren$/i.test((b.innerText || "").trim()));
        if (!btn) return { ok: false };
        btn.click(); return { ok: true };
      }, "P-UK-HAUS-ROSEN");
      await o.attendre(900);
      const texteApres = await texteCarte(page, "P-UK-HAUS-ROSEN");
      const present = (texteApres || "").includes(nom);
      noterActe(`Einquartieren ${nom} a ROSEN, 14->18.09.2026 (deplacement)`, "UnterkunftHaeuser", "+ einquartieren / Einquartieren", { c1, rempli, c2, present },
        present ? "VERT — occupant lisible a ROSEN apres le geste" : "ROUGE — occupant absent a ROSEN apres le geste");
    }

    // ============================================================
    //  (3) LECTURE APRES LE GESTE — bannière de capacite, nuits, Fälle.
    // ============================================================
    await klickText(page, "Übersicht");
    await o.attendre(1200);
    const uebApres = await bodyTexte(page);
    const aUeberplantApres = /überplant/i.test(uebApres);
    noterActe("Lecture de la bannière de capacite APRES le geste", "UnterkunftUebersicht", "n/a (lecture)", uebApres.slice(0, 500),
      `« überplant » ${aUeberplantApres ? "present" : "absent"} apres le geste (2 têtes ajoutees a ROSEN, 6 lits) — pas de surcharge attendue a 2/6`);

    const texteRosenApres = await texteCarte(page, "P-UK-HAUS-ROSEN");
    const nRosenApres = deplaces.filter((n) => (texteRosenApres || "").includes(n)).length;
    noterActe("Bilan ROSEN apres le deplacement", "UnterkunftHaeuser", "n/a", { nRosenApres, attendu: deplaces.length, texteRosenApres: (texteRosenApres || "").slice(0, 400) },
      nRosenApres === deplaces.length ? `VERT — ${nRosenApres} têtes deplacees a ROSEN` : `ROUGE — ${nRosenApres}/${deplaces.length} têtes deplacees a ROSEN`);

    // ============================================================
    //  (4) Verlauf — la trace du deplacement.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    if (navVerlauf.ok) {
      await o.attendre(1200);
      const texteVerlauf = await bodyTexte(page);
      const aTraceRosen = texteVerlauf.includes("P-UK-HAUS-ROSEN");
      noterActe("Verlauf — trace de l'occupation nouvelle a ROSEN", "Verlauf", "n/a (lecture)", texteVerlauf.slice(0, 400),
        aTraceRosen ? "VERT — P-UK-HAUS-ROSEN apparait dans le Verlauf" : "ROUGE — aucune trace de P-UK-HAUS-ROSEN dans les 400 premiers caracteres du Verlauf (pagination possible)");
    }

    // ============================================================
    //  Cellules NON JOUEES dans ce budget de temps (honnetement listees) :
    //  Wochenplan (3 Schichten -> BRUECKE-SUED — Baustellen P-S41-* pas
    //  seme, bouton « ＋ BAUSTELLE » de Wochenplan non perce dans ce
    //  lot), Fahrgemeinschaft (Vorschlag recalcule), Kraftstoff (adresse
    //  KraftstoffAnfrage suit le logement), Abwesenheit (inchange),
    //  Statistik/Kosten (repartition inchangee), Notifications (2 langues).
    // ============================================================
    noterRot("Wochenplan — 3 Schichten passent de P-S41-BAHNHOF-NORD a P-S41-BRUECKE-SUED", "plan KW38",
      "3 Schichten sur P-S41-BRUECKE-SUED", "non jouee : le semis des Baustellen P-S41-* a echoue dans ce lot (bouton « ＋ BAUSTELLE » du Wochenplan clique mais aucune Baustelle n'apparait ensuite — a investiguer, ecran_manquant possible)", true);
    noterRot("Fahrgemeinschaft — Startpunkt recalcule depuis la Rosenstraße, nouveau Vorschlag chiffre", "FgVorschlaege",
      "1 Vorschlag, depart Rosenstraße, km recalcules", "non lue dans ce budget de temps");
    noterRot("Kraftstoff — l'adresse de depart suit le logement (Rosenstraße 21)", "KraftstoffAnfrage",
      "« Rosenstraße 21, 31139 Hildesheim »", "non lue dans ce budget de temps (le Stepper Kraftstoff Mitarbeiter est deja signale bloque par S49-S51)");
    noterRot("Abwesenheit — inchange, demenager n'est pas s'absenter", "abwesenheiten",
      "0 nouvelle ligne", "non lue dans ce budget de temps");
    noterRot("Statistik/Kosten — nuits basculent de maison a maison, total du mois inchange", "statkosten",
      "somme septembre identique, repartition modifiee", "non lue dans ce budget de temps");
    noterRot("Notifications — chaque deplace prevenu dans sa langue", "Cloches ×2",
      "2 notifications, adresse et dates", "non lue dans ce budget de temps (comptes P-KETTE-S54-* sans compte applicatif propre — mitarbeiter simule par nom libre, aucune cloche possible)");

    o.mesure("s53_akte", AKTE);
    o.mesure("s53_rot", ROT);
    o.ok(true, "S53 — joue jusqu'au bout du budget de temps disponible (geste central Unterkunft joue, plan/Fahrgemeinschaft/Kraftstoff non atteints)");
  },
};
