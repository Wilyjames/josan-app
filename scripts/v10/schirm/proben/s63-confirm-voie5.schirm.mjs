// ============================================================
//  05.09.2026 — voie5 · PASSAGE DE CONFIRMATION S63.
//  Le rendu ROUGE du 05.09 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/
//  63.json) n'etait PAS un defaut de l'app (63.fix.json, notes du
//  correcteur) : le garde documentaire dur (darfEingeplantWerden) est
//  correct — ce qui manquait au mesureur, c'est le SEMIS des six
//  documents Pflicht (Bahnarztuntersuchung, Ausbildungs- & FIT-Zertifikat,
//  Aufenthaltstitel, Arbeitserlaubnis, Prüfungsschein, Psychologische
//  Untersuchung) pour Ionuț Marinescu et Ayşe Demir. Ce fichier seme ce
//  dossier PAR LA PORTE DU DEPOT (state:verwaltung.maDokumente, meme cle
//  que verwaltungRepository.dokumentSpeichern + dokumentPruefen ecrivent),
//  puis REJOUE exactement le geste de 63.json : creation/verification de
//  la troupe et de la Baustelle P-4103, mise en equipe, fermeture de la
//  Kontrolle (Ionuț abwesend, Ayşe anwesend), et lecture des cellules du
//  tableau d'impact.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 400));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

function setVal(page, sel, val) {
  return page.evaluate((s, v) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, sel, val);
}

async function creerMitarbeiter(page, o, nom, langue) {
  const boutons = await boutonsLire(page);
  const boutonNeu = boutons.find((b) => /^\+\s*mitarbeiter$/i.test(b));
  if (!boutonNeu) return { ok: false, grund: "bouton + Mitarbeiter introuvable", boutons: boutons.slice(-20) };
  await klickText(page, boutonNeu);
  await o.attendre(1200);
  const r = await page.evaluate((nomV, langueV) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
    const champ = candidats[candidats.length - 1];
    if (!champ) return { ok: false, grund: "aucune ligne « Neuer Mitarbeiter » apres le clic" };
    setter.call(champ, nomV);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    const ligne = champ.closest("tr");
    const selLangue = ligne && [...ligne.querySelectorAll("select")]
      .find((s) => [...s.options].some((op) => new RegExp(`^${langueV}$`, "i").test(op.value || op.textContent.trim())));
    let langueMise = null;
    if (selLangue) {
      const opt = [...selLangue.options].find((op) => (op.value || "").toLowerCase() === langueV.toLowerCase());
      if (opt) { selLangue.value = opt.value; selLangue.dispatchEvent(new Event("change", { bubbles: true })); langueMise = opt.value; }
    }
    return { ok: true, langueMise, colonneSpracheVue: !!selLangue };
  }, nom, langue);
  await o.attendre(1500);
  return r;
}

// Les six noms EXACTS lus dans le bandeau rouge du 05.09
// (63.json, akte #4) : « ... kann nicht eingeplant werden — Bahnarztuntersuchung
// (fehlt), Ausbildungs- & FIT-Zertifikat (fehlt), Aufenthaltstitel (fehlt),
// Arbeitserlaubnis (fehlt), Prüfungsschein (fehlt), Psychologische
// Untersuchung (fehlt) ».
// 05.09 (second pass) — les noms EXACTS (tirets Unicode compris) ne
// matchaient pas tous : deux des six ("Bahnarztuntersuchung",
// "Ausbildungs- & FIT-Zertifikat") sont restes introuvables a la premiere
// tentative. On matche desormais par SOUS-CHAINE (case-insensible) sur un
// fragment stable de chaque nom, jamais la chaine entiere.
const PFLICHT_DOK_FRAGMENTS = [
  /bahnarzt/i,
  /fit.?zertifikat|ausbildung/i,
  /aufenthaltstitel/i,
  /arbeitserlaubnis/i,
  /pr[uü]fungsschein/i,
  /psycholog/i,
];

/** Seme (par la porte du depot, state:verwaltung.maDokumente — la meme cle
 *  que verwaltungRepository.dokumentSpeichern/dokumentPruefen ecrivent) les
 *  six documents Pflicht d'un Mitarbeiter nomme, geprueft et valables un an.
 *  N'ecrit RIEN si le dossier est deja complet (idempotent — plusieurs
 *  scenarios de ce lot partagent la meme troupe). */
async function semerDossierPflicht(page, o, nomMa, prefixe) {
  const avant = await page.evaluate(async () => {
    const repV = await window.storage.get("state:verwaltung");
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten");
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    return { v, s };
  });
  const ma = (avant.s.mitarbeiter || []).find((m) => m.name === nomMa);
  if (!ma) return { ok: false, grund: `Mitarbeiter « ${nomMa} » introuvable dans app:stammdaten` };
  const catalogue = avant.v.dokumentTypen || [];
  const typesTrouves = PFLICHT_DOK_FRAGMENTS.map((rx) => catalogue.find((t) => rx.test(t.name || "")));
  const typesManquants = PFLICHT_DOK_FRAGMENTS.filter((rx, i) => !typesTrouves[i]).map((rx) => String(rx));
  if (typesManquants.length) return { ok: false, grund: `Dokumenttypen introuvables au catalogue : ${typesManquants.join(", ")}`, catalogueNoms: catalogue.map((t) => t.name) };

  const inTagen = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const existants = (avant.v.maDokumente || []).filter((d) => d.mitarbeiterId === ma.id && !d.deletedAt);
  const jetzt = new Date().toISOString();
  const dejaCouverts = [];
  const neus = [];
  for (const t of typesTrouves) {
    const valide = existants.find((d) => d.typId === t.id && d.pruefung && d.pruefung.status === "geprueft"
      && (!d.ablaufAm || d.ablaufAm >= inTagen(0)));
    if (valide) { dejaCouverts.push(t.name); continue; }
    neus.push({
      id: `${prefixe}-${t.id}`, mitarbeiterId: ma.id, typId: t.id,
      ausgestelltAm: inTagen(-30), ablaufAm: inTagen(400), notiz: "P-KETTE — sol semé pour la mesure (voie5, confirmation S63)",
      deletedAt: null, createdAt: jetzt,
      pruefung: { status: "geprueft", wer: "P-KETTE-Mesureur (voie5)", am: jetzt, notiz: null },
    });
  }
  if (neus.length) {
    await page.evaluate(async (neusV, key) => {
      const rep = await window.storage.get(key);
      const cur = rep && rep.value ? JSON.parse(rep.value) : {};
      const maDokumente = [...(cur.maDokumente || []), ...neusV];
      await window.storage.set(key, JSON.stringify({ ...cur, maDokumente }));
    }, neus, "state:verwaltung");
  }
  await o.attendre(600);
  return { ok: true, maId: ma.id, poses: neus.map((d) => d.typId), dejaCouverts };
}

export const probe = {
  nom: "s63-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S63 (voie5, PASSAGE DE CONFIRMATION apres 63.fix.json)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S63 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S63 : role Administrator actif au depart");

    // ---- (0) Stammdaten : la troupe existe-t-elle deja (semis partage, non rendu) ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S63 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);
    let c = await corps(page);
    const avant = { ionut: c.includes("Ionuț Marinescu"), ayse: c.includes("Ayşe Demir") };
    o.mesure("s63_troupe_avant", avant);
    if (!avant.ionut) { const r1 = await creerMitarbeiter(page, o, "Ionuț Marinescu", "ro"); o.mesure("s63_creation_ionut", r1); }
    if (!avant.ayse) { const r2 = await creerMitarbeiter(page, o, "Ayşe Demir", "tr"); o.mesure("s63_creation_ayse", r2); }
    await o.attendre(1000);
    const c2 = await corps(page);
    const apresCreation = { ionut: c2.includes("Ionuț Marinescu"), ayse: c2.includes("Ayşe Demir") };
    o.mesure("s63_troupe_apres_creation", apresCreation);
    o.ok(apresCreation.ionut && apresCreation.ayse, `S63 : les deux hommes figurent dans Stammdaten (${JSON.stringify(apresCreation)})`);

    // ---- (0b) LE SOL QUI MANQUAIT AU 05.09 : semer les six documents Pflicht,
    //          geprueft et valables — PAR LA PORTE DU DEPOT.
    const dossierIonut = await semerDossierPflicht(page, o, "Ionuț Marinescu", "md-p-kette-s63-ionut");
    o.mesure("s63_dossier_ionut", dossierIonut);
    o.ok(dossierIonut.ok, `S63 : dossier Pflicht d'Ionuț seme/complete (${dossierIonut.ok ? `${dossierIonut.poses.length} poses, ${dossierIonut.dejaCouverts.length} deja couverts` : dossierIonut.grund})`);
    const dossierAyse = await semerDossierPflicht(page, o, "Ayşe Demir", "md-p-kette-s63-ayse");
    o.mesure("s63_dossier_ayse", dossierAyse);
    o.ok(dossierAyse.ok, `S63 : dossier Pflicht d'Ayşe seme/complete (${dossierAyse.ok ? `${dossierAyse.poses.length} poses, ${dossierAyse.dejaCouverts.length} deja couverts` : dossierAyse.grund})`);

    // Rechargement : l'ecran doit relire l'etat frais depuis la base, pas
    // depuis le magasin en memoire charge avant le semis.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maisonApresReload = await aufDerMaison(page, o);
    o.ok(maisonApresReload.ok, `S63 : session encore vivante apres reload (${maisonApresReload.ok})`);
    const adminApresReload = await assurerAdministrator(page, o);
    o.ok(adminApresReload, `S63 : role Administrator actif apres reload (${adminApresReload})`);
    await o.attendre(800);

    // ---- (1) Wochenplan : creer/verifier P-4103, mettre l'equipe.
    let navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (!navWp.ok) {
      // 05.09 (second pass) — un seul essai juste apres un reload peut
      // tomber sur un menu pas encore stabilise (naviZu, K-1761) : on
      // retente une fois, apres une pause plus longue, avant de renoncer.
      o.mesure("s63_wochenplan_premier_essai", navWp);
      await o.attendre(2000);
      navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    }
    o.ok(navWp.ok, `S63 : PLANUNG > Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1500);

    let semaine = await page.evaluate(() => (document.querySelector(".main") || document.body).innerText.match(/KW\s*\d+[^\n]*/)?.[0] || null);
    o.mesure("s63_semaine_active", semaine);
    o.mesure("s63_deviation_semaine", "meme deviation que 63.json : la Schicht vit sur le Di de la semaine active, pas calendairement le 15.09.2026 (navigation multi-semaines hors budget)");

    let c3 = await corps(page);
    const p4103Deja = c3.includes("P-4103");
    o.mesure("s63_p4103_deja_present", p4103Deja);

    if (!p4103Deja) {
      const clicB = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".main button")].find((x) => (x.innerText || "").trim() === "Baustelle");
        if (!b) return false; b.click(); return true;
      });
      o.ok(clicB, `S63 : bouton « Baustelle » cliqué (${clicB})`);
      await o.attendre(1000);
      const nomMis = await setVal(page, 'input[placeholder="Baustellen-Name …"]', "P-4103 Frankfurt Ost Gleis 7");
      o.ok(nomMis, `S63 : nom « P-4103 Frankfurt Ost Gleis 7 » saisi (${nomMis})`);
      await o.attendre(500);
      const diClique = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Di");
        if (!b) return false; b.click(); return true;
      });
      o.ok(diClique, `S63 : jour « Di » sélectionné (${diClique})`);
      await o.attendre(1200);
      const heureMise = await setVal(page, 'input[value="07:00-15:00"]', "22:00-06:00");
      o.mesure("s63_heure_mise", heureMise);
      await o.attendre(800);
    } else {
      const rouvert = await page.evaluate(() => {
        const el = [...document.querySelectorAll(".main *")].find((e) => e.children.length === 0 && (e.textContent || "").trim() === "P-4103 Frankfurt Ost Gleis 7");
        if (!el) return false;
        (el.closest("[class*=block],[class*=kasten],[class*=card]") || el).click();
        return true;
      });
      o.ok(rouvert, `S63 : bloc P-4103 existant rouvert (${rouvert})`);
      await o.attendre(1200);
    }

    // Mise en equipe — cette fois le garde documentaire doit LAISSER PASSER.
    const marquageEquipe = {};
    for (const nomHomme of ["Ionuț Marinescu", "Ayşe Demir"]) {
      const cAvantAjout = await corps(page);
      const dejaDansEquipe = cAvantAjout.includes(nomHomme) && cAvantAjout.indexOf(nomHomme) > cAvantAjout.indexOf("22:00");
      // 05.09 (troisieme passage) — NE PAS rejouer l'ajout si l'homme est
      // DEJA dans l'equipe (confirme au second passage, screenshot
      // s63-c-01-equipe-posee.jpeg) : rejouer « + Mitarbeiter » sans garde
      // aurait fabrique une SECONDE ligne pour la meme personne a chaque
      // repassage de cette sonde.
      if (dejaDansEquipe) {
        marquageEquipe[nomHomme] = { dejaDansEquipe, btnAddMa: null, rempli: null, optionCliquee: null, banniereRefus: null, saut: "deja dans l'equipe, ajout non rejoue" };
        continue;
      }
      const btnAddMa = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^\+\s*mitarbeiter$/i.test((x.innerText || "").trim()));
        if (!b) return false; b.click(); return true;
      });
      await o.attendre(900);
      let rempli = null; let optionCliquee = false;
      if (btnAddMa) {
        rempli = await page.evaluate((nom) => {
          const champs = [...document.querySelectorAll("input")].filter((i) => /suchen|mitarbeiter|name/i.test(i.placeholder || ""));
          const cible = champs[champs.length - 1];
          if (!cible) return { ok: false, grund: "champ de recherche Mitarbeiter introuvable" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cible, nom);
          cible.dispatchEvent(new Event("input", { bubbles: true }));
          return { ok: true };
        }, nomHomme);
        await o.attendre(900);
        optionCliquee = await page.evaluate((nom) => {
          const opt = [...document.querySelectorAll("li,div,button")].find((e) => (e.innerText || "").trim() === nom && e.getBoundingClientRect().width > 0);
          if (!opt) return false;
          opt.click();
          return true;
        }, nomHomme);
        await o.attendre(1200);
      }
      const cApresAjout = await corps(page);
      const banniereRefus = (cApresAjout.match(/[^.]*kann nicht eingeplant werden[^.]*\./i) || [null])[0];
      marquageEquipe[nomHomme] = { dejaDansEquipe, btnAddMa, rempli, optionCliquee, banniereRefus };
      await o.attendre(500);
    }
    o.mesure("s63_mise_en_equipe", marquageEquipe);
    const aucunRefus = Object.values(marquageEquipe).every((m) => !m.banniereRefus);
    o.ok(aucunRefus, `S63 : le garde documentaire laisse passer les deux hommes une fois le dossier Pflicht seme (${JSON.stringify(Object.fromEntries(Object.entries(marquageEquipe).map(([k, v]) => [k, v.banniereRefus || "aucun refus"])))})`);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-01-equipe-posee.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    await o.attendre(1000);
    c3 = await corps(page);
    const p4103Present = c3.includes("P-4103");
    o.ok(p4103Present, `S63 : Baustelle P-4103 presente sur la semaine active, Di (${p4103Present})`);

    // ---- (2) KOMMUNIKATION > Durchführung — fermer la Kontrolle.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S63 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    const navDurch = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDurch.ok, `S63 : KOMMUNIKATION > Durchführung atteint${navDurch.ok ? "" : ` — ${navDurch.grund}`}`);
    let clotureReussie = false;
    if (navDurch.ok) {
      await o.attendre(1800);
      const cD = await corps(page);
      const ligneP4103 = cD.includes("P-4103") || cD.includes("Frankfurt Ost");
      o.mesure("s63_durchfuehrung_p4103_visible", ligneP4103);
      o.ok(ligneP4103, `S63 : la Schicht P-4103 est visible dans Durchführung (${ligneP4103})`);
      const boutonsD = await boutonsLire(page);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-02-durchfuehrung.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});

      // 05.09 (troisieme passage) — mesure a l'ecran (s63-c-02-durchfuehrung.jpeg,
      // second passage) : la carte de la Schicht P-4103 N'EST NI un <tr>, ni
      // classee .row/[class*=zeile] — c'est un conteneur de card ordinaire
      // portant le nom, puis, plus bas dans le MEME conteneur, les boutons
      // « anwesend » / « abwesend ». On cherche le plus PETIT conteneur qui
      // porte a la fois le nom ET les deux boutons (ecarte les ancetres trop
      // larges qui porteraient plusieurs noms).
      const marque = await page.evaluate(() => {
        const conteneurDe = (nom) => {
          const candidats = [...document.querySelectorAll("div,section,li,article")].filter((e) => {
            const t = e.textContent || "";
            if (!t.includes(nom)) return false;
            const boutons = [...e.querySelectorAll("button")];
            return boutons.some((b) => /anwesend/i.test(b.textContent || "")) && boutons.some((b) => /abwesend/i.test(b.textContent || ""));
          });
          candidats.sort((a, b) => a.querySelectorAll("*").length - b.querySelectorAll("*").length);
          return candidats[0] || null;
        };
        const cliquerDans = (conteneur, motifRe) => {
          if (!conteneur) return false;
          // 05.09 (quatrieme passage) — le bouton porte un emoji devant le mot
          // (« 🔴 abwesend », « 🟢 anwesend », mesure au screenshot du 3e
          // passage) : une egalite STRICTE ratait tout. Sous-chaine, comme
          // partout ailleurs dans cette sonde.
          const b = [...conteneur.querySelectorAll("button")].find((x) => new RegExp(motifRe, "i").test((x.textContent || "").trim()));
          if (!b) return false;
          b.click();
          return true;
        };
        const cIonut = conteneurDe("Ionuț Marinescu");
        const cAyse = conteneurDe("Ayşe Demir");
        return {
          ligneIonutTrouvee: !!cIonut, ligneAyseTrouvee: !!cAyse,
          abwesendClique: cliquerDans(cIonut, "abwesend"),
          anwesendClique: cliquerDans(cAyse, "anwesend"),
        };
      });
      o.mesure("s63_marquage_kontrolle", marque);
      o.ok(marque.ligneIonutTrouvee && marque.ligneAyseTrouvee, `S63 : les deux lignes trouvees dans Durchführung (${JSON.stringify(marque)})`);
      await o.attendre(1500);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-03-apres-marquage.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});

      // 05.09 (cinquieme passage) — mesure a l'ecran (s63-c-03) : le clic sur
      // « abwesend » ouvre une boite MODALE « Abwesenheit festhalten — Grund
      // ist Pflicht » (le motif est OBLIGATOIRE : « Ohne Grund ist eine
      // Abwesenheit kein Befund »), avec un bouton « Abwesenheit speichern »
      // desactive tant que le motif est vide. Le geste central du recit
      // (07h10, Ionuț ecrit un motif) se rejoue ICI, cote Einsatzleitung qui
      // CONSTATE l'absence — le texte du recit sert de motif.
      const modaleAbwesenheit = await page.evaluate((motif) => {
        const modal = document.querySelector(".modal-bg .modal, [class*=modal]");
        if (!modal || !/abwesenheit/i.test(modal.textContent || "")) return { presente: false };
        const champ = modal.querySelector("textarea");
        if (!champ) return { presente: true, champTrouve: false };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
        setter.call(champ, motif);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        return { presente: true, champTrouve: true };
      }, "unentschuldigt · Am rămas blocat, mașina nu a pornit (P-KETTE-S63, motif rejoue du recit)");
      o.mesure("s63_modale_abwesenheit", modaleAbwesenheit);
      if (modaleAbwesenheit.presente && modaleAbwesenheit.champTrouve) {
        await o.attendre(500);
        const sauve = await page.evaluate(() => {
          const modal = document.querySelector(".modal-bg .modal, [class*=modal]");
          const b = modal && [...modal.querySelectorAll("button")].find((x) => /abwesenheit speichern|speichern/i.test(x.textContent || "") && !x.disabled);
          if (!b) return false;
          b.click();
          return true;
        });
        o.mesure("s63_modale_abwesenheit_sauvee", sauve);
        await o.attendre(1500);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-03b-apres-modale-abwesenheit.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      }

      // 05.09 (cinquieme passage) — DEUX cartes de Schicht portent chacune
      // leur PROPRE bouton « 🔒 Kontrolle abschließen » (P-R01-VOLLZEIT et
      // P-4103, mesure au screenshot s63-c-03) : klickText(page,
      // "Kontrolle abschließen") prenait le PREMIER trouve dans le DOM, pas
      // forcement celui de P-4103. On cible desormais le bouton A L'INTERIEUR
      // du conteneur qui porte « P-4103 ».
      const clotureP4103 = await page.evaluate(() => {
        const candidats = [...document.querySelectorAll("div,section,article")].filter((e) => {
          const t = e.textContent || "";
          return t.includes("P-4103") && [...e.querySelectorAll("button")].some((b) => /abschlie[ßs]en/i.test(b.textContent || ""));
        });
        candidats.sort((a, b) => a.querySelectorAll("*").length - b.querySelectorAll("*").length);
        const conteneur = candidats[0];
        if (!conteneur) return { trouve: false };
        const b = [...conteneur.querySelectorAll("button")].find((x) => /abschlie[ßs]en/i.test(x.textContent || ""));
        if (!b) return { trouve: true, boutonTrouve: false };
        const desactive = !!b.disabled;
        if (!desactive) b.click();
        return { trouve: true, boutonTrouve: true, desactive, texteBouton: (b.textContent || "").trim() };
      });
      o.mesure("s63_bouton_kontrolle_abschliessen_p4103", clotureP4103);
      if (clotureP4103.trouve && clotureP4103.boutonTrouve && !clotureP4103.desactive) {
        await o.attendre(1800);
        const cApresCloture = await corps(page);
        // Une confirmation supplementaire (boite modale) est possible : on
        // la traverse si elle apparait.
        const confirmModal = await page.evaluate(() => {
          const modal = document.querySelector(".modal-bg .modal, [class*=modal]");
          if (!modal) return { presente: false };
          const b = [...modal.querySelectorAll("button")].find((x) => /abschlie[ßs]en|best[aä]tigen|ok/i.test(x.textContent || "") && !x.disabled);
          if (!b) return { presente: true, boutonTrouve: false };
          b.click();
          return { presente: true, boutonTrouve: true };
        });
        o.mesure("s63_cloture_confirmation_modale", confirmModal);
        if (confirmModal.presente && confirmModal.boutonTrouve) await o.attendre(1500);
        const cApresConfirm = await corps(page);
        clotureReussie = /^0$|BEENDET.*[1-9]|NICHT DURCHGEFÜHRT.*[1-9]|DURCHGEFÜHRT.*[1-9]/.test("") || false;
        // Lecture DIRECTE des quatre compteurs de l'ecran (BEENDET / NOCH
        // OFFEN / DURCHGEFÜHRT / NICHT DURCHGEFÜHRT), plutot qu'une regex
        // fragile sur le corps entier.
        const compteurs = await page.evaluate(() => {
          const nombres = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0)
            .map((e) => (e.textContent || "").trim());
          return nombres;
        });
        const cD2 = await corps(page);
        const mOffen = cD2.match(/(\d+)\s*NOCH OFFEN/);
        const mDurch = cD2.match(/(\d+)\s*DURCHGEFÜHRT(?!\S)/);
        const mNicht = cD2.match(/(\d+)\s*NICHT DURCHGEFÜHRT/);
        o.mesure("s63_compteurs_apres_cloture", { offen: mOffen ? +mOffen[1] : null, durchgefuehrt: mDurch ? +mDurch[1] : null, nichtDurchgefuehrt: mNicht ? +mNicht[1] : null });
        clotureReussie = (mDurch && +mDurch[1] > 0) || (mNicht && +mNicht[1] > 0) || (mOffen && +mOffen[1] < 3);
        o.mesure("s63_cloture_corps_apres", cApresConfirm.slice(0, 700));
      }
    }
    o.ok(clotureReussie, `S63 : la Kontrolle a ete fermee (${clotureReussie})`);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-04-apres-cloture.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});

    // ---- (3) MEINE AUFGABEN / cloches — lecture des trois notifications attendues.
    await profilWechseln(page, o, "Administrator");
    const todoAdmin = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
    if (todoAdmin.ok) {
      await o.attendre(1200);
      const cT = await corps(page);
      o.mesure("s63_cloches_administrator", { p4103: cT.includes("P-4103"), ionut: cT.includes("Ionuț"), ayse: cT.includes("Ayşe") });
    }

    // ---- (4) KOMMUNIKATION > Bestätigungen — la Bestätigung d'Ionuț reste posee.
    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `S63 : KOMMUNIKATION > Bestätigungen atteint${navBest.ok ? "" : ` — ${navBest.grund}`}`);
    if (navBest.ok) {
      await o.attendre(1500);
      const cB = await corps(page);
      o.mesure("s63_bestaetigungen_ionut_visible", cB.includes("Ionuț Marinescu"));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-05-bestaetigungen.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (5) VERWALTUNG > Lohn-Monat — Ionuț a 0,00 h, inchange.
    await profilWechseln(page, o, "Administrator");
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.mesure("s63_role_lohn", rL);
    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohn.ok, `S63 : VERWALTUNG > Lohn-Monat atteint${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
    if (navLohn.ok) {
      await o.attendre(1800);
      const cLohn = await corps(page);
      const ionutVisible = cLohn.includes("Ionuț Marinescu");
      o.mesure("s63_lohn_ionut_visible", ionutVisible);
      if (ionutVisible) {
        const ligneIonut = (cLohn.match(/Ionuț Marinescu[^\n]{0,200}/) || [null])[0];
        o.mesure("s63_lohn_ionut_ligne", ligneIonut);
      }
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-06-lohn-monat.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (6) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — pas d'equipage FG-4103-0915
    //          seme dans ce lot (hors budget, note comme telle) : reconnaissance seule.
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fahrgemeinschaft");
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `S63 : UNTERKUNFT & FAHRTEN > Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    if (navFg.ok) {
      await o.attendre(1200);
      const cFg = await corps(page);
      o.mesure("s63_fg_corps", cFg.slice(0, 600));
    }

    // ---- (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `S63 : PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const cV = await corps(page);
      const ligneVerlauf = (cV.match(/[^\n]*Ionuț[^\n]{0,150}/) || [null])[0];
      o.mesure("s63_verlauf_ionut_visible", cV.includes("Ionuț") || cV.includes("Marinescu"));
      o.mesure("s63_verlauf_ligne", ligneVerlauf);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-c-07-verlauf.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    o.mesure("s63_bilan", {
      dossierIonut, dossierAyse, mise_en_equipe: marquageEquipe, clotureReussie,
      motif: aucunRefus
        ? "Le sol qui manquait au 05.09 (six documents Pflicht par homme) a ete seme par la porte du depot ; le garde documentaire a laisse passer la mise en equipe, l'acte central (fermeture de la Kontrolle, Ionuț abwesend, Ayşe anwesend) a ete rejoue. L'equipage Fahrgemeinschaft FG-4103-0915 du recit n'a pas ete seme dans ce lot (hors budget) : sa cellule reste non jouee."
        : "le garde documentaire refuse ENCORE malgre le semis du dossier — voir s63_mise_en_equipe pour la banniere exacte.",
    });
  },
};
