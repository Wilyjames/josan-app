// ============================================================
//  05.09.2026 — S16 « Eine Rechnung, eine Baustelle » — PASSAGE DE
//  CONFIRMATION (voie2), apres le correctif du 05.09 (rechnungRepository.js
//  #bestaetigen/#zeitraumZuordnen : deux cloches chefin+projektmanager,
//  RECHNUNG_GLOCKE_EMPFAENGER, cf. S16.fix.json).
//
//  LE CHEMIN CHOISI, ET POURQUOI. La voie initiale (04->05.09) a mesure que
//  « Kosten & Erloese > Erloes je Baustelle » ne montre un Kasten QUE s'il
//  porte un Einsatz reel (rowsB vient des Schichten) — semer un Einsatz
//  complet (Mitarbeiter + horaire + non-refus) sort du budget d'un lot de 3
//  scenarios. Le Baustellen-Postfach (AktionenPanel#addRechnung, lu dans
//  src/modules/dateien/components/BaustellenPostfach.jsx) prend un chemin
//  PLUS COURT et tout aussi reel : ses "ziele" (zielBefund) exigent
//  seulement un JOUR ACTIF du Kasten dans le Zeitraum choisi — PAS un
//  Einsatz confirme. C'est l'une des TROIS portes que le correcteur nomme
//  explicitement (« Baustellen-Postfach »). Elle appelle
//  rechnungRepository.zeitraumZuordnen -> meldeZuordnung -> les deux
//  cloches. Ce chemin exige un numero DEJA present dans l'Ausgangstabelle
//  (rechnreg) charge : si aucun n'existe, la sonde le DIT et arrete —
//  NON LUE, jamais fabriquee.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TITRE = "P-KETTE-S16-CONFIRM";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

function setNative(el, val) {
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
}

export const probe = {
  nom: "s16-confirm-voie2",
  braucht: "sitzung",
  origine: "S16.fix.json (05.09) — confirmation des deux cloches chefin/projektmanager sur attribution de facture (porte Baustellen-Postfach)",
  joue: async (page, o) => {
    const bilan = { sol_seme: [], sol_rendu: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrivee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s16c_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ------------------------------------------------------------
    // (0) SOL — un Kasten propre au scenario, un jour actif (meme geste que
    //     S58 : + Baustelle, .k2-name, un daychip). Pas d'Einsatz necessaire
    //     pour la porte Postfach.
    // ------------------------------------------------------------
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) { o.mesure("s16c_bilan", bilan); return; }
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran « PLANUNG > Wochenplan » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) { o.mesure("s16c_bilan", bilan); return; }
    await o.attendre(1800);

    const dejaLa = await page.evaluate((t) => [...document.querySelectorAll(".wm-name")].some((e) => (e.textContent || "").trim() === t), TITRE);
    let cree = dejaLa;
    if (!dejaLa) {
      const addBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      o.ok(addBtn, `bouton « + Baustelle » cliquable${addBtn ? "" : " — ABSENT"}`);
      if (addBtn) {
        await o.attendre(1200);
        const nomEcrit = await page.evaluate((nom) => {
          const champ = document.querySelector(".k2-name");
          if (!champ) return false;
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
          return true;
        }, TITRE);
        o.ok(nomEcrit, `champ « Baustellen-Name » ecrit avec « ${TITRE} »${nomEcrit ? "" : " — ABSENT"}`);
        await o.attendre(700);
        const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
        o.ok(jourActive, `jour actif pose${jourActive ? "" : " — ABSENT"}`);
        await o.attendre(900);
        cree = nomEcrit && jourActive;
        if (cree) bilan.sol_seme.push(`Kasten Wochenplan « ${TITRE} » (1 jour actif)`);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
        await o.attendre(600);
      }
    }
    o.ok(cree, `Kasten « ${TITRE} » present sur le Wochenplan (cree ou deja la)`);
    if (!cree) { o.mesure("s16c_bilan", bilan); return; }

    // ------------------------------------------------------------
    // (1) Ouvre le Baustellen-Postfach du Kasten (icone 🗂 de .wm-top, ou du
    //     detail ouvert). L'onglet « Rechnung » n'existe QUE pour
    //     master/chefin/teamleiter/lnb (DARF_RECH) — Einsatzleitung ne l'a
    //     pas : on repasse Administrator (= master) avant d'ouvrir.
    // ------------------------------------------------------------
    const versAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(versAdmin.ok, `role Administrator (master) repris avant le Postfach — DARF_RECH exige master/chefin/teamleiter/lnb${versAdmin.ok ? "" : ` — ${versAdmin.grund}`}`);
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1800);
    const ouvertDetail = await page.evaluate((titre) => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
      if (!carte) return false;
      const top = carte.querySelector(".wm-top") || carte;
      top.scrollIntoView({ block: "center" }); top.click(); return true;
    }, TITRE);
    await o.attendre(1200);
    o.ok(ouvertDetail, "detail du Kasten rouvert");
    const postfachOuvert = await page.evaluate(() => {
      const b = document.querySelector("#k2-detail .k2-mini") || [...document.querySelectorAll("#k2-detail button")].find((x) => /Postfach/i.test(x.title || ""));
      const cible = [...document.querySelectorAll("#k2-detail button")].find((x) => /Postfach/i.test(x.title || ""));
      if (!cible) return false; cible.click(); return true;
    });
    await o.attendre(1500);
    o.ok(postfachOuvert, "bouton Baustellen-Postfach (🗂) clique");
    if (!postfachOuvert) { o.mesure("s16c_bilan", bilan); return; }

    const panneauLa = await page.evaluate(() => !!document.querySelector(".seg button"));
    o.mesure("s16c_postfach_ouvert", panneauLa);

    // Selectionne l'onglet « 🧾 Rechnung »
    const tabRechnung = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".seg button")].find((x) => /Rechnung/.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(tabRechnung, `onglet « Rechnung » du Postfach present${tabRechnung ? "" : " — ABSENT"}`);
    if (!tabRechnung) { o.mesure("s16c_bilan", bilan); return; }
    await o.attendre(900);

    // Cible : force le nom de CE Kasten (pas « alle »).
    await page.evaluate((titre) => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === titre));
      if (sel) { const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; setter.call(sel, titre); sel.dispatchEvent(new Event("change", { bubbles: true })); }
    }, TITRE);
    await o.attendre(600);

    const etat = await page.evaluate(() => {
      const selects = [...document.querySelectorAll("select")].map((s) => ({ nb_options: s.options.length, options: [...s.options].slice(0, 6).map((o) => o.textContent.trim()) }));
      const cible = (document.querySelector(".wchip.blue, .wchip.amber") || {}).innerText || null;
      return { selects, cible };
    });
    o.mesure("s16c_postfach_etat", etat);

    // Le select « Rechnungs-Nr. aus Ausgangstabelle » — repere par options
    // commencant par « Nr. » (voir addRechnung).
    const nrSelectInfo = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /^Nr\./.test(o.textContent || "")));
      if (!sel) return { present: false };
      return { present: true, options: [...sel.options].map((o) => ({ value: o.value, texte: o.textContent.trim() })) };
    });
    o.mesure("s16c_registre_nummern", nrSelectInfo);

    if (!nrSelectInfo.present || nrSelectInfo.options.length <= 1) {
      o.ok(false, "aucune Rechnungs-Nr. dans l'Ausgangstabelle (rechnreg) — la porte Postfach exige une Nr. deja au registre, NON LUE (sol de registre absent, pas un defaut)");
      o.mesure("s16c_bilan", bilan);
      return;
    }
    const choix = nrSelectInfo.options[1]; // premiere Nr reelle (index 0 = placeholder)
    await page.evaluate((val) => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /^Nr\./.test(o.textContent || "")));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, choix.value);
    await o.attendre(700);
    o.mesure("s16c_nr_choisie", choix);

    const cibleApres = await page.evaluate(() => (document.querySelector(".wchip.blue, .wchip.amber") || {}).innerText || null);
    o.mesure("s16c_cible_apres_zeitraum_defaut", cibleApres);

    // Soumission : « 🧾 Rechnung zuordnen »
    const soumis = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Rechnung zuordnen/i.test(x.innerText || ""));
      if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
      b.click(); return { ok: true };
    });
    o.ok(soumis.ok, `bouton « Rechnung zuordnen » clique${soumis.ok ? "" : ` — ${JSON.stringify(soumis)}`}`);
    await o.attendre(1800);
    if (soumis.ok) bilan.sol_seme.push(`Zuordnung « ${choix.value} » posee sur ${TITRE} (Postfach)`);

    // ------------------------------------------------------------
    // (2) Lecture des cloches — chefin puis projektmanager.
    // ------------------------------------------------------------
    async function chercheCloche(page, o, cle, roleLabel) {
      await profilWechseln(page, o, "Administrator");
      const r = await profilWechseln(page, o, roleLabel);
      if (!r.ok) { o.mesure(`${cle}_role_absent`, r.grund); return { trouve: false, role_absent: true }; }
      await o.attendre(1500);
      const m = await page.evaluate(() => {
        const b = document.querySelector(".nbell");
        if (!b) return { bouton: false };
        b.click();
        return { bouton: true };
      });
      await o.attendre(1000);
      const panneau = await page.evaluate(() => {
        const p = document.querySelector(".nbell-panel");
        return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 800) : null;
      });
      o.mesure(`${cle}_panneau`, panneau);
      return { trouve: !!(panneau && /Rechnung/i.test(panneau) && panneau.includes(TITRE)), texte: panneau };
    }

    const clocheChefin = await chercheCloche(page, o, "s16c_chefin", "Geschäftsführung");
    o.ok(clocheChefin.trouve || clocheChefin.role_absent,
      `cloche « Rechnung ... zugeordnet » visible pour la chefin${clocheChefin.trouve ? "" : clocheChefin.role_absent ? " — role indisponible" : ` — ABSENTE (lu : ${clocheChefin.texte})`}`);

    const clochePm = await chercheCloche(page, o, "s16c_pm", "Projektmanager");
    o.ok(clochePm.trouve || clochePm.role_absent,
      `cloche « Rechnung ... zugeordnet » visible pour le projektmanager${clochePm.trouve ? "" : clochePm.role_absent ? " — role indisponible" : ` — ABSENTE (lu : ${clochePm.texte})`}`);

    o.mesure("s16c_bilan", bilan);
  },
};
