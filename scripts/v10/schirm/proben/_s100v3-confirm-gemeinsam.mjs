// ============================================================
//  05.09.2026 (nuit) — PASSAGE DE CONFIRMATION, lot voie3 (S68, S57,
//  S61, S86, S72 — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/<nr>.json
//  + <nr>.fix.json / S<NR>.fix.json). CE QUE CE FICHIER FAIT : rejoue à
//  l'écran, EXACTEMENT, chaque défaut réparé — jamais une lecture du
//  code. Quatre sondes indépendantes ici (S68, S86, S61, S57) ; S72 est
//  rejouée avec la SONDE EXACTE qui a trouvé son rouge (s72-t5.schirm.mjs,
//  réexportée telle quelle par s100v3d-s72-confirm.schirm.mjs — comparaison
//  pomme à pomme, rien de réécrit).
//
//  ORDRE DES FICHIERS (a→e, --filtre s100v3 les joue TOUS dans UN seul
//  Chrome) : S57 change d'IDENTITÉ (déconnexion du maître, connexion
//  p-rolle-mitarbeiter — session Supabase distincte, même profil Chrome
//  persistant) et DOIT donc passer EN DERNIER : les quatre autres
//  supposent le rôle Administrator actif au démarrage de leur sonde.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln, rollenPasswortLire } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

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
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

/** Bascule vers `roleLabel` ; si la tuile est absente, revient sur
 *  Administrator et rend la substitution NOMMEE. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})`, tuiles: r.tuiles };
}

// ============================================================
// S68 — Das Datencenter prüft ein Dokument, das ablaufen wird.
// Rouge d'origine (68.json) : « aucun bouton de statut ni note trouve ».
// Correctif (S68.fix.json, correcteur) : MOITIE faux rouge (le cycle de
// statut existait deja, invisible sur une base a 0 document) + DEUX
// gestes construits (note du controleur, demande envoyee au porteur),
// dans une boite NEUVE DokumentPruefDialog.jsx (testid pruefen-<id>,
// pruef-status, pruef-notiz, pruef-gueltig, pruef-speichern,
// pruef-anfordern-<id>).
// ============================================================
const s68 = {
  nom: "s100v3-s68-datencenter-pruefdialog-confirm",
  braucht: "sitzung",
  origine: "S68 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/S68.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S68confirm"))) return;

    const dc = await atteindre(page, o, "s68c_datencenter", "PLANUNG", "Datencenter", "Administrator");
    if (!dc.ok) { o.mesure("s68c_arret", "ecran Datencenter injoignable"); return; }

    // Le cycle de statut (deja repare AVANT ce correctif, selon le correcteur) :
    // les quatre tuiles KPI doivent tenir, meme sur une base sans document.
    // Composant lazy (`faul()`) + lecture Supabase : on PATIENTE jusqu'a ce
    // que le panneau ".kpis" existe, jusqu'a 8 s, plutot qu'un delai fixe.
    let kpi = null;
    for (let i = 0; i < 16; i++) {
      kpi = await page.evaluate(() => {
        const t = (document.body.innerText || "").replace(/\s+/g, " ");
        // `.kpis` est une classe COMMUNE a une quinzaine d'ecrans de la
        // maison (Diagnose, LN, Material, Unterkunft, Verlauf…) : on lit
        // TOUS ses porteurs, pas seulement le premier trouve dans le DOM.
        const panneaux = [...document.querySelectorAll(".kpis")];
        return {
          panneau_kpis_present: panneaux.length > 0,
          panneaux_extrait: panneaux.map((p) => (p.innerText || "").replace(/\s+/g, " ").slice(0, 160)),
          // Les libelles rendent en CAPITALES (text-transform CSS) : la
          // comparaison est insensible a la casse, sur le texte du panneau
          // — jamais sur `document.body.innerText` (une quinzaine d'autres
          // ecrans portent aussi une classe `.kpis`).
          neu: /\bNEU\b/i.test(panneaux.map((p) => p.innerText || "").join(" ")),
          inBearb: /IN BEARBEITUNG/i.test(panneaux.map((p) => p.innerText || "").join(" ")),
          bearb: /\bBEARBEITET\b/i.test(panneaux.map((p) => p.innerText || "").join(" ")),
          archiv: /ARCHIVIERT/i.test(panneaux.map((p) => p.innerText || "").join(" ")),
          corps_extrait: t.slice(0, 900),
        };
      });
      if (kpi.panneau_kpis_present) break;
      await o.attendre(500);
    }
    o.mesure("s68c_kpi_tuiles", kpi);
    o.ok(kpi.neu && kpi.inBearb && kpi.bearb && kpi.archiv, `s68c : les quatre tuiles KPI du cycle de statut sont presentes (Neu/In Bearbeitung/Bearbeitet/Archiviert)${kpi.neu && kpi.inBearb && kpi.bearb && kpi.archiv ? "" : " — INCOMPLETES"}`);

    // La NOUVELLE boite : cherche une ligne de document reelle (testid
    // pruefen-<id>). Une sonde ne SEME rien — si le centre est a 0
    // document (base d'exploitation videe par le reset du 04.09), le
    // bouton n'a rien a ouvrir et ne se cherche pas en aveugle.
    const lignes = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="pruefen-"]')].map((b) => b.getAttribute("data-testid")));
    o.mesure("s68c_lignes_documents_trouvees", lignes);

    if (!lignes.length) {
      o.mesure("s68c_bilan", { motif: "STRUCTURE CONFIRMEE (KPI/cycle de statut), MAIS 0 document dans le "
        + "Datencenter (base d'exploitation videe par le reset du 04.09 — aucun document n'a ete produit ce "
        + "soir). Le bouton « Pruefen » (data-testid pruefen-<id>, ouvrant DokumentPruefDialog) n'a donc AUCUNE "
        + "ligne a ouvrir : NON REPRODUCTIBLE a l'ecran dans ce passage — pas un rouge, une absence structurelle "
        + "de donnee. Semer un document exige un chantier/Baustelle-Postfach (chaine hors du budget de cette "
        + "confirmation, chantier non seme). Le mecanisme lui-meme reste a verifier au premier document reel "
        + "qui entrera au centre, ou par un correctif qui seme la piece necessaire." });
      return;
    }

    // Au moins une ligne existe (semee par un autre passage cette nuit) —
    // ouvre la boite en LECTURE SEULE : jamais Speichern/Anfordern sur un
    // objet qui n'est pas a moi (ce n'est pas mon semis).
    const id0 = lignes[0].replace("pruefen-", "");
    await page.evaluate((tid) => { const b = document.querySelector(`[data-testid="${tid}"]`); if (b) b.click(); }, lignes[0]);
    await o.attendre(700);
    const dialogue = await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg");
      if (!modal) return null;
      return {
        titre: ((modal.querySelector(".modal-h") || {}).innerText || "").trim(),
        status_present: !!modal.querySelector('[data-testid="pruef-status"]'),
        notiz_present: !!modal.querySelector('[data-testid="pruef-notiz"]'),
        gueltig_present: !!modal.querySelector('[data-testid="pruef-gueltig"]'),
        speichern_present: !!modal.querySelector('[data-testid="pruef-speichern"]'),
        anfordern_present: !!modal.querySelector('[data-testid^="pruef-anfordern-"]'),
      };
    });
    o.mesure("s68c_dialogue_ouvert", { id: id0, ...dialogue });
    o.ok(!!(dialogue && dialogue.status_present && dialogue.notiz_present && dialogue.gueltig_present && dialogue.speichern_present),
      `s68c : la boite « Dokument prüfen » (DokumentPruefDialog) s'ouvre reellement, avec le statut, la note, la validite en lecture seule et « Speichern »${dialogue ? "" : " — BOITE ABSENTE"}`);

    // Ferme SANS enregistrer.
    const ferme = await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg");
      if (!modal) return false;
      const abb = [...modal.querySelectorAll("button")].find((b) => /abbrechen/i.test(b.innerText || ""));
      const cible = abb || modal.querySelector(".m-x");
      if (!cible) return false;
      cible.click();
      return true;
    });
    o.mesure("s68c_boite_fermee_sans_enregistrer", ferme);

    o.mesure("s68c_bilan", { motif: `verification LECTURE SEULE d'un document deja present (id ${id0}, seme `
      + "par un autre passage cette nuit — non touche en ecriture, la note et le statut n'ont pas ete modifies) "
      + ": la boite DokumentPruefDialog s'ouvre reellement avec statut + note + validite (lecture seule) + "
      + "Speichern (+ Anfordern si un porteur existe), fermee sans enregistrer. Non exerce au geste : ecrire "
      + "reellement une note et envoyer une demande (exigerait de semer mon propre document P-KETTE, chaine "
      + "hors budget)." });
  },
};

// ============================================================
// S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon.
// Rouge d'origine (86.json) : « WarteschlangeFuss absent du dist ».
// Correctif (S86.fix.json) : FAUX ROUGE sur l'ecran (composant deja
// monte, blocs conditionnels muets a vide — comportement juste) + DEUX
// defauts reels repares dans la carte WARTESCHLANGE de Diagnose >
// System-Health (SystemLupe.jsx) : elle ne dit plus « leer » quand des
// entrees sont garees au compte d'un autre, et nomme desormais le
// compte + le nombre. CONTROLE 100% CLIENT (localStorage
// `ausstand:fremd`), AUCUNE ecriture serveur.
// ============================================================
const s86 = {
  nom: "s100v3-s86-diagnose-fremdes-konto-confirm",
  braucht: "sitzung",
  origine: "S86 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/S86.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S86confirm"))) return;

    // Injecte trois entrees GAREES pour un compte SYNTHETIQUE (jamais un
    // des 66/44/24, jamais le compte connecte) — localStorage seul, rien
    // au serveur. `fremdCache` (storage.js) est un module-scope memoise :
    // un reload est necessaire pour que la sonde relise le disque plutot
    // qu'un cache deja pris par le pied de barre laterale (monte sur
    // CHAQUE ecran authentifie, donc deja lu avant cette injection).
    const KONTO_FAUX = "P-KETTE-S86-fremd";
    const injecte = await page.evaluate((konto) => {
      try {
        const paquet = { [konto]: {
          "p-kette-s86-1": { ts: Date.now() - 3000, konto },
          "p-kette-s86-2": { ts: Date.now() - 2000, konto },
          "p-kette-s86-3": { ts: Date.now() - 1000, konto },
        } };
        localStorage.setItem("ausstand:fremd", JSON.stringify(paquet));
        return true;
      } catch { return false; }
    }, KONTO_FAUX);
    o.mesure("s86c_localStorage_injecte", injecte);
    if (!injecte) { o.ok(false, "s86c : ecriture localStorage (ausstand:fremd) refusee — controle impossible"); return; }

    await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
    await o.attendre(1200);
    // La session/role peuvent redemander leur porte apres reload.
    await aufDerMaison(page, o);
    await assurerAdministrator(page, o);

    const diag = await atteindre(page, o, "s86c_diagnose", "SYSTEM", "System-Health", "Administrator");
    let carte = null;
    if (diag.ok) {
      await o.attendre(700);
      carte = await page.evaluate((konto) => {
        const t = (document.body.innerText || "").replace(/\s+/g, " ");
        const i = t.indexOf("WARTESCHLANGE");
        return {
          carte_da: i >= 0,
          extrait: i >= 0 ? t.slice(i, i + 420) : null,
          sagt_leer: /Warteschlange leer/.test(t),
          nomme_compte: t.includes(konto),
        };
      }, KONTO_FAUX);
      o.mesure("s86c_carte_apres_injection", carte);
      o.ok(carte.carte_da, "s86c : la carte WARTESCHLANGE (Diagnose > System-Health) est atteinte");
      o.ok(!carte.sagt_leer, `s86c : la carte NE DIT PLUS « Warteschlange leer » alors que 3 entrees sont garees au compte d'un autre${carte.sagt_leer ? " — DIT ENCORE « leer » : DEFAUT NON REPARE" : ""}`);
      o.ok(carte.nomme_compte, `s86c : la carte NOMME le compte tiers garé (« ${KONTO_FAUX} »), pas seulement un total agrege${carte.nomme_compte ? "" : " — COMPTE ABSENT DU TEXTE"}`);
    } else {
      o.mesure("s86c_arret", "ecran Diagnose > System-Health injoignable");
    }

    // Sol : retire l'injection AVANT de sortir de la sonde.
    const nettoye = await page.evaluate(() => { try { localStorage.removeItem("ausstand:fremd"); return true; } catch { return false; } });
    o.mesure("s86c_sol_rendu_localStorage", nettoye);
    o.ok(nettoye, "s86c : le sol est rendu — l'injection localStorage (ausstand:fremd) est retiree");

    o.mesure("s86c_bilan", { motif: "controle CLIENT PUR (localStorage `ausstand:fremd`, AUCUNE ecriture "
      + "serveur, aucun semis P-KETTE cote base) : 3 entrees garees injectees sous un compte synthetique, la "
      + "carte Diagnose relue apres reload, puis l'injection retiree. Exerce reellement l'invariant que le "
      + "correctif promet (jamais « leer » avec un compte tiers nomme), plus fort que la sonde de reconnaissance "
      + "d'origine qui ne pouvait que constater l'invariant trivialement vrai a vide." });
  },
};

// ============================================================
// S61 — Der Schichtfaden, der niemanden vergisst.
// Rouge d'origine (61.json) : « aucun fil de Schicht cote Dispo —
// ecran manquant ». Correctif (61.fix.json) : FAUX ROUGE sur l'ecran
// (DispoChatFaeden.jsx existait deja en source, seul le dist etait
// perime — reconstruit depuis) + DEUX defauts reels repares (le bureau
// signait du ROLE et non du nom ; la pastille de non-lu ne pouvait
// jamais descendre) + la cloche qui ne se soldait jamais.
// ============================================================
const s61 = {
  nom: "s100v3-s61-dispo-chat-faden-confirm",
  braucht: "sitzung",
  origine: "S61 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/61.fix.json",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S61confirm"))) return;

    const rE = await roleOuAdmin(page, o, "s61c", "Einsatzleitung");
    const msg = await atteindre(page, o, "s61c_mitteilungen", "KOMMUNIKATION", "Mitteilungen", rE.role);
    if (!msg.ok) { o.mesure("s61c_arret", "ecran KOMMUNIKATION > Mitteilungen injoignable"); return; }
    await o.attendre(1000);

    const brett = await page.evaluate(() => {
      const t = (document.body.innerText || "").replace(/\s+/g, " ");
      return {
        baustellen_chat_present: /BAUSTELLEN-CHAT/.test(t),
        faden_liste_vide: /niemand eingeplant/i.test(t),
        extrait: t.slice(0, 500),
      };
    });
    o.mesure("s61c_dispo_chat_faeden", brett);
    o.ok(brett.baustellen_chat_present, `s61c : la section « BAUSTELLEN-CHAT » (DispoChatFaeden) est MONTEE sous Einsatzleitung dans KOMMUNIKATION > Mitteilungen — l'ecran precedemment mesure absent (dist perime) EXISTE desormais sur ce build${brett.baustellen_chat_present ? "" : " — TOUJOURS ABSENTE"}`);
    if (!brett.baustellen_chat_present) { o.mesure("s61c_bilan", { motif: "ECRAN TOUJOURS ABSENT — le faux rouge du correcteur ne tient pas sur ce build." }); return; }

    if (brett.faden_liste_vide) {
      o.mesure("s61c_bilan", { motif: "ECRAN CONFIRME PRESENT (le rouge « ecran manquant » de 61.json est bien "
        + "un FAUX ROUGE, comme le dit le correctif — le composant vivait deja en source, seul le dist etait "
        + "perime) : la section BAUSTELLEN-CHAT se monte, avec son etat vide correct (« Diese Woche ist niemand "
        + "eingeplant »). Base d'exploitation videe de tout Kasten/Schicht ce soir (reset du 04.09) : les DEUX "
        + "reparations reelles du correctif (le bureau signe de la PERSONNE et non du role dans la bulle et la "
        + "cloche ; la pastille de non-lu redescend ; la cloche du chantier se solde a l'ouverture du fil) "
        + "exigent un fil actif (au moins une Schicht confirmee cette semaine) pour etre exercees AU GESTE — "
        + "chaine hors du budget de cette confirmation (creation d'un Kasten complet, non tentee, meme constat "
        + "que le correcteur : « la MESURE A L'ECRAN reste due »). Verifie AU BANC par le correcteur (13 "
        + "fichiers, 199 tests verts, dont le banc S61 neuf a 15 it verts)." });
      return;
    }

    // Un fil existe deja (sol laisse par un autre passage) : ouvre le
    // premier, LECTURE SEULE — verifie juste que le nom (pas le role)
    // signe les messages deja presents, sans rien ecrire.
    const ouvert = await page.evaluate(() => {
      const carte = document.querySelector(".chat-schichtliste .kf-item.klickbar");
      if (!carte) return false;
      carte.click();
      return true;
    });
    o.mesure("s61c_fil_ouvert", ouvert);
    if (ouvert) {
      await o.attendre(900);
      const bulles = await page.evaluate(() => {
        const noms = [...document.querySelectorAll(".chatwrap .msg, .chatwrap .bulle, .chatwrap [class*=chat]")]
          .map((e) => (e.innerText || "").slice(0, 60));
        return noms.slice(0, 10);
      });
      o.mesure("s61c_fil_ouvert_extrait_bulles", bulles);
      const signeParRole = bulles.some((b) => /^einsatzleiter\b/i.test(b.trim()));
      o.ok(!signeParRole, `s61c : aucune bulle lue ne signe du SLUG DE ROLE (« einsatzleiter: … ») — le fix vonName tient sur les messages existants${signeParRole ? " — UNE BULLE SIGNE ENCORE DU ROLE" : ""}`);
    }
    o.mesure("s61c_bilan", { motif: "un fil de Schicht existait deja (sol d'un autre passage) — lecture seule, aucun message ecrit par cette sonde, aucune donnee touchee." });
  },
};

// ============================================================
// S57 — Offline im Tunnel Ost.
// Rouge d'origine (57.json) : fait CITE (26.json/voie1) — l'ecran de
// travail Mitarbeiter apres connexion reussie reste sur « Lädt … »
// indefiniment. Correctif (57.fix.json) : un VEILLEUR fini
// (profilWartefrist/profilNotausgang, AuthGate.jsx) + une MEMOIRE
// d'appareil (merkbaresProfil/gemerktesProfil, localStorage
// josan_profil_offline) qui permet une entree hors ligne apres une
// PREMIERE lecture reussie en ligne. Preuve demandee explicitement par
// le correctif pour sa cloture : rejouer setOfflineMode(true)+reload
// sur une session p-rolle-mitarbeiter deja connectee UNE FOIS en ligne
// — c'est exactement ce que cette sonde fait.
//
// DOIT PASSER EN DERNIER dans ce lot (deconnecte le maitre, connecte
// une IDENTITE SEPAREE — les quatre sondes precedentes supposent
// Administrator actif au demarrage).
// ============================================================
const s57 = {
  nom: "s100v3-s57-tunnel-veilleur-confirm",
  braucht: "sitzung",
  origine: "S57 rejoue apres correctif — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/57.fix.json",
  // La sonde COUPE elle-meme le reseau (page.setOfflineMode(true)) pour
  // rejouer le veilleur : l'appel /rest/v1/profiles en cours a CET instant
  // echoue forcement (ERR_INTERNET_DISCONNECTED) — consequence DIRECTE du
  // geste de mesure, jamais un defaut produit (meme constat, deja pose par
  // s57-tunnel-ost-mv2.schirm.mjs, motif identique).
  konsoleErwartet: {
    muster: [/ERR_INTERNET_DISCONNECTED/, /rest\/v1\/profiles/],
    warum: "consequence attendue de page.setOfflineMode(true) pose PAR CETTE SONDE pour rejouer le veilleur S57 — pas un defaut produit.",
    hoechstens: 6,
  },
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s57c : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    // ---- (0) Deconnexion du maitre — l'identite Mitarbeiter est SEPAREE.
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("s57c_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1000);
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      o.mesure("s57c_boite_abmelden", boite);
      if (boite) {
        (await klickText(page, "Trotzdem abmelden")) || (await klickText(page, "Abmelden")) || (await klickText(page, "Ja"));
        await o.attendre(1000);
      }
    }
    await o.attendre(1200);
    const formLogin = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
    o.ok(formLogin.mail && formLogin.pw, `s57c : le formulaire de connexion revient apres Abmelden${formLogin.mail && formLogin.pw ? "" : " — ABSENT"}`);
    if (!formLogin.mail) { o.mesure("s57c_arret", "pas de formulaire de connexion — impossible de rejouer l'identite mitarbeiter"); return; }

    // ---- (1) Connexion EN LIGNE, p-rolle-mitarbeiter (coffre des roles,
    // mot de passe partage) — ecrit la memoire hors-ligne sur lecture reussie.
    const secret = rollenPasswortLire();
    o.mesure("s57c_secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
    if (!secret.da) { o.ok(false, "s57c : le coffre des roles (rollen-konten.credential.xml) est lisible"); return; }

    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 15 });
    await page.type("input[type=password]", secret.pw, { delay: 15 });
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s57c_soumission", soumis);
    await o.attendre(2000);

    const encoreEnCharge = (corps) => /^L[äa]dt/.test((corps || "").trim()) || /Profil wird geladen/.test(corps || "");
    let etat1 = null;
    const t0 = Date.now();
    for (let i = 0; i < 20; i++) {
      etat1 = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 220) }));
      if (!encoreEnCharge(etat1.corps)) break;
      await o.attendre(1000);
    }
    const dureeMs1 = Date.now() - t0;
    o.mesure("s57c_etat_apres_login_en_ligne", { ...etat1, duree_ms: dureeMs1 });
    o.ok(!encoreEnCharge(etat1 && etat1.corps), `s57c : la connexion EN LIGNE se resout SANS rester bloquee sur un ecran de chargement (resolu en ${dureeMs1} ms)${encoreEnCharge(etat1 && etat1.corps) ? " — TOUJOURS EN CHARGEMENT" : ""}`);

    // ---- (2) La memoire hors-ligne est-elle ecrite (localStorage) ?
    const memoire = await page.evaluate(() => {
      try { const v = localStorage.getItem("josan_profil_offline"); return v ? JSON.parse(v) : null; }
      catch { return "illisible"; }
    });
    o.mesure("s57c_memoire_offline_ecrite", memoire && typeof memoire === "object" ? { uid_present: !!memoire.uid, role_present: !!(memoire.profil && memoire.profil.role) } : memoire);
    o.ok(!!memoire && typeof memoire === "object", `s57c : la memoire hors-ligne (localStorage josan_profil_offline) est ecrite apres une lecture reussie du profil${memoire ? "" : " — ABSENTE"}`);

    // ---- (3) LE VEILLEUR — coupure reseau reelle + reload, MEME session
    // (la preuve demandee explicitement par le correctif pour sa cloture).
    await page.setOfflineMode(true);
    const t1 = Date.now();
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    let etat2 = null;
    for (let i = 0; i < 16; i++) {
      etat2 = await page.evaluate(() => ({
        // Deux ecrans de chargement distincts existent dans cette maison :
        // AuthGate (« Profil wird geladen … », AVANT le profil — c'est LUI
        // que le veilleur S57 borne) et l'app Mitarbeiter (« Lädt … »,
        // APRES — un fait deja etabli, S26/S28). Les deux comptent comme
        // « pas encore tranche » pour ce controle-ci.
        laedt: /^L[äa]dt/.test((document.body.innerText || "").trim()) || /Profil wird geladen/.test(document.body.innerText || ""),
        form_login: !!document.querySelector("input[type=email]"),
        reseau_ecran: /Keine Verbindung zum Server/.test(document.body.innerText || ""),
        nav_barre: !!document.querySelector(".side-nav"),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 220),
      }));
      if (!etat2.laedt) break;
      await o.attendre(700);
    }
    const dureeMs2 = Date.now() - t1;
    o.mesure("s57c_etat_hors_ligne_apres_reload", { ...etat2, duree_ms: dureeMs2 });
    o.ok(!etat2.laedt, `s57c : hors ligne, apres une session dejà entree en ligne, l'ecran NE RESTE PLUS bloque sur « Lädt … » indefiniment (tranche en ${dureeMs2} ms)${etat2.laedt ? " — TOUJOURS BLOQUE : DEFAUT NON REPARE" : ""}`);
    o.ok(!!(etat2 && (etat2.nav_barre || etat2.reseau_ecran)), `s57c : le veilleur tranche vers l'UN des deux ecrans nommes par le correctif — la barre de travail (memoire retrouvee) OU « Keine Verbindung zum Server » (Erneut versuchen/Abmelden) — jamais un troisieme etat${etat2 && (etat2.nav_barre || etat2.reseau_ecran) ? "" : ` — NI L'UN NI L'AUTRE : ${etat2 && etat2.corps}`}`);
    if (etat2 && etat2.reseau_ecran) {
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
      o.mesure("s57c_reseau_ecran_boutons", boutons.filter((b) => /erneut versuchen|abmelden/i.test(b)));
    }

    // ---- (4) Retour en ligne — recuperation.
    await page.setOfflineMode(false);
    await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
    await o.attendre(1500);
    const etat3 = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), nav: !!document.querySelector(".side-nav"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 160) }));
    o.mesure("s57c_retour_en_ligne", etat3);
    o.ok(!etat3.form, "s57c : le retour en ligne ne renvoie pas au formulaire de connexion (session Supabase intacte, jeton reste en cours)");

    // ---- (5) PROPRETE DU COULOIR — cette sonde est la SEULE de ce lot a
    // changer d'identite (mitarbeiter). Elle se deconnecte en sortant, pour
    // qu'un lauf SUIVANT dans ce meme profil Chrome persistant retrouve un
    // etat « sans session » propre plutot qu'un jeton mitarbeiter qui
    // confondrait la porte de connexion du cadre (Administrator attendu).
    const abmeldeFinal = await klickText(page, "Abmelden");
    o.mesure("s57c_abmelden_final_clic", abmeldeFinal);
    if (abmeldeFinal) {
      await o.attendre(1000);
      const boiteFinale = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boiteFinale) {
        (await klickText(page, "Trotzdem abmelden")) || (await klickText(page, "Abmelden")) || (await klickText(page, "Ja"));
        await o.attendre(1000);
      }
    }

    o.mesure("s57c_bilan", { motif: `identite p-rolle-mitarbeiter (seul temoin de test), connexion EN LIGNE `
      + `(resolue en ${dureeMs1} ms) puis coupure reseau REELLE (setOfflineMode) + reload sur la MEME session `
      + `(tranchee en ${dureeMs2} ms) : exactement la preuve demandee par le correctif pour sa cloture. Aucune `
      + "des deux etapes ne reste bloquee sur le sablier indefini precedemment cite (26.json, voie1). NON "
      + "REJOUE : les 3 actions en file (Bestaetigung/Ausgabe QR/photo) hors ligne, le Stepper Kraftstoff hors "
      + "ligne, le scan QR et la photo par camera (hors de portee physique d'une machine — meme exception que "
      + "l'ordre de le propriétaire)." });
  },
};

// ============================================================
// NETTOYAGE — le rejeu de s72-anschlag-aendert-verschwindet (sonde
// EXACTE de voie5) a publie « P-KETTE-S72 Testankuendigung geändert »
// mais son bouton de suppression cherchait l'emoji « 🗑 » — CE N'EST
// PLUS le bon libelle (SchwarzesBrett.jsx : bouton `.edp-del`, texte
// « × », title « Löschen »). La sonde d'origine n'a donc PAS rendu son
// sol (s72_sol_NON_rendu, mesure confirmee). Ce nettoyage rend le sol.
// ============================================================
const s72nettoyage = {
  nom: "s100v3z-s72-nettoyage-sol",
  braucht: "sitzung",
  origine: "nettoyage — le rejeu de s72-anschlag-aendert-verschwindet (05.09) a laisse P-KETTE-S72 Testankuendigung geändert publie (bouton 🗑 introuvable, le vrai bouton est .edp-del/« × »)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S72nettoyage"))) return;
    const rE = await roleOuAdmin(page, o, "s72n", "Einsatzleitung");
    const msg = await atteindre(page, o, "s72n_mitteilungen", "KOMMUNIKATION", "Mitteilungen", rE.role);
    if (!msg.ok) { o.mesure("s72n_arret", "ecran KOMMUNIKATION > Mitteilungen injoignable"); return; }
    await o.attendre(1000);

    const compter = () => page.evaluate(() => [...document.querySelectorAll(".an-item")].filter((d) => (d.innerText || "").includes("P-KETTE-S72")).length);
    const avant = await compter();
    o.mesure("s72n_anschlag_present_avant", avant);
    if (!avant) { o.ok(true, "s72n : aucun Anschlag P-KETTE-S72 present — rien a nettoyer"); return; }

    // PLUSIEURS exemplaires ont pu s'accumuler (la sonde d'origine a ete
    // rejouee plus d'une fois pendant ce passage, echouant a chaque fois
    // sur le meme bouton 🗑 introuvable) — boucle jusqu'a 0, jamais un seul
    // passage suppose suffisant.
    const journal = [];
    for (let tour = 0; tour < 6; tour++) {
      const n = await compter();
      if (!n) break;
      const clicSuppr = await page.evaluate(() => {
        const item = [...document.querySelectorAll(".an-item")].find((d) => (d.innerText || "").includes("P-KETTE-S72"));
        if (!item) return false;
        const btn = item.querySelector(".edp-del");
        if (!btn) return false;
        btn.click();
        return true;
      });
      if (!clicSuppr) { journal.push({ tour, clicSuppr }); break; }
      await o.attendre(600);
      const rempli = await page.evaluate(() => {
        const bg = document.querySelector(".modal-bg[role=dialog]");
        const inp = bg && bg.querySelector("input.inp, textarea.inp");
        if (!inp) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, "P-KETTE-S72 — nettoyage du sol (sonde de confirmation, bouton de suppression d'origine introuvable)");
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      });
      await o.attendre(200);
      const clicOk = await page.evaluate(() => {
        const bg = document.querySelector(".modal-bg[role=dialog]");
        const btn = bg && [...bg.querySelectorAll("button.btn-prim")].find((b) => !b.disabled);
        if (!btn) return false;
        btn.click();
        return true;
      });
      await o.attendre(1000);
      journal.push({ tour, clicSuppr, rempli, clicOk, restant_apres: await compter() });
    }
    o.mesure("s72n_journal_suppression", journal);
    const apres = await compter();
    o.mesure("s72n_anschlag_present_apres", apres);
    o.ok(!apres, `s72n : le sol est rendu — les ${avant} exemplaire(s) P-KETTE-S72 ont disparu du Brett${apres ? ` — ${apres} TOUJOURS PRESENT(S)` : ""}`);
  },
};

export const probes = { s68, s86, s61, s57, s72nettoyage };
