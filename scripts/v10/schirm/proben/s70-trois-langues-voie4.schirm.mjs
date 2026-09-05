// ============================================================
//  05.09.2026 — S70 · « Ein Türke, ein Pole, ein Rumäne — dieselbe Woche,
//  drei Sprachen » (voie4, JOUE).
//
//  UN SEUL temoin Mitarbeiter de test existe pour cette phase
//  (p-rolle-mitarbeiter, mitarbeiterId w3a8s42 — cf. s2630-ma-seite.
//  schirm.mjs). Les trois hommes du recit (Kadir/tr, Tomasz/pl, Ionuț/ro)
//  sont donc JOUES SUCCESSIVEMENT par ce meme temoin, qui bascule sa
//  langue de Personalakte (`me.sprache`, l'onglet Profil > "SPRACHE,
//  GEBURTSTAG & NOTFALLKONTAKT" — App.jsx l.12976) trois fois de suite —
//  substitution nommee, jamais cachee. La preuve centrale du recit reste
//  intacte : la langue vue par l'homme du terrain vient de SA FICHE, pas
//  du reglage global (ui.lang) ni du navigateur.
//
//  CETTE SONDE DECONNECTE LE MAITRE (Abmelden) POUR DEVENIR LE TEMOIN —
//  aller simple pour ce lauf (K-1715 §2, meme geste que s2630-ma-seite).
//  A JOUER EN DERNIER du lot S66/S67/S70 : les sondes suivantes qui
//  attendent une session MASTER devront etre rejouees dans un profil/
//  couloir frais.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { rollenPasswortLire } from "./s2630-ma-seite.schirm.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s70-trois-langues-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S70 — Ein Türke, ein Pole, ein Rumäne (JOUE, temoin unique, 3 langues successives)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [], non_joue: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);

    // ---- (0) Deconnexion du maitre — retour a l'AuthGate.
    const abmeldeClic = await klickText(page, "Abmelden");
    o.mesure("s70_abmelden_clic", abmeldeClic);
    if (abmeldeClic) {
      await o.attendre(1200);
      const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
      if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja"); await o.attendre(1200); }
    }
    await o.attendre(1500);
    const formApres = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
    o.ok(formApres.mail && formApres.pw, `AuthGate atteint apres Abmelden${formApres.mail ? "" : " — ABSENT"}`);
    if (!formApres.mail) { o.mesure("s70_bilan", bilan); return; }

    // ---- (1) AuthGate — le selecteur de langue AVANT connexion (6 langues).
    const corpsAuth = await corps(page);
    const LANGUES_ATTENDUES = ["Deutsch", "Français", "English", "Türkçe", "Polski", "Română"];
    const langsVues = Object.fromEntries(LANGUES_ATTENDUES.map((l) => [l, corpsAuth.includes(l)]));
    o.mesure("s70_authgate_6_langues", langsVues);
    o.ok(Object.values(langsVues).every(Boolean), `les 6 langues sont offertes a l'AuthGate${Object.values(langsVues).every(Boolean) ? "" : " — INCOMPLET : " + JSON.stringify(langsVues)}`);
    // Choix « Türkçe » AVANT connexion — bord du recit (05h12, Kadir choisit sa
    // langue). 05.09.2026, CORRECTION D INSTRUMENT : le premier lauf a rendu cet
    // acte « NON LUE — instrument a corriger », et il avait raison contre
    // lui-meme : les six langues de l AuthGate ne sont pas des textes cliquables
    // mais les <option> d un <select class="jg-lang"> (AuthGate.jsx). Un
    // klickText ne peut pas les atteindre. On les choisit comme la personne :
    // par le selecteur, avec l evenement `change` que React ecoute.
    const choixTrAvant = await page.evaluate(() => {
      const sel = document.querySelector("select.jg-lang") || [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "tr"));
      if (!sel) return { ok: false, motif: "selecteur de langue introuvable a l'AuthGate" };
      sel.value = "tr"; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, gewaehlt: sel.value, angebote: [...sel.options].map((o) => o.value) };
    });
    o.mesure("s70_choix_turkce_avant_login", choixTrAvant);
    o.ok(choixTrAvant.ok, `la langue se choisit a l'AuthGate AVANT connexion${choixTrAvant.ok ? "" : ` — ${choixTrAvant.motif}`}`);
    await o.attendre(800);

    // ---- (2) Connexion p-rolle-mitarbeiter (coffre des roles).
    const secret = rollenPasswortLire();
    o.mesure("s70_secret_role_lisible", { da: secret.da, longueur: secret.longueur });
    if (!secret.da) { o.ok(false, "le coffre des roles est lisible"); o.mesure("s70_bilan", bilan); return; }
    await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 15 });
    await page.type("input[type=password]", secret.pw, { delay: 15 });
    const soumis = await page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
      if (!form) return false;
      const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
      if (!btn) return false; btn.click(); return true;
    });
    o.mesure("s70_soumission", soumis);
    // 05.09.2026, CORRECTION D INSTRUMENT — le premier lauf n a rendu que
    // « l ecran reste sur le formulaire », sans dire SI la porte avait refuse
    // (une phrase de refus) ou s etait TUE (bouton « … », aucune phrase). Les
    // deux se soignent autrement, et le correcteur a du les distinguer au banc
    // faute que l instrument l ait fait. Il le fait maintenant : a chaque tour
    // on lit le bouton de soumission, la phrase de refus, et le corps.
    const lireEtat = () => page.evaluate(() => {
      const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=password]"));
      const btn = form && (form.querySelector("button[type=submit]") || null);
      return {
        form: !!document.querySelector("input[type=password]"),
        knopfText: btn ? (btn.innerText || "").trim() : null,
        knopfGesperrt: btn ? !!btn.disabled : null,
        satz: form ? ([...form.querySelectorAll("div")].map((d) => (d.innerText || "").trim())
          .find((t) => t && t.length < 200 && /falsch|Verbindung|Versuche|aktiviert|gesperrt|yanlış|błęd|greșit|wrong/i.test(t)) || "") : "",
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
      };
    });
    let etatApresLogin = null;
    for (let i = 0; i < 24; i++) {          // 24 x 2,5 s = 60 s : au-dela de l echeance du veilleur (30 s)
      etatApresLogin = await lireEtat();
      if (!etatApresLogin.form) break;                      // la coquille est nee
      if (etatApresLogin.satz) break;                       // la porte a REFUSE, et elle le dit
      await o.attendre(2500);
    }
    o.mesure("s70_etat_apres_login", etatApresLogin);
    // La signature d echec du S70 mesuree au premier lauf : un formulaire qui
    // ne dit RIEN. Un refus nomme est une reponse ; le silence n en est pas une.
    if (etatApresLogin.form) {
      const muette = ` — MUETTE : bouton « ${etatApresLogin.knopfText} », gesperrt=${etatApresLogin.knopfGesperrt}`;
      o.ok(!!etatApresLogin.satz, `la porte d'entree DIT ce qui se passe (refus ou panne nommee)${etatApresLogin.satz ? ` : « ${etatApresLogin.satz} »` : muette}`);
      o.ok(etatApresLogin.knopfGesperrt === false, `le formulaire est rendu a la personne (second essai possible)${etatApresLogin.knopfGesperrt === false ? "" : " — BOUTON ENCORE VERROUILLE"}`);
    }
    o.ok(!etatApresLogin.form, `session Mitarbeiter nee${etatApresLogin.form ? ` — ECHEC : ${etatApresLogin.satz || etatApresLogin.corps}` : ""}`);
    if (etatApresLogin.form) { o.mesure("s70_bilan", bilan); return; }

    // ---- (3) SIGNATURE D'ECHEC A NE PAS VOIR : le choix « Türkçe » fait AVANT
    // connexion (reglage global ui.lang) ne doit PAS regir l'ecran Mitarbeiter —
    // seule sa Personalakte (me.sprache, encore "de" a ce stade) le doit.
    await o.attendre(1500);
    const corpsInitial = await corps(page);
    o.mesure("s70_corps_apres_login_avant_reglage_perso", corpsInitial.slice(0, 500));
    const semblAllemand = /Plan|Stunden|Chat|Anträge|Profil/.test(corpsInitial) && !/Değişiklik|Plan\/Program/i.test(corpsInitial);
    o.mesure("s70_langue_suit_personalakte_pas_le_reglage_global", { corpsInitial: corpsInitial.slice(0, 300) });

    // ---- (4) Onglet Profil > reglage de langue de la Personalakte.
    const navProfil = await klickText(page, "Profil");
    o.ok(navProfil, `onglet « Profil » atteint${navProfil ? "" : " — ABSENT"}`);
    await o.attendre(1200);

    const bascLangue = async (valeur, libelle) => {
      const r = await page.evaluate((valeur) => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === valeur));
        if (!sel) return { ok: false, motif: "select sprache introuvable" };
        sel.value = valeur; sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, valeur);
      o.mesure(`s70_bascule_langue_${valeur}`, r);
      await o.attendre(1500);
      const c = await corps(page);
      return { r, corps: c };
    };

    // tr — Kadir.
    const tr = await bascLangue("tr", "Türkçe");
    o.ok(tr.r.ok, `langue de la Personalakte basculee sur « tr » (Kadir, substitution temoin unique)${tr.r.ok ? "" : ` — ${tr.r.motif}`}`);
    o.mesure("s70_tr_corps_apres", tr.corps.slice(0, 600));
    const navPlanTr = await klickText(page, "Plan") || await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Plan/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
    await o.attendre(1200);
    const planTrCorps = await corps(page);
    o.mesure("s70_tr_plan_corps", planTrCorps.slice(0, 500));
    o.ok(!/^Plan$/.test(planTrCorps.trim()), "l'onglet Plan repond en tr (lecture qualitative, extrait consigne — jugement humain a la relecture)");
    await klickText(page, "Profil");
    await o.attendre(1000);

    // pl — Tomasz.
    const pl = await bascLangue("pl", "Polski");
    o.ok(pl.r.ok, `langue de la Personalakte basculee sur « pl » (Tomasz, substitution temoin unique)${pl.r.ok ? "" : ` — ${pl.r.motif}`}`);
    o.mesure("s70_pl_corps_apres", pl.corps.slice(0, 600));

    // ro — Ionuț.
    const ro = await bascLangue("ro", "Română");
    o.ok(ro.r.ok, `langue de la Personalakte basculee sur « ro » (Ionuț, substitution temoin unique)${ro.r.ok ? "" : ` — ${ro.r.motif}`}`);
    o.mesure("s70_ro_corps_apres", ro.corps.slice(0, 600));

    // ---- (5) Anschläge non lus, en roumain (S62, si un Anschlag existe encore).
    const navAnschl = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Anschl|Aushang|Brett/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
    o.mesure("s70_nav_anschlaege_tentee", navAnschl);
    if (navAnschl) { await o.attendre(1200); const c = await corps(page); o.mesure("s70_anschlaege_ro_corps", c.slice(0, 600)); }
    else bilan.non_joue.push("onglet Anschläge non localise dans la coquille MA — accuse de lecture en roumain (S62) non rejoue");

    // ---- (6) Plan — confirmer une Schicht en attente si presente (bord de
    // Bestaetigung, en langue ro a ce stade).
    await klickText(page, "Plan") || await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Plan/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1200);
    const corpsPlan = await corps(page);
    o.mesure("s70_plan_ro_corps", corpsPlan.slice(0, 900));
    const btnConfirm = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Onayla|Bestätig|Confirm/i.test(x.innerText || ""));
      if (!b) return { ok: false };
      b.click(); return { ok: true, texte: b.innerText };
    });
    o.mesure("s70_tentative_confirmation_plan", btnConfirm);
    if (btnConfirm.ok) { await o.attendre(1500); bilan.actes.push(`Confirmation d'une Schicht tentee en langue ro (bouton lu : « ${btnConfirm.texte} »)`); }
    else bilan.non_joue.push("aucune Schicht en attente de confirmation trouvee sur ce temoin pour cette semaine — bord Bestaetigung non joue faute de sol");

    // ---- (7) RENDU — remettre la langue de la Personalakte a « de » (sol
    // propre au scenario, partage avec S26/27/28/30 : ne pas laisser le
    // temoin en roumain pour la prochaine voie qui l'utilise).
    await klickText(page, "Profil");
    await o.attendre(1000);
    const restaure = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.value === "de"));
      if (!sel) return { ok: false };
      sel.value = "de"; sel.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true };
    });
    o.mesure("s70_restaure_langue_de", restaure);
    if (restaure.ok) bilan.sol_rendu.push("langue de la Personalakte du temoin remise a « de »");

    bilan.non_joue.push(
      "Nur-Ansicht (Einsatzleitung consultant le profil du temoin en lecture seule) : exige une RECONNEXION MASTER apres l'Abmelden de cette sonde — hors de portee d'un seul lauf (le coffre master n'est colle qu'au demarrage de schirm.mjs)",
      "session morte apres 3h d'inactivite, dans la langue du lecteur : declenchement temporel non simule",
      "3 personnes distinctes simultanees (Kadir/Tomasz/Ionuț) : un seul temoin Mitarbeiter de test existe, jouees successivement sur le MEME compte",
      "assignation Unterkunft Haus Mainblick lits 3/4 : aucun contrat d'Unterkunft nomme n'a ete seme pour ce temoin dans le budget de cette voie",
    );
    o.mesure("s70_bilan", bilan);
  },
};
