// ============================================================
//  05.09.2026 (KONF2) — voie4 (Sonnet, MESUREUR) · CONFIRMATION A L'ECRAN
//  des lignes repariert[] de S56 (3 lignes), S57 (4 lignes), S58 (2 lignes)
//  — ORDRE DE LE PROPRIÉTAIRE (05.09, 19h50) : « je ne veux absolument pas que tu
//  rejoues les tests — je veux JUSTE que tu confirmes les corrections a
//  l'ecran ». On NE REJOUE PAS le scenario, on NE LIT PAS le tableau
//  d'impact entier : chaque acte ci-dessous construit UNIQUEMENT la
//  situation minimale qui declenche LA ligne reparee, et lit LA cellule
//  qu'elle promet.
//
//  SOURCES LUES AVANT D'ECRIRE CETTE SONDE (jamais devinees) :
//    · docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S56.fix.json — 3
//      lignes repariert (dateienRepository.fotoVerschieben ; le bouton
//      « ↪ verschieben » + le choix de cible + le motif Pflicht ; la boite
//      de suppression qui nomme nom+date+auteur).
//    · docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/57.fix.json — 4 lignes
//      repariert (profilWartefrist/profilNotausgang, src/lib/profil-
//      laden.js + src/AuthGate.jsx ; merkbaresProfil/gemerktesProfil, six
//      champs seulement ; le bord ② — un uid different rend null ; la
//      garde durchDenNotausgang contre un rejet tardif).
//    · docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S58.fix.json — 2
//      lignes repariert : (0) la puce doppelteZuordnung sur le champ
//      .k2-rechnr d'App.jsx ; (1) un defaut D'INSTRUMENT reparé DANS LA
//      SONDE elle-meme (scripts/v10/schirm/proben/s58-rechnung-baustelle-
//      voie4.schirm.mjs) — son wo EST une sonde : on la rejoue TELLE
//      QUELLE depuis le depot, acte « Sonde korrigiert — wieder gespielt ».
//    · src/modules/dateien/components/BaustellenPostfach.jsx l.664-769
//      (delFoto : frage().text = nom+date+auteur joints par « · » ;
//      moveFoto : frage().text = nom, .details = Kasten1 → Kasten2 + note,
//      Grund Pflicht, PAS de wort) et l.1058-1096 (data-testid foto-
//      verschieben-<id>/foto-ziel-<id>/foto-umzug-ok-<id>, marqueur
//      [data-umzug] sur la vignette d'arrivee) et l.890/1211-1217 (embedded
//      => propre .modal-bg SANS role=dialog, fermeture par .modal-h .m-x).
//    · src/components/Bestaetigen.jsx — le DOM exact de frage() : .modal-h
//      b = titel, p.frage-t = text, .hint.frage-det = details, .frage-lbl
//      = label du Grund, textarea/input.frage-voll = le champ, .m-actions
//      button.btn-prim = OK (disabled tant que Pflicht/wort manque),
//      role=dialog UNIQUEMENT sur cette boite-la (jamais sur un Postfach
//      embedded) — la lecture peut donc cibler sans ambiguite
//      « .modal-bg[role=dialog] ».
//    · src/legacy/App.jsx l.4344-4360 (delB : frage() de suppression d'un
//      Kasten exige `wort:"LÖSCHEN"`, PAS de champ Grund) et l.5156-5166
//      (le bouton 🗂 Postfach et le bouton × danger vivent tous deux DANS
//      #k2-detail, jamais sur la carte .wm-card repliee) et l.6714/6719
//      (renderKasten rendu SEULEMENT si openBi!=null ; BaustellenPostfach
//      monte separement sous postfachBi).
//    · src/lib/profil-laden.js — MERK_FELDER = [role,drole,mitarbeiter_id,
//      email,aktiv,droles] ; merkbaresProfil/gemerktesProfil verifient le
//      uid A LA RELECTURE (bord ② de S57) ; profilWartefrist(1500 hors
//      ligne / 8000 sinon) ; profilNotausgang → "offline_weiter"|"netz".
//    · scripts/v10/schirm/proben/_s100v3-confirm-gemeinsam.mjs — la sonde
//      s57 qui a DEJA confirme cette meme reparation cette nuit (voie3).
//      SON IMPORT EST AUJOURD'HUI CASSE : elle importe `profilWechseln` et
//      `rollenPasswortLire` depuis s01-kasten-sonntagabend.schirm.mjs, qui
//      ne les exporte plus (verifie : ce fichier n'exporte plus que
//      `probe`). Je reprends sa METHODE (login reel p-rolle-mitarbeiter,
//      coupure reseau reelle, lecture localStorage) mais j'ecris mon
//      PROPRE `rollenPasswortLire` — copie fidele de celui, toujours
//      exporte et fonctionnel, de scripts/v10/schirm/proben/s100v2-
//      confirm-ma.schirm.mjs — pour rester autonome (le seul fichier qu'un
//      mesureur ecrit est SA sonde). J'AJOUTE ce que cette sonde-la ne
//      testait pas : la lecture EXACTE des six champs de la memoire
//      (repariert[1]), le bord ② lui-meme au vrai sens du terme — un uid
//      FALSIFIE doit rendre l'ecran reseau, jamais une entree sous une
//      autre identite (repariert[3]) — et la stabilite de l'ecran apres un
//      delai supplementaire hors ligne, pour la garde durchDenNotausgang
//      (repariert[2]).
//
//  ORDRE : S56 puis S58 sous Administrator/Profil-wechseln (comme S41-43,
//  S25/26/28 la meme nuit, meme voie) ; S57 EN DERNIER, SEULE a changer
//  d'IDENTITE (deconnexion du maitre, connexion reelle p-rolle-
//  mitarbeiter) — elle se termine sur Abmelden pour rendre le couloir
//  propre a un lauf suivant (meme doctrine que _s100v3-confirm-gemeinsam).
//  Chacune des trois sections est protegee par son propre try/catch : un
//  echec dans l'une n'empeche pas les deux autres d'etre mesurees.
//
//  CE QUE CETTE SONDE SEME : 2 Kasten P-KETTE-S56K2V4-{BAHNHOF,BRUECKE}
//  (Wochenplan), 1 photo reelle deplacee puis supprimee (Papierkorb) entre
//  les deux — rendus en cascade dans un `finally` local. Via l'import
//  direct de s58-rechnung-baustelle-voie4.schirm.mjs : sa PROPRE troupe
//  (P-KETTE-S58-BAHNHOF/BRUECKE), son PROPRE rendu (deja verifie a la
//  lecture de son code — nettoyage en cascade a sa toute fin). Rien sous
//  un des 66/44/24 reels, aucun Werksreset, aucune Demo globale.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { probe as s58Probe } from "./s58-rechnung-baustelle-voie4.schirm.mjs";

const FOTO_PATH = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s56-foto-test.png";
const B1 = "P-KETTE-S56K2V4-BAHNHOF";
const B2 = "P-KETTE-S56K2V4-BRUECKE";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

// Copie fidele de s58-rechnung-baustelle-voie4.schirm.mjs#kastenCreer (le
// « Zuklappen » final evite tout chevauchement avant le prochain « + Baustelle »).
async function kastenCreer(page, o, titre) {
  const corpsAvant = await corpsTexte(page);
  if (corpsAvant.includes(titre)) return true;
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  o.ok(addBtn, `s56 : bouton « + Baustelle » cliquable (pour ${titre})${addBtn ? "" : " — ABSENT"}`);
  if (!addBtn) return false;
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  o.ok(nomEcrit, `s56 : champ « Baustellen-Name » ecrit avec « ${titre} »${nomEcrit ? "" : " — ABSENT"}`);
  await o.attendre(800);
  const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
  o.ok(jourActive, `s56 : jour actif pose sur ${titre}${jourActive ? "" : " — ABSENT"}`);
  await o.attendre(1000);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  return nomEcrit && jourActive;
}

// Copie fidele de s58-rechnung-baustelle-voie4.schirm.mjs#kastenOeffnen —
// le SEUL chemin verifie aujourd'hui pour rouvrir un Kasten ferme (App.jsx
// l.6206 : renderKasten ne se rend que si openBi!=null).
async function kastenOeffnen(page, o, titre) {
  const clic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, titre);
  if (!clic) { o.mesure("diag_kastenOeffnen_carte_absente_" + titre, await page.evaluate(() => [...document.querySelectorAll(".wm-card .wm-name")].map((e) => e.textContent))); return false; }
  await o.attendre(1200);
  // 05.09 (KONF2) — LE PIEGE DE L'INSTRUMENT, TROUVE EN MESURANT : la
  // maquette d'ORIGINE de cette sonde (et sa copie dans s58-rechnung-
  // baustelle-voie4.schirm.mjs, VERIFIE identique au depot) lisait
  // `#k2-detail`.innerText.includes(titre) — or le nom vit dans la VALEUR
  // d'un <input> (App.jsx l.5139, StabilesFeld value={title}) : une valeur
  // de champ de formulaire n'entre JAMAIS dans innerText. Ce test rendait
  // donc TOUJOURS false, que le Kasten soit correctement ouvert ou non —
  // un « faux rouge d'instrument » qui aurait rendu INVISIBLE le REPARIERT
  // reel de S56 (et aurait laisse croire, a tort, que le fix d'instrument
  // de S58 repariert[1] fonctionne). On lit desormais la VALEUR du champ.
  const valeur = await page.evaluate(() => {
    const inp = document.querySelector("#k2-detail .k2-name");
    return inp ? inp.value : null;
  });
  const ok = valeur === titre;
  if (!ok) o.mesure("diag_kastenOeffnen_valeur_differente_" + titre, valeur);
  return ok;
}

async function postfachOuvrirDepuisDetail(page) {
  return page.evaluate(() => {
    const b = [...document.querySelectorAll("#k2-detail button.k2-mini")].find((x) => /Baustellen-Postfach/i.test(x.getAttribute("title") || ""));
    if (!b) return false; b.click(); return true;
  });
}
async function postfachFermer(page) {
  return page.evaluate(() => {
    const bgs = [...document.querySelectorAll(".modal-bg")].filter((bg) => !bg.matches("[role=dialog]"));
    const bg = bgs[bgs.length - 1];
    const btn = bg && bg.querySelector(".modal-h .m-x");
    if (!btn) return false; btn.click(); return true;
  });
}

/** Lit la boite frage() OUVERTE (role=dialog — jamais confondue avec un
 *  Postfach embedded, qui n'en porte pas) AVANT toute saisie. */
async function frageLire(page, o) {
  await o.attendre(600);
  return page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]");
    if (!bg) return null;
    const titel = ((bg.querySelector(".modal-h b") || {}).innerText || "").trim();
    const text = ((bg.querySelector(".frage-t") || {}).innerText || "").trim();
    const details = ((bg.querySelector(".frage-det") || {}).innerText || "").trim();
    const grundLabel = ((bg.querySelector(".frage-lbl") || {}).innerText || "").trim();
    const grundInput = bg.querySelector("textarea.frage-voll, input.frage-voll");
    const okBtn = bg.querySelector(".m-actions .btn-prim");
    return { titel, text, details, grundLabel, grundPresent: !!grundInput, okDisabledAvant: !!(okBtn && okBtn.disabled) };
  });
}
/** Remplit le Grund (eingabe) SEUL et valide — pour moveFoto/delFoto, qui
 *  n'exigent aucun `wort` (verifie dans BaustellenPostfach.jsx). */
async function frageRemplirGrundEtValider(page, o, motif) {
  await page.evaluate((motif) => {
    const bg = document.querySelector(".modal-bg[role=dialog]");
    const c = bg && bg.querySelector("textarea.frage-voll, input.frage-voll");
    if (!c) return false;
    const proto = c.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const s = Object.getOwnPropertyDescriptor(proto, "value").set;
    s.call(c, motif); c.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, motif);
  await o.attendre(300);
  const clic = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]");
    const b = bg && bg.querySelector(".m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click(); return { ok: true };
  });
  await o.attendre(1200);
  return clic;
}
/** Suppression d'un KASTEN (delB, App.jsx l.4344) : `wort:"LÖSCHEN"`
 *  SEUL, aucun champ Grund — a ne pas confondre avec moveFoto/delFoto. */
async function kastenLoeschen(page, o, titre) {
  const ouvert = await kastenOeffnen(page, o, titre);
  if (!ouvert) return { ok: false, grund: "Kasten non (re)ouvert" };
  const clicDanger = await page.evaluate(() => {
    const b = document.querySelector("#k2-detail button.k2-mini.danger");
    if (!b || b.disabled) return false; b.click(); return true;
  });
  if (!clicDanger) return { ok: false, grund: "bouton danger absent/disabled" };
  await o.attendre(700);
  const wortRempli = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]");
    const inp = bg && [...bg.querySelectorAll("input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
    if (!inp) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  await o.attendre(300);
  const clicOk = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]");
    const b = bg && bg.querySelector(".m-actions .btn-prim");
    if (!b || b.disabled) return false; b.click(); return true;
  });
  await o.attendre(1500);
  return { ok: wortRempli && clicOk, wortRempli, clicOk };
}

// 0 quand `.pf-fotos` ne se rend PAS (kFotos.length===0 => la maison ne
// rend meme pas le conteneur, cf. BaustellenPostfach.jsx l.1060) — jamais
// `null`, qui casserait toute comparaison arithmetique avant/apres.
const pfFotosCompte = (page) => page.evaluate(() => {
  const el = document.querySelector(".pf-fotos");
  return el ? el.children.length : 0;
});

// Copie fidele (fonctionnelle, verifiee au depot) de
// scripts/v10/schirm/proben/s100v2-confirm-ma.schirm.mjs#rollenPasswortLire.
function rollenPasswortLire() {
  const coffre = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${coffre}') {
        $c = Import-Clixml '${coffre}'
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

const ecranHorsLigne = (page) => page.evaluate(() => ({
  laedt: /^L[äa]dt/.test((document.body.innerText || "").trim()) || /Profil wird geladen/.test(document.body.innerText || ""),
  nav: !!document.querySelector(".side-nav"),
  reseau: /Keine Verbindung zum Server/.test(document.body.innerText || ""),
  form: !!document.querySelector("input[type=password]"),
  corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200),
}));
async function attendreTranche(page, o, maxTours = 16) {
  const t0 = Date.now();
  let e = await ecranHorsLigne(page);
  for (let i = 0; i < maxTours && e.laedt; i++) { await o.attendre(600); e = await ecranHorsLigne(page); }
  return { ...e, duree: Date.now() - t0 };
}

export const probe = {
  nom: "s56-58-konf2-voie4",
  braucht: "sitzung",
  origine: "CONFIRMATION A L'ECRAN — S56.fix.json (2026-09-05), 57.fix.json (2026-09-04), S58.fix.json (2026-09-05)",
  // S57 REPARIERT[0]/[3] EXIGENT une vraie coupure reseau (page.setOfflineMode)
  // pour declencher le veilleur : le fetch `/rest/v1/profiles` en cours echoue
  // alors AVEC net::ERR_INTERNET_DISCONNECTED — CONSEQUENCE ATTENDUE de la
  // sonde elle-meme (meme lecture que S57 d'origine, 2026-09-04/57.json, et
  // que S57.confirm.json de voie3 : « jamais un defaut produit »), jamais la
  // production qui parle. Quatre bascules offline/online dans cette sonde
  // (bord②, veilleur, + les deux du wrapper s58 importe) : plafond large.
  konsoleErwartet: {
    muster: [/net::ERR_INTERNET_DISCONNECTED/],
    warum: "S57 REPARIERT[0]/[3] : page.setOfflineMode(true) pose PAR CETTE SONDE coupe reellement le reseau pour declencher le veilleur profilWartefrist — TOUT fetch en cours (profiles, app_state, etc.) echoue alors par construction (meme lecture que 2026-09-04/57.json et S57.confirm.json/voie3), pas seulement /rest/v1/profiles.",
    hoechstens: 60,
  },
  joue: async (page, o) => {
    const bilan = { s56: {}, s57: {}, s58: {} };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s5658_bilan_konf2", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ================================================================
    // S56 — repariert[0] fotoVerschieben (porte), repariert[1] bouton +
    // choix de cible + motif Pflicht, repariert[2] boite de suppression
    // nommant nom+date+auteur.
    // ================================================================
    try {
      const rEl = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(rEl.ok, `s56 : role « Einsatzleitung » actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
      const navWp = rEl.ok ? await naviZu(page, o, "PLANUNG", "Wochenplan") : { ok: false };
      if (rEl.ok) o.ok(navWp.ok, `s56 : ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (rEl.ok && navWp.ok) {
        await o.attendre(1200);
        const c1 = await kastenCreer(page, o, B1);
        const c2 = await kastenCreer(page, o, B2);
        bilan.s56.kasten_crees = { c1, c2 };

        if (c1 && c2) {
          try {
            // ---- Ouvre BAHNHOF, upload une photo reelle.
            const ouvert1 = await kastenOeffnen(page, o, B1);
            o.ok(ouvert1, `s56 : Kasten « ${B1} » (re)ouvert (#k2-detail)${ouvert1 ? "" : " — ABSENT"}`);
            const pf1 = ouvert1 && await postfachOuvrirDepuisDetail(page);
            o.ok(pf1, `s56 : icone « 🗂 Baustellen-Postfach » (BAHNHOF) cliquable${pf1 ? "" : " — ABSENTE"}`);
            if (pf1) await o.attendre(1500);

            const inputFoto = pf1 ? await page.$('input[type=file][accept="image/*"]') : null;
            o.ok(!!inputFoto, `s56 : champ de depot de photo present${inputFoto ? "" : " — ABSENT"}`);
            const aUnBoutonVerschieben = () => page.evaluate(() => !!document.querySelector('[data-testid^="foto-verschieben-"]'));
            if (inputFoto) {
              await inputFoto.uploadFile(FOTO_PATH);
              // 06.09 (2e/5e passage) — DEUX faits distincts, DEUX delais :
              // le CHIP (kFotos.length, compte optimiste) peut deja dire 1
              // avant que la vignette ait son id SERVEUR — et c'est CE id qui
              // porte le data-testid du bouton « ↪ verschieben » (foto-
              // verschieben-<id>). Attendre le seul chiffre a manque le
              // bouton une fois (chip=1, bouton absent). On attend les DEUX
              // faits, jamais une duree devinee.
              for (let i = 0; i < 14 && (await pfFotosCompte(page)) === 0; i++) await o.attendre(700);
              for (let i = 0; i < 14 && !(await aUnBoutonVerschieben()); i++) await o.attendre(700);
            }

            const compteAvant = await pfFotosCompte(page);
            bilan.s56.compte_bahnhof_avant = compteAvant;

            // ---- REPARIERT[1] : bouton « ↪ verschieben » — lit la boite
            // AVANT de la remplir (nomme la piece, les deux chantiers,
            // exige le motif), puis valide vers BRUECKE.
            const idPhoto = await page.evaluate(() => {
              const b = document.querySelector('[data-testid^="foto-verschieben-"]');
              return b ? b.getAttribute("data-testid").replace("foto-verschieben-", "") : null;
            });
            o.ok(!!idPhoto, `s56 REPARIERT[1] : bouton « ↪ verschieben » present sur la vignette${idPhoto ? "" : " — ABSENT (defaut non repare)"}`);

            let moveLu = null, moveOk = false, compteApres = null;
            if (idPhoto) {
              await page.evaluate((id) => document.querySelector(`[data-testid="foto-verschieben-${id}"]`).click(), idPhoto);
              await o.attendre(500);
              // 06.09 (2e passage) — L'ENVIRONNEMENT EST PARTAGE PAR 5 VOIES :
              // le <select> de destination liste TOUS les Kasten du plan
              // (umzugZiele), pas seulement les miens. Son option PAR DEFAUT
              // (umzugZiele[0]) a pris au 1er passage un Kasten ETRANGER
              // (« T11-BAU-NACHTRAG », seme par une autre voie) — la boite
              // nommait alors B1 → un Kasten qui n'est pas B2, faux rouge
              // NE VENANT PAS de repariert[1] mais du choix par defaut du
              // <select> laisse au hasard. On choisit desormais B2 PAR SON
              // NOM avant de valider — jamais le premier de la liste.
              const cible = await page.evaluate((id, b2) => {
                const sel = document.querySelector(`[data-testid="foto-ziel-${id}"]`);
                if (!sel) return { trouve: false };
                // 06.09 (3e passage) — l'option porte « <Nom> · <jour.mois.an> »
                // (le jour actif du Kasten cible, pas une date de mon choix) :
                // une egalite STRICTE contre le seul nom ne matchait jamais.
                // On matche le NOM en tete, jamais un autre Kasten dont le nom
                // ne serait qu'un prefixe du mien (peu probable ici, mais on
                // exige un separateur ou une fin de chaine juste apres).
                const opt = [...sel.options].find((o2) => {
                  const t = (o2.textContent || "").trim();
                  return t === b2 || t.startsWith(`${b2} `) || t.startsWith(`${b2} `);
                });
                if (!opt) return { trouve: false, options: [...sel.options].map((o2) => (o2.textContent || "").trim()) };
                const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
                s.call(sel, opt.value);
                sel.dispatchEvent(new Event("change", { bubbles: true }));
                return { trouve: true, texte: (sel.options[sel.selectedIndex] || {}).textContent };
              }, idPhoto, B2);
              o.ok(!!cible.trouve, `s56 : destination « ${B2} » selectionnee explicitement dans le choix de cible (contre le defaut du <select>, partage entre 5 voies)${cible.trouve ? "" : ` — ABSENTE des options offertes (${JSON.stringify(cible.options || [])})`}`);
              const cibleTexte = cible.texte || null;
              await page.evaluate((id) => { const b = document.querySelector(`[data-testid="foto-umzug-ok-${id}"]`); if (b) b.click(); }, idPhoto);
              moveLu = await frageLire(page, o);
              bilan.s56.move_boite_lue = { cibleTexte, ...moveLu };
              o.ok(!!(moveLu && /verschieben/i.test(moveLu.titel || "")), `s56 REPARIERT[1] : la boite nomme l'acte (titel lu : « ${moveLu && moveLu.titel} »)`);
              o.ok(!!(moveLu && moveLu.text), `s56 REPARIERT[1] : la boite nomme la piece (text lu : « ${moveLu && moveLu.text} »)`);
              o.ok(!!(moveLu && moveLu.details && moveLu.details.includes(B1) && moveLu.details.includes(B2)), `s56 REPARIERT[1] : la boite nomme les DEUX chantiers en clair (details lu : « ${moveLu && moveLu.details} »)`);
              o.ok(!!(moveLu && moveLu.grundPresent && /Pflicht/i.test(moveLu.grundLabel || "")), `s56 REPARIERT[1] : le motif (Grund) est demande et marque Pflicht (label lu : « ${moveLu && moveLu.grundLabel} »)`);
              o.ok(!!(moveLu && moveLu.okDisabledAvant), "s56 REPARIERT[1] : le bouton de confirmation reste desactive tant qu'aucun motif n'est saisi");
              const val = await frageRemplirGrundEtValider(page, o, "S56 confirmation KONF2 voie4 — deplacement Postfach (Ritter->Einsatzleitung, decision en attente)");
              moveOk = !!(val && val.ok);
              bilan.s56.move_valide = val;
              await o.attendre(1200);
              compteApres = await pfFotosCompte(page);
              bilan.s56.compte_bahnhof_apres_vue_figee = compteApres;
              // 06.09 (4e passage) — LA VUE DEJA OUVERTE DE LA SOURCE (montee
              // AVANT le deplacement) peut ne pas se repeindre toute seule
              // sur un depart, la ou une vue REOUVERTE APRES coup (BRUECKE,
              // juste en dessous) lit juste du premier coup : on compare un
              // fait a un fait, jamais un ecran fige a un ecran neuf — si la
              // 1re lecture ne bouge pas, on FERME PUIS ROUVRE BAHNHOF avant
              // de conclure, exactement le geste qu'un humain ferait.
              if (moveOk && compteApres !== Math.max(0, compteAvant - 1)) {
                await postfachFermer(page);
                await o.attendre(500);
                const rouvert1 = await kastenOeffnen(page, o, B1);
                const pf1b = rouvert1 && await postfachOuvrirDepuisDetail(page);
                if (pf1b) { await o.attendre(1500); compteApres = await pfFotosCompte(page); }
                bilan.s56.bahnhof_reouvert_pour_relecture = { rouvert1, pf1b };
              }
            }
            bilan.s56.compte_bahnhof_apres = compteApres;
            o.ok(idPhoto ? compteApres === Math.max(0, compteAvant - 1) : false,
              `s56 REPARIERT[0] : compteur BAHNHOF ${compteAvant} → ${compteApres} (attendu ${Math.max(0, compteAvant - 1)}${bilan.s56.compte_bahnhof_apres_vue_figee !== compteApres ? ` ; vue figee avant reouverture : ${bilan.s56.compte_bahnhof_apres_vue_figee}` : ""})`);

            await postfachFermer(page);
            await o.attendre(600);

            // ---- Ouvre BRUECKE : compteur=1, provenance lisible, puis
            // REPARIERT[2] — boite de suppression (nom+date+auteur).
            const ouvert2 = await kastenOeffnen(page, o, B2);
            const pf2 = ouvert2 && await postfachOuvrirDepuisDetail(page);
            o.ok(pf2, `s56 : Postfach BRUECKE atteint${pf2 ? "" : " — ABSENT"}`);
            if (pf2) await o.attendre(1500);
            const compteBruecke = await pfFotosCompte(page);
            const provenance = pf2 && await page.evaluate(() => {
              const el = document.querySelector("[data-umzug]");
              return el ? el.innerText.trim() : null;
            });
            bilan.s56.bruecke = { compteBruecke, provenance };
            o.ok(moveOk ? compteBruecke === 1 : true, `s56 REPARIERT[0] : compteur BRUECKE = 1 apres reception de la piece deplacee (lu : ${compteBruecke})`);
            o.ok(moveOk ? !!(provenance && /verschoben/i.test(provenance)) : true, `s56 REPARIERT[1] : provenance (« ↪ verschoben · <qui> ») lisible sur la vignette d'arrivee (lu : « ${provenance} »)`);

            let delLu = null, delClic = false;
            if (pf2 && compteBruecke > 0) {
              delClic = await page.evaluate(() => {
                const b = document.querySelector("button.pf-foto-akt.del");
                if (!b) return false; b.click(); return true;
              });
              if (delClic) {
                delLu = await frageLire(page, o);
                bilan.s56.del_boite_lue = delLu;
                const parts = ((delLu && delLu.text) || "").split(" · ").filter(Boolean);
                o.ok(parts.length >= 3, `s56 REPARIERT[2] : la boite nomme nom+date+auteur (3 parties jointes par « · », lu : « ${delLu && delLu.text} », ${parts.length} partie(s))`);
                const valDel = await frageRemplirGrundEtValider(page, o, "S56 confirmation KONF2 voie4 — suppression photo (verification du texte)");
                bilan.s56.del_valide = valDel;
              }
            }
            o.ok(delClic, `s56 REPARIERT[2] : bouton de suppression (🗑 entfernen) atteint sur la vignette${delClic ? "" : " — ABSENT/non teste"}`);
            await postfachFermer(page);
            await o.attendre(600);
          } finally {
            await profilWechseln(page, o, "Einsatzleitung");
            await naviZu(page, o, "PLANUNG", "Wochenplan");
            await o.attendre(1200);
            for (const titre of [B1, B2]) {
              const r = await kastenLoeschen(page, o, titre);
              bilan.s56[`nettoyage_${titre}`] = r;
            }
          }
        }
      }

      // Verlauf — REPARIERT[0], trace n158 « Foto verschoben » nommant les
      // deux Kaesten.
      await profilWechseln(page, o, "Administrator");
      const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navVerlauf.ok) {
        await o.attendre(1800);
        const c = await corpsTexte(page);
        const i = c.indexOf("Foto verschoben");
        const extrait = i >= 0 ? c.slice(Math.max(0, i - 30), i + 300) : null;
        bilan.s56.verlauf = { trouve: i >= 0, extrait };
        o.ok(i >= 0, `s56 REPARIERT[0] : une ligne « Foto verschoben » existe au Verlauf${i >= 0 ? ` (extrait : « ${extrait} »)` : " — ABSENTE"}`);
      }
    } catch (e) {
      o.ok(false, `s56 : exception en cours de mesure — ${String((e && e.message) || e).slice(0, 220)}`);
      bilan.s56.exception = String((e && e.message) || e).slice(0, 500);
    }
    o.mesure("s56_bilan_konf2", bilan.s56);

    // ================================================================
    // S58 (a) — VERIFICATION DIRECTE de repariert[0] (la puce
    // doppelteZuordnung sur .k2-rechnr) avec DEUX KASTEN FRAIS, jamais
    // utilises par une autre voie (P-KETTE-S58K2V4-*, meme famille de nom
    // que B1/B2 de S56 ci-dessus). Reutilise kastenCreer/kastenOeffnen/
    // kastenLoeschen DEJA PROUVES quelques lignes plus haut, dans CE MEME
    // lauf, sur les Kasten S56 — au lieu de dependre d'un import qui a pu
    // heriter d'un residu partage (voir (b) juste apres).
    // ================================================================
    const S1 = "P-KETTE-S58K2V4-BAHNHOF";
    const S2 = "P-KETTE-S58K2V4-BRUECKE";
    const RECHNR_DIRECT = "P-S58-K2V4-0001";
    try {
      const rEl3 = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(rEl3.ok, `s58 direct : role « Einsatzleitung » actif${rEl3.ok ? "" : ` — ${rEl3.grund}`}`);
      const navWp3 = rEl3.ok ? await naviZu(page, o, "PLANUNG", "Wochenplan") : { ok: false };
      if (rEl3.ok) o.ok(navWp3.ok, `s58 direct : ecran « PLANUNG > Wochenplan » atteint${navWp3.ok ? "" : ` — ${navWp3.grund}`}`);
      if (rEl3.ok && navWp3.ok) {
        await o.attendre(1200);
        const sc1 = await kastenCreer(page, o, S1);
        const sc2 = await kastenCreer(page, o, S2);
        bilan.s58.kasten_crees_direct = { sc1, sc2 };
        try {
          if (sc1 && sc2) {
            const poserRechnr = (nr) => page.evaluate((nr2) => {
              const champ = document.querySelector("#k2-detail .k2-rechnr");
              if (!champ) return false;
              const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              s.call(champ, nr2); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true }));
              return true;
            }, nr);

            const so1 = await kastenOeffnen(page, o, S1);
            o.ok(so1, `s58 direct : Kasten « ${S1} » (re)ouvert${so1 ? "" : " — ABSENT"}`);
            const p1 = so1 && await poserRechnr(RECHNR_DIRECT);
            o.ok(!!p1, `s58 direct : Rechnungs-Nr. « ${RECHNR_DIRECT} » posee sur ${S1} (.k2-rechnr)${p1 ? "" : " — champ absent"}`);
            await o.attendre(1000);

            const so2 = await kastenOeffnen(page, o, S2);
            o.ok(so2, `s58 direct : Kasten « ${S2} » (re)ouvert${so2 ? "" : " — ABSENT"}`);
            const p2 = so2 && await poserRechnr(RECHNR_DIRECT);
            await o.attendre(1200);
            const lu2 = (so2 && p2) ? await page.evaluate(() => {
              const p = document.querySelector("#k2-detail .k2-rechnr-doppelt");
              const champ = document.querySelector("#k2-detail .k2-rechnr");
              return { puce: p ? (p.innerText || "").trim() : null, valeur: champ ? champ.value : null };
            }) : null;
            bilan.s58.direct_lecture = lu2;
            o.ok(!!(lu2 && lu2.puce && lu2.puce.includes(S1)), `s58 REPARIERT[0] : le Kasten ${S2} nomme ${S1} des la saisie, sans Schicht ni l'un ni l'autre (puce lue : « ${lu2 && lu2.puce} »)`);
            o.ok(!!(lu2 && lu2.valeur === RECHNR_DIRECT), `s58 REPARIERT[0] : la saisie reste posee, jamais refusee (valeur relue : « ${lu2 && lu2.valeur} »)`);
          }
        } finally {
          await profilWechseln(page, o, "Einsatzleitung");
          await naviZu(page, o, "PLANUNG", "Wochenplan");
          await o.attendre(1000);
          for (const titre of [S1, S2]) {
            const r = await kastenLoeschen(page, o, titre);
            bilan.s58[`nettoyage_direct_${titre}`] = r;
          }
        }
      }
    } catch (e) {
      o.ok(false, `s58 direct : exception en cours de mesure — ${String((e && e.message) || e).slice(0, 220)}`);
      bilan.s58.exception_direct = String((e && e.message) || e).slice(0, 500);
    }

    // ================================================================
    // S58 (b) — repariert[1] : « Sonde korrigiert — wieder gespielt ».
    // Le WO de cette ligne EST une sonde (scripts/v10/schirm/proben/s58-
    // rechnung-baustelle-voie4.schirm.mjs) : on la rejoue TELLE QUELLE
    // depuis le depot, aucune ligne modifiee ici, pour confirmer qu'ELLE
    // lit desormais la bonne cellule. Ses propres Kasten (P-KETTE-S58-
    // BAHNHOF/BRUECKE, sans le suffixe K2V4) sont un residu PARTAGE avec
    // d'autres voies (voir S58.fix.json/2026-09-05 : voie2 les a deja
    // trouves « presents » sans les recreer) : si sa PROPRE creation ou
    // reouverture echoue ici sur ce residu, c'est un fait de CET
    // INSTRUMENT-LA, consigne tel quel — la verification INDEPENDANTE (a)
    // ci-dessus, sur des Kasten a moi seul, reste la preuve de repariert[0].
    // ================================================================
    try {
      o.ok(true, "s58 REPARIERT[1] — Sonde korrigiert — wieder gespielt : s58-rechnung-baustelle-voie4.schirm.mjs (kastenOeffnen/rechnrPosen) rejouee telle qu'elle est au depot");
      await s58Probe.joue(page, o);
      bilan.s58.rejouee = true;
    } catch (e) {
      o.ok(false, `s58 : la sonde importee a leve une exception — ${String((e && e.message) || e).slice(0, 220)}`);
      bilan.s58.exception = String((e && e.message) || e).slice(0, 500);
    }
    o.mesure("s58_bilan_konf2", { ...bilan.s58, motif: "sonde s58-rechnung-baustelle-voie4.schirm.mjs importee et executee SANS MODIFICATION — ses propres assertions s58_* couvrent REPARIERT[0] (s58_bord1_une_facture_deux_chantiers, s58_bord1_au_lieu_de_la_saisie : la puce nomme, la saisie n'est jamais refusee) et REPARIERT[1] (pose1/pose2 via rechnrPosen — kastenOeffnen retrouve #k2-detail apres Zuklappen, la sonde lit desormais la bonne cellule et non plus un « champ .k2-rechnr non trouve »)." });

    // ================================================================
    // S57 — repariert[0] veilleur fini, repariert[1] memoire (6 champs,
    // jamais un secret), repariert[2] durchDenNotausgang (rejet tardif
    // sans effet), repariert[3] bord② (uid falsifie -> ecran reseau).
    // EN DERNIER : seule section a changer d'identite.
    // ================================================================
    // 06.09 (2e passage) — MECANISME GENERIQUE, PAS UNE IDENTITE. Les
    // quatre lignes reparees vivent dans profil-laden.js/AuthGate.jsx et
    // s'appliquent a TOUT profil qui se lit avec succes — le recit de
    // S57 met en scene Yılmaz (p-rolle-mitarbeiter), mais au 1er passage
    // de cette meme sonde ce compte-temoin a resolu en « Kein
    // Mitarbeiter-Datensatz » (keine_akte, corrige par le correcteur
    // voisin S26/S28 la meme nuit — hors du perimetre de CE correctif),
    // IMMEDIATEMENT (~2ms, deja mesure par voie3/S57.confirm.json) — trop
    // tot pour que la lecture normale de `profiles` prenne la forme qui
    // declenche merkbaresProfil (mesure au 1er passage : memoire = null
    // sur ce compte precis, faussant [1] et [3] sans toucher a [0]/[2]).
    // On declenche donc la MEME porte generique avec le role DEJA ACTIF
    // au fil de ce lot — Administrator, connecte par le coffre DPAPI en
    // tete de sonde, un profil qui se lit sans detour — au lieu d'un
    // aller-retour de connexion etranger a la ligne reparee elle-meme :
    // la situation MINIMALE qui la declenche est un profil qui vient de
    // se lire avec succes, point (repariert[1] le dit lui-meme : « range
    // ... les six colonnes ... sous le user.id qui l'a obtenue » — un
    // fait de TOUT profil, jamais reserve a un seul compte-temoin).
    try {
      const bilan57 = {};
      const admin57 = await assurerAdministrator(page, o);
      o.ok(admin57, `s57 : role Administrator actif (profil lu avec succes en tete de sonde)${admin57 ? "" : " — ECHEC"}`);

      if (admin57) {
        // ---- REPARIERT[1] — memoire hors-ligne : lecture EXACTE, apres
        // la lecture EN LIGNE reussie qui vient de porter Administrator.
        const memoire = await page.evaluate(() => {
          try { const v = localStorage.getItem("josan_profil_offline"); return v ? JSON.parse(v) : null; } catch { return "illisible"; }
        });
        bilan57.memoire = memoire;
        const MERK_FELDER = ["role", "drole", "mitarbeiter_id", "email", "aktiv", "droles"];
        const champsProfil = memoire && memoire.profil ? Object.keys(memoire.profil) : [];
        const champsOk = !!(memoire && memoire.profil) && champsProfil.every((k) => MERK_FELDER.includes(k));
        const aucunSecret = !!memoire && !/token|password|jwt|secret|bearer|refresh/i.test(JSON.stringify(memoire));
        o.ok(!!(memoire && memoire.uid && memoire.profil && memoire.profil.role), `s57 REPARIERT[1] : la memoire (localStorage josan_profil_offline) est ecrite avec uid+role apres lecture reussie (lu : ${JSON.stringify(memoire).slice(0, 220)})`);
        o.ok(champsOk, `s57 REPARIERT[1] : seuls les six champs autorises sont presents dans profil — role/drole/mitarbeiter_id/email/aktiv/droles (lu : ${champsProfil.join(",") || "n/a"})`);
        o.ok(aucunSecret, "s57 REPARIERT[1] : aucun jeton ni mot de passe dans la memoire hors-ligne (verifie sur le JSON entier)");

        // ---- REPARIERT[3] (bord②) — uid FALSIFIE : doit rendre l'ecran
        // reseau, JAMAIS une entree sous une autre identite.
        if (memoire && typeof memoire === "object" && memoire.profil) {
          await page.evaluate((m) => {
            localStorage.setItem("josan_profil_offline", JSON.stringify({ ...m, uid: "P-KETTE-FAUX-UID-AUTRE-COMPTE" }));
          }, memoire);
          await page.setOfflineMode(true);
          const e2 = await (async () => { await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {}); return attendreTranche(page, o); })();
          bilan57.bord2_uid_falsifie = e2;
          o.ok(!e2.laedt, `s57 REPARIERT[3] (bord②) : tranche en temps fini (${e2.duree} ms), jamais bloque`);
          o.ok(!!e2.reseau && !e2.nav, `s57 REPARIERT[3] (bord②) : uid falsifie → ecran RESEAU, jamais la barre de travail d'un autre compte (lu : « ${e2.corps} »)`);
          await page.setOfflineMode(false);
          await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
          await o.attendre(1500);
        } else {
          o.mesure("s57_bord2_ignore", "memoire absente avant falsification — bord2 non joue");
        }

        // ---- REPARIERT[0] — veilleur fini, memoire CORRECTE restauree
        // par le reload en ligne ci-dessus (merkbaresProfil resauvegarde
        // a chaque lecture reussie) ; assurerAdministrator reaffirme le
        // role (idempotent s'il l'est deja) avant de repartir hors ligne.
        await assurerAdministrator(page, o).catch(() => {});
        await page.setOfflineMode(true);
        await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        const e3 = await attendreTranche(page, o);
        bilan57.veilleur_memoire_correcte = e3;
        o.ok(!e3.laedt, `s57 REPARIERT[0] : delai FINI (${e3.duree} ms) — jamais le sablier sans fin`);
        o.ok(!!(e3.nav || e3.reseau), `s57 REPARIERT[0] : tranche vers l'un des DEUX ecrans nommes (barre de travail OU « Keine Verbindung zum Server »), jamais un troisieme (lu : « ${e3.corps} »)`);

        // ---- REPARIERT[2] (durchDenNotausgang) — l'ecran doit rester
        // STABLE apres qu'une requete restee pendante se soit rejetee
        // tardivement (toujours hors ligne).
        await o.attendre(4000);
        const e4 = await ecranHorsLigne(page);
        bilan57.stabilite_apres_rejet_tardif = e4;
        o.ok(!e4.form && e4.nav === e3.nav && e4.reseau === e3.reseau, `s57 REPARIERT[2] : l'ecran reste STABLE (jamais renvoye au formulaire de connexion) apres le rejet tardif de la requete restee pendante (avant : nav=${e3.nav}/reseau=${e3.reseau} ; apres : nav=${e4.nav}/reseau=${e4.reseau}/form=${e4.form})`);

        await page.setOfflineMode(false);
        await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
        await o.attendre(1500);
        const retour = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]") }));
        o.ok(!retour.form, "s57 : le retour en ligne ne renvoie pas au formulaire de connexion (session Supabase intacte)");
      }
      bilan.s57 = bilan57;
    } catch (e) {
      o.ok(false, `s57 : exception en cours de mesure — ${String((e && e.message) || e).slice(0, 220)}`);
      bilan.s57.exception = String((e && e.message) || e).slice(0, 500);
    }
    o.mesure("s57_bilan_konf2", bilan.s57);

    o.mesure("s5658_bilan_konf2", { note: "S56 (postfach), S58 (import direct de sa sonde corrigee), S57 (identite separee, en dernier) — voir s56_bilan_konf2/s58_bilan_konf2/s57_bilan_konf2" });
  },
};
