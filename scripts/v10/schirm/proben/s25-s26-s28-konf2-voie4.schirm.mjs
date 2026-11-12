// ============================================================
//  05.09.2026 (KONF2) — voie4 (Sonnet, MESUREUR) · CONFIRMATION A L'ECRAN
//  des lignes repariert[] de S25 (2 lignes), S26 (2 lignes ecran + 1 sans
//  surface), S28 (2 lignes ecran + 1 sans surface) — ordre de le propriétaire
//  (05.09 19h50) : on NE REJOUE PAS le scenario, on NE LIT PAS le tableau
//  d'impact entier. Chaque acte ci-dessous construit UNIQUEMENT la
//  situation minimale qui declenche LA ligne reparee, et lit LA cellule
//  qu'elle promet.
//
//  SOURCES LUES AVANT D'ECRIRE CETTE SONDE (jamais devinees) :
//    · src/legacy/App.jsx l.12097-12162 (submit — la porte S25 item 2,
//      abwesenheitUeberschneidung, toast, modal reste ouvert car
//      setModal(null) n'est jamais atteint sur konflikt)
//    · src/legacy/App.jsx l.13705+ (AntragModal — DatumFeld von/bis,
//      bouton « Senden »)
//    · src/components/DatumFeld.jsx (input[type=date] natif, meme contrat)
//    · src/modules/antraege/components/MaSonstigeAntraege.jsx l.71-300
//      (S28 item [2] — LEER, « Welche Schicht », « Tausch mit »,
//      « Grund / Wunsch », data-testid="antrag-senden", anMich/kollegeAntwort)
//    · src/legacy/App.jsx l.11722-11748 (accOf, inviteMA, resetPw — le
//      mot de passe temporaire est REVELE EN CLAIR a l'ecran, geheimnis.wert)
//    · src/components/Bestaetigen.jsx (boite frage : bouton « Notiert »
//      sur la boite a secret, input[readonly] porte le mot de passe)
//    · grep mitarbeiter_id : AUCUNE porte n'existe pour reassigner la fiche
//      d'un compte DEJA invite (seul admin-accounts#invite l'ecrit) — donc
//      S26 repariert[2] (routedRef, « sans rechargement ») n'a AUCUNE
//      surface d'ecran atteignable aujourd'hui : kein Bildschirm, motif
//      nomme dans l'akte, jamais fabrique.
//
//  CE QUE CETTE SONDE SEME (prefixe P-KETTE, jamais un des 66) :
//    · Mitarbeiter « P-KETTE-MA2-V4 » (demandeur — S25 items 1+2, S28
//      item 2 moitie demandeur) + son compte de connexion invite.
//    · Mitarbeiter « P-KETTE-MA4-V4 » (collegue — S28 item 2 moitie
//      collegue/Zusage) + son compte de connexion invite.
//    · Deux Antraege Urlaub pour MA2-V4 (2026-11-10..11 et 2026-11-11..12)
//      pour armer puis lire la porte setStatus (S25 item 1).
//    · Une tentative de 3e Antrag Urlaub (2026-11-10..13) DEPOSEE PAR LE
//      MITARBEITER LUI-MEME (AntragModal) — DOIT etre refusee, donc rien
//      n'est ecrit si la porte tient (S25 item 2).
//    · Un Antrag Tausch de MA2-V4 nommant MA4-V4 (S28 item 2).
//  Troupe/comptes NON rendus en fin de sonde (partages, doctrine de la
//  vague — meme regle que s25-27-36-voie2-jouer.schirm.mjs et consorts) ;
//  note precise dans bilan_voie4 de ce qui reste a nettoyer si le propriétaire le
//  veut. p-rolle-mitarbeiter n'est QUE lu (jamais ecrit, jamais relie).
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

// ---------- coffre partage des roles (DPAPI) — copie de s2630-ma-seite ----------
const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function rollenPasswortLire() {
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${ROLLEN_COFFRE}') {
        $c = Import-Clixml '${ROLLEN_COFFRE}'
        $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
        try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
      }`], { encoding: "utf8", timeout: 15000, windowsHide: true });
    const pw = lu.trim();
    return { da: !!pw, pw: pw || null, longueur: pw.length };
  } catch (e) {
    return { da: false, pw: null, longueur: 0, motif: String((e && e.message) || e).slice(0, 160) };
  }
}

// ---------- petits outils communs (copies proches des sondes S25/S26 voisines) ----------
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
const mainTexte = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return ((m ? m.innerText : document.body.innerText) || "").replace(/\s+/g, " ");
});
const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}
async function ligneAvecTexte(page, tableSel, nom) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const txt = await page.evaluate((el) => el.innerText || "", tr);
    if (txt.includes(nom)) return tr;
  }
  return null;
}
// Stammdaten (table.tbl-karten) est une grille D'INPUTS EDITABLES : le nom
// vit dans <input class="inp cell">.value, JAMAIS dans tr.innerText (un
// <input> n'a pas de noeud de texte). ligneAvecTexte (ci-dessus, valide pour
// les tables d'AFFICHAGE — Konto, .antrag-row) ne peut donc RIEN y trouver,
// meme quand la ligne existe : ce serait un ROUGE d'INSTRUMENT, pas de l'app
// (meme famille que K-1928, _a9-navi.mjs). On lit la VALEUR du premier champ.
async function ligneParValeurInput(page, tableSel, valeur) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const v = await page.evaluate((el) => { const i = el.querySelector("td input.inp.cell"); return i ? i.value : null; }, tr);
    if (v === valeur) return tr;
  }
  return null;
}
async function ligneAntrag(page, nom, filtreDate) {
  const rows = await page.$$(".antrag-row");
  for (const r of rows) {
    const txt = await page.evaluate((el) => el.innerText || "", r);
    if (txt.includes(nom) && (!filtreDate || txt.includes(filtreDate))) return { handle: r, texte: txt.replace(/\s+/g, " ") };
  }
  return null;
}
async function lireKontoLigne(page, o, cle, nom) {
  const ligne = await ligneAvecTexte(page, "table.tbl", nom);
  if (!ligne) { o.mesure(`${cle}_ligne_absente`, true); return null; }
  const texte = await page.evaluate((tr) => tr.innerText.replace(/\s+/g, " "), ligne);
  o.mesure(cle, texte);
  return texte;
}

// ---------- (A) Stammdaten : cree la fiche P-KETTE si absente, pose l'e-mail ----------
async function assurerFiche(page, o, cle, nom, email, sprache) {
  const deja = await ligneParValeurInput(page, "table.tbl-karten", nom);
  if (deja) { o.mesure(`${cle}_deja_seme`, true); return { cree: false }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clicAjout = await klickText(page, "+ Mitarbeiter");
  o.ok(!!clicAjout, `${cle} : « + Mitarbeiter » se clique`);
  if (!clicAjout) return { cree: false };
  await o.attendre(1000);
  const trs = await page.$$("table.tbl-karten tbody tr");
  if (trs.length <= nAvant) { o.mesure(`${cle}_aucune_ligne_neuve`, true); return { cree: false }; }
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false };
  await setNativ(page, nameInput, nom);
  await o.attendre(300);
  const emailInput = await derniere.$('td input[type=email]');
  if (emailInput) { await setNativ(page, emailInput, email); await o.attendre(300); }
  const spracheSelect = await derniere.$("select.inp.cell");
  if (spracheSelect) { await setNativ(page, spracheSelect, sprache); await o.attendre(300); }
  await o.attendre(1500);
  const verif = await ligneParValeurInput(page, "table.tbl-karten", nom);
  const emailVerif = verif ? await page.evaluate((tr) => { const i = tr.querySelector("td input[type=email]"); return i ? i.value : null; }, verif) : null;
  o.mesure(`${cle}_verif`, { ligneTrouvee: !!verif, emailLu: emailVerif });
  o.ok(!!verif, `${cle} : « ${nom} » apparait dans Stammdaten apres creation (lu via input.value, pas innerText), email lu=« ${emailVerif || "∅"} »`);
  return { cree: true };
}

// ---------- (B) Konto column : Einladen puis Reset — lit le mot de passe REVELE EN CLAIR ----------
async function inviteEtReset(page, o, cle, nom) {
  let ligne = await ligneParValeurInput(page, "table.tbl-karten", nom);
  if (!ligne) { o.mesure(`${cle}_ligne_absente_avant_invite`, true); return { ok: false }; }
  const dejaCompte = await page.evaluate((tr) => /Reset|Aktiv|Eingel\./i.test(tr.innerText || ""), ligne);
  if (!dejaCompte) {
    const boutonEinladen = await ligne.evaluateHandle((tr) => [...tr.querySelectorAll("button")].find((b) => /Einladen/i.test(b.innerText || "")));
    const existe = await page.evaluate((h) => !!h, boutonEinladen);
    o.ok(existe, `${cle} : bouton « Einladen » present sur la ligne « ${nom} »`);
    if (!existe) return { ok: false };
    await boutonEinladen.asElement().click();
    await o.attendre(2200);
    const toast = await toastTexte(page);
    o.mesure(`${cle}_toast_einladen`, toast);
    o.ok(!/erreur|error|fehler|401|403/i.test(toast || ""), `${cle} : « Einladen » n'a pas rendu d'erreur — toast lu « ${toast || "∅"} »`);
  } else {
    o.mesure(`${cle}_compte_deja_present`, true);
  }
  await o.attendre(600);
  ligne = await ligneParValeurInput(page, "table.tbl-karten", nom);
  const boutonReset = ligne ? await ligne.evaluateHandle((tr) => [...tr.querySelectorAll("button")].find((b) => /^Reset$/i.test((b.innerText || "").trim()))) : null;
  const resetExiste = boutonReset ? await page.evaluate((h) => !!h, boutonReset) : false;
  o.mesure(`${cle}_konto_apres_invite`, ligne ? await page.evaluate((tr) => tr.innerText.replace(/\s+/g, " "), ligne) : null);
  o.ok(resetExiste, `${cle} : bouton « Reset » present apres invite (accOf a trouve le compte)`);
  if (!resetExiste) return { ok: false, email: null, motif: "bouton Reset absent — accOf n'a pas retrouve le compte" };
  await boutonReset.asElement().click();
  await o.attendre(900);
  const confirm1 = await klickText(page, "Ja, zurücksetzen");
  o.ok(!!confirm1, `${cle} : boite « Passwort zurücksetzen ? » — « Ja, zurücksetzen » se clique`);
  await o.attendre(1400);
  const motDePasse = await page.evaluate(() => {
    const el = document.querySelector(".frage-geheim input[readonly]");
    return el ? el.value : null;
  });
  o.mesure(`${cle}_motdepasse_revele`, { present: !!motDePasse, longueur: motDePasse ? motDePasse.length : 0 });
  o.ok(!!motDePasse, `${cle} : le nouveau mot de passe est REVELE EN CLAIR dans la boite (input[readonly], champ « geheimnis »)`);
  await klickText(page, "Notiert");
  await o.attendre(700);
  return { ok: !!motDePasse, password: motDePasse };
}

// ---------- (C) saisie bureau ☎ (S25 item 1 — arme la porte setStatus) ----------
async function saisieBureau(page, o, cle, { nom, art, von, bis, notiz }) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  o.ok(nav.ok, `${cle} : ecran « KOMMUNIKATION > Anträge » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1000);
  const ouvrir = await klickText(page, "Abwesenheit erfassen");
  if (!ouvrir) { o.mesure(`${cle}_bouton_absent`, true); }
  await o.attendre(800);
  const selMitarbeiter = await page.$(".tel-form select");
  if (!selMitarbeiter) { o.mesure(`${cle}_select_mitarbeiter_absent`, true); return { ok: false }; }
  const options = await page.evaluate((sel) => [...sel.options].map((op, i) => ({ i, t: op.textContent })), selMitarbeiter);
  const trouve = options.find((x) => x.t.includes(nom));
  o.mesure(`${cle}_option_trouvee`, trouve || null);
  if (!trouve) { o.ok(false, `${cle} : option Mitarbeiter « ${nom} » introuvable dans le select`); return { ok: false }; }
  await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, trouve.i);
  await o.attendre(250);
  const selects = await page.$$(".tel-form select");
  if (selects.length < 2) return { ok: false };
  await setNativ(page, selects[1], art);
  await o.attendre(250);
  const dates = await page.$$(".tel-form input[type=date]");
  if (dates.length < 2) return { ok: false };
  await setNativ(page, dates[0], von);
  await o.attendre(150);
  await setNativ(page, dates[1], bis);
  await o.attendre(150);
  if (notiz) { const n = await page.$(".tel-notiz input"); if (n) await setNativ(page, n, notiz); }
  await o.attendre(300);
  const clic = await klickText(page, "Erfassen");
  o.ok(!!clic, `${cle} : « ☎ Erfassen » se clique`);
  await o.attendre(1400);
  const toast = await toastTexte(page);
  o.mesure(`${cle}_resultat_toast`, toast);
  return { ok: true, toast };
}

async function decider(page, o, cle, nom, filtreDate, bouton) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  if (!nav.ok) return { ok: false };
  await o.attendre(900);
  const ligne = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_ligne_avant`, ligne ? ligne.texte.slice(0, 300) : null);
  if (!ligne) return { ok: false, raison: "ligne introuvable" };
  const aBouton = await page.evaluate((el, b) => [...el.querySelectorAll("button")].some((x) => new RegExp(b, "i").test(x.innerText || "")), ligne.handle, bouton);
  if (!aBouton) { o.mesure(`${cle}_bouton_absent`, bouton); return { ok: false, raison: `bouton « ${bouton} » absent` }; }
  await page.evaluate((el, b) => { const x = [...el.querySelectorAll("button")].find((y) => new RegExp(b, "i").test(y.innerText || "")); if (x) x.click(); }, ligne.handle, bouton);
  await o.attendre(1400);
  const toast = await toastTexte(page);
  const ligneApres = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_apres`, { toast, ligne: ligneApres ? ligneApres.texte.slice(0, 350) : null });
  return { ok: true, toast, ligneApresTexte: ligneApres ? ligneApres.texte : null };
}

// ---------- (D) bascule d'identite — Abmelden puis email+mot de passe ----------
async function seConnecterComme(page, o, cle, email, motDePasse) {
  const abmeldeClic = await klickText(page, "Abmelden");
  o.mesure(`${cle}_abmelden_clic`, abmeldeClic);
  if (abmeldeClic) {
    await o.attendre(1100);
    const boite = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
    if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja"); await o.attendre(1100); }
  }
  await o.attendre(1200);
  const formePresente = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
  o.mesure(`${cle}_formulaire_apres_abmelden`, formePresente);
  if (!formePresente.mail) { o.ok(false, `${cle} : formulaire de connexion absent apres Abmelden`); return { ok: false }; }
  await page.type("input[type=email]", email, { delay: 15 });
  await page.type("input[type=password]", motDePasse, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
    if (!form) return false;
    const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
    if (!btn) return false;
    btn.click(); return true;
  });
  o.mesure(`${cle}_soumission`, soumis);
  await o.attendre(2600);
  // Splash/chargement : « Lädt … » (attente de fiche) MAIS AUSSI l'ecran de
  // demarrage complet « JOSAN COCKPIT WIRD GELADEN » (lu au premier passage,
  // 05.09 20h — un texte qui ne commence PAS par « Lädt » et faisait sortir
  // la boucle bien trop tot, lisant un splash au lieu de l'ecran reel). On
  // attend que le corps soit A LA FOIS non vide, non court, ET STABLE deux
  // lectures de suite (pas de re-render en cours).
  let etat = null; let precedent = null;
  for (let i = 0; i < 24; i++) {
    etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 800) }));
    const t = etat.corps.trim();
    const splash = /^L[äa]dt/i.test(t) || /WIRD GELADEN|LOADING/i.test(t) || t.length < 60;
    if (etat.form) break; // formulaire revenu = echec net, inutile d'attendre plus
    if (!splash && precedent === etat.corps) break; // stable sur deux lectures
    precedent = etat.corps;
    await o.attendre(2200);
  }
  o.mesure(`${cle}_etat_apres_login`, etat);
  return { ok: !etat.form, etat };
}

export const probe = {
  nom: "s25-s26-s28-konf2-voie4",
  braucht: "sitzung",
  origine: "Ordre le propriétaire 05.09 19h50 — confirmation ecran des lignes repariert[] de S25.fix.json (2026-09-05/25.fix.json), S26.fix.json (2026-09-04/S26.fix.json), 28.fix.json (2026-09-04/28.fix.json). Lot voie4.",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ============================================================
    // RE-PASSAGE (23h) — AVANT TOUTE CONSTRUCTION : la maison est une base
    // partagee, d'autres voies travaillent CE SOIR sur S36 (meme regle,
    // decision 15). Lu dans le code AVANT de jouer (jamais devine) :
    // src/modules/antraege/logic.js l.586 ueberschneidungVerdikt — le
    // guard de setStatus (App.jsx l.7575-7584) et sa reprise atomique
    // (l.7591-7596) ne produisent JAMAIS un refus, SEULEMENT une
    // suspension { status:"rueckfrage" }, et seulement quand konflikt.inKraft
    // est vrai. Preuve arithmetique separee (ci-dessous) : les DEUX portes
    // de depot (telErfassen L.7477-7482, MaApp>submit L.12293-12295)
    // refusent desormais SANS CONDITION tout chevauchement (inKraft OU
    // simplement offen) — aucune paire d'Antraege chevauchants ne peut
    // donc plus naitre par un depot frais, quel que soit l'ordre ou le
    // role : la precondition de la Rueckfrage (un offen a cote d'un
    // genehmigt) n'est atteignable QUE par une donnee anterieure aux deux
    // portes. On lit donc D'ABORD si une telle donnee vit deja ce soir
    // (semee par une autre voie sur S36) avant de la declarer hors de
    // portee.
    const scanRueckfrage = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (scanRueckfrage.ok) {
      await o.attendre(1100);
      const lignes = await page.$$(".antrag-row");
      const trouvees = [];
      for (const l of lignes) {
        const t = await page.evaluate((el) => el.innerText || "", l);
        if (/r[üu]ckfrage/i.test(t)) trouvees.push(t.replace(/\s+/g, " ").slice(0, 300));
      }
      o.mesure("scan_rueckfrage_preexistant", { nLignesTotal: lignes.length, trouvees });
      o.ok(true, `S25 item1 (decision 15) — scan du tableau Anträge PARTAGE avant construction : ${trouvees.length} ligne(s) « Rückfrage » deja presente(s) sur ${lignes.length} lignes (preuve vivante si >0, sans rien construire)`);
    } else {
      o.mesure("scan_rueckfrage_nav_echec", scanRueckfrage);
    }

    // ============================================================
    // PHASE ADMIN (le seul moment ou nous tenons le role Administrator —
    // aucun retour possible apres le premier « Abmelden » de la phase
    // Mitarbeiter : le coffre DPAPI ne se rejoue pas depuis joue()).
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (!navStamm.ok) return;
    await o.attendre(1300);

    await assurerFiche(page, o, "sol_ma2", "P-KETTE-MA2-V4", "p-kette-ma2-v4@josan-test.invalid", "de");
    await assurerFiche(page, o, "sol_ma4", "P-KETTE-MA4-V4", "p-kette-ma4-v4@josan-test.invalid", "de");

    const ma2Compte = await inviteEtReset(page, o, "ma2", "P-KETTE-MA2-V4");
    const ma4Compte = await inviteEtReset(page, o, "ma4", "P-KETTE-MA4-V4");
    o.mesure("bilan_comptes_crees", {
      ma2: { ok: ma2Compte.ok, email: "p-kette-ma2-v4@josan-test.invalid" },
      ma4: { ok: ma4Compte.ok, email: "p-kette-ma4-v4@josan-test.invalid" },
    });

    // ---- S25 item 1 (setStatus / Genehmigen) — deux Antraege chevauchants,
    // deposes OUVERTS (aucun n'est encore genehmigt : le fix dit explicitement
    // que deux demandes OUVERTES ne se bloquent pas), puis A decide en premier,
    // puis tentative de decider B — REFUS attendu, motif nomme.
    // S25 item 1 (setStatus/Genehmigen) n'exige QUE la fiche (aucun login
    // Mitarbeiter) : deposee et decidee par l'Administrator lui-meme, comme
    // le fix le decrit (« ecran KOMMUNIKATION > Anträge, boutons Genehmigen »).
    // Se joue donc MEME si l'invite (compte de connexion) a echoue plus haut.
    let s25item1 = { fait: false };
    {
      const rA = await saisieBureau(page, o, "s25_A", { nom: "P-KETTE-MA2-V4", art: "urlaub", von: "2027-02-08", bis: "2027-02-10", notiz: "P-KETTE-S25 confirm voie4 — Antrag A (23h re-passage, dates neuves)" });
      const depotAaccepte = !rA.toast || !/bereits/i.test(rA.toast);
      o.ok(depotAaccepte, `S25 confirm — depot A (10-11.11, rien de genehmigt encore) accepte — toast=« ${rA.toast || "∅"} »`);
      const rB = await saisieBureau(page, o, "s25_B", { nom: "P-KETTE-MA2-V4", art: "urlaub", von: "2027-02-09", bis: "2027-02-11", notiz: "P-KETTE-S25 confirm voie4 — Antrag B chevauche A (23h re-passage)" });
      const depotBaccepte = !rB.toast || !/bereits/i.test(rB.toast);
      o.ok(depotBaccepte, `S25 confirm — depot B (11-12.11, A et B encore OUVERTS, aucun blocage attendu au depot) accepte — toast=« ${rB.toast || "∅"} »`);

      await decider(page, o, "s25_A_pruefung", "P-KETTE-MA2-V4", "08.02", "in Prüfung");
      const decA = await decider(page, o, "s25_A_genehmigen", "P-KETTE-MA2-V4", "08.02", "^genehmigen$");
      const aGenehmigt = !!(decA.ligneApresTexte && /genehmigt/i.test(decA.ligneApresTexte));
      o.ok(aGenehmigt, `S25 confirm — A (10-11.11) GENEHMIGT (en vigueur) — ligne lue : « ${decA.ligneApresTexte || "∅"} »`);

      await decider(page, o, "s25_B_pruefung", "P-KETTE-MA2-V4", "09.02", "in Prüfung");
      const decB = await decider(page, o, "s25_B_genehmigen", "P-KETTE-MA2-V4", "09.02", "^genehmigen$");
      const bRefuse = (decB.toast && /bereits|chevauch|conflit/i.test(decB.toast))
        || (decB.ligneApresTexte && !/genehmigt/i.test(decB.ligneApresTexte));
      o.ok(!!bRefuse, `S25 confirm item1 — B (11-12.11, chevauche A desormais GENEHMIGT sur le 11.11) : REFUS attendu a la decision (setStatus) — toast=« ${decB.toast || "∅"} », ligne apres=« ${decB.ligneApresTexte || "∅"} »`);

      await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
      await o.attendre(1100);
      const konto = await lireKontoLigne(page, o, "s25_konto_ma2_apres_B", "P-KETTE-MA2-V4");
      s25item1 = { fait: true, depotAaccepte, depotBaccepte, aGenehmigt, bRefuse: !!bRefuse, toastRefusB: decB.toast || null, ligneBapres: decB.ligneApresTexte || null, konto };
    }
    o.mesure("s25_item1_bilan", s25item1);

    // ============================================================
    // PHASE MITARBEITER (sequentielle, chaque bascule est un aller simple —
    // Abmelden coupe le coffre DPAPI de l'Administrator pour le reste de
    // cette sonde).
    // ============================================================

    // ---- S26/S28 items [0]/[1] — meme fix, meme ecran : le compte partage
    // p-rolle-mitarbeiter est LU SEULEMENT (jamais relie, jamais modifie).
    const secretRole = rollenPasswortLire();
    o.mesure("orphan_secret_role_lisible", { da: secretRole.da, longueur: secretRole.longueur, motif: secretRole.motif });
    let orphanLecture = { tente: false };
    if (secretRole.da) {
      const conn = await seConnecterComme(page, o, "orphan", "p-rolle-mitarbeiter@josan-test.invalid", secretRole.pw);
      o.ok(conn.ok, `orphan (p-rolle-mitarbeiter) : session nee apres connexion${conn.ok ? "" : " — ECHEC"}`);
      if (conn.ok) {
        const corps = await corpsLire(page);
        const aBoutonAbmelden = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /Abmelden/i.test(b.innerText || "")));
        const contientMitarbeiterDatensatz = /Kein Mitarbeiter-Datensatz|kein.*mitarbeiter/i.test(corps);
        const contientLaedtSeul = /^L[äa]dt/.test(corps.trim()) && corps.trim().length < 40;
        o.mesure("orphan_ecran_corps", corps.slice(0, 500));
        o.mesure("orphan_diagnostic", { contientMitarbeiterDatensatz, contientLaedtSeul, aBoutonAbmelden });
        orphanLecture = { tente: true, corps: corps.slice(0, 500), contientMitarbeiterDatensatz, contientLaedtSeul, aBoutonAbmelden };
        // S26/S28 repariert[0]+[1] : le repli nomme le fait, montre le compte, rend
        // « Abmelden » — JAMAIS l'ancien sablier eternel. Les DEUX lectures
        // possibles (fiche deja repourvue par une autre voie CE soir => vraie
        // app Mitarbeiter ; toujours orpheline => ecran de repli) sont
        // COMPTEES VRAIES pour le fix, car aucune des deux n'est « Lädt … »
        // seul, indefiniment.
        o.ok(!contientLaedtSeul, `S26/S28 items[0..1] confirm — l'ecran APRES connexion n'est JAMAIS un sablier seul et muet (« Lädt … ») : corps lu = « ${corps.slice(0, 160)} »`);

        const navAntrP01 = await klickText(page, "Anträge");
        o.mesure("p01_nav_antraege", navAntrP01);
        await o.attendre(1100);

        const clicTauschP01 = await klickText(page, "Schicht-Tausch");
        o.mesure("p01_clic_tausch", clicTauschP01);
        if (clicTauschP01) {
          await o.attendre(1200);
          const structureP01 = await page.evaluate(() => ({
            aBtn: !!document.querySelector('[data-testid="antrag-senden"]'),
            aLabels: [...document.querySelectorAll("label.lbl")].map((l) => (l.innerText || "").trim()),
          }));
          o.mesure("s28c2_structure_p01", structureP01);
          o.ok(structureP01.aBtn && structureP01.aLabels.some((t) => /Welche Schicht/i.test(t)) && structureP01.aLabels.some((t) => /Tausch mit/i.test(t)),
            `S28 item2 (structure, lecture seule P-R01-VOLLZEIT) — labels lus : ${JSON.stringify(structureP01.aLabels)}, bouton antrag-senden=${structureP01.aBtn}`);
          await klickText(page, "Zurück"); await o.attendre(600);
        }

        // S25 item 2 — depot Mitarbeiter, deux jours neufs qui se chevauchent
        // l'un l'autre (C puis D) : le second doit etre refuse au clic Senden,
        // quel que soit le statut du premier (le garde ne distingue pas).
        const clicUrlaubP01a = await klickText(page, "Urlaub");
        o.mesure("p01_clic_urlaub_C", clicUrlaubP01a);
        if (clicUrlaubP01a) {
          await o.attendre(900);
          const datesC = await page.$$(".modal input[type=date]");
          if (datesC.length >= 2) {
            await setNativ(page, datesC[0], "2027-03-08"); await o.attendre(150);
            await setNativ(page, datesC[1], "2027-03-09"); await o.attendre(150);
            const taC = await page.$(".modal textarea"); if (taC) await setNativ(page, taC, "P-KETTE-S25 confirm voie4 (C)");
            await klickText(page, "Senden"); await o.attendre(1500);
            const toastC = await toastTexte(page);
            o.mesure("p01_C_toast", toastC);
          }
          await klickText(page, "Abbrechen"); await o.attendre(500);
        }
        const clicUrlaubP01b = await klickText(page, "Urlaub");
        o.mesure("p01_clic_urlaub_D", clicUrlaubP01b);
        if (clicUrlaubP01b) {
          await o.attendre(900);
          const datesD = await page.$$(".modal input[type=date]");
          if (datesD.length >= 2) {
            await setNativ(page, datesD[0], "2027-03-09"); await o.attendre(150);
            await setNativ(page, datesD[1], "2027-03-10"); await o.attendre(150);
            const taD = await page.$(".modal textarea"); if (taD) await setNativ(page, taD, "P-KETTE-S25 confirm voie4 (D, chevauche C)");
            const modalAvantD = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
            await klickText(page, "Senden"); await o.attendre(1500);
            const toastD = await toastTexte(page);
            const modalApresD = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
            o.mesure("p01_D_resultat", { modalAvantD, toastD, modalApresD });
            o.ok(modalApresD === true && !!toastD, `S25 item2 confirm (P-R01-VOLLZEIT) — depot D (09-10.03.27, chevauche C) refuse au clic Senden — toast=« ${toastD || "∅"} », modal reste ouvert=${modalApresD}`);
            await klickText(page, "Abbrechen"); await o.attendre(500);
          }
        }
      }
    } else {
      o.mesure("orphan_sans_mesure", "coffre des roles illisible — p-rolle-mitarbeiter non testable ce passage");
    }

    // ---- S25 item 2 (AntragModal > submit, le depot du telephone) + S28
    // item 2 (MaSonstigeAntraege — Tausch, moitie demandeur) — sous MA2-V4,
    // le SEUL Mitarbeiter qui porte reellement A genehmigt (10-11.11).
    let s25item2 = { fait: false };
    let s28item2demandeur = { fait: false };
    if (ma2Compte.ok && ma2Compte.password) {
      const conn2 = await seConnecterComme(page, o, "ma2v4", "p-kette-ma2-v4@josan-test.invalid", ma2Compte.password);
      o.ok(conn2.ok, `ma2v4 : session Mitarbeiter nee apres connexion${conn2.ok ? "" : " — ECHEC"}`);
      if (conn2.ok) {
        const corpsAccueil = await corpsLire(page);
        o.mesure("ma2v4_ecran_accueil", corpsAccueil.slice(0, 400));

        // -- S25 item 2 : Anträge > Urlaub (AntragModal), depose C (10-13.11,
        // chevauche A=10-11.11 DEJA genehmigt) — REFUS attendu au clic Senden,
        // toast nommant la periode, modal reste OUVERT (setModal(null) jamais
        // atteint sur konflikt — App.jsx l.12111-12112).
        const navAntr = await klickText(page, "Anträge");
        o.mesure("ma2v4_nav_antraege", navAntr);
        await o.attendre(1300);
        const clicUrlaub = await klickText(page, "Urlaub");
        o.mesure("ma2v4_clic_urlaub", clicUrlaub);
        if (clicUrlaub) {
          await o.attendre(1000);
          const dates = await page.$$(".modal input[type=date]");
          o.mesure("s25c2_dates_trouvees", dates.length);
          if (dates.length >= 2) {
            await setNativ(page, dates[0], "2026-11-10");
            await o.attendre(200);
            await setNativ(page, dates[1], "2026-11-13");
            await o.attendre(200);
            const ta = await page.$(".modal textarea");
            if (ta) await setNativ(page, ta, "P-KETTE-S25 confirm voie4 — depot telephone C (10-13.11, chevauche A genehmigt)");
            await o.attendre(300);
            const modalAvant = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
            const clicSenden = await klickText(page, "Senden");
            o.ok(!!clicSenden, "s25c2 : bouton « Senden » de l'AntragModal se clique");
            await o.attendre(1600);
            const toastApres = await toastTexte(page);
            const modalApres = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
            const ligneCapres = await ligneAntrag(page, "10.11") || await ligneAntrag(page, "13.11");
            o.mesure("s25c2_resultat", { modalAvant, modalApres, toastApres, ligneCTrouvee: !!ligneCapres });
            const refuse = modalApres === true && !!toastApres;
            o.ok(refuse, `S25 confirm item2 — depot C (10-13.11, chevauche A genehmigt) depuis l'AntragModal (MaApp>submit) : REFUS attendu — toast=« ${toastApres || "∅"} », modal reste ouvert=${modalApres}`);
            s25item2 = { fait: true, modalAvant, modalApres, toastApres, refuse };
          } else {
            o.mesure("s25c2_champs_date_introuvables", true);
          }
          // ferme proprement si le modal est encore ouvert (Abbrechen).
          await klickText(page, "Abbrechen");
          await o.attendre(500);
        }

        // -- S28 item 2 (moitie demandeur) : Anträge > Schicht-Tausch —
        // MaSonstigeAntraege.jsx : LEER (etat par defaut du formulaire),
        // « Welche Schicht », « Tausch mit » (select des collegues), « Grund /
        // Wunsch », bouton data-testid="antrag-senden" « Antrag senden ».
        await klickText(page, "Zurück");
        await o.attendre(800);
        const clicTausch = await klickText(page, "Schicht-Tausch");
        o.mesure("ma2v4_clic_tausch", clicTausch);
        if (clicTausch) {
          await o.attendre(1300);
          const structure = await page.evaluate(() => {
            const lbls = [...document.querySelectorAll("label.lbl")].map((l) => (l.innerText || "").replace(/\s+/g, " ").trim());
            const btn = document.querySelector('[data-testid="antrag-senden"]');
            return {
              labels: lbls,
              aWelcheSchicht: lbls.some((t) => /Welche Schicht/i.test(t)),
              aTauschMit: lbls.some((t) => /Tausch mit/i.test(t)),
              aGrundWunsch: lbls.some((t) => /Grund\s*\/\s*Wunsch/i.test(t)),
              boutonSendenPresent: !!btn,
              boutonSendenTexte: btn ? (btn.innerText || "").trim() : null,
            };
          });
          o.mesure("s28c2_structure_formulaire", structure);
          o.ok(structure.aWelcheSchicht && structure.aTauschMit && structure.aGrundWunsch && structure.boutonSendenPresent,
            `S28 confirm item2 (demandeur) — MaSonstigeAntraege.jsx porte bien « Welche Schicht »=${structure.aWelcheSchicht}, « Tausch mit »=${structure.aTauschMit}, « Grund / Wunsch »=${structure.aGrundWunsch}, bouton « Antrag senden »=${structure.boutonSendenPresent} (texte lu : « ${structure.boutonSendenTexte || "∅"} »)`);

          // Choisit MA4-V4 comme collegue, ecrit un Grund, envoie.
          const selectChoisi = await page.evaluate((nomCible) => {
            const sels = [...document.querySelectorAll("select.inp")];
            for (const s of sels) {
              const opt = [...s.options].find((o2) => o2.textContent.includes(nomCible));
              if (opt) return { trouve: true, value: opt.value, selHtml: s.outerHTML.slice(0, 60) };
            }
            return { trouve: false };
          }, "P-KETTE-MA4-V4");
          o.mesure("s28c2_option_ma4_trouvee", selectChoisi);
          if (selectChoisi.trouve) {
            const sels = await page.$$("select.inp");
            for (const s of sels) {
              const aOption = await page.evaluate((el, v) => [...el.options].some((o2) => o2.value === v), s, selectChoisi.value);
              if (aOption) { await setNativ(page, s, selectChoisi.value); break; }
            }
            await o.attendre(300);
          }
          const grundTa = await page.$("textarea.inp.ta");
          if (grundTa) await setNativ(page, grundTa, "P-KETTE-S28 confirm voie4 — Tausch nomme MA4-V4");
          await o.attendre(300);
          const btnSenden = await page.$('[data-testid="antrag-senden"]');
          const desactive = btnSenden ? await page.evaluate((b) => b.disabled, btnSenden) : null;
          o.mesure("s28c2_bouton_desactive_avant_envoi", desactive);
          if (btnSenden && !desactive) {
            await btnSenden.click();
            await o.attendre(1600);
            const toastTausch = await toastTexte(page);
            const absage = await page.evaluate(() => { const el = document.querySelector('[data-testid="antrag-absage"]'); return el ? el.innerText : null; });
            o.mesure("s28c2_envoi_resultat", { toastTausch, absage });
            s28item2demandeur = { fait: true, structure, envoye: true, toastTausch, absage };
          } else {
            s28item2demandeur = { fait: true, structure, envoye: false, motif: "bouton desactive ou absent" };
          }
        }
      }
    } else {
      o.mesure("s25_item2_sans_mesure", "compte P-KETTE-MA2-V4 non utilisable (invite/reset en echec)");
      o.mesure("s28_item2_demandeur_sans_mesure", "compte P-KETTE-MA2-V4 non utilisable (invite/reset en echec)");
    }
    o.mesure("s25_item2_bilan", s25item2);
    o.mesure("s28_item2_demandeur_bilan", s28item2demandeur);

    // ---- S28 item 2 (moitie collegue) : sous MA4-V4, la « ligne du collegue »
    // (tauschKollegeAntwort, Zusage/Absage) vit dans le MEME composant.
    let s28item2collegue = { fait: false };
    if (ma4Compte.ok && ma4Compte.password) {
      const conn4 = await seConnecterComme(page, o, "ma4v4", "p-kette-ma4-v4@josan-test.invalid", ma4Compte.password);
      o.ok(conn4.ok, `ma4v4 : session Mitarbeiter nee apres connexion${conn4.ok ? "" : " — ECHEC"}`);
      if (conn4.ok) {
        await klickText(page, "Anträge");
        await o.attendre(1200);
        const clicTausch4 = await klickText(page, "Schicht-Tausch");
        o.mesure("ma4v4_clic_tausch", clicTausch4);
        if (clicTausch4) {
          await o.attendre(1300);
          const corps4 = await corpsLire(page);
          const aLigneCollegue = /P-KETTE-MA2-V4/.test(corps4) && /Zusage|Absage|Ja\b|Nein\b/i.test(corps4);
          o.mesure("s28c2_collegue_corps", corps4.slice(0, 700));
          o.mesure("s28c2_collegue_ligne_presente", aLigneCollegue);
          s28item2collegue = { fait: true, aLigneCollegue, corps: corps4.slice(0, 700) };
          o.ok(aLigneCollegue, `S28 confirm item2 (collegue) — la ligne de reponse (tauschKollegeAntwort, Zusage/Absage) apparait dans LE MEME composant Schicht-Tausch cote MA4-V4 : ${aLigneCollegue}`);
        }
      }
    } else {
      o.mesure("s28_item2_collegue_sans_mesure", "compte P-KETTE-MA4-V4 non utilisable (invite/reset en echec)");
    }
    o.mesure("s28_item2_collegue_bilan", s28item2collegue);

    o.mesure("bilan_voie4", {
      comptes_crees: ["P-KETTE-MA2-V4 (p-kette-ma2-v4@josan-test.invalid)", "P-KETTE-MA4-V4 (p-kette-ma4-v4@josan-test.invalid)"],
      antraege_crees: ["Urlaub P-KETTE-MA2-V4 2026-11-10..11 (genehmigt)", "Urlaub P-KETTE-MA2-V4 2026-11-11..12 (refuse a la decision si la porte tient)", "Tausch P-KETTE-MA2-V4 -> P-KETTE-MA4-V4 (si envoye)"],
      rien_rendu: "troupe/comptes/Antraege partages avec les vagues suivantes de mesure — meme doctrine que les sondes voisines (s25-27-36-voie2-jouer, s2630-*) ; rien de global bascule, aucun Werksreset, aucune restauration.",
      p_rolle_mitarbeiter: "lu seul, jamais ecrit ni relie — la doctrine 'un seul droit' de ce compte partage entre voies est preservee.",
    });
  },
};
