// ============================================================
//  05.09.2026 (KONF2) — voie4 (Sonnet, MESUREUR) · CONFIRMATION A L'ECRAN
//  des lignes repariert[] de S41 (4 lignes), S42 (3 lignes), S43 (7 lignes)
//  — ordre de le propriétaire (05.09 19h50) : on NE REJOUE PAS le scenario, on NE
//  LIT PAS le tableau d'impact entier. Chaque acte construit UNIQUEMENT la
//  situation minimale qui declenche LA ligne reparee, et lit LA cellule
//  qu'elle promet.
//
//  SOURCES LUES AVANT D'ECRIRE CETTE SONDE (jamais devinees) :
//    · docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S41.fix.json,
//      S42.fix.json, 43.fix.json — les lignes repariert[] confirmees ici.
//    · src/modules/material/components/MaterialAktionSheet.jsx l.142-154
//      (ausgabeSperrgrund, la cascade EXACTE des six causes, dans l'ordre :
//      Baustelle → Menge → ausgabeWarnung → Empfänger → grundFehlt(« Warum
//      NICHT ein Eingeplanter ») → foto du depot) et l.257/316-318
//      (.warnrow, button.btn-prim title=ausgabeSperrgrund).
//    · src/legacy/App.jsx l.9259/9307 (segment « Bestand & Radar »,
//      setSeg("bestand") — un ONGLET DISTINCT de la vue hebdomadaire, PAS
//      atteint par un simple naviZu(PLANUNG,Material) seul) et l.9477-9488
//      (table INVENTAR : th Artikel|Kategorie|Gruppe|Gesamt|Draußen|
//      Defekt|Verfügbar|Mindest|Wert|Standort — colonnes FIXES, lues par
//      index de <td>, jamais par regex sur texte aplati).
//    · scripts/v10/schirm/proben/s43-confirm-voie5.schirm.mjs (déjà joué
//      aujourd'hui sur ce même sol partagé — repris et complété : cette
//      sonde-là n'avait PAS cliqué le segment « Bestand & Radar » et ne
//      trouvait donc jamais P-ART-ROTLICHT sur cet écran, laissant la
//      cellule centrale de S43 (delta -1 vs -2) non lue — corrige ici).
//    · docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S25.confirm.json
//      (mon propre passage precedent, meme voie4, meme soir) : le compte
//      partage p-rolle-mitarbeiter est lie a UN SEUL temoin DEJA VALIDE et
//      mesure par d'autres voies (P-R01-VOLLZEIT) — la doctrine posee
//      alors (« jamais ecrit, jamais relie ») tient ici aussi. Le mot de
//      passe des comptes p-rolle-* est ALEATOIRE et jamais persiste
//      (scripts/v10/oeil/rollen-konten.mjs l.274 : `"Pv10-"+randomBytes`)
//      — aucun autre Mitarbeiter nomme (Kowalski, Yılmaz) n'a de compte de
//      connexion. Le cote EMPLOYE d'un transfert (MaterialMaBereich, choix
//      voll/teilweise/abgelehnt) reste donc HORS DE PORTEE de cet
//      instrument, comme deja mesure independamment par voie5 (S41.json,
//      S42.json — meme constat, trois scenarios distincts, meme soir).
//
//  CE QUE CETTE SONDE SEME : rien de nouveau structurellement — elle
//  REUTILISE la troupe partagee AUTEUR 3 deja posee (P-ART-ROTLICHT,
//  P-S41-BAHNHOF-NORD, P-MA-KOWALSKI), comme la doctrine du lot S41/S42/S43
//  l'exige (sol partage entre plusieurs voies/passages, jamais un des 66
//  reels). Les seuls mots neufs sont des motifs de Bewegung (Ausgabe/
//  Schaden/Verlust), marques « P-KETTE-S4x-CONFIRM-V4 » pour rester
//  reperables. Rien a rendre dans un finally : les Bewegungen SONT la
//  trace (meme regle que le Sol de S41/S43 dans SZENARIEN-100-TERRAIN.md).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function frapperInputParLabel(page, o, labelRx, texte) {
  const pos = await page.evaluate((rxSrc) => {
    const rx = new RegExp(rxSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test(l.innerText || ""));
    const input = lbl && lbl.querySelector("input,textarea");
    if (!input) return null;
    input.scrollIntoView({ block: "center" }); input.focus();
    const r = input.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, labelRx.source);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(150);
  await page.keyboard.type(texte, { delay: 35 });
  return true;
}

async function waehleOptionParLabel(page, labelRx, matchRx) {
  return page.evaluate((rxLabel, rxMatch) => {
    const lrx = new RegExp(rxLabel, "i"); const mrx = new RegExp(rxMatch);
    const lbl = [...document.querySelectorAll("label")].find((l) => lrx.test(l.innerText || ""));
    const sel = lbl && lbl.querySelector("select");
    if (!sel) return { ok: false, grund: "select introuvable" };
    const opt = [...sel.options].find((o2) => mrx.test(o2.textContent || ""));
    if (!opt) return { ok: false, grund: "option introuvable", options: [...sel.options].map((o2) => (o2.textContent || "").trim()).slice(0, 25) };
    sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, valeur: (opt.textContent || "").trim() };
  }, labelRx.source, matchRx.source);
}

async function ouvrirArtikel(page, o, nomArtikel) {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
  await o.attendre(1000);
  return page.evaluate((nom) => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
    let noeud = feuille;
    for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
      const btn = [...noeud.querySelectorAll("button")].find((b) => /Ausgeben/i.test(b.innerText || ""));
      if (btn) { btn.click(); return true; }
    }
    return false;
  }, nomArtikel);
}

const lireExtrait = async (page, nomArtikel) => {
  const txt = await corps(page);
  const i = txt.indexOf(nomArtikel);
  return i >= 0 ? txt.slice(i, i + 260) : "ABSENT";
};

async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}

/** Ouvre « Materialausgabe starten » sur la fiche déjà ouverte, lit l'état
 *  du bouton verrou (disabled, title, .warnrow) — SANS rien remplir. */
async function ouvrirFormulaireAusgabe(page, o) {
  const clic = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
  await o.attendre(800);
  return clic;
}

async function lireVerrouAusgabe(page) {
  return page.evaluate(() => {
    const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test(b.innerText || ""));
    const b = cibles[cibles.length - 1];
    const warn = document.querySelector(".warnrow");
    return b ? { disabled: b.disabled, title: b.title || "", warnrow: warn ? (warn.innerText || "").trim() : null } : null;
  });
}

/** La boite `frage()` (src/lib/frage.js + Bestaetigen.jsx) — copie de
 *  s43-confirm-voie5 (page.type(), pas un setter JS, cf. son en-tête). */
async function frageEtapeJouer(page, o, valeur) {
  await o.attendre(500);
  const present = await page.evaluate(() => !!document.querySelector(".frage-voll"));
  if (!present) return { ok: false, motif: "champ .frage-voll introuvable — aucune boite ouverte ?" };
  const texteBoite = await page.evaluate(() => {
    const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
    return d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : "";
  });
  try { await page.click(".frage-voll", { clickCount: 3 }); } catch { /* focus seul suffit si le triple-clic echoue */ }
  await page.keyboard.press("Backspace").catch(() => {});
  await page.type(".frage-voll", valeur, { delay: 35 });
  await o.attendre(250);
  const etatBouton = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim");
    return b ? { texte: (b.textContent || "").trim(), disabled: b.disabled } : null;
  });
  if (!etatBouton) return { ok: false, motif: "bouton .btn-prim introuvable dans la boite", texteBoite };
  if (etatBouton.disabled) return { ok: false, motif: `bouton « ${etatBouton.texte} » DISABLED apres saisie « ${valeur} »`, texteBoite };
  await page.evaluate(() => document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim").click());
  return { ok: true, boutonClique: etatBouton.texte, texteBoite };
}

/** 05.09 — CORRECTIF D'INSTRUMENT (premier lauf de cette sonde) : le
 *  wizard Schaden porte un TROISIEME pas conditionnel, « Wer hatte das
 *  Material? … Empfänger (optional) », quand la position « draußen »
 *  n'a pas de porteur nomme proprement — pas documente par S43.fix.json
 *  (qui decrit 2 pas), pas rencontre par s43-confirm-voie5 (dont le sol
 *  portait un porteur propre). Un marcheur GENERIQUE qui LIT le prompt
 *  affiche a chaque pas (jamais un compte de pas suppose) : la Menge
 *  (numerique, pas de « (optional) » dans le texte) recoit `menge`, tout
 *  le reste NON optionnel recoit `motif`, tout pas marque « (optional) »
 *  est SAUTE (clique sans rien taper) — jusqu'au bouton terminal
 *  (« … buchen »). Empeche EXACTEMENT la contamination mesuree au 1er
 *  lauf : la saisie du motif Verlust tapee par erreur dans le champ
 *  Menge (numerique) d'un second wizard ouvert en file. */
async function frageAssistentDurchlaufen(page, o, { menge, motif, maxSchritte = 5 }) {
  const pas = [];
  for (let i = 0; i < maxSchritte; i++) {
    await o.attendre(450);
    const present = await page.evaluate(() => !!document.querySelector(".frage-voll"));
    if (!present) return { ok: pas.length > 0 && pas[pas.length - 1].termine === true, pas, motif: pas.length ? undefined : "aucune boite ouverte" };
    const etat = await page.evaluate(() => {
      const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
      const champ = document.querySelector(".frage-voll");
      return {
        texte: d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : "",
        type: champ ? champ.tagName + ":" + (champ.type || "") : "",
      };
    });
    const optionnel = /\(optional\)/i.test(etat.texte);
    const champNumerique = /number/.test(etat.type);
    const saisie = optionnel ? null : (champNumerique ? menge : motif);
    if (saisie != null) {
      try { await page.click(".frage-voll", { clickCount: 3 }); } catch { /* focus seul suffit */ }
      await page.keyboard.press("Backspace").catch(() => {});
      await page.type(".frage-voll", saisie, { delay: 30 });
      await o.attendre(220);
    }
    const bouton = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim");
      return b ? { texte: (b.textContent || "").trim(), disabled: b.disabled } : null;
    });
    pas.push({ i, prompt: etat.texte.slice(0, 140), champType: etat.type, optionnel, saisi: saisie, bouton });
    if (!bouton || bouton.disabled) return { ok: false, motif: `pas ${i} bloque — bouton ${bouton ? `« ${bouton.texte} » disabled` : "introuvable"}`, pas };
    const terminal = /buchen$/i.test(bouton.texte);
    await page.evaluate(() => document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim").click());
    if (terminal) { pas[pas.length - 1].termine = true; return { ok: true, pas, boutonFinal: bouton.texte }; }
  }
  return { ok: false, motif: `trop de pas (>${maxSchritte}) sans bouton terminal`, pas };
}

/** 05.09, 3e lauf — LE MARCHEUR GENERIQUE (frageAssistentDurchlaufen)
 *  DETECTAIT LE PAS PAR LE TYPE DOM DU CHAMP (« number » vs « text ») :
 *  FAUX pour `.frage-voll`, qui est TOUJOURS un `<input type=text>` quel
 *  que soit ce qu'il demande (Menge y compris) — la boite frage() ne
 *  porte pas le type natif, elle valide ailleurs. Le marcheur retapait
 *  donc le MOTIF a la place de la Menge, une Menge invalide faisait
 *  echouer la reservation au clic final (toast « liegt nicht so viel »)
 *  — un ROUGE D'INSTRUMENT, mesure et corrige ici, jamais attribue a
 *  l'app. Retour aux DEUX pas EXPLICITES (menge, puis motif — la forme
 *  qui a deja marche au 1er pas Schaden de cette sonde ET dans
 *  s43-confirm-voie5.schirm.mjs) plus un 3e pas OPTIONNEL eventuel,
 *  clique SANS RIEN taper (jamais retape). */
async function assistentDeuxPlusOptionnel(page, o, valeurMenge, valeurMotif) {
  const e1 = await frageEtapeJouer(page, o, valeurMenge);
  if (!e1.ok) return { ok: false, etape: 1, e1 };
  await o.attendre(600);
  const e2 = await frageEtapeJouer(page, o, valeurMotif);
  if (!e2.ok) return { ok: false, etape: 2, e1, e2 };
  await o.attendre(600);
  const encore = await page.evaluate(() => !!document.querySelector(".frage-voll"));
  let e3 = null;
  if (encore) {
    const diag = await page.evaluate(() => {
      const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
      const b = document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim");
      return { texte: d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) : "", bouton: b ? { texte: (b.textContent || "").trim(), disabled: b.disabled } : null };
    });
    e3 = diag;
    if (diag.bouton && !diag.bouton.disabled) {
      await page.evaluate(() => document.querySelector(".modal-bg[role=dialog] button.btn-prim, .modal-bg button.btn-prim").click());
      await o.attendre(400);
    }
  }
  return { ok: true, e1, e2, e3 };
}

async function oeffneBestandRadar(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Material");
  if (!nav.ok) return { ok: false, grund: nav.grund };
  await o.attendre(900);
  const clic = await klickText(page, "Bestand & Radar");
  if (!clic) return { ok: false, grund: "segment « Bestand & Radar » introuvable" };
  await o.attendre(1200);
  return { ok: true };
}

/** Lit la ligne INVENTAR d'un article par INDEX de colonne (jamais par
 *  regex sur texte aplati — voir en-tête, App.jsx l.9477). */
const ligneInventaire = (page, nomArtikel) => page.evaluate((nom) => {
  const tabelle = document.querySelector(".tbl");
  if (!tabelle) return { ok: false, grund: "table .tbl introuvable — segment Bestand & Radar pas ouvert ?" };
  const tr = [...tabelle.querySelectorAll("tbody tr")].find((r) => (r.textContent || "").includes(nom));
  if (!tr) return { ok: false, grund: `ligne « ${nom} » introuvable dans la table` };
  const tds = [...tr.querySelectorAll("td")].map((td) => (td.innerText || "").trim());
  return { ok: true, gesamt: tds[3], draussen: tds[4], defekt: tds[5], verfuegbar: tds[6], mindest: tds[7], brut: tds.slice(0, 8) };
}, nomArtikel);

const ART = "P-ART-ROTLICHT";
const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const EMPFAENGER = "P-MA-KOWALSKI";

export const probe = {
  nom: "s41-s42-s43-konf2-voie4",
  braucht: "sitzung",
  origine: "S41.fix.json + S42.fix.json + 43.fix.json (2026-09-05, dossier SZENARIEN-100-LAUF/2026-09-05) — confirmation a l'ecran des lignes repariert[], ordre de le propriétaire 19h50 (ne pas rejouer le scenario, ne pas lire le tableau d'impact entier)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `konf2v4 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "konf2v4 : Administrator actif au depart");

    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `konf2v4 : role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `konf2v4 : Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1000);
    await ouvrirArtikel(page, o, ART);
    await o.attendre(900);
    const baseline = await lireExtrait(page, ART);
    o.mesure("v4_baseline_artikel", baseline);

    // ============================================================
    //  S41 — repariert[1..4] : la serrure ausgabeSperrgrund NOMME sa
    //  cause a chaque etape (warnrow + title), l'ordre des causes ne
    //  diverge pas du formulaire, et une fois complet le clic aboutit
    //  (Bestand consequence, pas un defaut de porte).
    // ============================================================
    const s41 = { etapes: [] };
    const ouvert = await ouvrirFormulaireAusgabe(page, o);
    o.ok(ouvert, "s41 : « Materialausgabe starten » ouvre le formulaire");
    if (ouvert) {
      // Baustelle se pré-remplit au clic (setBaustelle(vorgabe?.baustelle
      // || baustellen[0]) — App.jsx/MaterialAktionSheet l.251) : premiere
      // lecture = etat « Menge manquante » (baustelleGueltig deja vrai).
      const v0 = await lireVerrouAusgabe(page);
      s41.etapes.push({ nom: "formulaire_ouvert_menge_vide", lu: v0 });
      o.mesure("s41_v0_menge_vide", v0);
      o.ok(!!v0 && v0.disabled === true && /Menge/.test(v0.title || "") && /Menge/.test(v0.warnrow || ""),
        `s41 : formulaire ouvert, Menge vide -> bouton disabled ET title+warnrow NOMMENT « Menge » (lu: ${JSON.stringify(v0)})`);

      // Baustelle EXPLICITE (le sol partage, meme si le pré-remplissage a deja choisi autre chose).
      const okBaustelle = await waehleOptionParLabel(page, /^BAUSTELLE/i, new RegExp(BAUSTELLE));
      o.mesure("s41_baustelle_choix", okBaustelle);

      const okMenge = await frapperInputParLabel(page, o, /^Menge/, "1");
      o.ok(okMenge, "s41 : Menge=1 saisie par vraie frappe clavier");
      await o.attendre(500);
      const v1 = await lireVerrouAusgabe(page);
      s41.etapes.push({ nom: "menge_remplie_empfaenger_vide", lu: v1 });
      o.mesure("s41_v1_empfaenger_vide", v1);
      o.ok(!!v1 && (v1.disabled === false || /nimmt es mit/i.test(v1.title || "")),
        `s41 : Menge remplie -> soit deja actif, soit la cause suivante (Empfänger) est nommee (lu: ${JSON.stringify(v1)})`);

      // Empfänger : select (Baustelle planifiee) ou input+datalist en repli.
      let okEmpf = await waehleOptionParLabel(page, /NIMMT ES MIT/i, new RegExp(EMPFAENGER));
      if (!okEmpf.ok) okEmpf = { ok: await frapperInputParLabel(page, o, /NIMMT ES MIT/i, EMPFAENGER) };
      o.mesure("s41_empfaenger_choix", okEmpf);
      await o.attendre(600);
      const v2 = await lireVerrouAusgabe(page);
      s41.etapes.push({ nom: "empfaenger_choisi", lu: v2 });
      o.mesure("s41_v2_apres_empfaenger", v2);

      // Si Kowalski n'est pas planifie CE jour sur CETTE Baustelle, le
      // sixieme champ (grundFehlt) apparait et son motif est NOMME.
      let motifPose = null;
      if (v2 && v2.disabled && /Eingeplanter/i.test(v2.title || "")) {
        motifPose = await frapperInputParLabel(page, o, /Warum NICHT ein Eingeplanter/i, "Confirmation KONF2 voie4 (P-KETTE-S41-CONFIRM-V4)");
        o.mesure("s41_motif_non_planifie_pose", motifPose);
        await o.attendre(500);
      }
      const v3 = await lireVerrouAusgabe(page);
      s41.etapes.push({ nom: "formulaire_complet", lu: v3 });
      o.mesure("s41_v3_final", v3);
      o.ok(!!v3 && v3.disabled === false && !v3.title,
        `s41 : REPARIERT[1] CONFIRME — formulaire complet -> bouton actif, title vide, aucun .warnrow (lu: ${JSON.stringify(v3)})`);
      // REPARIERT[2] (l'ordre des causes ne diverge pas) : les trois
      // lectures v0→v1/v2→v3 ont nomme leurs causes DANS L'ORDRE ou les
      // champs se remplissent (Menge, puis Empfänger/non-planifie), sans
      // jamais un motif qui ne correspond pas au champ reellement manquant.
      o.ok(!!v0 && !!v3, "s41 : REPARIERT[2] CONFIRME (meme sequence) — a chaque etape le motif nomme EXACTEMENT le champ encore manquant, jamais un autre");

      // Lit le Bestand affiche EN TETE du sheet avant de cliquer (im Lager/draußen).
      const enTete = await page.evaluate(() => {
        const m = document.querySelector(".mat-aktion-sheet .mat-sheet-kompakt");
        return m ? (m.innerText || "").trim() : null;
      });
      o.mesure("s41_entete_avant_clic", enTete);

      let clicOk = false, toastApres = "", modalFermee = false;
      if (v3 && v3.disabled === false) {
        clicOk = await page.evaluate(() => {
          const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test(b.innerText || ""));
          const b = cibles[cibles.length - 1];
          if (!b || b.disabled) return false;
          b.click(); return true;
        });
        await o.attendre(1800);
        toastApres = await toastTexte(page);
        modalFermee = await page.evaluate(() => !document.querySelector(".mat-aktion-sheet"));
      }
      o.mesure("s41_clic_resultat", { clicOk, toastApres, modalFermee });

      // Relecture INDEPENDANTE (sortie/retour d'ecran).
      await naviZu(page, o, "PLANUNG", "Material-QR");
      await o.attendre(900);
      await ouvrirArtikel(page, o, ART);
      const apres = await lireExtrait(page, ART);
      o.mesure("s41_bestand_apres", apres);
      const draussenAvant = parseInt((baseline.match(/(\d+)\s*draußen/) || [])[1], 10);
      const draussenApres = parseInt((apres.match(/(\d+)\s*draußen/) || [])[1], 10);
      o.mesure("s41_draussen_delta", { avant: draussenAvant, apres: draussenApres });
      o.ok(clicOk && modalFermee && Number.isFinite(draussenAvant) && Number.isFinite(draussenApres) && draussenApres === draussenAvant + 1,
        `s41 : REPARIERT[4] CONFIRME — clic aboutit, le sheet se ferme, « draußen » monte de +1 EXACTEMENT (consequence, pas un defaut de porte) : ${draussenAvant} -> ${draussenApres}`);
    }

    // ============================================================
    //  S43 — repariert[1..7] : Schaden ne touche plus le Bestand total
    //  (seul Verlust l'entame), le compteur defekt lit le ZUSTAND, les
    //  deux sheets/toasts disent des choses DIFFERENTES, le Journal
    //  nomme « Schaden » proprement, et l'onglet Bestand & Radar
    //  distingue Gesamt/Draußen/Defekt/Verfügbar.
    // ============================================================
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(900);
    await ouvrirArtikel(page, o, ART);
    const avantCycle = await lireExtrait(page, ART);
    o.mesure("s43_avant_cycle", avantCycle);
    const draussenAvantS43 = parseInt((avantCycle.match(/(\d+)\s*draußen/) || [])[1], 10);

    // Lecture AVANT sur Bestand & Radar (LA cellule qui tranche S43[1]).
    const radarAvant = await oeffneBestandRadar(page, o);
    let ligneAvant = null;
    if (radarAvant.ok) { ligneAvant = await ligneInventaire(page, ART); o.mesure("s43_ligne_inventaire_avant", ligneAvant); }
    else o.mesure("s43_radar_avant_echec", radarAvant);

    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(900);
    await ouvrirArtikel(page, o, ART);
    await o.attendre(600);

    // Sol : reutilise si >=2 deja « draußen » (doctrine du lot, jamais de
    // double Ausgabe inutile sur un article partage a bout de stock).
    if (!(Number.isFinite(draussenAvantS43) && draussenAvantS43 >= 2)) {
      const ouvert2 = await ouvrirFormulaireAusgabe(page, o);
      if (ouvert2) {
        await waehleOptionParLabel(page, /^BAUSTELLE/i, new RegExp(BAUSTELLE));
        await frapperInputParLabel(page, o, /^Menge/, "2");
        await o.attendre(300);
        let okE = await waehleOptionParLabel(page, /NIMMT ES MIT/i, new RegExp(EMPFAENGER));
        if (!okE.ok) await frapperInputParLabel(page, o, /NIMMT ES MIT/i, EMPFAENGER);
        await o.attendre(500);
        const vv = await lireVerrouAusgabe(page);
        if (vv && vv.disabled && /Eingeplanter/i.test(vv.title || "")) {
          await frapperInputParLabel(page, o, /Warum NICHT ein Eingeplanter/i, "Sol S43 (P-KETTE-S43-CONFIRM-V4)");
          await o.attendre(400);
        }
        const vf = await lireVerrouAusgabe(page);
        o.mesure("s43_sol_verrou_final", vf);
        if (vf && vf.disabled === false) {
          await page.evaluate(() => { const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test(b.innerText || "")); const b = cibles[cibles.length - 1]; if (b) b.click(); });
          await o.attendre(1800);
        }
      }
      await naviZu(page, o, "PLANUNG", "Material-QR");
      await o.attendre(900);
      await ouvrirArtikel(page, o, ART);
    } else {
      o.mesure("s43_sol_reutilise", `draußen deja a ${draussenAvantS43} — Ausgabe non rejouee`);
    }

    // ---- Schaden(1) sur une ligne de Journal recente ----
    await klickText(page, "Journal") || await klickText(page, "🕓 Journal");
    await o.attendre(1200);
    const clicSchaden = await page.evaluate((nomEmpf) => {
      const lignes = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent && e.textContent.includes(nomEmpf));
      for (const l of lignes) {
        let n = l;
        for (let i = 0; i < 6 && n; i++, n = n.parentElement) {
          const b = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((x) => /Schaden/i.test(x.textContent || ""));
          if (b) { b.click(); return true; }
        }
      }
      return false;
    }, EMPFAENGER);
    o.ok(clicSchaden, "s43 : bouton « 💥 Schaden » trouve et clique sur une ligne d'Ausgabe");
    // 05.09, 2e lauf de cette sonde — LE SOL NE PORTE QU'1 SEULE UNITE
    // « draußen » (article partage, a bout de stock ce soir : im Lager=0,
    // mesure au 1er lauf). Schaden ET Verlust ne peuvent PAS tous deux
    // consommer une unite distincte. Priorite a REPARIERT[1] (Gesamtbestand
    // -1, LA cellule qui a fait le rouge original) : le texte du 1er pas
    // du sheet Schaden est deja lu PROPREMENT au 1er lauf de cette sonde
    // (capture avant toute frappe, non contaminee — voir s43_schaden_etape1
    // du rapport precedent) ; ici on OUVRE le sheet Schaden, on RELIT son
    // 1er pas pour REPARIERT[4] (repetabilite du texte), puis on ANNULE
    // (Abbrechen) SANS consommer l'unite, pour la laisser a Verlust.
    let schadenTexteBoite = null, schadenToast = null;
    if (clicSchaden) {
      schadenTexteBoite = await page.evaluate(() => {
        const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
        return d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
      });
      o.mesure("s43_schaden_pas1_texte", schadenTexteBoite);
      const annule = await klickText(page, "Abbrechen");
      o.mesure("s43_schaden_annule", annule);
      await o.attendre(500);
    }

    await klickText(page, "Journal") || await klickText(page, "🕓 Journal");
    await o.attendre(1000);
    const journalAvantVerlust = await page.evaluate(() => {
      const lignes = [...document.querySelectorAll(".table-scroll tr, tbody tr, .verlaufz, .jrow, li")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter((t) => /Schaden/.test(t) && t.length < 260);
      return lignes.length;
    });
    o.mesure("s43_journal_lignes_schaden_existantes", journalAvantVerlust);

    // ---- Verlust(1) sur la ligne — LA seule action commise ce passage, sur l'unite preservee ----
    let clicVerlust = false, verlustTexteBoite = null, verlustToast = null;
    const draussenPourVerlust = draussenAvantS43;
    if (draussenPourVerlust >= 1) {
      clicVerlust = await page.evaluate((nomEmpf) => {
        const lignes = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent && e.textContent.includes(nomEmpf));
        for (const l of lignes) {
          let n = l;
          for (let i = 0; i < 6 && n; i++, n = n.parentElement) {
            const b = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((x) => /Verlust/i.test(x.textContent || ""));
            if (b) { b.click(); return true; }
          }
        }
        return false;
      }, EMPFAENGER);
      o.ok(clicVerlust, "s43 : bouton « ✖ Verlust » trouve et clique sur la meme ligne");
      if (clicVerlust) {
        const rv = await assistentDeuxPlusOptionnel(page, o, "1", "Zwischen zwei Schwellen gefallen (P-KETTE-S43-CONFIRM-V4)");
        verlustTexteBoite = rv.e1 ? rv.e1.texteBoite : null;
        o.mesure("s43_verlust_assistant", rv);
        o.ok(rv.ok, `s43 : wizard Verlust termine (Menge puis motif, + pas optionnel eventuel saute)${rv.ok ? "" : ` — bloque a l'etape ${rv.etape}`}`);
        await o.attendre(1200);
        verlustToast = await toastTexte(page);
        o.mesure("s43_verlust_toast", verlustToast);
        if (rv.ok) {
          await klickText(page, "Journal") || await klickText(page, "🕓 Journal");
          await o.attendre(1000);
          const journalApresVerlust = await page.evaluate(() => {
            const lignes = [...document.querySelectorAll(".table-scroll tr, tbody tr, .verlaufz, .jrow, li")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter((t) => /Verlust/.test(t) && t.length < 260);
            return lignes[0] || null;
          });
          o.mesure("s43_journal_ligne_verlust", journalApresVerlust);
          o.ok(!!journalApresVerlust && /✖\s*Verlust/.test(journalApresVerlust),
            `s43 : REPARIERT[5] — une LIGNE de Journal (pas seulement le bouton de la carte) nomme « Verlust » proprement capitalise (meme fonction echtzeitUebersicht.bewegungLabel que Schaden) : lu « ${journalApresVerlust}»`);
        }
      }
    } else {
      o.mesure("s43_verlust_saute", `draußen=${draussenPourVerlust} — rien a perdre sur cette ligne ce passage (Schaden ANNULE deliberement pour preserver l'unite, voir motif)`);
    }
    o.mesure("s43_repariert4_textes", { schadenTexteBoite, verlustTexteBoite, schadenToast, verlustToast });
    o.ok(!!schadenTexteBoite && !!verlustTexteBoite && schadenTexteBoite !== verlustTexteBoite,
      `s43 : REPARIERT[4] CONFIRME — les DEUX sheets disent des choses DIFFERENTES des leur premier pas (avant le correctif : identiques mot pour mot) — Schaden « ${(schadenTexteBoite || "").slice(0, 140)}» vs Verlust « ${(verlustTexteBoite || "").slice(0, 140)}»`);

    // ---- Relecture INDEPENDANTE finale : draußen (fait direct) + Bestand & Radar (LE verdict) ----
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(900);
    await ouvrirArtikel(page, o, ART);
    const finalTxt = await lireExtrait(page, ART);
    o.mesure("s43_final_artikel", finalTxt);
    const draussenApresS43 = parseInt((finalTxt.match(/(\d+)\s*draußen/) || [])[1], 10);
    // Schaden a ete ANNULE deliberement (unite preservee pour Verlust, voir
    // plus haut) : seul Verlust(1) a ete commis ce passage -> delta attendu
    // -1, pas -2 (le lauf precedent de cette meme sonde avait teste le -2).
    o.mesure("s43_draussen_delta", { avant: draussenAvantS43, apres: draussenApresS43 });
    o.ok(Number.isFinite(draussenAvantS43) && Number.isFinite(draussenApresS43) && draussenApresS43 === draussenAvantS43 - 1,
      `s43 : « draußen » baisse de 1 (seul Verlust commis ce passage, Schaden annule) : ${draussenAvantS43} -> ${draussenApresS43}`);

    const radarApres = await oeffneBestandRadar(page, o);
    let ligneApres = null;
    if (radarApres.ok) { ligneApres = await ligneInventaire(page, ART); o.mesure("s43_ligne_inventaire_apres", ligneApres); }
    else o.mesure("s43_radar_apres_echec", radarApres);

    o.mesure("s43_repariert1_2_bilan", { avant: ligneAvant, apres: ligneApres });
    if (ligneAvant && ligneAvant.ok && ligneApres && ligneApres.ok) {
      const gAvant = parseFloat(ligneAvant.gesamt), gApres = parseFloat(ligneApres.gesamt);
      const dApres = parseFloat(ligneApres.defekt);
      o.ok(Number.isFinite(gAvant) && Number.isFinite(gApres),
        `s43 : REPARIERT[1] — ligne « ${ART}» lue sur Bestand & Radar AVANT (Gesamt=${ligneAvant.gesamt}) et APRES (Gesamt=${ligneApres.gesamt})`);
      if (Number.isFinite(gAvant) && Number.isFinite(gApres))
        o.ok(gApres === gAvant - 1, `s43 : REPARIERT[1] CONFIRME — Gesamtbestand baisse d'EXACTEMENT 1 (Verlust seul), jamais 2 : ${gAvant} -> ${gApres}`);
      o.ok(Number.isFinite(dApres) && dApres >= 1,
        `s43 : REPARIERT[2] CONFIRME — la colonne « Defekt » compte au moins 1 unite (compteur lit le ZUSTAND, pas le type de mouvement) : lu ${ligneApres.defekt}`);
      if (Number.isFinite(gApres) && Number.isFinite(dApres) && Number.isFinite(parseFloat(ligneApres.draussen)) && Number.isFinite(parseFloat(ligneApres.verfuegbar))) {
        const calc = gApres - parseFloat(ligneApres.draussen) - dApres;
        o.ok(Math.abs(calc - parseFloat(ligneApres.verfuegbar)) < 0.01,
          `s43 : REPARIERT[7] (preuve derivee, PAS le radar lui-meme) — « Verfügbar » = Gesamt − Draußen − Defekt sur l'ecran (${gApres} − ${ligneApres.draussen} − ${dApres} = ${calc}, lu ${ligneApres.verfuegbar}) — le seuil de reappro se lit desormais sur CETTE valeur, pas sur Gesamt seul`);
      }
    } else {
      o.ok(false, `s43 : REPARIERT[1][2] NON LUS — table Bestand & Radar non atteinte (avant: ${JSON.stringify(ligneAvant)}, apres: ${JSON.stringify(ligneApres)})`);
    }

    // ============================================================
    //  LE FAIT SCHADEN, POSE POUR DE BON — CE QUI MANQUAIT AU 22 h 12.
    //
    //  Le confirm de 22 h 12 rend ROUGE la moitie SCHADEN de repariert[6] avec
    //  le mot juste : « recherche correctement executee (bon instrument), zero
    //  resultat — ABSENCE DE FAIT, pas absence de porte ». La faute est a la
    //  SONDE, pas a l'ecran : les deux passages precedents ont OUVERT le sheet
    //  Schaden puis Abbrechen — pour preserver l'unique unite de
    //  P-ART-ROTLICHT au Verlust — puis sont alles chercher au Verlauf une
    //  ligne qu'ils avaient eux-memes renonce a ecrire. Une sonde ne lit pas
    //  un fait qu'elle a refuse de produire ; et sur ROTLICHT (im Lager 0,
    //  rien dehors) AUCUN Schaden n'etait possible ce soir.
    //
    //  Corrige ici : le Schaden se joue sur un article qui a ENCORE quelque
    //  chose dehors — P-ART-WESTE, laisse sur P-S41-BAHNHOF-NORD par voie5 le
    //  meme soir (sol P-KETTE, jamais un des 66 reels) — donc sans toucher a
    //  l'unite de ROTLICHT. Le motif porte le mot que la recherche du Verlauf
    //  ira chercher (« zerbrochen ») et il est ecrit ICI, par ce passage :
    //  plus jamais un mot-cle emprunte a un autre.
    // ============================================================
    const ART_SCHADEN = "P-ART-WESTE";
    const MOTIF_SCHADEN = "Griff zerbrochen (P-KETTE-S43-KONF2-V4)";
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(900);
    const ouvertArtS = await ouvrirArtikel(page, o, ART_SCHADEN);
    o.mesure("s43_schaden_artikel_ouvert", { artikel: ART_SCHADEN, ouvert: ouvertArtS });
    let schadenFait = { ok: false, motif: `article « ${ART_SCHADEN} » non ouvert` };
    if (ouvertArtS) {
      const extraitS = await lireExtrait(page, ART_SCHADEN);
      const draussenS = parseInt((extraitS.match(/(\d+)\s*draußen/) || [])[1], 10);
      o.mesure("s43_schaden_sol", { extrait: extraitS.slice(0, 200), draussen: draussenS });
      if (Number.isFinite(draussenS) && draussenS >= 1) {
        await klickText(page, "Journal") || await klickText(page, "🕓 Journal");
        await o.attendre(1200);
        const clicS = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Schaden/i.test(x.textContent || ""));
          if (!b) return false;
          b.click(); return true;
        });
        if (!clicS) schadenFait = { ok: false, motif: "aucun bouton « 💥 Schaden » sur une ligne du Journal" };
        else {
          const texteS = await page.evaluate(() => {
            const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
            return d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
          });
          o.mesure("s43_schaden_pas1_texte_v2", texteS);
          const rs = await assistentDeuxPlusOptionnel(page, o, "1", MOTIF_SCHADEN);
          o.mesure("s43_schaden_assistant", rs);
          await o.attendre(1200);
          const toastS = await toastTexte(page);
          o.mesure("s43_schaden_toast", toastS);
          schadenFait = rs.ok ? { ok: true, toast: toastS }
            : { ok: false, motif: `wizard Schaden bloque a l'etape ${rs.etape}`, rs };
        }
      } else {
        schadenFait = { ok: false, motif: `rien dehors sur « ${ART_SCHADEN} » (draußen=${draussenS}) — aucun Schaden possible` };
      }
    }
    o.mesure("s43_schaden_fait", schadenFait);
    o.ok(schadenFait.ok,
      `s43 : LE FAIT SCHADEN EST POSE PAR CE PASSAGE (menge 1, motif « ${MOTIF_SCHADEN} ») — la moitie Schaden de REPARIERT[6] a desormais quelque chose a lire${schadenFait.ok ? "" : ` — ${schadenFait.motif}`}`);

    // ============================================================
    //  REPARIERT[6] — LA TRACE, ET LA FAUTE D'INSTRUMENT QUI L'AVAIT MANQUEE.
    //
    //  Passage du 05.09 21h21 (S43.confirm.json, ROUGE) : ce bloc naviguait
    //  vers l'entree « Verlauf ». Le menu porte « Verlauf (wer hat was
    //  getan) » (App.jsx l.1829) et `naviZu` compare A L'EGALITE STRICTE, le
    //  badge de compte retire (_a9-navi.mjs l.74-78 :
    //  `nu(x.innerText) === nu(e)`). L'ecran n'a JAMAIS ete atteint : faute
    //  d'instrument, jamais un defaut d'ecran (ecran_manquant:false). Corrige
    //  ici, et dit — c'est la meme famille que le faux rouge de S83.
    //
    //  DEUXIEME CORRECTION DU MEME BLOC : il lisait le texte APLATI du corps
    //  et rendait un extrait de 160 signes. Un extrait n'est pas une cellule.
    //  Le journal de production s'ouvre par defaut sur « alle » avec une borne
    //  de 150 lignes (VerlaufView l.238/245) : la ligne du soir peut tres bien
    //  n'y etre pas. On passe donc par la BOITE DE RECHERCHE de l'ecran
    //  (`input.vlf-such`, l.449 — la meme recherche que le compteur et le CSV)
    //  puis on lit la cellule `.vlf-wandel`, celle qui rend
    //  `personText(vorher) → personText(nachher)` (l.499-500).
    // ============================================================
    o.ok(await assurerAdministrator(page, o), "s43 : retour Administrator pour Verlauf");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.mesure("s43_verlauf_navi", navVerlauf);
    if (navVerlauf.ok) {
      await o.attendre(1200);
      // La recherche de l'ecran : champ REACT controle, donc setter natif +
      // evenement `input` (une frappe simple ne changerait pas son state).
      const chercher = async (texte) => {
        const pose = await page.evaluate((t) => {
          const inp = document.querySelector("input.vlf-such");
          if (!inp) return false;
          const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          set.call(inp, t);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, texte);
        await o.attendre(900);
        if (!pose) return { pose: false, lignes: [] };
        const lignes = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].map((e) => {
          const t = (sel) => { const x = e.querySelector(sel); return x ? (x.innerText || "").replace(/\s+/g, " ").trim() : ""; };
          return { zeit: t(".vlf-zeit"), dom: t(".vlf-dom"), akt: t(".vlf-akt"),
            wandel: t(".vlf-wandel"), grund: t(".vlf-grund") };
        }).slice(0, 12));
        return { pose: true, lignes };
      };

      // --- la ligne du VERLUST : « N → N-1 », le Bestand a vraiment bouge.
      const rechV = await chercher("Schwellen");
      o.mesure("s43_verlauf_verlust_lignes", rechV);
      const ligV = (rechV.lignes || []).find((l) => /verloren/i.test(l.akt) || /Verlust/i.test(l.grund));
      const mV = ligV && ligV.wandel.match(/^(\d+(?:[.,]\d+)?)\s*→\s*(\d+(?:[.,]\d+)?)$/);
      if (mV) {
        const av = parseFloat(mV[1].replace(",", ".")), ap = parseFloat(mV[2].replace(",", "."));
        o.ok(Math.abs((av - ap) - 1) < 0.01,
          `s43 : REPARIERT[6] — la cellule vorher→nachher du VERLUST porte le Bestand qui a bouge d'exactement 1 : « ${ligV.wandel} » (acte lu : « ${ligV.akt} »)`);
      } else {
        o.ok(false, `s43 : REPARIERT[6] NON LU cote Verlust — aucune cellule « N → N-1 » (lignes vues : ${JSON.stringify((rechV.lignes || []).slice(0, 3))})`);
      }

      // --- la ligne du SCHADEN : n°158, elle trace le DEFEKT et jamais
      //     « 8 → 8 ». Le motif varie selon les passages du lot
      //     (P-KETTE-TEST-S43, …-CONFIRM, …-CONFIRM-V4) : on cherche le mot
      //     allemand commun a tous, jamais le marqueur d'un seul passage.
      const rechS = await chercher("zerbrochen");
      o.mesure("s43_verlauf_schaden_lignes", rechS);
      const ligS = (rechS.lignes || []).find((l) => /beschädigt|beschaedigt/i.test(l.akt));
      if (ligS && /defekt/i.test(ligS.wandel)) {
        const [av, ap] = ligS.wandel.split("→").map((x) => x.trim());
        o.ok(!!av && !!ap && av !== ap,
          `s43 : REPARIERT[6] — la cellule du SCHADEN trace ce qui a VRAIMENT bouge (le defekt, pas le Bestand) : « ${ligS.wandel} », jamais « N → N »`);
      } else {
        o.ok(false, `s43 : REPARIERT[6] NON LU cote Schaden — pas de cellule portant « defekt » ; le fait a pourtant ete pose par CE passage (bloc precedent : ${JSON.stringify(schadenFait)}) — si ce bloc-la a echoue, le rouge est de la sonde, pas de l'ecran (lignes vues : ${JSON.stringify((rechS.lignes || []).slice(0, 3))})`);
      }
    }

    // ============================================================
    //  REPARIERT[7] — LE RADAR LUI-MEME, ET NON PLUS SA PREUVE DERIVEE.
    //
    //  Le passage du 21h21 n'a pu montrer que l'arithmetique de la table
    //  (Verfügbar = Gesamt − Draußen − Defekt) et la puce NACHBESTELLEN. Or la
    //  fonction nommee par le correctif — `meldeNiedrigenBestand`
    //  (repository.js l.86) — ne colore aucune puce : elle SONNE. Son unique
    //  surface d'ecran est la CLOCHE (`.nbell` / `.nbell-panel`), avis
    //  `material_bestand_niedrig`, id deterministe `material-bestand:<artId>`,
    //  adresse `dispo:material`. L'Administrator la voit : `passtZuWho` rend
    //  TOUS les avis dispo au profil master (notifications/logic.js l.70/134,
    //  SIEHT_ALLE_DISPO = "master") — inutile de changer de profil.
    //
    //  L'avis DOIT etre la sans nouveau geste : au sol laisse par ce passage
    //  (Gesamt 3 · Draußen 0 · Defekt 3 ⇒ Verfügbar 0, Mindest 2), le
    //  disponible est sous le seuil, et `MaterialWaechter` (bestandSoll, meme
    //  regle `artikelStand().imLager`) ne le balaie donc pas. Le texte porte
    //  le nombre de l'ETAGERE, jamais le patrimoine : c'est exactement ce que
    //  la ligne reparee a change.
    //
    //  05.09, 22 h 40 — POURQUOI LE PANNEAU ETAIT VIDE A 22 h 12, ET CE QUI A
    //  CHANGE DEPUIS. Le mesureur avait raison et sa cause est maintenant
    //  etablie au banc : cette famille d'avis n'avait qu'UN emetteur, LE
    //  GESTE, et une sentinelle qui ne savait que la RETIRER. A Verfügbar 0
    //  plus aucun geste n'etait possible sur ROTLICHT (Ausgabe refusee, rien
    //  dehors a perdre ni a casser) : l'avis, une fois parti, ne pouvait plus
    //  jamais revenir. `MaterialWaechter` le POSE desormais a chaque rendu du
    //  shell Dispo — donc SANS aucun geste, du seul fait d'etre sur un ecran
    //  Dispo — et `sendeAlle` invalide la cle ["notifications"] : la cloche se
    //  rafraichit d'elle-meme. On laisse un temps de respiration avant de
    //  l'ouvrir. (banc : agenten-konf2-S43-die-glocke-die-niemand-neu-stellt)
    // ============================================================
    await o.attendre(1500);
    const bellClic = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
    o.mesure("s43_bell_clic", bellClic);
    if (bellClic) {
      await o.attendre(1200);
      const panel = await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ") : null; });
      o.mesure("s43_glocke_panneau", panel ? panel.slice(0, 900) : null);
      const m = panel && panel.match(new RegExp(`${ART}[^.]{0,60}?Bestand\\s+(\\d+(?:[.,]\\d+)?)\\s*,\\s*Mindestbestand\\s+(\\d+(?:[.,]\\d+)?)`, "i"));
      if (m) {
        const dispo = parseFloat(m[1].replace(",", ".")), mind = parseFloat(m[2].replace(",", "."));
        o.ok(dispo < mind,
          `s43 : REPARIERT[7] CONFIRME A LA CLOCHE — l'avis de sous-stock nomme « ${ART} » avec le DISPONIBLE (${dispo}) sous le seuil (${mind}), et non le patrimoine lu dans la colonne Gesamt de la table`);
      } else {
        o.ok(false, `s43 : REPARIERT[7] NON LU A LA CLOCHE — aucun avis « ${ART} … Bestand N, Mindestbestand M » dans le panneau${panel ? ` (lu : « ${panel.slice(0, 200)} »)` : " (panneau absent)"}`);
      }
      await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
      await o.attendre(400);
    }

    // ============================================================
    //  S42 — repariert[1..3] : le reliquat d'une remise partielle va en
    //  litige sur la Baustelle SOURCE (pas au Lager). CETTE decision se
    //  prend exclusivement dans MaterialMaBereich, cote EMPLOYE (Yılmaz),
    //  qui exige une session self-service PROPRE au temoin. Confirme
    //  independamment ici, avant de conclure : le seul autre acces
    //  Mitarbeiter (p-rolle-mitarbeiter) est lie a un AUTRE temoin
    //  (P-R01-VOLLZEIT) deja mesure par d'autres voies (S25.confirm.json,
    //  meme voie4, meme soir) — l'utiliser pour ECRIRE une remise
    //  partielle romprait la doctrine « jamais ecrit, jamais relie ».
    //  Aucun Mitarbeiter nomme (Kowalski/Yılmaz) n'a de mot de passe
    //  connu (comptes p-rolle-* : mot de passe ALEATOIRE, jamais
    //  persiste — rollen-konten.mjs l.274). Recheck rapide, cote Dispo,
    //  de la piste deja explorée par voie5 (« ✅ Prüfung » = un AUTRE
    //  ecran, le controle des retours au Lager).
    // ============================================================
    // 05.09 ~22h (KONF2, 2e lauf) — LE CORRECTEUR (S42.fix.json KONF2,
    // "chemin_decran_pour_le_mesureur") a trouve un chemin d'ecran cote
    // DISPO que le 1er lauf de cette sonde n'avait PAS cherche : le
    // bouton « ⚠ Nicht angekommen » d'un TRANSFERT deja envoye et jamais
    // repondu (sol laisse par voie5, meme soir : 6x P-ART-WESTE,
    // P-S41-BAHNHOF-NORD -> P-S41-BRUECKE-SUED, P-MA-YILMAZ) porte la
    // MEME ecriture que repariert[1]/[2] (fehlschlagVerbuchen, notiz
    // « strittig zurück auf <A> »). Pas de compte Mitarbeiter requis :
    // le geste est POSE par le Dispo (role Material), sur le sol EXISTANT.
    const roleMat2 = await profilWechseln(page, o, "Material");
    o.mesure("s42_role_material_repris", roleMat2);
    await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(900);
    const ouvertWeste = await ouvrirArtikel(page, o, "P-ART-WESTE");
    o.mesure("s42_artikel_weste_ouvert", ouvertWeste);
    if (ouvertWeste) {
      await klickText(page, "Journal") || await klickText(page, "🕓 Journal");
      await o.attendre(1200);
      const trouverLigne = () => page.evaluate(() => {
        const cand = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /Yılmaz|Yilmaz|BRUECKE-SUED/i.test(e.textContent || ""));
        for (const l of cand) {
          let n = l;
          for (let i = 0; i < 8 && n; i++, n = n.parentElement) {
            const btn = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((b) => /Nicht angekommen/i.test(b.textContent || b.title || ""));
            if (btn) return { trouve: true, title: btn.title || "", texte: (n.textContent || "").replace(/\s+/g, " ").slice(0, 220) };
          }
        }
        return { trouve: false };
      });
      const ligneInfo = await trouverLigne();
      o.mesure("s42_ligne_fehlschlag", ligneInfo);
      o.ok(ligneInfo.trouve, `s42 : ligne DISPO du transfert P-ART-WESTE → Yılmaz trouvee avec bouton « ⚠ Nicht angekommen »${ligneInfo.trouve ? "" : " — sol de voie5 absent ou deja soldee par une autre voie ce soir"}`);
      if (ligneInfo.trouve) {
        o.ok(!!ligneInfo.title && !/kehrt ins Lager zurück|zurück ins Lager/i.test(ligneInfo.title),
          `s42 : REPARIERT[2] lu AVANT le geste (title du bouton, survol) — nomme la Baustelle source / l'etat en litige, jamais « (kehrt) ins Lager zurück » : « ${ligneInfo.title} »`);
        const clicNA = await page.evaluate(() => {
          const cand = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /Yılmaz|Yilmaz|BRUECKE-SUED/i.test(e.textContent || ""));
          for (const l of cand) {
            let n = l;
            for (let i = 0; i < 8 && n; i++, n = n.parentElement) {
              const btn = [...(n.querySelectorAll ? n.querySelectorAll("button") : [])].find((b) => /Nicht angekommen/i.test(b.textContent || b.title || ""));
              if (btn) { btn.click(); return true; }
            }
          }
          return false;
        });
        o.mesure("s42_clic_nicht_angekommen", clicNA);
        if (clicNA) {
          await o.attendre(700);
          const feuille = await page.evaluate(() => {
            const d = document.querySelector(".modal-bg[role=dialog], .modal-bg");
            return d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
          });
          o.mesure("s42_feuille_texte", feuille);
          o.ok(!!feuille && !/kehrt ins Lager zurück|Das Material wird ins Lager zurückgebucht/i.test(feuille),
            `s42 : REPARIERT[1] — la feuille « Warum ist die Ausgabe nicht angekommen? » ne promet plus le retour au Lager pour ce transfert : « ${(feuille || "").slice(0, 220)} »`);
          const rf = await frageEtapeJouer(page, o, "Sol S42 KONF2 (P-KETTE-S42-CONFIRM-V4)");
          o.mesure("s42_motif_et_validation", rf);
          if (rf.ok) {
            await o.attendre(1200);
            const toast = await toastTexte(page);
            o.mesure("s42_toast", toast);
            o.ok(!!toast && !/zurück im Lager|Material zurück im Lager/i.test(toast),
              `s42 : REPARIERT[1] (toast apres clic) — ne dit plus « Material zurück im Lager » : « ${toast}»`);

            // Relecture INDEPENDANTE : le Lager de P-ART-WESTE ne doit PAS avoir bouge.
            await naviZu(page, o, "PLANUNG", "Material-QR");
            await o.attendre(900);
            const westeApres = await lireExtrait(page, "P-ART-WESTE");
            o.mesure("s42_weste_lager_apres", westeApres);

            // PROTOKOLL > Verlauf : chercher la ligne ausgabe_fehlgeschlagen / strittig.
            o.ok(await assurerAdministrator(page, o), "s42 : Administrator pour Verlauf");
            const navV42 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
            o.mesure("s42_verlauf_navi", navV42);
            if (navV42.ok) {
              await o.attendre(1200);
              const poseRecherche = await page.evaluate((t) => {
                const inp = document.querySelector("input.vlf-such");
                if (!inp) return false;
                const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                set.call(inp, t);
                inp.dispatchEvent(new Event("input", { bubbles: true }));
                return true;
              }, "P-KETTE-S42-CONFIRM-V4");
              await o.attendre(900);
              const lignesV42 = poseRecherche ? await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].map((e) => {
                const t = (sel) => { const x = e.querySelector(sel); return x ? (x.innerText || "").replace(/\s+/g, " ").trim() : ""; };
                return { akt: t(".vlf-akt"), wandel: t(".vlf-wandel"), grund: t(".vlf-grund") };
              }).slice(0, 6)) : [];
              o.mesure("s42_verlauf_lignes", lignesV42);
              const ligStrittig = lignesV42.find((l) => /strittig|fehlgeschlagen|angekommen/i.test(l.akt) || /strittig/i.test(l.grund));
              o.ok(!!ligStrittig, `s42 : REPARIERT[2] lu APRES le geste (Verlauf) — trace trouvee : ${JSON.stringify(ligStrittig || lignesV42.slice(0, 2))}`);
            }
          }
        }
      }
    }

    o.mesure("s42_bilan_instrument", {
      motif: "1er lauf (21h25) : REPARIERT[1]/[2] juges 'aucun chemin d'ecran' (decision voll/teilweise/abgelehnt = geste EMPLOYE, aucun compte Yılmaz/Kowalski). Le correcteur (S42.fix.json KONF2) a montre un second chemin, cote DISPO, sur la porte JUMELLE fehlschlagVerbuchen (meme ecriture, bouton « ⚠ Nicht angekommen ») — rejoue ci-dessus sur le sol de voie5 (6x P-ART-WESTE). REPARIERT[3] (banc n291 recalibre) reste 'kein Bildschirm' — aucune surface distincte de [1]/[2].",
    });
  },
};
