// ============================================================
//  VT2609 · rz-frei — dispatcher générique pour jouer À LA MAIN les 24
//  gestes « frei » du profil mitarbeiter (REZEPTE.md §8). Chaque geste
//  RÉEL du registre (id "<jour>|mitarbeiter|<index>") nomme souvent
//  PLUSIEURS faits ; on les joue ici comme des SOUS-GESTES synthétiques
//  (un id "<id-réel>#<sous-fait>"), chacun avec son propre verdict et sa
//  propre preuve — l'agent qui inscrit le registre les recombine ensuite
//  en un seul verdict par id réel (doctrine §8.4 : PASS seulement si TOUT
//  est posé et relu).
//
//  Usage (par rz-direkt.mjs, un profil mNN par lancement — jamais deux
//  Mitarbeiter dans la même session) :
//    JOSAN_V10_GESTEN='[{"id":"...#psa","tag":"2026-09-24","profil":"mitarbeiter",
//      "text":"...","params":{"aktion":"psa_vollstaendig","baustelle":"B05","von":"06:00"}}]'
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, maName, baustelleName } from "./_vt2609-kampagne.mjs";
import * as F from "./_vt2609-frei-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen } from "./_hauswahl.mjs";

// ============================================================
//  09.10.2026, AUDIT 4 DU LAUF 3 : CE QUE LA RECETTE LISAIT DE TRAVERS.
//
//  ① LA LISTE DES ANTRÄGE. `F.antrListeLire` lit `document.querySelector
//  (".antr-list")`, la PREMIÈRE liste de l'écran. Or l'écran Anträge en porte
//  deux (App.jsx, MaAntraege) : la réclamation de Leistungsnachweis
//  (`data-testid="antr-ln-anfragen"`) passe AVANT les demandes de l'homme
//  (`data-testid="antr-meine"`). Le jour où un LN est réclamé, la recette
//  comptait les lignes de la réclamation, et le dépôt qu'elle venait de faire
//  ne se relisait jamais. On lit ici la liste de l'homme, par son ancre.
//
//  ② LES LISTES DE CHOIX. L'« Art » du congé et les deux listes du
//  Schicht-Tausch sont des JosanWahl depuis la clause 459 : `F.modalSelect`
//  et `F.selectParIndex` cherchaient un `<select>` qui n'existe plus. Le
//  geste passe par le sélecteur de la maison, et par RANG, jamais par un mot
//  (chaque mNN porte sa langue, et le libellé passe par tt()).
//
//  ③ LE KRAFTSTOFF HORS PLAN. Depuis la clause 419 il n'y a plus qu'UN
//  `.kfs-opt` (« Schicht ») ; la sortie du plan est une liste fermée de motifs
//  ancrés `kraftstoff.motiv-<id>`. Le second `.kfs-opt` n'existait plus.
// ============================================================
async function antrMeineLire(page) {
  return page.evaluate(() => {
    const list = document.querySelector('[data-testid="antr-meine"]');
    if (!list) return { lignes: [] };
    return { lignes: [...list.querySelectorAll(".antr-item")].map((it) => (it.innerText || "").replace(/\s+/g, " ").trim()) };
  });
}

/** Le rang de la première option LIBRE d'une liste (la première ligne des
 *  deux listes du Tausch est une invite désactivée, Décision 37), ou de
 *  celle qui porte `contient`. Rend { ok, i, grund }. */
async function rangLibre(page, cible, contient = null) {
  const lu = await wahlOptionenLesen(page, cible);
  if (!lu.ok) return { ok: false, grund: lu.grund };
  const opts = lu.optionen || [];
  const i = opts.findIndex((x) => !x.gesperrt && (!contient || String(x.text || "").includes(contient)));
  if (i < 0) return { ok: false, grund: `aucune option libre${contient ? ` portant « ${contient} »` : ""}, options vues :${JSON.stringify(opts.map((x) => x.text).slice(0, 12))}` };
  return { ok: true, i };
}
async function wahlLibre(page, cible, contient = null) {
  const r = await rangLibre(page, cible, contient);
  if (!r.ok) return r;
  const w = await waehlen(page, null, cible, r.i);
  return w.ok ? { ok: true, texte: w.text, art: w.art } : { ok: false, grund: w.grund };
}

/** Une ligne d'Antrag couvre-t-elle le jour `tag` ? La ligne écrit
 *  « von→bis » en ISO (MaAntraege). */
function couvre(ligne, tag) {
  const m = /(\d{4}-\d{2}-\d{2})→(\d{4}-\d{2}-\d{2})/.exec(String(ligne || ""));
  return m ? (m[1] <= tag && tag <= m[2]) : String(ligne || "").includes(tag);
}

async function fermerErstLogin(page) {
  return page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (!b) return false; b.click(); return true; });
}

/** Un banc n'est pas un navigateur (doctrine REZEPTE.md §7.7) : on attend le
 *  FAIT (jusqu'à maxMs), jamais une durée devinée — un refresh TanStack après
 *  une écriture réseau réelle (staging) prend parfois plus d'une seconde. */
async function attendreFait(fn, maxMs = 15000, pasMs = 500) {
  const fin = Date.now() + maxMs;
  let v = await fn();
  while (!v && Date.now() < fin) { await warten(pasMs); v = await fn(); }
  return v;
}

// ============================================================
//  13.09.2026 — ON NE CHOISIT PAS UNE CARTE A LA PLACE DE L'HOMME.
//
//  Ces gestes composites nomment l'homme et le jour, jamais le chantier ni
//  l'heure : le monde range son calendrier en SERIES, pas jour par jour, et
//  les redire ici demanderait de refaire la derivation du generateur. On
//  laisse donc l'ecran designer la carte — il n'y en a qu'une le plus souvent,
//  et c'est SA journee.
//
//  Mais le jour ou il en porte deux, « la premiere » est un tirage au sort, et
//  un tirage silencieux est exactement la forme du clic qui tombait sur
//  l'emballage : vert, et faux. On refuse alors de choisir, et le refus NOMME
//  les cartes vues pour que le pupitre tranche en une ligne de parametres.
// ============================================================
function ambigu(carte) {
  if (!carte || !carte.choix_ambigu) return null;
  return `deux cartes ou plus ce jour-la (${carte.cartes_du_jour}) et le geste ne dit ni le chantier ni l'heure : `
    + `choisir serait un tirage. Cartes vues : ${JSON.stringify(carte.cartes_vues)}. `
    + `Ajouter « baustelle » et « von » aux parametres de ce sous-geste tranche sans deviner.`;
}

async function capture(page, nom) {
  try { await page.screenshot({ path: `v10-rz-frei-${nom}.jpeg`, type: "jpeg", quality: 65 }); } catch { /* confort seulement */ }
}

// ---------- les vérificateurs (un par « aktion ») ----------

const AKTIONEN = {

  // Sicherheitsunterweisung (UP) : l'écran Mitarbeiter n'ouvre aucune porte
  // (REZEPTE.md §7.9 ; confirmé au code, ANTRAG_META n'a pas de type "up").
  up_bloque: async (page) => {
    await F.maTab(page, F.MA_TAB.antr);
    const boutons = await F.antrBoutonsLire(page);
    return { statut: "BLOCKED", lu: { boutons }, grund: "l'écran Anträge du Mitarbeiter n'ouvre aucune porte de type Sicherheitsunterweisung (9 boutons fixes : Kraftstoff/LN/Urlaub/Krankmeldung/Gespräch/Sonstiger Antrag/Tausch/Vorschuss/Check-in) — la Schulung se pose côté Verwaltung (REZEPTE.md §7.9)" };
  },

  // « ganze Woche bestätigen » — le bouton unique .cbtn (App.jsx l.14078).
  woche_bestaetigen: async (page) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(500);
    const avant = await F.wocheBestaetigenLesen(page);
    if (avant.deja_confirme) return { statut: "PASS", lu: { avant }, grund: "" };
    if (!avant.bouton_actif) return { statut: "BLOCKED", lu: { avant }, grund: `bouton « Wochenplan bestätigen » absent ou inactif (lu : ${JSON.stringify(avant)})` };
    const clique = await F.wocheBestaetigenKlicken(page);
    if (!clique) return { statut: "FAIL", lu: { avant }, grund: "clic sur le bouton .cbtn refusé" };
    let apres = null;
    for (let i = 0; i < 12; i++) { await warten(500); apres = await F.wocheBestaetigenLesen(page); if (apres.deja_confirme || !apres.bouton_actif) break; }
    const ok = apres.deja_confirme || !apres.bouton_actif;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "après le clic, le bouton reste actif — la confirmation groupée n'est pas relue" };
  },

  // « PSA vollständig » — case à cocher dans l'accordéon 🦺 de la carte du jour.
  psa_vollstaendig: async (page, p) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    const avant = await F.planCarteLesen(page, p);
    if (!avant.gefunden) return { statut: "BLOCKED", lu: { avant }, grund: `carte du ${p.tag} (${p.baustelle} ${p.von}) introuvable — cartes vues : ${JSON.stringify(avant.cartes_vues)}` };
    const flou = ambigu(avant);
    if (flou) return { statut: "BLOCKED", lu: { avant }, grund: flou };
    const ouv = await F.planPsaOuvrir(page, p);
    if (!ouv.ok) return { statut: "BLOCKED", lu: { avant }, grund: ouv.grund };
    await warten(300);
    const coche = await F.planPsaCocher(page, p, true);
    if (!coche.ok) return { statut: "FAIL", lu: { avant }, grund: coche.grund };
    await warten(300);
    const apres = await F.planCarteLesen(page, p);
    const ok = apres.gefunden && apres.psa_checked === true;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "la case PSA ne relit pas « coché »" };
  },

  // Relit la case PSA après un rechargement (persistance — spiegelSchreiben immédiat).
  psa_persistance: async (page, p) => {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1200);
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    // 11.09.2026 — L'ACCORDÉON SE REFERME AU RECHARGEMENT, LA CASE N'EST DONC
    // PLUS DANS LE DOM. Sans ce dépliage, `psa_checked` valait `null` (case
    // absente) et la recette concluait « la case ne relit plus coché » : un
    // faux défaut de l'app, imputable à l'instrument. On rouvre le 🦺 d'abord.
    const ouv = await F.planPsaOuvrir(page, p);
    await warten(400);
    const apres = await F.planCarteLesen(page, p);
    const ok = apres.gefunden && apres.psa_checked === true;
    return { statut: ok ? "PASS" : "FAIL", lu: { ouvert_apres_rechargement: ouv, apres },
      grund: ok ? "" : (apres.psa_checked === null
        ? `après rechargement, la case PSA n'est même pas rendue (accordéon 🦺 : ${JSON.stringify(ouv)})`
        : "après rechargement, la case PSA ne relit plus « coché »") };
  },

  // Antrag Urlaub / Fortbildung (même modale "urlaub", art différent).
  antrag_urlaub: async (page, p) => {
    return antragUrlaubArt(page, p, "Urlaub", "🏖");
  },
  antrag_fortbildung: async (page, p) => {
    return antragUrlaubArt(page, p, "Fortbildung", "🏖");
  },

  // Antrag Gespräch (modale "gespraech", pas de date : un seul textarea).
  antrag_gespraech: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const avant = await antrMeineLire(page);
    const ouvert = await F.klickIcone(page, ".antr-btns", "💬");
    if (!ouvert) return { statut: "BLOCKED", lu: { avant }, grund: "porte « 💬 » (Gespräch) absente de l'écran Anträge" };
    await warten(700);
    await F.modalTextarea(page, 0, p.texte || "Gespräch — test VT2609 (geste libre)");
    await warten(200);
    const envoye = await F.modalSenden(page);
    if (!envoye) return { statut: "FAIL", lu: { avant }, grund: "bouton d'envoi de la modale Gespräch introuvable ou inactif" };
    await warten(1800);
    const apres = await antrMeineLire(page);
    const ok = apres.lignes.length > avant.lignes.length && apres.lignes.some((l) => l.includes("💬"));
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "la liste des Anträge ne relit pas une nouvelle ligne 💬" };
  },

  // Sonstiger Antrag (modale "sonstige", data-testid stable).
  antrag_sonstige: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const avant = await antrMeineLire(page);
    const ouvert = await F.klickIcone(page, ".antr-btns", "📝");
    if (!ouvert) return { statut: "BLOCKED", lu: { avant }, grund: "porte « 📝 » (Sonstiger Antrag) absente de l'écran Anträge" };
    await warten(700);
    const pose = await F.modalParTestId(page, "sonstige-text", p.texte || "Sonstiger Antrag — test VT2609 (geste libre)");
    if (!pose) return { statut: "FAIL", lu: { avant }, grund: "champ data-testid=sonstige-text introuvable" };
    await warten(200);
    const envoye = await F.modalSenden(page);
    if (!envoye) return { statut: "FAIL", lu: { avant }, grund: "bouton d'envoi de la modale Sonstiger Antrag introuvable ou inactif" };
    await warten(1800);
    const apres = await antrMeineLire(page);
    const ok = apres.lignes.length > avant.lignes.length && apres.lignes.some((l) => l.includes("📝"));
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "la liste des Anträge ne relit pas une nouvelle ligne 📝" };
  },

  // Krankmeldung SANS AU — mêmes portes que rz-ma-antrag, mais on vérifie EN
  // PLUS qu'aucun fichier n'est nécessaire (le champ AU reste vide) et que la
  // ligne ne porte pas "📎".
  krankmeldung_sans_au: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const avant = await antrMeineLire(page);
    const iso = p.datumIso;
    const ouvert = await F.klickIcone(page, ".antr-btns", "🤒");
    if (!ouvert) return { statut: "BLOCKED", lu: { avant }, grund: "porte « 🤒 » (Krankmeldung) absente de l'écran Anträge" };
    await warten(700);
    const pose = await F.modalDatum(page, 0, iso);
    if (!pose) return { statut: "FAIL", lu: { avant }, grund: "champ date « Krank von » introuvable" };
    await warten(200);
    const envoye = await F.modalSenden(page);
    if (!envoye) return { statut: "FAIL", lu: { avant }, grund: "bouton d'envoi de la modale Krankmeldung introuvable ou inactif (aucun fichier AU n'a été joint, volontairement)" };
    await warten(1800);
    const apres = await antrMeineLire(page);
    const ligne = apres.lignes.find((l) => l.includes(iso) && l.includes("🤒"));
    const ok = !!ligne;
    const sansAu = ligne ? !ligne.includes("📎") : null;
    return { statut: ok && sansAu ? "PASS" : ok ? "FAIL" : "FAIL", lu: { avant, apres, ligne },
      grund: ok ? (sansAu ? "" : "la ligne porte quand même un 📎 AU alors qu'aucun fichier n'a été joint") : "l'écran Anträge ne relit pas la Krankmeldung déposée" };
  },

  // Demande de Tausch (Schicht-Tausch), écran dédié (module antraege,
  // MaSonstigeAntraege.jsx) — nomme un collègue (Décision 37, obligatoire).
  tausch_anfrage: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const ouvert = await F.klickIcone(page, ".antr-btns", "🔄");
    if (!ouvert) return { statut: "BLOCKED", lu: null, grund: "porte « 🔄 » (Schicht-Tausch) absente de l'écran Anträge" };
    await warten(900);
    // Les deux listes sont des JosanWahl (MaSonstigeAntraege.jsx) dont la
    // première ligne est une invite désactivée : on prend la première option
    // LIBRE, ou celle qui porte le nom du collègue que le geste nomme.
    const schicht = await wahlLibre(page, { innerhalb: ".fp-form", index: 0 });
    if (!schicht.ok) return { statut: "BLOCKED", lu: { schicht }, grund: `liste « Welche Schicht » : ${schicht.grund}` };
    await warten(300);
    const kollege = await wahlLibre(page, { innerhalb: ".fp-form", index: 1 }, p.kollegeNom || null);
    if (!kollege.ok) return { statut: "BLOCKED", lu: { schicht, kollege }, grund: `liste « Tausch mit » : ${kollege.grund}` };
    const grund = p.grund || "Tausch — test VT2609 (geste libre)";
    await F.tauschGrundEcrire(page, grund);
    await warten(400);
    const envoye = await F.klickTestId(page, "antrag-senden");
    if (!envoye) return { statut: "FAIL", lu: { schicht, kollege }, grund: "bouton [data-testid=antrag-senden] introuvable ou inactif" };
    // 11.09.2026 — ON ATTEND LE FAIT, PAS UNE DURÉE (§7.7). La section
    // « MEINE TAUSCHANTRÄGE » n'est rendue que si la liste n'est pas vide
    // (MaSonstigeAntraege l.381) : deux secondes ne suffisaient pas toujours
    // sur le staging. On relit jusqu'à 10 s, puis on rend l'écran tel qu'il
    // est (toasts et sections) pour que le motif soit instruisible.
    const apres = await attendreFait(async () => {
      const l = await F.meineTauschAntraegeLire(page);
      return l.some((x) => x.includes(grund)) ? l : null;
    }, 10000) || await F.meineTauschAntraegeLire(page);
    const ligne = apres.find((l) => l.includes(grund));
    const ok = !!ligne;
    const ecran = ok ? null : await page.evaluate(() => {
      const n = (s) => (s || "").replace(/\s+/g, " ").trim();
      return {
        sections: [...document.querySelectorAll("section.sec .sec-t")].map((e) => n(e.innerText)),
        kf_items: [...document.querySelectorAll(".kf-item")].map((e) => n(e.innerText).slice(0, 120)).slice(0, 12),
        toasts: [...document.querySelectorAll('[data-testid="toast"]')].map((e) => n(e.innerText)),
        formulaire_encore_ouvert: !!document.querySelector(".fp-form"),
        alertes: [...document.querySelectorAll('[role="alert"]')].map((e) => n(e.innerText)).slice(0, 4),
      };
    });
    return { statut: ok ? "PASS" : "FAIL", lu: { schicht, kollege, apres, ligne, ecran }, grund: ok ? "" : "la carte « Meine Tauschanträge » ne relit pas la demande déposée (10 s)" };
  },

  // Le collègue nommé accepte (le « premier anneau », MaSonstigeAntraege
  // « TAUSCH-ANFRAGEN AN MICH », bouton .bst-ok).
  tausch_akzeptieren: async (page) => {
    await F.maTab(page, F.MA_TAB.antr);
    const ouvert = await F.klickIcone(page, ".antr-btns", "🔄");
    if (!ouvert) return { statut: "BLOCKED", lu: null, grund: "porte « 🔄 » (Schicht-Tausch) absente de l'écran Anträge" };
    await warten(900);
    const avant = await F.tauschAnMichLire(page);
    if (!avant.length) return { statut: "BLOCKED", lu: { avant }, grund: "section « Tausch-Anfragen an mich » vide — aucune demande à accepter" };
    const clique = await F.tauschAnMichAccepter(page);
    if (!clique) return { statut: "FAIL", lu: { avant }, grund: "bouton « ✓ Ich tausche mit dir » (.bst-ok) introuvable ou inactif" };
    await warten(1800);
    const apres = await F.tauschAnMichLire(page);
    const ok = apres.length < avant.length;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "la demande reste listée dans « an mich » après acceptation" };
  },

  // Coexistence Krank + Arbeit (M02) : une Krankmeldung couvrant le jour ET
  // une Schicht affichée ce même jour — la Klärung AH elle-même vit côté
  // Verwaltung, hors d'atteinte de l'écran Mitarbeiter.
  krank_arbeit_beobachtung: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    await warten(400);
    const antrage = await antrMeineLire(page);
    // « couvrant le jour » : la ligne écrit von→bis ; un congé de maladie
    // ouvert la veille couvre aussi ce jour-là.
    const krankLigne = antrage.lignes.find((l) => l.includes("🤒") && couvre(l, p.tag));
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    const carte = await F.planCarteLesen(page, { tag: p.tag, baustelle: p.baustelle, von: p.von });
    const flou = ambigu(carte);
    if (flou) return { statut: "BLOCKED", lu: { antrage, krankLigne, carte }, grund: flou };
    const ok = !!krankLigne && carte.gefunden;
    return { statut: ok ? "PASS" : "BLOCKED", lu: { antrage, krankLigne, carte },
      grund: ok ? "" : `${!krankLigne ? "aucune ligne Krankmeldung ne couvre ce jour dans les Anträge ; " : ""}${!carte.gefunden ? "la carte de la Schicht de ce jour n'apparaît pas" : ""}` };
  },

  // Coexistence UP + Schicht (M03) : aucune porte ni aucun affichage
  // Mitarbeiter ne nomme la Sicherheitsunterweisung (vérifié au code : la
  // Schulung est un objet Verwaltung, jamais rendu dans MaPlan/MaAntraege).
  up_schicht_beobachtung: async (page, p) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    const carte = await F.planCarteLesen(page, { tag: p.tag, baustelle: p.baustelle, von: p.von });
    const texteEcran = await page.evaluate(() => (document.querySelector(".macontent") || document.body).innerText.replace(/\s+/g, " "));
    const mentionneUP = /Schulung|Unterweisung|Sicherheitsunterweisung/i.test(texteEcran);
    return { statut: "BLOCKED", lu: { carte, mentionne_up_a_l_ecran: mentionneUP },
      grund: `la Schicht du jour est${carte.gefunden ? " bien" : " pas"} affichée, mais aucune porte ni aucun affichage Mitarbeiter ne nomme la Sicherheitsunterweisung (mentionneUP=${mentionneUP}) — la Schulung reste un objet Verwaltung (REZEPTE.md §7.9), sa coexistence avec la Schicht n'est donc pas un fait observable depuis cet écran` };
  },

  // Problème d'Unterkunft (MaUnterkunftPanel, App.jsx l.13246-13303).
  unterkunft_problem: async (page, p) => {
    // 11.09.2026 — LE PROFIL MET DU TEMPS À SE MONTER. `MaUnterkunftPanel`
    // n'est rendu que sous l'onglet Profil (App.jsx l.13267) et sa requête
    // `unterkunftRepository.liste()` passe par le réseau : lire une seule fois
    // 500 ms après le clic rendait « section absente » alors que l'onglet
    // n'était pas encore monté. On rejoue le clic et on attend la section.
    let avant = { present: false };
    for (let i = 0; i < 16; i++) {
      await F.maTab(page, F.MA_TAB.profil);
      await warten(500);
      avant = await F.unterkunftPanelLire(page);
      if (avant.present) break;
    }
    if (!avant.present) {
      const ecran = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        return {
          onglets: document.querySelectorAll("nav.tabbar button").length,
          sections: [...document.querySelectorAll("section.sec .sec-n")].map((e) => n(e.textContent)),
          titres: [...document.querySelectorAll("section.sec .sec-t")].map((e) => n(e.textContent)).slice(0, 12),
        };
      });
      return { statut: "BLOCKED", lu: { avant, ecran }, grund: `section « 🏠 MEINE UNTERKUNFT » absente du Profil après 8 s (sections lues : ${JSON.stringify(ecran.sections)})` };
    }
    if (!avant.aBoutonProblem) return { statut: "BLOCKED", lu: { avant }, grund: "bouton « ⚠ Problem melden » absent de la section Unterkunft" };
    const ouvert = await F.unterkunftProblemOuvrir(page);
    if (!ouvert) return { statut: "FAIL", lu: { avant }, grund: "clic sur « ⚠ Problem melden » sans effet" };
    await warten(500);
    const frageOuverte = await F.frageOuverte(page);
    if (!frageOuverte) return { statut: "FAIL", lu: { avant }, grund: "la boîte frage() « Problem in der Unterkunft melden » ne s'ouvre pas" };
    await F.frageEingeben(page, p.texte || "Heizung funktioniert seit gestern nicht mehr (VT2609 geste libre)");
    await warten(300);
    const ok = await F.frageOk(page);
    if (!ok) return { statut: "FAIL", lu: { avant }, grund: "bouton OK de la boîte frage() introuvable ou inactif" };
    // La boîte frage() se ferme DÈS le clic (résolution synchrone côté
    // FrageHost) — ça ne prouve rien sur l'écriture async qui suit
    // (unterkunftProblemMelden). On attend le TOAST lui-même, seul fait qui
    // relit l'issue réelle (succès OU refus — les deux DOIVENT en porter un).
    // §7.14 : l'écran attend la journalisation avant de rendre la main. Huit
    // secondes ne suffisent pas à trancher ; on attend le toast jusqu'à 45 s
    // et on mesure la durée réelle, comme les recettes Kraftstoff.
    let toasts = [];
    const debutToast = Date.now();
    await attendreFait(async () => { toasts = await F.toastLire(page); return toasts.length > 0; }, 45000);
    const dauerToast = Math.round((Date.now() - debutToast) / 1000);
    const toastVu = toasts.find((x) => /Gemeldet|informiert|Reported|Bildirildi|Zgłoszono|Raportat/i.test(x)) || null;
    const ok2 = !!toastVu;
    return { statut: ok2 ? "PASS" : (toasts.length ? "FAIL" : "FAIL"), lu: { avant, toasts, dauer_toast_s: dauerToast }, grund: ok2 ? "" : (toasts.length ? `un toast est apparu mais ne confirme rien : ${JSON.stringify(toasts)}` : "AUCUN toast (ni succès ni erreur) après l'envoi, alors que le code prévoit toujours l'un ou l'autre (App.jsx problemMelden)") };
  },

  // Problème sur la Baustelle du jour (bouton .btn-problem de la carte,
  // App.jsx l.14025) — relu dans le fil Disposition (même state:msgs).
  baustelle_problem: async (page, p) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    const avant = await F.planCarteLesen(page, p);
    if (!avant.gefunden) return { statut: "BLOCKED", lu: { avant }, grund: `carte du ${p.tag} (${p.baustelle} ${p.von}) introuvable` };
    const flou = ambigu(avant);
    if (flou) return { statut: "BLOCKED", lu: { avant }, grund: flou };
    const ouvert = await F.planBaustelleProblemOeffnen(page, p);
    if (!ouvert.ok) return { statut: "BLOCKED", lu: { avant, ouvert }, grund: ouvert.grund };
    await warten(500);
    const texte = p.texte || "Sicherungsmaterial defekt (VT2609 geste libre)";
    const pose = await F.modalTextarea(page, 0, texte);
    if (!pose) return { statut: "FAIL", lu: { avant }, grund: "textarea de la modale Problem introuvable" };
    await warten(300);
    const envoye = await F.modalSenden(page);
    if (!envoye) return { statut: "FAIL", lu: { avant }, grund: "bouton « Jetzt melden » introuvable ou inactif" };
    await warten(1500);
    // Relecture : le fil Disposition (même chat, topic "Problem").
    await F.maTab(page, F.MA_TAB.chat);
    await warten(400);
    // Le segment « Disposition » est le second bouton du `.seg2` du CHAT
    // (MaChat, App.jsx : « 👥 Schichten » puis « Disposition ») ; le premier
    // `.seg2` du document peut appartenir à un autre bloc.
    await page.evaluate(() => { const btns = document.querySelectorAll(".chatwrap > .seg2 button"); if (btns[1]) btns[1].click(); });
    await warten(700);
    const bulles = await attendreFait(async () => {
      const b = await F.chatBullesLire(page);
      const trouve = b.filter((x) => x.mine && x.texte.includes(texte));
      return trouve.length ? trouve : null;
    }, 6000);
    return { statut: bulles ? "PASS" : "FAIL", lu: { avant, bulles }, grund: bulles ? "" : "le message de problème n'est pas relu dans le fil Disposition" };
  },

  // Notfall : 112 (lien tel:), Geschäftsführung anrufen, Standort senden
  // (succès GPS puis échec GPS/permission refusée).
  notfall_complet: async (page) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(400);
    const bloc = await F.notfallLesen(page);
    if (!bloc.present) return { statut: "BLOCKED", lu: { bloc }, grund: "bloc .notfall absent de l'écran Plan" };
    if (bloc.lien112_href !== "tel:112") return { statut: "FAIL", lu: { bloc }, grund: `le lien 112 ne pointe pas vers tel:112 (lu : ${bloc.lien112_href})` };
    const urlAvant = page.url();
    await F.notfall112Cliquer(page);
    await warten(500);
    const urlApres = page.url();
    const pageStable = urlAvant === urlApres;

    // GPS disponible : geolocation accordée, position simulée.
    let gpsOk = null, msgAvant = null;
    try {
      const ctx = page.browserContext ? page.browserContext() : page.browser().defaultBrowserContext();
      //  24.09.2026 — la geolocalisation SEULE : `overridePermissions` refuse
      //  tout ce qu il ne nomme pas (notifications comprises) jusqu a la fin
      //  de la session. L ancien appel reste le repli sans setPermission.
      if (typeof ctx.setPermission === "function") await ctx.setPermission(new URL(page.url()).origin, { permission: { name: "geolocation" }, state: "granted" });
      else await ctx.overridePermissions(new URL(page.url()).origin, ["geolocation"]);
      await page.setGeolocation({ latitude: 49.4875, longitude: 8.4660 });
      const avantToast = await F.toastLire(page);
      msgAvant = avantToast.length;
      const clique = await F.notfallStandortCliquer(page);
      if (!clique) return { statut: "FAIL", lu: { bloc, pageStable }, grund: "bouton Standort senden introuvable" };
      const toastGps = await attendreFait(async () => {
        const t = await F.toastLire(page);
        return t.length > msgAvant ? t[t.length - 1] : null;
      }, 6000);
      gpsOk = toastGps;
    } catch (e) { gpsOk = { erreur: String(e && e.message || e).slice(0, 200) }; }

    // GPS indisponible : permission retirée.
    let gpsIndispo = null;
    try {
      const ctx = page.browserContext ? page.browserContext() : page.browser().defaultBrowserContext();
      //  24.09.2026 — le REFUS de la geolocalisation, et d elle seule. Ce
      //  chemin joue exprès le refus : `clearPermissionOverrides` la rendrait
      //  « prompt » (une question que personne ne clique), il ne convient pas.
      if (typeof ctx.setPermission === "function") await ctx.setPermission(new URL(page.url()).origin, { permission: { name: "geolocation" }, state: "denied" });
      else await ctx.overridePermissions(new URL(page.url()).origin, []);
      const avantToast = await F.toastLire(page);
      const n0 = avantToast.length;
      await F.notfallStandortCliquer(page);
      const toastRefus = await attendreFait(async () => {
        const t = await F.toastLire(page);
        return t.length > n0 ? t[t.length - 1] : null;
      }, 6000);
      gpsIndispo = toastRefus;
    } catch (e) { gpsIndispo = { erreur: String(e && e.message || e).slice(0, 200) }; }

    const ok = pageStable && !!gpsOk && !!gpsIndispo;
    return {
      statut: ok ? "PASS" : "FAIL",
      lu: { bloc, pageStable, gpsOk, gpsIndispo },
      grund: ok ? "" : `${!pageStable ? "le clic sur 112 a navigué hors de l'app ; " : ""}${!gpsOk ? "aucun toast après Standort senden (GPS dispo) ; " : ""}${!gpsIndispo ? "aucun toast après Standort senden (GPS refusé)" : ""}`,
    };
  },

  // Changement de Startpunkt (Profil > MEINE DATEN, App.jsx l.14586-14588).
  startpunkt_change: async (page, p) => {
    await F.maTab(page, F.MA_TAB.profil);
    await warten(500);
    const avant = await F.startpunktLire(page);
    if (!avant.present) return { statut: "BLOCKED", lu: { avant }, grund: "section « ☰ MEINE DATEN » absente du Profil" };
    const nouvelle = p.valeur || "Teststr. 1, 64293 Darmstadt (VT2609 geste libre)";
    const ecrit = await F.startpunktEcrire(page, nouvelle);
    if (!ecrit) return { statut: "FAIL", lu: { avant }, grund: "champ Startpunkt introuvable au moment d'écrire" };
    const toastVu = await attendreFait(async () => {
      const t = await F.toastLire(page);
      return t.find((x) => /aktualisiert|güncellendi|zaktualizowano|actualiz|updated|mis à jour/i.test(x)) || null;
    }, 6000);
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1200);
    // Même leçon que pour « MEINE UNTERKUNFT » : après un rechargement,
    // l'onglet Profil n'est pas monté tout de suite, et une seule lecture
    // rendait `present:false` (valeur « undefined »), donc un faux défaut de
    // l'app. On rejoue le clic et on attend la section jusqu'à 8 s.
    let apres = { present: false };
    for (let i = 0; i < 16; i++) {
      await F.maTab(page, F.MA_TAB.profil);
      await warten(500);
      apres = await F.startpunktLire(page);
      if (apres.present) break;
    }
    const ok = apres.present && apres.valeur === nouvelle;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, toastVu, apres, nouvelle }, grund: ok ? "" : `après rechargement, le Startpunkt relu (« ${apres.valeur} ») ne correspond pas à la saisie (« ${nouvelle} »)` };
  },

  // F5 : rechargement en plein écran Mitarbeiter — la session et les
  // données doivent survivre (doctrine : jamais un F5 qui perd la main).
  f5_reload: async (page) => {
    await F.maTab(page, F.MA_TAB.plan);
    await warten(500);
    const avant = await page.evaluate(() => ({ nom: (document.querySelector(".ma-name") || {}).innerText || null }));
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    const s = await F.sessionMitarbeiter(page, { base: page.url() });
    if (!s.ok) return { statut: "FAIL", lu: { avant, s }, grund: `après F5, la session Mitarbeiter n'est plus reconnue : ${s.grund}` };
    const apres = await page.evaluate(() => ({ nom: (document.querySelector(".ma-name") || {}).innerText || null, maapp: !!document.querySelector(".maapp") }));
    const ok = apres.maapp && apres.nom === avant.nom;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres }, grund: ok ? "" : "après F5, l'écran Mitarbeiter ou le nom affiché ne correspondent plus" };
  },

  // Double clic : deux clics natifs consécutifs sur « Senden » ne doivent
  // produire qu'UN SEUL Antrag (verrou sendetRef, App.jsx AntragModal).
  double_clic: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const avant = await antrMeineLire(page);
    const ouvert = await F.klickIcone(page, ".antr-btns", "📝");
    if (!ouvert) return { statut: "BLOCKED", lu: { avant }, grund: "porte « 📝 » (Sonstiger Antrag) absente" };
    await warten(700);
    const texte = p.texte || ("Double-clic — test VT2609 " + Date.now());
    const pose = await F.modalParTestId(page, "sonstige-text", texte);
    if (!pose) return { statut: "FAIL", lu: { avant }, grund: "champ sonstige-text introuvable" };
    await warten(200);
    // Deux clics natifs, dans le MÊME evaluate (donc sans round-trip entre eux).
    await page.evaluate(() => {
      const b = document.querySelector(".modal .m-actions button.btn-prim, .modal-bg .m-actions button.btn-prim");
      if (b) { b.click(); b.click(); }
    });
    await warten(2500);
    const apres = await antrMeineLire(page);
    const occurrences = apres.lignes.filter((l) => l.includes(texte)).length;
    const ok = occurrences === 1;
    return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres, occurrences }, grund: ok ? "" : `${occurrences} ligne(s) trouvée(s) pour le même Antrag après un double clic (1 attendue)` };
  },

  // Krank hors ligne (M12) puis déconnexion — offline queue + logout.
  krank_offline_logout: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const avant = await antrMeineLire(page);
    let offlineOk = true;
    try { await page.setOfflineMode(true); } catch (e) { offlineOk = false; }
    const ouvert = await F.klickIcone(page, ".antr-btns", "🤒");
    if (!ouvert) { try { await page.setOfflineMode(false); } catch { /* best effort */ } return { statut: "BLOCKED", lu: { avant, offlineOk }, grund: "porte « 🤒 » absente" }; }
    await warten(700);
    const iso = p.datumIso;
    await F.modalDatum(page, 0, iso);
    await warten(200);
    const clicEnvoi = await F.modalSenden(page);
    await warten(1500);
    // Toujours hors ligne : la modale se ferme-t-elle (file locale) ou reste-t-elle
    // ouverte avec un message d'erreur explicite ? Les deux sont honnêtes ; le
    // silence (aucun des deux) ne l'est pas.
    const etatHorsLigne = await page.evaluate(() => ({
      modaleOuverte: !!document.querySelector(".modal-bg"),
      erreurVisible: (document.querySelector('[role="alert"]') || {}).innerText || null,
    }));
    try { await page.setOfflineMode(false); offlineOk = offlineOk && true; } catch { offlineOk = false; }
    await warten(2000);
    const apresReconnexion = await antrMeineLire(page);
    const ligneApparue = apresReconnexion.lignes.find((l) => l.includes(iso) && l.includes("🤒"));

    // Déconnexion (icône de sortie de l'en-tête, App.jsx l.13165-13166).
    const logout = await page.evaluate(() => {
      const btns = [...document.querySelectorAll("header.mahead .iconbtn")];
      const b = btns[btns.length - 1]; // dernier bouton de l'en-tête = sortie (après la cloche/avatar)
      if (!b) return { ok: false };
      b.click(); return { ok: true };
    });
    await warten(1500);
    const apresLogout = await page.evaluate(() => ({
      formulaire: !!document.querySelector("input[type=password]"),
      maapp: !!document.querySelector(".maapp"),
      texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200),
    }));

    const ok = !!clicEnvoi && !!ligneApparue && !apresLogout.maapp;
    return {
      statut: ok ? "PASS" : (ligneApparue ? "FAIL" : "BLOCKED"),
      lu: { avant, offlineOk, etatHorsLigne, apresReconnexion, ligneApparue: !!ligneApparue, logout, apresLogout },
      grund: ok ? "" : `${!offlineOk ? "setOfflineMode indisponible sur ce puppeteer ; " : ""}${!ligneApparue ? "la Krankmeldung posée hors ligne n'apparaît jamais après reconnexion ; " : ""}${apresLogout.maapp ? "l'écran Mitarbeiter reste affiché après le clic de sortie (déconnexion sans effet)" : ""}`,
    };
  },

  // Observation seule : Mes Nachweise (Profil), pour voir si une alerte
  // d'expiration s'affiche — le renouvellement lui-même est un geste
  // Verwaltung, hors de portée du profil mitarbeiter.
  nachweise_observation: async (page) => {
    await F.maTab(page, F.MA_TAB.profil);
    await warten(500);
    const lu = await page.evaluate(() => {
      const n = (s) => (s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "🎓");
      if (!sec) return { present: false };
      return { present: true, texte: n(sec.innerText).slice(0, 500) };
    });
    return { statut: "BLOCKED", lu, grund: "le renouvellement d'un document appartient à l'écran Verwaltung (Dokumente & Scheine), hors de portée du profil mitarbeiter ; seule la LECTURE de l'état actuel des Nachweise est possible depuis ce profil" };
  },

  // Brouillon Kraftstoff persistant (localStorage) : fermer/rouvrir l'app
  // (nouvelle page, même profil/origine) sans jamais l'envoyer.
  kraftstoff_brouillon: async (page, p) => {
    await F.maTab(page, F.MA_TAB.antr);
    const ouvert = await F.klickIcone(page, ".antr-btns", "⛽");
    if (!ouvert) return { statut: "BLOCKED", lu: null, grund: "porte « ⛽ Kraftstoff » absente de l'écran Anträge" };
    await warten(1200);
    // Un compte qui porte déjà des Anfragen ouvre d'abord LEUR LISTE
    // (« Meine Anfragen ») : il faut « + Neue Anfrage » pour atteindre le
    // Stepper (KraftstoffBereich.jsx, pas KraftstoffAnfrage.jsx directement).
    // Par l'ancre, pas par le mot : le libellé passe par tt() et chaque mNN
    // porte sa langue (KraftstoffBereich.jsx).
    await page.evaluate(() => {
      const b = document.querySelector('[data-anker="kraftstoff.neue-anfrage"]');
      if (b && !b.disabled) b.click();
    });
    await warten(900);
    // Hors plan, motif « Materialabholung » : évite de dépendre d'une Schicht
    // confirmée existante. Depuis la clause 419 ce n'est plus un second
    // `.kfs-opt` mais un motif de la liste fermée, ancré
    // `kraftstoff.motiv-materialabholung` (KraftstoffAnfrage.jsx).
    const bascule = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="kraftstoff.motiv-materialabholung"]');
      if (!b) return false;
      b.click(); return true;
    });
    if (!bascule) {
      const diag = await page.evaluate(() => ({
        texte: (document.querySelector(".kfs-body") ? document.querySelector(".kfs-body").innerText : (document.querySelector(".chatwrap, .kf-lt, .macontent") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 500),
        kfsSchicht: document.querySelectorAll(".kfs-schicht").length,
        kfsOpt: document.querySelectorAll(".kfs-opt").length,
      }));
      return { statut: "BLOCKED", lu: { diag }, grund: `motif hors plan « kraftstoff.motiv-materialabholung » introuvable, étape ① inattendue (diagnostic : ${JSON.stringify(diag)})` };
    }
    await warten(500);
    const zielTexte = p.zielAdresse || ("Lager Nürnberg, Teststr. " + Date.now().toString().slice(-4) + " (VT2609 brouillon)");
    const poseZiel = await page.evaluate((texte) => {
      const inputs = [...document.querySelectorAll(".kfs-body input.inp")];
      const ziel = inputs.find((i) => /Wohin ging die Fahrt|Ziel/i.test(i.placeholder || "") || i.getAttribute("list") === "kf-adr-liste");
      const el = ziel || inputs[0];
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, texte);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.blur();
      return true;
    }, zielTexte);
    if (!poseZiel) return { statut: "FAIL", lu: null, grund: "champ Ziel-Adresse introuvable à l'étape Besonderheit" };
    await warten(800);
    const entwurfAvant = await F.kraftstoffEntwurfLire(page, p.maId);
    if (entwurfAvant === null || entwurfAvant === undefined) return { statut: "FAIL", lu: { entwurfAvant }, grund: "aucun brouillon localStorage écrit après la saisie" };

    // Fermer l'app : ouvrir une NEUVE page dans le MÊME navigateur/profil
    // (même origine ⇒ même localStorage) — la page d'origine, elle, est
    // laissée telle quelle (rz-direkt la referme lui-même en fin de lauf ;
    // la fermer ici deux fois planterait le lanceur).
    const navigateur = page.browser();
    const page2 = await navigateur.newPage();
    await page2.goto(p.base, { waitUntil: "networkidle2" });
    const s2 = await F.sessionMitarbeiter(page2, { base: p.base });
    if (!s2.ok) return { statut: "FAIL", lu: { entwurfAvant }, grund: `après réouverture, session Mitarbeiter non reconnue : ${s2.grund}` };
    await F.maTab(page2, F.MA_TAB.antr);
    const rouvert = await F.klickIcone(page2, ".antr-btns", "⛽");
    await warten(1200);
    const entwurfApres = await F.kraftstoffEntwurfLire(page2, p.maId);
    const zielApres = await page2.evaluate(() => {
      const inputs = [...document.querySelectorAll(".kfs-body input.inp")];
      const el = inputs.find((i) => i.value && i.value.length > 3);
      return el ? el.value : null;
    });
    const jamaisEnvoyee = await page2.evaluate(() => !/Anfrage.*gesendet|wurde gesendet|Erfolgreich gesendet/i.test(document.body.innerText || ""));
    await page2.close();

    const ok = entwurfApres && entwurfApres.zielAdresse === zielTexte && jamaisEnvoyee;
    return {
      statut: ok ? "PASS" : "FAIL",
      lu: { entwurfAvant, entwurfApres, zielApres, zielTexte, jamaisEnvoyee },
      grund: ok ? "" : `${!entwurfApres ? "brouillon disparu après réouverture ; " : entwurfApres.zielAdresse !== zielTexte ? "la Ziel-Adresse relue diffère de la saisie ; " : ""}${!jamaisEnvoyee ? "la page affiche un message de succès d'envoi" : ""}`,
    };
  },

  // Diagnostic seul : la liste des cartes de chat par Baustelle, sans rien
  // ouvrir ni écrire — sert à repérer où un coéquipier apparaît.
  diag_chat_cartes: async (page) => {
    await F.maTab(page, F.MA_TAB.chat);
    await warten(800);
    const cartes = await F.chatSchichtCartesLire(page);
    return { statut: "PASS", lu: { cartes }, grund: "" };
  },

  // Chat groupe (par Baustelle) ET privé (coéquipier) : envoi + pièce jointe
  // + édition + suppression, dans la fenêtre des 30 minutes (MaChatSchichten.jsx).
  chat_gruppe_prive: async (page, p) => {
    await F.maTab(page, F.MA_TAB.chat);
    await warten(600);
    const cartes = await F.chatSchichtCartesLire(page);
    const ouvertG = await F.chatSchichtOuvrir(page, p.baustelle);
    if (!ouvertG) return { statut: "BLOCKED", lu: { cartes }, grund: `aucune carte de chat-schicht ne contient « ${p.baustelle} » (cartes vues : ${JSON.stringify(cartes)})` };
    let diag = null;
    for (let i = 0; i < 16; i++) {
      await warten(400);
      diag = await page.evaluate(() => ({
        filOuvert: !!document.querySelector(".chat-fil-head"),
        bubblesPresent: !!document.querySelector(".bubbles"),
        texteEcran: (document.querySelector(".chatwrap") ? document.querySelector(".chatwrap").innerText : document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
      }));
      if (diag.filOuvert) break;
    }
    if (!diag.filOuvert) return { statut: "FAIL", lu: { cartes, diag }, grund: "le clic sur la carte de groupe n'a pas ouvert le fil (.chat-fil-head absent après 6,4 s)" };

    // ---- groupe ----
    const texteG = p.texteGroupe || "Message groupe — test VT2609 (geste libre)";
    const avantG = await F.chatBullesLire(page);
    const envoyeG = await F.chatEnvoyer(page, texteG, { pieceJointe: p.pieceJointe });
    if (!envoyeG) return { statut: "FAIL", lu: { avantG }, grund: "envoi du message de groupe refusé (bouton inactif)" };
    // On attend la bulle, pas une durée (§7.7) : le fil de groupe passe par le
    // réseau réel du staging, et le temps réel n'a pas de rapport avec
    // l'horloge de test. Jusqu'à 12 s.
    let apresG = null;
    const bulleG = await attendreFait(async () => {
      apresG = await F.chatBullesLire(page);
      return apresG.find((b) => b.mine && b.texte.includes(texteG)) || null;
    }, 12000);
    if (!bulleG) return { statut: "FAIL", lu: { avantG, apresG }, grund: "la bulle de groupe envoyée n'est pas relue (12 s)" };
    if (p.pieceJointe && !bulleG.aPieceJointe) return { statut: "FAIL", lu: { avantG, apresG, bulleG }, grund: "la pièce jointe n'apparaît pas sur la bulle de groupe" };
    const editTexteG = texteG + " (modifié)";
    const editG = await F.chatDerniereBulleEditer(page, editTexteG);
    if (!editG.ok) return { statut: "FAIL", lu: { apresG, bulleG, editG }, grund: `édition du message de groupe impossible : ${editG.grund || "bouton Speichern absent"}` };
    let apresEditG = null;
    const bulleEditG = await attendreFait(async () => {
      apresEditG = await F.chatBullesLire(page);
      return apresEditG.find((b) => b.mine && b.texte.includes(editTexteG)) || null;
    });
    if (!bulleEditG) return { statut: "FAIL", lu: { apresEditG }, grund: "la bulle de groupe éditée n'est pas relue avec son nouveau texte après 8 s" };
    const suppG = await F.chatDerniereBulleSupprimer(page);
    if (!suppG.ok) return { statut: "FAIL", lu: { apresEditG }, grund: "bouton 🗑 (groupe) introuvable" };
    await warten(400);
    await F.frageOk(page);
    let apresSuppG = null;
    const supprimeeG = await attendreFait(async () => {
      apresSuppG = await F.chatBullesLire(page);
      return apresSuppG.some((b) => b.mine && /Gelöscht|Silindi|Usunięto|Șters|Supprimé|Deleted/i.test(b.texte));
    });
    if (!supprimeeG) return { statut: "FAIL", lu: { apresSuppG }, grund: "aucune bulle de groupe ne relit un état « supprimé » après confirmation (8 s)" };

    // ---- privé (coéquipier) ----
    const ouvertP = await F.chatPriveOuvrir(page, p.collegue || null);
    if (!ouvertP) return { statut: "BLOCKED", lu: { groupe_ok: true }, grund: `bouton .chat-team-pill absent — aucun coéquipier${p.collegue ? " nommé « " + p.collegue + " »" : ""} sur cette Baustelle pour ouvrir un fil privé` };
    await warten(1200);
    const texteP = p.textePrive || "Message privé — test VT2609 (geste libre)";
    const avantP = await F.chatBullesLire(page);
    const envoyeP = await F.chatEnvoyer(page, texteP, {});
    if (!envoyeP) return { statut: "FAIL", lu: { groupe_ok: true, avantP }, grund: "envoi du message privé refusé (bouton inactif)" };
    let apresP = null;
    const bulleP = await attendreFait(async () => {
      apresP = await F.chatBullesLire(page);
      return apresP.find((b) => b.mine && b.texte.includes(texteP)) || null;
    }, 12000);
    if (!bulleP) return { statut: "FAIL", lu: { groupe_ok: true, avantP, apresP }, grund: "la bulle privée envoyée n'est pas relue" };
    const editTexteP = texteP + " (modifié)";
    const editP = await F.chatDerniereBulleEditer(page, editTexteP);
    if (!editP.ok) return { statut: "FAIL", lu: { groupe_ok: true, apresP, editP }, grund: `édition du message privé impossible : ${editP.grund || "bouton Speichern absent"}` };
    let apresEditP = null;
    const bulleEditP = await attendreFait(async () => {
      apresEditP = await F.chatBullesLire(page);
      return apresEditP.find((b) => b.mine && b.texte.includes(editTexteP)) || null;
    });
    if (!bulleEditP) return { statut: "FAIL", lu: { groupe_ok: true, apresEditP }, grund: "la bulle privée éditée n'est pas relue avec son nouveau texte après 8 s" };
    const suppP = await F.chatDerniereBulleSupprimer(page);
    if (!suppP.ok) return { statut: "FAIL", lu: { groupe_ok: true, apresEditP }, grund: "bouton 🗑 (privé) introuvable" };
    await warten(400);
    await F.frageOk(page);
    let apresSuppP = null;
    const supprimeeP = await attendreFait(async () => {
      apresSuppP = await F.chatBullesLire(page);
      return apresSuppP.some((b) => b.mine && /Gelöscht|Silindi|Usunięto|Șters|Supprimé|Deleted/i.test(b.texte));
    });
    if (!supprimeeP) return { statut: "FAIL", lu: { groupe_ok: true, apresSuppP }, grund: "aucune bulle privée ne relit un état « supprimé » après confirmation (8 s)" };

    return {
      statut: "PASS",
      lu: { groupe: { bulleG, bulleEditG, apresSuppG }, prive: { bulleP, bulleEditP, apresSuppP } },
      grund: "",
    };
  },
};

/** urlaub/Fortbildung partagent la modale "urlaub" — seule la valeur du
 *  <select> "Art" change (App.jsx l.14804 : Urlaub/Unbezahlt frei/
 *  Fortbildung/Sonstiges — valeur brute, jamais traduite). */
async function antragUrlaubArt(page, p, art, icone) {
  await F.maTab(page, F.MA_TAB.antr);
  const avant = await antrMeineLire(page);
  const ouvert = await F.klickIcone(page, ".antr-btns", icone);
  if (!ouvert) return { statut: "BLOCKED", lu: { avant }, grund: `porte « ${icone} » (Urlaub) absente de l'écran Anträge` };
  await warten(700);
  if (art !== "Urlaub") {
    // L'« Art » est une JosanWahl (App.jsx, AntragModal) dont les options
    // passent par tt() : on la vise par son RANG dans la liste fixe du
    // composant, jamais par le mot, qui change avec la langue de l'homme.
    const rang = ["Urlaub", "Unbezahlt frei", "Fortbildung", "Sonstiges"].indexOf(art);
    const artOk = rang < 0 ? { ok: false, grund: `Art « ${art} » absente de la liste fixe du composant` }
      : await waehlen(page, null, { innerhalb: ".modal-bg", index: 0 }, rang);
    if (!artOk.ok) return { statut: "FAIL", lu: { avant, artOk }, grund: `liste « Art » : ${artOk.grund}` };
  }
  const pose = await F.modalDatum(page, 0, p.datumIso);
  if (!pose) return { statut: "FAIL", lu: { avant }, grund: "champ date « Von » introuvable" };
  await warten(200);
  const envoye = await F.modalSenden(page);
  if (!envoye) return { statut: "FAIL", lu: { avant }, grund: "bouton d'envoi de la modale Urlaub introuvable ou inactif" };
  await warten(1800);
  const apres = await antrMeineLire(page);
  const ligne = apres.lignes.find((l) => l.includes(p.datumIso) && l.includes(icone) && (art === "Urlaub" || l.includes(art)));
  const ok = !!ligne;
  return { statut: ok ? "PASS" : "FAIL", lu: { avant, apres, ligne }, grund: ok ? "" : `l'écran Anträge ne relit pas la demande (${art}, ${p.datumIso})` };
}

export const probe = {
  nom: "rz-frei",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres (frei), joués à la main sous compte mNN, contrat §8",
  joue: async (page, o) => {
    // Le tout premier evaluate après le chargement tombe parfois pendant une
    // navigation interne de l'app (défaut d'instrument, classe B) : on laisse
    // la page se poser et on recommence UNE fois.
    let s;
    try {
      s = await F.sessionMitarbeiter(page, o);
    } catch (e) {
      if (!/Execution context was destroyed/i.test(String((e && e.message) || e))) throw e;
      await warten(3000);
      s = await F.sessionMitarbeiter(page, o);
    }
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund);
      return;
    }
    await fermerErstLogin(page);
    await warten(500);
    for (const g of gestenLesen()) {
      try {
        const aktion = g.params && g.params.aktion;
        const fn = AKTIONEN[aktion];
        if (!fn) { gesteErgebnis(o, g, "BLOCKED", null, `aktion inconnue de rz-frei : « ${aktion} »`); continue; }
        if (g.uhr) { await uhrSetzen(page, g.uhr); await warten(200); }
        // Le jour du geste vit sur le geste (`g.tag`) ; les lecteurs de la
        // carte du jour le cherchent dans `p.tag`. Sans lui, ils retombaient
        // sur la carte marquée « today », qui n'est le bon jour que si
        // l'horloge a été posée.
        const params = { tag: g.tag, ...(g.params || {}), base: o.base };
        // 11.09.2026 — « Execution context was destroyed » n'est pas un verdict.
        // Le premier evaluate qui suit le chargement de l'app tombe parfois
        // pendant une navigation interne (défaut d'instrument déjà consigné,
        // classe B). On laisse la page se poser et on rejoue UNE fois : ce
        // n'est jamais l'application qui a tort ici.
        let res;
        try {
          res = await fn(page, params, g);
        } catch (e) {
          if (!/Execution context was destroyed/i.test(String((e && e.message) || e))) throw e;
          await warten(2500);
          res = await fn(page, params, g);
        }
        await capture(page, g.id.replace(/[^a-z0-9]+/gi, "_").slice(0, 60));
        gesteErgebnis(o, g, res.statut, res.lu, res.grund);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
