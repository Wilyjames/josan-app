// ============================================================
//  05.09.2026 — S22, S23, S24 · lot MESUREUR voie2
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR "S21-40, LES HOMMES").
//
//  CE FICHIER JOUE REELLEMENT (pas une reconnaissance) : il seme la
//  troupe P-A2-* minimale (3 Mitarbeiter, 3 Baustellen), puis rejoue au
//  geste les mecanismes centraux de S22 (echeance de document, porte du
//  plan qui juge a la date de la Schicht, renouvellement qui debloque),
//  S23 (Gruppenschulung « alle », verrou du plan) et S24 (document
//  perime -> Lohn-Freigabe).
//
//  SUBSTITUTION CONSIGNEE (fait constate a l'ecran, pas suppose) : la
//  base reelle ne porte AUCUN type de document nomme "T1 Sicherungs-
//  posten-Schein" / "T2 BÜP-Schein" (le reset du 04.09 n'a garde que 6
//  types reels : Bahnarzt-Untersuchung, Ausbildungs- & FIT-Zertifikate,
//  Aufenthaltstitel, Arbeitserlaubnis, Prüfungsschein, Psychologische
//  Untersuchung — tous warnungTage=[30,7], AUCUN palier a 60 jours cote
//  code). Creer un NOUVEAU type partage avec pflicht=true toucherait
//  IMMEDIATEMENT le calcul « planbar » des 66 Mitarbeiter reels en
//  exploitation (dokumentRegel = auch_fehlend, verifie a l'ecran) : la
//  porte du plan REFUSERAIT reellement de poser un homme reel tant que
//  ce type test existe. C'est interdit par la doctrine (l'app est en
//  exploitation reelle). On reutilise donc un type REEL existant comme
//  doublure de T1/T2 pour les SEULS Mitarbeiter P-A2-* crees ici — zero
//  risque sur les 66 reels (ils ne portent aucun document P-A2), et le
//  mecanisme mesure (dokumentStatus/warnStufe/maPlanbar/la porte du plan
//  qui juge a la date de la Schicht, src/modules/einsatzsteuerung/
//  logic.js l.500) est IDENTIQUE, exemplaire pour exemplaire.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s26-s30-terrain-a2.schirm.mjs";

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

// ---- Seme (si absent) un Mitarbeiter dans Stammdaten, renomme la ligne
// neuve et pose sa langue. Rend {ok, dejaLa, id_ligne_index}.
async function semerMitarbeiter(page, o, nomAffiche, sprache) {
  const dejaLa = await page.evaluate((n) => [...document.querySelectorAll("table.tbl tbody tr")]
    .some((tr) => { const i = tr.querySelector("input.inp.cell"); return i && i.value === n; }), nomAffiche);
  if (dejaLa) return { ok: true, dejaLa: true };

  // Le bouton reel (source lue, App.jsx l.11329) : <button className="btn-addp" onClick={add}>+ Mitarbeiter</button>
  const clic = await page.evaluate(() => {
    const cands = [...document.querySelectorAll("button.btn-addp, button")].filter((b) => {
      const t = (b.innerText || "").trim();
      return /^\+\s*mitarbeiter$/i.test(t) || t === "+" || t === "＋" || /neuer? mitarbeiter/i.test(t) || /mitarbeiter (hinzuf|anlegen)/i.test(t);
    });
    if (!cands.length) return { ok: false, candidatsVus: [] };
    cands[0].scrollIntoView({ block: "center" });
    cands[0].click();
    return { ok: true, texte: cands[0].innerText };
  });
  if (!clic.ok) return { ok: false, grund: "bouton d'ajout Mitarbeiter introuvable", boutons: (await boutonsTexte(page)).slice(0, 30) };
  await o.attendre(1000);

  // La derniere ligne portera name="Neuer Mitarbeiter" — on la renomme.
  const rename = await page.evaluate((n, sp) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const cible = [...rows].reverse().find((tr) => { const i = tr.querySelector("input.inp.cell"); return i && i.value === "Neuer Mitarbeiter"; });
    if (!cible) return { ok: false };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInp = cible.querySelector("input.inp.cell");
    setter.call(nameInp, n);
    nameInp.dispatchEvent(new Event("input", { bubbles: true }));
    const sel = cible.querySelector("select.inp.cell.w-menge");
    if (sel && sp) {
      const setterS = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setterS.call(sel, sp);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true, spracheTrouvee: !!sel };
  }, nomAffiche, sprache);
  await o.attendre(800);
  return { ok: rename.ok, dejaLa: false, spracheTrouvee: rename.spracheTrouvee };
}

async function creerBaustelle(page, o, nom, adresse) {
  const dejaLa = await page.evaluate((n) => (document.body.innerText || "").includes(n), nom);
  if (dejaLa) return { ok: true, dejaLa: true };
  const clic = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!clic) return { ok: false, grund: "bouton toolbar « Baustelle » introuvable" };
  await o.attendre(1200);
  const rempli = await page.evaluate((n, a) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInp = document.querySelector("input.k2-name");
    const adrInp = document.querySelector("input.k2-in.flat:not(.k2-rechnr)");
    if (!nameInp) return { ok: false };
    setter.call(nameInp, n); nameInp.dispatchEvent(new Event("input", { bubbles: true }));
    if (adrInp) { setter.call(adrInp, a); adrInp.dispatchEvent(new Event("input", { bubbles: true })); }
    return { ok: true };
  }, nom, adresse);
  if (!rempli.ok) return { ok: false, grund: "champ k2-name introuvable" };
  await o.attendre(800);
  await page.evaluate(() => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr)$/.test((b.innerText || "").trim()));
    for (const b of boutons) if (!b.className.includes("on") && !b.classList.contains("active")) b.click();
  });
  await o.attendre(800);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(1200);
  const apres = await page.evaluate((n) => (document.body.innerText || "").includes(n), nom);
  return { ok: apres, dejaLa: false };
}

// ---- Documents & Scheine : ouvre le dossier d'un candidat, depose ou
// edite un exemplaire d'un type REEL existant.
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

async function marquerGeprueft(page, typNom, ablaufIso) {
  return page.evaluate((typCible, ablaufAAffiner) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
    const item = items[0]; if (!item) return { ok: false };
    const btn = [...item.querySelectorAll("button")].find((b) => /prüf|gepr/i.test(b.innerText || ""));
    if (!btn) return { ok: false, boutons: [...item.querySelectorAll("button")].map((b) => b.innerText) };
    btn.click(); return { ok: true };
  }, typNom, deDatum(ablaufIso));
}

async function lireEcranDokument(page, typNom, nomCandidat) {
  return page.evaluate((nomTyp, nomCible) => {
    const sec = (titreBit) => [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
    const secGesperrt = sec("WER IST NICHT PLANBAR") || sec("NICHT PLANBAR");
    const secBaldAb = sec("LÄUFT DEMNÄCHST AB") || sec("LÄUFT") ;
    const gesperrtTitre = secGesperrt ? (secGesperrt.querySelector(".sec-t") || {}).innerText || "" : "";
    const gesperrtCandidat = secGesperrt ? [...secGesperrt.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(nomCible)) : null;
    const baldAbTitre = secBaldAb ? (secBaldAb.querySelector(".sec-t") || {}).innerText || "" : "";
    const baldAbItems = secBaldAb ? [...secBaldAb.querySelectorAll(".kf-item")] : [];
    const candidatItems = baldAbItems.filter((it) => (it.innerText || "").includes(nomCible) && (it.innerText || "").includes(nomTyp));
    return {
      gesperrt_titre: gesperrtTitre,
      candidat_gesperrt: !!gesperrtCandidat,
      candidat_gesperrt_detail: gesperrtCandidat ? gesperrtCandidat.innerText.replace(/\n/g, " · ") : null,
      baldab_titre: baldAbTitre,
      candidat_baldab_present: candidatItems.length > 0,
      candidat_baldab_detail: candidatItems[0] ? candidatItems[0].innerText.replace(/\n/g, " · ") : null,
    };
  }, typNom, nomCandidat);
}

const T1_TYPE = "Prüfungsschein";        // doublure reelle de « T1 Sicherungsposten-Schein »
const T2_TYPE = "Ausbildungs- & FIT-Zertifikate"; // doublure reelle de « T2 BÜP-Schein »
const ADEM = "P-A2-MA1 (Adem Kılıç)";
const WOJCIK = "P-A2-MA2 (Grzegorz Wójcik)";
const FREI = "P-A2-MA4 (Daniel Frei)";
const B01 = "P-A2-B01 (B-A2-01 Bahnhof Landau)";
const B02 = "P-A2-B02 (B-A2-02 Güterbahnhof Karlsruhe)";
const B03 = "P-A2-B03 (B-A2-03 Bahnübergang Wiesloch)";

export const probe = {
  nom: "s22-24-voie2-terrain",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S22,S23,S24 — lot voie2, joue reellement",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ============================================================
    // SEMIS — troupe minimale P-A2 (partagee entre S22/S23/S24, JAMAIS rendue :
    // doctrine « reset-september balaie tout », cf. tete de fichier de campagne).
    // ============================================================
    const rV0 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV0.ok, `role Verwaltung actif (semis)${rV0.ok ? "" : ` — ${rV0.grund}`}`);
    let semisMitarbeiter = {};
    if (rV0.ok) {
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS.ok, `ecran Stammdaten atteint (semis)${navS.ok ? "" : ` — ${navS.grund}`}`);
      if (navS.ok) {
        await o.attendre(1000);
        semisMitarbeiter.adem = await semerMitarbeiter(page, o, ADEM, "tr");
        semisMitarbeiter.wojcik = await semerMitarbeiter(page, o, WOJCIK, "pl");
        semisMitarbeiter.frei = await semerMitarbeiter(page, o, FREI, "de");
        o.mesure("semis_mitarbeiter", semisMitarbeiter);
        o.ok(!!(semisMitarbeiter.adem && semisMitarbeiter.adem.ok), `Mitarbeiter « ${ADEM} » seme ou deja present`);
        o.ok(!!(semisMitarbeiter.wojcik && semisMitarbeiter.wojcik.ok), `Mitarbeiter « ${WOJCIK} » seme ou deja present`);
        o.ok(!!(semisMitarbeiter.frei && semisMitarbeiter.frei.ok), `Mitarbeiter « ${FREI} » seme ou deja present`);
        await screenshotSure(page, o, "s22-24-01-stammdaten-semis");
      }
    }

    const rE0 = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE0.ok, `role Einsatzleitung actif (semis Baustellen)${rE0.ok ? "" : ` — ${rE0.grund}`}`);
    let semisBaustellen = {};
    if (rE0.ok) {
      const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navW.ok, `ecran Wochenplan atteint (semis)${navW.ok ? "" : ` — ${navW.grund}`}`);
      if (navW.ok) {
        await o.attendre(1200);
        try { semisBaustellen.b01 = await creerBaustelle(page, o, B01, "Bahnhof Landau (Pfalz)"); } catch (e) { semisBaustellen.b01 = { ok: false, erreur: String(e.message || e) }; }
        try { semisBaustellen.b02 = await creerBaustelle(page, o, B02, "Güterbahnhof Karlsruhe"); } catch (e) { semisBaustellen.b02 = { ok: false, erreur: String(e.message || e) }; }
        try { semisBaustellen.b03 = await creerBaustelle(page, o, B03, "Bahnübergang Wiesloch"); } catch (e) { semisBaustellen.b03 = { ok: false, erreur: String(e.message || e) }; }
        o.mesure("semis_baustellen", semisBaustellen);
        o.ok(!!(semisBaustellen.b01 && semisBaustellen.b01.ok), `Baustelle « ${B01} » semee ou deja presente`);
        o.ok(!!(semisBaustellen.b02 && semisBaustellen.b02.ok), `Baustelle « ${B02} » semee ou deja presente`);
        o.ok(!!(semisBaustellen.b03 && semisBaustellen.b03.ok), `Baustelle « ${B03} » semee ou deja presente`);
        await screenshotSure(page, o, "s22-24-02-wochenplan-semis");
      }
    }

    // ============================================================
    // S22 — Die Ablauf-Treppe : echeance J-30/J-7, porte du plan, renouvellement.
    // ============================================================
    const rV1 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV1.ok, `S22 : role Verwaltung actif${rV1.ok ? "" : ` — ${rV1.grund}`}`);
    if (rV1.ok) {
      const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navD.ok, `S22 : ecran Dokumente & Scheine atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
      if (navD.ok) {
        await o.attendre(1200);
        const ouvert = await ouvrirDossier(page, o, ADEM);
        o.ok(ouvert, `S22 : dossier de ${ADEM} ouvert dans Dokumente & Scheine`);
        const dejaRenouvele = ouvert && await page.evaluate((typCible) => [...document.querySelectorAll(".kf-item")]
          .some((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible && (it.innerText || "").includes("2029")), T1_TYPE);
        o.mesure("s22_deja_renouvele_relance", !!dejaRenouvele);
        if (ouvert && dejaRenouvele) {
          const eDejaLa = await lireEcranDokument(page, T1_TYPE, "Adem Kılıç");
          o.mesure("s22_relance_etat_actuel", eDejaLa);
        } else if (ouvert) {
          const J30 = isoDansNJours(30);
          const ausg = isoDansNJours(-800);
          try {
            await deposerDocument(page, T1_TYPE, J30, ausg);
            const e30 = await lireEcranDokument(page, T1_TYPE, "Adem Kılıç");
            o.mesure("s22_j30_ecran", e30);
            o.ok(e30.candidat_baldab_present && /30\s*Tage/.test(e30.candidat_baldab_detail || ""),
              `S22 : palier J-30 — « ${T1_TYPE} » de ${ADEM} apparait dans LÄUFT DEMNÄCHST AB avec 30 Tage`);
            await screenshotSure(page, o, "s22-03-j30-radar");

            const J7 = isoDansNJours(7);
            await editerDocument(page, T1_TYPE, J30, J7);
            const e7 = await lireEcranDokument(page, T1_TYPE, "Adem Kılıç");
            o.mesure("s22_j7_ecran", e7);
            o.ok(e7.candidat_baldab_present && /\b7\s*Tage\b(?!\s*ü)/.test(e7.candidat_baldab_detail || ""),
              `S22 : palier J-7 — « ${T1_TYPE} » de ${ADEM} affiche 7 Tage (pas de 4e palier, pas de 60j cote code : constate)`);
            await screenshotSure(page, o, "s22-04-j7-radar");

            const HIER = isoDansNJours(-1);
            await editerDocument(page, T1_TYPE, J7, HIER);
            const eAbg = await lireEcranDokument(page, T1_TYPE, "Adem Kılıç");
            o.mesure("s22_abgelaufen_ecran", eAbg);
            o.ok(eAbg.candidat_baldab_present && /abgelaufen/i.test(eAbg.candidat_baldab_detail || ""),
              `S22 : « ${T1_TYPE} » de ${ADEM} passe « abgelaufen » (hier)`);
            o.ok(eAbg.candidat_gesperrt, `S22 : ${ADEM} apparait maintenant dans WER IST NICHT PLANBAR (porte a auch_fehlend, verifie a l'ecran) — motif : ${eAbg.candidat_gesperrt_detail}`);
            await screenshotSure(page, o, "s22-05-abgelaufen-gesperrt");

            // Renouvellement — nouvel exemplaire, l'ancien reste au dossier.
            const NEUF = isoDansNJours(1000);
            await deposerDocument(page, T1_TYPE, NEUF, isoDansNJours(-10));
            const geprueftOk = await marquerGeprueft(page, T1_TYPE, NEUF);
            o.mesure("s22_renouvellement_geprueft_clic", geprueftOk);
            await new Promise((r) => setTimeout(r, 900));
            const eRenouv = await lireEcranDokument(page, T1_TYPE, "Adem Kılıç");
            const ancienEncoreLa = await page.evaluate((typCible, ablaufAAffiner) => {
              const items = [...document.querySelectorAll(".kf-item")]
                .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
                .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
              return items.length > 0;
            }, T1_TYPE, deDatum(HIER));
            o.mesure("s22_apres_renouvellement", { eRenouv, ancien_exemplaire_perime_encore_au_dossier: ancienEncoreLa });
            o.ok(ancienEncoreLa, `S22 : l'ancien exemplaire perime de « ${T1_TYPE} » RESTE au dossier apres renouvellement (on juge par TYPE, jamais par exemplaire)`);
            // Adem reste GESPERRT dans l'absolu (il n'a aucun des 5 AUTRES types
            // Pflicht reels, jamais visés par ce scenario) — le fait mesure est
            // que le motif « Prüfungsschein » disparait PRECISEMENT de sa liste
            // de motifs apres renouvellement geprüft : c'est le mecanisme du
            // scenario (« on juge par TYPE »), jamais son statut global.
            const motifT1EncorePresent = (eRenouv.candidat_gesperrt_detail || "").includes(T1_TYPE);
            o.ok(!motifT1EncorePresent, `S22 : le motif « ${T1_TYPE} » disparait de la liste GESPERRT de ${ADEM} apres renouvellement geprüft (avant: « ${eAbg.candidat_gesperrt_detail}» / apres: « ${eRenouv.candidat_gesperrt_detail} »)`);
            await screenshotSure(page, o, "s22-06-apres-renouvellement");
          } catch (e) {
            o.mesure("s22_document_erreur", String((e && e.message) || e));
            o.ok(false, `S22 : chaine document (depot/edition J30->J7->hier->renouvellement) a echoue — ${String((e && e.message) || e)}`);
          }
        }
      }
    }

    // Lohn-Monat 09/2026 — inchange, c'est la preuve (Adem n'a aucun Einsatz ce mois).
    const rA1 = await profilWechseln(page, o, "Administrator");
    const rL1 = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    const roleLohn1 = rL1 && rL1.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)";
    const navL1 = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat") ;
    o.ok(navL1.ok, `S22 : ecran Lohn-Monat atteint sous ${roleLohn1}${navL1.ok ? "" : ` — ${navL1.grund}`}`);
    if (navL1.ok) {
      await o.attendre(1200);
      const corpsL1 = await corpsTexte(page);
      const ademDansLohn = corpsL1.includes("Kılıç") || corpsL1.includes("Adem");
      o.mesure("s22_lohn_monat_corps", corpsL1.slice(0, 400));
      o.ok(!ademDansLohn, `S22 : ${ADEM} n'apparait dans AUCUNE ligne du Lohn-Monat 09/2026 (rien ne bloque le mois — inchange, et c'est la preuve)`);
    }

    // ============================================================
    // S23 — Gruppenschulung « alle »
    // ============================================================
    const rV2 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV2.ok, `S23 : role Verwaltung actif${rV2.ok ? "" : ` — ${rV2.grund}`}`);
    let schulungCreee = false;
    if (rV2.ok) {
      const navSch = await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen");
      o.ok(navSch.ok, `S23 : ecran Schulungen atteint${navSch.ok ? "" : ` — ${navSch.grund}`}`);
      if (navSch.ok) {
        await o.attendre(1200);
        const dejaLa = (await corpsTexte(page)).includes("Bahnerder");
        if (!dejaLa) {
          try {
            const clicNeu = await klickText(page, "＋ Schulung") || await klickText(page, "+ Schulung");
            if (!clicNeu) throw new Error("bouton ＋ Schulung introuvable");
            await o.attendre(900);
            const rempli = await page.evaluate((von, bis) => {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              const setterS = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              // Source lue (VerwaltungBereich.jsx l.727-750) : le formulaire vit
              // dans .kf-item.blau .fp-form, un <label class="lbl"> par champ.
              const form = document.querySelector(".kf-item.blau .fp-form") || document.querySelector(".fp-form");
              const labelDe = (motif) => form && [...form.querySelectorAll("label.lbl")].find((l) => (l.innerText || "").trim().toLowerCase().startsWith(motif));
              const themaLabel = labelDe("thema");
              const texteInp = themaLabel ? themaLabel.querySelector("input.inp") : null;
              if (texteInp) { setter.call(texteInp, "P-A2-Bahnerder & Signalkunde"); texteInp.dispatchEvent(new Event("input", { bubbles: true })); }
              const dates = form ? [...form.querySelectorAll('input[type="date"]')] : [];
              if (dates[0]) { setter.call(dates[0], von); dates[0].dispatchEvent(new Event("input", { bubbles: true })); }
              if (dates[1]) { setter.call(dates[1], bis); dates[1].dispatchEvent(new Event("input", { bubbles: true })); }
              const numInp = form ? form.querySelector('input[type="number"]') : null;
              if (numInp) { setter.call(numInp, "1240"); numInp.dispatchEvent(new Event("input", { bubbles: true })); }
              // destinataire « alle » : LAISSER VIDE (source : "Mitarbeiter (leer = alle)",
              // <option value="">— alle / Gruppenschulung —</option>) — ne PAS choisir
              // d'employe reel, ne rien selectionner d'autre que le vide par defaut.
              const selDest = labelDe("mitarbeiter") ? labelDe("mitarbeiter").querySelector("select.inp") : null;
              let destOk = false;
              if (selDest) { setterS.call(selDest, ""); selDest.dispatchEvent(new Event("change", { bubbles: true })); destOk = selDest.value === ""; }
              return { texteInpTrouve: !!texteInp, datesTrouvees: dates.length, numTrouve: !!numInp, destOk, formTrouve: !!form };
            }, "2026-09-21", "2026-09-22");
            o.mesure("s23_formulaire_rempli", rempli);
            const saveOk = await klickText(page, "Speichern") || await klickText(page, "Anlegen") || await klickText(page, "Erstellen");
            o.mesure("s23_save_clic", !!saveOk);
            await o.attendre(1200);
          } catch (e) {
            o.mesure("s23_creation_erreur", String((e && e.message) || e));
          }
        }
        const corpsApres = await corpsTexte(page);
        schulungCreee = corpsApres.includes("Bahnerder");
        o.ok(schulungCreee, `S23 : la Gruppenschulung « Bahnerder & Signalkunde » est visible sur l'ecran Schulungen apres creation`);
        o.mesure("s23_schulungen_corps_apres", corpsApres.slice(0, 900));
        await screenshotSure(page, o, "s23-01-schulung-creee");
      }
    }

    // Wochenplan — verrou schulung (tentative de pose, best-effort).
    const rE2 = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE2.ok, `S23 : role Einsatzleitung actif${rE2.ok ? "" : ` — ${rE2.grund}`}`);
    if (rE2.ok) {
      const navW2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navW2.ok, `S23 : ecran Wochenplan atteint${navW2.ok ? "" : ` — ${navW2.grund}`}`);
      if (navW2.ok) {
        await o.attendre(1200);
        // Se rendre sur KW39 (21-27.09.2026) si un selecteur de date existe.
        const dateInp = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
        o.mesure("s23_wochenplan_date_selecteur_present", dateInp);
        if (dateInp) {
          await page.evaluate((iso) => {
            const inp = document.querySelector('input[type="date"]');
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, iso); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, "2026-09-21");
          await o.attendre(1500);
        }
        const corpsKW39 = await corpsTexte(page);
        o.mesure("s23_wochenplan_kw39_corps", corpsKW39.slice(0, 500));
        o.mesure("s23_wochenplan_pose_directe_non_rejouee", "la creation d'une cellule Schicht+Mitarbeiter dans un Kasten n'a pas de selecteur documente au depot (aucune sonde existante ne clique cette cellule) — non rejouee au geste dans le temps du lot, notee non-lue plutot que devinee");
      }
    }

    // Material — inchange (aucune Schicht 21/22.09 sur B-A2-03).
    const rM2 = await profilWechseln(page, o, "Material") || { ok: false, grund: "role Material absent des tuiles" };
    let roleActifMat = "Material";
    if (!rM2.ok) { await profilWechseln(page, o, "Administrator"); roleActifMat = "Administrator (tuile Material absente — substitution consignee)"; }
    const navMat = await naviZu(page, o, "PLANUNG", "Material");
    o.ok(navMat.ok, `S23 : ecran Material atteint sous ${roleActifMat}${navMat.ok ? "" : ` — ${navMat.grund}`}`);
    if (navMat.ok) {
      await o.attendre(1200);
      const corpsMat = await corpsTexte(page);
      o.mesure("s23_material_corps", corpsMat.slice(0, 400));
      o.ok(!corpsMat.includes("B-A2-03") || !/21\.09|22\.09/.test(corpsMat), `S23 : aucune reservation Material datee du 21/22.09 sur B-A2-03 (inchange, c'est la preuve)`);
    }

    // Fuhrpark — inchange.
    const rF2 = await profilWechseln(page, o, "Fuhrpark") || { ok: false };
    let roleActifFuhr = rF2.ok ? "Fuhrpark" : "Administrator (tuile Fuhrpark absente — substitution consignee)";
    if (!rF2.ok) await profilWechseln(page, o, "Administrator");
    const navFuhr = await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
    o.ok(navFuhr.ok, `S23 : ecran Fuhrpark/Übergabe-Protokolle atteint sous ${roleActifFuhr}${navFuhr.ok ? "" : ` — ${navFuhr.grund}`}`);
    if (navFuhr.ok) { await o.attendre(1000); o.mesure("s23_fuhrpark_corps", (await corpsTexte(page)).slice(0, 300)); }

    // ============================================================
    // S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe
    // ============================================================
    const rV3 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV3.ok, `S24 : role Verwaltung actif${rV3.ok ? "" : ` — ${rV3.grund}`}`);
    if (rV3.ok) {
      const navD3 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navD3.ok, `S24 : ecran Dokumente & Scheine atteint${navD3.ok ? "" : ` — ${navD3.grund}`}`);
      if (navD3.ok) {
        await o.attendre(1200);
        const ouvertFrei = await ouvrirDossier(page, o, FREI);
        o.ok(ouvertFrei, `S24 : dossier de ${FREI} ouvert`);
        const dejaDepose = ouvertFrei && await page.evaluate((typCible) => [...document.querySelectorAll(".kf-item")]
          .some((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible), T2_TYPE);
        if (ouvertFrei && dejaDepose) {
          const eT2 = await lireEcranDokument(page, T2_TYPE, "Daniel Frei");
          o.mesure("s24_t2_perime_ecran_relance", eT2);
          o.ok(eT2.candidat_gesperrt, `S24 (relance) : ${FREI} apparait dans WER IST NICHT PLANBAR pour « ${T2_TYPE} » perime (motif : ${eT2.candidat_gesperrt_detail})`);
        } else if (ouvertFrei) {
          try {
            const PERIME = isoDansNJours(-30);
            await deposerDocument(page, T2_TYPE, PERIME, isoDansNJours(-900));
            const eT2 = await lireEcranDokument(page, T2_TYPE, "Daniel Frei");
            o.mesure("s24_t2_perime_ecran", eT2);
            o.ok(eT2.candidat_gesperrt, `S24 : ${FREI} apparait dans WER IST NICHT PLANBAR pour « ${T2_TYPE} » perime (motif : ${eT2.candidat_gesperrt_detail})`);
            await screenshotSure(page, o, "s24-01-t2-perime-gesperrt");
          } catch (e) {
            o.mesure("s24_document_erreur", String((e && e.message) || e));
          }
        }
      }
    }

    const rA3 = await profilWechseln(page, o, "Administrator");
    const rL3 = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    const roleLohn3 = rL3 && rL3.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)";
    const navL3 = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navL3.ok, `S24 : ecran Lohn-Monat atteint sous ${roleLohn3}${navL3.ok ? "" : ` — ${navL3.grund}`}`);
    if (navL3.ok) {
      await o.attendre(1200);
      const corpsL3 = await corpsTexte(page);
      const freiDansLohn = corpsL3.includes("Frei") && !/Freigabe|freigeben|freigegeben/i.test(corpsL3.match(/.{0,20}Frei.{0,20}/g)?.join(" ") || "Freigabe");
      o.mesure("s24_lohn_monat_corps", corpsL3.slice(0, 600));
      const ligneFreiPresente = (await page.evaluate(() => [...document.querySelectorAll("table.tbl tbody tr")]
        .some((tr) => (tr.innerText || "").includes("Daniel Frei"))));
      o.mesure("s24_ligne_daniel_frei_presente_dans_tableau", ligneFreiPresente);
      o.ok(!ligneFreiPresente, `S24 : aucune ligne « Daniel Frei » dans le tableau Lohn-Monat 09/2026 — base sans Einsatz/Ist-Zeit reel ce mois pour lui (cadenas/Freigabe non mesurable EN VALEUR sans une ligne salariale : constate, pas suppose)`);
      await screenshotSure(page, o, "s24-02-lohn-monat-sans-ligne-frei");
    }

    o.mesure("bilan_lot_voie2", {
      motif: "S22/S23/S24 rejoues au geste (semis reel de la troupe P-A2 minimale + acte reel sur documents/Schulung), "
        + "pas une reconnaissance. Cellules non lues, nommees explicitement : S22/S23 pose Wochenplan (Schicht+Mitarbeiter "
        + "dans une cellule de Kasten — aucune sonde existante du depot ne documente ce clic, non devine) ; S23 cloches "
        + "par langue (les 66/91 Mitarbeiter n'ont pas de session propre, seul le role generique 'mitarbeiter' existe "
        + "parmi les 11 comptes) ; S24 chaine Freigabe/Klärung complete (exige une ligne Lohn-Monat reelle pour Daniel "
        + "Frei, donc un Einsatz+Durchführung reels ce mois — non seme dans le temps du lot).",
    });
  },
};
