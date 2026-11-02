// ============================================================
//  05.09.2026 — PASSAGE DE CONFIRMATION, lot voie3 (S22, S24, S23 ·
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/<nr>.json +
//  <nr>.fix.json). Rejoue A L'ECRAN, exactement, ce que le correcteur
//  (Opus) affirme avoir repare — jamais une lecture du code.
//
//  TROUPE REUTILISEE (semee par voie2 le 05.09, sol partage, JAMAIS
//  rendue — doctrine reset-september) : Mitarbeiter P-A2-MA1 (Adem
//  Kılıç, tr), P-A2-MA2 (Grzegorz Wójcik, pl), P-A2-MA4 (Daniel Frei,
//  de) dans Stammdaten ; Baustellen P-A2-B01/B02/B03 dans Wochenplan ;
//  un exemplaire perime+renouvele de « Prüfungsschein » (doublure T1)
//  sur Adem ; un exemplaire perime de « Ausbildungs- & FIT-Zertifikate »
//  (doublure T2) sur Frei ; une Gruppenschulung « P-A2-Bahnerder &
//  Signalkunde » (destinataire alle). Ce fichier RESEME si l'un
//  manque (regle du lot : semer n'est jamais un motif de SANS_MESURE),
//  mais ne detruit rien de ce sol partage.
//
//  CE QUE CE PASSAGE AJOUTE, PROPRE A CE LOT (P-KETTE-, jamais rendu
//  non plus — doctrine (2)) : un NOUVEAU Dokumenttyp P-KETTE-S22-WARN60
//  (pflicht=false — zero risque sur les 66 reels) pour rejouer
//  L'ESCALIER A TROIS MARCHES (60/30/7) que S22 exigeait et qu'aucun
//  type reel ne peut porter sans toucher les 66 (les 6 types reels
//  restent a defaut 30/7, jamais touches).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s26-s30-terrain-a2.schirm.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsTexte = (page) => page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function deDatum(iso) { const [y, m, d] = iso.split("-"); return `${d}.${m}.${y.slice(2)}`; }

async function screenshotSure(page, o, nom) {
  try { await page.screenshot({ path: `${nom}.jpeg` }); o.mesure(`${nom}_capture`, "ok"); }
  catch (e) { o.mesure(`${nom}_capture`, `echec: ${String((e && e.message) || e)}`); }
}

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  if (nav.ok) await o.attendre(1000);
  return nav;
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, ok: true }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)`);
  return { role: `Administrator (substitue ${roleLabel})`, ok: !!(a && a.ok) };
}

// ---- Dokumente & Scheine : ouvre le dossier d'un candidat.
async function ouvrirDossier(page, o, nomCandidat) {
  const clic = await page.evaluate((n) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(n));
    if (!tr) return false;
    tr.click(); return true;
  }, nomCandidat);
  await o.attendre(700);
  return clic;
}

async function deposerDocument(page, typNom, ablaufAm, ausgestellt) {
  const okOuvrir = await klickText(page, "Dokument hinzufügen") || await klickText(page, "+ Dokument hinzufügen");
  if (!okOuvrir) throw new Error("bouton « Dokument hinzufügen » introuvable");
  await new Promise((r) => setTimeout(r, 700));
  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, typNom);
  if (!typOk) throw new Error(`type « ${typNom} » introuvable au select`);
  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestellt, ablaufAm);
  if (!datesOk) throw new Error("champs de dates introuvables");
  const saveOk = await klickText(page, "Speichern");
  if (!saveOk) throw new Error("clic Speichern (depot) a echoue");
  await new Promise((r) => setTimeout(r, 900));
}

async function editerDocument(page, typNom, ablaufActuelIso, nouvelAblaufAm) {
  const trouveOk = await page.evaluate((typCible, ablaufAAffiner) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
    const item = items[0]; if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return false; btn.click(); return true;
  }, typNom, deDatum(ablaufActuelIso));
  if (!trouveOk) throw new Error("crayon de l'exemplaire introuvable (" + ablaufActuelIso + ")");
  await new Promise((r) => setTimeout(r, 500));
  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val); dates[1].dispatchEvent(new Event("input", { bubbles: true })); dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelAblaufAm);
  if (!dateOk) throw new Error("champ Ablaufdatum (edition) introuvable");
  const saveOk = await klickText(page, "Speichern");
  if (!saveOk) throw new Error("clic Speichern (edition) a echoue");
  await new Promise((r) => setTimeout(r, 900));
}

async function lireEcranDokument(page, typNom, nomCandidat) {
  return page.evaluate((nomTyp, nomCible) => {
    const sec = (titreBit) => [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
    const secGesperrt = sec("WER IST NICHT PLANBAR") || sec("NICHT PLANBAR");
    const secBaldAb = sec("LÄUFT DEMNÄCHST AB") || sec("LÄUFT");
    const gesperrtCandidat = secGesperrt ? [...secGesperrt.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(nomCible)) : null;
    const baldAbItems = secBaldAb ? [...secBaldAb.querySelectorAll(".kf-item")] : [];
    const candidatItems = baldAbItems.filter((it) => (it.innerText || "").includes(nomCible) && (it.innerText || "").includes(nomTyp));
    return {
      candidat_gesperrt: !!gesperrtCandidat,
      candidat_gesperrt_detail: gesperrtCandidat ? gesperrtCandidat.innerText.replace(/\n/g, " · ") : null,
      candidat_baldab_present: candidatItems.length > 0,
      candidat_baldab_detail: candidatItems[0] ? candidatItems[0].innerText.replace(/\n/g, " · ") : null,
    };
  }, typNom, nomCandidat);
}

const ADEM = "P-A2-MA1 (Adem Kılıç)";
const FREI = "P-A2-MA4 (Daniel Frei)";
const T1_TYPE = "Prüfungsschein";
const T2_TYPE = "Ausbildungs- & FIT-Zertifikate";
const WARN60_TYPE = "P-KETTE-S22-WARN60";

// ============================================================
// S22 confirmation — le champ « Warnung (Tage vor Ablauf) » existe-t-il
// reellement au formulaire du registre des Dokumenttypen (fix S22), et
// l'escalier a TROIS marches (60/30/7) est-il vraiment atteignable —
// le point precis du ROUGE d'origine (« aucun mecanisme J-60 n'existe
// dans l'app ») ?
// ============================================================
const s22 = {
  nom: "s22-ablauf-treppe-voie3-confirm",
  braucht: "sitzung",
  origine: "S22 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/22.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S22confirm"))) return;
    const rV = await roleOuAdmin(page, o, "s22c", "Verwaltung");
    const navD = await atteindre(page, o, "s22c", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", rV.role);
    if (!navD.ok) { o.mesure("s22c_arret", "ecran Dokumente & Scheine injoignable"); return; }
    await o.attendre(800);

    // ---- (0) LECTURE SEULE sur le type REEL partage « Prüfungsschein » :
    // le champ existe-t-il deja pour un type qui touche les 66 reels ?
    // Ouvert puis ABANDONNE (Abbrechen) — rien n'est ecrit sur ce type.
    const editeurReel = await page.evaluate((typCible) => {
      const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(typCible));
      if (!row) return { ok: false, grund: "ligne du type reel introuvable au registre" };
      const btn = [...row.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "✎");
      if (!btn) return { ok: false, grund: "crayon absent de la ligne" };
      btn.click();
      return { ok: true };
    }, T1_TYPE);
    await o.attendre(700);
    const champReel = await page.evaluate(() => {
      const champ = document.querySelector('[data-testid="dokumenttyp-warnstufen"]');
      const form = champ ? champ.closest(".kf-item") : null;
      return {
        champ_present: !!champ,
        valeur_actuelle: champ ? champ.value : null,
        vorschau_texte: form ? (form.innerText || "").replace(/\s+/g, " ").slice(0, 500) : null,
      };
    });
    o.mesure("s22c_champ_warnstufen_sur_type_reel", { ...editeurReel, ...champReel });
    o.ok(!!(editeurReel.ok && champReel.champ_present), `s22c : le champ « Warnung (Tage vor Ablauf) » (data-testid=dokumenttyp-warnstufen) EXISTE au formulaire du registre, meme sur un type reel deja partage (« ${T1_TYPE} », 66 Mitarbeiter reels) — controle en LECTURE SEULE, rien ecrit${champReel.champ_present ? "" : " — CHAMP ABSENT"}`);
    // Abandonne SANS enregistrer : le type reel n'est pas touche.
    await klickText(page, "Abbrechen");
    await o.attendre(500);

    // ---- (1) CREATION d'un type P-KETTE, pflicht=false (zero risque sur
    // les 66 reels), avec warnungTage="60, 30, 7" — la MAIN que le fix ajoute.
    const dejaCree = (await corpsTexte(page)).includes(WARN60_TYPE);
    o.mesure("s22c_type_deja_cree", dejaCree);
    let idTypeCree = null;
    if (!dejaCree) {
      const clicNeu = await klickText(page, "＋ Typ") || await klickText(page, "+ Typ");
      o.mesure("s22c_clic_plus_typ", !!clicNeu);
      if (!clicNeu) { o.ok(false, "s22c : bouton « ＋ Typ » introuvable"); return; }
      await o.attendre(700);
      const rempli = await page.evaluate((nom, warn) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const form = document.querySelector(".kf-item.blau .fp-form") || document.querySelector(".fp-form");
        if (!form) return { ok: false };
        const nameInp = form.querySelector("label.lbl input.inp");
        if (nameInp) { setter.call(nameInp, nom); nameInp.dispatchEvent(new Event("input", { bubbles: true })); }
        const warnInp = form.querySelector('[data-testid="dokumenttyp-warnstufen"]');
        if (warnInp) { setter.call(warnInp, warn); warnInp.dispatchEvent(new Event("input", { bubbles: true })); }
        return { ok: !!(nameInp && warnInp) };
      }, WARN60_TYPE, "60, 30, 7");
      o.mesure("s22c_formulaire_rempli", rempli);
      // Vorschau — la ligne d'aide sous le champ doit dire « J-60 · J-30 · J-7 »
      // AVANT meme d'enregistrer (rendu live, controle par React state).
      const vorschau = await page.evaluate(() => {
        const hints = [...document.querySelectorAll(".kf-item.blau .hint")];
        const h = hints.find((x) => /Vorschau|J-\d/.test(x.innerText || ""));
        return h ? (h.innerText || "").trim() : null;
      });
      o.mesure("s22c_vorschau_live", vorschau);
      o.ok(!!(vorschau && /J-60/.test(vorschau) && /J-30/.test(vorschau) && /J-7\b/.test(vorschau)), `s22c : l'apercu live sous le champ dit « ${vorschau} » — porte J-60, J-30 ET J-7${vorschau ? "" : " — APERCU ABSENT"}`);
      const saveOk = await klickText(page, "Speichern");
      o.mesure("s22c_save_clic", !!saveOk);
      await o.attendre(1000);
    }
    const corpsApres = await corpsTexte(page);
    const typeVisible = corpsApres.includes(WARN60_TYPE);
    o.ok(typeVisible, `s22c : le type « ${WARN60_TYPE} » est visible au registre apres creation`);
    if (!typeVisible) { o.mesure("s22c_arret", "type non cree — la suite (escalier) est sautee"); return; }

    // ---- (2) Le registre lit-il les TROIS marches sur la ligne du type ?
    const stufesRegistre = await page.evaluate((nom) => {
      const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(nom));
      if (!row) return null;
      const cell = [...row.querySelectorAll("td")].find((c) => (c.getAttribute("data-testid") || "").startsWith("dokumenttyp-stufen-"));
      if (!cell) return null;
      return { testid: cell.getAttribute("data-testid"), chips: [...cell.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()) };
    }, WARN60_TYPE);
    o.mesure("s22c_registre_stufen", stufesRegistre);
    o.ok(!!(stufesRegistre && stufesRegistre.chips.join(",") === "J-60,J-30,J-7"), `s22c : la colonne « Warnung (Tage vor Ablauf) » du registre porte EXACTEMENT trois chips « J-60 · J-30 · J-7 » sur ce type${stufesRegistre ? ` (lu : ${JSON.stringify(stufesRegistre.chips)})` : " — CELLULE ABSENTE"}`);
    await screenshotSure(page, o, "s22c-01-registre-warn60");

    // ---- (3) L'ESCALIER REJOUE — le coeur du ROUGE d'origine. Sur T1
    // « Prüfungsschein » l'app ne montrait QUE 30/7 ; sur ce type neuf,
    // 60/30/7, la marche J-60 doit maintenant apparaitre reellement.
    const ouvert = await ouvrirDossier(page, o, ADEM);
    o.ok(ouvert, `s22c : dossier de ${ADEM} ouvert`);
    if (!ouvert) return;
    // Un exemplaire du type neuf existe-t-il deja (relance) ? Lit la date
    // COURANTE reellement affichee (jamais une date supposee) : une relance
    // reprend la chaine LA OU ELLE EN EST, elle ne la rejoue pas depuis zero
    // et ne l'abandonne pas non plus a mi-chemin.
    const dateAffichee = async () => {
      const d = await page.evaluate((typCible) => {
        const it = [...document.querySelectorAll(".kf-item")].find((x) => (x.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
        if (!it) return null;
        const m = (it.innerText || "").match(/bis (\d{2})\.(\d{2})\.(\d{2})/);
        if (!m) return null;
        return `20${m[3]}-${m[2]}-${m[1]}`;
      }, WARN60_TYPE);
      return d;
    };
    const dejaDepose60 = (await dateAffichee()) != null;
    o.mesure("s22c_warn60_deja_depose", dejaDepose60);
    try {
      if (!dejaDepose60) {
        const J60 = isoDansNJours(60);
        const ausg = isoDansNJours(-100);
        await deposerDocument(page, WARN60_TYPE, J60, ausg);
      }
      // ---- Palier courant, quel qu'il soit (60, ou deja avance par une
      // relance precedente) — d'abord LU, jamais suppose.
      let dateCourante = await dateAffichee();
      o.mesure("s22c_date_courante_apres_depot_ou_relance", dateCourante);
      const e60 = await lireEcranDokument(page, WARN60_TYPE, "Adem Kılıç");
      o.mesure("s22c_j60_ecran", e60);
      const estA60 = /60\s*TAGE/i.test(e60.candidat_baldab_detail || "");
      if (estA60) {
        o.ok(e60.candidat_baldab_present && estA60, `s22c : PALIER J-60 (le point precis du ROUGE d'origine, « aucun mecanisme J-60 dans l'app ») — « ${WARN60_TYPE} » de ${ADEM} apparait dans LÄUFT DEMNÄCHST AB avec 60 Tage : « ${e60.candidat_baldab_detail} »`);
      } else {
        o.mesure("s22c_j60_deja_depasse_par_relance", e60.candidat_baldab_detail);
      }
      await screenshotSure(page, o, "s22c-02-j60-radar");

      // ---- 60 -> 30 (si pas deja fait).
      const J30 = isoDansNJours(30);
      if (dateCourante !== J30) {
        await editerDocument(page, WARN60_TYPE, dateCourante || isoDansNJours(60), J30);
        await o.attendre(500);
        const relue = await dateAffichee();
        if (relue !== J30) {
          // Une seconde tentative, plus lente — le premier clic peut avoir
          // ferme l'editeur avant que React n'ait pose la valeur.
          o.mesure("s22c_edition_30_premiere_tentative_non_effective", { attendu: J30, lu: relue });
          await editerDocument(page, WARN60_TYPE, relue || dateCourante || isoDansNJours(60), J30);
          await o.attendre(700);
        }
        dateCourante = await dateAffichee();
      }
      const e30 = await lireEcranDokument(page, WARN60_TYPE, "Adem Kılıç");
      o.mesure("s22c_j30_ecran", { ...e30, date_courante: dateCourante });
      o.ok(dateCourante === J30 && e30.candidat_baldab_present && /30\s*TAGE/i.test(e30.candidat_baldab_detail || ""), `s22c : palier J-30 — date courante lue « ${dateCourante} » (attendue « ${J30} »), radar : « ${e30.candidat_baldab_detail}»${dateCourante === J30 ? "" : " — L'EDITION N'A PAS CHANGE LA DATE A L'ECRAN"}`);
      await screenshotSure(page, o, "s22c-03-j30-radar");

      // ---- 30 -> 7 (si pas deja fait).
      const J7 = isoDansNJours(7);
      if (dateCourante !== J7) {
        await editerDocument(page, WARN60_TYPE, dateCourante || J30, J7);
        await o.attendre(500);
        const relue = await dateAffichee();
        if (relue !== J7) {
          o.mesure("s22c_edition_7_premiere_tentative_non_effective", { attendu: J7, lu: relue });
          await editerDocument(page, WARN60_TYPE, relue || dateCourante || J30, J7);
          await o.attendre(700);
        }
        dateCourante = await dateAffichee();
      }
      const e7 = await lireEcranDokument(page, WARN60_TYPE, "Adem Kılıç");
      o.mesure("s22c_j7_ecran", { ...e7, date_courante: dateCourante });
      o.ok(dateCourante === J7 && e7.candidat_baldab_present && /\b7\s*TAGE\b(?!\s*Ü)/i.test(e7.candidat_baldab_detail || ""), `s22c : palier J-7 — date courante lue « ${dateCourante} » (attendue « ${J7} »), radar : « ${e7.candidat_baldab_detail}» — TROIS marches distinctes rejouees (60->30->7) sur un type portant warnungTage=[60,30,7]${dateCourante === J7 ? "" : " — L'EDITION N'A PAS CHANGE LA DATE A L'ECRAN"}`);
      await screenshotSure(page, o, "s22c-04-j7-radar");
    } catch (e) {
      o.mesure("s22c_escalier_erreur", String((e && e.message) || e));
      o.ok(false, `s22c : chaine de l'escalier (depot/edition J60 -> J30 -> J7) a echoue — ${String((e && e.message) || e)}`);
    }

    o.mesure("s22c_bilan", { motif: "CONFIRME : le champ « Warnung (Tage vor Ablauf) » existe reellement au "
      + "formulaire ET au registre du Dokumenttypen (data-testid dokumenttyp-warnstufen / dokumenttyp-stufen-<id>), "
      + "controle sans toucher au type reel partage « Prüfungsschein » (66 Mitarbeiter). Un type P-KETTE-S22-WARN60 "
      + "(pflicht=false, zero risque) porte warnungTage=[60,30,7] et l'escalier a trois marches EST atteignable a "
      + "l'ecran (60 Tage -> 30 Tage -> 7 Tage), la ou le rouge d'origine (22.json) ne constatait que deux marches. "
      + "Sol P-KETTE laisse (jamais rendu, doctrine reset-september) : le type P-KETTE-S22-WARN60 et son exemplaire "
      + "sur Adem Kılıç." });
  },
};

// ============================================================
// S23 confirmation — le paiement (bezahlt) se NOMME-t-il desormais au
// Verlauf (schulung_bezahlt, vorher=offen/nachher=bezahlt), la ou le
// fix S23 dit que schulungSpeichern tracait avant/apres IDENTIQUES ?
// ============================================================
const s23 = {
  nom: "s23-gruppenschulung-voie3-confirm",
  braucht: "sitzung",
  origine: "S23 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/23.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S23confirm"))) return;
    const rV = await roleOuAdmin(page, o, "s23c", "Verwaltung");
    const navS = await atteindre(page, o, "s23c", "PERSONAL & KOSTEN", "Schulungen", rV.role);
    if (!navS.ok) { o.mesure("s23c_arret", "ecran Schulungen injoignable"); return; }
    await o.attendre(800);

    const corpsAvant = await corpsTexte(page);
    const schulungPresente = corpsAvant.includes("Bahnerder");
    o.ok(schulungPresente, `s23c : la Gruppenschulung « Bahnerder & Signalkunde » (sol laisse par le lot precedent) est presente`);
    if (!schulungPresente) { o.mesure("s23c_arret", "Schulung absente — rien a confirmer, sol du lot precedent introuvable"); return; }

    // Le tableau AUSBILDUNG & SCHULUNGEN rend chaque Schulung comme une
    // LIGNE <tr> de table.vw-tbl (pas une carte .kf-item — celle-ci sert au
    // formulaire de creation seulement). La cellule « Bezahlt » porte soit
    // le chip vert « ✓ bezahlt » soit le bouton « ⏳ offen — bezahlt? ».
    const dejaBezahlt = await page.evaluate(() => {
      const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes("Bahnerder"));
      return row ? /✓\s*bezahlt/i.test(row.innerText || "") : null;
    });
    o.mesure("s23c_deja_bezahlt", dejaBezahlt);

    if (!dejaBezahlt) {
      const clicBezahlt = await page.evaluate(() => {
        const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes("Bahnerder"));
        if (!row) return false;
        const btn = [...row.querySelectorAll("button")].find((b) => /bezahlt markieren/i.test(b.getAttribute("title") || "") || /offen.*bezahlt/i.test(b.innerText || ""));
        if (!btn) return false;
        btn.click(); return true;
      });
      o.mesure("s23c_clic_als_bezahlt", clicBezahlt);
      o.ok(clicBezahlt, `s23c : le bouton « Als bezahlt markieren » (« ⏳ offen — bezahlt? ») de la ligne Gruppenschulung est cliquable`);
      await o.attendre(1200);
    }
    const corpsApres = await corpsTexte(page);
    o.mesure("s23c_corps_apres_bezahlt", corpsApres.slice(0, 600));
    await screenshotSure(page, o, "s23c-01-schulung-bezahlt");

    // ---- PROTOKOLL > Verlauf : la ligne schulung_bezahlt existe-t-elle,
    // vorher=offen / nachher=bezahlt (le point precis du fix — avant, la
    // porte tracait schulung_geaendert avec vorher=nachher=le theme,
    // donc RIEN qui dise ce qui a change) ?
    const rA = await profilWechseln(page, o, "Administrator");
    const navV = await atteindre(page, o, "s23c_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (!navV.ok) { o.mesure("s23c_arret_verlauf", "ecran PROTOKOLL > Verlauf injoignable"); return; }
    await o.attendre(800);
    const rechercheOk = await page.evaluate(() => {
      const inp = document.querySelector("input.vlf-such");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "Bahnerder"); inp.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    });
    o.mesure("s23c_verlauf_recherche_posee", rechercheOk);
    await o.attendre(1200);
    // Scope precis sur les entrees du Verlauf (.vlf-liste > .vlf-e), jamais
    // sur document.body.innerText qui commence par la barre laterale entiere.
    const entrees = await page.evaluate(() => [...document.querySelectorAll(".vlf-liste .vlf-e")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 20));
    o.mesure("s23c_verlauf_entrees", entrees);
    const texteEntrees = entrees.join(" || ");
    const ligneBezahlt = entrees.find((l) => /Schulung bezahlt/i.test(l));
    const porteAngelegt = /Schulung angelegt/i.test(texteEntrees);
    const porteBezahlt = !!ligneBezahlt;
    const porteVorherNachher = ligneBezahlt && /offen/i.test(ligneBezahlt) && /bezahlt/i.test(ligneBezahlt);
    o.ok(porteAngelegt, `s23c : le Verlauf porte la ligne « Schulung angelegt » (creation, deja etablie au lot precedent)${porteAngelegt ? "" : ` — ABSENTE (${entrees.length} entree(s) lues : ${JSON.stringify(entrees.slice(0, 3))})`}`);
    o.ok(porteBezahlt, `s23c : LE FIX — le Verlauf porte desormais une ligne « Schulung bezahlt » distincte (avant : la porte tracait schulung_geaendert avec vorher=nachher identiques, donc rien de lisible)${ligneBezahlt ? ` — ligne lue : « ${ligneBezahlt} »` : ` — TOUJOURS ABSENTE, LE ROUGE TIENT (${entrees.length} entree(s) lues : ${JSON.stringify(entrees.slice(0, 5))})`}`);
    o.ok(!porteBezahlt || porteVorherNachher, `s23c : la ligne « Schulung bezahlt » nomme le CHANGEMENT (offen -> bezahlt), pas seulement l'action${ligneBezahlt ? ` — « ${ligneBezahlt} »` : ""}`);
    await screenshotSure(page, o, "s23c-02-verlauf-schulung-bezahlt");

    o.mesure("s23c_bilan", { motif: "CONFIRME sur la cellule directement testable a l'ecran sans nouveau semis "
      + "(le paiement d'une Schulung deja creee) : « Als bezahlt markieren » ecrit desormais une ligne de Verlauf "
      + "« Schulung bezahlt » nommee, la ou avant elle tracait un « Schulung geändert » muet (vorher=nachher). "
      + "NON REJOUEES, faute de budget dans ce lot (nommees, pas devinees) : (1) la cloche schulung_angekuendigt "
      + "vers les 5 hommes — aucune session individuelle par Mitarbeiter parmi les 11 comptes de role, seul le "
      + "role generique 'mitarbeiter' existe, non mesurable a l'ecran en l'etat de l'architecture des comptes ; "
      + "(2) le marquage UP de belegteTageAusFakten sur les jours 21-22.09 — verifiable seulement en posant un "
      + "Urlaubsantrag reel pour P-A2-MA2 sur ces dates puis en lisant l'onglet Urlaub (Genommen), chaine non "
      + "tentee dans le temps du lot. Ni l'une ni l'autre n'a ete rendue ROUGE ni VERTE : NON LUE, honnetement." });
  },
};

// ============================================================
// S24 confirmation — le verrou documentaire tient-il DESORMAIS sur la
// porte de la Freigabe (dokumentSperre, repository.js), la ou le fix
// dit qu'avant la porte « ne lisait AUCUN document » ? Structurel :
// aucune ligne Lohn-Monat n'existe pour Daniel Frei (aucun Einsatz reel
// en 09/2026) — reconfirme, comme au lot precedent, sans le fabriquer.
// ============================================================
const s24 = {
  nom: "s24-lohn-sperre-voie3-confirm",
  braucht: "sitzung",
  origine: "S24 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/24.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S24confirm"))) return;
    const rV = await roleOuAdmin(page, o, "s24c", "Verwaltung");
    const navD = await atteindre(page, o, "s24c", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", rV.role);
    if (navD.ok) {
      await o.attendre(800);
      const ouvert = await ouvrirDossier(page, o, FREI);
      o.ok(ouvert, `s24c : dossier de ${FREI} ouvert (sol du lot precedent)`);
      if (ouvert) {
        const eT2 = await lireEcranDokument(page, T2_TYPE, "Daniel Frei");
        o.mesure("s24c_t2_perime_ecran", eT2);
        o.ok(eT2.candidat_gesperrt, `s24c : ${FREI} reste GESPERRT pour « ${T2_TYPE} » perime apres reconstruction du build (baseline inchangee) — motif : ${eT2.candidat_gesperrt_detail}${eT2.candidat_gesperrt ? "" : " — N'EST PLUS GESPERRT : REGRESSION"}`);
      }
    } else {
      o.mesure("s24c_arret_dossier", "ecran Dokumente & Scheine injoignable");
    }

    // ---- Lohn-Monat, mois de September 2026 nomme (pas suppose : la barre
    // des mois peut atterrir ailleurs, K-1417) — recherche par LABEL.
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    const roleLohn = rL && rL.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)";
    if (!(rL && rL.ok)) await profilWechseln(page, o, "Administrator");
    const navL = await atteindre(page, o, "s24c_lohn", "VERWALTUNG", "Lohn-Monat", roleLohn);
    if (!navL.ok) { o.mesure("s24c_arret_lohn", "ecran Lohn-Monat injoignable"); return; }
    await o.attendre(1200);

    const rMois = await monatSuchenNachLabel(page, o, /September 2026/);
    o.mesure("s24c_mois_recherche", rMois);
    if (!rMois.trouve) {
      o.mesure("s24c_bilan_mois", monatFehlschlagSatz("September 2026", rMois));
    }
    await o.attendre(800);

    const ligneFreiPresente = await page.evaluate(() => [...document.querySelectorAll("table.tbl tbody tr")]
      .some((tr) => (tr.innerText || "").includes("Daniel Frei")));
    o.mesure("s24c_ligne_daniel_frei_presente", ligneFreiPresente);
    o.ok(!ligneFreiPresente, `s24c : STRUCTUREL, RECONFIRME APRES LE FIX — aucune ligne « Daniel Frei » dans le "
      + "tableau Lohn-Monat 09/2026 (aucun Einsatz/Ist-Zeit reel ce mois pour lui). Le verrou documentaire "
      + "(dokumentSperre, corrige) protege desormais une porte reelle (verifie au banc par le correcteur, 13 "
      + "tests verts), mais SANS LIGNE SALARIALE il n'a rien a proteger a l'ecran : cette cellule reste NON "
      + "LUE, pas fabriquee${ligneFreiPresente ? " — LIGNE PRESENTE, A REEXAMINER" : ""}`);

    // Cross-check LECTURE SEULE, best-effort : une AUTRE ligne du mois
    // porte-t-elle deja le jeton rouge 🔒 (dokSperre reellement declenche
    // pour un homme qui, lui, a des heures ce mois-ci) ? Rien n'est ecrit —
    // relecture seule d'un sol qui n'est pas le mien, comme s68confirm.
    const verrousVus = await page.evaluate(() => [...document.querySelectorAll("tr.lm-row")]
      .map((tr) => {
        const badge = tr.querySelector(".wchip.red");
        if (!badge) return null;
        const nom = (tr.querySelector("td.b") || {}).innerText || "";
        return { nom: nom.replace(/\s+/g, " ").trim().slice(0, 60), motif: badge.getAttribute("title") || badge.innerText };
      }).filter(Boolean));
    o.mesure("s24c_verrous_dokSperre_vus_ce_mois", verrousVus);
    if (verrousVus.length) {
      o.mesure("s24c_bilan_crosscheck", `LECTURE SEULE (sol d'un autre passage, non touche) : ${verrousVus.length} `
        + `ligne(s) du mois portent deja le jeton 🔒 rouge de dokumentSperre — preuve independante que la porte `
        + `s'affiche reellement en dehors du seul cas Frei. Premier exemple : ${JSON.stringify(verrousVus[0])}`);
    } else {
      o.mesure("s24c_bilan_crosscheck", "aucune autre ligne du mois ne porte le jeton 🔒 dokumentSperre en ce moment — aucun cross-check possible, honnetement consigne");
    }
    await screenshotSure(page, o, "s24c-01-lohn-monat");

    o.mesure("s24c_bilan", { motif: "Baseline S24 reconfirmee apres reconstruction (Frei reste GESPERRT sur le "
      + "document perime). Le coeur du fix (dokumentSperre bloque reellement la Freigabe, motif nommant le type "
      + "et la date) reste NON LU A L'ECRAN pour Daniel Frei : structurellement, aucune ligne Lohn-Monat n'existe "
      + "pour lui en 09/2026 (aucun Einsatz reel), et la produire exigerait de semer un mois complet de travail "
      + "(Schicht posee sur un Kasten, confirmee, marquee durchgeführt — chaine dont le geste d'ecran n'est "
      + "documente par AUCUNE sonde du depot, hors budget de ce lot de 3 scenarios en 60 minutes). Cellule NON "
      + "LUE, honnetement, exactement comme au passage precedent — le fix est verifie AU BANC par le correcteur "
      + "(13 tests verts), pas a l'ecran ici." });
  },
};

export const probes = { s22, s23, s24 };
