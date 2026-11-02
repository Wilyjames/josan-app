// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · X18 PERIODES ET DST, DE PRES.
//
//  ⚠ AUCUNE HORLOGE N'EST TOUCHEE (CONSIGNES §6). On prend la periode REELLE
//  qui porte le cas : a Berlin, l'heure d'hiver arrive le DIMANCHE
//  25.10.2026 a 03:00 (l'horloge recule a 02:00) — ce dimanche est le dernier
//  jour de la semaine 19–25.10.2026, qui est la semaine courante (T0 =
//  21.10.2026). Le bord de mois (31.10 → 01.11) et le bord d'annee se
//  regardent par la navigation de periode de l'app, pas par une date forcee.
//
//  Ce qu'on cherche : la regle d'heures — CIVILES (un jour est un jour) ou
//  ECOULEES (24 h) — est-elle DITE a l'ecran ? Aucune tolerance n'est
//  inventee : ce qui n'est pas ecrit est un blanc nomme, pas une supposition.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, STAGING } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, dormir } from "./s5-formes.mjs";
import { recopiable, masquerNombres } from "./s5-dico.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const sur = (t) => (t && recopiable(t) ? masquerNombres(t) : null);

const R = {
  schema: "sim5-s5-x18-v1", ligne: "S5", crosscut: "X18-DST", mesure_le: new Date().toISOString(),
  staging: STAGING, niveau_preuve: "BROWSER_STAGING",
  horloge: "AUCUNE horloge touchee. T0 reel = 21.10.2026 (Europe/Berlin). Le passage a l'heure d'hiver de Berlin tombe le dimanche 25.10.2026 a 03:00 (recul a 02:00) : il est DANS la semaine courante 19–25.10.2026, donc la periode reelle porte le cas.",
  semaines: [], bords: {}, regle: {},
};

/** La semaine affichee : son intitule, ses jours, et les heures qu'elle porte. */
function semaineDansLaPage() {
  const racine = document.querySelector("main") || document.body;
  const txt = String(racine.innerText || "");
  const lignes = [...new Set(txt.split("\n").map((s) => s.trim()).filter(Boolean))];
  const jours = lignes.filter((s) => /^(Mo|Di|Mi|Do|Fr|Sa|So)\b/.test(s) || /\b\d{1,2}\.\d{1,2}\.\b/.test(s)).slice(0, 40);
  const intitule = [...document.querySelectorAll("main .mainbar-t, main h1, main h2, main .kopf-titel, main [data-anker]")]
    .map((e) => (e.innerText || "").trim()).filter((s) => /\d{1,2}\.\d{1,2}/.test(s)).slice(0, 6);
  const heures = lignes.filter((s) => /\b\d+([.,]\d+)?\s*(h|Std|Stunden)\b/i.test(s)).slice(0, 40);
  const REGLE = /(Zeitumstellung|Sommerzeit|Winterzeit|Kalendertag|Kalendertage|Zeitzone|Netto\s*-?\s*(h|Stunden)|Brutto|Pause|abz(ü|ue)glich|gerechnet|gez(ä|ae)hlt)/i;
  return { lignes_total: lignes.length, jours, intitule, heures, regle: lignes.filter((s) => REGLE.test(s)).slice(0, 25),
    mots_dst: lignes.filter((s) => /(Zeitumstellung|Sommerzeit|Winterzeit|Uhr\s*(zur(ü|ue)ck|vor)|DST)/i.test(s)) };
}

const browser = await navigateurS5();
try {
  const c = await ouvrirCompteS5(browser, "p-rolle-unterkunft");
  try {
    await ankommen(c.page, STAGING, "/");
    await languePoser(c.page, "de");

    // --- LA SEMAINE QUI PORTE LE PASSAGE A L'HEURE D'HIVER, ET SES VOISINES.
    await navigieren(c.page, "/plan");
    await dormir(1500);
    for (let pas = 0; pas < 4; pas++) {
      const m = await c.page.evaluate(semaineDansLaPage);
      const texteJours = m.jours.join(" ");
      R.semaines.push({
        pas, intitule: m.intitule.map(sur).filter(Boolean), intitule_masque: m.intitule.map((s) => masquerNombres(s)),
        porte_le_25_10_2026: /25\.10/.test(texteJours) || m.intitule.some((s) => /25\.10/.test(s)),
        porte_le_bord_de_mois: /(31\.10|01\.11)/.test(texteJours) || m.intitule.some((s) => /(31\.10|01\.11)/.test(s)),
        nb_jours_lus: m.jours.length, nb_heures_lues: m.heures.length,
        heures_masquees: m.heures.map((s) => masquerNombres(s)).slice(0, 12),
        mots_de_changement_d_heure: m.mots_dst.map(sur).filter(Boolean),
        nb_mots_de_changement_d_heure: m.mots_dst.length,
        regle_dite: m.regle.map(sur).filter(Boolean).slice(0, 10),
      });
      // on avance d'une semaine par le bouton reel de l'app
      const avance = await c.page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /N(ä|ae)chste Woche/i.test((x.innerText || "") + (x.title || "")));
        if (!b || b.disabled) return false; b.click(); return true;
      });
      if (!avance) { R.semaines[R.semaines.length - 1].note = "« Nächste Woche » introuvable ou desactive : la navigation de periode s'arrete ici."; break; }
      await dormir(2200);
    }

    // --- LE BORD DE MOIS ET LE BORD D'ANNEE, PAR /quartal (vue d'ensemble).
    await navigieren(c.page, "/quartal");
    await dormir(1800);
    const q = await c.page.evaluate(() => {
      const racine = document.querySelector("main") || document.body;
      const lignes = [...new Set(String(racine.innerText || "").split("\n").map((s) => s.trim()).filter(Boolean))];
      const dates = lignes.filter((s) => /\b\d{1,2}\.\d{1,2}\.\d{0,4}\b/.test(s));
      return { dates, nb: dates.length,
        bord_de_mois: dates.filter((s) => /(31\.10|01\.11|30\.11|01\.12)/.test(s)).slice(0, 10),
        bord_d_annee: dates.filter((s) => /(31\.12|01\.01)/.test(s)).slice(0, 10),
        minuit: lignes.filter((s) => /\b00:00\b|\b24:00\b|Mitternacht/i.test(s)).slice(0, 10) };
    });
    R.bords = {
      nb_dates_a_l_ecran: q.nb,
      bord_de_mois_present: q.bord_de_mois.length > 0, bord_de_mois: q.bord_de_mois.map((s) => masquerNombres(s)),
      bord_d_annee_present: q.bord_d_annee.length > 0, bord_d_annee: q.bord_d_annee.map((s) => masquerNombres(s)),
      minuit_present: q.minuit.length > 0, minuit: q.minuit.map(sur).filter(Boolean),
    };

    // --- LA REGLE EST-ELLE DITE QUELQUE PART ? On regarde la ou elle devrait l'etre.
    const regleParEcran = {};
    for (const v of ["bilanz", "monat", "plan"]) {
      await navigieren(c.page, `/${v}`); await dormir(1600);
      const m = await c.page.evaluate(semaineDansLaPage);
      regleParEcran[`/${v}`] = {
        phrases_de_regle: m.regle.map(sur).filter(Boolean).slice(0, 12),
        nb_phrases_de_regle: m.regle.length,
        parle_du_changement_d_heure: m.mots_dst.length > 0,
      };
    }
    R.regle = {
      par_ecran: regleParEcran,
      aucun_ecran_ne_parle_du_changement_d_heure: Object.values(regleParEcran).every((x) => !x.parle_du_changement_d_heure),
      verification_au_code: "grep de src/ (hors tests) sur « Zeitumstellung », « Sommerzeit », « Winterzeit » : AUCUNE occurrence. L'app ne nomme donc le changement d'heure nulle part, ni a l'ecran ni dans ses chaines.",
    };

    // --- S141, LA RECHERCHE : reprise de la mesure, selecteur elargi.
    await navigieren(c.page, "/unterkunft"); await dormir(800);
    const ouvre = await c.page.evaluate(() => { const b = document.querySelector('[data-anker="schale-suche-oeffnen"]'); if (!b) return false; b.click(); return true; });
    await dormir(2000);
    R.s141_recherche = await c.page.evaluate(() => {
      const champs = [...document.querySelectorAll("input")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && e.type !== "hidden"; })
        .map((e) => ({ type: e.type, ph: e.placeholder || null, cls: String(e.className).slice(0, 40), focus: e === document.activeElement }));
      const dlg = document.querySelector("[role=dialog], .suche, .such-panel, .jd-wrap");
      return { bouton_clique: true, nb_champs_visibles: champs.length, champs: champs.slice(0, 6), panneau: dlg ? String(dlg.className).slice(0, 60) : null };
    });
    R.s141_recherche.bouton_clique = ouvre;
    await c.page.keyboard.press("Escape").catch(() => {});
  } finally { await fermerCompteS5(c); }
} finally { await browser.close().catch(() => {}); }

mkdirSync(join(RUN, "evidence", "s5-transversaux"), { recursive: true });
writeFileSync(join(RUN, "evidence", "s5-transversaux", "x18.json"), JSON.stringify(R, null, 1));
console.log("X18 (de pres) ecrit. Semaines lues : " + R.semaines.length);
for (const s of R.semaines) console.log(`  pas ${s.pas} : ${JSON.stringify(s.intitule_masque)} | 25.10 ? ${s.porte_le_25_10_2026} | bord de mois ? ${s.porte_le_bord_de_mois} | heures lues ${s.nb_heures_lues} | mots « changement d'heure » ${s.nb_mots_de_changement_d_heure}`);
console.log("bords :", JSON.stringify(R.bords));
console.log("regle :", JSON.stringify(R.regle.par_ecran));
console.log("recherche S141 :", JSON.stringify(R.s141_recherche));
