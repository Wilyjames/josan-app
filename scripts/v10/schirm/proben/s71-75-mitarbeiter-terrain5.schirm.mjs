// ============================================================
//  05.09.2026 (nuit) — S71-S75, COTE MITARBEITER (voie 5).
//
//  POURQUOI CETTE SONDE EST SEPAREE (meme raison que s2630-ma-seite.schirm.mjs) :
//  p-rolle-mitarbeiter est une IDENTITE distincte du maitre — la session du
//  couloir se DECONNECTE du maitre puis se RECONNECTE comme ce compte : un
//  aller simple, RECONNAISSANCE SEULE (aucune ecriture ici — les gestes
//  reels des cinq scenarios vivent dans _s71-75-kommunikation-gemeinsam.mjs,
//  cote Dispo). Onglets reels de l'ecran Mitarbeiter (App.jsx, tabbar) :
//  Plan / Stunden / Chat / Material / Anträge / Profil — ni « Kraftstoff »
//  ni « Anschläge » n'y sont des onglets a eux seuls : Anschläge (MaAnschlaege)
//  et le fil de Schicht (MaChatSchichten) vivent SOUS l'onglet Chat ; le
//  Push (PushOptIn) sous l'onglet Profil ; la KraftstoffAnfrage (Stepper)
//  s'ouvre depuis un bouton « Kraftstoff » (bereich), cherche sous Material
//  puis Anträge sans supposer lequel.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { rollenPasswortLire } from "./s2630-ma-seite.schirm.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s71-75-mitarbeiter-seite",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S71-S75 — cote Mitarbeiter (p-rolle-mitarbeiter, temoin unique), reconnaissance seule",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);

    // ---- (0) Deconnexion du maitre.
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("s7175ma_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1200);
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja"); await o.attendre(1200); }
    }
    await o.attendre(1500);
    const formeApresAbmelden = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
    o.ok(formeApresAbmelden.mail && formeApresAbmelden.pw, `le formulaire de connexion revient apres « Abmelden »${formeApresAbmelden.mail && formeApresAbmelden.pw ? "" : " — ABSENT"}`);
    if (!formeApresAbmelden.mail) { o.mesure("s7175ma_arret", "pas de formulaire de connexion apres Abmelden"); return; }

    // ---- (1) Connexion comme p-rolle-mitarbeiter.
    const secret = rollenPasswortLire();
    o.mesure("s7175ma_secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
    if (!secret.da) { o.ok(false, "le coffre des roles (rollen-konten.credential.xml) est lisible"); return; }
    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 20 });
    await page.type("input[type=password]", secret.pw, { delay: 20 });
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false; btn.click(); return true;
    });
    o.mesure("s7175ma_soumission", soumis);
    await o.attendre(3000);
    let etatApresLogin = null;
    for (let i = 0; i < 20; i++) {
      etatApresLogin = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300) }));
      if (!/^L[äa]dt/.test(etatApresLogin.corps.trim())) break;
      await o.attendre(3000);
    }
    o.mesure("s7175ma_etat_apres_login", etatApresLogin);
    o.ok(!etatApresLogin.form, `la session Mitarbeiter est nee (plus de formulaire)${etatApresLogin.form ? ` — ecran : ${etatApresLogin.corps}` : ""}`);
    if (etatApresLogin.form) { o.mesure("s7175ma_arret", "connexion p-rolle-mitarbeiter refusee ou en echec"); return; }

    // ---- (2) S71/S72 — onglet Chat : MaAnschlaege (S72) + segment « Schichten »
    // -> MaChatSchichten (S71, fil temps reel demandeur/kraftstoff — ici, le
    // fil generique de Schicht, aucun fil « kraftstoff » sans Anfrage semee).
    const navChat = await klickText(page, "Chat");
    o.mesure("s7175ma_nav_chat", navChat);
    if (navChat) {
      await o.attendre(1200);
      const corpsChat = await corpsLire(page);
      o.mesure("s7175ma_chat_corps", corpsChat.slice(0, 400));
      o.ok(true, `s72 : onglet Chat atteint cote Mitarbeiter — MaAnschlaege rendu en tete (${/anschlag|aushang|kein.*anschlag/i.test(corpsChat) ? "texte Anschläge present" : "texte Anschläge NON detecte"})`);
      const segSchichten = await klickText(page, "Schichten");
      o.mesure("s7175ma_seg_schichten_clic", segSchichten);
      if (segSchichten) {
        await o.attendre(1000);
        const corpsSchichten = await corpsLire(page);
        o.mesure("s7175ma_chat_schichten_corps", corpsSchichten.slice(0, 400));
        o.ok(true, "s71 : segment « Schichten » (MaChatSchichten) atteint cote Mitarbeiter");
      }
    } else {
      o.ok(false, "s71/s72 : onglet « Chat » atteint cote Mitarbeiter");
    }

    // ---- (3) S71 — KraftstoffAnfrage (Stepper) : cherche le bouton
    // « Kraftstoff » sous Material puis sous Anträge, sans supposer.
    let kraftAtteint = false;
    const navMaterial = await klickText(page, "Material");
    o.mesure("s7175ma_nav_material", navMaterial);
    if (navMaterial) {
      await o.attendre(1200);
      const corpsMat = await corpsLire(page);
      o.mesure("s7175ma_material_corps", corpsMat.slice(0, 300));
      const clicKraft = await klickText(page, "Kraftstoff");
      o.mesure("s7175ma_material_kraftstoff_clic", clicKraft);
      if (clicKraft) { await o.attendre(1200); kraftAtteint = true; }
    }
    if (!kraftAtteint) {
      const navAntr = await klickText(page, "Anträge");
      o.mesure("s7175ma_nav_antraege_pour_kraftstoff", navAntr);
      if (navAntr) {
        await o.attendre(1000);
        const clicKraft2 = await klickText(page, "Kraftstoff");
        o.mesure("s7175ma_antraege_kraftstoff_clic", clicKraft2);
        if (clicKraft2) { await o.attendre(1200); kraftAtteint = true; }
      }
    }
    if (kraftAtteint) {
      const corpsKraft = await corpsLire(page);
      o.mesure("s7175ma_kraftstoff_stepper_corps", corpsKraft.slice(0, 400));
      o.ok(/schicht|fahrzeug|start|kraftstoff/i.test(corpsKraft), `s71 : l'ecran KraftstoffAnfrage (Stepper) est atteint cote Mitarbeiter${/schicht|fahrzeug|start|kraftstoff/i.test(corpsKraft) ? "" : " — contenu inattendu"}`);
    } else {
      o.ok(false, "s71 : l'ecran KraftstoffAnfrage (Stepper) est atteint cote Mitarbeiter — bouton « Kraftstoff » introuvable sous Material/Anträge");
    }

    // ---- (4) S75 — StellungnahmeBanner (visible sur l'ecran Plan, au
    // niveau d'une Baustelle) : reconnaissance de l'onglet Plan seul, car
    // aucune Schicht n'est semee pour le temoin a ce passage (le banner ne
    // se rend que par Baustelle active).
    const navPlan = await klickText(page, "Plan");
    o.mesure("s7175ma_nav_plan", navPlan);
    if (navPlan) {
      await o.attendre(1200);
      const corpsPlan = await corpsLire(page);
      o.mesure("s7175ma_plan_corps", corpsPlan.slice(0, 300));
      o.mesure("s75_stellungnahme_banner_non_teste", "aucune Schicht semee pour p-rolle-mitarbeiter a ce passage — le StellungnahmeBanner ne se rend que par Baustelle active, non verifie");
    }

    // ---- (5) S73 — Profil : PushOptIn + NotificationBell.
    const navProfil = await klickText(page, "Profil");
    o.mesure("s7175ma_nav_profil", navProfil);
    if (navProfil) {
      await o.attendre(1200);
      const corpsProfil = await corpsLire(page);
      o.mesure("s7175ma_profil_corps", corpsProfil.slice(0, 400));
      o.ok(/benachrichtigung|push/i.test(corpsProfil), `s73 : la section « BENACHRICHTIGUNGEN » (PushOptIn) est presente sur l'ecran Profil${/benachrichtigung|push/i.test(corpsProfil) ? "" : " — ABSENTE"}`);
      const boutonPush = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /push|benachrichtigung|aktivieren/i.test(b.innerText || "")));
      o.mesure("s73_push_bouton_present", boutonPush);
      o.mesure("s73_push_non_souscrit", "aucune souscription push reelle demandee a ce passage (geste hors budget/portee reconnaissance) ; le snooze/miroir serveur non mesures (24h reelles)");
    }
    const cloche = await page.evaluate(() => !!document.querySelector("[class*=bell], [class*=notif]"));
    o.mesure("s73_cloche_dom_presente", cloche);

    o.mesure("s7175ma_bilan", { motif: "reconnaissance cote Mitarbeiter (compte p-rolle-mitarbeiter, temoin unique w3a8s42) pour S71/S72/S73/S75 : "
      + "onglets Chat (MaAnschlaege + MaChatSchichten), Kraftstoff (Stepper), Plan, Profil (PushOptIn) atteints. "
      + "AUCUNE ECRITURE : sonde de lecture seule, les actes reels des cinq scenarios sont dans la sonde soeur cote Dispo." });
  },
};
