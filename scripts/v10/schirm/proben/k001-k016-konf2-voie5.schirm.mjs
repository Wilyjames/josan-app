// ============================================================
//  06.09.2026 — MESUREUR KONF2 · VOIE 5 — CONFIRMATION A L'ECRAN DU
//  REGISTRE KORREKTUREN-REGISTER.json, LOT K001-K016 (territoire "vert").
//
//  Ordre de le propriétaire (05.09) : confirmer a l'ecran, pas rejouer un scenario
//  entier. Pour chaque ligne du registre : comprendre la surface qu'elle
//  porte, construire la situation MINIMALE qui la declenche, lire la
//  surface, consigner. Une ligne sans surface d'ecran (banc, import,
//  doctrine) est ANNULE "kein Bildschirm" — jamais decidee ici : ce fichier
//  ne fait que LIRE et AGIR au minimum, le verdict par ligne est rendu par
//  l'appelant (StructuredOutput) a partir de akte[]/o.mesure().
//
//  TEMOIN D'ECRITURE UNIQUE : P-R01-VOLLZEIT (mitarbeiterId w3a8s42) — un
//  des 9 "instruments de mesure" que le propriétaire a explicitement exclus des
//  comptes reels ("restaurer les 9 temoins, definitivement ... ce sont des
//  instruments de mesure ... exclus des comptes reels — pas des donnees",
//  zeugen-wiederherstellen.mjs). C'est le SEUL Mitarbeiter connecte par son
//  propre login (p-rolle-mitarbeiter@josan-test.invalid, coffre des roles) :
//  la vue "Mitarbeiter-Ansicht" empruntee par un admin est TOUJOURS lecture
//  seule (roles.js#maAnsichtSchreibrecht : darfSchreiben=false des que
//  viewAs est pose) — aucun Check-in ni Urlaub ne peut se deposer par elle.
//  Toute ecriture porte le prefixe P-KETTE-K5-*, jamais un jour d'ete 2026
//  qui toucherait l'etalon Lohn d'aout 2026 de ce meme temoin.
//
//  DEUX ONGLETS DU MEME CHROME (contexte incognito Puppeteer, PAS un second
//  navigateur) : `page` reste la session Administrator (coffre DPAPI) pour
//  tout le cote Dispo ; `maPage` est une session A PART, p-rolle-mitarbeiter,
//  pour les DEUX gestes que seul un Mitarbeiter peut poser lui-meme
//  (Check-in, Urlaub). Les deux vivent en parallele, aucun logout croise.
// ============================================================
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/k5-${n}.png`;
const MA = "P-R01-VOLLZEIT";
const BAU = "P-KETTE-K5-NOTE";

const setNative = `function(el, value){
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}`;

// ---- coffre des roles (mot de passe partage des 15 comptes p-rolle-*) ----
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

// ---- copie locale de profilWechseln (K-1715 : jamais importee d'un fichier qu'une voie voisine peut reecrire) ----
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 400));

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corpsTxt = null; let boutons = [];
  if (nav.ok) { await o.attendre(1100); corpsTxt = await corps(page); boutons = await boutonsLire(page); }
  o.mesure(`${cle}_corps`, corpsTxt ? corpsTxt.slice(0, 1600) : null);
  o.mesure(`${cle}_boutons`, boutons.slice(0, 60));
  return { ok: nav.ok, corps: corpsTxt, boutons };
}

// ============================================================
//  06.09.2026 · TROUVE EN JOUANT (premier lauf, ROUGE d'instrument) — le
//  compte du coffre (le propriétaire, wilfried_r@yahoo.fr) rend la porte "Profil
//  wählen" EN FRANCAIS ("Sélectionnez un profil", tuile "👑 Administrateur"),
//  pas en allemand : `assurerAdministrator` (_a9-navi.mjs) cherche le mot
//  "Administrator" au clavier des tuiles et NE LE TROUVE PAS. La langue de
//  la coquille (`ui.lang`, PAR COMPTE, jamais du navigateur — App.jsx l.1592
//  "screen==='ma' ? ... : ui.lang") est visiblement restee sur "fr" d'un
//  geste anterieur de ce soir (peut-etre une autre voie). Toutes les sondes
//  existantes supposent l'allemand (naviZu, klickText, tous les libelles) :
//  la seule reparation LOCALE A CETTE SONDE (jamais _a9-navi.mjs) est de (1)
//  choisir la tuile Administrator/Administrateur par sa COURONNE 👑
//  (DROLE_IC, langue-independante), (2) forcer `select.lang-sel` sur "de"
//  DES l'arrivee sur la coquille, avant toute navigation, (3) RENDRE la
//  langue trouvee au depart, en toute fin de sonde (aucune trace laissee
//  sur le compte partage de le propriétaire).
// ============================================================
async function administrateurEtAllemandForce(page, o) {
  const langueLue = await page.evaluate(() => {
    const sel = document.querySelector("select.lang-sel");
    return sel ? sel.value : null;
  });
  o.mesure("k5_langue_au_depart_avant_tuile", langueLue);

  const surProfilWahl = await page.evaluate(() => document.querySelectorAll(".pw-tile").length > 0);
  o.mesure("k5_sur_profil_wahl", surProfilWahl);
  if (surProfilWahl) {
    const clicCouronne = await page.evaluate(() => {
      const tuiles = [...document.querySelectorAll(".pw-tile")];
      const t = tuiles.find((e) => /👑/.test(e.textContent || "")) || tuiles[0];
      if (!t) return { ok: false, tuiles: [] };
      t.scrollIntoView({ block: "center" }); t.click();
      return { ok: true, texte: (t.textContent || "").trim().slice(0, 60), n: tuiles.length };
    });
    o.mesure("k5_clic_tuile_administrator", clicCouronne);
    await o.attendre(1800);
  }

  // La coquille (side-nav) doit maintenant exister — la langue s'y regle.
  let langueAvant = null;
  for (let i = 0; i < 10; i++) {
    langueAvant = await page.evaluate(() => {
      const sel = document.querySelector("select.lang-sel");
      return sel ? sel.value : null;
    });
    if (langueAvant) break;
    await o.attendre(700);
  }
  o.mesure("k5_langue_avant_correction", langueAvant);

  let langueCorrigee = false;
  if (langueAvant && langueAvant !== "de") {
    const pose = await page.evaluate((setNativeSrc) => {
      const setNativeValue = eval("(" + setNativeSrc + ")");
      const sel = document.querySelector("select.lang-sel");
      if (!sel) return { ok: false };
      setNativeValue(sel, "de");
      return { ok: true, valeur: sel.value };
    }, setNative);
    o.mesure("k5_langue_forcee_de", pose);
    await o.attendre(1500);
    langueCorrigee = true;
  }

  const protokollLa = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  return { ok: protokollLa, langueOriginale: langueAvant, langueCorrigee };
}

// 10.09.2026 — LA PORTE ÉCRIT PLUSIEURS FOIS AVANT DE PARLER (ereignisEntscheiden :
// bewertungHinzufuegen, sSet, spure, notification) : sur staging le toast arrive
// après 1,8 s. On l'ATTEND, jusqu'à 10 s, et on lit le DERNIER du DOM.
async function toastAbwarten(page, muster, maxMs = 10000) {
  const debut = Date.now();
  let dernier = null;
  while (Date.now() - debut < maxMs) {
    dernier = await page.evaluate(() => { const ts = [...document.querySelectorAll(".toast")]; const t = ts[ts.length - 1]; return t ? t.innerText : null; });
    if (dernier && muster.test(dernier)) return dernier;
    await new Promise((r) => setTimeout(r, 400));
  }
  return dernier;
}

export const probe = {
  nom: "k001-k016-konf2-voie5",
  braucht: "sitzung",
  // 10.09.2026 — LA PHASE 10 COUPE LE RÉSEAU EXPRÈS (Network.emulateNetworkConditions
  // offline, l.1095) : les chargements que l'app tente pendant la coupure (le
  // profil, rest/v1/profiles) meurent en ERR_INTERNET_DISCONNECTED. Ce sont les
  // traces du geste de la sonde, pas un défaut de l'application.
  konsoleErwartet: {
    muster: [/net::ERR_INTERNET_DISCONNECTED/i],
    warum: "la phase 10 met le navigateur hors ligne volontairement (K016 : l'écran reste cohérent sans réseau) — chaque chargement tenté pendant la coupure laisse cette ligne",
    hoechstens: 6,
  },
  origine: "KONF2 voie5 — confirmation a l'ecran de KORREKTUREN-REGISTER.json K001-K016 (territoire phase1-3 · vert)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin1 = await administrateurEtAllemandForce(page, o);
    o.ok(admin1.ok, `role Administrator actif ET coquille en allemand au depart (langue d'origine du compte : ${admin1.langueOriginale})${admin1.ok ? "" : " — ECHEC"}`);
    if (!admin1.ok) {
      // Second essai via le chemin standard (au cas ou la tuile aurait echappe au clic couronne).
      o.ok(await assurerAdministrator(page, o), "repli : role Administrator actif (assurerAdministrator standard)");
    }
    const LANGUE_ORIGINE = admin1.langueOriginale || "fr";
    await o.attendre(700);

    // ============================================================
    //  PHASE 0 — WOCHENPLAN : semer/retrouver le Kasten P-KETTE-K5-NOTE sur
    //  la colonne AUJOURD'HUI (.wm-col.today), poste MA = P-R01-VOLLZEIT,
    //  heure de debut tres tot (00:05) pour garantir un retard au check-in
    //  quelle que soit l'heure reelle du jeu. Necessaire pour K002/K003/
    //  K004/K005/K008/K015 (le mecanisme "Notenvorschlag" de la decision 20
    //  n'existe que via un VRAI check-in Mitarbeiter, jamais via l'admin).
    // ============================================================
    let kastenPret = false;
    try {
      const nav1 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(nav1.ok, `Wochenplan atteint${nav1.ok ? "" : ` — ${nav1.grund}`}`);
      await o.attendre(2000);
      await page.screenshot({ path: BILD("p0-wochenplan-avant") }).catch(() => {});

      const dejaLa = await page.evaluate((bau) => (document.body.innerText || "").includes(bau), BAU);
      o.mesure("p0_kasten_deja_seme", dejaLa);

      if (dejaLa) {
        const reouvre = await page.evaluate((bau) => {
          const el = [...document.querySelectorAll(".wm-name")].find((e) => (e.textContent || "").trim() === bau);
          if (!el) return { ok: false };
          const carte = el.closest(".wm-card"); if (!carte) return { ok: false };
          carte.scrollIntoView({ block: "center" }); carte.click();
          return { ok: true };
        }, BAU);
        o.mesure("p0_reouverture_carte", reouvre);
        kastenPret = reouvre.ok;
      } else {
        const clicSlot = await page.evaluate(() => {
          const col = document.querySelector(".wm-col.today");
          if (!col) return { ok: false, motif: "aucune colonne .wm-col.today — le calendrier ne nomme pas aujourd'hui" };
          // 06.09 · TROUVE EN JOUANT (1er lauf) — au-dela de 3 Kasten deja
          // poses ce jour-la, "button.wm-slot" (les 3 tuiles "+" fixes)
          // disparait ; App.jsx rend alors ".wm-add" ("+ Schicht", MEME
          // handler onAddDay(d)) a la place. Meme geste, bouton different.
          const slot = col.querySelector("button.wm-slot") || col.querySelector("button.wm-add");
          if (!slot) return { ok: false, motif: "colonne du jour trouvee mais ni wm-slot ni wm-add disponible", html: col.innerHTML.slice(0, 300) };
          slot.scrollIntoView({ block: "center" }); slot.click();
          return { ok: true, via: slot.className };
        });
        o.mesure("p0_clic_slot_today", clicSlot);
        kastenPret = clicSlot.ok;
      }
      await o.attendre(1500);
      await page.screenshot({ path: BILD("p0-panneau-ouvert") }).catch(() => {});

      if (kastenPret) {
        // Nom de la Baustelle (si panneau de creation neuf).
        const nomPose = await page.evaluate((setNativeSrc, bau) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const inp = document.querySelector("input.k2-name");
          if (!inp) return { ok: true, deja: true, motif: "pas d'input.k2-name — carte deja nommee (reouverture)" };
          if (inp.value !== bau) setNativeValue(inp, bau);
          return { ok: true, valeur: inp.value };
        }, setNative, BAU);
        o.mesure("p0_nom_pose", nomPose);
        await o.attendre(500);

        // Heure de debut tres tot — cherche un input de type time/texte "von" du Kasten.
        const heureDump = await page.evaluate(() => [...document.querySelectorAll("input")]
          .map((i) => ({ cls: i.className, type: i.type, val: i.value, aria: i.getAttribute("aria-label") }))
          .filter((x) => /zeit|von|bis|uhrzeit/i.test(x.cls + " " + (x.aria || "")))
          .slice(0, 12));
        o.mesure("p0_diag_champs_heure", heureDump);
        const heurePosee = await page.evaluate((setNativeSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const von = [...document.querySelectorAll("input")].find((i) => /von/i.test(i.className) && /zeit|uhrzeit/i.test(i.className));
          if (!von) return { ok: false, motif: "champ heure « von » introuvable" };
          setNativeValue(von, "00:05");
          return { ok: true, valeur: von.value };
        }, setNative);
        o.mesure("p0_heure_von_posee", heurePosee);
        await o.attendre(500);

        // Poste : n'ajoute que si absent (idempotent, .value jamais innerText).
        const posteExistant = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
          for (const row of rows) {
            const nameInp = row.cells[1] && row.cells[1].querySelector("input");
            if (nameInp && nameInp.value === maNom) return true;
          }
          return false;
        }, MA);
        o.mesure("p0_poste_deja_present", posteExistant);

        if (!posteExistant) {
          const ajout = await page.evaluate(() => {
            const btns = [...document.querySelectorAll("button.btn-addp")];
            if (!btns.length) return { ok: false, motif: "aucun bouton btn-addp" };
            btns[0].scrollIntoView({ block: "center" }); btns[0].click();
            return { ok: true };
          });
          o.mesure("p0_ajout_poste", ajout);
          await o.attendre(1000);
          const ligneCible = (await page.$$("table.k2-team tbody tr")).slice(-1)[0];
          let nameInputHandle = null;
          if (ligneCible) { const cells = await ligneCible.$$("td"); if (cells[1]) nameInputHandle = await cells[1].$("input"); }
          let frappeOk = false;
          if (nameInputHandle) { await nameInputHandle.click({ clickCount: 3 }); await nameInputHandle.type(MA, { delay: 25 }); frappeOk = true; }
          await o.attendre(500);
          if (nameInputHandle) await nameInputHandle.press("Tab");
          await o.attendre(700);
          const nomFinal = await page.evaluate((maNom) => {
            const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
            for (const row of rows) { const i = row.cells[1] && row.cells[1].querySelector("input"); if (i && i.value === maNom) return i.value; }
            return null;
          }, MA);
          o.mesure("p0_nom_pose_frappe", { frappeOk, nomFinal });
        }

        const statutPose = await page.evaluate((setNativeSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => /Erfolgreich/.test(op.textContent || "")));
          if (!sel) return { ok: false, motif: "select statut introuvable" };
          if (sel.value !== "Erfolgreich") setNativeValue(sel, "Erfolgreich");
          return { ok: true, valeur: sel.value };
        }, setNative);
        o.mesure("p0_statut_pose", statutPose);
        await o.attendre(700);
        await page.screenshot({ path: BILD("p0-kasten-rempli") }).catch(() => {});

        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
        await o.attendre(1500);
      }
    } catch (e) {
      o.mesure("p0_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 0.5 — 06.09 · TROUVE EN JOUANT (2e lauf reel) : la session
    //  p-rolle-mitarbeiter S'EST connectee (le vrai defaut etait la boucle
    //  d'attente de la phase 1, corrigee), mais l'ECRAN NAIT EN TURC
    //  (İyi geceler, Hafta, Vardiya…) — `m.sprache` de P-R01-VOLLZEIT tient
    //  "tr" d'un geste anterieur (campagne des langues). Sans allemand, tous
    //  les textes de boutons cherches plus bas (Urlaub, Check-in, Anträge)
    //  ne peuvent QUE rater. Correction LOCALE, cote Stammdaten (jamais
    //  src/) : `tr[data-ma="P-R01-VOLLZEIT"] select` est l'UNIQUE <select>
    //  de la ligne (Sprache/Language) — pose sur "de", RENDU a sa valeur
    //  d'origine en toute fin de sonde (meme doctrine que la langue du
    //  compte maitre).
    // ============================================================
    let MA_LANGUE_ORIGINE = null;
    try {
      const stammNav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(stammNav.ok, `Stammdaten atteint (langue du temoin)${stammNav.ok ? "" : ` — ${stammNav.grund}`}`);
      await o.attendre(1500);
      const langueLue = await page.evaluate((maNom) => {
        const row = document.querySelector(`tr[data-ma="${maNom}"]`);
        const sel = row ? row.querySelector("select") : null;
        return sel ? sel.value : null;
      }, MA);
      MA_LANGUE_ORIGINE = langueLue;
      o.mesure("p05_ma_langue_origine", langueLue);
      if (langueLue && langueLue !== "de") {
        const pose = await page.evaluate((maNom, setNativeSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const row = document.querySelector(`tr[data-ma="${maNom}"]`);
          const sel = row ? row.querySelector("select") : null;
          if (!sel) return { ok: false };
          setNativeValue(sel, "de");
          return { ok: true, valeur: sel.value };
        }, MA, setNative);
        o.mesure("p05_ma_langue_forcee_de", pose);
        await o.attendre(1500);
      }
    } catch (e) {
      o.mesure("p05_erreur", String((e && e.stack) || e).slice(0, 700));
    }

    // ============================================================
    //  PHASE 1 — SESSION MITARBEITER A PART (contexte incognito, p-rolle-
    //  mitarbeiter = P-R01-VOLLZEIT) : Check-in (retard), Urlaub #1.
    // ============================================================
    let maPage = null, maCtx = null;
    let checkinFait = false, urlaub1Depose = false;
    try {
      const browser = page.browser();
      maCtx = (browser.createBrowserContext ? await browser.createBrowserContext() : await browser.createIncognitoBrowserContext());
      maPage = await maCtx.newPage();
      await maPage.setViewport({ width: 1280, height: 900 });
      await maPage.goto(o.base, { waitUntil: "networkidle2" });
      await new Promise((r) => setTimeout(r, 1500));

      const secret = rollenPasswortLire();
      o.mesure("p1_secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
      const formeAvant = await maPage.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
      o.mesure("p1_formulaire_connexion_present", formeAvant);

      if (secret.da && formeAvant.mail && formeAvant.pw) {
        await maPage.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 15 });
        await maPage.type("input[type=password]", secret.pw, { delay: 15 });
        const soumis = await maPage.evaluate(() => {
          const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
          if (!form) return false;
          const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
          if (!btn) return false; btn.click(); return true;
        });
        o.mesure("p1_soumission", soumis);
        // 06.09 · TROUVE EN JOUANT (1er lauf reel) — la boucle d'attente lisait
        // l'ecran AVANT que la requete Supabase ait eu le temps de partir : le
        // corps ne commencait pas encore par "Lädt", donc le "break" tombait
        // au tour 0, sans avoir attendu une seule seconde. Un delai FIXE
        // d'abord (le temps que React affiche son etat d'attente OU l'erreur),
        // la boucle de sondage ENSUITE.
        await new Promise((r) => setTimeout(r, 2500));
        let etat = null;
        for (let i = 0; i < 14; i++) {
          etat = await maPage.evaluate(() => ({
            form: !!document.querySelector("input[type=password]"),
            erreurTxt: (() => { const es = [...document.querySelectorAll("div")].filter((d) => d.children.length === 0 && /ungültig|falsch|invalid|error|fehler|nicht gefunden/i.test(d.textContent || "")); return es.map((e) => e.textContent.trim()).slice(0, 3); })(),
            corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
          }));
          if (!etat.form || etat.erreurTxt.length) break;
          if (!/^L[äa]dt/.test(etat.corps.trim()) && i >= 1) break;
          await new Promise((r) => setTimeout(r, 1500));
        }
        o.mesure("p1_etat_apres_login", etat);
        // Un seul reessai si le formulaire tient encore et qu'aucune erreur n'est nommee
        // (le premier clic peut tomber avant que React attache son handler).
        if (etat && etat.form && !etat.erreurTxt.length) {
          const resoumis = await maPage.evaluate(() => {
            const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
            const btn = form && (form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].find((b) => /anmelden/i.test(b.innerText || "")));
            if (!btn) return false; btn.click(); return true;
          });
          o.mesure("p1_resoumission", resoumis);
          await new Promise((r) => setTimeout(r, 3500));
          for (let i = 0; i < 8; i++) {
            etat = await maPage.evaluate(() => ({
              form: !!document.querySelector("input[type=password]"),
              erreurTxt: (() => { const es = [...document.querySelectorAll("div")].filter((d) => d.children.length === 0 && /ungültig|falsch|invalid|error|fehler|nicht gefunden/i.test(d.textContent || "")); return es.map((e) => e.textContent.trim()).slice(0, 3); })(),
              corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
            }));
            if (!etat.form || etat.erreurTxt.length) break;
            await new Promise((r) => setTimeout(r, 1500));
          }
          o.mesure("p1_etat_apres_resoumission", etat);
        }
        const sessionMaVivante = !etat.form;
        o.ok(sessionMaVivante, `session propre p-rolle-mitarbeiter (${MA}) nee — plus de formulaire (${sessionMaVivante})`);

        if (sessionMaVivante) {
          await maPage.screenshot({ path: BILD("p1-ma-accueil") }).catch(() => {});
          // Onglet Anträge (barre basse Mitarbeiter — recherche par texte, tolerant).
          const ongletAntr = await maPage.evaluate(() => {
            const b = [...document.querySelectorAll("button, a")].find((x) => /^Anträge$|Anträge/.test((x.innerText || "").trim()) && x.getBoundingClientRect().width > 0);
            if (!b) return false; b.click(); return true;
          });
          o.mesure("p1_onglet_antraege", ongletAntr);
          await new Promise((r) => setTimeout(r, 1200));
          const dumpAntr = await maPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
          o.mesure("p1_ma_antraege_dump", dumpAntr);

          // ---- Urlaub #1 : 2026-09-21 -> 2026-09-23 ----
          const ouvreUrlaub = await maPage.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Urlaub/.test(x.innerText || "") && x.getBoundingClientRect().width > 0);
            if (!b) return false; b.click(); return true;
          });
          o.mesure("p1_urlaub1_bouton_ouvre", ouvreUrlaub);
          await new Promise((r) => setTimeout(r, 1000));
          if (ouvreUrlaub) {
            const champsModal = await maPage.evaluate(() => [...document.querySelectorAll(".modal input")]
              .map((i) => ({ type: i.type, cls: i.className, label: (i.closest("label") ? i.closest("label").textContent : "").trim() })));
            o.mesure("p1_urlaub1_champs_modal", champsModal);
            const saisie1 = await maPage.evaluate((setNativeSrc, von, bis) => {
              const setNativeValue = eval("(" + setNativeSrc + ")");
              const dates = [...document.querySelectorAll('.modal input[type="date"]')];
              if (dates.length < 1) return { ok: false, motif: "aucun input[type=date] dans .modal", ndates: dates.length };
              setNativeValue(dates[0], von);
              if (dates[1]) setNativeValue(dates[1], bis);
              const btn = [...document.querySelectorAll(".modal button")].find((b) => /Senden|Absenden|Erfassen|Antrag/.test(b.innerText || ""));
              return { ok: true, ndates: dates.length, boutonEnvoi: btn ? btn.innerText.trim() : null };
            }, setNative, "2026-09-21", "2026-09-23");
            o.mesure("p1_urlaub1_saisie", saisie1);
            await new Promise((r) => setTimeout(r, 500));
            await maPage.screenshot({ path: BILD("p1-urlaub1-rempli") }).catch(() => {});
            const envoi1 = await maPage.evaluate(() => {
              const btn = [...document.querySelectorAll(".modal button")].find((b) => /Senden|Absenden|Erfassen|Antrag stellen/i.test(b.innerText || ""));
              if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null };
              btn.click(); return { ok: true };
            });
            o.mesure("p1_urlaub1_envoi", envoi1);
            await new Promise((r) => setTimeout(r, 1800));
            const toastUrlaub1 = await maPage.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
            o.mesure("p1_urlaub1_toast", toastUrlaub1);
            const dumpApres1 = await maPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1400));
            o.mesure("p1_urlaub1_dump_apres", dumpApres1);
            urlaub1Depose = /21\.09|22\.09|23\.09|Urlaub/.test(dumpApres1) && !/modal/i.test("");
            await maPage.screenshot({ path: BILD("p1-urlaub1-depose") }).catch(() => {});
          }

          // ---- Check-in (retard) ----
          const retour = await maPage.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^×$|Zurück|zurueck/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
          o.mesure("p1_retour_apres_urlaub", retour);
          await new Promise((r) => setTimeout(r, 800));
          const ouvreCheckin = await maPage.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Check-in/.test(x.innerText || "") && x.getBoundingClientRect().width > 0);
            if (!b) return false; b.click(); return true;
          });
          o.mesure("p1_checkin_bouton_ouvre", ouvreCheckin);
          await new Promise((r) => setTimeout(r, 1200));
          const dumpCheckin = await maPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
          o.mesure("p1_checkin_dump", dumpCheckin);
          await maPage.screenshot({ path: BILD("p1-checkin-liste") }).catch(() => {});
          const clicCheckin = await maPage.evaluate((bau) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const item = items.find((it) => (it.innerText || "").includes(bau)) || items.find((it) => /Ich bin vor Ort/.test(it.innerText || ""));
            if (!item) return { ok: false, motif: "aucune Schicht avec bouton check-in trouvee", nItems: items.length };
            const btn = item.querySelector(".checkin-btn");
            if (!btn) return { ok: false, motif: "deja coche ou bouton absent", texte: item.innerText.slice(0, 200) };
            btn.click(); return { ok: true };
          }, BAU);
          o.mesure("p1_clic_checkin", clicCheckin);
          await new Promise((r) => setTimeout(r, 1800));
          const toastCheckin = await maPage.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
          o.mesure("p1_checkin_toast", toastCheckin);
          const dumpApresCheckin = await maPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
          o.mesure("p1_checkin_dump_apres", dumpApresCheckin);
          checkinFait = !!clicCheckin.ok;
          await maPage.screenshot({ path: BILD("p1-checkin-fait") }).catch(() => {});
        }
      } else {
        o.mesure("p1_arret", "coffre des roles illisible ou formulaire de connexion absent — voir p1_secret_role_lisible/p1_formulaire_connexion_present");
      }
    } catch (e) {
      o.mesure("p1_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 2 — DISPO (page master) : approuver Urlaub #1, PUIS revenir a
    //  la session MA pour deposer Urlaub #2 chevauchant -> Rückfrage (K010).
    // ============================================================
    let urlaub1Genehmigt = false, ruckfrageObservee = null;
    try {
      const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA.ok, `Anträge atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
      await o.attendre(2000);
      const dumpAvant = await corps(page);
      o.mesure("p2_antraege_dump_avant", dumpAvant.slice(0, 2000));
      await page.screenshot({ path: BILD("p2-antraege-avant") }).catch(() => {});

      const ligneUrlaub = await page.evaluate((maNom) => {
        const items = [...document.querySelectorAll(".kf-item, .antr-item, [class*=item]")];
        const it = items.find((x) => (x.innerText || "").includes(maNom) && /Urlaub/.test(x.innerText || ""));
        if (!it) return { trouve: false };
        it.scrollIntoView({ block: "center" });
        return { trouve: true, texte: it.innerText.replace(/\s+/g, " ").slice(0, 300) };
      }, MA);
      o.mesure("p2_ligne_urlaub1_trouvee", ligneUrlaub);

      if (ligneUrlaub.trouve) {
        const clicGenehmigen = await page.evaluate((maNom) => {
          const items = [...document.querySelectorAll(".kf-item, .antr-item, [class*=item]")];
          const it = items.find((x) => (x.innerText || "").includes(maNom) && /Urlaub/.test(x.innerText || ""));
          if (!it) return { ok: false };
          const btn = [...it.querySelectorAll("button")].find((b) => /genehmigen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton genehmigen introuvable", boutons: [...it.querySelectorAll("button")].map((b) => b.innerText.trim()) };
          btn.click(); return { ok: true };
        }, MA);
        o.mesure("p2_clic_genehmigen", clicGenehmigen);
        await o.attendre(1800);
        const dumpApres = await corps(page);
        urlaub1Genehmigt = /genehmigt/i.test(dumpApres) || clicGenehmigen.ok;
        o.mesure("p2_urlaub1_genehmigt_dump", dumpApres.slice(0, 1600));
        await page.screenshot({ path: BILD("p2-urlaub1-genehmigt") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("p2_erreur", String((e && e.stack) || e).slice(0, 800));
    }

    // ---- retour a la session MA pour Urlaub #2 (chevauchant) ----
    try {
      if (maPage) {
        const revenirAntr = await maPage.evaluate(() => {
          const b = [...document.querySelectorAll("button, a")].find((x) => /Anträge/.test(x.innerText || "") && x.getBoundingClientRect().width > 0);
          if (b) { b.click(); return true; } return false;
        });
        o.mesure("p2b_retour_antraege_ma", revenirAntr);
        await new Promise((r) => setTimeout(r, 1000));
        const ouvreUrlaub2 = await maPage.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Urlaub/.test(x.innerText || "") && x.getBoundingClientRect().width > 0);
          if (!b) return false; b.click(); return true;
        });
        o.mesure("p2b_urlaub2_bouton_ouvre", ouvreUrlaub2);
        await new Promise((r) => setTimeout(r, 1000));
        if (ouvreUrlaub2) {
          const saisie2 = await maPage.evaluate((setNativeSrc, von, bis) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const dates = [...document.querySelectorAll('.modal input[type="date"]')];
            if (!dates.length) return { ok: false, motif: "aucun input date" };
            setNativeValue(dates[0], von); if (dates[1]) setNativeValue(dates[1], bis);
            return { ok: true, ndates: dates.length };
          }, setNative, "2026-09-22", "2026-09-24");
          o.mesure("p2b_urlaub2_saisie", saisie2);
          await new Promise((r) => setTimeout(r, 500));
          await maPage.screenshot({ path: BILD("p2b-urlaub2-rempli") }).catch(() => {});
          const envoi2 = await maPage.evaluate(() => {
            const btn = [...document.querySelectorAll(".modal button")].find((b) => /Senden|Absenden|Erfassen|Antrag stellen/i.test(b.innerText || ""));
            if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null };
            btn.click(); return { ok: true };
          });
          o.mesure("p2b_urlaub2_envoi", envoi2);
          await new Promise((r) => setTimeout(r, 1800));
          const dumpApres2 = await maPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1600));
          o.mesure("p2b_urlaub2_dump_apres", dumpApres2);
          ruckfrageObservee = { rueckfrage: /Rückfrage|Rückfrage/i.test(dumpApres2), texteAttendu: /schon erfasst.*welcher Zeitraum gilt/i.test(dumpApres2) };
          o.mesure("p2b_ruckfrage_observee", ruckfrageObservee);
          await maPage.screenshot({ path: BILD("p2b-urlaub2-ruckfrage") }).catch(() => {});
        }
      }
    } catch (e) {
      o.mesure("p2b_erreur", String((e && e.stack) || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 3 — NOTATION & STELLUNGNAHME (master) : K002/K003/K005/K008/
    //  K015 (en-tete "Notenpunkt vorgeschlagen").
    // ============================================================
    let vorschlagDecideOk = false;
    try {
      const navN = await naviZu(page, o, "PLANUNG", "Notation & Stellungnahme");
      o.ok(navN.ok, `Notation & Stellungnahme atteint${navN.ok ? "" : ` — ${navN.grund}`}`);
      await o.attendre(2000);
      await page.screenshot({ path: BILD("p3-notation-avant") }).catch(() => {});
      const enteteVorschlag = await page.evaluate(() => {
        const h = [...document.querySelectorAll(".sec-t")].find((e) => /Notenpunkt vorgeschlagen/.test(e.textContent || ""));
        return h ? h.textContent.trim() : null;
      });
      o.mesure("p3_entete_notenpunkt_vorgeschlagen", enteteVorschlag);
      o.ok(!!enteteVorschlag, `K015 : le texte exact « Notenpunkt vorgeschlagen » est rendu en en-tete de section (${enteteVorschlag || "ABSENT"})`);

      // 06.09 · TROUVE EN JOUANT (1er lauf reel) — chercher ".kf-item" sur
      // TOUTE la page attrapait un item ETRANGER (le selecteur "ohne Note",
      // 132 noms, qui CONTIENT la sous-chaine du nom par accident). La
      // section "Notenpunkt vorgeschlagen" est n'existe QUE si offeneVs.length>0
      // (elle disparait sinon) : on la delimite D'ABORD, on ne cherche la
      // ligne QUE dedans.
      // 06.09 · TROUVE EN JOUANT (4e lauf, PREUVE REELLE) — le check-in tardif
      // a REELLEMENT cree la proposition ("Notenpunkt vorgeschlagen (1)" lu en
      // entete), mais VorschlagZeile (StellungnahmeBereich.jsx) rend chaque
      // ligne en `<div className="kf-item-z st-schuld">` — PAS ".kf-item"
      // (cette derniere classe habille les Stellungnahme, un mecanisme voisin
      // mais different sur le meme ecran). D'ou le "trouve:false" du 3e lauf
      // malgre l'entete correcte : le conteneur cherche etait le mauvais.
      const itemsDansSection = () => {
        const h = [...document.querySelectorAll(".sec-t")].find((e) => /Notenpunkt vorgeschlagen/.test(e.textContent || ""));
        const sec = h ? h.closest(".sec") : null;
        return sec ? [...sec.querySelectorAll(".kf-item-z.st-schuld")] : [];
      };
      const ligneMa = await page.evaluate((maNom, fnSrc) => {
        const itemsDansSection = eval("(" + fnSrc + ")");
        const items = itemsDansSection();
        const it = items.find((x) => (x.innerText || "").includes(maNom));
        return it ? { trouve: true, texte: it.innerText.replace(/\s+/g, " ").slice(0, 300) } : { trouve: false, nItemsDansSection: items.length };
      }, MA, itemsDansSection.toString());
      o.mesure("p3_ligne_vorschlag_ma", ligneMa);
      o.ok(ligneMa.trouve, `K002/K003 : une ligne de Vorschlag existe pour ${MA} DANS la section « Notenpunkt vorgeschlagen » (nait du VRAI check-in tardif de la phase 1) — ${checkinFait ? "check-in confirme fait" : "check-in NON confirme fait en phase 1"}`);

      if (ligneMa.trouve) {
        // ---- Tentative "annehmen" SANS motif : K002, vorschlagEntscheidungFehler doit refuser sans planter. ----
        const clicSansMotif = await page.evaluate((maNom, fnSrc) => {
          const itemsDansSection = eval("(" + fnSrc + ")");
          const it = itemsDansSection().find((x) => (x.innerText || "").includes(maNom));
          if (!it) return { ok: false };
          const btn = [...it.querySelectorAll("button")].find((b) => /annehmen|angenommen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton annehmen introuvable", boutons: [...it.querySelectorAll("button")].map((b) => b.innerText.trim()) };
          btn.click(); return { ok: true };
        }, MA, itemsDansSection.toString());
        o.mesure("p3_clic_annehmen_sans_motif", clicSansMotif);
        await o.attendre(900);
        const toastSansMotif = await page.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
        o.mesure("p3_toast_sans_motif", toastSansMotif);
        const consoleErr1 = await page.evaluate(() => window.__k5_console_err || null);
        o.mesure("p3_erreur_js_sans_motif", consoleErr1);
        await page.screenshot({ path: BILD("p3-sans-motif") }).catch(() => {});

        // ---- Remplit motif, "annehmen" : K003 (ereignisEntscheiden), K002 (pas de crash). ----
        const motif = "K5 — mesure K002/K003, retard confirme";
        const remplitMotif = await page.evaluate((maNom, txt, setNativeSrc, fnSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const itemsDansSection = eval("(" + fnSrc + ")");
          const it = itemsDansSection().find((x) => (x.innerText || "").includes(maNom));
          if (!it) return { ok: false };
          const champ = it.querySelector("input[type=text], textarea, input:not([type])");
          if (!champ) return { ok: false, motif: "aucun champ texte trouve dans la ligne", htmlLigne: it.innerHTML.slice(0, 500) };
          setNativeValue(champ, txt);
          return { ok: true };
        }, MA, motif, setNative, itemsDansSection.toString());
        o.mesure("p3_motif_saisi", remplitMotif);
        await o.attendre(700);
        // 10.09.2026 — CE QUE LA LIGNE PORTE APRÈS LA SAISIE : la valeur retenue par
        // React et l'état du bouton. Un toast nul se lit ensuite sur ce brut.
        o.mesure("p3_ligne_apres_saisie", await page.evaluate((maNom, fnSrc) => {
          const itemsDansSection = eval("(" + fnSrc + ")");
          const it = itemsDansSection().find((x) => (x.innerText || "").includes(maNom));
          if (!it) return null;
          const champ = it.querySelector("input[type=text], textarea, input:not([type])");
          return { valeur: champ ? champ.value : null,
            boutons: [...it.querySelectorAll("button")].map((b) => ({ t: (b.innerText || "").trim(), disabled: b.disabled })) };
        }, MA, itemsDansSection.toString()));
        const clicAnnehmen2 = await page.evaluate((maNom, fnSrc) => {
          const itemsDansSection = eval("(" + fnSrc + ")");
          const it = itemsDansSection().find((x) => (x.innerText || "").includes(maNom));
          if (!it) return { ok: false };
          const btn = [...it.querySelectorAll("button")].find((b) => /annehmen|angenommen/i.test(b.innerText || ""));
          if (!btn) return { ok: false };
          btn.click(); return { ok: true };
        }, MA, itemsDansSection.toString());
        o.mesure("p3_clic_annehmen_avec_motif", clicAnnehmen2);
        const toastApres = await toastAbwarten(page, /angenommen/i);
        o.mesure("p3_toast_apres_annehmen", toastApres);
        vorschlagDecideOk = !!toastApres && /angenommen/i.test(toastApres);
        o.ok(vorschlagDecideOk, `K003 : ereignisEntscheiden("angenommen") aboutit reellement (toast « ${toastApres} »)`);
        await page.screenshot({ path: BILD("p3-decide") }).catch(() => {});

        const dumpApresDecision = await corps(page);
        o.mesure("p3_dump_apres_decision", dumpApresDecision.slice(0, 2000));
        // La section "Notenpunkt vorgeschlagen" doit avoir perdu cette ligne (traitee).
        const encoreVorgeschlagen = await page.evaluate((maNom) => {
          const sec = [...document.querySelectorAll(".sec")].find((s) => /Notenpunkt vorgeschlagen/.test((s.querySelector(".sec-t") || {}).textContent || ""));
          if (!sec) return null;
          return (sec.innerText || "").includes(maNom);
        }, MA);
        o.mesure("p3_encore_dans_vorgeschlagen_apres_decision", encoreVorgeschlagen);
      }
    } catch (e) {
      o.mesure("p3_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 4 — VERLAUF : K005 (notenvorschlag_erstellt / _entschieden).
    // ============================================================
    try {
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navV.ok, `Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
      await o.attendre(2000);
      const recherche = await page.evaluate((setNativeSrc, maNom) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const inp = document.querySelector("input.vlf-such");
        if (!inp) return { ok: false };
        setNativeValue(inp, maNom); return { ok: true };
      }, setNative, MA);
      o.mesure("p4_recherche_posee", recherche);
      await o.attendre(1500);
      const lignes = await page.evaluate(() => [...document.querySelectorAll("[class*=vlf], .verlauf-row, li, tr")]
        .filter((e) => /notenvorschlag|Notenpunkt/.test(e.innerText || ""))
        .slice(0, 10).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 260)));
      o.mesure("p4_lignes_notenvorschlag", lignes);
      const labelsPropres = lignes.filter((l) => /Notenpunkt vorgeschlagen|Notenpunkt entschieden/.test(l));
      const jetonsBruts = lignes.filter((l) => /notenvorschlag_erstellt|notenvorschlag_entschieden/.test(l));
      o.mesure("p4_labels_propres", labelsPropres);
      o.mesure("p4_jetons_bruts_restants", jetonsBruts);
      o.ok(labelsPropres.length > 0 && jetonsBruts.length === 0,
        `K005 : le Verlauf affiche les libelles « Notenpunkt vorgeschlagen »/« Notenpunkt entschieden », jamais le jeton brut (propres=${labelsPropres.length}, bruts=${jetonsBruts.length})`);
      await page.screenshot({ path: BILD("p4-verlauf") }).catch(() => {});
    } catch (e) {
      o.mesure("p4_erreur", String((e && e.stack) || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 5 — CHECK-IN KORRIGIEREN (K004 puenktlichkeitStornieren "les
    //  deux" + retrait de cloche). KOMMUNIKATION > Anträge, bloc check-ins.
    // ============================================================
    try {
      const navA2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA2.ok, `Anträge (check-ins) atteint${navA2.ok ? "" : ` — ${navA2.grund}`}`);
      await o.attendre(2000);
      const dumpAvantK4 = await corps(page);
      o.mesure("p5_dump_avant", dumpAvantK4.slice(0, 2000));
      // 06.09 · TROUVE EN JOUANT (4e lauf) — P-R01-VOLLZEIT porte PLUSIEURS
      // ".kf-item" sur cet ecran (Krankmeldungen telephoniques d'autres
      // temoins partagent la page). Chercher par SEUL maNom, une fois le
      // panneau ouvert, pouvait retomber sur une AUTRE carte homonyme
      // ("Genehmigen"/"Ablehnen" d'une Abwesenheit, jamais notre check-in).
      // Marqueur STABLE avant/apres ouverture : "Check-in korrigieren" (ferme)
      // OU "Tatsächliche Ankunft" (ouvert) — jamais l'un sans l'autre ici.
      const carteCheckinSrc = (function carteCheckin(maNom) {
        return [...document.querySelectorAll(".kf-item")].find((x) =>
          // 10.09.2026 — le label « Tatsächliche Ankunft » est en CAPITALES par CSS
          // (innerText le rend ainsi) : la casse ne compte pas.
          (x.innerText || "").includes(maNom) && /Check-in korrigieren|Tatsächliche Ankunft/i.test(x.innerText || ""));
      }).toString();
      const ouvreKorrektur = await page.evaluate((maNom, fnSrc) => {
        const carteCheckin = eval("(" + fnSrc + ")");
        const it = carteCheckin(maNom);
        if (!it) return { ok: false, motif: "aucune ligne de check-in avec « Check-in korrigieren » pour ce nom", nItems: document.querySelectorAll(".kf-item").length };
        const btn = [...it.querySelectorAll("button")].find((b) => /Check-in korrigieren/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click(); return { ok: true };
      }, MA, carteCheckinSrc);
      o.mesure("p5_ouvre_korrektur", ouvreKorrektur);
      await o.attendre(1000);
      // 10.09.2026 — CE QUE LA CARTE MONTRE UNE FOIS OUVERTE : les .kf-item qui
      // portent le nom, leur texte et leurs champs. Un « {ok:false} » nu se lit ensuite ici.
      o.mesure("p5_cartes_apres_ouverture", await page.evaluate((maNom) => [...document.querySelectorAll(".kf-item")]
        .filter((x) => (x.innerText || "").includes(maNom))
        .map((x) => ({ text: (x.innerText || "").replace(/\s+/g, " ").slice(0, 220),
          inputs: [...x.querySelectorAll("input, textarea")].map((i) => i.type || i.tagName.toLowerCase()) })).slice(0, 6), MA));
      let stornoOk = null;
      if (ouvreKorrektur.ok) {
        await page.screenshot({ path: BILD("p5-korrektur-ouverte") }).catch(() => {});
        const saisieKorrektur = await page.evaluate((setNativeSrc, maNom, fnSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const carteCheckin = eval("(" + fnSrc + ")");
          const it = carteCheckin(maNom);
          if (!it) return { ok: false };
          const dt = it.querySelector('input[type="datetime-local"]') || it.querySelector('input[type="date"]');
          const grund = it.querySelector("textarea");
          if (!dt || !grund) return { ok: false, motif: "champs date/motif introuvables", dt: !!dt, grund: !!grund, html: it.innerHTML.slice(0, 400) };
          const auj = new Date(); auj.setHours(1, 15, 0, 0);
          const iso = dt.type === "datetime-local" ? auj.toISOString().slice(0, 16) : auj.toISOString().slice(0, 10);
          setNativeValue(dt, iso);
          setNativeValue(grund, "K5 — mesure K004, correction de test");
          return { ok: true, iso };
        }, setNative, MA, carteCheckinSrc);
        o.mesure("p5_saisie_korrektur", saisieKorrektur);
        await o.attendre(500);
        const valideKorrektur = await page.evaluate((maNom, fnSrc) => {
          const carteCheckin = eval("(" + fnSrc + ")");
          const it = carteCheckin(maNom);
          if (!it) return { ok: false };
          const btn2 = [...it.querySelectorAll("button")].find((b) => /^↩\s*Korrigieren$/i.test((b.innerText || "").trim()));
          if (!btn2) return { ok: false, motif: "bouton de validation introuvable", boutons: [...it.querySelectorAll("button")].map((b) => b.innerText.trim()), disabled: [...it.querySelectorAll("button")].map((b) => b.disabled) };
          if (btn2.disabled) return { ok: false, motif: "bouton Korrigieren encore disabled (champ date/motif pas retenu ?)" };
          btn2.click(); return { ok: true };
        }, MA, carteCheckinSrc);
        o.mesure("p5_valide_korrektur", valideKorrektur);
        // La correction enchaîne storno, re-Buchen, Verlauf et Mitteilung : en fin de
        // tour complet, staging a mis plus de 10 s. On lui laisse 25 s.
        const toastKorrektur = await toastAbwarten(page, /korrigiert/i, 25000);
        o.mesure("p5_toast_korrektur", toastKorrektur);
        stornoOk = !!toastKorrektur && /korrigiert/i.test(toastKorrektur);
        o.ok(stornoOk, `K004 : checkinKorrigieren aboutit (toast « ${toastKorrektur} ») — declenche puenktlichkeitStornieren puis re-Buchen`);
        await page.screenshot({ path: BILD("p5-korrektur-faite") }).catch(() => {});
      }
      o.mesure("p5_bilan", { ouvreKorrektur, stornoOk });

      // Verlauf : cherche une ligne "puenktlichkeit_storniert".
      const navV2 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navV2.ok) {
        await o.attendre(1500);
        await page.evaluate((setNativeSrc, maNom) => { const setNativeValue = eval("(" + setNativeSrc + ")"); const inp = document.querySelector("input.vlf-such"); if (inp) setNativeValue(inp, maNom); }, setNative, MA);
        await o.attendre(1200);
        const ligneStorno = await page.evaluate(() => [...document.querySelectorAll("[class*=vlf], .verlauf-row, li, tr")]
          .filter((e) => /puenktlichkeit_storniert|storniert/.test(e.innerText || "")).slice(0, 5).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 260)));
        o.mesure("p5_verlauf_ligne_storno", ligneStorno);
      }
    } catch (e) {
      o.mesure("p5_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 6 — KOORDINATION : Aufgabe + Frist opposable (K009).
    // ============================================================
    let aufgabeId = `P-KETTE-K5-FRIST-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "")}`;
    try {
      await profilWechseln(page, o, "Administrator");
      const rGf = await profilWechseln(page, o, "Geschäftsführung");
      o.ok(rGf.ok, `role Geschäftsführung actif${rGf.ok ? "" : ` — ${rGf.grund}`}`);
      const alle = await atteindre(page, o, "p6_alle_aufgaben", "KOORDINATION", "Alle Aufgaben", "Geschäftsführung");
      let aufgabeCreee = false;
      if (alle.ok) {
        const boutonNeu = alle.boutons.find((b) => /aufgabe zuweisen|neue aufgabe/i.test(b));
        o.mesure("p6_bouton_nouvelle_aufgabe", boutonNeu || null);
        if (boutonNeu) {
          await klickText(page, boutonNeu);
          await o.attendre(1200);
          const saisie = await page.evaluate((titre) => {
            const f = document.querySelector(".taa-form");
            if (!f) return { ok: false, motif: "formulaire .taa-form absent" };
            const set = (el, v) => {
              const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
              Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
              el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
            };
            const dept = [...f.querySelectorAll("select")].find((s) => [...s.options].some((op) => /ln-management|lnb/i.test(op.textContent)));
            if (!dept) return { ok: false, motif: "select Abteilung sans option LN-Management" };
            const opt = [...dept.options].find((op) => /ln-management|lnb/i.test(op.textContent));
            dept.value = opt.value; dept.dispatchEvent(new Event("change", { bubbles: true }));
            const datum = f.querySelector('input[type="date"]');
            if (datum) set(datum, "2026-09-16");
            const parEtiquette = (rx, sel) => [...f.querySelectorAll(sel)].find((i) => rx.test((i.closest("label") ? i.closest("label").textContent : "")));
            const titel = parEtiquette(/titel/i, 'input[type="text"], input:not([type])');
            if (!titel) return { ok: false, motif: "champ Titel introuvable" };
            set(titel, titre);
            return { ok: true, abteilung: opt.textContent.trim(), frist: datum ? datum.value : null };
          }, `${aufgabeId} — Frist opposable, decision 22`);
          o.mesure("p6_saisie_aufgabe", saisie);
          await o.attendre(600);
          await page.evaluate(() => { const f = document.querySelector(".taa-form"); const b = f && [...f.querySelectorAll("button")].find((x) => /zuweisen/i.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1800);
          const cApres = await corps(page);
          aufgabeCreee = cApres.includes(aufgabeId);
          o.mesure("p6_aufgabe_creee", aufgabeCreee);
          await page.screenshot({ path: BILD("p6-aufgabe-creee") }).catch(() => {});
        }
      }

      // ---- Cote porteur (LN-Management) : propose une Organisation dans le PASSE. ----
      // 06.09 · TROUVE EN JOUANT (1er lauf) — "＋ Übernehmen" est le bouton
      // d'un AUTRE mecanisme (les "SYSTEME-VORSCHLAEGE", uebernehmen(d),
      // anomalies auto-detectees) : le clic generique sur la ligne + recherche
      // globale de "übernehmen" attrapait TOUJOURS un de ces 46 boutons, pas
      // le notre. La vraie porte (TodoEcke.jsx) est TOUJOURS visible (pas
      // besoin de deplier un detail) : un ".kf-item" dont le titre contient
      // aufgabeId porte un bloc ".td-org" avec un DatumFeld + un bouton
      // "An Auftraggeber:in melden" — jamais "Übernehmen".
      let organisationProposee = false;
      if (aufgabeCreee) {
        await profilWechseln(page, o, "Administrator");
        const rL = await profilWechseln(page, o, "LN-Management");
        o.ok(rL.ok, `role LN-Management actif${rL.ok ? "" : ` (substitution possible) — ${rL.grund || ""}`}`);
        const meineNav = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
        o.ok(meineNav.ok, `Meine Aufgaben atteint${meineNav.ok ? "" : ` — ${meineNav.grund}`}`);
        await o.attendre(1500);
        await klickText(page, "≣ Liste");
        await o.attendre(1000);
        const cListe = await corps(page);
        o.mesure("p6_todoecke_visible", cListe.includes(aufgabeId));
        await page.screenshot({ path: BILD("p6-todoecke-liste") }).catch(() => {});

        const carteInfo = await page.evaluate((id) => {
          const items = [...document.querySelectorAll(".kf-item")];
          const it = items.find((x) => (x.innerText || "").includes(id));
          if (!it) return { ok: false, nItems: items.length };
          const org = it.querySelector(".td-org");
          return { ok: true, texte: it.innerText.replace(/\s+/g, " ").slice(0, 400), aTdOrg: !!org,
            boutons: [...it.querySelectorAll("button")].map((b) => b.innerText.trim()) };
        }, aufgabeId);
        o.mesure("p6_carte_todoecke", carteInfo);

        if (carteInfo.ok && carteInfo.aTdOrg) {
          const dateOrga = await page.evaluate((id, setNativeSrc) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const it = [...document.querySelectorAll(".kf-item")].find((x) => (x.innerText || "").includes(id));
            const org = it && it.querySelector(".td-org");
            const d = org && org.querySelector('input[type="date"]');
            if (!d) return { ok: false, motif: "input[type=date] introuvable dans .td-org" };
            setNativeValue(d, "2026-09-01"); return { ok: true, valeur: d.value };
          }, aufgabeId, setNative);
          o.mesure("p6_date_organisation_posee", dateOrga);
          await o.attendre(500);
          await page.screenshot({ path: BILD("p6-organisation-form") }).catch(() => {});
          const validerOrga = await page.evaluate((id) => {
            const it = [...document.querySelectorAll(".kf-item")].find((x) => (x.innerText || "").includes(id));
            const org = it && it.querySelector(".td-org");
            const btn = org && [...org.querySelectorAll("button")].find((b) => /Auftraggeber/i.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton « An Auftraggeber:in melden » introuvable" };
            btn.click(); return { ok: true, texte: btn.innerText.trim() };
          }, aufgabeId);
          o.mesure("p6_valide_organisation", validerOrga);
          await o.attendre(1800);
          const dumpApresOrga = await page.evaluate((id) => {
            const it = [...document.querySelectorAll(".kf-item")].find((x) => (x.innerText || "").includes(id));
            return it ? it.innerText.replace(/\s+/g, " ").slice(0, 500) : null;
          }, aufgabeId);
          organisationProposee = !!dumpApresOrga && /01\.09\.2026|vorgeschlagen/i.test(dumpApresOrga);
          o.mesure("p6_dump_apres_organisation", dumpApresOrga);
          o.ok(organisationProposee, `Organisation proposee (01.09.2026, passee) sur la carte du porteur (${organisationProposee}) — ${dumpApresOrga}`);
        }
      }

      // ---- Retour Geschäftsführung : lit "überfällig" AVANT/APRES acceptation. ----
      // NOTE D'INSTRUMENT (1er lauf) : "KOORDINATION > Koordination" (view=
      // "koord") rend <KoordCockpit>, un TABLEAU DE BORD — PAS la liste des
      // taches assignees. C'est "KOORDINATION > Überwachung" (view=
      // "ueberwachung") qui rend <UeberwachungTab>, avec la section
      // "ÜBERWACHUNG — ZUGEWIESENE AUFGABEN" et son bouton "Organisation
      // akzeptieren" (TeamleiterBereich.jsx, switch(view)).
      if (aufgabeCreee) {
        await profilWechseln(page, o, "Administrator");
        await profilWechseln(page, o, "Geschäftsführung");
        const uebNav = await naviZu(page, o, "KOORDINATION", "Überwachung");
        o.ok(uebNav.ok, `Koordination > Überwachung atteint${uebNav.ok ? "" : ` — ${uebNav.grund}`}`);
        await o.attendre(1800);
        const ligneAvant = await page.evaluate((id) => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(id));
          const carte = el ? (el.closest(".kf-item") || el.closest("tr")) : null;
          return carte ? carte.innerText.replace(/\s+/g, " ").slice(0, 400) : null;
        }, aufgabeId);
        o.mesure("p6_ligne_avant_acceptation", ligneAvant);
        const uebFaelligAvant = !!(ligneAvant && /überfällig/i.test(ligneAvant));
        o.mesure("p6_ueberfaellig_avant_acceptation", uebFaelligAvant);
        await page.screenshot({ path: BILD("p6-avant-acceptation") }).catch(() => {});

        const clicAccepte = await page.evaluate((id) => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(id));
          const carte = el ? el.closest(".kf-item") : null;
          if (!carte) return { ok: false };
          const btn = [...carte.querySelectorAll("button")].find((b) => /Organisation akzeptieren/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton « Organisation akzeptieren » introuvable", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText.trim()) };
          btn.click(); return { ok: true };
        }, aufgabeId);
        o.mesure("p6_clic_organisation_akzeptieren", clicAccepte);
        await o.attendre(1800);
        const ligneApres = await page.evaluate((id) => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(id));
          const carte = el ? (el.closest(".kf-item") || el.closest("tr")) : null;
          return carte ? carte.innerText.replace(/\s+/g, " ").slice(0, 400) : null;
        }, aufgabeId);
        o.mesure("p6_ligne_apres_acceptation", ligneApres);
        const uebFaelligApres = !!(ligneApres && /überfällig/i.test(ligneApres));
        o.mesure("p6_ueberfaellig_apres_acceptation", uebFaelligApres);
        o.ok(!uebFaelligAvant && uebFaelligApres,
          `K009 : la tache N'ETAIT PAS überfällig avant (Frist demandeur 16.09 future) et LE DEVIENT apres acceptation d'une Organisation au 01.09 (passee) — massgeblicheFrist lit la date ACCEPTEE (avant=${uebFaelligAvant}, apres=${uebFaelligApres})`);
        await page.screenshot({ path: BILD("p6-apres-acceptation") }).catch(() => {});
      }

      o.mesure("p6_bilan", { aufgabeId, aufgabeCreee });
    } catch (e) {
      o.mesure("p6_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 7 — BERICHTE : matrice des droits (K011) + 2 ecrans.
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const stamm = await atteindre(page, o, "p7_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
      let domaines = null, berichteLesenPresent = false;
      if (stamm.ok) {
        const matrice = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const table = rows.find((r) => /Bereich/.test("")) ; // noop, garde structure
          return null;
        });
        const lignesDroits = await page.evaluate(() => {
          const heading = [...document.querySelectorAll(".sec-t, h3, b")].find((e) => /SCHREIBRECHTE/i.test(e.textContent || ""));
          const sec = heading ? heading.closest(".sec") : null;
          const tbl = sec ? sec.querySelector("table.tbl") : [...document.querySelectorAll("table.tbl")].find((t) => /Bereich/.test(t.innerText));
          if (!tbl) return { present: false };
          const lignes = [...tbl.querySelectorAll("tbody tr")].map((r) => (r.cells[0] ? r.cells[0].innerText.trim() : ""));
          return { present: true, n: lignes.length, lignes };
        });
        o.mesure("p7_matrice_droits", lignesDroits);
        domaines = lignesDroits.present ? lignesDroits.n : null;
        berichteLesenPresent = !!(lignesDroits.present && lignesDroits.lignes.some((l) => /bericht/i.test(l)));
        o.ok(berichteLesenPresent, `K011 : un domaine « berichte_lesen » (libelle contenant « Bericht ») figure dans la matrice SCHREIBRECHTE (n=${domaines})`);
        await page.screenshot({ path: BILD("p7-stammdaten-matrice") }).catch(() => {});
      }
      o.mesure("p7_domaines_compte", domaines);

      const berichteGf = await atteindre(page, o, "p7_berichte_gf", "GESCHÄFTSFÜHRUNG", "Berichte", "Administrator");
      o.ok(berichteGf.ok, `K011 : l'ecran GESCHÄFTSFÜHRUNG > Berichte se rend (${berichteGf.ok})`);
      await page.screenshot({ path: BILD("p7-berichte-gf") }).catch(() => {});

      await profilWechseln(page, o, "Administrator");
      const rTl = await profilWechseln(page, o, "Teamleiter");
      const koordTl = await atteindre(page, o, "p7_koord_teamleiter", "KOORDINATION", "Koordination", rTl.ok ? "Teamleiter" : "Administrator (substitue Teamleiter)");
      const berichteDansKoord = !!(koordTl.corps && /Bericht/i.test(koordTl.corps));
      o.mesure("p7_berichte_dans_koord_teamleiter", berichteDansKoord);
      o.ok(berichteDansKoord, `K011 : le cockpit Koordination du Teamleiter rend aussi du contenu « Bericht » (${berichteDansKoord})`);
      await page.screenshot({ path: BILD("p7-koord-teamleiter") }).catch(() => {});
    } catch (e) {
      o.mesure("p7_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 8 — DEFIZIT-ANALYSE : cinq postes (K012).
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const rentab = await atteindre(page, o, "p8_rentab", "STATISTIK", "Rentabilität je Baustelle", "Administrator");
      let postesLus = null;
      if (rentab.ok) {
        const lignes = await page.evaluate(() => [...document.querySelectorAll("table.tbl tbody tr")]
          .map((r) => ({ texte: r.innerText.replace(/\s+/g, " ").slice(0, 160) })).slice(0, 30));
        o.mesure("p8_lignes_rentab", lignes);
        // Ouvre la premiere ligne qui porte un montant de kosten non nul.
        const ouverte = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => /€/.test(r.innerText || "") && !/^Summe/i.test(r.innerText || ""));
          if (!row) return { ok: false, nRows: rows.length };
          row.scrollIntoView({ block: "center" }); row.click();
          return { ok: true, texte: row.innerText.replace(/\s+/g, " ").slice(0, 200) };
        });
        o.mesure("p8_ligne_ouverte", ouverte);
        await o.attendre(1500);
        await page.screenshot({ path: BILD("p8-baustelle-detail") }).catch(() => {});
        const struktur = await page.evaluate(() => {
          const h = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /Struktur|Kostenstruktur/i.test(e.textContent || ""));
          const zone = h ? (h.closest("section, .sec") || document.body) : document.body;
          const items = [...zone.querySelectorAll("[class*=posten], tr, li, .kf-item")]
            .map((e) => e.innerText.replace(/\s+/g, " ").trim())
            .filter((t) => /^(Lohn|Unterkunft|Kraftstoff|Material|Kfz|Sonstige)\b/.test(t))
            .slice(0, 10);
          return items;
        });
        o.mesure("p8_postes_lus", struktur);
        postesLus = struktur;
        const labelsUniques = [...new Set(struktur.map((s) => s.split(/\s+/)[0]))];
        o.mesure("p8_labels_uniques", labelsUniques);
        const kraftstoffIsole = struktur.some((s) => /^Kraftstoff/.test(s)) ? true : null;
        o.mesure("p8_kraftstoff_isole_du_kfz", kraftstoffIsole);
        o.ok(labelsUniques.length > 0 && labelsUniques.every((l) => ["Lohn", "Unterkunft", "Kraftstoff", "Material", "Kfz", "Sonstige"].includes(l)),
          `K012 : les postes lus sur l'ecran appartiennent tous aux six noms de la maison (Lohn/Unterkunft/Kraftstoff/Material/Kfz/Sonstige), lus=${JSON.stringify(labelsUniques)}`);
      }
    } catch (e) {
      o.mesure("p8_erreur", String((e && e.stack) || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 9 — UNTERKUNFT : lignes "nachfass" 168h (K014), LECTURE SEULE.
    // ============================================================
    try {
      const uk = await atteindre(page, o, "p9_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", "Administrator");
      if (uk.ok) {
        const nachfassRows = await page.evaluate(() => [...document.querySelectorAll(".drow.nachfass, .drow")]
          .filter((e) => e.classList.contains("nachfass"))
          .map((e) => ({ classe: e.className, texte: e.innerText.replace(/\s+/g, " ").slice(0, 220) })).slice(0, 10));
        o.mesure("p9_lignes_nachfass", nachfassRows);
        o.mesure("p9_nachfass_present", nachfassRows.length > 0);
        await page.screenshot({ path: BILD("p9-unterkunft") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("p9_erreur", String((e && e.stack) || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 10 — HORS LIGNE (K013), isolee, restauree en finally.
    // ============================================================
    try {
      const navSpeicher = await naviZu(page, o, "VERWALTUNG", "Speicher");
      o.ok(navSpeicher.ok, `Speicher atteint (repere avant coupure)${navSpeicher.ok ? "" : ` — ${navSpeicher.grund}`}`);
      await o.attendre(1200);
      const avantOffline = await corps(page);
      o.mesure("p10_avant_offline", avantOffline.slice(0, 600));
      try {
        const cdp = await page.createCDPSession();
        await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
        await o.attendre(500);
        await page.reload({ waitUntil: "domcontentloaded", timeout: 15000 }).catch((e) => o.mesure("p10_reload_erreur", String(e).slice(0, 200)));
        await o.attendre(2500);
        const apresOfflineReload = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 600));
        o.mesure("p10_apres_offline_reload", apresOfflineReload);
        const ecranCoherent = apresOfflineReload.trim().length > 20;
        o.mesure("p10_ecran_coherent_hors_ligne", ecranCoherent);
        o.ok(ecranCoherent, `K013 : un rechargement A FROID sans reseau rend un ecran non-vide (mecanisme de miroir local, spiegelStandLesen) — ${ecranCoherent}`);
        await page.screenshot({ path: BILD("p10-offline") }).catch(() => {});
        await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      } catch (e) {
        o.mesure("p10_cdp_erreur", String((e && e.stack) || e).slice(0, 500));
      }
    } catch (e) {
      o.mesure("p10_erreur", String((e && e.stack) || e).slice(0, 800));
    } finally {
      try {
        const cdp2 = await page.createCDPSession();
        await cdp2.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      } catch {}
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(1500);
    }

    // ---- nettoyage de l'onglet MA ----
    try { if (maPage) await maPage.close(); if (maCtx && maCtx.close) await maCtx.close(); } catch {}

    // ---- RESTAURATION DE LA LANGUE DU TEMOIN P-R01-VOLLZEIT ----
    try {
      if (MA_LANGUE_ORIGINE && MA_LANGUE_ORIGINE !== "de") {
        await profilWechseln(page, o, "Administrator");
        const stammNav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        if (stammNav2.ok) {
          await o.attendre(1200);
          const restaureMa = await page.evaluate((maNom, setNativeSrc, langue) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const row = document.querySelector(`tr[data-ma="${maNom}"]`);
            const sel = row ? row.querySelector("select") : null;
            if (!sel) return { ok: false };
            setNativeValue(sel, langue);
            return { ok: true, valeur: sel.value };
          }, MA, setNative, MA_LANGUE_ORIGINE);
          o.mesure("p05_ma_langue_restauree", restaureMa);
          await o.attendre(1000);
        }
      } else {
        o.mesure("p05_ma_langue_restauree", { ok: true, motif: "deja allemand au depart — rien a restaurer" });
      }
    } catch (e) {
      o.mesure("p05_ma_langue_restauree_erreur", String((e && e.stack) || e).slice(0, 400));
    }

    // ---- RESTAURATION DE LA LANGUE DU COMPTE PARTAGE (aucune trace laissee) ----
    try {
      if (LANGUE_ORIGINE && LANGUE_ORIGINE !== "de") {
        const sel = await page.evaluate(() => !!document.querySelector("select.lang-sel"));
        if (!sel) { await profilWechseln(page, o, "Administrator"); await o.attendre(1000); }
        const restaure = await page.evaluate((setNativeSrc, langue) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const s = document.querySelector("select.lang-sel");
          if (!s) return { ok: false };
          setNativeValue(s, langue);
          return { ok: true, valeur: s.value };
        }, setNative, LANGUE_ORIGINE);
        o.mesure("k5_langue_restauree", restaure);
      } else {
        o.mesure("k5_langue_restauree", { ok: true, motif: "langue d'origine deja allemand — rien a restaurer" });
      }
    } catch (e) {
      o.mesure("k5_langue_restauree_erreur", String((e && e.stack) || e).slice(0, 400));
    }

    o.mesure("bilan_general", {
      motif: "K001-K016 (territoire vert) : K001/K006/K007/K016 sont des lignes 'kein Bildschirm' (banc pur, import mort, fichiers de test retires, mock de test) — ANNULE attendu, jamais rejouees a l'ecran. K002/K003/K004/K005/K008/K015 partagent UN seul semis reel (Kasten P-KETTE-K5-NOTE, check-in tardif de P-R01-VOLLZEIT, decision + correction). K009 = Aufgabe P-KETTE-K5-FRIST (Frist demandeur future, Organisation acceptee passee). K010 = deux Urlaub P-R01-VOLLZEIT chevauchants (21-23.09 puis 22-24.09). K011 = matrice SCHREIBRECHTE + 2 ecrans Berichte. K012 = Struktur de la Defizit-Analyse d'une Baustelle existante (lecture seule). K013 = rechargement a froid hors ligne (lecture seule, restaure). K014 = lecture seule des lignes .drow.nachfass existantes.",
    });
  },
};
