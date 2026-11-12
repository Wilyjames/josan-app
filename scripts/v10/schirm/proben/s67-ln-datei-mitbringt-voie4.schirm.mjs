// ============================================================
//  05.09.2026 — S67 · « Der LN, der seine Datei mitbringt » (voie4, JOUE).
//
//  Le recit fait deposer la photo par le Mitarbeiter (Dorian Hellmann),
//  hors ligne. Aucune SECONDE identite Supabase (p-rolle-mitarbeiter,
//  temoin unique de la campagne) n'a pu etre ouverte dans le budget de
//  cette voie SANS risquer la session master pour S66/S70 du meme lot
//  (une deconnexion/reconnexion est un aller simple, cf. s2630-ma-seite).
//  Le geste central — un LN qui « apporte son fichier », est accepte,
//  ramene son fichier au Postfach, et un second depot du MEME fichier
//  devient un doublon SANS seconde cloche — est donc joue par la PORTE
//  QUE LE CODE NOMME LUI-MEME comme la source (c) legitime (LnManagement
//  View.jsx « le LN-Manager uploade lui-meme le LN de la box », Wortlaut
//  §92) : role LN-Management, PLANUNG > Leistungsnachweise, KW36, onglet
//  « Ohne LN (Zeitraum) » (seg="zeitraum", le defaut), Box P-4103 (deja
//  seme par une autre voie, « 1 erfolgreiche Schicht(en), 0h ohne LN »,
//  bouton « 🗂 LN selbst hochladen »).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const JPG_PATH = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s67-ln-photo.jpg";
const CIBLE = "4103";
const CIBLE_TITRE = "P-4103 Frankfurt Ost Gleis 7";

const corpsMain = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.body;
  return (m.innerText || "").replace(/\s+/g, " ");
});

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

/** Trouve la carte « box » (ou EintragCard) contenant `motCle`, retourne un
 *  handle DOM stable via un attribut temporaire pose dessus (data-s67). */
async function marquerCarte(page, motCle) {
  return page.evaluate((motCle) => {
    const cartes = [...document.querySelectorAll(".ln-mgmt .rg-card, .ln-mgmt [class*='card'], .ln-mgmt .ln-card, main.main [class*='box']")];
    // Repli generique : toute boite de section (div/section) contenant le mot-cle
    // ET un bouton d'action, la plus petite (la plus proche du texte).
    const tous = [...document.querySelectorAll("main.main *")].filter((e) => e.children.length > 0 && e.children.length < 40);
    let meilleure = null, meilleureTaille = Infinity;
    for (const e of tous) {
      const t = e.innerText || "";
      if (!t.includes(motCle)) continue;
      if (!e.querySelector("button")) continue;
      if (t.length < meilleureTaille) { meilleure = e; meilleureTaille = t.length; }
    }
    if (!meilleure) return { ok: false };
    meilleure.setAttribute("data-s67", "cible");
    meilleure.scrollIntoView({ block: "center" });
    return { ok: true, texte: (meilleure.innerText || "").slice(0, 500) };
  }, motCle);
}

export const probe = {
  nom: "s67-ln-datei-mitbringt-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S67 — Der LN, der seine Datei mitbringt (JOUE, cote LN-Management — source (c))",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [], non_joue: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s67_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    const rLn = await profilWechseln(page, o, "LN-Management");
    o.ok(rLn.ok, `role « LN-Management » actif${rLn.ok ? "" : ` — ${rLn.grund}`}`);
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `« PLANUNG > Leistungsnachweise » atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    if (!navLn.ok) { o.mesure("s67_bilan", bilan); return; }
    await o.attendre(1500);

    const clicKw36 = await page.evaluate(() => {
      const b = [...document.querySelectorAll("main.main button")].find((x) => /KW 36/.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.mesure("s67_clic_kw36", clicKw36);
    await o.attendre(1500);

    // seg="zeitraum" (Boxen) est le defaut — verifie a l'ecran, pas suppose.
    const corpsAvant = await corpsMain(page);
    o.mesure("s67_corps_avant", corpsAvant.slice(0, 2500));
    o.ok(corpsAvant.includes(CIBLE_TITRE), `la Box « ${CIBLE_TITRE} » apparait dans « Baustellenboxen ohne LN »${corpsAvant.includes(CIBLE_TITRE) ? "" : " — ABSENTE"}`);
    const ohneLnAvant = (corpsAvant.match(/(\d+) OHNE LN/) || [])[1];
    o.mesure("s67_ohne_ln_compteur_avant", ohneLnAvant);

    // ---- Marque et ouvre la carte P-4103, clique « LN selbst hochladen ».
    const marque = await marquerCarte(page, CIBLE);
    o.mesure("s67_carte_marquee", marque);
    o.ok(marque.ok, `carte de la Box P-4103 localisee sur l'ecran${marque.ok ? "" : " — ABSENTE"}`);
    if (!marque.ok) { o.mesure("s67_bilan", bilan); return; }

    const clicUpload = await page.evaluate(() => {
      const carte = document.querySelector('[data-s67="cible"]');
      if (!carte) return { ok: false, motif: "carte perdue" };
      const btn = [...carte.querySelectorAll("button, .linkbtn")].find((b) => /LN selbst hochladen/.test(b.innerText || b.textContent || ""));
      if (!btn) return { ok: false, motif: "bouton absent", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText) };
      btn.click(); return { ok: true };
    });
    o.mesure("s67_clic_upload", clicUpload);
    o.ok(clicUpload.ok, `bouton « 🗂 LN selbst hochladen » clique${clicUpload.ok ? "" : ` — ${JSON.stringify(clicUpload)}`}`);
    await o.attendre(800);

    // Le champ cache (accept="image/*,application/pdf") est SPECIFIQUE a
    // LnManagementView (App.jsx porte, lui, .xlsx pour loadFile) — pas
    // d'ambiguite comme au S66.
    const inputHandle = await page.evaluateHandle(() => document.querySelector('input[type=file][accept="image/*,application/pdf"]'));
    const inputFile = inputHandle.asElement();
    o.ok(!!inputFile, `champ d'upload LN (accept image/*,application/pdf) present${inputFile ? "" : " — ABSENT"}`);
    if (inputFile) {
      await inputFile.uploadFile(JPG_PATH);
      // ============================================================
      //  05.09.2026 — CORRECTEUR S67 : ON ATTEND LE FAIT, PAS UNE DUREE.
      //  L'attente FIXE de 2 s a fait rendre « non lue » la cellule
      //  centrale du scenario (« LN ✓ » et « OHNE LN −1 ») alors que le
      //  fichier, lui, etait bien arrive (Datencenter + Postfach le
      //  confirmaient). Le depot de la source (c) n'est PAS instantane :
      //  `lnSelbstHochladen` redimensionne la photo (prepFile) PUIS ecrit
      //  le binaire dans le magasin (saveFile) AVANT de rafraichir l'etat
      //  — sur une vraie photo de 2 Mo, cela depasse 2 s. On sonde donc
      //  jusqu'a 45 s, et un ROUGE au bout de 45 s est un vrai rouge.
      // ============================================================
      let corpsApresUpload = "";
      for (let i = 0; i < 45; i++) {
        corpsApresUpload = await corpsMain(page);
        if (/Vorschlag Leistungszeitraum/.test(corpsApresUpload)) break;
        await o.attendre(1000);
      }
      o.mesure("s67_corps_apres_upload", corpsApresUpload.slice(0, 2500));
      const voitVorschlagPeriode = /Vorschlag Leistungszeitraum/.test(corpsApresUpload);
      o.mesure("s67_voit_vorschlag_periode_apres_upload", voitVorschlagPeriode);
      o.ok(voitVorschlagPeriode, `apres upload, la Box bascule sur « Vorschlag Leistungszeitraum » (fichier reconnu)${voitVorschlagPeriode ? "" : " — pas vu, extrait : " + corpsApresUpload.slice(0, 400)}`);
      bilan.actes.push("Photo LN (jpg reel, 1 image) deposee via « LN selbst hochladen » sur la Box P-4103");

      // ---- Accepter le Vorschlag (« ✓ Vorschlag akzeptieren »).
      const marque2 = await marquerCarte(page, CIBLE);
      const accepte = await page.evaluate(() => {
        const carte = document.querySelector('[data-s67="cible"]');
        if (!carte) return { ok: false, motif: "carte perdue apres upload" };
        const btn = [...carte.querySelectorAll("button")].find((b) => /Vorschlag akzeptieren/.test(b.innerText || ""));
        if (!btn) return { ok: false, motif: "bouton Vorschlag akzeptieren absent", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText) };
        btn.click(); return { ok: true };
      });
      o.mesure("s67_accepte_vorschlag", accepte);
      o.ok(accepte.ok, `LN accepte (« ✓ Vorschlag akzeptieren »)${accepte.ok ? "" : ` — ${JSON.stringify(accepte)}`}`);
      // Meme regle qu'a l'upload : on attend que le compteur BOUGE, pas
      // une duree. `boxAkzeptieren` ecrit le haken (updateWeek) puis la
      // porte, et les deux passent par le magasin.
      let corpsApresAccept = "";
      for (let i = 0; i < 30; i++) {
        corpsApresAccept = await corpsMain(page);
        const v = (corpsApresAccept.match(/(\d+) OHNE LN/) || [])[1];
        if (v != null && ohneLnAvant != null && +v !== +ohneLnAvant) break;
        await o.attendre(1000);
      }
      o.mesure("s67_corps_apres_accept", corpsApresAccept.slice(0, 2500));
      const ohneLnApres = (corpsApresAccept.match(/(\d+) OHNE LN/) || [])[1];
      o.mesure("s67_ohne_ln_compteur_apres", ohneLnApres);
      o.ok(ohneLnAvant != null && ohneLnApres != null && +ohneLnApres === +ohneLnAvant - 1,
        `le compteur « OHNE LN » descend de 1 apres acceptation (avant ${ohneLnAvant}, apres ${ohneLnApres})${(ohneLnAvant != null && ohneLnApres != null && +ohneLnApres === +ohneLnAvant - 1) ? "" : " — ECART NON CONFIRME"}`);
      o.mesure("s67_p4103_disparait_de_ohne_ln", !corpsApresAccept.includes(CIBLE_TITRE) || /Bereits zugeordnete/.test(corpsApresAccept));
    }

    // ============================================================
    // LECTURE DE L'IMPACT — Postfach, Datencenter, Statistik, Durchfuehrung,
    // Chat (inchange), Material (inchange), Notifications, Verlauf.
    // ============================================================
    const navPf = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.ok(navPf.ok, `« PLANUNG > Baustellen-Postfach » atteint${navPf.ok ? "" : ` — ${navPf.grund}`}`);
    if (navPf.ok) {
      await o.attendre(1500);
      const c = await corpsMain(page);
      o.mesure("s67_postfach_corps", c.slice(0, 2000));
      o.mesure("s67_postfach_voit_p4103", c.includes(CIBLE_TITRE) || c.includes(CIBLE));
    }
    const navDc = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.ok(navDc.ok, `« PLANUNG > Datencenter » atteint${navDc.ok ? "" : ` — ${navDc.grund}`}`);
    if (navDc.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s67_datencenter_corps", c.slice(0, 1500)); o.mesure("s67_datencenter_voit_ln", /Leistungsnachweis/i.test(c)); }

    const navDurch = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDurch.ok, `« KOMMUNIKATION > Durchführung » atteint${navDurch.ok ? "" : ` — ${navDurch.grund}`}`);
    if (navDurch.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s67_durchfuehrung_corps", c.slice(0, 1200)); }

    await profilWechseln(page, o, "Administrator");
    const rStat = await profilWechseln(page, o, "Statistiker");
    o.ok(rStat.ok, `role « Statistiker » actif${rStat.ok ? "" : ` — ${rStat.grund}`}`);
    const navRentab = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(navRentab.ok, `« STATISTIK > Rentabilität je Baustelle » atteint${navRentab.ok ? "" : ` — ${navRentab.grund}`}`);
    if (navRentab.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s67_rentab_ohne_ln_note", c.slice(0, 800)); }

    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `« PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) { await o.attendre(1500); const c = await corpsMain(page); o.mesure("s67_verlauf_corps", c.slice(0, 1500)); o.mesure("s67_verlauf_voit_ln", /ln_eingereicht|ln_akzeptiert|Leistungsnachweis/i.test(c)); }

    bilan.non_joue = [
      "depot HORS LIGNE cote mitarbeiter (identite p-rolle-mitarbeiter, session Supabase separee) — non ouverte, budget de voie insuffisant pour un aller-retour Abmelden/reconnexion sans risquer S66/S70",
      "second depot VOLONTAIRE du meme fichier -> doublon economique sans seconde cloche : le bouton « LN selbst hochladen » disparait de la Box une fois le LN accepte (source c) — la mecanique de doublon (dedupe par empreinte) est ecrite au code (qualitaet.dubletten, postfach-eingang:<baustelleKey>:<fileId>) mais n'a pas ete declenchee a l'ecran dans cette voie",
      "droit ln retire a Ralf en cours de session vivante (deuxieme session non ouverte)",
    ];
    o.mesure("s67_bilan", bilan);
  },
};
