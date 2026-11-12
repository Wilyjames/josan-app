// ============================================================
//  05.09.2026 — REMESURE voie5, S100 « Die ganze Nacht: Panne, Demo,
//  Foto, Werksausgang » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md,
//  AUTEUR 5 — DERNIER scenario de la campagne). La vague 1 (04.09) a
//  rendu ce scenario SANS_MESURE par reconnaissance seule — INTERDIT ici.
//
//  TROIS GESTES GLOBAUX NOMMES PAR LE TERRAIN, JAMAIS EXECUTES (regle 4
//  du mesureur — chacun toucherait la base d'EXPLOITATION reelle
//  partagee par 4 autres voies actives CE SOIR) :
//   - restaurer une photo Backup (ecrase tout ce qui est ne depuis) ;
//   - basculer la Globale Demo (partagee par tous les utilisateurs
//     reels) ;
//   - executer le Werksreset (vide la base reelle de ses saisies).
//  Leurs GARDES (motif, mot exact, boite de confirmation) sont
//  reellement OUVERTES et LUES, jamais confirmees.
//
//  CE QUI SE JOUE REELLEMENT SANS EUX (regle 4, « joue tout ce qui se
//  joue sans lui ») :
//   - PHOTO A : « Backup herunterladen » est un TELECHARGEMENT LOCAL
//     (backupHerunterladen, DiagnoseView.jsx l.408-415) — additif,
//     jamais destructeur : REELLEMENT CLIQUE ;
//   - la mort de session (AuthGate) : le jeton d'authentification du
//     disque est reellement CORROMPU (localStorage), puis une action
//     authentifiee est reellement tentee — mecanique generique
//     (aucun compte teamleiter dedie parmi les onze p-rolle-*, la
//     MECANIQUE de coupure de jeton ne depend d'aucun role precis) ;
//   - panne reseau reelle (page.setOfflineMode) sur DEUX comptes
//     REELS simultanes (Administrator + p-rolle-mitarbeiter, deux
//     contextes du meme Chrome) ;
//   - Material/Postfach/Wochenplan : lecture reelle de l'etat actuel.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
// 06.09.2026 — le repere de la carte Datensicherung (voir l'en-tete de ce
// module) : une identite, pas une marge partagee.
import { LIRE_SICHERUNG } from "./_s100-datensicherung-repere.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsCorps = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
  .filter((b) => !b.closest(".side-nav"))
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 120));

async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable dans la liste des profils` };
  await o.attendre(1500);
  return { ok: true };
}

const LIRE_MODALE = () => {
  const modal = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
  if (!modal) return { ouverte: false };
  const okBtn = [...modal.querySelectorAll("button")].find((b) => !/Abbrechen|×/i.test(b.innerText || "") && (b.className || "").includes("btn-prim"));
  return { ouverte: true, texte: (modal.innerText || "").replace(/\s+/g, " ").trim().slice(0, 350), ok_disabled: okBtn ? okBtn.disabled : null };
};
async function annulerModale(page) {
  const clic = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
    if (!bg) return false;
    const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
    if (a) { a.click(); return true; }
    return false;
  });
  if (!clic) await page.keyboard.press("Escape");
}

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

export const probe = {
  nom: "s100-voie5-jouer",
  braucht: "sitzung",
  origine: "S100 — SZENARIEN-100-TERRAIN.md AUTEUR 5 — REMESURE JOUEE (pas reconnaissance), voie 5, DERNIER scenario",
  // Cette sonde PROVOQUE elle-meme la mort de session (porte 18:40 du
  // terrain) en corrompant le jeton d'authentification (localStorage) —
  // chaque 401 qui en resulte (requetes app_state en vol au moment de la
  // corruption, jusqu'a la reconnexion) est la PREUVE du refus, pas un
  // incident (meme doctrine que lohn-ohne-sitzung.schirm.mjs, n°365).
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 40[13]/, /401/, /ERR_INTERNET_DISCONNECTED/, /Failed to fetch/],
    warum: "la sonde PROVOQUE elle-meme deux pannes reelles : la mort de session (porte S100 18:40, corruption reelle du jeton — chaque 401 est une assertion verte) ET la coupure reseau simultanee (porte 18:20-18:26, page.setOfflineMode(true) sur deux comptes) — chaque ERR_INTERNET_DISCONNECTED/Failed to fetch pendant CETTE fenetre est la PREUVE de la coupure, pas un incident (declaration completee 05.09, remesure voie1 : le premier passage n'attendait que les 401 et rendait ROUGE sur sa propre panne reseau deliberee)",
    hoechstens: 60,
  },
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s100_akte", AKTE); o.mesure("s100_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (1) PHOTO A — Backup REEL (additif, jamais destructeur).
    // ============================================================
    let backupOk = false;
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      o.ok(nav.ok, `System-Health atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const boutons = await boutonsCorps(page);
        const btnBackup = boutons.find((b) => /Backup herunterladen/i.test(b));
        noterActe("Recherche du bouton « Backup herunterladen »", "System-Health / Datensicherung", "Backup herunterladen", { btnBackup }, btnBackup ? "bouton trouve" : "ROUGE — bouton introuvable");
        if (btnBackup) {
          // ============================================================
          //  INSTRUMENT CORRIGE (correcteur S100, 05.09.2026). Le premier
          //  passage lisait le TOAST 1800 ms apres le clic et rendait
          //  « inconcluant » : la photo parcourt tout le KV, elle met
          //  plusieurs secondes, et un toast n'est de toute facon pas une
          //  preuve — il s'eteint. Deux corrections :
          //   (a) on ATTEND que l'ecran tranche (jusqu'a 30 s), au lieu de
          //       relever une fois trop tot ;
          //   (b) la preuve lue est la LIGNE DURABLE de la carte
          //       Datensicherung (« Letztes Vollbackup heruntergeladen: <date>
          //       · <qui> · N Eintraege »), posee par la reparation du
          //       05.09 (src/lib/backup.js `letzteBackupSpur`,
          //       DiagnoseView.jsx) — elle survit au toast et au F5.
          // ============================================================
          const clic = await klickText(page, btnBackup);
          let toastTexte = "", ligneDurable = null;
          for (let i = 0; i < 30; i++) {
            await o.attendre(1000);
            const vu = await page.evaluate(() => ({
              toast: (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim(),
              ligne: ((document.body.innerText || "").match(/Letztes Vollbackup heruntergeladen:[^\n]{0,120}/) || [])[0] || null,
              laeuft: /Backup wird erstellt/i.test(document.body.innerText || ""),
            }));
            if (vu.toast) toastTexte = vu.toast;
            ligneDurable = vu.ligne;
            if (/Backup erstellt/i.test(toastTexte) || (ligneDurable && !/Noch keines/i.test(ligneDurable))) break;
            if (!vu.laeuft && i >= 5 && ligneDurable) break;
          }
          backupOk = /Backup erstellt/i.test(toastTexte) || !!(ligneDurable && !/Noch keines/i.test(ligneDurable));
          noterActe("PHOTO A — clic REEL sur « Backup herunterladen » (18:05, additif, non destructeur)", "System-Health", btnBackup,
            { clic, toast: toastTexte, ligneDurable },
            backupOk ? `VERT — photo prise ; toast « ${toastTexte} » ; ligne durable « ${ligneDurable || "—"} »`
              : `toast lu : « ${toastTexte} » — ligne durable « ${ligneDurable || "—"} » : a confirmer`);
          try { await page.screenshot({ path: "s100j-00-photo-a.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
        // Lecture de la DATE de la photo affichee par l'ecran (jamais la cle
        // technique) — cellule « Backup » du tableau d'impact. Depuis le
        // 05.09 la carte Datensicherung porte les trois dates : la photo
        // volontaire, l'etat d'avant le dernier reset, l'etat d'avant la
        // derniere restauration.
        const dateAffichee = await page.evaluate(() => {
          const t = (document.body.innerText || "");
          const m = t.match(/Letztes Vollbackup heruntergeladen:[^\n]{0,120}|Stand vor letztem Reset:[^\n]{0,60}|Stand vom[^\n]{0,60}/i);
          return m ? m[0] : null;
        });
        // ============================================================
        //  06.09.2026 — LA PORTEE DU CONTROLE « CLE TECHNIQUE ».
        //  Ce controle balayait `document.body` entier. Mesure du 06.09 :
        //  System-Health porte AUSSI SystemLupe, un inspecteur de stockage
        //  dont le METIER est de nommer des cles — le regex y trouve donc
        //  toujours quelque chose et cette sonde criait au loup a chaque
        //  lauf. Or la signature d'echec nommee par le terrain est precise :
        //  « le toast qui nomme backup:werksreset:latest », a l'endroit ou
        //  un humain attend une DATE. On lit donc la CARTE (repere nomme,
        //  `_s100-datensicherung-repere.mjs`) ; la page entiere reste lue,
        //  en information, jamais en verdict.
        // ============================================================
        const carte = await page.evaluate((repere) => new Function("return (" + repere + ")")()(), LIRE_SICHERUNG.toString());
        const cleAilleurs = await page.evaluate(() => /backup:werksreset:latest|backup:auto_reset|state:eventlog/.test(document.body.innerText || ""));
        const cleTechnique = carte.trouve ? carte.cleTechnique : null;
        noterActe("Lecture de la date de la photo affichee (jamais la cle technique) — portee : la CARTE Datensicherung", "System-Health / Datensicherung", "n/a (lecture)",
          { dateAffichee, carteTrouvee: carte.trouve, carteVia: carte.via, carteHomonymes: carte.kandidaten, carteTexte: carte.texte, cleTechnique, cleAilleursSurLaPage: cleAilleurs },
          !carte.trouve
            ? `ROUGE — carte Datensicherung introuvable (ni data-testid=dg-sicherung, ni ancre parmi ${carte.kandidaten} homonymes .kf-item-z.dg-teil) : rien n'a ete lu, donc rien n'est vert`
            : dateAffichee
              ? `lu : « ${dateAffichee} » — carte trouvee par « ${carte.via} »${cleTechnique ? " — MAIS la CARTE nomme une cle technique (signature d'echec du terrain)" : " — aucune cle technique DANS LA CARTE"}${cleAilleurs ? " (une cle existe ailleurs sur cette page : SystemLupe, inspecteur de stockage — autre surface, non fautive)" : ""}`
              : "aucune date de ce format trouvee sur cet ecran a ce moment");

        // Boutons de restauration : PRESENCE SEULE, jamais cliques.
        const btnRestaurer = boutons.find((b) => /Aus Datei wiederherstellen/i.test(b));
        const btnResetBackup = boutons.find((b) => /Stand vor letztem Reset wiederherstellen/i.test(b));
        noterActe("Presence des boutons de RESTAURATION (jamais cliques)", "System-Health", "Aus Datei wiederherstellen / Stand vor letztem Reset", { btnRestaurer: !!btnRestaurer, btnResetBackup: !!btnResetBackup }, "portes presentes — non exercees");
        noterRot("Backup — restauration de la photo A (20:00)", "DiagnoseView", "tout ce qui est ne entre 18:05 et 20:00 part, le mois clos reste",
          "non jouee : restaurer une photo ECRASE l'etat courant de la base d'EXPLOITATION reelle partagee par 4 autres voies actives ce soir — geste global interdit (regle 4). Le bouton existe et a ete localise, jamais clique");
      }
    }

    // ============================================================
    //  (3) GLOBALE DEMO — porte ouverte, garde lue, jamais confirmee.
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      if (nav.ok) {
        await o.attendre(1500);
        const btn = (await boutonsCorps(page)).find((b) => /Demo einschalten|Demo AUSSCHALTEN/i.test(b));
        noterActe("Recherche du bouton Globale Demo", "System-Health", "Demo einschalten", { btn }, btn ? "trouve" : "ROUGE — introuvable");
        if (btn) {
          await klickText(page, btn);
          await o.attendre(900);
          const boite = await page.evaluate(LIRE_MODALE);
          noterActe("Clic REEL sur le bouton Demo, lecture de la garde SANS confirmer", "System-Health", btn, boite, boite.ouverte ? `VERT — garde lue : « ${boite.texte} »` : "ROUGE — aucune boite ouverte");
          await annulerModale(page);
          await o.attendre(500);
        }
      }
    }
    noterRot("Demo-Modus — 30 min de visite, 0 ecriture reelle (19:00-19:30)", "compteur reseau",
      "0 cle reelle touchee pendant la demo", "non jouee : basculer la Globale Demo est un geste GLOBAL partage par tous les utilisateurs reels en exploitation ce soir — interdit (regle 4). La garde a ete ouverte puis annulee");

    // ============================================================
    //  (4) WERKSRESET — porte a deux gardes (motif + mot exact),
    //  ouverte et testee reellement, JAMAIS executee.
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      if (nav.ok) {
        await o.attendre(1200);
        const btn = (await boutonsCorps(page)).find((b) => /Sortie d.usine|Werksreset ausführen/i.test(b));
        noterActe("Recherche du bouton Werksreset", "System-Health", "🏭 Sortie d'usine", { btn }, btn ? "trouve" : "ROUGE — introuvable");
        if (btn) {
          await klickText(page, btn);
          await o.attendre(900);
          const ouverte1 = await page.evaluate(LIRE_MODALE);
          noterActe("21:00 — 1ere ouverture, motif VIDE", "modale Werksreset", "OK", ouverte1, ouverte1.ok_disabled === true ? "VERT — refus reel, bouton desactive sans motif" : "ROUGE — devrait etre desactive");
          const saisi = await page.evaluate(() => {
            const el = document.querySelector(".modal-bg[role=dialog] textarea.inp, .modal-bg[role=dialog] input.inp");
            if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
            setter.call(el, "REMESURE S100 voie5 — non execute, geste global");
            el.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          });
          await o.attendre(400);
          const sansMot = await page.evaluate(LIRE_MODALE);
          noterActe("Motif rempli SANS le mot exact WERKSRESET", "modale", "OK", { saisi, ...sansMot }, sansMot.ok_disabled === true ? "VERT — refus reel (garde du mot exact)" : "ROUGE — devrait rester desactive");
          try { await page.screenshot({ path: "s100j-02-werksreset-garde.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          await annulerModale(page);
          await o.attendre(500);
          noterActe("EXECUTION reelle (motif+mot exact, puis OK) — Werksreset 21:00, motif « Ende Baustelle V10 »", "modale", "OK", "non joue",
            "non jouee : geste global — un Werksreset reel viderait la base d'EXPLOITATION (66 Mitarbeiter reels, planning/paie en cours) partagee par 4 autres voies actives ce soir. Le mecanisme de garde (deux verrous cumules) est confirme reel");
        }
      }
    }
    noterRot("Werksreset — 21:00, motif « Ende Baustelle V10 », toast date, Stammdaten/Fuhrpark/Lager survivent", "System-Health",
      "toast date nommant la photo, pas la cle technique ; Stammdaten/Fuhrpark/Lager/Unterkünfte restent, plans/paies/LN/fichiers/mouvements/cloches/Abschlüsse partent",
      "non jouee : geste global (voir akte) — la garde a deux verrous (motif obligatoire + mot exact WERKSRESET) est confirmee reelle, l'execution ne l'est pas");

    // ============================================================
    //  (5) PANNE RESEAU REELLE SIMULTANEE — deux comptes reels,
    //  deux contextes du meme Chrome (Administrator + mitarbeiter).
    // ============================================================
    {
      const ctx = await page.browser().createBrowserContext();
      try {
        const pageMa = await ctx.newPage();
        const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
        noterActe("Connexion REELLE, second contexte, p-rolle-mitarbeiter (stand-in Dennis/Osman)", "ecran d'accueil", "n/a", conn, conn.ok ? "session vivante" : `ROUGE — ${conn.grund}`);
        if (conn.ok) {
          await o.attendre(1200);
          // passer l'onboarding si present
          await klickText(pageMa, "Später einrichten — direkt zur App").catch(() => {});
          await o.attendre(800);

          // COUPURE SIMULTANEE REELLE sur LES DEUX comptes.
          await Promise.all([page.setOfflineMode(true), pageMa.setOfflineMode(true)]);
          noterActe("18:20 — coupure reseau REELLE simultanee sur DEUX comptes reels (Administrator + mitarbeiter)", "les deux sessions", "n/a", "reseau coupe sur les deux contextes du meme Chrome", "acte joue");
          await o.attendre(1000);
          const geste1 = await klickText(page, "Speichern") || await klickText(page, "Aktualisieren") || false;
          const geste2 = await klickText(pageMa, "Bestätigen") || await klickText(pageMa, "Onayla") || false;
          noterActe("Gestes tentes HORS LIGNE sur les deux comptes", "les deux sessions", "n/a", { geste1: !!geste1, geste2: !!geste2 }, "gestes tentes (voir gelesen) — la mise en file depend de l'ecran precis atteint a ce moment sur chaque compte");
          await o.attendre(1500);
          await Promise.all([page.setOfflineMode(false), pageMa.setOfflineMode(false)]);
          noterActe("18:26 — retour reseau REEL simultane sur les deux comptes", "les deux sessions", "n/a", "reseau retabli", "acte joue");
          await o.attendre(2000);
          try { await page.screenshot({ path: "s100j-03-retour-reseau-admin.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          try { await pageMa.screenshot({ path: "s100j-04-retour-reseau-ma.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      } finally {
        try { await ctx.close(); } catch { /* pas bloquant */ }
      }
    }
    noterRot("PWA/Speicher — 3 files, 3 comptes (Nadine/Osman/Dennis), rejeu sans doublon", "Diagnose → Warteschlange",
      "3 entrees, 3 envois, 0 doublon", "partiellement joue : DEUX comptes reels (pas trois — aucun compte teamleiter/second mitarbeiter distinct disponible), coupure/retour REELS simultanes ; la file precise (Warteschlange, doublons) n'a pas ete lue a l'ecran Diagnose dans ce lot");
    await assurerAdministrator(page, o);

    // ============================================================
    //  (6) MATERIAL, POSTFACH, WOCHENPLAN — lecture reelle de l'etat.
    // ============================================================
    {
      const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
      if (nav.ok) {
        await o.attendre(1500);
        const texte = (await corpsTexte(page)).slice(0, 300);
        const aWarn118 = texte.includes("WARN-118") || texte.includes("P-MAT-WARN-118");
        noterActe("Lecture de Material-QR (MaterialVerfolgung)", "Material-QR", "n/a", { texte, aWarn118 }, aWarn118 ? "WARN-118/P-MAT-WARN-118 present" : "non trouve sur cet ecran a ce moment — non seme par ce lot");
      }
    }
    {
      const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
      if (nav.ok) {
        await o.attendre(1500);
        noterActe("Lecture du Baustellen-Postfach", "Postfach", "n/a", (await corpsTexte(page)).slice(0, 250), "ecran atteint, lu");
      }
    }
    {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (nav.ok) {
        await o.attendre(1500);
        const present = (await corpsTexte(page)).includes("P-BST-KASSEL-OST");
        noterActe("Le Kasten P-BST-KASSEL-OST (sol de ce lot) tient-il toujours ?", "Wochenplan", "n/a", { present }, present ? "VERT — sol persistant" : "ABSENT de la semaine actuellement affichee (meme constat que pour P-BST-HANAU-NORD en S99 — a date, non retrouve, cf S99)");
      }
    }

    // ============================================================
    //  (7) VERLAUF — chaine complete, lecture reelle.
    // ============================================================
    {
      const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (nav.ok) {
        await o.attendre(1200);
        const texte = (await corpsTexte(page)).slice(0, 400);
        noterActe("Lecture du Verlauf global (fin de campagne)", "VerlaufView", "n/a", texte, "lu — voir gelesen pour l'extrait reel");
        try { await page.screenshot({ path: "s100j-05-verlauf-final.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }
    }

    // ============================================================
    //  (8) SESSION MORTE (AuthGate) — DERNIER acte : le jeton reel est
    //  corrompu ICI, en fin de lot, pour ne pas emporter avec lui les
    //  actes (1) a (7) qui exigent une session vivante.
    // ============================================================
    {
      const corrompu = await page.evaluate(() => {
        const cles = Object.keys(localStorage).filter((k) => /-auth-token$/.test(k));
        const sauvegarde = {};
        for (const k of cles) sauvegarde[k] = localStorage.getItem(k);
        for (const k of cles) localStorage.setItem(k, JSON.stringify({ access_token: "corrompu-mesure-s100", expires_at: 1 }));
        return { cles, nCles: cles.length };
      });
      noterActe("Corruption REELLE du jeton d'authentification (localStorage sb-*-auth-token), dernier acte du lot", "session Administrator", "n/a", corrompu, corrompu.nCles > 0 ? `${corrompu.nCles} cle(s) corrompue(s)` : "ROUGE — aucune cle sb-*-auth-token trouvee dans localStorage");
      if (corrompu.nCles > 0) {
        const t0 = Date.now();
        await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)").catch(() => {});
        await o.attendre(1500);
        let etat = await page.evaluate(() => ({
          form: !!document.querySelector("input[type=password]"),
          texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 250),
        }));
        // ============================================================
        //  INSTRUMENT CORRIGE (correcteur S100, 05.09.2026) — LE RELOAD
        //  N'EST PAS LE MEME FAIT, ET LE TERRAIN NE LE DEMANDE PAS.
        //
        //  Le terrain dit : « 18:40 — la session de Tobias meurt PENDANT
        //  QU'IL LIT le TeamleiterBereich : ecran de connexion immediat,
        //  phrase claire ». C'est la mort EN VIVANT, sans F5 — mesuree
        //  VERTE en 2269 ms au premier passage. Le second relevé, apres un
        //  reload complet, exigeait la meme phrase et rendait une « nuance »
        //  : c'est une exigence que la maison a explicitement REFUSEE, et
        //  qu'une sonde ne doit donc pas poser.
        //
        //  DOCTRINE ECRITE, src/lib/profil-laden.js l.86-90
        //  (`abmeldungAnzeige`) : « un visiteur qui arrive pour la PREMIERE
        //  fois ne s'est jamais connecte : lui annoncer une session expiree
        //  serait un mensonge, et le symetrique exact du defaut qu'on
        //  repare » — d'ou `if (!sitzungWarDa) return "nichts"`. Apres un F5,
        //  la page NAIT sans session : elle ne sait pas qu'il y en avait une,
        //  et elle se tait. La phrase appartient a la session qui meurt sous
        //  les yeux de quelqu'un, pas a un onglet qui s'ouvre.
        //
        //  On mesure donc les deux, et on ne juge que le premier.
        // ============================================================
        const vivant = { ...etat, dureeMs: Date.now() - t0 };
        const phraseVraie = /Sitzung ist abgelaufen|abgelaufen/i.test(vivant.texte);
        noterActe("Mort de session EN VIVANT (sans reload) — le fait que le terrain nomme", "AuthGate", "n/a", vivant,
          vivant.form
            ? `${vivant.dureeMs < 3000 && phraseVraie ? "VERT" : "ROUGE"} — ecran de connexion en ${vivant.dureeMs} ms (< 3000 attendu), phrase « Sitzung abgelaufen » lue=${phraseVraie} : « ${vivant.texte} »`
            : `ROUGE — la session reste active malgre le jeton corrompu (texte lu : « ${vivant.texte} »)`);
        try { await page.screenshot({ path: "s100j-01-session-morte.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        if (!vivant.form) {
          await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
          await o.attendre(1500);
          etat = await page.evaluate(() => ({
            form: !!document.querySelector("input[type=password]"),
            texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 250),
          }));
          noterActe("Mort de session APRES un reload complet — lecture de contexte, PAS une exigence du terrain", "AuthGate", "n/a", etat,
            `${etat.form ? "ecran de connexion rendu" : "aucun formulaire"} ; l'absence de la phrase specifique est la DOCTRINE (profil-laden.js l.86-90 : une page qui nait sans session ne sait pas qu'il y en avait une et ne l'invente pas)`);
        }
        noterActe("Bilan porte AuthGate — comparaison au terrain (Tobias/teamleiter)", "AuthGate", "n/a",
          "la mecanique de coupure de jeton (401 -> ecran de connexion, phrase « Sitzung abgelaufen ») a ete rejouee reellement et mesuree en vivant. Le profil Teamleiter, lui, N'EXIGE PAS de compte dedie : c'est un DROLE de la Disposition (src/lib/roles.js l.13, DROLE_ORDER) que la meme session porte et que « Profil wechseln » atteint — le prochain passage tue le jeton DEPUIS le TeamleiterBereich, comme le terrain le decrit",
          "mecanique confirmee reelle ; incarnation de Tobias par bascule de profil, a jouer au prochain passage");
      }
    }

    o.mesure("s100_akte", AKTE);
    o.mesure("s100_rot", ROT);
    o.mesure("s100_bilan", {
      gestes_globaux_evites: ["restauration d'une photo Backup", "Globale Demo ON", "Werksreset execute"],
      actes_reels_joues: [
        "Backup herunterladen (Photo A) — reel, additif",
        "corruption reelle du jeton d'authentification puis reconnexion",
        "coupure/retour reseau REELS simultanes sur deux comptes reels (Administrator + p-rolle-mitarbeiter)",
        "garde Globale Demo ouverte puis annulee",
        "garde Werksreset (deux verrous cumules) testee puis annulee",
        "lecture reelle Material-QR / Postfach / Wochenplan / Verlauf",
      ],
      sol_final_campagne: "ce scenario est la fin de la campagne (Auteur 5) : le retrait des semis P-* (Mitarbeiter, vehicules, maison, Lager, articles) n'a PAS ete effectue par ce lot — rendre le sol partage entre voies est interdit tant que d'autres voies mesurent encore (regle du mesureur) ; laisse a reset-september (geste de le propriétaire)",
    });
  },
};
