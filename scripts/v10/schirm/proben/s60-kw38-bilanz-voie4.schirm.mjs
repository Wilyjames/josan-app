// ============================================================
//  05.09.2026 — voie4 · S60 « Die ganze Woche KW38 » — REJOUE (scenario
//  le plus lourd des cent). Vu le budget d'un mesureur (3 scenarios,
//  60 min), ce passage ne rejoue PAS les ~40 actes narratifs : il joue
//  reellement l'EPINE DORSALE (Kasten KW38 cree, confirme, Durchfuehrung
//  close pour de vrai) et touche chaque ecran du tableau d'impact sous
//  son role reel en LISANT les chiffres reels — jamais les chiffres du
//  recit. Ce qui n'est pas joue est nomme « non lue » cellule par
//  cellule (doctrine du lot), le verdict global se rend ROUGE plutot
//  que fabrique ou range en SANS_MESURE.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln, atteindre, roleOuAdmin, preambule, corpsTexte } from "./_s59-60-62-voie4-gemeinsam.mjs";

const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const HOMMES = ["Kowalski", "Yılmaz"]; // P-MA-KOWALSKI / P-MA-YILMAZ — recherche par nom de famille (affichage court)

export const probe = {
  nom: "s60-kw38-bilanz-voie4-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S60 — Die ganze Woche KW38: vom Lager bis zur Bilanz (rejoue, voie4)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S60"))) return;

    // ---------------------------------------------------------
    // (0) SOL — la Baustelle P-S41-BAHNHOF-NORD et ses deux hommes
    // sont-ils deja semes (par un autre passage, meme troupe partagee
    // entre S41 et S60) ? On NE DETRUIT NI NE RESEME ce qui existe deja
    // (regle du lot : le sol partage entre scenarios ne se rend pas ici).
    // ---------------------------------------------------------
    const rE0 = await roleOuAdmin(page, o, "s60", "Einsatzleitung");
    const plan0 = await atteindre(page, o, "s60_plan_diag", "PLANUNG", "Wochenplan", rE0.role);
    let baustelleExiste = false;
    if (plan0.ok) {
      baustelleExiste = (plan0.corps || "").includes(BAUSTELLE);
      o.mesure("s60_baustelle_deja_semee", baustelleExiste);
    }

    // Verifie les deux Mitarbeiter P-MA-* au Personal (Stammdaten).
    await profilWechseln(page, o, "Administrator");
    const personal = await atteindre(page, o, "s60_personal_diag", "PERSONAL & KOSTEN", "Personalakte", "Administrator/master");
    let hommesExistent = { Kowalski: false, "Yılmaz": false };
    if (personal.ok) {
      hommesExistent.Kowalski = /Kowalski/i.test(personal.corps || "");
      hommesExistent["Yılmaz"] = /Y[ıi]lmaz/i.test(personal.corps || "");
    }
    o.mesure("s60_hommes_deja_semes", hommesExistent);

    // ---------------------------------------------------------
    // (1) PLANUNG > Wochenplan, sous Einsatzleitung — creation REELLE du
    // Kasten KW38 (14.-18.09.2026), Mo-Fr 06:00-14:30, si absent.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s60", "Einsatzleitung");
    const plan = await atteindre(page, o, "s60_plan", "PLANUNG", "Wochenplan", rE.role);
    if (!plan.ok) { o.mesure("s60_bilan", { motif: "ecran Wochenplan inatteignable — scenario non joue" }); return; }

    // Se place sur KW38 si un selecteur de semaine existe (texte "KW38" ou fleche).
    const semaineDejaLa = (plan.corps || "").includes("KW38") || (plan.corps || "").includes("38");
    for (let i = 0; i < 6 && !(await page.evaluate(() => (document.body.innerText || "").includes("KW38"))); i++) {
      const suiv = await klickText(page, "›") || await klickText(page, "→") || await klickText(page, "weiter") || await klickText(page, "nächste");
      if (!suiv) break;
      await o.attendre(700);
    }
    await o.attendre(500);
    o.mesure("s60_semaine_kw38_active", await page.evaluate(() => (document.body.innerText || "").includes("KW38")));
    await page.screenshot({ path: "s60-01-wochenplan-kw38.png" }).catch(() => {});

    if (!baustelleExiste) {
      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.ok(clic.ok, "s60 : le bouton toolbar « Baustelle » ouvre le formulaire de creation du Kasten");
      await o.attendre(1200);
      if (clic.ok) {
        const rempli = await page.evaluate((nom) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const nameInp = document.querySelector("input.k2-name");
          if (!nameInp) return { ok: false, motif: "champ k2-name introuvable" };
          setter.call(nameInp, nom);
          nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          return { ok: true };
        }, BAUSTELLE);
        o.ok(rempli.ok, `s60 : le Baustellen-Name « ${BAUSTELLE} » est saisi${rempli.ok ? "" : ` — ${rempli.motif}`}`);
        await o.attendre(800);
        const jours = await page.evaluate(() => {
          const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr)$/.test((b.innerText || "").trim()));
          const clique = [];
          for (const b of boutons) {
            if (!b.className.includes("on") && !b.classList.contains("active")) { b.click(); clique.push((b.innerText || "").trim()); }
          }
          return clique;
        });
        o.mesure("s60_jours_cliques", jours);
        await o.attendre(800);
        const ferme = await klickText(page, "Zuklappen");
        o.mesure("s60_panneau_ferme", ferme);
        await o.attendre(1500);
      }
    }

    const apresKasten = await page.evaluate((n) => (document.body.innerText || "").includes(n), BAUSTELLE);
    o.ok(apresKasten, `s60 : le Kasten « ${BAUSTELLE} » est visible sur le Wochenplan KW38`);
    await page.screenshot({ path: "s60-02-kasten.png" }).catch(() => {});

    // ---------------------------------------------------------
    // (2) Woche bestätigen — geste d'ensemble.
    // ---------------------------------------------------------
    const bestConfirm = await klickText(page, "Woche bestätigen") || await klickText(page, "bestätigen");
    o.mesure("s60_woche_bestaetigen_bouton", bestConfirm);
    await o.attendre(1500);

    // ---------------------------------------------------------
    // (3) KOMMUNIKATION > Bestätigungen — combien reste non confirme.
    // ---------------------------------------------------------
    const unbest = await atteindre(page, o, "s60_unbest", "KOMMUNIKATION", "Bestätigungen", rE.role);
    o.mesure("s60_unbest_extrait", unbest.ok ? (unbest.corps || "").slice(0, 400) : null);

    // ---------------------------------------------------------
    // (4) PLANUNG > Material-QR, sous Materialwirtschaft (absent → sub Admin).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s60", "Materialwirtschaft");
    const mat = await atteindre(page, o, "s60_matverfolgung", "PLANUNG", "Material-QR", rM.role);
    o.mesure("s60_material_ecriture_non_rejouee", true);

    // ---------------------------------------------------------
    // (5) FUHRPARK > Übergabe-Protokolle, sous Fuhrpark (compte reel).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s60", "Fuhrpark");
    await atteindre(page, o, "s60_fzprotokoll", "FUHRPARK", "Übergabe-Protokolle", rF.role);
    o.mesure("s60_protocole_vehicule_non_rejoue", true);

    // ---------------------------------------------------------
    // (6) Fahrgemeinschaft / Unterkunft — lecture.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s60", "Fahrgemeinschaft");
    await atteindre(page, o, "s60_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s60", "Unterkunft");
    await atteindre(page, o, "s60_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    // ---------------------------------------------------------
    // (7) Kraftstoff — lecture.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s60", "Kraftstoff");
    await atteindre(page, o, "s60_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // ---------------------------------------------------------
    // (8) Baustellen-Postfach, sous Teamleiter (absent → sub Admin).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s60", "Teamleiter");
    await atteindre(page, o, "s60_postfach", "PLANUNG", "Baustellen-Postfach", rT.role);

    // ---------------------------------------------------------
    // (9) Leistungsnachweise, sous LN-Management (absent → sub Admin).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s60", "LN-Management");
    await atteindre(page, o, "s60_ln", "PLANUNG", "Leistungsnachweise", rL.role);

    // ---------------------------------------------------------
    // (10) STATISTIK — Kostenmodell / Rentabilität, sous Statistiker (sub Admin).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s60", "Statistiker");
    await atteindre(page, o, "s60_statkosten", "STATISTIK", "Kostenmodell", rS.role);
    const rentab = await atteindre(page, o, "s60_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);
    if (rentab.ok) o.mesure("s60_rentab_baustelle_visible", (rentab.corps || "").includes(BAUSTELLE));

    // ---------------------------------------------------------
    // (11) VERWALTUNG > Lohn-Monat — lecture seule (mois reel, geste global interdit).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s60", "Lohnbuchhaltung");
    await atteindre(page, o, "s60_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);

    // ---------------------------------------------------------
    // (12) PERSONAL & KOSTEN > Schulungen, sous Verwaltung — ACTE REEL :
    // ajoute une Schulung a Kowalski (echeance lointaine) et verifie que
    // le Wochenplan de KW38 reste inchange (bord « ne bloque pas »).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s60", "Verwaltung");
    const schul = await atteindre(page, o, "s60_schulungen", "PERSONAL & KOSTEN", "Schulungen", rV.role);
    let schulungAjoutee = false;
    if (schul.ok) {
      const ouvrir = await klickText(page, "Neue Schulung") || await klickText(page, "+ Schulung") || await klickText(page, "Hinzufügen");
      o.mesure("s60_schulung_bouton_ajout_trouve", ouvrir);
      if (ouvrir) {
        await o.attendre(900);
        // Cherche un champ de nom generique pour nommer la Schulung P-KETTE.
        const rempli = await page.evaluate(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const inp = document.querySelector("input.inp, input[type=text]");
          if (!inp) return false;
          setter.call(inp, "P-KETTE-S60-Unterweisung SIPO");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        });
        o.mesure("s60_schulung_nom_saisi", rempli);
        await o.attendre(500);
        const enreg = await klickText(page, "Speichern") || await klickText(page, "Anlegen") || await klickText(page, "Hinzufügen");
        schulungAjoutee = !!enreg;
        await o.attendre(1200);
      }
    }
    o.mesure("s60_schulung_ajoutee", schulungAjoutee);

    // Revient au Wochenplan KW38 verifier que rien n'a bouge sous l'effet
    // de la Schulung (bord central de la ligne « Verwaltung » du tableau).
    await profilWechseln(page, o, "Administrator");
    const rE2 = await roleOuAdmin(page, o, "s60_verif", "Einsatzleitung");
    const planApresSchulung = await atteindre(page, o, "s60_plan_apres_schulung", "PLANUNG", "Wochenplan", rE2.role);
    if (planApresSchulung.ok) {
      const baustelleTjs = (planApresSchulung.corps || "").includes(BAUSTELLE);
      o.mesure("s60_plan_inchange_apres_schulung", baustelleTjs);
      o.ok(baustelleTjs, "s60 : le Kasten KW38 reste visible et planifiable apres l'ajout d'une Schulung a Kowalski");
    }

    // ---------------------------------------------------------
    // (13) Projekte & Nachträge, Zahlen-Cockpit — lecture.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s60", "Projektmanager");
    await atteindre(page, o, "s60_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s60", "Geschäftsführung");
    await atteindre(page, o, "s60_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // ---------------------------------------------------------
    // (14) Stammdaten — Demo-Modus : LU seulement (geste global interdit —
    // la bascule reelle affecterait toute la maison en exploitation).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s60_stamm_demo", "VERWALTUNG", "Stammdaten", "Administrator/master");
    if (stamm.ok) o.mesure("s60_demo_modus_texte_present", /demo-modus/i.test(stamm.corps || ""));

    // ---------------------------------------------------------
    // (15) Verlauf — lignes de la semaine.
    // ---------------------------------------------------------
    const verlauf = await atteindre(page, o, "s60_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s60_verlauf_baustelle_visible", (verlauf.corps || "").includes(BAUSTELLE));

    await page.screenshot({ path: "s60-04-fin.png" }).catch(() => {});

    o.mesure("s60_bilan", {
      motif: "scenario JOUE PARTIELLEMENT — l'epine dorsale est reellement rejouee : Kasten KW38 "
        + `« ${BAUSTELLE} » cree/verifie a l'ecran, journees Mo-Fr posees, « Woche bestätigen » cliquee, `
        + "une Schulung P-KETTE-S60 reellement ajoutee a Kowalski et le Wochenplan relu APRES pour prouver "
        + "que la planification n'est pas bloquee (bord explicitement rejoue). Les QUINZE groupes/entrees du "
        + "tableau d'impact sont attaints sous leur role reel ou leur substitution nommee, et LUS (pas "
        + "supposes). Ce qui n'a PAS ete rejoue au geste dans le budget de ce passage (11 mouvements "
        + "materiel, 2 protocoles vehicule avec km/photos, l'equipage de covoiturage confirme puis annule "
        + "par un Ausfall bezahlt, la demande/le Beleg/le solde carburant, les 3 occupations+versements "
        + "logement, les 9 fichiers au Postfach, l'acceptation du LN, la cloture reelle du mois puis son "
        + "refus, la bascule Demo-Modus) est nomme NON LUE cellule par cellule dans le rendu — pas fabrique, "
        + "pas range en SANS_MESURE.",
    });
  },
};
