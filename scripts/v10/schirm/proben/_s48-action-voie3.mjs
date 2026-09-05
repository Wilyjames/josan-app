// ============================================================
//  05.09.2026 — S48 « Der Fahrer verliert am Mittwoch seinen Schein »
//  (voie3) — ACTE REELLEMENT JOUE : pose du permis de P-MA-BRAUN (classe
//  B, valide jusqu'au 12.03.2029, conforme a la troupe Auteur 3), lu a
//  l'ecran, PUIS changement de la date de fin a 09.09.2026 (le geste
//  precis du terrain), relu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

// 05.09.2026, CORRECTEUR — la lecture du marquage ⛔ etait FAUSSE, et le rendu
// du passage l'a dit lui-meme (« resultats incoherents entre deux lectures »).
// Elle cherchait « ⛔ a moins de 10 caracteres de BRAUN » dans le TEXTE APLATI
// du corps : sur un ecran de 109 lignes portant chacune un select de conducteur
// a 109 options, le ⛔ trouve appartenait a l'option VOISINE. On isole desormais
// l'<option> qui porte le nom, dans le DOM, et on rend le LIBELLE LU — un
// verdict se rend sur ce que l'ecran a montre, pas sur une proximite de
// caracteres. `fahrerOptionLabel` (fuhrpark/logic.js l.775) compose ce libelle :
// « ⛔ <nom> — <motif> » quand le permis ferme la porte, le nom nu sinon.
const optionDesFahrers = (page, nom) => page.evaluate((n) => {
  const rx = new RegExp(n, "i");
  const labels = [...new Set([...document.querySelectorAll("select option")]
    .map((o) => (o.textContent || "").trim())
    .filter((t) => rx.test(t)))];
  if (!labels.length) return { gefunden: 0, marque: null, label: null };
  return { gefunden: labels.length, labels,
    marque: labels.every((l) => l.includes("⛔")),
    uneinig: labels.some((l) => l.includes("⛔")) && !labels.every((l) => l.includes("⛔")),
    label: labels[0] };
}, nom);

async function poserPermis(page, o, cle, gueltigBis) {
  const clicEdit = await page.evaluate(() => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((r) => /BRAUN/i.test(r.innerText || ""));
    if (!row) return "ligne_absente";
    const btn = row.querySelector("button.linkbtn, button");
    if (!btn) return "bouton_absent";
    btn.click();
    return "clique";
  });
  o.ok(clicEdit === "clique", `${cle} : bouton d'edition du permis de Braun clique (lu: ${clicEdit})`);
  if (clicEdit !== "clique") return false;
  await o.attendre(600);

  const klassePose = await page.evaluate(() => {
    const lbl = [...document.querySelectorAll("label")].find((l) => /Klasse/i.test(l.innerText || ""));
    const sel = lbl && lbl.querySelector("select");
    if (!sel) return "select_absent";
    const opt = [...sel.options].find((o2) => /^B$/i.test((o2.value || o2.textContent || "").trim()));
    if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); return "ok:" + opt.value; }
    return "option_B_absente";
  });
  o.mesure(`${cle}_klasse_pose`, klassePose);

  const numeroPose = await page.evaluate(() => {
    const lbl = [...document.querySelectorAll("label")].find((l) => /^Nummer|Führerschein.?nr/i.test(l.innerText || ""));
    const input = lbl && lbl.querySelector("input");
    if (!input) return "input_numero_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, "D-4471-88");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  });
  o.mesure(`${cle}_numero_pose`, numeroPose);

  const datePose = await page.evaluate((iso) => {
    const input = document.querySelector('input[type="date"]');
    if (!input) return "input_date_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, iso);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok:" + input.value;
  }, gueltigBis);
  o.mesure(`${cle}_gueltigbis_pose`, datePose);
  await o.attendre(300);

  const clicSpeichern = await klickText(page, "Speichern");
  o.ok(clicSpeichern, `${cle} : « Speichern » du permis se clique`);
  await o.attendre(1200);
  return true;
}

export const probe = {
  nom: "s48-fahrer-schein-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S48 — Der Fahrer verliert am Mittwoch seinen Schein",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s48 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s48 : Administrator actif au depart");

    // ---------- (1) FUHRPARK > Führerscheine : pose le permis valide de Braun ----------
    const rF = await profilWechseln(page, o, "Fuhrpark");
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    o.ok(navFs.ok, `s48 : ecran Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
    if (!navFs.ok) return;
    await o.attendre(1000);
    const compteurAvant = await page.evaluate(() => { const m = (document.body.innerText || "").match(/\((\d+)\s*\/\s*(\d+)\)/); return m ? m[0] : null; });
    o.mesure("s48_compteur_avant", compteurAvant);

    await poserPermis(page, o, "s48_valide", "2029-03-12");
    await o.attendre(800);
    let c = await corps(page);
    const ligneApresPoseValide = /BRAUN[^|]{0,80}12\.03\.2029|12\.03\.2029/i.test(c);
    o.mesure("s48_permis_valide_lu_apres_pose", ligneApresPoseValide);
    o.ok(ligneApresPoseValide, `s48 : le permis de Braun affiche « gültig bis 12.03.2029 » apres saisie (lu present=${ligneApresPoseValide})`);
    const compteurApresValide = await page.evaluate(() => { const m = (document.body.innerText || "").match(/\((\d+)\s*\/\s*(\d+)\)/); return m ? m[0] : null; });
    o.mesure("s48_compteur_apres_pose_valide", compteurApresValide);

    // ---------- (2) FUHRPARK > Auto <-> Mitarbeiter : Braun a-t-il le droit de conduire (permis valide) ? ----------
    const navFz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    if (navFz.ok) {
      await o.attendre(1000);
      const opt = await optionDesFahrers(page, "Braun");
      o.mesure("s48_braun_option_apres_permis_valide", opt);
      o.ok(opt.gefunden > 0, `s48 : l'option « Braun » est presente dans les selects de conducteur (lu gefunden=${opt.gefunden})`);
      if (opt.gefunden > 0)
        o.ok(opt.marque === false && !opt.uneinig,
          `s48 : Braun n'est PLUS marque ⛔ dans les selects de conducteur, permis valide jusqu'en 2029 (libelle lu: « ${opt.label} »)`);
    }

    // ---------- (3) Retour Führerscheine : bascule la date de fin a 09.09.2026 (le geste du terrain) ----------
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fuhrpark");
    const navFs2 = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    if (navFs2.ok) {
      await o.attendre(1000);
      await poserPermis(page, o, "s48_change", "2026-09-09");
      await o.attendre(800);
      const c2 = await corps(page);
      const ligneApresChangement = /09\.09\.2026/i.test(c2);
      o.mesure("s48_permis_09_09_2026_lu", ligneApresChangement);
      o.ok(ligneApresChangement, `s48 : le permis de Braun affiche desormais « gültig bis 09.09.2026 » (lu present=${ligneApresChangement})`);
    }

    // ---------- (4) FUHRPARK > Auto <-> Mitarbeiter, apres le changement : Braun reste-t-il autorise AUJOURD'HUI (05.09, avant l'echeance) ? ----------
    const navFz2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    if (navFz2.ok) {
      await o.attendre(1000);
      const opt2 = await optionDesFahrers(page, "Braun");
      o.mesure("s48_braun_option_apres_09_09", opt2);
      // Le 05.09 precede le 09.09 : le permis est ENCORE valable aujourd'hui,
      // l'option ne doit donc PAS porter ⛔ — c'est tout ce que cet ecran peut
      // dire, et il le dit juste.
      if (opt2.gefunden > 0)
        o.ok(opt2.marque === false && !opt2.uneinig,
          `s48 : le 05.09, avant l'echeance du 09.09, Braun reste choisissable (libelle lu: « ${opt2.label} »)`);
      o.mesure("s48_note", "05.09.2026 (date reelle du lauf) precede le 09.09.2026 : le permis de Braun reste VALIDE aujourd'hui — le mecanisme 'date jugee du trajet (10.09 vs 09.09)' du scenario suppose une date de trajet FUTURE que ce passage ne simule pas (aucun geste de voyage dans le temps disponible au mesureur) ; cette cellule precise reste NON JOUEE, marquee ci-dessous.");
    }

    // ---------- (5) Fahrgemeinschaft — lecture seule, aucun equipage lie ce passage ----------
    await profilWechseln(page, o, "Administrator");
    const rFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    if (navFg.ok) { await o.attendre(1000); o.mesure("s48_fg_atteint", true); }
  },
};
