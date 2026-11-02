// ============================================================
//  05.09.2026 — S49/S50/S51 · lot MESUREUR voie3, JOUE (pas une
//  reconnaissance). Suite de S41-S48 (meme voie, meme troupe reelle
//  P-S41-BAHNHOF-NORD / P-MA-KOWALSKI-temoin via p-rolle-mitarbeiter).
//
//  S50 et S51 partagent le MEME geste central : la session
//  p-rolle-mitarbeiter (SEUL temoin Mitarbeiter de test disponible,
//  w3a8s42) soumet une VRAIE KraftstoffAnfrage (S50) puis y depose un
//  Beleg DEUX FOIS (S51, dedup). S49 joue cote Administrator/
//  Einsatzleitung sur le Wochenplan, sans toucher au Kasten PARTAGE
//  P-S41-BAHNHOF-NORD (reutilise par S41-S48/S52+ : aucune ecriture
//  dessus dans cette sonde).
//
//  05.09 · CORRECTION D'INSTRUMENT (CORRECTEUR), suite au rendu S50 du
//  04.09 rendu ROUGE. La sonde ouvrait `button.kf-entry` et lisait les
//  cinq etapes sur l'ecran qui repondait — l'APERCU « Meine Anfragen ».
//  Le Stepper vit derriere le SECOND volet du `.seg2` de
//  KraftstoffBereich (« + Neue Anfrage » / « + Yeni talep ») : ce clic
//  manquait, et le « selecteur Fahrzeug » lu par `querySelectorAll(
//  "select")` etait le selecteur de LANGUE de l'entete (le Stepper n'a
//  aucun <select> : ses vehicules sont des `button.kfs-schicht`).
//  Trois corrections ici, aucune dans l'app : (a) le clic d'entree du
//  Stepper + preuve que ses 5 `.kfs-dot` sont a l'ecran ; (b) chaque
//  etape relit son numero et son titre (`etapeCourante`) — un corps
//  identique cinq fois ne peut plus passer pour cinq etapes ; (c) les
//  lectures d'etape sont portees sur `.kfs-body`, jamais sur le document
//  entier. Banc en machine a cote :
//  src/modules/kraftstoff/__tests__/agenten-szenario-50-stepper-eintritt.test.js
// ============================================================
import { preambule, atteindre, roleOuAdmin, corpsTexte, boutonsVisibles, profilWechseln } from "./_s49-51-voie3-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";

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

async function seDeconnecter(page, o) {
  const clic = await klickText(page, "Abmelden");
  o.mesure("abmelden_clic", clic);
  if (clic) {
    await o.attendre(1200);
    const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
    if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Ja"); await o.attendre(1000); }
  }
  await o.attendre(1200);
  return page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
}

/** Deconnexion depuis la coquille Mitarbeiter (App.jsx l.11698-11699) : le
 *  SEUL `button.iconbtn` de son `<header>` — apres l'Avatar, avant la
 *  fermeture — appelle `onHome` qui, en session reelle (pas `viewAs`),
 *  EST la deconnexion (`onSignOut`). Le libelle (`title`) est traduit
 *  (turc pour P-R01-VOLLZEIT) : on cible la classe, jamais le texte. */
async function maDeconnecter(page, o) {
  const clic = await page.evaluate(() => {
    const boutons = [...document.querySelectorAll("header button.iconbtn")];
    const b = boutons[boutons.length - 1];
    if (!b) return false;
    b.click();
    return true;
  });
  o.mesure("ma_deconnexion_clic", clic);
  await o.attendre(1500);
  return page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
}

async function seConnecterRole(page, o, mail) {
  const secret = rollenPasswortLire();
  o.mesure(`login_${mail}_secret_lisible`, { da: secret.da, longueur: secret.longueur, motif: secret.motif });
  if (!secret.da) return { ok: false, grund: "coffre des roles illisible" };
  await page.evaluate(() => { document.querySelector("input[type=email]").value = ""; });
  await page.type("input[type=email]", mail, { delay: 15 });
  await page.type("input[type=password]", secret.pw, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
    if (!form) return false;
    const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!soumis) return { ok: false, grund: "formulaire de connexion introuvable" };
  await o.attendre(2500);
  let etat = null;
  for (let i = 0; i < 20; i++) {
    etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200) }));
    if (!/^L[äa]dt/.test(etat.corps.trim())) break;
    await o.attendre(2500);
  }
  return { ok: !etat.form, etat };
}

export const probe = {
  nom: "s49-50-51-action-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S49/S50/S51 (voie3) — actes reellement joues",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S49-51"))) return;

    // ============================================================
    // S49 — lecture des invariants cote Administrator (aucune ecriture
    // sur le Kasten PARTAGE P-S41-BAHNHOF-NORD : d'autres scenarios de
    // ce meme lot s'appuient dessus en meme temps).
    // ============================================================
    const rE = await roleOuAdmin(page, o, "s49", "Einsatzleitung");
    const plan = await atteindre(page, o, "s49_plan_avant", "PLANUNG", "Wochenplan", rE.role);
    o.mesure("s49_plan_bahnhof_present", (plan.corps || "").includes("BAHNHOF"));
    // aller a KW38 (14-20.09) via le bouton "›" si le Kasten KW37 est visible
    let avanceOk = false;
    for (let i = 0; i < 4 && plan.ok; i++) {
      const c = await corpsTexte(page);
      if (/14\.09-20\.09|KW\s?38/i.test(c)) { avanceOk = true; break; }
      const clique = await klickText(page, "›");
      if (!clique) break;
      await o.attendre(1000);
    }
    o.mesure("s49_kw38_atteinte", avanceOk);
    const c38 = await corpsTexte(page);
    o.mesure("s49_kw38_bahnhof_present", c38.includes("BAHNHOF"));
    o.mesure("s49_kw38_kowalski_present", c38.includes("KOWALSKI"));

    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s49", "Fahrgemeinschaft");
    const fg = await atteindre(page, o, "s49_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);
    o.mesure("s49_fg_bahnhof_present", (fg.corps || "").includes("BAHNHOF"));

    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s49", "Unterkunft");
    const uk = await atteindre(page, o, "s49_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);
    o.mesure("s49_uk_linden_present", (uk.corps || "").includes("LINDEN"));

    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s49", "Lohnbuchhaltung");
    await atteindre(page, o, "s49_lohn_avant", "VERWALTUNG", "Lohn-Monat", rL.role);

    // ============================================================
    // S50 — GESTE CENTRAL REEL : la Stepper KraftstoffAnfrage sous
    // p-rolle-mitarbeiter (seul temoin Mitarbeiter de test, w3a8s42).
    // ============================================================
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await profilWechseln(page, o, "Administrator"); // pour revenir a un etat de menu connu avant deconnexion
    const formApres = await seDeconnecter(page, o);
    o.ok(formApres.mail && formApres.pw, `s50 : formulaire de connexion revient apres Abmelden${formApres.mail ? "" : " — ABSENT"}`);
    if (!formApres.mail) { o.mesure("s50_arret", "pas de formulaire apres Abmelden"); return; }

    const conn = await seConnecterRole(page, o, "p-rolle-mitarbeiter@josan-test.invalid");
    o.ok(conn.ok, `s50 : session p-rolle-mitarbeiter nee${conn.ok ? "" : ` — ${JSON.stringify(conn.etat || conn.grund)}`}`);
    if (!conn.ok) { o.mesure("s50_arret", "connexion p-rolle-mitarbeiter refusee"); return; }
    await o.attendre(1500);

    // Selecteurs STRUCTURELS (classes stables), independants de la langue
    // de l'employe (P-R01-VOLLZEIT est en turc — voir App.jsx l.11701 :
    // nav.tabbar, ordre fixe [plan,stunden,chat,material,antr,profil]).
    const navAntr = await page.evaluate(() => {
      const b = document.querySelectorAll("nav.tabbar button")[4];
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s50_nav_antraege", navAntr);
    await o.attendre(1200);
    const corpsAntr = await corpsTexte(page);
    o.mesure("s50_antraege_corps", corpsAntr.slice(0, 500));

    // App.jsx l.12788 : le premier `button.kf-entry` est toujours Kraftstoff.
    const clicKraftstoff = await page.evaluate(() => {
      const b = document.querySelector("button.kf-entry");
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s50_clic_kraftstoff_entree", clicKraftstoff);
    await o.attendre(1500);

    // ---- 05.09 · CORRECTION D'INSTRUMENT (rendu S50 du 04.09).
    // `button.kf-entry` ouvre KraftstoffBereich, qui s'ouvre sur son PREMIER
    // volet — « Meine Anfragen » (l'apercu : solde + liste). Le Stepper vit
    // dans le SECOND volet, derriere « + Neue Anfrage » (KraftstoffBereich.jsx
    // : <div className="seg2 wide no-print">, ordre fixe [liste, neu] — donc
    // index 1, independant de la langue : en turc le meme bouton porte
    // « + Yeni talep »). Sans ce clic, toutes les lectures d'etapes portaient
    // sur l'apercu : c'est la cause du ROUGE d'instrument du 04.09.
    const entreeStepper = await page.evaluate(() => {
      const b = document.querySelectorAll(".kf-bereich .seg2 button")[1];
      if (!b) return { ok: false, grund: "second bouton .seg2 absent" };
      const texte = (b.innerText || "").replace(/\s+/g, " ").trim();
      if (b.disabled) return { ok: false, grund: "bouton « Neue Anfrage » desactive (nurLesen)", texte };
      b.click();
      return { ok: true, texte };
    });
    o.mesure("s50_entree_stepper_clic", entreeStepper);
    o.ok(!!entreeStepper.ok, `s50 : volet « + Neue Anfrage » ouvert${entreeStepper.ok ? ` (« ${entreeStepper.texte} »)` : ` — ${entreeStepper.grund}`}`);
    await o.attendre(1200);

    // Le Stepper est-il VRAIMENT a l'ecran ? Sa tete porte 5 `.kfs-dot`.
    const stepperLa = await page.evaluate(() => {
      const dots = [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")];
      return {
        dots: dots.length,
        etiquettes: dots.map((d) => (d.innerText || "").replace(/\s+/g, " ").trim()),
        etapeActive: dots.findIndex((d) => d.className.includes("on")) + 1,
        corps: !!document.querySelector(".kfs .kfs-body"),
      };
    });
    o.mesure("s50_stepper_present", stepperLa);
    o.ok(stepperLa.dots === 5 && stepperLa.etapeActive === 1,
      `s50 : Stepper 5 etapes affiche, etape 1 active (lu : ${stepperLa.dots} pastilles, active ${stepperLa.etapeActive})`);
    if (stepperLa.dots !== 5) { o.mesure("s50_arret", "Stepper jamais ouvert — lecture des etapes abandonnee"); return; }

    // Etiquette de l'etape courante — relue a CHAQUE etape pour prouver que
    // l'ecran a change (le rendu du 04.09 lisait cinq fois le meme corps).
    const etapeCourante = () => page.evaluate(() => {
      const dots = [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")];
      const t = document.querySelector(".kfs .kfs-body .kfs-t");
      return { nr: dots.findIndex((d) => d.className.includes("on")) + 1,
        titre: t ? (t.innerText || "").replace(/\s+/g, " ").trim() : null };
    });
    o.mesure("s50_etape1", await etapeCourante());

    let corpsStepper = await corpsTexte(page);
    o.mesure("s50_stepper_ecran1_corps", corpsStepper.slice(0, 600));
    const boutons1 = await boutonsVisibles(page);
    o.mesure("s50_stepper_ecran1_boutons", boutons1);

    // ---- Etape 1 : Schicht (si une carte de Schicht est proposee, la
    // choisir ; sinon Besonderheit).
    const schichtChoisie = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll("button.kfs-schicht")];
      const dispo = cartes.find((b) => !/nicht bestätigt/i.test(b.innerText || ""));
      if (dispo) { dispo.click(); return { type: "schicht", texte: dispo.innerText.slice(0, 120) }; }
      return null;
    });
    o.mesure("s50_schicht_dispo", schichtChoisie);
    const clicWeiter = () => page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (!b) return false; b.click(); return true; });
    // Bord ① (double soumission) : on rend l'ETAT du bouton, pas seulement le
    // fait d'avoir clique — la garde de l'app est `disabled={busy}`, donc la
    // preuve du bord est « le 2e clic a trouve le bouton DEJA inerte ».
    const clicSenden = () => page.evaluate(() => {
      const b = [...document.querySelectorAll(".kfs-body button.btn-prim")].find((x) => !x.className.includes("kfs-weiter"));
      if (!b) return { trouve: false };
      const inerte = !!b.disabled;
      b.click();
      return { trouve: true, inerte, texte: (b.innerText || "").replace(/\s+/g, " ").trim() };
    });
    if (!schichtChoisie) {
      // Besonderheit — Fahrt ohne Schicht (grund obligatoire). App.jsx
      // l.349-358 : ordre fixe [Schicht, Material abholen, Besonderheit]
      // dans .kfs-opts — 3e bouton, independant de la langue.
      await page.evaluate(() => { const b = document.querySelectorAll(".kfs-opts button")[2]; if (b) b.click(); });
      await o.attendre(600);
      const zoneGrund = await page.evaluate((txt) => {
        const areas = [...document.querySelectorAll("textarea, input.inp")];
        const a = areas.find((e) => (e.placeholder || "").toLowerCase().includes("material") || (e.placeholder || "").toLowerCase().includes("beschreib"));
        if (!a) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")
          || Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
        setter.set.call(a, txt);
        a.dispatchEvent(new Event("input", { bubbles: true }));
        return true;
      }, "P-KETTE-S50 — Testfahrt Kraftstoff (Stepper), voie3");
      o.mesure("s50_besonderheit_grund_pose", zoneGrund);
    }
    await o.attendre(600);
    const weiter1 = await clicWeiter();
    o.mesure("s50_weiter_etape1", weiter1);
    await o.attendre(900);

    // ---- Etape 2 : adresses. D'abord SANS Ort (refus attendu), puis
    // avec Straße + Ort (n°76).
    o.mesure("s50_etape2", await etapeCourante());
    corpsStepper = await corpsTexte(page);
    o.mesure("s50_stepper_ecran2_corps", corpsStepper.slice(0, 500));
    const inputsAdr = await page.evaluate(() => [...document.querySelectorAll(".kfs-body input.inp")].map((i) => i.placeholder));
    o.mesure("s50_etape2_inputs", inputsAdr);

    // Le placeholder est traduit (tt()) — on cible par POSITION dans le
    // <div className="kfs-body"> de l'etape 2, jamais par texte : le 1er
    // input.inp est Startadresse, le 2e Ziel-Adresse (App.jsx l.449-465).
    const remplirAdresseParIndex = (val, index) => page.evaluate((v, idx) => {
      const input = document.querySelectorAll(".kfs-body input.inp")[idx];
      if (!input) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, v);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("blur", { bubbles: true }));
      return true;
    }, val, index);

    await remplirAdresseParIndex("Lindenweg", 0);
    await o.attendre(500);
    const refusSansOrt = await clicWeiter();
    o.mesure("s50_clic_weiter_sans_ort", refusSansOrt);
    await o.attendre(700);
    const corpsRefus = await corpsTexte(page);
    o.mesure("s50_refus_sans_ort_texte", corpsRefus.match(/.{0,40}(pflicht|straße|ort|zorunlu|adres).{0,60}/i)?.[0] || null);
    // La preuve du refus : la boite d'erreur ET l'etape qui n'a PAS avance.
    const bloqueSansOrt = await page.evaluate(() => ({
      errbox: (document.querySelector(".errbox") || {}).innerText || null,
      etape: [...document.querySelectorAll(".kfs .kfs-head .kfs-dot")].findIndex((d) => d.className.includes("on")) + 1,
    }));
    o.mesure("s50_bloque_sans_ort", bloqueSansOrt);
    o.ok(!!bloqueSansOrt.errbox && bloqueSansOrt.etape === 2,
      `s50 : « Lindenweg » sans Ort refuse — on reste a l'etape 2 (lu : etape ${bloqueSansOrt.etape}, errbox ${bloqueSansOrt.errbox ? "presente" : "ABSENTE"})`);

    await remplirAdresseParIndex("Lindenweg 7, 31135 Hildesheim", 0);
    await remplirAdresseParIndex("Bahnhofstraße 12, 30159 Hannover", 1);
    await o.attendre(500);
    const weiter2 = await clicWeiter();
    o.mesure("s50_weiter_etape2", weiter2);
    await o.attendre(900);

    // ---- Etape 3 : Umwege — aucun, Weiter direct.
    o.mesure("s50_etape3", await etapeCourante());
    const weiter3 = await clicWeiter();
    o.mesure("s50_weiter_etape3", weiter3);
    await o.attendre(900);

    // ---- Etape 4 : Fahrzeug. 05.09 · CORRECTION D'INSTRUMENT : le choix du
    // vehicule N'EST PAS un <select> — c'est une liste de `button.kfs-schicht`
    // dans `.kfs-body .kfs-list` (KraftstoffAnfrage.jsx, etape ④). Le
    // `querySelectorAll("select")` global du 04.09 attrapait le selecteur de
    // LANGUE de l'entete, jamais le vehicule.
    o.mesure("s50_etape4", await etapeCourante());
    corpsStepper = await corpsTexte(page);
    o.mesure("s50_stepper_ecran4_corps", corpsStepper.slice(0, 500));
    const flotte4 = await page.evaluate(() => [...document.querySelectorAll(".kfs-body .kfs-list button.kfs-schicht")]
      .map((b) => ({ texte: (b.innerText || "").replace(/\s+/g, " ").trim(), tuevMarque: /TÜV/i.test(b.innerText || ""), inerte: b.disabled })));
    o.mesure("s50_etape4_flotte", flotte4);
    const cible207 = flotte4.find((f) => f.texte.includes("207"));
    o.mesure("s50_etape4_207", cible207 ? { present: true, marque_tuev: cible207.tuevMarque, bouton_inerte: cible207.inerte, texte: cible207.texte } : { present: false });
    const weiter4 = await clicWeiter();
    o.mesure("s50_weiter_etape4", weiter4);
    await o.attendre(900);

    // ---- Etape 5 : Senden — lire le montant propose, cliquer 2x vite.
    o.mesure("s50_etape5", await etapeCourante());
    corpsStepper = await corpsTexte(page);
    o.mesure("s50_stepper_ecran5_corps", corpsStepper.slice(0, 700));
    const clicSend1 = await clicSenden();
    o.mesure("s50_clic_senden_1", clicSend1);
    const clicSend2 = await clicSenden();
    o.mesure("s50_clic_senden_2_immediat", clicSend2);
    o.ok(!clicSend1.inerte && (!clicSend2.trouve || clicSend2.inerte),
      `s50 bord ① : le 2e clic ne part pas (1er clic sur bouton vif, 2e sur bouton ${clicSend2.trouve ? (clicSend2.inerte ? "inerte" : "ENCORE VIF") : "disparu"})`);
    await o.attendre(2500);
    const corpsApresSend = await corpsTexte(page);
    o.mesure("s50_corps_apres_senden", corpsApresSend.slice(0, 500));

    // ---- Retour Anträge > Kraftstoff : compter les anfragen visibles
    // (MeineAnfragen vit DANS le bereich Kraftstoff, App.jsx l.12772).
    await page.evaluate(() => { const b = document.querySelectorAll("nav.tabbar button")[4]; if (b) b.click(); });
    await o.attendre(1000);
    await page.evaluate(() => { const b = document.querySelector("button.kf-entry"); if (b) b.click(); });
    await o.attendre(1200);
    const corpsMeineAnfragen = await corpsTexte(page);
    o.mesure("s50_meine_anfragen_corps", corpsMeineAnfragen.slice(0, 900));
    const nbKA = (corpsMeineAnfragen.match(/KA-2026-\d+/g) || []);
    o.mesure("s50_ka_ids_vus", [...new Set(nbKA)]);

    // ============================================================
    // S51 — Beleg depose DEUX FOIS sur la MEME Anfrage (celle de S50).
    // ============================================================
    const dateiFichier = "C:/Users/wilfr/JosanV10/schleuse-voie3/tmp/aral-beleg.jpg";
    const inputFichier1 = await page.$("input[type=file]");
    o.mesure("s51_input_fichier_present", !!inputFichier1);
    if (inputFichier1) {
      await inputFichier1.uploadFile(dateiFichier);
      await o.attendre(1800);
      const corpsApresUpload1 = await corpsTexte(page);
      o.mesure("s51_corps_apres_upload1", corpsApresUpload1.slice(0, 500));
      // deuxieme depot, meme fichier, meme Anfrage (dublette economique).
      const inputFichier2 = await page.$("input[type=file]");
      if (inputFichier2) {
        await inputFichier2.uploadFile(dateiFichier);
        await o.attendre(1800);
      }
      const corpsApresUpload2 = await corpsTexte(page);
      o.mesure("s51_corps_apres_upload2", corpsApresUpload2.slice(0, 500));
    }

    // ============================================================
    // VERIFICATION cote Administrator/Kraftstoff — retour de session.
    // ============================================================
    await page.setViewport({ width: 1280, height: 900 });
    const formApres2 = await maDeconnecter(page, o);
    o.mesure("s51_deconnexion_ma", formApres2);
    if (formApres2.mail) {
      const retour = await seConnecterRole(page, o, "p-rolle-master@josan-test.invalid");
      o.ok(retour.ok, `retour : session p-rolle-master (Administrator) nee, couloir rendu utilisable${retour.ok ? "" : ` — ${JSON.stringify(retour.etat || retour.grund)}`}`);
      if (retour.ok) {
        await o.attendre(1200);
        await profilWechseln(page, o, "Administrator");

        // ---- Verification Kraftstoff Leitstand — la demande de S50.
        const rK = await roleOuAdmin(page, o, "verif", "Kraftstoff");
        const fuel = await atteindre(page, o, "verif_fuel", "PLANUNG", "Kraftstoff", rK.role);
        o.mesure("verif_fuel_corps_complet", (fuel.corps || "").slice(0, 1600));
        o.mesure("verif_fuel_kette_present", (fuel.corps || "").includes("P-KETTE-S50"));

        // ---- LeitstandBelege — dedup du Beleg S51.
        const belegeClic = await klickText(page, "Belege");
        o.mesure("verif_belege_clic", belegeClic);
        await o.attendre(1200);
        const corpsBelege = await corpsTexte(page);
        o.mesure("verif_belege_corps", corpsBelege.slice(0, 1200));

        // ---- Bestätigungen (S50, inchange) et Wochenplan mit Auto (S49/S50).
        await profilWechseln(page, o, "Administrator");
        await atteindre(page, o, "verif_unbest", "KOMMUNIKATION", "Bestätigungen", "Administrator");

        await profilWechseln(page, o, "Administrator");
        const rE2 = await roleOuAdmin(page, o, "verif", "Einsatzleitung");
        const planApres = await atteindre(page, o, "s49_plan_apres", "PLANUNG", "Wochenplan", rE2.role);
        o.mesure("s49_plan_apres_bahnhof_present", (planApres.corps || "").includes("BAHNHOF"));

        // ---- Verlauf — traces des gestes.
        await profilWechseln(page, o, "Administrator");
        const verlauf = await atteindre(page, o, "verif_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
        o.mesure("verif_verlauf_kraftstoff_present", /kraftstoff|anfrage/i.test(verlauf.corps || ""));
      }
    }
  },
};
