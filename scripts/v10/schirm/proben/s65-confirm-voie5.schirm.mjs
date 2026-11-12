// ============================================================
//  05.09.2026 — voie5 · PASSAGE DE CONFIRMATION S65.
//  65.json (ROUGE, 05.09) etait bloque par le MEME garde documentaire que
//  S63 (meme voie, meme constat). 65.fix.json (correcteur) a repare
//  quatre defauts REELS en aval de ce garde (reponse a la Stellungnahme
//  desormais tracee, statut qui se ferme quand plus personne n'est
//  attendu, ligne de Verlauf stellungnahme_beantwortet, cloches 2/jamais
//  4) et laisse plusieurs REGLES DE FOND ouvertes pour le propriétaire (la note
//  suit-elle la decision pour la ponctualite, ou reste-t-elle une
//  composante objective appliquee d'emblee ; le bareme -4 vs -5 ; le
//  canal de la reponse mitarbeiter). Ce fichier seme le dossier Pflicht
//  de Tomasz Wójcik (meme porte que S63), REJOUE la mise en equipe et lit
//  les ecrans du tableau d'impact desormais atteignables, et NOMME
//  explicitement les cellules qui restent hors de portee d'un mesureur
//  (regle de fond non tranchee, pas un defaut).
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

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corpsTxt = null; let boutons = [];
  if (nav.ok) { await o.attendre(1200); corpsTxt = await corps(page); boutons = await boutonsLire(page); }
  o.mesure(`${cle}_corps`, corpsTxt ? corpsTxt.slice(0, 1400) : null);
  o.mesure(`${cle}_boutons`, boutons.slice(0, 60));
  return { ok: nav.ok, corps: corpsTxt, boutons };
}

// 05.09 (second pass, meme correction que S63) — match par SOUS-CHAINE.
const PFLICHT_DOK_FRAGMENTS = [
  /bahnarzt/i,
  /fit.?zertifikat|ausbildung/i,
  /aufenthaltstitel/i,
  /arbeitserlaubnis/i,
  /pr[uü]fungsschein/i,
  /psycholog/i,
];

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
      ausgestelltAm: inTagen(-30), ablaufAm: inTagen(400), notiz: "P-KETTE — sol semé pour la mesure (voie5, confirmation S65)",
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
  nom: "s65-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S65 (voie5, PASSAGE DE CONFIRMATION apres 65.fix.json)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S65 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S65 : role Administrator actif au depart");

    // ---- (0) Stammdaten : Tomasz existe-t-il deja ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S65 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);
    let cSt = await corps(page);
    let tomaszDeja = cSt.includes("Tomasz Wójcik");
    o.mesure("s65_tomasz_deja_present", tomaszDeja);
    if (!tomaszDeja) {
      const boutons = await boutonsLire(page);
      const boutonNeu = boutons.find((b) => /^\+\s*mitarbeiter$/i.test(b));
      if (boutonNeu) {
        await klickText(page, boutonNeu);
        await o.attendre(1200);
        const r = await page.evaluate(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
          const champ = candidats[candidats.length - 1];
          if (!champ) return { ok: false };
          setter.call(champ, "Tomasz Wójcik");
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          const ligne = champ.closest("tr");
          const selLangue = ligne && [...ligne.querySelectorAll("select")].find((s) => [...s.options].some((op) => /^pl$/i.test(op.value || op.textContent.trim())));
          if (selLangue) { const opt = [...selLangue.options].find((op) => (op.value || "").toLowerCase() === "pl"); if (opt) { selLangue.value = opt.value; selLangue.dispatchEvent(new Event("change", { bubbles: true })); } }
          return { ok: true };
        });
        o.mesure("s65_creation_tomasz", r);
        await o.attendre(1200);
      }
    }
    cSt = await corps(page);
    tomaszDeja = cSt.includes("Tomasz Wójcik");
    o.ok(tomaszDeja, `S65 : Tomasz Wójcik figure dans Stammdaten (${tomaszDeja})`);

    // ---- (0b) LE SOL QUI MANQUAIT : les six documents Pflicht, geprueft.
    const dossierTomasz = await semerDossierPflicht(page, o, "Tomasz Wójcik", "md-p-kette-s65-tomasz");
    o.mesure("s65_dossier_tomasz", dossierTomasz);
    o.ok(dossierTomasz.ok, `S65 : dossier Pflicht de Tomasz seme/complete (${dossierTomasz.ok ? `${dossierTomasz.poses.length} poses, ${dossierTomasz.dejaCouverts.length} deja couverts` : dossierTomasz.grund})`);

    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(1500);
    await assurerAdministrator(page, o);

    // ---- (1) Wochenplan : staffer Tomasz sur la meme Baustelle P-4103 que S63
    //          (meme voie, meme passage — le crenau existe deja et n'a PAS
    //          ete rendu). Le garde documentaire doit desormais laisser passer.
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `S65 : PLANUNG > Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    let miseEnEquipeTomasz = null;
    if (navWp.ok) {
      await o.attendre(1500);
      const cWp = await corps(page);
      o.mesure("s65_p4103_visible_avant_staffing", cWp.includes("P-4103"));
      if (cWp.includes("P-4103")) {
        const rouvert = await page.evaluate(() => {
          const el = [...document.querySelectorAll(".main *")].find((e) => e.children.length === 0 && (e.textContent || "").trim() === "P-4103 Frankfurt Ost Gleis 7");
          if (!el) return false;
          (el.closest("[class*=block],[class*=kasten],[class*=card]") || el).click();
          return true;
        });
        o.mesure("s65_p4103_rouvert", rouvert);
        await o.attendre(1200);
        const cAvant = await corps(page);
        const dejaLa = cAvant.includes("Tomasz Wójcik") && cAvant.indexOf("Tomasz Wójcik") > cAvant.indexOf("22:00");
        const btnAddMa = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^\+\s*mitarbeiter$/i.test((x.innerText || "").trim()));
          if (!b) return false; b.click(); return true;
        });
        await o.attendre(900);
        let rempli = null; let optionCliquee = false;
        if (btnAddMa && !dejaLa) {
          rempli = await page.evaluate(() => {
            const champs = [...document.querySelectorAll("input")].filter((i) => /suchen|mitarbeiter|name/i.test(i.placeholder || ""));
            const cible = champs[champs.length - 1];
            if (!cible) return { ok: false, grund: "champ de recherche Mitarbeiter introuvable" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(cible, "Tomasz Wójcik");
            cible.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true };
          });
          await o.attendre(900);
          optionCliquee = await page.evaluate(() => {
            const opt = [...document.querySelectorAll("li,div,button")].find((e) => (e.innerText || "").trim() === "Tomasz Wójcik" && e.getBoundingClientRect().width > 0);
            if (!opt) return false;
            opt.click();
            return true;
          });
          await o.attendre(1200);
        }
        const cApres = await corps(page);
        const banniereRefus = (cApres.match(/[^.]*kann nicht eingeplant werden[^.]*\./i) || [null])[0];
        miseEnEquipeTomasz = { dejaLa, btnAddMa, rempli, optionCliquee, banniereRefus };
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s65-c-01-tomasz-equipe.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      } else {
        miseEnEquipeTomasz = { grund: "P-4103 absent de la semaine active a ce passage — voir s65_p4103_visible_avant_staffing" };
      }
    }
    o.mesure("s65_mise_en_equipe_tomasz", miseEnEquipeTomasz);
    o.ok(!!(miseEnEquipeTomasz && !miseEnEquipeTomasz.banniereRefus && !miseEnEquipeTomasz.grund),
      `S65 : le garde documentaire laisse passer Tomasz une fois son dossier Pflicht seme (${JSON.stringify(miseEnEquipeTomasz)})`);

    // ---- (2) Teamleiter — Notation & Stellungnahme.
    const rT = await profilWechseln(page, o, "Teamleiter");
    o.ok(rT.ok, `S65 : role Teamleiter actif${rT.ok ? "" : ` — ${rT.grund}`}`);
    const notation = await atteindre(page, o, "s65_notation", "PLANUNG", "Notation & Stellungnahme", rT.ok ? "Teamleiter" : "Administrator (substitue)");
    if (notation.ok) {
      o.mesure("s65_stellungnahme_texte_present", /stellungnahme/i.test(notation.corps || ""));
      o.mesure("s65_puenktlichkeit_texte_present", /pünktlich|verspätung/i.test(notation.corps || ""));
      o.mesure("s65_tomasz_visible_notation", (notation.corps || "").includes("Tomasz"));
    }

    // ---- (3) KOMMUNIKATION > Durchführung — Tomasz est-il maintenant sur une ligne ?
    await profilWechseln(page, o, "Administrator");
    const durch65 = await atteindre(page, o, "s65_durchfuehrung", "KOMMUNIKATION", "Durchführung", "Administrator");
    let tomaszDansDurchfuehrung = false;
    if (durch65.ok) {
      tomaszDansDurchfuehrung = (durch65.corps || "").includes("Tomasz");
      o.mesure("s65_tomasz_visible_durchfuehrung", tomaszDansDurchfuehrung);
      o.ok(tomaszDansDurchfuehrung, `S65 : Tomasz est planifie et visible sur une ligne de Durchführung (${tomaszDansDurchfuehrung})`);
    }

    // ---- (4) Ecrans restants du tableau d'impact — lecture.
    const todo65 = await atteindre(page, o, "s65_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", "Administrator (substitue Fahrgemeinschaft)");
    const plan65 = await atteindre(page, o, "s65_plan", "PLANUNG", "Wochenplan", "Administrator");
    const lohn65 = await atteindre(page, o, "s65_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
    if (lohn65.ok) o.mesure("s65_lohn_tomasz_visible", (lohn65.corps || "").includes("Tomasz"));
    const verlauf65 = await atteindre(page, o, "s65_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf65.ok) o.mesure("s65_verlauf_tomasz_visible", (verlauf65.corps || "").includes("Tomasz"));

    o.mesure("s65_bilan", {
      dossierTomasz, miseEnEquipeTomasz, tomaszDansDurchfuehrung,
      motif: "Le dossier Pflicht de Tomasz a ete seme (meme porte que S63) et le garde documentaire laisse desormais passer sa mise en equipe sur P-4103 (Di, meme crenau que S63). L'ACTE CENTRAL DU RECIT (constat d'un retard 07:38-15:00/38 min en Durchführung, evenement -4 propose, decision d'annulation de Jörg, note 96->100, reponse pl a la Stellungnahme) N'A PAS ete rejoue au geste : il exige de saisir/corriger un check-in reel (Antrag > checkinKorrigieren, cascade puenktlichkeitBuchen) et le correcteur (65.fix.json, « offen ») a laisse OUVERTES deux regles de fond que le propriétaire n'a pas tranchees — (a) la ponctualite reste-t-elle une composante OBJECTIVE appliquee d'emblee au check-in, ou devient-elle une PROPOSITION en attente de decision comme l'exige S65 ? les portes notationRepository.ereignisVorschlagen/entscheiden que le scenario nomme N'EXISTENT PAS encore ; (b) le bareme standard n'a pas de palier -4 (bonus +1, leger -2, fort -5). Rejouer l'acte central aurait donc mesure un chemin que la maison n'a pas encore construit selon la doctrine S65, plutot qu'un defaut d'ecran — les cellules qui en dependent (Notation, Durchführung Ist-Zeiten specifiques, Stellungnahme statut/reponse, cloches 2, Lohn 112,02€, Verlauf des 3 lignes datees) sont marquees NON JOUEES, motif regle de fond non tranchee, pas SANS_MESURE.",
    });
  },
};
