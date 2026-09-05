// ============================================================
//  05.09.2026 — S48 « Der Fahrer verliert am Mittwoch seinen Schein »
//  (voie4, PASSAGE DE CONFIRMATION). Rejoue le geste mesure ROUGE du
//  05.09 (48.json) et verifie les DEUX defauts d'ECRAN que 48.fix.json
//  dit avoir corriges :
//    (1) FUHRPARK > Führerscheine, colonne « Gültig bis » : rendait
//        l'ISO brut (« 2029-03-12 ») — doit rendre « 12.03.2029 ».
//    (2) FahrzeugProtokollSheet (Übernahme), refus par permis expire :
//        rendait « Führerschein abgelaufen (2026-09-09) » — doit rendre
//        « Führerschein abgelaufen seit 09.09.2026 ».
//  Sol : P-MA-BRAUN et son permis (D-4471-88, B, 12.03.2029) deja au sol
//  (troupe partagee, jamais rendue) ; le vehicule P-FZ-HAN-JS-412 et sa
//  Zuordnung a Braun ont ete semes par le passage S47 de ce meme lot
//  voie4 (meme session terrain). RENDU EN FINALLY : le permis de Braun
//  est repose a 12.03.2029 (troupe partagee S41-S60, doctrine).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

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
  await o.attendre(700);

  await page.evaluate(() => {
    const lbl = [...document.querySelectorAll("label")].find((l) => /Klasse/i.test(l.innerText || ""));
    const sel = lbl && lbl.querySelector("select");
    if (!sel) return;
    const opt = [...sel.options].find((o2) => /^B$/i.test((o2.value || o2.textContent || "").trim()));
    if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  });
  await page.evaluate(() => {
    const lbl = [...document.querySelectorAll("label")].find((l) => /^Nummer|Führerschein.?nr/i.test(l.innerText || ""));
    const input = lbl && lbl.querySelector("input");
    if (!input) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, "D-4471-88");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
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
  nom: "s48-voie4-confirm",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/48.json (ROUGE) + 48.fix.json (correcteur) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s48c : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s48c : Administrator actif au depart");

    let restaurationNecessaire = false;
    try {
      // ---------- (1) FUHRPARK > Führerscheine : etat AVANT (doit deja etre 12.03.2029, sol S47) ----------
      const rF = await profilWechseln(page, o, "Fuhrpark");
      o.ok(rF.ok, `s48c : role Fuhrpark actif${rF.ok ? "" : ` — ${rF.grund}`}`);
      const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
      o.ok(navFs.ok, `s48c : Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
      if (!navFs.ok) return;
      await o.attendre(1200);
      let c = await corps(page);
      const idxBraun = c.indexOf("BRAUN") >= 0 ? c.indexOf("BRAUN") : c.indexOf("Braun");
      const ligneAvant = idxBraun >= 0 ? c.slice(Math.max(0, idxBraun - 5), idxBraun + 120) : "absent";
      o.mesure("s48c_ligne_braun_avant", ligneAvant);
      // LE DEFAUT (1) : « Gültig bis » doit rendre le format ALLEMAND
      // « 12.03.2029 », JAMAIS l'ISO brut « 2029-03-12 » (48.fix.json,
      // FuehrerscheinPanel colonne « Gültig bis » -> fuehrerscheinDatumLabel).
      const formatAllemandAvant = /12\.03\.2029/.test(ligneAvant);
      const formatIsoAvant = /2029-03-12/.test(ligneAvant);
      o.mesure("s48c_format_allemand_avant", formatAllemandAvant);
      o.mesure("s48c_format_iso_avant", formatIsoAvant);
      o.ok(formatAllemandAvant && !formatIsoAvant,
        `s48c : DEFAUT (1) — la colonne « Gültig bis » rend le format ALLEMAND « 12.03.2029 », jamais l'ISO brut (lu ligne: « ${ligneAvant} »)`);

      // ---------- (2) Change la date de fin a 09.09.2026 (le geste du terrain) ----------
      restaurationNecessaire = true;
      await poserPermis(page, o, "s48c_change", "2026-09-09");
      await o.attendre(800);
      c = await corps(page);
      const idxBraun2 = c.indexOf("BRAUN") >= 0 ? c.indexOf("BRAUN") : c.indexOf("Braun");
      const ligneApres = idxBraun2 >= 0 ? c.slice(Math.max(0, idxBraun2 - 5), idxBraun2 + 120) : "absent";
      o.mesure("s48c_ligne_braun_apres_changement", ligneApres);
      const formatAllemandApres = /09\.09\.2026/.test(ligneApres);
      const formatIsoApres = /2026-09-09/.test(ligneApres);
      o.mesure("s48c_format_allemand_apres", formatAllemandApres);
      o.mesure("s48c_format_iso_apres", formatIsoApres);
      o.ok(formatAllemandApres && !formatIsoApres,
        `s48c : apres changement, « Gültig bis » affiche « 09.09.2026 » en allemand, jamais ISO (lu ligne: « ${ligneApres} »)`);

      // ---------- (3) FahrzeugProtokollSheet (Übernahme) sur -412, pour Braun : le refus DOIT porter DEFAUT (2) ----------
      const navFzz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.ok(navFzz.ok, `s48c : Auto ↔ Mitarbeiter atteint${navFzz.ok ? "" : ` — ${navFzz.grund}`}`);
      let sheetTexte = null;
      if (navFzz.ok) {
        await o.attendre(1200);
        const clicProtokoll = await page.evaluate(() => {
          const carte = [...document.querySelectorAll(".kf-item")].find((el) => /412/.test(el.innerText || ""));
          if (!carte) return "carte_412_absente";
          const btn = [...carte.querySelectorAll("button")].find((b) => /Protokoll/i.test(b.innerText || ""));
          if (!btn) return "bouton_protokoll_absent";
          btn.click();
          return "clique";
        });
        o.mesure("s48c_clic_protokoll", clicProtokoll);
        if (clicProtokoll === "clique") {
          await o.attendre(1000);
          // Assure l'onglet « ➡ Übernahme » actif dans la feuille.
          await klickText(page, "➡ Übernahme");
          await o.attendre(600);
          // Assure Braun comme conducteur cible du protocole si un select le demande.
          await page.evaluate(() => {
            const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /Braun/.test(o2.textContent || "")));
            if (sel) { const opt = [...sel.options].find((o2) => /Braun/.test(o2.textContent || "")); if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); } }
          });
          await o.attendre(800);
          sheetTexte = await page.evaluate(() => {
            const sheet = document.querySelector(".modal-bg .modal, [class*=sheet]");
            return sheet ? (sheet.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500) : (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500);
          });
          o.mesure("s48c_sheet_texte", sheetTexte);
          const phraseAttendue = /F.hrerschein abgelaufen seit 09\.09\.2026/i.test(sheetTexte || "");
          const phraseIso = /2026-09-09\)/.test(sheetTexte || "") || /abgelaufen \(2026-09-09\)/.test(sheetTexte || "");
          o.mesure("s48c_phrase_attendue_presente", phraseAttendue);
          o.mesure("s48c_phrase_iso_presente", phraseIso);
          o.ok(phraseAttendue && !phraseIso,
            `s48c : DEFAUT (2) — le refus d'Übernahme porte « Führerschein abgelaufen seit 09.09.2026 » (lu present=${phraseAttendue}, iso encore present=${phraseIso})`);
          // Ferme la feuille sans signer.
          const clicFermer = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /^(Abbrechen|Schließen|✕)$/i.test((x.innerText || "").trim()));
            if (b) { b.click(); return true; } return false;
          });
          o.mesure("s48c_sheet_ferme", clicFermer);
          await o.attendre(500);
        }
      }

      // ---------- (4) Auto <-> Mitarbeiter : Braun est-il marque bloque (au 05.09, AVANT l'echeance) ----------
      // Le 05.09 (date reelle du lauf) precede le 09.09 : Braun doit rester
      // choisissable AUJOURD'HUI (mecanisme "date jugee du trajet", AUDIT G04,
      // confirme par banc et NON rejoue en direct ici, faute d'un equipage pose
      // au 10.09 dans le budget de ce passage).
      const optBraun = await page.evaluate(() => {
        const opts = [...document.querySelectorAll("select option")].filter((o2) => /Braun/.test(o2.textContent || ""));
        return opts.map((o2) => o2.textContent.trim());
      });
      o.mesure("s48c_options_braun_05_09", optBraun);
    } finally {
      // ---------- RENDU (finally) : permis de Braun remis a 12.03.2029 (troupe partagee) ----------
      if (restaurationNecessaire) {
        await profilWechseln(page, o, "Administrator");
        await profilWechseln(page, o, "Fuhrpark");
        const navFsR = await naviZu(page, o, "FUHRPARK", "Führerscheine");
        if (navFsR.ok) {
          await o.attendre(1000);
          await poserPermis(page, o, "s48c_restore", "2029-03-12");
          await o.attendre(800);
          const cR = await corps(page);
          const idxR = cR.indexOf("BRAUN") >= 0 ? cR.indexOf("BRAUN") : cR.indexOf("Braun");
          const ligneR = idxR >= 0 ? cR.slice(Math.max(0, idxR - 5), idxR + 120) : "absent";
          o.mesure("s48c_ligne_braun_apres_restauration", ligneR);
          o.ok(/12\.03\.2029/.test(ligneR), `s48c : RENDU — permis de Braun remis a « 12.03.2029 » (lu ligne: « ${ligneR} »)`);
        }
      }
    }
  },
};
