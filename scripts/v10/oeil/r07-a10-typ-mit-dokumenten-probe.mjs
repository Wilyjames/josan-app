// ============================================================
//  V10 · R07 — A10 (orphelins et cascades) : SUPPRIMER UN TYPE QUE DES
//  DOCUMENTS PORTENT.
//
//  A10 nomme trois cas ; K-0090 a deja clos le medical loeschbar (74). Ce
//  tick joue le premier des deux qui restaient : "supprimer un type que des
//  documents portent". Le code (repository.js dokumentTypLoeschen) REFUSE
//  deja ceci a l'etage UNIT (repository.test.js l.38-48, "un typ porte par
//  des documents ne part pas en silence") -- ce tick PROUVE la meme chose a
//  l'ECRAN, dans les deux sens : refus tant qu'un document existe, succes
//  une fois le document retire, contre-epreuve identique a l'avant.
//
//  Chaine jouee : creation d'un type P-* jetable -> depot d'un document de
//  ce type sur P-R01-WERKSTUDENT (fixture permanente R01, jamais d'autre
//  effet sur elle) -> tentative de suppression du type -> ATTENDU : refus,
//  toast citant "Noch 1 Dokument" -> suppression du document -> nouvelle
//  tentative de suppression du type -> ATTENDU : succes -> contre-epreuve.
//
//  ADAPTATION 03.09.2026 (tick oeil-27, apres la nuit des 32 mesureurs +
//  45 reparateurs : 245 defauts, 73 graves, registre K-1452..K-1524, regles
//  closes par K-1542). LU DANS src CE SOIR pour re-viser l'instrument :
//   · le refus vient de verwaltung/repository.js dokumentTypLoeschen —
//     « Noch N Dokument(e) dieses Typs — erst entfernen, dann löschen. » ;
//     l'ecran le passe par tt() dans un toast (VerwaltungBereich.jsx
//     `loeschen`). Le libelle est CONFIRME, la sonde le cherche tel quel.
//   · TROIS DEFAUTS DE L'INSTRUMENT corriges ici, aucun de l'application :
//     — le toast etait lu UNE fois, tout de suite apres le clic : la
//       reponse du repository est asynchrone, la lecture arrivait avant
//       lui et rendait `toast_refus_vu:false` sur une app SAINE. Il se
//       GUETTE maintenant (poll 150ms, borne a 2600ms = la duree du toast
//       maison) et la sonde dit en combien de ms elle l'a vu.
//     — les dates du document etaient figees (2020-01-01 / 2099-01-01).
//       Elles se lisent a l'horloge : delivre il y a un an, expire dans
//       dix — le document reste « gültig » quel que soit le jour de la
//       course (doctrine « aucune sonde ne fige une date »).
//     — le type et le document jetables n'etaient rendus QUE si tout
//       allait bien : une erreur au milieu les laissait en PRODUCTION et
//       la course suivante mourait sur « existe deja — sonde non
//       jetable ». Le sol se rend maintenant dans un `finally`.
//
//  Usage : node scripts/v10/oeil/r07-a10-typ-mit-dokumenten-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TYP_NOM = "P-R07-A10-TYP-MIT-DOK";
const CIBLE_MA = "P-R01-WERKSTUDENT";

/** 03.09.2026 (oeil-27) : les dates du document se lisent a l'horloge.
 *  « 2020-01-01 / 2099-01-01 » etait vrai le jour de l'ecriture et le
 *  restait par chance, pas par construction — la maison ne fige pas une
 *  date qu'une sonde compare a aujourd'hui. */
function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const AUSGESTELLT = isoDansNJours(-365);
const ABLAUF = isoDansNJours(3650);
// La duree du toast maison (App.jsx) : au-dela, le temoin a disparu et
// l'absence ne prouve plus rien.
const TOAST_MS = 2600;
const TOAST_PAS_MS = 150;

const rapport = { am: new Date().toISOString(), etapes: [], fenetres: { ausgestellt: AUSGESTELLT, ablauf: ABLAUF } };

function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

/** GUETTER UN TEMOIN, ne pas le rater. Relit le corps rendu jusqu'a ce que
 *  le motif y soit, ou jusqu'a la fin de la fenetre du toast — bornee, donc
 *  jamais une boucle sans fin. Rend le texte vu ET le delai, pour que le
 *  rapport dise « vu en 340 ms » plutot que « vu ». */
async function guetterToast(page, motif) {
  const t0 = Date.now();
  while (Date.now() - t0 < TOAST_MS) {
    const t = await text(page).catch(() => "");
    const m = t.match(motif);
    if (m) return { texte: m[0], apres_ms: Date.now() - t0 };
    await new Promise((r) => setTimeout(r, TOAST_PAS_MS));
  }
  return { texte: null, apres_ms: Date.now() - t0 };
}

async function lireStorage(page) {
  return page.evaluate(async (nomTyp, nomMa) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomMa);
    const docsDuType = typ ? (v.maDokumente || []).filter((d) => d.typId === typ.id && !d.deletedAt) : [];
    return {
      dokumentTypenAnzahl: (v.dokumentTypen || []).length,
      typPresent: !!typ,
      typId: typ ? typ.id : null,
      docsDuTypeAnzahl: docsDuType.length,
      maId: ma ? ma.id : null,
    };
  }, TYP_NOM, CIBLE_MA);
}

/** LE SOL RENDU — 03.09.2026 (oeil-27). Retire le document jetable puis le
 *  type jetable, dans CET ordre (le repository refuse le type tant qu'un
 *  document le porte). Idempotent, borne, et il RAPPORTE : un nettoyage
 *  muet est un nettoyage qu'on croit fait. */
async function nettoyer(pourquoi) {
  const trace = { pourquoi, doc_clique: false, typ_clique: false };
  try {
    trace.navigation = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
    await stabil(page, { minMs: 400 });
    const maChoisi = await page.evaluate((nomMa) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
      const sel = sec && sec.querySelector(".sec-h select.inp");
      const opt = sel && [...sel.options].find((o) => o.textContent.trim() === nomMa);
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, CIBLE_MA);
    trace.ma_choisi = maChoisi;
    if (maChoisi) {
      await stabil(page, { minMs: 400 });
      trace.doc_clique = await page.evaluate((nomTyp) => {
        const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
        const item = sec && [...sec.querySelectorAll(".kf-liste .kf-item")].find((it) => (it.innerText || "").includes(nomTyp));
        const btn = item && [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
        if (!btn) return false;
        btn.click();
        return true;
      }, TYP_NOM);
      if (trace.doc_clique) {
        await stabil(page, { minMs: 400 });
        trace.doc_confirme = await page.evaluate(() => {
          const modal = document.querySelector(".modal-bg .modal");
          const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("entfernen") || (b.innerText || "").includes("OK"));
          if (!btn || btn.disabled) return false;
          btn.click();
          return true;
        });
        await stabil(page, { minMs: 500 });
      }
    }
    trace.typ_clique = await page.evaluate((nomTyp) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      const tr = sec && [...sec.querySelectorAll("table.tbl tbody tr")]
        .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
      const btn = tr && [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, TYP_NOM);
    if (trace.typ_clique) {
      await stabil(page, { minMs: 400 });
      trace.typ_confirme = await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
        if (!btn || btn.disabled) return false;
        btn.click();
        return true;
      });
      await stabil(page, { minMs: 500 });
    }
    const reste = await lireStorage(page);
    trace.contre_epreuve = { typ_absent: !reste.typPresent, docs_du_type: reste.docsDuTypeAnzahl };
    trace.ok = !reste.typPresent && reste.docsDuTypeAnzahl === 0;
  } catch (e) {
    trace.erreur = String((e && e.message) || e);
    trace.ok = false;
  }
  return trace;
}

let page = null, typCree = false, rendu = false;
try {
  page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  // -------- 1) ETAT AVANT --------
  const avant = await lireStorage(page);
  if (avant.typPresent) throw new Error(TYP_NOM + " existe deja avant tout geste — sonde non jetable");
  rapport.avant = avant;
  await bildSur("r07-a10b-01-avant.jpeg", page);
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 2) CREER LE TYPE (kategorie "sonstiges", pflicht=false) --------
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

  const apresCreation = await lireStorage(page);
  typCree = !!apresCreation.typPresent; // le sol devient du a partir d'ici
  rapport.apres_creation = apresCreation;
  await bildSur("r07-a10b-02-type-cree.jpeg", page);
  rapport.etapes.push({ pas: "type_cree", ok: apresCreation.typPresent
    && apresCreation.dokumentTypenAnzahl === avant.dokumentTypenAnzahl + 1 });
  if (!apresCreation.typPresent) throw new Error("le type n'a pas ete cree — sonde interrompue");

  // -------- 3) DEPOSER UN DOCUMENT DE CE TYPE SUR P-R01-WERKSTUDENT --------
  const secOk = await page.evaluate((nomMa) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    if (!sec) return false;
    const sel = sec.querySelector(".sec-h select.inp");
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim() === nomMa);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, CIBLE_MA);
  if (!secOk) throw new Error("selection de " + CIBLE_MA + " dans UNTERLAGENKASTEN a echoue");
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
  await stabil(page, { minMs: 400 });

  const apresDepot = await lireStorage(page);
  rapport.apres_depot = apresDepot;
  await bildSur("r07-a10b-03-document-depose.jpeg", page);
  rapport.etapes.push({ pas: "document_depose", ok: apresDepot.docsDuTypeAnzahl === 1 });
  if (apresDepot.docsDuTypeAnzahl !== 1) throw new Error("le document n'a pas ete depose sur le type neuf — sonde interrompue");

  // -------- 4) TENTATIVE DE SUPPRESSION DU TYPE — DOIT ETRE REFUSEE --------
  const okNav2 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
  if (!okNav2) throw new Error("re-navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  const okClicLoesch1 = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    const tr = sec && [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    const btn = tr && [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!okClicLoesch1) throw new Error("clic loeschen (type, tentative 1) introuvable");
  await stabil(page, { minMs: 400 });

  const confirme1 = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirme1) throw new Error("confirmation (tentative 1) impossible");
  // 03.09.2026 (oeil-27) : GUETTE, ne capture plus a l'aveugle. Le toast de
  // la maison dure 2600 ms (App.jsx), mais il ne PARAIT qu'apres le rejet
  // asynchrone de dokumentTypLoeschen : une lecture unique et immediate
  // arrivait AVANT lui et faisait mentir la sonde sur une app saine.
  const vu1 = await guetterToast(page, /Noch\s*\d+\s*Dokument[^\n.]*|[^\n]*erst entfernen[^\n]*/i);
  rapport.toast_refus_texte = vu1.texte;
  rapport.toast_refus_apres_ms = vu1.apres_ms;
  rapport.toast_refus_vu = !!vu1.texte;
  await bildSur("r07-a10b-04-refus-suppression.jpeg", page);
  await stabil(page, { minMs: 300 });

  const apresTentative1 = await lireStorage(page);
  rapport.apres_tentative1 = apresTentative1;
  rapport.etapes.push({ pas: "suppression_refusee_tant_que_porte", ok:
    apresTentative1.typPresent && apresTentative1.docsDuTypeAnzahl === 1
    && apresTentative1.dokumentTypenAnzahl === apresCreation.dokumentTypenAnzahl });

  // -------- 5) RETIRER LE DOCUMENT --------
  const okSecMa = await page.evaluate((nomMa) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const sel = sec && sec.querySelector(".sec-h select.inp");
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim() === nomMa);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, CIBLE_MA);
  if (!okSecMa) throw new Error("re-selection de " + CIBLE_MA + " a echoue");
  await stabil(page, { minMs: 400 });

  const okClicLoeschDok = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("UNTERLAGENKASTEN — JE MITARBEITER"));
    const items = sec ? [...sec.querySelectorAll(".kf-liste .kf-item")].filter((it) => (it.innerText || "").includes(nomTyp)) : [];
    const item = items[0];
    const btn = item && [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!okClicLoeschDok) throw new Error("clic loeschen (document) introuvable");
  await stabil(page, { minMs: 400 });

  const confirmeDok = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("entfernen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeDok) throw new Error("confirmation (retrait document) impossible");
  await stabil(page, { minMs: 500 });
  await bildSur("r07-a10b-05-document-retire.jpeg", page);

  const apresRetraitDok = await lireStorage(page);
  rapport.apres_retrait_dok = apresRetraitDok;
  rapport.etapes.push({ pas: "document_retire", ok: apresRetraitDok.docsDuTypeAnzahl === 0 && apresRetraitDok.typPresent });

  // -------- 6) NOUVELLE TENTATIVE DE SUPPRESSION DU TYPE — DOIT REUSSIR --------
  const okNav3 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
  if (!okNav3) throw new Error("re-navigation (2) 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  const okClicLoesch2 = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    const tr = sec && [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    const btn = tr && [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!okClicLoesch2) throw new Error("clic loeschen (type, tentative 2) introuvable");
  await stabil(page, { minMs: 400 });

  const confirme2 = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirme2) throw new Error("confirmation (tentative 2) impossible");
  // Meme guet pour le temoin de succes (« 🗑 Dokumenttyp gelöscht »).
  const vu2 = await guetterToast(page, /Dokumenttyp gelöscht|gelöscht/);
  rapport.toast_succes_texte = vu2.texte;
  rapport.toast_succes_apres_ms = vu2.apres_ms;
  rapport.toast_succes_vu = !!vu2.texte;
  await bildSur("r07-a10b-06-suppression-reussie.jpeg", page);
  await stabil(page, { minMs: 300 });

  // -------- 7) CONTRE-EPREUVE --------
  const final = await lireStorage(page);
  rapport.final = final;
  rendu = !final.typPresent && final.docsDuTypeAnzahl === 0;
  rapport.etapes.push({ pas: "contre_epreuve", ok:
    !final.typPresent && final.dokumentTypenAnzahl === avant.dokumentTypenAnzahl });

  rapport.verdict = rapport.etapes.every((e) => e.ok) && rapport.toast_refus_vu && rapport.toast_succes_vu
    ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  // 03.09.2026 (oeil-27) : LE SOL SE REND ICI, quoi qu'il soit arrive au
  // milieu. Sans ce bloc, le type jetable (et son document) survivaient a
  // toute erreur et la course suivante mourait sur « existe deja ».
  if (typCree && !rendu && page) rapport.nettoyage_de_secours = await nettoyer("apres_erreur");
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A10-TYP-MIT-DOKUMENTEN.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
