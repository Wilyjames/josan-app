// ============================================================
//  05.09.2026 — PASSAGE DE CONFIRMATION, voie2, cote MITARBEITER.
//
//  Ce que S30.fix.json et S28.fix.json disent avoir repare : l'ecran de
//  travail du Mitarbeiter (compte p-rolle-mitarbeiter) restait sur
//  « Lädt … » pour toujours parce que son mitarbeiter_id (temoin
//  w3a8s42) ne designe plus personne depuis le reset du 04.09 au soir.
//  Le correcteur dit avoir pose un ecran de repli (« Kein Mitarbeiter-
//  Datensatz », adresse du compte, bouton Abmelden) — src/legacy/App.jsx,
//  garde `maOhneAkte`, AVANT le garde « Lädt … ».
//
//  CE QUE CETTE SONDE MESURE : exactement ce point, rien de plus. Le
//  compte p-rolle-mitarbeiter n'a TOUJOURS aucune fiche Mitarbeiter liee
//  (c'est un FAIT de provisionnement de cette phase, pas un defaut) —
//  donc la chaine complete (Vorschuss/Schicht-Tausch depuis l'ecran
//  Mitarbeiter) reste HORS DE PORTEE de cette sonde, EXACTEMENT comme
//  avant : ce point est nomme SANS_MESURE, jamais invente.
//
//  CE QU'ELLE SEME : RIEN. Le compte n'a pas de fiche : aucun formulaire
//  n'est atteignable, donc aucun champ P-KETTE-S30/S28 a remplir. Sol
//  laisse : identique a avant (compte deconnecte, prêt pour le prochain
//  passage).
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { klickText } from "../../gemeinsam.mjs";

export const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
export function rollenPasswortLire() {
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

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s100v2-confirm-ma",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/30.fix.json + 28.fix.json — ecran de repli du Mitarbeiter sans fiche",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);

    // ---- (0) Deconnexion du maitre.
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("s100v2ma_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1200);
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boite) {
        await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
        await o.attendre(1200);
      }
    }
    await o.attendre(1500);
    const formeApresAbmelden = await page.evaluate(() => ({
      mail: !!document.querySelector("input[type=email]"),
      pw: !!document.querySelector("input[type=password]"),
    }));
    o.ok(formeApresAbmelden.mail && formeApresAbmelden.pw, `le formulaire de connexion revient apres « Abmelden »${formeApresAbmelden.mail && formeApresAbmelden.pw ? "" : " — ABSENT"}`);
    if (!formeApresAbmelden.mail) { o.mesure("s100v2ma_arret", "pas de formulaire de connexion apres Abmelden"); return; }

    // ---- (1) Connexion comme p-rolle-mitarbeiter (coffre des roles).
    const secret = rollenPasswortLire();
    o.mesure("s100v2ma_secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
    if (!secret.da) { o.ok(false, "le coffre des roles (rollen-konten.credential.xml) est lisible"); return; }

    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 20 });
    await page.type("input[type=password]", secret.pw, { delay: 20 });
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s100v2ma_soumission", soumis);
    await o.attendre(3000);

    // ---- (2) LE POINT MESURE : l'etat de l'ecran apres connexion.
    // AVANT (S30/S28 d'origine) : « Lädt … » persistant, jamais rien
    // d'autre en 60 s. APRES (repare) : un ecran de repli NOMME le fait
    // (« Kein Mitarbeiter-Datensatz »), montre l'adresse du compte, et
    // rend un bouton Abmelden — la session est VIVANTE, elle ne pend pas.
    let etatApresLogin = null;
    let vuLadt = false;
    for (let i = 0; i < 20; i++) {
      etatApresLogin = await page.evaluate(() => ({
        form: !!document.querySelector("input[type=password]"),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
      }));
      if (/^L[äa]dt/.test(etatApresLogin.corps.trim())) vuLadt = true;
      if (!/^L[äa]dt/.test(etatApresLogin.corps.trim())) break;
      await o.attendre(3000);
    }
    o.mesure("s100v2ma_etat_apres_login", etatApresLogin);
    o.mesure("s100v2ma_a_vu_ladt_transitoire", vuLadt);
    o.ok(!etatApresLogin.form, `la session Mitarbeiter est nee (plus de formulaire)${etatApresLogin.form ? ` — ecran : ${etatApresLogin.corps}` : ""}`);
    if (etatApresLogin.form) { o.mesure("s100v2ma_arret", "connexion p-rolle-mitarbeiter refusee ou en echec"); return; }

    const persisteLadt = /^L[äa]dt/.test((etatApresLogin.corps || "").trim());
    o.ok(!persisteLadt, `S30/S28 ROUGE ecran_manquant : l'ecran ne reste PLUS bloque sur « Lädt … » indefiniment${persisteLadt ? " — TOUJOURS BLOQUE apres 60s" : ""}`);

    const aReplique = /Kein Mitarbeiter|kein.*Datensatz|nicht.*verkn[üu]pft|Disposition/i.test(etatApresLogin.corps || "");
    o.mesure("s100v2ma_ecran_repli_reconnu", aReplique);
    o.ok(aReplique, `un ecran de repli NOMME le fait (compte sans fiche Mitarbeiter)${aReplique ? "" : " — texte non reconnu, a verifier a la capture"}`);

    const aAdresse = /p-rolle-mitarbeiter@josan-test\.invalid/i.test(etatApresLogin.corps || "");
    o.mesure("s100v2ma_adresse_compte_affichee", aAdresse);

    const boutonAbmelden = await klickText(page, "Abmelden", { nth: 0 });
    o.mesure("s100v2ma_bouton_abmelden_sur_repli", !!boutonAbmelden);
    // On ne le suit pas jusqu'au bout ici : le simple fait qu'il existe et
    // reponde (nav Test suivant) est ce que la mesure demande. On capture
    // l'ecran de repli tel quel.
    await page.screenshot({ path: "v10-s100v2-01-ma-repli.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    if (boutonAbmelden) {
      await o.attendre(1200);
      const boite2 = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boite2) {
        await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
        await o.attendre(1000);
      }
    }
    const formeFinal = await page.evaluate(() => !!document.querySelector("input[type=password]"));
    o.mesure("s100v2ma_deconnecte_en_fin_de_sonde", formeFinal);

    o.ohneMessung("S30/S28 : la chaine complete depuis l'ecran Mitarbeiter (depot du Vorschuss/Schicht-Tausch, "
      + "onglet Anträge) reste HORS DE PORTEE de cette sonde — le compte p-rolle-mitarbeiter n'a TOUJOURS aucune "
      + "fiche Mitarbeiter liee (fait de provisionnement de cette phase, inchange depuis le reset du 04.09 au "
      + "soir), donc aucun de ces ecrans n'est atteignable sans rattacher un Mitarbeiter P-KETTE au compte — "
      + "geste qu'un mesureur seul, sur un compte partage par plusieurs voies EN CE MOMENT, ne prend pas.");

    o.mesure("s100v2ma_bilan", {
      seme: [],
      rendu: "rien a rendre — la session est deconnectee en fin de sonde, aucune ecriture n'a ete tentee "
        + "(le compte n'a pas de fiche Mitarbeiter, donc aucun formulaire de depot n'etait atteignable)",
    });
  },
};
