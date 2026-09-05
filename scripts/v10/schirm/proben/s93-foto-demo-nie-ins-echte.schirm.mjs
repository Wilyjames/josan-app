// ============================================================
//  05.09.2026 — S93 « Kein Foto der Demo kommt je ins Echte »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le scenario
//  demande d'allumer la Demo globale, d'y prendre une photo, de l'eteindre,
//  puis de tenter une restauration DEMO -> REEL. Basculer la Demo globale
//  est un INTERRUPTEUR PARTAGE : il change ce que rendent TOUTES les
//  sessions de la maison (bandeau DEMO, source de donnees), et cette phase
//  fait tourner QUATRE AUTRES voies de mesure EN MEME TEMPS sur la MEME
//  base de production. Le cadre SCHIRM interdit deja a une sonde de SEMER
//  ou de DETRUIRE (voir a9-r26-systemhealth-oeil.schirm.mjs) ; un Werksreset
//  y est nomme « la destruction meme » et reste sans_mesure. Le meme
//  raisonnement s'applique ICI a la Demo globale et a la restauration reelle :
//  ce sont des ecritures NON prefixees sur la base d'EXPLOITATION, interdites
//  au mesureur par sa propre feuille de route. La partie « bascule Demo » du
//  terrain reste donc SANS_MESURE, deleguee a la couche machine deja bancee
//  (src/modules/demo/__tests__/*, backup.test.js).
//
//  CE QUI RESTE, ET QUI SE MESURE EN VRAI, A L'ECRAN, SANS RIEN DETRUIRE :
//   (1) « il prend une photo du reel » (10:15) — backupHerunterladen() est
//       un GET pur (aucune ecriture), le geste legitime du master. On le
//       joue et on lit le toast + le nom de fichier date.
//   (2) « il essaie de restaurer un fichier abime : keys remplace par une
//       chaine » (10:20) — backupPruefen() est une fonction PURE appelee
//       AVANT toute confirmation et AVANT tout appel a backupWiederherstellen
//       (DiagnoseView.jsx l.405-421) : le refus se lit dans un toast, la
//       porte de confirmation ne s'ouvre JAMAIS, rien n'est ecrit. On le
//       prouve avec un fichier corrompu construit ici (jamais une photo
//       reelle de l'app).
//   (3) « il essaie de restaurer une photo vide » (10:25) — meme porte pure,
//       meme securite : un backup bien forme mais dont keys={} pese 0 et se
//       fait refuser avant toute confirmation.
//   (4) la meme porte refuse une photo estampillee welt:"demo" tant que le
//       monde courant n'est pas la demo (Q43) — teste avec un troisieme
//       fichier synthetique, meme innocuite : aucune vraie session Demo
//       n'a besoin d'exister pour verifier CE refus-la.
//  Les trois essais utilisent des fichiers CONSTRUITS ici, jamais une photo
//  reelle de l'app : aucun ne peut, par construction, passer la porte.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

// Fichiers SYNTHETIQUES construits par le mesureur (jamais une photo reelle
// de l'app) — voir l'en-tete : ils testent backupPruefen(), une fonction
// pure appelee AVANT toute confirmation, donc AVANT toute ecriture.
const SCRATCH = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad";
const F_CORROMPU = `${SCRATCH}/backup-corrupt-keys.json`;
const F_VIDE = `${SCRATCH}/backup-empty.json`;
const F_DEMO = `${SCRATCH}/backup-demo-welt.json`;

const LIRE_DERNIER_TOAST = () => {
  const ts = [...document.querySelectorAll(".toasts .toast")];
  const d = ts[ts.length - 1];
  return d ? { texte: (d.innerText || "").trim(), classe: d.className } : null;
};

const CHERCHE_BOUTONS_BACKUP = () => {
  const btns = [...document.querySelectorAll("button, label.btn-ghost")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim());
  return {
    telecharger: btns.some((t) => /Backup herunterladen/i.test(t)),
    restaurer: btns.some((t) => /Aus Datei wiederherstellen/i.test(t)),
    input_present: !!document.querySelector('input[type=file][accept*="json"]'),
  };
};

const MODAL_OUVERTE = () => !!document.querySelector(".modal-bg[role=dialog]");

// 05.09 (voie 1, passage de confirmation) : la base d'EXPLOITATION est
// desormais plus chargee (quatre autres voies sement/lisent EN MEME TEMPS,
// 84->92+ entrees) — un o.attendre(1200) fixe pouvait lire le toast de
// l'ACTE PRECEDENT (encore affiche) au lieu du toast de l'acte courant,
// decalant chaque lecture d'un cran. On attend desormais que le toast
// CORRESPONDE au motif attendu de l'acte courant, jusqu'a 10 s, au lieu
// d'un simple delai fixe — c'est un durcissement de la SONDE, pas de l'app.
async function attendreToastCorrespondant(page, o, regex, tentatives = 20, intervalleMs = 500) {
  let dernier = null;
  for (let i = 0; i < tentatives; i++) {
    await o.attendre(intervalleMs);
    dernier = await page.evaluate(LIRE_DERNIER_TOAST);
    if (dernier && regex.test(dernier.texte)) return dernier;
  }
  return dernier;
}

export const probe = {
  nom: "s93-foto-demo-nie-ins-echte",
  braucht: "sitzung",
  origine: "S93 — SZENARIEN-100-TERRAIN.md : Kein Foto der Demo kommt je ins Echte (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // Repli independant de la langue — voir s92-parallelmonde-besucher.schirm.mjs
    // (la tuile du master porte toujours la couronne 👑, le libelle textuel varie).
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    // Reglage de compte, pas de session — voir s92-parallelmonde-besucher.schirm.mjs.
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s93_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    o.ok(await assurerAdministrator(page, o), "le role master est actif (DiagnoseView, DATENSICHERUNG, n'existent que pour lui)");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s93_navigation", nav);
    o.ok(nav.ok, `l'ecran « System-Health » (DiagnoseView) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    // Porte de la Demo globale : PRESENTE et OFF (le monde reel est propre
    // au moment de cette mesure — aucune Demo laissee allumee par ailleurs).
    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
      .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
    const demoOn = boutons.some((t) => /Demo einschalten/i.test(t));
    const demoOff = boutons.some((t) => /Demo AUSSCHALTEN/i.test(t));
    o.mesure("s93_bouton_demo", { demoOn, demoOff, boutons_lus: boutons.slice(0, 30) });
    o.ok(demoOn || demoOff, `la porte « Globale Demo » existe sur System-Health (${demoOn ? "actuellement OFF" : demoOff ? "actuellement ON — anormal en dehors d'une campagne demo" : "etat illisible"})`);
    if (demoOff) o.mesure("s93_demo_deja_allumee_ATTENTION", "la Demo globale semble deja active — cette sonde ne l'a pas allumee elle-meme ; le geste (bascule) reste hors du cadre SCHIRM (destructeur/partage), voir en-tete.");

    const btnsBackup = await page.evaluate(CHERCHE_BOUTONS_BACKUP);
    o.mesure("s93_portes_backup", btnsBackup);
    o.ok(btnsBackup.telecharger && btnsBackup.restaurer && btnsBackup.input_present,
      `les trois portes de DATENSICHERUNG existent (telecharger=${btnsBackup.telecharger}, restaurer=${btnsBackup.restaurer}, input=${btnsBackup.input_present})`);
    if (!btnsBackup.telecharger || !btnsBackup.restaurer || !btnsBackup.input_present) return;

    await page.screenshot({ path: "s93-01-diagnose-datensicherung.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- Acte (1) : la VRAIE photo du reel (10:15) — un GET pur, non destructeur
    // (backupHerunterladen ne fait qu'un Blob local, aucune requete reseau).
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => /Backup herunterladen/i.test(e.innerText || ""));
      if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
    });
    // sammleBackup() lit TOUTES les cles BACKUP_KEYS sur la base d'exploitation
    // reelle (le build local parle a la MEME base) — plus lent qu'un clic
    // ordinaire ; on patiente large avant de conclure a un echec muet.
    // 05.09 (voie 1, passage de confirmation) : DiagnoseView.jsx l.427-436
    // (note S100 du meme jour) affirme que « LE TOAST N'EST PAS UNE PREUVE :
    // il s'eteint » — mesure a 1,8 s apres le clic. La preuve DURABLE est la
    // ligne de la carte « 💾 Letztes Vollbackup heruntergeladen » (relue via
    // letzteBackupSpur() juste apres le geste, l.1010) : on lit LES DEUX,
    // le toast en best-effort (il peut deja avoir disparu, ce n'est plus un
    // echec en soi) et la ligne durable comme preuve principale de l'acte.
    let toastDl = null;
    for (let i = 0; i < 10 && !toastDl; i++) { await o.attendre(300); toastDl = await page.evaluate(LIRE_DERNIER_TOAST); }
    let ligneDurable = null;
    for (let i = 0; i < 20 && !(ligneDurable && ligneDurable.trouve); i++) {
      await o.attendre(500);
      ligneDurable = await page.evaluate(() => {
        const el = [...document.querySelectorAll("span")].find((s) => /Letztes Vollbackup heruntergeladen/i.test(s.innerText || ""));
        return el ? { trouve: true, texte: (el.innerText || "").replace(/\s+/g, " ").trim() } : { trouve: false };
      });
    }
    o.mesure("s93_acte1_backup_reel", { toastDl, ligneDurable });
    const preuveActe1 = !!(toastDl && /Backup erstellt/i.test(toastDl.texte)) || !!(ligneDurable && ligneDurable.trouve && /Einträge/i.test(ligneDurable.texte) && !/Noch keines/i.test(ligneDurable.texte));
    o.ok(preuveActe1, `acte (1) 10:15 — Backup du reel pris : toast=${JSON.stringify(toastDl)} ; ligne durable de la carte (S100, preuve qui ne s'eteint pas) = ${JSON.stringify(ligneDurable)}`);

    // ---- Acte (2) : fichier ABIME — keys remplace par une chaine (10:20).
    const inputSel = 'input[type=file][accept*="json"]';
    const input2 = await page.$(inputSel);
    await input2.uploadFile(F_CORROMPU);
    const toast2 = await attendreToastCorrespondant(page, o, /Backup ohne Daten|falsche Form/i);
    const modal2 = await page.evaluate(MODAL_OUVERTE);
    o.mesure("s93_acte2_fichier_abime", { toast: toast2, modale_confirmation_ouverte: modal2 });
    o.ok(!modal2, "acte (2) 10:20 — le fichier abime (keys=chaine) n'ouvre JAMAIS la boite de confirmation « Backup wiederherstellen? » : refus AVANT tout geste");
    o.ok(!!(toast2 && /err/i.test(toast2.classe) && /Backup ohne Daten|falsche Form/i.test(toast2.texte)),
      `acte (2) — le refus est LU et NOMME (pas un echec muet) : ${JSON.stringify(toast2)}`);

    // ---- Acte (3) : photo VIDE (10:25) — « la plus pleine reste », mesure sur le CONTENU.
    const input3 = await page.$(inputSel);
    await input3.uploadFile(F_VIDE);
    const toast3 = await attendreToastCorrespondant(page, o, /LEER/i);
    const modal3 = await page.evaluate(MODAL_OUVERTE);
    o.mesure("s93_acte3_photo_vide", { toast: toast3, modale_confirmation_ouverte: modal3 });
    o.ok(!modal3, "acte (3) 10:25 — la photo vide (keys={}) n'ouvre JAMAIS la boite de confirmation : refus AVANT tout geste");
    o.ok(!!(toast3 && /err/i.test(toast3.classe) && /LEER/i.test(toast3.texte)),
      `acte (3) — le refus nomme « LEER », jamais un compte de cles : ${JSON.stringify(toast3)}`);

    // ---- Bord supplementaire : photo estampillee welt:"demo" restauree dans le reel — refus (Q43).
    const input4 = await page.$(inputSel);
    await input4.uploadFile(F_DEMO);
    const toast4 = await attendreToastCorrespondant(page, o, /DEMO/i);
    const modal4 = await page.evaluate(MODAL_OUVERTE);
    o.mesure("s93_bord_photo_demo_dans_reel", { toast: toast4, modale_confirmation_ouverte: modal4 });
    o.ok(!modal4, "bord — une photo welt:\"demo\" n'ouvre pas la confirmation quand le monde courant n'est pas la demo");
    o.ok(!!(toast4 && /err/i.test(toast4.classe) && /DEMO/i.test(toast4.texte)),
      `bord — le refus nomme la DEMO explicitement (frontiere demo->reel) : ${JSON.stringify(toast4)}`);

    await page.screenshot({ path: "s93-02-apres-trois-refus.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- Complement 05.09 (rendu voie 5, tableau d'impact) : Verlauf —
    // la ligne du backup reel (10:15) doit s'y lire, auteur nomme (jamais
    // « Administrator »). Les 3 refus (10:20/10:25/bord demo) sont des
    // portes PURES avant toute ecriture (voir en-tete) : elles ne naissent
    // dans Verlauf QUE si l'app choisit de journaliser un refus — mesure,
    // jamais suppose.
    const navVerlauf = await naviZu(page, o, "SYSTEM", "Verlauf (wer hat was getan)");
    o.mesure("s93_navigation_verlauf", navVerlauf);
    o.ok(navVerlauf.ok, `l'ecran « Verlauf » se rend pour master${navVerlauf.ok ? "" : ` — ${navVerlauf.grund || `actif : ${navVerlauf.aktiv}`}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const texteVerlauf = await page.evaluate(() => (document.body.innerText || "").slice(0, 6000));
      const ligneBackup = /Backup|Sicherung/i.test(texteVerlauf);
      o.mesure("s93_verlauf_texte_extrait", texteVerlauf.slice(0, 1500));
      o.ok(ligneBackup, `une ligne « Backup »/« Sicherung » est lisible dans Verlauf apres l'acte de 10:15 (trouve : ${ligneBackup})`);
      await page.screenshot({ path: "s93-03-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

      // ---- 05.09 (voie 1, passage de confirmation) : LA REPARATION DU
      // CORRECTEUR nommee (93.fix.json) ajoute backupAbgelehnt() — chaque
      // REFUS (actes 2, 3, bord demo) doit desormais laisser une ligne
      // « Wiederherstellung abgelehnt » dans le journal, lue dans le
      // conteneur DEDIE du Verlauf (.kf-lt.vlf), jamais un extrait generique
      // du body entier (menu + liste des 66 Mitarbeiter compris dans les
      // 6000 premiers caracteres, comme le montrait la mesure precedente).
      const texteConteneurVerlauf = await page.evaluate(() => {
        const c = document.querySelector(".kf-lt.vlf") || document.querySelector(".vlf");
        return c ? (c.innerText || "") : null;
      });
      const nbRefus = texteConteneurVerlauf ? (texteConteneurVerlauf.match(/Wiederherstellung abgelehnt/gi) || []).length : 0;
      o.mesure("s93_verlauf_lignes_refus_abgelehnt", { conteneurTrouve: !!texteConteneurVerlauf, nbRefus, extrait: texteConteneurVerlauf ? texteConteneurVerlauf.slice(0, 2000) : null });
      o.ok(nbRefus >= 3, `reparation S93 (backupAbgelehnt, 93.fix.json) confirmee a l'ecran : ${nbRefus} ligne(s) « Wiederherstellung abgelehnt » lisibles dans le conteneur Verlauf dedie (attendu : au moins 3, un par refus 10:20/10:25/bord demo)`);
    }
  },
};
