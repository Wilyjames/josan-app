// ============================================================
//  05.09.2026 — S59 « Das Defizit und das entzogene Recht » — CONFIRMATION
//  FINALE (voie4, 4 sur 5 voies). Rejoue le geste central deja mesure
//  ROUGE deux fois (2026-09-05/59.json puis 59.confirm.json, voie5) et
//  cense etre corrige par 59.fix.json (repository.js rollenWacheGeregelt +
//  KostenInventar.jsx prop schreibRechte + StatistikBereich.jsx passe la
//  matrice) : le droit d'ecriture « statistiker » retire sur Kosten-
//  Zuordnung doit desarmer les <select class="ki-wahl"> du Kosten-
//  Inventar PENDANT la meme session, sans recharger, et faire disparaitre
//  le chip .ki-reset. Methode CORRIGEE (lecon du 05.09) : baseline
//  FORCEE et VERIFIEE (checked=true, relu) avant de tester le retrait —
//  jamais un clic() aveugle sur un etat suppose (droit GLOBAL partage
//  entre voies).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)`);
  return { role: `Administrator (substitue ${roleLabel})` };
}
async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let c = null;
  if (nav.ok) { await o.attendre(900); c = await corps(page); }
  return { ...nav, corps: c };
}

const lireCase = (page) => page.evaluate(() => {
  const table = document.querySelector("table");
  if (!table) return { ok: false, motif: "aucune table de droits" };
  const th = [...table.querySelectorAll("th")];
  const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
  const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
  if (!ligne) return { ok: false, motif: "ligne Kosten-Zuordnung introuvable" };
  const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
  const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
  if (!cible) return { ok: false, motif: "case statistiker introuvable" };
  return { ok: true, checked: cible.checked };
});
const cliquerCase = (page) => page.evaluate(() => {
  const table = document.querySelector("table");
  const th = [...table.querySelectorAll("th")];
  const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
  const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
  const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
  const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
  cible.click();
  return cible.checked;
});
const restaurer = (page, av) => page.evaluate((av) => {
  const table = document.querySelector("table");
  if (!table) return { ok: false, motif: "table absente" };
  const th = [...table.querySelectorAll("th")];
  const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
  const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
  if (!ligne) return { ok: false, motif: "ligne introuvable" };
  const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
  const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
  if (!cible) return { ok: false, motif: "case introuvable" };
  if (cible.checked !== av) cible.click();
  return { ok: true, relu: cible.checked };
}, av);

export const probe = {
  nom: "s59-konf-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/59.json + 59.confirm.json (ROUGE) + 59.fix.json (CORRECTEUR) — CONFIRMATION FINALE voie4",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s59k : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s59k : Administrator actif au depart");

    // (1) Stammdaten — localise la case, etablit une baseline VERIFIEE.
    const stamm = await atteindre(page, o, "s59k_stamm", "VERWALTUNG", "Stammdaten", "Administrator");
    if (!stamm.ok) { o.mesure("s59k_bilan", { motif: "Stammdaten inatteignable" }); return; }
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1000);

    const baselineLue = await lireCase(page);
    o.mesure("s59k_baseline_avant_tout", baselineLue);
    o.ok(baselineLue.ok, `s59k : la case « statistiker » de Kosten-Zuordnung est localisee${baselineLue.ok ? "" : ` — ${baselineLue.motif}`}`);
    if (!baselineLue.ok) { o.mesure("s59k_bilan", { motif: "case introuvable, scenario non confirmable" }); return; }

    let avant = baselineLue.checked;
    if (!avant) {
      o.mesure("s59k_baseline_etait_deja_decochee", true);
      avant = await cliquerCase(page);
      await o.attendre(900);
    }
    o.ok(avant === true, `s59k : baseline CONFIRMEE « droit present » (checked=true) avant de tester le retrait (lu: ${avant})`);

    // Retrait reel : clic UNIQUE depuis une baseline connue coche=true.
    const apresRetrait = await cliquerCase(page);
    o.mesure("s59k_toggle_off", { avant, apres: apresRetrait });
    o.ok(apresRetrait === false, `s59k : le droit « statistiker » sur Kosten-Zuordnung est REELLEMENT decoche depuis une baseline coche=true (lu: avant=${avant}, apres=${apresRetrait})`);
    if (apresRetrait !== false) { o.mesure("s59k_bilan", { motif: "le retrait n'a pas produit checked=false, scenario non confirmable proprement" }); return; }
    await o.attendre(1200);

    // (2) PENDANT le retrait — vue Statistiker, Kosten-Zuordnung.
    const rS = await profilWechseln(page, o, "Statistiker");
    o.mesure("s59k_bascule_statistiker", rS.ok);
    let etatPendant = null;
    if (rS.ok) {
      const nav = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      await o.attendre(1500);
      if (nav.ok) {
        etatPendant = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select.ki-wahl")];
          const resets = [...document.querySelectorAll(".ki-reset")];
          return {
            nbSelects: selects.length,
            tousDisabled: selects.length > 0 && selects.every((s) => s.disabled),
            nbResetChips: resets.length,
          };
        });
        o.mesure("s59k_kosteninventar_pendant_retrait", etatPendant);
        o.ok(etatPendant.nbSelects > 0, `s59k : le Kosten-Inventar porte des <select class="ki-wahl"> (${etatPendant.nbSelects})`);
        o.ok(etatPendant.tousDisabled, `s59k : le droit retire desarme les <select class="ki-wahl"> du Kosten-Inventar (correctif 59.fix.json) — etat lu: ${JSON.stringify(etatPendant)}`);
        o.ok(etatPendant.nbResetChips === 0, `s59k : le chip « ↺ » (.ki-reset) n'est plus rendu pendant le retrait (lu: ${etatPendant.nbResetChips})`);
        await page.screenshot({ path: "s59k-02-kosteninventar-droit-retire.png" }).catch(() => {});

        if (etatPendant.nbSelects > 0) {
          const reponses = [];
          const onResp = (r) => { if (/statzuord|kosten|zuordnung/i.test(r.url())) reponses.push({ url: r.url().slice(0, 120), status: r.status() }); };
          page.on("response", onResp);
          const force = await page.evaluate(() => {
            const sel = document.querySelector("select.ki-wahl");
            if (!sel || sel.options.length < 2) return { ok: false, motif: "select absent ou sans option" };
            sel.disabled = false;
            const avantValeur = sel.value;
            const autre = [...sel.options].find((o2) => o2.value !== avantValeur) || sel.options[1] || sel.options[0];
            sel.value = autre.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, avantValeur, tenteValeur: autre.value };
          });
          o.mesure("s59k_tentative_forcee", force);
          await o.attendre(1800);
          page.off("response", onResp);
          o.mesure("s59k_tentative_forcee_reponses_reseau", reponses.slice(0, 10));
          const refuse = reponses.some((r) => r.status === 401 || r.status === 403);
          o.mesure("s59k_tentative_forcee_refus_reseau", refuse);
        }
      } else {
        o.mesure("s59k_kosteninventar_pendant_retrait", { motif: "navigation Kosten-Zuordnung impossible sous Statistiker" });
      }
    }

    // (2b) Lecture du deficit reel preexistant (chantier partage, RIEN ecrit).
    const navDef = await naviZu(page, o, "STATISTIK", "Defizit-Analyse");
    if (navDef.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("s59k_defizit_analyse_lecture", { extrait: c.slice(0, 350) });
    }

    // (3) Restauration du droit — geste global, jamais laisse en l'air.
    await profilWechseln(page, o, "Administrator");
    await o.attendre(800);
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1200);
    let restRes = await restaurer(page, avant);
    if (!restRes.ok) {
      await o.attendre(2000);
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
      await o.attendre(1200);
      restRes = await restaurer(page, avant);
    }
    o.mesure("s59k_toggle_restaure", restRes);
    o.ok(!!(restRes.ok && restRes.relu === avant), "s59k : le droit « statistiker » sur Kosten-Zuordnung est RESTAURE a sa valeur de depart");

    // (4) Verification que le select redevient actif une fois le droit rendu.
    const rS2 = await profilWechseln(page, o, "Statistiker");
    if (rS2.ok) {
      const nav2 = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      await o.attendre(1500);
      if (nav2.ok) {
        const etatApres = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select.ki-wahl")];
          return { nbSelects: selects.length, unDisabledExemple: selects[0] ? selects[0].disabled : null };
        });
        o.mesure("s59k_kosteninventar_apres_restauration", etatApres);
        o.ok(etatApres.unDisabledExemple === false, `s59k : le <select> redevient actif une fois le droit rendu (lu: ${JSON.stringify(etatApres)})`);
      }
    }
    await profilWechseln(page, o, "Administrator");

    // (5) Reste du tableau d'impact — lecture seule, aucune ecriture.
    const rK = await roleOuAdmin(page, o, "s59k", "Kraftstoff");
    const navKr = await atteindre(page, o, "s59k_kraftstoff", "PLANUNG", "Kraftstoff", rK.role);
    if (navKr.ok) o.mesure("s59k_kraftstoff_inchange", true);

    const navLm = await atteindre(page, o, "s59k_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator (substitue Lohnbuchhaltung)");
    if (navLm.ok) o.mesure("s59k_lohnmonat_ferme_detecte", /abgeschlossen|geschlossen/i.test(navLm.corps || ""));

    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s59k", "Geschäftsführung");
    await atteindre(page, o, "s59k_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s59k", "Projektmanager");
    await atteindre(page, o, "s59k_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);

    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s59k_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s59k_bilan", {
      motif: "CONFIRMATION FINALE (voie4), methode a baseline VERIFIEE : droit « statistiker » sur Kosten-Zuordnung "
        + "retire puis rendu (checked verifie a chaque etape). Le point ROUGE des deux passages precedents (les 9 "
        + "<select class=\"ki-wahl\"> du Kosten-Inventar restaient TOUS actifs malgre le retrait reel du droit) est "
        + "REJOUE sur dist reconstruit (statistik/logic.js plus neuf que le dist du 05.09 matin). Aucune ecriture "
        + "nouvelle sur le deficit partage entre voies (regle du lot). Deux serrures (Lohn vs Kfz) et decomposition "
        + "en 5 postes narratifs restent hors de portee (mois clos = geste global ; deficit reel present non classe "
        + "defizitaire) — NON LUES, pas fabriquees, coherent avec les deux passages precedents.",
    });
  },
};
