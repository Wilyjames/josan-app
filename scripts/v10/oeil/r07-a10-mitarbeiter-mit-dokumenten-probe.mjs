// ============================================================
//  V10 · R07 — A10 (orphelins et cascades) : TROISIEME SOUS-CAS, jamais
//  joue jusqu'ici (herite ouvert depuis K-0231, reconfirme K-0413) —
//  "supprimer un Mitarbeiter aux documents vivants".
//
//  HYPOTHESE, formee par lecture de code AVANT tout geste (jamais un
//  verdict, un point de depart) :
//    - mitarbeiterEntfernen (src/lib/stammdaten.js) ne nettoie QUE
//      `sd.loehne` — il ne sait rien de `state:verwaltung.maDokumente`,
//      une cle KV totalement distincte (meme famille de defaut que n168,
//      un declencheur manquant, mais sur un AUTRE magasin).
//    - laeuftAbListe (verwaltung/logic.js l.186) lit TOUS les maDokumente
//      sans filtrer sur l'existence du Mitarbeiter — le document orphelin
//      resterait affiche pour toujours dans LAEUFT DEMNAECHST AB, marque
//      maFehlt (n218, deja correct pour le NOM).
//    - le SEUL chemin d'ecran vers dokumentLoeschen (UNTERLAGENKASTEN —
//      JE MITARBEITER) est scope par un <select> dont les options
//      viennent de `mitarbeiter` (la liste VIVANTE) — un Mitarbeiter
//      supprime n'y figure plus : aucun clic ne peut plus jamais
//      atteindre son document pour le supprimer ou le re-controler.
//    - dokumentTypLoeschen refuse tant qu'un document du type existe
//      (traeger>0), SANS regarder si le porteur existe encore — le TYPE
//      lui-meme resterait donc bloque a la suppression pour toujours.
//    - la SEULE liste qui echappe a ce scope est MedizinischTab (docs
//      medicaux, filtres sur toute la table sans passer par le select
//      Mitarbeiter) : SON bouton loeschen reste donc atteignable meme
//      orphelin — entree 74 (tout est loeschbar) semble donc bien tenue
//      POUR LE MEDICAL, mais PAS pour un document non medical.
//
//  Ce tick PROUVE (ou refute) cette hypothese A L'ECRAN, en production,
//  sur une paire Mitarbeiter+Dokumenttyp entierement jetable.
//
//  Usage : node scripts/v10/oeil/r07-a10-mitarbeiter-mit-dokumenten-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MA_NOM = "P-R07-A10-CASCADE-MA";
const TYP_NOM = "P-R07-A10-CASCADE-TYP";
const AUSGESTELLT = "2020-01-01";
const ABLAUF = "2026-09-18"; // ~20 jours apres le 29.08.2026 -- dans la fenetre d'alerte [30,7]

const rapport = { am: new Date().toISOString(), etapes: [] };
function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

async function lireVerwaltung(page, typNom, maNom, maIdConnu) {
  return page.evaluate(async (typNom, maNom, maIdConnu) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === typNom);
    const ma = (s.mitarbeiter || []).find((m) => m.name === maNom || (maIdConnu && m.id === maIdConnu));
    const docsDuType = typ ? (v.maDokumente || []).filter((d) => d.typId === typ.id && !d.deletedAt) : [];
    return {
      mitarbeiterAnzahl: (s.mitarbeiter || []).length,
      maPresent: !!ma,
      maId: ma ? ma.id : null,
      dokumentTypenAnzahl: (v.dokumentTypen || []).length,
      typPresent: !!typ,
      typId: typ ? typ.id : null,
      docsDuTypeAnzahl: docsDuType.length,
      docsDuType: docsDuType.map((d) => ({ id: d.id, mitarbeiterId: d.mitarbeiterId, deletedAt: d.deletedAt || null })),
    };
  }, typNom, maNom, maIdConnu || null);
}

function baldAbAnzahl(t) {
  const m = t.match(/LÄUFT DEMNÄCHST AB \((\d+)\)/) || t.match(/LAEUFT DEMNAECHST AB \((\d+)\)/);
  return m ? +m[1] : null;
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // -------- 1) STAMMDATEN : ETAT AVANT, CREATION DU MITARBEITER JETABLE --------
  const okNavStamm1 = await klick("VERWALTUNG") && await klick("Stammdaten", { genau: true });
  if (!okNavStamm1) throw new Error("navigation 'Stammdaten' a echoue");
  await stabil(page, { minMs: 400 });

  const avant = await lireVerwaltung(page, TYP_NOM, MA_NOM);
  if (avant.maPresent || avant.typPresent) throw new Error("fixtures " + MA_NOM + "/" + TYP_NOM + " existent deja — sonde non jetable");
  rapport.avant = avant;
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  const okAjoutMa = await klick("+ Mitarbeiter", { genau: true });
  if (!okAjoutMa) throw new Error("clic '+ Mitarbeiter' a echoue");
  await stabil(page, { minMs: 300 });

  const nomMaOk = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("MITARBEITER ("));
    const rows = sec ? [...sec.querySelectorAll("table.tbl tbody tr")] : [];
    const derniere = rows[rows.length - 1];
    const inp = derniere && derniere.querySelector("input.inp");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, MA_NOM);
  if (!nomMaOk) throw new Error("saisie du nom du Mitarbeiter jetable a echoue");
  await stabil(page, { minMs: 400 });

  const apresCreationMa = await lireVerwaltung(page, TYP_NOM, MA_NOM);
  rapport.apres_creation_mitarbeiter = apresCreationMa;
  await bildSur("r07-a10c-01-mitarbeiter-cree.jpeg", page);
  rapport.etapes.push({ pas: "mitarbeiter_cree", ok: apresCreationMa.maPresent
    && apresCreationMa.mitarbeiterAnzahl === avant.mitarbeiterAnzahl + 1 });
  if (!apresCreationMa.maPresent) throw new Error("le Mitarbeiter jetable n'a pas ete cree — sonde interrompue");
  const MA_ID = apresCreationMa.maId;

  // -------- 2) DOKUMENTE & SCHEINE : CREER LE TYPE, DEPOSER LE DOCUMENT --------
  const okNavDok1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNavDok1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  const tAvantBaldAb = await text(page);
  rapport.baldAb_avant = baldAbAnzahl(tAvantBaldAb);

  const okOuvrirTyp = await klick("＋ Typ", { genau: true });
  if (!okOuvrirTyp) throw new Error("clic '＋ Typ' a echoue");
  await stabil(page, { minMs: 300 });
  const nomTypOk = await page.evaluate((nom) => {
    const inp = document.querySelector(".kf-item.blau input.inp");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!nomTypOk) throw new Error("saisie du nom du type a echoue");
  const okSaveTyp = await klick("Speichern", { genau: true });
  if (!okSaveTyp) throw new Error("clic 'Speichern' (creation type) a echoue");
  await stabil(page, { minMs: 400 });

  const apresCreationTyp = await lireVerwaltung(page, TYP_NOM, MA_NOM, MA_ID);
  rapport.apres_creation_typ = apresCreationTyp;
  rapport.etapes.push({ pas: "typ_cree", ok: apresCreationTyp.typPresent
    && apresCreationTyp.dokumentTypenAnzahl === avant.dokumentTypenAnzahl + 1 });
  if (!apresCreationTyp.typPresent) throw new Error("le type n'a pas ete cree — sonde interrompue");

  const secOk = await page.evaluate((nomMa) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const sel = sec && sec.querySelector(".sec-h select.inp");
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim() === nomMa);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, MA_NOM);
  if (!secOk) throw new Error("selection de " + MA_NOM + " dans UNTERLAGENKASTEN a echoue");
  await stabil(page, { minMs: 400 });

  const okOuvrirDok = await klick("＋ Dokument hinzufügen", { genau: true });
  if (!okOuvrirDok) throw new Error("clic '＋ Dokument hinzufügen' a echoue");
  await stabil(page, { minMs: 300 });

  const typChoisiOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const sel = sec && sec.querySelector(".kf-item.blau select.inp");
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(nomTyp));
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!typChoisiOk) throw new Error("selection du Dokumenttyp neuf dans le formulaire a echoue");

  const datesOk = await page.evaluate((nomTyp, ausgestellt, ablauf) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const dates = sec ? [...sec.querySelectorAll(".kf-item.blau input[type=date]")] : [];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausgestellt); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], ablauf); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, TYP_NOM, AUSGESTELLT, ABLAUF);
  if (!datesOk) throw new Error("saisie des dates du document a echoue");

  const okSaveDok = await klick("Speichern", { genau: true });
  if (!okSaveDok) throw new Error("clic 'Speichern' (depot document) a echoue");
  await stabil(page, { minMs: 500 });

  const apresDepot = await lireVerwaltung(page, TYP_NOM, MA_NOM, MA_ID);
  rapport.apres_depot = apresDepot;
  await bildSur("r07-a10c-02-document-depose.jpeg", page);
  rapport.etapes.push({ pas: "document_depose", ok: apresDepot.docsDuTypeAnzahl === 1
    && apresDepot.docsDuType[0] && apresDepot.docsDuType[0].mitarbeiterId === MA_ID });
  if (apresDepot.docsDuTypeAnzahl !== 1) throw new Error("le document n'a pas ete depose — sonde interrompue");

  // -------- 3) BASELINE VIVANTE : LE DOCUMENT EST BIEN DANS L'ECHEANCIER --------
  const okNavDok2 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNavDok2) throw new Error("re-navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 500 });
  const tApresDepot = await text(page);
  rapport.baldAb_apres_depot = baldAbAnzahl(tApresDepot);
  rapport.baldAb_ligne_vivante = (tApresDepot.match(new RegExp("[^\\n]*" + TYP_NOM + "[^\\n]*", "g")) || []);
  await bildSur("r07-a10c-03-echeance-vivante.jpeg", page);
  rapport.etapes.push({ pas: "echeance_vivante_avant_suppression", ok:
    rapport.baldAb_apres_depot === (rapport.baldAb_avant ?? 0) + 1
    && rapport.baldAb_ligne_vivante.some((l) => l.includes(MA_NOM) && !l.includes("nicht mehr vorhanden")) });

  // -------- 4) STAMMDATEN : SUPPRIMER LE MITARBEITER (mot LÖSCHEN) --------
  const okNavStamm2 = await klick("VERWALTUNG") && await klick("Stammdaten", { genau: true });
  if (!okNavStamm2) throw new Error("re-navigation 'Stammdaten' a echoue");
  await stabil(page, { minMs: 400 });

  const okClicDelMa = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("MITARBEITER ("));
    const rows = sec ? [...sec.querySelectorAll("table.tbl tbody tr")] : [];
    const row = rows.find((r) => { const inp = r.querySelector("input.inp"); return inp && inp.value === nom; });
    const btn = row && row.querySelector("button.edp-del");
    if (!btn) return false;
    btn.click();
    return true;
  }, MA_NOM);
  if (!okClicDelMa) throw new Error("clic loeschen (Mitarbeiter) introuvable");
  await stabil(page, { minMs: 400 });

  const boiteMa = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return null;
    const btnOk = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    return { titre: (modal.querySelector(".modal-h b") || {}).innerText || null,
      exige_un_mot: !!modal.querySelector("input[placeholder]"),
      bouton_desactive_avant_saisie: btnOk ? btnOk.disabled : null };
  });
  rapport.boite_confirmation_mitarbeiter = boiteMa;
  if (!boiteMa) throw new Error("boite de confirmation (Mitarbeiter) introuvable");

  const okSaisieMot = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const inp = modal && modal.querySelector("input[placeholder]");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  if (!okSaisieMot) throw new Error("saisie du mot LÖSCHEN (Mitarbeiter) a echoue");
  await stabil(page, { minMs: 300 });

  const okConfirmeMa = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!okConfirmeMa) throw new Error("confirmation (suppression Mitarbeiter) impossible");
  await stabil(page, { minMs: 500 });
  await bildSur("r07-a10c-04-mitarbeiter-supprime.jpeg", page);

  const apresSuppressionMa = await lireVerwaltung(page, TYP_NOM, MA_NOM, MA_ID);
  rapport.apres_suppression_mitarbeiter = apresSuppressionMa;
  rapport.etapes.push({ pas: "mitarbeiter_supprime", ok: !apresSuppressionMa.maPresent
    && apresSuppressionMa.mitarbeiterAnzahl === avant.mitarbeiterAnzahl
    && apresSuppressionMa.docsDuTypeAnzahl === 1
    && apresSuppressionMa.docsDuType[0] && apresSuppressionMa.docsDuType[0].deletedAt === null });

  // -------- 5) LE DOCUMENT SURVIT-IL, ORPHELIN, DANS L'ECHEANCIER ? --------
  const okNavDok3 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNavDok3) throw new Error("re-navigation (2) 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 600 });
  const tApresSuppression = await text(page);
  rapport.baldAb_apres_suppression = baldAbAnzahl(tApresSuppression);
  rapport.baldAb_ligne_orpheline = (tApresSuppression.match(new RegExp("[^\\n]*" + TYP_NOM + "[^\\n]*", "g")) || []);
  await bildSur("r07-a10c-05-echeance-orpheline.jpeg", page);

  const orphelinConfirme = await page.evaluate((maId) => {
    // Le select "UNTERLAGENKASTEN — JE MITARBEITER" liste-t-il encore le Mitarbeiter supprime ?
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const sel = sec && sec.querySelector(".sec-h select.inp");
    const options = sel ? [...sel.options].map((o) => o.value) : [];
    return { select_contient_encore_le_ma: options.includes(maId), options_restantes: options.length };
  }, MA_ID);
  rapport.orphelin_confirme = orphelinConfirme;

  rapport.etapes.push({ pas: "document_orphelin_visible_dans_echeance", ok:
    rapport.baldAb_apres_suppression === rapport.baldAb_apres_depot // le compteur ne redescend PAS
    && rapport.baldAb_ligne_orpheline.some((l) => l.includes("nicht mehr vorhanden"))
    && !orphelinConfirme.select_contient_encore_le_ma });

  // -------- 6) LE TYPE RESTE-T-IL BLOQUE A LA SUPPRESSION POUR TOUJOURS ? --------
  const okNavDok4 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNavDok4) throw new Error("re-navigation (3) 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  const okClicLoeschTyp = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    const tr = sec && [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    const btn = tr && [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!okClicLoeschTyp) throw new Error("clic loeschen (type) introuvable");
  await stabil(page, { minMs: 400 });

  const okConfirmeTyp = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!okConfirmeTyp) throw new Error("confirmation (suppression type) impossible");
  // Capture IMMEDIATE : le toast de refus est transitoire (App.jsx l.422, 2600 ms).
  const tTentativeTyp = await text(page);
  rapport.toast_refus_type_texte = tTentativeTyp.match(/Noch\s*\d+\s*Dokument[^\n.]*|[^\n]*erst entfernen[^\n]*/i)?.[0] || null;
  await bildSur("r07-a10c-06-type-bloque.jpeg", page);
  await stabil(page, { minMs: 300 });

  const final = await lireVerwaltung(page, TYP_NOM, MA_NOM, MA_ID);
  rapport.final = final;
  rapport.etapes.push({ pas: "type_definitivement_bloque", ok:
    final.typPresent && final.docsDuTypeAnzahl === 1 && !!rapport.toast_refus_type_texte });

  rapport.hypothese_confirmee = rapport.etapes.every((e) => e.ok);
  rapport.verdict = rapport.hypothese_confirmee ? "DEFAUT_CONFIRME" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A10-MITARBEITER-MIT-DOKUMENTEN.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
