// ============================================================
//  05.09.2026 (KONF2, voie1) — 3e et DERNIER essai de la branche Material de
//  S33 (repariert[2] + moitie Material de repariert[5]). Les deux essais
//  precedents ont chacun bute sur un defaut d'INSTRUMENT DIFFERENT, jamais
//  sur l'app : (1) premier article choisi a 0 « im Lager » (bouton final
//  desactive, motif lu) ; (2) temoin B sans aucun Einsatz -> `istGeplant`
//  faux -> champ « Warum NICHT ein Eingeplanter? » requis, jamais rempli a
//  temps (bouton desactive, motif lu — encore une lecture honnete, jamais
//  un vert fabrique).
//
//  Ce passage REUTILISE LE NOM DU TEMOIN DE S33 (« P-KETTE-KONF2-V1-S33 ») :
//  sa fiche a ete retiree (S33 deja confirme), mais son Kasten Wochenplan
//  (« P-KETTE-KONF2-V1-S33-BAU », jour actif, « Gemeldet als » = ce nom)
//  SURVIT — seules les cases APRES le jour du depart se vident, et le jour
//  etait AUJOURD'HUI. Recreer une fiche du MEME nom (un « rehire », garde
//  n°34-2 : « qui revient n'est plus parti », testee au passage comme
//  benefice secondaire) rend ce nom A NOUVEAU « eingeplant » sur ce Kasten,
//  sans reconstruire le Wochenplan : l'article choisi porte du stock reel
//  (« im Lager » > 0, verifie), et la Baustelle choisie dans le formulaire
//  d'Ausgabe est EXPLICITEMENT celle du Kasten — le champ « Warum NICHT… »
//  ne doit alors plus jamais apparaitre.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const WITNESS = "P-KETTE-KONF2-V1-S33";
const WITNESS_EMAIL = "p-kette-konf2-v1-s33@josan-test.invalid";
const BAU = "P-KETTE-KONF2-V1-S33-BAU";

function klickBoutonExact(page, texte) {
  return page.evaluate((t) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const btns = [...document.querySelectorAll("button")]
      .filter((b) => { const n = norm(b.innerText); return n === t || n.endsWith(t); });
    const b = btns.find((x) => !x.disabled) || btns[0];
    if (!b) return { ok: false };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, disabled: !!b.disabled };
  }, texte);
}
async function setNativ(page, handle, valeur) {
  await page.evaluate((el, v) => {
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
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}
async function ligneParValeurInput(page, tableSel, valeur) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const v = await page.evaluate((el) => { const i = el.querySelector("td input.inp.cell"); return i ? i.value : null; }, tr);
    if (v === valeur) return tr;
  }
  return null;
}
async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}

async function assurerWitnessRehire(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const deja = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (deja) { o.mesure("s33c_fiche_deja_presente", true); return { cree: false, deja: true }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clic = await klickText(page, "+ Mitarbeiter");
  if (!clic) return { cree: false, motif: "bouton absent" };
  await o.attendre(1200);
  const trs = await page.$$("table.tbl-karten tbody tr");
  if (trs.length <= nAvant) return { cree: false, motif: "aucune ligne neuve" };
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false, motif: "input nom introuvable" };
  await setNativ(page, nameInput, WITNESS);
  await o.attendre(300);
  const emailInput = await derniere.$("td input[type=email]");
  if (emailInput) { await setNativ(page, emailInput, WITNESS_EMAIL); await o.attendre(300); }
  await o.attendre(1200);
  const verif = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  o.mesure("s33c_fiche_rehire_verif", !!verif);
  return { cree: true, verifie: !!verif };
}

async function materialAusgebenFinal(page, o) {
  await naviZu(page, o, "PLANUNG", "Material");
  await o.attendre(1800);
  await klickBoutonExact(page, "QR-Verfolgung");
  await o.attendre(1500);
  await klickBoutonExact(page, "Artikel");
  await o.attendre(1500);
  const ouverture = await page.evaluate(() => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cards = [...document.querySelectorAll(".mat-qr-karte")];
    for (const c of cards) {
      const txt = norm(c.innerText || "");
      const mm = txt.match(/(\d+)\s*im Lager/);
      const n = mm ? parseInt(mm[1], 10) : 0;
      if (n > 0) {
        const btn = [...c.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Ausgeben"));
        if (btn && !btn.disabled) { btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true, artikel: txt.slice(0, 90), stock: n }; }
      }
    }
    return { ok: false, motif: "aucun article avec stock > 0" };
  });
  o.mesure("s33c_mat_artikel_ouvert", ouverture);
  if (!ouverture.ok) return ouverture;
  await o.attendre(900);
  const starten = await klickBoutonExact(page, "Materialausgabe starten");
  o.mesure("s33c_mat_starten", starten);
  await o.attendre(1000);
  // Baustelle : choisir EXPLICITEMENT celle du Kasten du temoin (le rend
  // « eingeplant » sans rien reconstruire) ; a defaut, premiere option reelle.
  const baustelle = await page.evaluate((bau) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return { ok: false, motif: "sheet introuvable" };
    const setV = (el, value) => {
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
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = modal.querySelector("select");
    if (!sel) return { ok: false, motif: "select Baustelle introuvable" };
    const options = [...sel.options].map((op) => norm(op.textContent));
    let opt = [...sel.options].find((op) => norm(op.textContent) === bau);
    let viaKasten = true;
    if (!opt) { opt = [...sel.options].find((op) => op.value); viaKasten = false; }
    if (opt) setV(sel, opt.value);
    const menge = modal.querySelector('input[type=number]');
    if (menge && !menge.value) setV(menge, "1");
    return { ok: !!opt, viaKasten, choisie: opt ? norm(opt.textContent) : null, optionsEchantillon: options.slice(0, 15) };
  }, BAU);
  o.mesure("s33c_mat_baustelle", baustelle);
  await o.attendre(900);
  const empf = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return { ok: false };
    const setV = (el, value) => {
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
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    let fait = false; let mode = null; let optgroup = null;
    for (const sel of [...modal.querySelectorAll("select")]) {
      const opt = [...sel.options].find((op) => norm(op.textContent) === witness);
      if (opt) {
        setV(sel, opt.value); fait = true; mode = "select";
        optgroup = opt.closest("optgroup") ? opt.closest("optgroup").getAttribute("label") : null;
        break;
      }
    }
    if (!fait) {
      const inp = modal.querySelector('input[list="mat-empfaenger"]');
      if (inp) { setV(inp, witness); fait = true; mode = "input"; }
    }
    return { ok: fait, mode, optgroup };
  }, WITNESS);
  o.mesure("s33c_mat_empfaenger", empf);
  // laisser React re-rendre (istGeplant/andere) avant de chercher le champ conditionnel
  await o.attendre(1200);
  const grundRempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return { present: false };
    const lab = [...modal.querySelectorAll("label")].find((l) => (l.innerText || "").includes("Warum NICHT"));
    if (!lab) return { present: false };
    const inp = lab.querySelector("input");
    if (!inp) return { present: true, inputTrouve: false };
    setter.call(inp, "P-KETTE Testfall — armement Material seul (3e essai)");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { present: true, inputTrouve: true };
  });
  o.mesure("s33c_mat_grund_champ", grundRempli);
  await o.attendre(500);
  const etatBouton = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mat-aktion-sheet button")].find((x) => (x.innerText || "").includes("Ausgabe verbindlich buchen"));
    return b ? { present: true, disabled: b.disabled, title: b.getAttribute("title") } : { present: false };
  });
  o.mesure("s33c_mat_bouton_buchen_etat", etatBouton);
  const buchen = await klickBoutonExact(page, "Ausgabe verbindlich buchen");
  o.mesure("s33c_mat_buchen_klick", buchen);
  await o.attendre(1800);
  const toast = await toastTexte(page);
  o.mesure("s33c_mat_toast", toast);
  return { ouverture, starten, baustelle, empf, grundRempli, etatBouton, buchen, toast };
}

async function witnessEntfernerFinal(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const ligne = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (!ligne) { o.mesure("s33c_retrait_ligne_absente", true); return { ok: false }; }
  const clicX = await page.evaluate((tr) => {
    const btn = tr.querySelector("button.edp-del");
    if (!btn) return false; btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, ligne);
  await o.attendre(1000);
  const rempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inp = document.querySelector(".modal-bg input.frage-voll");
    if (!inp) return false;
    setter.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  await o.attendre(400);
  const confirmClic = await page.evaluate(() => {
    const btn = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!btn || btn.disabled) return { ok: false, disabled: !!(btn && btn.disabled) };
    btn.click(); return { ok: true };
  });
  o.mesure("s33c_retrait", { clicX, rempli, confirmClic });
  await o.attendre(4500);
  return { ok: !!(clicX && rempli && confirmClic.ok) };
}

async function liesMaterialApresFinal(page, o) {
  await naviZu(page, o, "PLANUNG", "Material");
  await o.attendre(1800);
  await klickBoutonExact(page, "QR-Verfolgung");
  await o.attendre(1800);
  const lireTab = async (tabTexte) => {
    await klickBoutonExact(page, tabTexte);
    await o.attendre(1500);
    return page.evaluate((witness) => {
      const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
      const chips = [...document.querySelectorAll(".kf-chip.rot")]
        .filter((c) => /Empfänger entfernt/i.test(c.innerText || "") || /Empfänger entfernt/i.test(c.getAttribute("title") || ""));
      const bodyTxt = norm(document.body.innerText);
      return { chipTrouve: chips.length > 0, chipTexte: chips[0] ? norm(chips[0].innerText) : null,
        chipTitle: chips[0] ? chips[0].getAttribute("title") : null, temoinVisible: bodyTxt.includes(witness) };
    }, WITNESS);
  };
  const uebersicht = await lireTab("Übersicht");
  const bericht = await lireTab("Bericht");
  o.mesure("s33c_mat_apres_retrait", { uebersicht, bericht });
  return { uebersicht, bericht };
}

export const probe = {
  nom: "s32-s33-s34-konf2-voie1-mat3",
  braucht: "sitzung",
  origine: "3e essai cible de la branche Material de S33 — rehire du meme nom pour heriter du Kasten deja arme (eingeplant), article choisi avec stock reel",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    try { bilan.fiche = await assurerWitnessRehire(page, o); } catch (e) { bilan.fiche = { erreur: String((e && e.message) || e) }; }
    try { bilan.material = await materialAusgebenFinal(page, o); } catch (e) { bilan.material = { erreur: String((e && e.message) || e) }; }
    try { bilan.retrait = await witnessEntfernerFinal(page, o); } catch (e) { bilan.retrait = { erreur: String((e && e.message) || e) }; }
    try { bilan.mat_apres = await liesMaterialApresFinal(page, o); } catch (e) { bilan.mat_apres = { erreur: String((e && e.message) || e) }; }

    o.mesure("bilan_mat3", bilan);
  },
};
