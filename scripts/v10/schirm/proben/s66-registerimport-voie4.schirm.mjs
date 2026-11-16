// ============================================================
//  05.09.2026 — S66 · « Eine Rechnung, eine Baustelle — und der
//  Registerimport » (voie4, JOUE — pas une reconnaissance).
//
//  La premiere vague (04.09) a cherche le mecanisme central (import Excel
//  du Rechnungsausgang, 3 Vorschlaege par A-Nr, accepter x2, refuser +
//  reposer en mode periode) au mauvais endroit (STEUERUNG > Kosten &
//  Erlose lu comme "Mitarbeiter-Ansicht", STATISTIK > Kosten-Zuordnung
//  lu comme un tableau de regles par TYPE de cout). Lu au code cette
//  fois (src/legacy/App.jsx#FinanzenView, src/modules/ln/rechnung.js,
//  RechnungAbgleich.jsx) puis VERIFIE a l'ecran : l'import vit dans
//  STEUERUNG > Kosten & Erlose, onglet "Stammdaten" (le texte d'aide dit
//  "Daten" — ecart de copie, pas un ecran absent) ; la Zuordnung/
//  Vorschlag/refus/periode vit dans PLANUNG > Leistungsnachweise (role
//  LN-Management), onglet "Rechnungen" (RechnungAbgleich.jsx).
//
//  SOL SEME (verifie d'abord a l'ecran — sonde s66-67-70-sol-check-
//  voie4) : P-4103 "Frankfurt Ost Gleis 7" existait deja (KW36, Di
//  01.09, sans A-Nr) — pose par une autre voie (troupe AUTEUR4 commune,
//  non rendue). Cette sonde AJOUTE (additif, rien retire) : son A-Nr
//  "A-2026-4103" ; deux Kaesten neufs "P-4101 Hanau-Nord" (KW36) et
//  "P-4102 Offenbach Sued" (KW37), chacun avec un jour actif + A-Nr +
//  un Mitarbeiter FICTIF deja seme par une autre voie (jamais un des 66
//  reels). Un registre Excel de test (3 lignes, montants et numeros de
//  facture repris du "decor" AUTEUR4 : RE-2026-0912/0938/0951) est
//  construit dans le scratchpad du mesureur puis uploade par le VRAI
//  geste (input[type=file][accept=.xlsx]).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { privatLesen } from "../../../privat/namen.mjs";

const XLSX_PATH = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s66-registre.xlsx";
const B1 = "P-4101 Hanau-Nord";
const B2 = "P-4102 Offenbach Sued";
const B3_TITRE_ATTENDU = "P-4103 Frankfurt Ost Gleis 7";
const TEMOIN_MA = "P-R01-VOLLZEIT"; // temoin fictif deja seme (AUTEUR1), jamais un des 66 reels

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const corpsMain = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.body;
  return (m.innerText || "").replace(/\s+/g, " ");
});

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function boiteFrageRemplir(page, o, { mot = null, motif = null } = {}) {
  await o.attendre(1000);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  if (mot) await page.evaluate((mot) => {
    const inp = [...document.querySelectorAll(".modal-bg input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
    if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true })); }
  }, mot);
  if (motif) await page.evaluate((motif) => {
    const c = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")].find((i) => /Grund/i.test(i.getAttribute("aria-label") || ""));
    if (c) { const s = Object.getOwnPropertyDescriptor(c.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set; s.call(c, motif); c.dispatchEvent(new Event("input", { bubbles: true })); }
  }, motif);
  await o.attendre(400);
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click(); return { ok: true };
  });
}

async function kastenOeffnen(page, o, titre, motCle) {
  const r = await page.evaluate(({ titre, motCle }) => {
    const cartes = [...document.querySelectorAll(".wm-card")];
    const noms = cartes.map((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim());
    const carte = cartes.find((c, i) => noms[i] === titre)
      || cartes.find((c, i) => motCle && noms[i].includes(motCle));
    if (!carte) return { ok: false, noms };
    carte.scrollIntoView({ block: "center" }); carte.click(); return { ok: true, noms };
  }, { titre, motCle });
  o.mesure(`s66_wmcards_vus_pour_${motCle || titre}`, r.noms);
  if (!r.ok) return false;
  await o.attendre(1200);
  // Le nom du Kasten vit dans la VALEUR d'un <input> (.k2-name) : innerText
  // ne le voit jamais (piege mesure ce 05.09 — le detail etait bel et bien
  // ouvert, la verification textuelle rendait faux). On lit .value.
  return page.evaluate(({ titre, motCle }) => {
    const d = document.getElementById("k2-detail");
    if (!d) return false;
    const champNom = d.querySelector(".k2-name");
    const val = champNom ? champNom.value : "";
    return motCle ? val.includes(motCle) : val === titre;
  }, { titre, motCle });
}

/** Cree un Kasten (nom + jour actif). Retourne l'index de jour active (0=Mo). */
async function kastenCreer(page, o, titre, jourIdx) {
  const corpsAvant = await corps(page);
  if (corpsAvant.includes(titre)) { o.mesure(`s66_deja_present_${titre}`, true); return { ok: true, deja: true }; }
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!addBtn) return { ok: false, grund: "bouton + Baustelle absent" };
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  await o.attendre(600);
  const jourActive = await page.evaluate((idx) => {
    const chips = document.querySelectorAll(".k2-days .daychip");
    const b = chips[idx];
    if (!b) return false; b.click(); return true;
  }, jourIdx);
  await o.attendre(1000);
  return { ok: !!(nomEcrit && jourActive), nomEcrit, jourActive };
}

/** Pose l'A-Nr sur le (seul) jour actif du Kasten OUVERT — seul le jour
 *  actif rend son editeur complet (uhrzeit/kunde/A-Nr.), d'ou un SEUL champ
 *  « A-Nr. » present dans #k2-detail quel que soit l'index du jour choisi
 *  (mesure directe, 05.09 : « total trouve: 1 » quel que soit jourIdx). */
async function anrPoser(page, o, _jourIdxIgnore, valeur) {
  return page.evaluate((valeur) => {
    const champs = [...document.querySelectorAll('#k2-detail input[placeholder="A-Nr."]')];
    const champ = champs[0];
    if (!champ) return { ok: false, grund: `aucun champ A-Nr. dans #k2-detail (total trouve: ${champs.length})` };
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, valeur); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return { ok: true, relu: champ.value };
  }, valeur);
}

/** Ajoute un Mitarbeiter (temoin) au jour `jourLabel` (ex: "Dienstag"). */
async function mitarbeiterAjouter(page, o, jourLabel, nom, fonction) {
  const r = await page.evaluate(({ jour, nom }) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
    if (idx === -1) return { ok: false, motif: `jour ${jour} introuvable` };
    let table = null, addBtn = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) {
      const el = tous[i];
      if (!table && el.tagName === "TABLE") table = el;
      if (!addBtn && el.tagName === "BUTTON" && /\+ ?Mitarbeiter/.test(el.innerText || "")) addBtn = el;
      if (table && addBtn) break;
    }
    if (!table) return { ok: false, motif: "table introuvable" };
    const dejaLa = [...table.querySelectorAll("tbody tr input")].some((i) => i.value === nom);
    if (dejaLa) return { ok: true, deja: true };
    if (!addBtn) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
    addBtn.scrollIntoView({ block: "center" }); addBtn.click();
    return { ok: true, declenche: true };
  }, { jour: jourLabel, nom });
  if (!r.ok || r.deja) return r;
  await o.attendre(700);
  const rempli = await page.evaluate(({ jour, nom, fonction }) => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === jour);
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
    if (!table) return { ok: false };
    const rows = [...table.querySelectorAll("tbody tr")];
    const row = rows[rows.length - 1];
    if (!row) return { ok: false };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInp = row.querySelector('input[list="k2-manames"]');
    const funcSel = row.querySelector("select");
    if (nameInp) { setter.call(nameInp, nom); nameInp.dispatchEvent(new Event("input", { bubbles: true })); nameInp.dispatchEvent(new Event("change", { bubbles: true })); nameInp.blur(); }
    if (funcSel && fonction) {
      const opt = [...funcSel.options].find((o) => o.textContent.trim() === fonction);
      if (opt) { funcSel.value = opt.value; funcSel.dispatchEvent(new Event("change", { bubbles: true })); }
    }
    return { ok: !!nameInp };
  }, { jour: jourLabel, nom, fonction });
  await o.attendre(700);
  return { ok: rempli.ok, ajoute: true };
}

export const probe = {
  nom: "s66-registerimport-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S66 — Eine Rechnung, eine Baustelle — und der Registerimport (JOUE)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [], non_joue: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s66_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ---- Garde-fou : les 66 Mitarbeiter reels sont-ils intacts AVANT de jouer ?
    // (incident du premier passage : un fichier de test a ete depose dans le
    // MAUVAIS input .xlsx — celui, GLOBAL, de loadFile/parseWorkbook, monte en
    // permanence sous Dispo — App.jsx l.1531 — plutot que celui, local, de
    // FinanzenView. Lu au code : parseWorkbook jette avant tout setData/
    // persistAll des qu'aucune feuille-semaine n'est trouvee (App.jsx l.1293
    // « Keine Wochenblätter gefunden ») — rien n'a ete ecrit. Verifie ici a
    // l'ecran, pas seulement au code.)
    const navStammAvant = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    if (navStammAvant.ok) {
      await o.attendre(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll("main.main button")].find((x) => (x.innerText || "").trim() === "Mitarbeiter"); if (b) b.click(); });
      await o.attendre(1200);
      const c = await corpsMain(page);
      //  16.11.2026 · NOMS-3f : la liste vit hors dépôt (privat/noms/s66-stammdaten-zeugen.json).
      const noms = privatLesen("s66-stammdaten-zeugen");
      const presents = Object.fromEntries(noms.map((n) => [n, c.includes(n)]));
      o.mesure("s66_garde_fou_mitarbeiter_reels_intacts", presents);
      o.ok(Object.values(presents).some(Boolean), `au moins un Mitarbeiter reel connu est visible dans Stammdaten > Mitarbeiter (roster intact)${Object.values(presents).some(Boolean) ? "" : " — AUCUN retrouve, extrait : " + c.slice(0, 500)}`);
    }

    // ============================================================
    // (0) SOL — Kaesten P-4101 (KW36) et P-4102 (KW37), A-Nr, temoin.
    // ============================================================
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `« PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) { o.mesure("s66_bilan", bilan); return; }
    await o.attendre(1500);

    // --- P-4101 sur la semaine COURANTE (KW36, Di = index 1, 01.09).
    // Idempotent : que le Kasten soit neuf ou deja present (relance de la
    // sonde), on ROUVRE et on complete ce qui manque (A-Nr, Mitarbeiter) —
    // jamais suppose fait du seul fait que la carte existe deja.
    const c1 = await kastenCreer(page, o, B1, 1);
    o.mesure("s66_kasten_p4101_cree", c1);
    o.ok(c1.ok, `Kasten « ${B1} » cree ou deja present (jour actif)${c1.ok ? "" : ` — ${JSON.stringify(c1)}`}`);
    if (c1.ok && c1.deja) {
      await o.attendre(400); await kastenOeffnen(page, o, B1, "4101"); await o.attendre(800);
      // Le toggle du jour actif (etat React pur, pas un <input> avec blur) peut
      // ne pas avoir survecu a la fermeture du navigateur d'un lauf precedent
      // (persistance non confirmee avant que schirm ne ferme Chrome) : on le
      // reactive si le jour n'est plus « on » (aucun champ A-Nr. dans le detail).
      const aChamp = await page.evaluate(() => !!document.querySelector('#k2-detail input[placeholder="A-Nr."]'));
      if (!aChamp) {
        o.mesure("s66_p4101_jour_reactivation_necessaire", true);
        await page.evaluate(() => { const b = document.querySelectorAll("#k2-detail .k2-days .daychip")[1]; if (b) b.click(); });
        await o.attendre(1200);
      }
    }
    if (c1.ok) {
      const anr1 = await anrPoser(page, o, 0, "A-2026-4101");
      o.mesure("s66_anr_p4101", anr1);
      o.ok(anr1.ok, `A-Nr « A-2026-4101 » posee sur ${B1}${anr1.ok ? "" : ` — ${anr1.grund}`}`);
      const ma1 = await mitarbeiterAjouter(page, o, "Dienstag", TEMOIN_MA, "100 SI");
      o.mesure("s66_mitarbeiter_p4101", ma1);
      bilan.sol_seme.push(`Kasten « ${B1} » (KW36, Di, A-Nr A-2026-4101, ${TEMOIN_MA})`);
    }
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(800);

    // --- A-Nr sur P-4103 (deja seme par une autre voie) — additif seulement.
    const ouvert3 = await kastenOeffnen(page, o, B3_TITRE_ATTENDU, "4103");
    o.mesure("s66_p4103_ouvert", ouvert3);
    if (ouvert3) {
      await o.attendre(600);
      const anr3 = await anrPoser(page, o, 0, "A-2026-4103");
      o.mesure("s66_anr_p4103", anr3);
      o.ok(anr3.ok, `A-Nr « A-2026-4103 » posee sur ${B3_TITRE_ATTENDU} (additif)${anr3.ok ? "" : ` — ${anr3.grund}`}`);
      if (anr3.ok) bilan.actes.push(`A-Nr A-2026-4103 ajoutee sur le Kasten deja seme ${B3_TITRE_ATTENDU} (additif, rien retire)`);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(800);
    } else {
      const diag = await page.evaluate(() => (document.getElementById("k2-detail") || {}).innerText || "AUCUN #k2-detail ouvert");
      o.mesure("s66_p4103_diag_k2detail", diag.slice(0, 500));
      o.ok(false, `Kasten « ${B3_TITRE_ATTENDU} » retrouve pour y ajouter l'A-Nr — ABSENT ou detail non confirme`);
    }

    // --- Semaine suivante (KW37) pour P-4102.
    const semaineSuivante = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "›");
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s66_nav_kw37", semaineSuivante);
    await o.attendre(1800);
    const c2 = await kastenCreer(page, o, B2, 0);
    o.mesure("s66_kasten_p4102_cree", c2);
    o.ok(c2.ok, `Kasten « ${B2} » cree ou deja present (jour actif)${c2.ok ? "" : ` — ${JSON.stringify(c2)}`}`);
    if (c2.ok && c2.deja) {
      await o.attendre(400); await kastenOeffnen(page, o, B2, "4102"); await o.attendre(800);
      const aChamp = await page.evaluate(() => !!document.querySelector('#k2-detail input[placeholder="A-Nr."]'));
      if (!aChamp) {
        o.mesure("s66_p4102_jour_reactivation_necessaire", true);
        await page.evaluate(() => { const b = document.querySelectorAll("#k2-detail .k2-days .daychip")[0]; if (b) b.click(); });
        await o.attendre(1200);
      }
    }
    if (c2.ok) {
      const anr2 = await anrPoser(page, o, 0, "A-2026-4102");
      o.mesure("s66_anr_p4102", anr2);
      o.ok(anr2.ok, `A-Nr « A-2026-4102 » posee sur ${B2}${anr2.ok ? "" : ` — ${anr2.grund}`}`);
      const ma2 = await mitarbeiterAjouter(page, o, "Montag", TEMOIN_MA, "100 SI");
      o.mesure("s66_mitarbeiter_p4102", ma2);
      bilan.sol_seme.push(`Kasten « ${B2} » (KW37, Mo, A-Nr A-2026-4102, ${TEMOIN_MA})`);
    }
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(600);

    // ============================================================
    // (1) IMPORT — STEUERUNG > Kosten & Erlose, onglet Stammdaten.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const navFin = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.ok(navFin.ok, `« STEUERUNG > Kosten & Erlöse » atteint${navFin.ok ? "" : ` — ${navFin.grund}`}`);
    if (!navFin.ok) { o.mesure("s66_bilan", bilan); return; }
    await o.attendre(1500);
    // K-1883-like piege : le mot « Stammdaten » existe DEUX fois a l'ecran —
    // l'onglet interne de FinanzenView (.seg2 button) ET l'entree du menu
    // lateral (VERWALTUNG > Stammdaten, un ECRAN different). klickText() sur
    // tout le document a deja pris la seconde une fois (05.09, 1er passage :
    // l'ecran affiche etait "Stammdaten" — le module Verwaltung, pas l'onglet
    // FinanzenView) : le clic est donc scope au bandeau .seg2 de main.main.
    const clicStamm = await page.evaluate(() => {
      const b = [...document.querySelectorAll("main.main .seg2 button")].find((x) => (x.innerText || "").trim() === "Stammdaten");
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s66_clic_tab_stammdaten", clicStamm);
    await o.attendre(1200);
    const corpsAvantImport = await corpsMain(page);
    o.mesure("s66_avant_import_corps", corpsAvantImport.slice(0, 1200));
    o.ok(/RECHNUNGSAUSGANG — STILLE DATENBANK/.test(corpsAvantImport), `l'onglet FinanzenView « Stammdaten » (registre Rechnungsausgang) est bien affiche${/RECHNUNGSAUSGANG/.test(corpsAvantImport) ? "" : " — ECRAN INATTENDU : " + corpsAvantImport.slice(0, 200)}`);

    // Le champ d'upload est cible PAR SON LABEL (« Rechnungsausgang (.xlsx)
    // wählen ») — un input[type=file][accept=.xlsx] GLOBAL et permanent
    // existe par ailleurs (App.jsx l.1531, loadFile/parseWorkbook) : un
    // selecteur generique le trouverait en premier si ce mauvais ecran etait
    // affiche (cause du 1er passage, corrige en 100% par le garde-fou du dessus).
    const inputHandle = await page.evaluateHandle(() => {
      const label = [...document.querySelectorAll("main.main label")].find((l) => /Rechnungsausgang \(\.xlsx\) wählen/.test(l.textContent || ""));
      return label ? label.querySelector('input[type=file]') : null;
    });
    const inputFile = inputHandle.asElement();
    o.ok(!!inputFile, `champ d'upload « Rechnungsausgang (.xlsx) wählen » present${inputFile ? "" : " — ABSENT"}`);
    if (inputFile) {
      await inputFile.uploadFile(XLSX_PATH);
      await o.attendre(2000);
      const corpsApresImport = await corpsMain(page);
      o.mesure("s66_apres_import_corps", corpsApresImport.slice(0, 1200));
      o.ok(/Zeilen geladen/i.test(corpsApresImport) || !/Noch keine Datenbank geladen/.test(corpsApresImport),
        `le registre est marque charge apres upload${(corpsApresImport.match(/Register geladen[^·]*|Stand:[^·]*Zeilen geladen/) || [""])[0] ? " : " + (corpsApresImport.match(/Stand:[^)]*Zeilen geladen/) || [""])[0] : ""}`);
      bilan.actes.push("Import Excel (3 lignes : RE-2026-0912/0938/0951) via le VRAI input de FinanzenView (label « Rechnungsausgang (.xlsx) wählen »)");

      // ---- Bord : re-import du MEME fichier — pas de doublon, stand mis a jour.
      const inputHandle2 = await page.evaluateHandle(() => {
        const label = [...document.querySelectorAll("main.main label")].find((l) => /Rechnungsausgang \(\.xlsx\) wählen/.test(l.textContent || ""));
        return label ? label.querySelector('input[type=file]') : null;
      });
      const inputFile2 = inputHandle2.asElement();
      if (inputFile2) {
        await inputFile2.uploadFile(XLSX_PATH);
        await o.attendre(2000);
        const corpsApresReimport = await corpsMain(page);
        o.mesure("s66_apres_reimport_corps", corpsApresReimport.slice(0, 1200));
        o.mesure("s66_bord_reimport_pas_de_doublon", { extrait: (corpsApresReimport.match(/Stand:[^)]*Zeilen geladen/) || [null])[0] });
      }
    }

    // ============================================================
    // (2) ZUORDNUNG — role LN-Management, PLANUNG > Leistungsnachweise,
    //     onglet Rechnungen. Semaine KW36 : Vorschlaege pour P-4101 (accepter)
    //     et P-4103 (refuser puis reposer en mode Leistungszeitraum).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rLn = await profilWechseln(page, o, "LN-Management");
    o.ok(rLn.ok, `role « LN-Management » actif${rLn.ok ? "" : ` — ${rLn.grund}`}`);
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `« PLANUNG > Leistungsnachweise » atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    if (navLn.ok) {
      await o.attendre(1500);
      // 05.09.2026 (correcteur) — LA SEMAINE NE SE COMPTE PLUS EN CHEVRONS.
      // Le 1er passage cliquait « ‹ » en supposant l'ecart d'UNE semaine,
      // sans jamais verifier ou il atterrissait : la mesure s'est perdue
      // d'une semaine et les cartes Vorschlag de KW36 sont restees non lues.
      // L'ecran porte desormais la porte elle-meme (RechnungAbgleich :
      // « → <semaine> (n · chantiers) » dans le panneau « ANDEREN Wochen »).
      // On ouvre donc l'onglet Rechnungen D'ABORD, puis on va a la semaine
      // NOMMEE ; le selecteur de semaine (`.wp select`, S60) reste le repli.
      const clicRechnungen = await page.evaluate(() => {
        const b = [...document.querySelectorAll("main.main button")].find((x) => (x.innerText || "").trim().startsWith("Rechnungen"));
        if (!b) return false; b.click(); return true;
      });
      o.mesure("s66_clic_tab_rechnungen", clicRechnungen);
      await o.attendre(1500);
      const allerALaSemaineDuVorschlag = async (titre) => {
        const r = await page.evaluate((titre) => {
          const deja = [...document.querySelectorAll(".rg-card.vorschlag")].some((c) => (c.innerText || "").includes(titre));
          if (deja) return { ok: true, voie: "deja sur la bonne semaine" };
          // 05.09.2026 (voie1, confirmation) — INSTRUMENT CORRIGE : la maison porte
          // DEUX banderoles ".warn-gross" a l'ecran en meme temps (LnManagementView
          // en a une a elle, "-> Ohne LN (Zeitraum)", rendue AVANT le contenu de
          // l'onglet ; RechnungAbgleich a la sienne, "ANDEREN Wochen"). Un
          // querySelectorAll(".warn-gross button.linkbtn") document-large attrape
          // la PREMIERE des deux qui commence par "->" — celle de LnManagementView,
          // qui n'a rien a voir avec le Vorschlag cherche. Mesure : le 1er lauf de
          // ce jour a bien clique "-> Ohne LN (Zeitraum)" (texte capture) et a
          // quitte l'onglet Rechnungen sans jamais lire les cartes Vorschlag —
          // faux ROUGE d'instrument, pas un defaut d'ecran. On scope desormais la
          // recherche a LA banderole qui porte "ANDEREN Wochen" dans son texte.
          const panneau = [...document.querySelectorAll(".warn-gross")].find((d) => /ANDEREN Wochen/.test(d.textContent || ""));
          const b = panneau && [...panneau.querySelectorAll("button.linkbtn")]
            .find((x) => (x.innerText || "").includes(titre) || /^→/.test((x.innerText || "").trim()));
          if (b) { b.click(); return { ok: true, voie: "porte « → semaine » du panneau ANDEREN Wochen", texte: (b.innerText || "").trim() }; }
          const sel = document.querySelector(".wp select");
          if (sel && sel.options.length > 1) {
            const i = Math.max(0, +sel.value - 1);
            sel.value = String(i); sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, voie: "repli : selecteur de semaine", index: i };
          }
          return { ok: false, voie: "ni porte ni selecteur" };
        }, titre);
        await o.attendre(1500);
        return r;
      };
      const versKw36 = await allerALaSemaineDuVorschlag(B1);
      o.mesure("s66_vers_semaine_du_vorschlag", versKw36);
      const semaineActive = await page.evaluate(() => (document.querySelector("main.main")?.innerText || "").match(/KW \d\d · \d\d\.\d\d-\d\d\.\d\d\.\d\d/g));
      o.mesure("s66_semaine_active_apres_clic", semaineActive);
      await o.attendre(1000);
      const corpsRechnungen = await corpsMain(page);
      o.mesure("s66_rechnungen_kw36_corps", corpsRechnungen.slice(0, 2500));

      // ---- Accepter le Vorschlag pour P-4101 (« Bestätigen & RE setzen »).
      const accepteP4101 = await page.evaluate((titre) => {
        const cartes = [...document.querySelectorAll(".rg-card.vorschlag")];
        const carte = cartes.find((c) => (c.innerText || "").includes(titre));
        if (!carte) return { ok: false, motif: "carte vorschlag introuvable", titres: cartes.map((c) => (c.querySelector(".rg-t") || {}).textContent) };
        const btn = [...carte.querySelectorAll("button")].find((b) => /Bestätigen/.test(b.innerText || ""));
        if (!btn) return { ok: false, motif: "bouton Bestätigen introuvable" };
        btn.click(); return { ok: true };
      }, B1);
      o.mesure("s66_accepte_p4101", accepteP4101);
      // 05.09.2026 (voie1, confirmation) — si la carte Vorschlag de P-4101 est
      // absente, DISTINGUER deux mondes avant de crier au defaut : (a) elle a
      // deja ete confirmee par un lauf precedent (troupe partagee, jamais
      // rendue entre voies/laufs — la cellule "Erlos" resterait alors LISIBLE
      // ailleurs, juste pas ICI comme un clic tout frais) ; (b) elle a
      // disparu sans jamais avoir ete confirmee (vrai defaut). On lit la
      // liste "Bestätigte Rechnungen" et le montant en face de P-4101.
      let p4101DejaBestaetigt = null;
      if (!accepteP4101.ok) {
        p4101DejaBestaetigt = await page.evaluate((titre) => {
          const cartes = [...document.querySelectorAll(".rg-card")];
          const carte = cartes.find((c) => (c.innerText || "").includes(titre) && /RE ✓/.test(c.innerText || ""));
          return carte ? { trouve: true, texte: (carte.innerText || "").replace(/\s+/g, " ").slice(0, 300) } : { trouve: false };
        }, B1);
        o.mesure("s66_p4101_deja_bestaetigt", p4101DejaBestaetigt);
      }
      o.ok(accepteP4101.ok || (p4101DejaBestaetigt && p4101DejaBestaetigt.trouve), `Vorschlag P-4101 accepte, MAINTENANT ou DEJA (« Bestätigen & RE setzen » / « RE ✓ » deja pose par un lauf precedent sur la troupe partagee)${accepteP4101.ok ? "" : (p4101DejaBestaetigt && p4101DejaBestaetigt.trouve ? " — DEJA CONFIRME (troupe partagee)" : ` — ${JSON.stringify(accepteP4101)}`)}`);
      await o.attendre(1500);

      // ---- Refuser le Vorschlag pour P-4103 (« Vorschlag ablehnen »).
      const refuseP4103 = await page.evaluate((titre) => {
        const cartes = [...document.querySelectorAll(".rg-card.vorschlag")];
        const carte = cartes.find((c) => (c.innerText || "").includes(titre));
        if (!carte) return { ok: false, motif: "carte vorschlag introuvable (deja accepte ou absent)" };
        const btn = [...carte.querySelectorAll("button")].find((b) => /ablehnen/i.test(b.innerText || ""));
        if (!btn) return { ok: false, motif: "bouton ablehnen introuvable" };
        btn.click(); return { ok: true };
      }, B3_TITRE_ATTENDU);
      o.mesure("s66_refuse_p4103", refuseP4103);
      o.ok(refuseP4103.ok, `Vorschlag P-4103 refuse (« Vorschlag ablehnen »)${refuseP4103.ok ? "" : ` — ${JSON.stringify(refuseP4103)}`}`);
      await o.attendre(1500);
      const corpsApresAccRef = await corpsMain(page);
      o.mesure("s66_corps_apres_accepter_refuser", corpsApresAccRef.slice(0, 2500));

      // ---- Reposer RE-2026-0951 en mode « Leistungszeitraum ».
      const modeZeitraum = await page.evaluate(() => {
        const b = [...document.querySelectorAll("main.main button")].find((x) => /Leistungszeitraum/.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      o.mesure("s66_clic_mode_zeitraum", modeZeitraum);
      await o.attendre(800);
      const choixNr = await page.evaluate((nr) => {
        const sels = [...document.querySelectorAll("select.inp")];
        const sel = sels.find((s) => [...s.options].some((op) => op.value === nr));
        if (!sel) return { ok: false, motif: "select Rechnung-Nr introuvable" };
        sel.value = nr; sel.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true };
      }, "RE-2026-0951");
      o.mesure("s66_choix_nr_zeitraum", choixNr);
      await o.attendre(800);
      const corpsAvantZuordnen = await corpsMain(page);
      o.mesure("s66_zeitraum_couverture", corpsAvantZuordnen.slice(corpsAvantZuordnen.indexOf("Betroffene Baustellen"), corpsAvantZuordnen.indexOf("Betroffene Baustellen") + 300));
      const clicZuordnen = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Nr\. allen zuordnen/.test(x.innerText || ""));
        if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
        b.click(); return { ok: true };
      });
      o.mesure("s66_zeitraum_zuordnen_clic", clicZuordnen);
      o.ok(clicZuordnen.ok, `RE-2026-0951 reposee en mode Leistungszeitraum (« Nr. allen zuordnen »)${clicZuordnen.ok ? "" : ` — ${JSON.stringify(clicZuordnen)}`}`);
      await o.attendre(1500);
      const corpsFinal = await corpsMain(page);
      o.mesure("s66_rechnungen_final_corps", corpsFinal.slice(0, 3000));
    }

    // ============================================================
    // (3) LECTURE DE L'IMPACT — Rentabilite, GfCockpit, Postfach,
    //     Datencenter, Koordination, Lohn, Abschluss, Verlauf.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rStat = await profilWechseln(page, o, "Statistiker");
    o.ok(rStat.ok, `role « Statistiker » actif${rStat.ok ? "" : ` — ${rStat.grund}`}`);
    const navRentab = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(navRentab.ok, `« STATISTIK > Rentabilität je Baustelle » atteint${navRentab.ok ? "" : ` — ${navRentab.grund}`}`);
    if (navRentab.ok) {
      await o.attendre(1800);
      const c = await corpsMain(page);
      o.mesure("s66_rentab_corps", c.slice(0, 3000));
      o.mesure("s66_rentab_voit_p4101", c.includes(B1));
      o.mesure("s66_rentab_voit_p4103", c.includes(B3_TITRE_ATTENDU));
      o.mesure("s66_rentab_voit_14280", /14[.,]?280/.test(c));
    }
    const navDefizit = await naviZu(page, o, "STATISTIK", "Defizit-Analyse");
    o.ok(navDefizit.ok, `« STATISTIK > Defizit-Analyse » atteint${navDefizit.ok ? "" : ` — ${navDefizit.grund}`}`);

    await profilWechseln(page, o, "Administrator");
    const rChef = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rChef.ok, `role « Geschäftsführung » actif${rChef.ok ? "" : ` — ${rChef.grund}`}`);
    const navGf = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
    o.ok(navGf.ok, `« GESCHÄFTSFÜHRUNG > Zahlen-Cockpit » atteint${navGf.ok ? "" : ` — ${navGf.grund}`}`);
    if (navGf.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s66_gfcockpit_corps", c.slice(0, 1500)); }

    await profilWechseln(page, o, "Administrator");
    const rLn2 = await profilWechseln(page, o, "LN-Management");
    const navPf = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.ok(navPf.ok, `« PLANUNG > Baustellen-Postfach » atteint${navPf.ok ? "" : ` — ${navPf.grund}`}`);
    if (navPf.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s66_postfach_corps", c.slice(0, 1500)); o.mesure("s66_postfach_voit_p4101", c.includes(B1)); }
    const navDc = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.ok(navDc.ok, `« PLANUNG > Datencenter » atteint${navDc.ok ? "" : ` — ${navDc.grund}`}`);
    if (navDc.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s66_datencenter_corps", c.slice(0, 1500)); }

    await profilWechseln(page, o, "Administrator");
    const navKoord = await naviZu(page, o, "KOORDINATION", "Koordination");
    o.ok(navKoord.ok, `« KOORDINATION > Koordination » atteint${navKoord.ok ? "" : ` — ${navKoord.grund}`}`);
    if (navKoord.ok) { await o.attendre(1200); const c = await corpsMain(page); o.mesure("s66_koordination_corps", c.slice(0, 800)); }

    const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rLohn.ok, `role « Lohnbuchhaltung » actif${rLohn.ok ? "" : ` — ${rLohn.grund}`}`);
    const navLohnM = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohnM.ok, `« VERWALTUNG > Lohn-Monat » atteint${navLohnM.ok ? "" : ` — ${navLohnM.grund}`}`);
    if (navLohnM.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s66_lohn_monat_corps", c.slice(0, 800)); }

    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `« PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const c = await corpsMain(page);
      o.mesure("s66_verlauf_corps", c.slice(0, 2000));
      o.mesure("s66_verlauf_voit_rechnung", /[Rr]echnung/.test(c));
    }

    bilan.non_joue = [
      "concurrence F5 pendant l'acceptation (2e navigateur non ouvert, budget de voie)",
      "panne reseau au milieu de l'import (atomicite non simulee)",
      "retrait du droit « statistik » sur une session vivante (deuxieme session non ouverte)",
      "periode Leistungszeitraum reposee sur UN SEUL jour de la semaine KW36 (P-4103), au lieu du 14.09-27.09 reel : aucun chantier n'est seme sur cette fenetre — mecanisme reel neanmoins joue (mode zeitraum, select Von/Bis, bouton « Nr. allen zuordnen »)",
    ];
    o.mesure("s66_bilan", bilan);
  },
};
