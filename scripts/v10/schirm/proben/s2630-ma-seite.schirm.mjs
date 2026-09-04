// ============================================================
//  04.09.2026 (nuit) — S26/S27/S28/S30 · COTE MITARBEITER.
//
//  POURQUOI CETTE SONDE EST SEPAREE. Le compte p-rolle-mitarbeiter est
//  une IDENTITE Supabase DISTINCTE du maitre (coffre different — voir
//  s01-kasten-sonntagabend.schirm.mjs pour rollenPasswortLire). La
//  session du couloir doit donc SE DECONNECTER du maitre puis se
//  reconnecter comme ce compte : un aller simple pour cette sonde.
//
//  CE QU'ELLE SEME (prefixe P-KETTE-S26, jamais un nom reel) : sur le
//  SEUL temoin Mitarbeiter de test disponible (p-rolle-mitarbeiter,
//  mitarbeiterId w3a8s42) — une Krankmeldung, un Urlaubsantrag (chemin
//  ancien AntragModal), un Antrag Vorschuss (300 EUR) et un Antrag
//  Schichttausch SANS collegue nomme (« — egal — », zielMitarbeiterId
//  vide) : nommer un collegue reel enverrait une notification a un des
//  66 — interdit. La poignee de main a deux Mitarbeiter (S28/S29,
//  kollege -> Zusage) reste donc HORS DE PORTEE de cette session : un
//  seul temoin Mitarbeiter de test est provisionne pour cette phase.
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
  nom: "s2630-ma-seite",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S26/S27/S28/S30 — cote Mitarbeiter (p-rolle-mitarbeiter, temoin unique)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);

    // ---- (0) Deconnexion du maitre — bouton « Abmelden » (side-out), confirme.
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("s2630ma_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1200);
      // La boite « Abmelden, obwohl noch etwas wartet? » — confirmer si presente.
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      o.mesure("s2630ma_boite_confirmation", boite);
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
    o.mesure("s2630ma_formulaire_apres_abmelden", formeApresAbmelden);
    o.ok(formeApresAbmelden.mail && formeApresAbmelden.pw, `le formulaire de connexion revient apres « Abmelden »${formeApresAbmelden.mail && formeApresAbmelden.pw ? "" : " — ABSENT"}`);
    if (!formeApresAbmelden.mail) { o.mesure("s2630ma_arret", "pas de formulaire de connexion apres Abmelden"); return; }

    // ---- (1) Connexion comme p-rolle-mitarbeiter (coffre des roles, mot de passe partage).
    const secret = rollenPasswortLire();
    o.mesure("s2630ma_secret_role_lisible", { da: secret.da, longueur: secret.longueur, motif: secret.motif });
    if (!secret.da) { o.ok(false, "le coffre des roles (rollen-konten.credential.xml) est lisible"); return; }

    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 20 });
    await page.type("input[type=password]", secret.pw, { delay: 20 });
    // Le bouton de soumission du formulaire de connexion (pas « Anmelden » du
    // vieux Login local — celui-ci vit dans le meme <form> que les deux champs).
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s2630ma_soumission", soumis);
    await o.attendre(3000);

    // La donnee du Mitarbeiter se charge apres l'authentification — « Lädt … »
    // peut tenir plusieurs secondes. On attend qu'elle CESSE, jusqu'a 20 s.
    let etatApresLogin = null;
    for (let i = 0; i < 20; i++) {
      etatApresLogin = await page.evaluate(() => ({
        form: !!document.querySelector("input[type=password]"),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
      }));
      if (!/^L[äa]dt/.test(etatApresLogin.corps.trim())) break;
      await o.attendre(3000);
    }
    o.mesure("s2630ma_etat_apres_login", etatApresLogin);
    o.ok(!etatApresLogin.form, `la session Mitarbeiter est nee (plus de formulaire)${etatApresLogin.form ? ` — ecran : ${etatApresLogin.corps}` : ""}`);
    if (etatApresLogin.form) { o.mesure("s2630ma_arret", "connexion p-rolle-mitarbeiter refusee ou en echec"); return; }

    // ---- (2) L'ecran Mitarbeiter — onglet Anträge.
    const navAntr = await klickText(page, "Anträge");
    o.mesure("s2630ma_nav_antraege", navAntr);
    await o.attendre(1500);
    const corpsAntr = await corpsLire(page);
    o.mesure("s2630ma_antraege_corps", corpsAntr.slice(0, 400));

    // ---- (3) VORSCHUSS — S30.
    const clicVorschuss = await klickText(page, "Vorschuss");
    o.mesure("s2630ma_clic_vorschuss", clicVorschuss);
    if (clicVorschuss) {
      await o.attendre(1200);
      const betragChamp = await page.$("input[inputmode=decimal], input[type=number]");
      if (betragChamp) {
        await betragChamp.type("300", { delay: 20 });
        const grundChamp = await page.$("textarea");
        if (grundChamp) await grundChamp.type("P-KETTE-S30 — Miete Familie (mesure terrain, voie1)", { delay: 5 });
        const envoye = await klickText(page, "Antrag senden");
        o.mesure("s30_vorschuss_envoye", envoye);
        await o.attendre(2000);
        const corpsApres = await corpsLire(page);
        o.mesure("s30_vorschuss_corps_apres", corpsApres.slice(0, 400));
        o.ok(/300/.test(corpsApres), `le Vorschuss de 300 EUR apparait dans « Meine Vorschüsse » apres envoi${/300/.test(corpsApres) ? "" : " — ABSENT"}`);
      } else {
        o.mesure("s30_champ_betrag_absent", true);
        o.ok(false, "le champ Betrag du formulaire Vorschuss est atteint");
      }
    }

    // ---- (4) SCHICHTTAUSCH — S28/S29, SANS collegue nomme (« — egal — »).
    await klickText(page, "Zurück");
    await o.attendre(800);
    const clicTausch = await klickText(page, "Schicht-Tausch");
    o.mesure("s2630ma_clic_tausch", clicTausch);
    if (clicTausch) {
      await o.attendre(1200);
      const grundChamp = await page.$("textarea");
      if (grundChamp) await grundChamp.type("P-KETTE-S28 — pas de collegue nomme (temoin unique), mesure terrain voie1", { delay: 5 });
      const envoye = await klickText(page, "Antrag senden");
      o.mesure("s28_tausch_envoye", envoye);
      await o.attendre(2000);
      const corpsApres = await corpsLire(page);
      o.mesure("s28_tausch_corps_apres", corpsApres.slice(0, 500));
    }

    // ---- (5) URLAUB (chemin ancien AntragModal) — pour lire le Konto ensuite (S27).
    await klickText(page, "Zurück");
    await o.attendre(800);
    const navAntr2 = await klickText(page, "Anträge");
    o.mesure("s2630ma_nav_antraege_2", navAntr2);
    await o.attendre(1200);
    const clicUrlaub = await klickText(page, "Urlaub");
    o.mesure("s2630ma_clic_urlaub", clicUrlaub);
    if (clicUrlaub) {
      await o.attendre(1000);
      const dateFelder = await page.$$("input");
      o.mesure("s27_urlaub_modal_champs", dateFelder.length);
      // DatumFeld — on tente une saisie texte directe (format libre selon le composant maison).
      if (dateFelder[0]) await dateFelder[0].type("2026-11-16", { delay: 10 });
      const detailChamp = await page.$("textarea");
      if (detailChamp) await detailChamp.type("P-KETTE-S27 — mesure terrain voie1", { delay: 5 });
      const senden = await klickText(page, "Senden");
      o.mesure("s27_urlaub_envoye", senden);
      await o.attendre(2000);
      const corpsApres = await corpsLire(page);
      o.mesure("s27_urlaub_corps_apres", corpsApres.slice(0, 400));
    }

    // ---- (6) KRANKMELDUNG — S26.
    await klickText(page, "Zurück");
    await o.attendre(800);
    const navAntr3 = await klickText(page, "Anträge") || true;
    await o.attendre(1000);
    const clicKrank = await klickText(page, "Krankmeldung");
    o.mesure("s2630ma_clic_krank", clicKrank);
    if (clicKrank) {
      await o.attendre(1000);
      const dateFelder = await page.$$("input");
      if (dateFelder[0]) await dateFelder[0].type("2026-09-07", { delay: 10 });
      const detailChamp = await page.$("textarea");
      if (detailChamp) await detailChamp.type("P-KETTE-S26 — sans AU, mesure terrain voie1", { delay: 5 });
      const senden = await klickText(page, "Senden");
      o.mesure("s26_krank_envoye", senden);
      await o.attendre(2000);
      const corpsApres = await corpsLire(page);
      o.mesure("s26_krank_corps_apres", corpsApres.slice(0, 400));
      o.ok(/[Kk]rank/.test(corpsApres), `la Krankmeldung apparait dans « Noch keine Anträge » -> liste apres envoi`);
    }

    // ---- (7) Profil — solde Urlaub (S27, lecture).
    const navProfil = await klickText(page, "Profil");
    o.mesure("s2630ma_nav_profil", navProfil);
    if (navProfil) {
      await o.attendre(1500);
      const corpsProfil = await corpsLire(page);
      o.mesure("s27_profil_corps", corpsProfil.slice(0, 600));
    }

    o.mesure("s2630ma_bilan", {
      seme_sur: "p-rolle-mitarbeiter (w3a8s42) — SEUL temoin Mitarbeiter de test disponible pour cette phase",
      non_mesurable: "S28/S29 — la Zusage d'un collegue nomme (etat 'kollege') exige un SECOND temoin Mitarbeiter connectable ; aucun n'est provisionne. Le Tausch a ete depose SANS collegue (statut attendu : beantragt, pas kollege).",
      a_nettoyer_par_le_maitre: ["le Vorschuss 300 EUR", "le Tausch sans collegue", "l'Urlaub 16.11.2026", "la Krankmeldung 07.09.2026"],
    });
  },
};
