// ============================================================
//  05.09.2026 (KONF2, voie1) — SUITE de s32-s33-s34-konf2-voie1.schirm.mjs.
//
//  Le premier passage a confirme S32 en entier et trois branches de S33
//  (Fahrgemeinschaft, Unterkunft, cablage) au geste. Deux points restaient
//  MAL MESURES, PAR DEFAUT D'INSTRUMENT (jamais un defaut de l'app) :
//    (a) Material — le PREMIER article "Ausgeben / Zurücknehmen" trouve a
//        l'ecran portait 0 « im Lager » (6 déjà dehors) : le bouton final
//        « Ausgabe verbindlich buchen » restait desactive, motif LU a
//        l'ecran (« Keine Ausgabe möglich: Dieser Artikel ist nicht im
//        Lager. ») — aucune Ausgabe n'a donc ete creee, la branche Material
//        de S33 n'a pas ete armee du tout. Ce passage choisit un article
//        dont le nombre « im Lager » lu est > 0.
//    (b) Verlauf — recherche par le champ .inp.search suivie d'un scan des
//        <tr> : 0 ligne trouvee, alors que le retrait avait reussi (toast,
//        cascade laissee 4.5 s). Meme famille que S17/S18 (KONF2, meme
//        voie) : un journal partage tres charge peut rendre une fenetre qui
//        ne contient pas encore l'entree la plus recente. Ce passage
//        EXPORTE LE CSV REEL (interception CDP, meme geste que S18) : il
//        contient le magasin ENTIER, independamment de la fenetre rendue.
//    (c) Lohn-Monat — lu au depot (src/lib/woche.js, torBestaetigt/
//        BESTAETIGUNG_PFLICHT_AB) : une Schicht posee apres le 04.08.2026
//        ne compte (`wirk.zaehlt`) qu'UNE FOIS CONFIRMEE (Bestätigungs-Tor).
//        Le temoin S33 n'a jamais ete confirme (aucun compte de connexion
//        ne lui a ete donne, la porte admin-accounts etant deja cassee ce
//        soir — meme fait que S32). Ce passage le CONSTATE PAR LA LECTURE
//        DIRECTE de la barre des mois du Lohn-Monat (le mois de septembre
//        y figure-t-il avec une ligne du temoin, ou est-il absent faute de
//        Schicht confirmee ?) plutot que de forcer une confirmation qui
//        exigerait une session Mitarbeiter hors de portee ce soir.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WITNESS = "P-KETTE-KONF2-V1-S33";
const WITNESS_B = "P-KETTE-KONF2-V1-S33B";
const WITNESS_B_EMAIL = "p-kette-konf2-v1-s33b@josan-test.invalid";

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
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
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

// ---------- (a) Verlauf par export CSV reel (interception CDP) ----------
async function verlaufParCsv(page, o) {
  await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  await o.attendre(2500);
  const dossier = mkdtempSync(join(tmpdir(), "s33-verlauf-csv-"));
  const cdp = await page.createCDPSession();
  let csvTexte = null;
  try {
    await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });
    const csvOk = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /CSV/.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s33_verlauf_csv_bouton_clique", csvOk);
    if (csvOk) {
      let noms = [];
      for (let i = 0; i < 24 && noms.length === 0; i++) {
        await o.attendre(500);
        noms = readdirSync(dossier).filter((f) => !/\.crdownload$/i.test(f) && statSync(join(dossier, f)).size > 0);
      }
      if (noms.length) csvTexte = readFileSync(join(dossier, noms[0]), "utf8");
    }
  } finally {
    try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); } catch { /* rendu au mieux */ }
    try { await cdp.detach(); } catch { /* rendu au mieux */ }
    try { rmSync(dossier, { recursive: true, force: true }); } catch { /* rendu au mieux */ }
  }
  if (!csvTexte) { o.mesure("s33_verlauf_csv_absent", true); return { ok: false }; }
  const lignes = csvTexte.split(/\r?\n/).filter(Boolean);
  const lignesTemoin = lignes.filter((l) => l.includes(WITNESS));
  const LABELS = ["Fahrer entfallen — Mitarbeiter entfernt", "Mitfahrer entfallen — Mitarbeiter entfernt",
    "Belegung beendet", "Ausgabe offen nach Austritt", "Mitarbeiter entfernt"];
  const labelsTrouves = LABELS.filter((lab) => lignesTemoin.some((l) => l.includes(lab)));
  const res = { ok: true, entete: lignes[0] || "", nbLignesTotal: lignes.length, nbLignesTemoin: lignesTemoin.length,
    lignesTemoinEchantillon: lignesTemoin.slice(0, 12), labelsTrouves };
  o.mesure("s33_verlauf_csv_resultat", res);
  return res;
}

// ---------- (c) Lohn-Monat — la barre des mois, lue directement ----------
async function lohnMonatDiag(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
  await o.attendre(2500);
  await klickBoutonExact(page, "Alle Mitarbeiter");
  await o.attendre(1500);
  const res = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const barre = norm((document.querySelector(".plan-toolbar") || {}).innerText || "");
    const toutesLesLignes = [...document.querySelectorAll("tr.lm-row")].map((tr) => norm(tr.innerText).slice(0, 140));
    const contientTemoinQuelquePart = norm(document.body.innerText).includes(witness);
    return { barreMois: barre.slice(0, 300), nbLignesTotal: toutesLesLignes.length,
      lignesEchantillon: toutesLesLignes.slice(0, 10), contientTemoinQuelquePart };
  }, WITNESS);
  o.mesure("s34_lohnmonat_diag", res);
  return res;
}

// ---------- (b) refaire Material sur un temoin B dedie, article AVEC stock ----------
async function assurerFicheB(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const deja = await ligneParValeurInput(page, "table.tbl-karten", WITNESS_B);
  if (deja) return { cree: false, deja: true };
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clic = await klickText(page, "+ Mitarbeiter");
  if (!clic) return { cree: false, motif: "bouton absent" };
  await o.attendre(1200);
  const trs = await page.$$("table.tbl-karten tbody tr");
  if (trs.length <= nAvant) return { cree: false, motif: "aucune ligne neuve" };
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false, motif: "input nom introuvable" };
  await setNativ(page, nameInput, WITNESS_B);
  await o.attendre(300);
  const emailInput = await derniere.$("td input[type=email]");
  if (emailInput) { await setNativ(page, emailInput, WITNESS_B_EMAIL); await o.attendre(300); }
  await o.attendre(1200);
  const verif = await ligneParValeurInput(page, "table.tbl-karten", WITNESS_B);
  return { cree: true, verifie: !!verif };
}

async function materialAusgebenAvecStock(page, o) {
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
    return { ok: false, motif: "aucun article avec « im Lager » > 0 trouve parmi " + cards.length + " cartes" };
  });
  o.mesure("s33b_mat_artikel_ouvert", ouverture);
  if (!ouverture.ok) return ouverture;
  await o.attendre(900);
  const starten = await klickBoutonExact(page, "Materialausgabe starten");
  o.mesure("s33b_mat_starten", starten);
  await o.attendre(1000);
  const baustelleEtMenge = await page.evaluate(() => {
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
    const baustelleSel = modal.querySelector("select");
    let baustelleChoisie = null;
    if (baustelleSel) { const opt = [...baustelleSel.options].find((op) => op.value); if (opt) { setV(baustelleSel, opt.value); baustelleChoisie = norm(opt.textContent); } }
    const menge = modal.querySelector('input[type=number]');
    if (menge && !menge.value) setV(menge, "1");
    return { ok: true, baustelleChoisie, mengeValeur: menge ? menge.value : null };
  });
  o.mesure("s33b_mat_baustelle_menge", baustelleEtMenge);
  await o.attendre(700);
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
    let fait = false; let mode = null;
    for (const sel of [...modal.querySelectorAll("select")]) {
      const opt = [...sel.options].find((op) => norm(op.textContent) === witness);
      if (opt) { setV(sel, opt.value); fait = true; mode = "select"; break; }
    }
    if (!fait) {
      const inp = modal.querySelector('input[list="mat-empfaenger"]');
      if (inp) { setV(inp, witness); fait = true; mode = "input"; }
    }
    return { ok: fait, mode };
  }, WITNESS_B);
  o.mesure("s33b_mat_empfaenger", empf);
  await o.attendre(700);
  await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return;
    const lab = [...modal.querySelectorAll("label.lbl")].find((l) => (l.innerText || "").includes("Warum NICHT"));
    if (lab) { const inp = lab.querySelector("input"); if (inp) { setter.call(inp, "P-KETTE Testfall B — armement Material seul"); inp.dispatchEvent(new Event("input", { bubbles: true })); } }
  });
  await o.attendre(400);
  const etatBouton = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mat-aktion-sheet button")].find((x) => (x.innerText || "").includes("Ausgabe verbindlich buchen"));
    return b ? { present: true, disabled: b.disabled, title: b.getAttribute("title") } : { present: false };
  });
  o.mesure("s33b_mat_bouton_buchen_etat", etatBouton);
  const buchen = await klickBoutonExact(page, "Ausgabe verbindlich buchen");
  o.mesure("s33b_mat_buchen_klick", buchen);
  await o.attendre(1800);
  const toast = await toastTexte(page);
  o.mesure("s33b_mat_toast", toast);
  return { ouverture, starten, baustelleEtMenge, empf, etatBouton, buchen, toast };
}

async function witnessBEntfernen(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const ligne = await ligneParValeurInput(page, "table.tbl-karten", WITNESS_B);
  if (!ligne) { o.mesure("s33b_retrait_ligne_absente", true); return { ok: false }; }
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
  o.mesure("s33b_retrait", { clicX, rempli, confirmClic });
  await o.attendre(4500);
  return { ok: !!(clicX && rempli && confirmClic.ok) };
}

async function liesMaterialApresB(page, o) {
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
    }, WITNESS_B);
  };
  const uebersicht = await lireTab("Übersicht");
  const bericht = await lireTab("Bericht");
  o.mesure("s33b_mat_apres_retrait", { uebersicht, bericht });
  return { uebersicht, bericht };
}

export const probe = {
  nom: "s32-s33-s34-konf2-voie1-suite",
  braucht: "sitzung",
  origine: "SUITE de s32-s33-s34-konf2-voie1 — corrige trois defauts d'instrument (article sans stock, fenetre Verlauf, precondition Lohn-Monat) sans toucher au sol deja pose",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    try { bilan.verlauf_csv = await verlaufParCsv(page, o); } catch (e) { bilan.verlauf_csv = { erreur: String((e && e.message) || e) }; }
    try { bilan.lohnmonat_diag = await lohnMonatDiag(page, o); } catch (e) { bilan.lohnmonat_diag = { erreur: String((e && e.message) || e) }; }

    try { bilan.ficheB = await assurerFicheB(page, o); } catch (e) { bilan.ficheB = { erreur: String((e && e.message) || e) }; }
    try { bilan.materialB = await materialAusgebenAvecStock(page, o); } catch (e) { bilan.materialB = { erreur: String((e && e.message) || e) }; }
    try { bilan.retraitB = await witnessBEntfernen(page, o); } catch (e) { bilan.retraitB = { erreur: String((e && e.message) || e) }; }
    try { bilan.materialB_apres = await liesMaterialApresB(page, o); } catch (e) { bilan.materialB_apres = { erreur: String((e && e.message) || e) }; }

    o.mesure("bilan_suite", bilan);
  },
};
