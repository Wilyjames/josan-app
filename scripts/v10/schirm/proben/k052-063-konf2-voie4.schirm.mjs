// ============================================================
//  06.09.2026 — MESUREUR KONF2, voie4 — lot K052..K063 du registre
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/KORREKTUREN-REGISTER.json),
//  territoire « phase1-3 · verwaltung, documents & berichte ».
//
//  ORDRE DE LE PROPRIÉTAIRE (05.09, 19 h 30) : retester A L'ECRAN, meme les
//  correctifs deja verts. ORDRE DE LE PROPRIÉTAIRE (05.09, 09 h 05) : la boite des
//  Berichte recus (tri/filtre/recherche, "gelesen von <nom> le <date>",
//  piece jointe, droit `berichte_lesen`).
//
//  CE QUE CETTE SONDE CONSTRUIT (la situation MINIMALE qui declenche
//  chaque ligne K052..K058) : un Bericht temoin (P-KETTE-K052-BERICHT-VOIE4),
//  depose par le role FUHRPARK (une Abteilung qui n'a PAS `berichte_lesen`
//  par defaut — pour que « l'auteur voit toujours SES Berichte » (K058) se
//  distingue vraiment du droit de lecture), avec une piece jointe reelle
//  (P-KETTE-K057-Anlage.txt), lu d'abord par un lecteur par defaut
//  (Administrator = master) puis par un second (Teamleiter) — pour que la
//  non-reecriture du « gelesen von » (K054) soit mesuree entre DEUX profils
//  reels, pas devinee.
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle ne touche AUCUN des 66/44/24
//  reels ; elle n'ecrit dans AUCUN autre module. Le Bericht temoin est
//  supprime (🗑, boite de confirmation) dans un `finally` — sol rendu.
//
//  K059/K060 (migration reseau + defaut de bench PGlite) et K061/K062/K063
//  (comptes de bancs vitest/eslint) N'ONT AUCUNE SURFACE D'ECRAN DISTINCTE
//  de ce que K053..K058 mesurent deja ici : verdict ANNULE « kein
//  Bildschirm » pour ces cinq lignes, ecrit a la main par l'appelant apres
//  lecture de ce rapport (une sonde SCHIRM ne rend pas ANNULE elle-meme).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s71-73-74-jouer-voie4-gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** Guette un `.toast` PENDANT `ms` (poll 200 ms) au lieu d'un seul coup
 *  d'oeil differe : un toast d'erreur s'efface tout seul, un coup d'oeil a
 *  2,2 s peut arriver APRES sa disparition et lire un tableau vide alors
 *  qu'un message est reellement passe. */
async function guetterToast(page, o, cle, ms = 3000) {
  const debut = Date.now();
  let vus = [];
  while (Date.now() - debut < ms) {
    const lus = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent.trim()));
    if (lus.length) { vus = lus; break; }
    await o.attendre(200);
  }
  o.mesure(`${cle}_toast`, vus);
  return vus;
}

/** Guette la FERMETURE du formulaire (`.kf-item.blau` disparait) PENDANT
 *  `ms` (poll 400 ms) — plutot qu'une seule lecture differee. Rend
 *  `{ferme, attenteMs}` : distingue un envoi LENT (reseau, Supabase reel —
 *  ce build local n'a pas de mock) d'un envoi qui ne finit vraiment jamais. */
async function attendreFormeture(page, o, ms = 10000) {
  const debut = Date.now();
  while (Date.now() - debut < ms) {
    const ouvert = await page.evaluate(() => !!document.querySelector(".kf-item.blau"));
    if (!ouvert) return { ferme: true, attenteMs: Date.now() - debut };
    await o.attendre(400);
  }
  return { ferme: false, attenteMs: ms };
}

/** Guette la DISPARITION de `texte` du corps de page PENDANT `ms` (poll
 *  400 ms) — meme raison que `attendreFormeture` : `berichtLoeschen` est
 *  lui aussi une VRAIE ecriture reseau, pas un mock. */
async function attendreDisparition(page, o, texte, ms = 9000) {
  const debut = Date.now();
  while (Date.now() - debut < ms) {
    const present = (await corpsTexte(page)).includes(texte);
    if (!present) return { disparu: true, attenteMs: Date.now() - debut };
    await o.attendre(400);
  }
  return { disparu: false, attenteMs: ms };
}

const MARQUE = "P-KETTE-K052-BERICHT-VOIE4";
const ANLAGE_PATH = "C:\\Users\\wilfr\\AppData\\Local\\Temp\\claude\\C--WINDOWS-system32\\a22e031d-691b-4f46-ac91-7f1f3a73ddd7\\scratchpad\\P-KETTE-K057-Anlage.txt";
const ANLAGE_NOM = "P-KETTE-K057-Anlage.txt";

/** Ferme une boite `frage()`/confirmation (`.modal-bg[role=dialog]` ou
 *  `[role=dialog]`) — lit son texte, clique le dernier bouton qui n'est
 *  pas "Abbrechen". Copie du geste canonique (_s71-73-74-…-gemeinsam.mjs),
 *  ce fichier-la n'exportant pas la fonction. */
async function boiteFermer(page, o, cle) {
  // POLL, pas un delai fixe : `lesen(b)` attend d'abord l'ECRITURE RESEAU
  // (`ko.berichtGelesen`, VRAIE Supabase — mesure du 06.09 : jusqu'a ~9 s)
  // avant d'ouvrir `frage()`. Un delai fixe court (500/1200 ms, mesure aussi
  // le 06.09) rend « AUCUNE boite lue » — ROUGE D'INSTRUMENT, jamais un
  // defaut de l'app, exactement le meme fait que K053/l'envoi du formulaire.
  const debut = Date.now();
  let texte = null;
  while (Date.now() - debut < 9000) {
    texte = await page.evaluate(() => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : null;
    });
    if (texte != null) break;
    await o.attendre(400);
  }
  o.mesure(`${cle}_boite_texte`, texte);
  o.mesure(`${cle}_boite_attente_ms`, Date.now() - debut);
  if (texte == null) return { ok: false, texte: null };
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || "") && !b.disabled);
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || ""));
    const cible = nonAnnuler[nonAnnuler.length - 1] || btns[btns.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  });
  await o.attendre(700);
  return { ok: clique, texte };
}

// 06.09.2026 — ROUGE D'INSTRUMENT TROUVE ET CORRIGE AU 2e PASSAGE (jamais
// un defaut de l'app) : GfCockpit rend DEUX FORMES de `.kf-item` sur le
// MEME ecran — la tuile compacte "BERICHTE DER ABTEILUNGEN" (une par
// Abteilung, `<b class="kf-item-t">{rolleLabel}</b>`, SANS BerichtAnlagen
// ni BerichtGelesenZeile) et la carte complete de "ALLE BERICHTE"
// (`<b class="kf-item-t">📄 {titel}</b>`, AVEC les deux). Un `.find` sur
// le textContent ENTIER de la carte matchait la tuile compacte en premier
// (le titre y figure aussi, dans `.kf-item-g`) et lisait donc `anlagen:
// null` / `gelesen: null` sur un ecran qui les porte pourtant plus bas —
// et le 🗑 (absent de la tuile compacte) manquait le nettoyage en fin de
// sonde. Le titre-EN-TETE (`.kf-item-t`) est unique a la carte complete
// dans TOUS les ecrans (GfCockpit, TeamleiterBereich, Todo-Ecke) : chaque
// evaluate() ci-dessous filtre desormais sur LUI, jamais sur la carte
// entiere (repete a chaque appel — page.evaluate ne partage pas de
// fonctions avec Node, seulement des arguments serialisables).

/** Lit la carte COMPLETE (`.kf-item-t` = titre du rapport) — statut (chip),
 *  abteilung, gelesen-von, anlage. Rend `null` si absente du DOM courant. */
const lireCarte = (page, marque) => page.evaluate((m) => {
  const carte = [...document.querySelectorAll(".kf-item")]
    .find((e) => { const t = e.querySelector(".kf-item-t"); return t && (t.textContent || "").includes(m); });
  if (!carte) return null;
  const statusEl = carte.querySelector('[data-testid="bericht-status"]');
  const gelesenEl = carte.querySelector('[data-testid="bericht-gelesen"]');
  const anlagenEl = carte.querySelector('[data-testid="bericht-anlagen"]');
  return {
    html_debut: carte.outerHTML.slice(0, 220),
    statusTexte: statusEl ? statusEl.textContent.trim() : null,
    gelesenTexte: gelesenEl ? gelesenEl.textContent.trim() : null,
    anlagenTexte: anlagenEl ? anlagenEl.textContent.replace(/\s+/g, " ").trim() : null,
    aBoutonLesen: [...carte.querySelectorAll("button")].some((b) => /Lesen/.test(b.textContent || "")),
    aBoutonArchivieren: [...carte.querySelectorAll("button")].some((b) => /Archivieren/.test(b.textContent || "")),
  };
}, marque);

/** Clique le bouton "📖 Lesen" (ou, a defaut, la carte elle-meme —
 *  `klickbar`, K054/App.jsx doctrine "toute la carte ouvre") de la carte
 *  COMPLETE (`.kf-item-t` = titre) qui porte `marque` — jamais la tuile
 *  compacte "BERICHTE DER ABTEILUNGEN", qui repond au meme `lesen(b)`
 *  mais ne porte pas les memes boutons voisins. */
const cliquerLesen = (page, marque) => page.evaluate((m) => {
  const carte = [...document.querySelectorAll(".kf-item")]
    .find((e) => { const t = e.querySelector(".kf-item-t"); return t && (t.textContent || "").includes(m); });
  if (!carte) return false;
  const btn = [...carte.querySelectorAll("button")].find((b) => /Lesen/.test(b.textContent || ""));
  if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); return true; }
  carte.scrollIntoView({ block: "center" });
  carte.click();
  return true;
}, marque);

export const probe = {
  nom: "k052-063-konf2-voie4",
  braucht: "sitzung",
  origine: "KORREKTUREN-REGISTER.json K052..K063 — territoire verwaltung/documents/berichte "
    + "(ordre de le propriétaire 05.09 09h05 : boite des Berichte recus, piece jointe, gelesen von, "
    + "droit berichte_lesen ; ordre du 05.09 19h30 : retester a l'ecran, meme les correctifs deja verts)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o, 30);
    o.ok(maison.ok, `lot K052-063 : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "lot K052-063 : le role Administrator est actif au depart");
    if (!admin) return;

    let berichtSeme = false;

    // ============================================================
    //  PRE-NETTOYAGE (silencieux, aucune assertion) — un lauf precedent de
    //  CETTE MEME sonde (06.09, mise au point de l'instrument) peut avoir
    //  laisse un temoin « P-KETTE-K052-BERICHT-VOIE4 » DEJA LU (la base est
    //  la production reelle : cet etat est ecrit chez tout le monde, pas
    //  seulement dans ce couloir). Le retrouver et le supprimer d'abord
    //  garantit que « statut Neu / gelesen absent juste apres le depot »
    //  (K053/K054) mesure un objet REELLEMENT frais ce passage, jamais un
    //  reliquat d'un essai anterieur de l'instrument.
    // ============================================================
    try {
      const gfNettoie = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Berichte");
      if (gfNettoie.ok) {
        await o.attendre(1000);
        for (let i = 0; i < 5; i++) {
          const supprime = await page.evaluate((m) => {
            const carte = [...document.querySelectorAll(".kf-item")]
              .find((e) => { const t = e.querySelector(".kf-item-t"); return t && (t.textContent || "").includes(m); });
            const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.textContent || ""));
            if (!btn) return false;
            btn.scrollIntoView({ block: "center" }); btn.click(); return true;
          }, MARQUE);
          if (!supprime) break;
          await boiteFermer(page, o, `pre_nettoyage_${i}`);
          await o.attendre(700);
        }
        o.mesure("pre_nettoyage_fait", true);
      }
    } catch (e) {
      o.mesure("pre_nettoyage_erreur", String((e && e.stack) || e));
    }

    try {
      // ============================================================
      //  PHASE 1 (K053 depot/statut "neu" · K057 piece jointe · K058
      //  amorce) — role FUHRPARK (n'a PAS `berichte_lesen` par defaut),
      //  MEINE AUFGABEN > Meine Aufgaben > "BERICHT AN DIE LEITUNG".
      // ============================================================
      const versFuhrpark = await profilWechseln(page, o, "Fuhrpark");
      o.ok(!!(versFuhrpark && versFuhrpark.ok), `k053/k057 : role « Fuhrpark » actif (auteur, sans droit berichte_lesen par defaut)${versFuhrpark && versFuhrpark.ok ? "" : ` — ${versFuhrpark && versFuhrpark.grund}`}`);
      if (versFuhrpark && versFuhrpark.ok) {
        const todos = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
        o.ok(todos.ok, `k053 : ecran MEINE AUFGABEN > Meine Aufgaben atteint sous Fuhrpark${todos.ok ? "" : ` — ${todos.grund}`}`);
        if (todos.ok) {
          await o.attendre(1200);
          const dejaLa = (await corpsTexte(page)).includes(MARQUE);
          o.mesure("k053_bericht_deja_present_avant", dejaLa);
          if (!dejaLa) {
            const formOuvert = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /Bericht/.test(x.textContent || "") && /\uFF0B|\+/.test(x.textContent || ""));
              if (!b) return false;
              b.scrollIntoView({ block: "center" }); b.click(); return true;
            });
            o.mesure("k053_formulaire_bericht_ouvert_clic", formOuvert);
            o.ok(formOuvert, `k053 : le bouton « ＋ Bericht » ouvre le formulaire « BERICHT AN DIE LEITUNG »${formOuvert ? "" : " — INTROUVABLE"}`);
            if (formOuvert) {
              await o.attendre(700);
              const rempli = await page.evaluate((titre) => {
                const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                if (!carte) return { ok: false };
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                const setterTa = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                const titelInp = [...carte.querySelectorAll("input.inp")].find((i) => i.type !== "file");
                if (titelInp) { setter.call(titelInp, titre); titelInp.dispatchEvent(new Event("input", { bubbles: true })); }
                const textTa = carte.querySelector("textarea.inp");
                if (textTa) { setterTa.call(textTa, "Mesure K052-K063 (voie4, 06.09.2026) — objet jetable, sans portee metier."); textTa.dispatchEvent(new Event("input", { bubbles: true })); }
                return { ok: !!titelInp, titel: !!titelInp, text: !!textTa };
              }, MARQUE + " — Lage (mesure)");
              o.mesure("k053_formulaire_titel_text_rempli", rempli);
              o.ok(!!(rempli && rempli.ok), `k053 : le champ Titel du formulaire est rempli${rempli && rempli.ok ? "" : " — CHAMP INTROUVABLE"}`);

              // ---- K057 : la piece jointe, par la porte de fichiers (input[type=file] cache).
              const inputFichier = await page.$(".kf-item.blau input[type=file]");
              o.mesure("k057_input_fichier_trouve", !!inputFichier);
              if (inputFichier) {
                await inputFichier.uploadFile(ANLAGE_PATH);
                await o.attendre(1500);
                const chipAnlage = await page.evaluate((nom) => {
                  const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                  if (!carte) return null;
                  const chip = [...carte.querySelectorAll(".kf-chip")].find((c) => (c.textContent || "").includes(nom));
                  return chip ? chip.textContent.trim() : null;
                }, ANLAGE_NOM);
                o.mesure("k057_chip_anlage_dans_formulaire", chipAnlage);
                o.ok(!!chipAnlage, `k057 : apres upload (prepFile→saveFile), le formulaire affiche la piece « ${ANLAGE_NOM} » comme chip${chipAnlage ? ` (« ${chipAnlage} »)` : " — ABSENTE, upload non reflete"}`);
              } else {
                o.mesure("k057_INTROUVABLE", "input[type=file] du formulaire Bericht introuvable — piece jointe non testee");
              }

              // ---- Diagnostic AVANT envoi (n'accuse rien : lit juste l'etat
              // reel du formulaire au moment du clic, pour distinguer un
              // rouge d'instrument (mauvais champ rempli) d'un rouge d'app).
              const avantEnvoi = await page.evaluate(() => {
                const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                if (!carte) return null;
                const titelInp = [...carte.querySelectorAll("input.inp")].find((i) => i.type !== "file");
                return { titelValue: titelInp ? titelInp.value : null, nbInputsInp: carte.querySelectorAll("input.inp").length,
                  nbCartesBlau: document.querySelectorAll(".kf-item.blau").length };
              });
              o.mesure("k053_avant_envoi_diagnostic", avantEnvoi);

              // ---- Envoi.
              const envoye = await page.evaluate(() => {
                const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                const btn = carte && [...carte.querySelectorAll("button")].find((b) => /^Senden$/.test((b.textContent || "").trim()));
                if (!btn) return false;
                btn.click(); return true;
              });
              o.mesure("k053_senden_clic", envoye);
              // Le build local parle a une VRAIE Supabase (aucun mock) : un
              // aller-retour reseau peut depasser largement le confort d'un
              // banc — on guette donc la FERMETURE du formulaire jusqu'a 10 s
              // avant de conclure a un echec, plutot qu'un delai fixe court.
              const fermeture = await attendreFormeture(page, o, 10000);
              o.mesure("k053_attente_fermeture", fermeture);
              const toastsVus = fermeture.ferme ? [] : await guetterToast(page, o, "k053_senden", 1500);
              const apresEnvoiDiag = await page.evaluate(() => ({
                formToujoursOuvert: !!document.querySelector(".kf-item.blau"),
                toasts: [...document.querySelectorAll(".toast")].map((t) => t.textContent.trim()),
                nbBlau: document.querySelectorAll(".kf-item.blau").length,
                blauHtml: [...document.querySelectorAll(".kf-item.blau")].map((e) => e.outerHTML),
                toastsContainerHtml: (document.querySelector(".toasts") || {}).outerHTML || null,
              }));
              apresEnvoiDiag.toastsGuettes = toastsVus;
              o.mesure("k053_apres_envoi_diagnostic", apresEnvoiDiag);
              const corpsApres = await corpsTexte(page);
              berichtSeme = corpsApres.includes(MARQUE);
              o.ok(berichtSeme, `k053 : le Bericht temoin « ${MARQUE} » est depose et visible (section « Meine Berichte », Todo-Ecke)${berichtSeme ? "" : ` — ABSENT apres Senden (diagnostic : ${JSON.stringify(avantEnvoi)} / ${JSON.stringify(apresEnvoiDiag)})`}`);

              // ---- Filet de secours : si le formulaire est reste ouvert
              // (erreur de validation ou de champ), le titre porte peut-etre
              // encore une valeur perimee d'un essai precedent — on relit et
              // reessaie UNE fois avec un champ retape depuis zero.
              if (!berichtSeme && apresEnvoiDiag && apresEnvoiDiag.formToujoursOuvert) {
                const reprise = await page.evaluate((titre) => {
                  const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                  if (!carte) return { ok: false };
                  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                  const titelInp = [...carte.querySelectorAll("input.inp")].find((i) => i.type !== "file");
                  if (!titelInp) return { ok: false };
                  setter.call(titelInp, "");
                  titelInp.dispatchEvent(new Event("input", { bubbles: true }));
                  setter.call(titelInp, titre);
                  titelInp.dispatchEvent(new Event("input", { bubbles: true }));
                  titelInp.dispatchEvent(new Event("blur", { bubbles: true }));
                  return { ok: true, valeurApres: titelInp.value };
                }, MARQUE + " — Lage (mesure)");
                o.mesure("k053_reprise_titel", reprise);
                await o.attendre(500);
                const envoye2 = await page.evaluate(() => {
                  const carte = [...document.querySelectorAll(".kf-item.blau")].find((d) => /BERICHT|Bericht/.test(d.textContent || ""));
                  const btn = carte && [...carte.querySelectorAll("button")].find((b) => /^Senden$/.test((b.textContent || "").trim()));
                  if (!btn) return false;
                  btn.click(); return true;
                });
                o.mesure("k053_senden_clic_2e_essai", envoye2);
                const fermeture2 = await attendreFormeture(page, o, 10000);
                o.mesure("k053_attente_fermeture_2e", fermeture2);
                if (!fermeture2.ferme) await guetterToast(page, o, "k053_senden_2e", 1500);
                const corpsApres2 = await corpsTexte(page);
                berichtSeme = corpsApres2.includes(MARQUE);
                const diag2 = await page.evaluate(() => ({ formToujoursOuvert: !!document.querySelector(".kf-item.blau"), toasts: [...document.querySelectorAll(".toast")].map((t) => t.textContent.trim()) }));
                o.mesure("k053_apres_2e_envoi_diagnostic", diag2);
                o.ok(berichtSeme, `k053 (2e essai) : le Bericht temoin est depose apres reprise du champ Titel${berichtSeme ? "" : ` — TOUJOURS ABSENT (diagnostic : ${JSON.stringify(diag2)})`}`);
              }
            }
          } else { berichtSeme = true; }

          if (berichtSeme) {
            await o.attendre(800);
            const carte0 = await lireCarte(page, MARQUE);
            o.mesure("k053_carte_todo_ecke_juste_apres_depot", carte0);
            o.ok(!!(carte0 && /Neu/i.test(carte0.statusTexte || "")), `k053 : statut de depart « Neu » (la porte ecrit status:"neu" a la naissance)${carte0 ? ` — lu « ${carte0.statusTexte} »` : " — carte introuvable"}`);
            o.ok(!!(carte0 && !carte0.gelesenTexte), `k054 : aucune ligne « gelesen von » avant toute lecture — on n'invente pas un accuse${carte0 && carte0.gelesenTexte ? ` — DEJA PRESENTE : « ${carte0.gelesenTexte} »` : ""}`);
            o.ok(!!(carte0 && carte0.anlagenTexte && carte0.anlagenTexte.includes(ANLAGE_NOM)), `k057 : la piece jointe « ${ANLAGE_NOM} » est visible sur le rapport, avec son poids${carte0 && carte0.anlagenTexte ? ` — lu « ${carte0.anlagenTexte} »` : " — ABSENTE"}`);
          }
        }
      }
    } catch (e) {
      o.mesure("phase1_k053_k057_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 2 (K053 porte de lecture · K054 1ere ouverture · K055 droit
    //  · K056 boite montee chez la GF) — role Administrator (master, un
    //  des trois lecteurs standard `berichte_lesen`), GESCHÄFTSFÜHRUNG >
    //  Berichte.
    // ============================================================
    let gelesenParGf = null;
    try {
      await profilWechseln(page, o, "Administrator");
      const gf = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Berichte");
      o.ok(gf.ok, `k053/k056 : ecran GESCHÄFTSFÜHRUNG > Berichte atteint sous Administrator${gf.ok ? "" : ` — ${gf.grund}`}`);
      if (gf.ok) {
        await o.attendre(1200);
        // K056 — la barre de classement (etat/Abteilung/tri/recherche + compte).
        const barre = await page.evaluate(() => ({
          filtreStatus: !!document.querySelector('[data-testid="bericht-f-status"]'),
          filtreAbteilung: !!document.querySelector('[data-testid="bericht-f-abteilung"]'),
          filtreSort: !!document.querySelector('[data-testid="bericht-f-sort"]'),
          filtreSuche: !!document.querySelector('[data-testid="bericht-f-suche"]'),
          compte: (document.querySelector('[data-testid="bericht-zaehler"]') || {}).textContent || null,
        }));
        o.mesure("k056_barre_filtre_gf", barre);
        o.ok(barre.filtreStatus && barre.filtreAbteilung && barre.filtreSort && barre.filtreSuche, `k056 : la boite GF porte le classement complet (statut/Abteilung/tri/recherche)${JSON.stringify(barre)}`);

        if (!berichtSeme) {
          o.mesure("k053_k054_k055_SANS_TEMOIN", "le Bericht temoin n'a pas ete depose en phase 1 — lecture GF non mesuree sur objet propre");
        } else {
          const carteAvant = await lireCarte(page, MARQUE);
          o.mesure("k053_carte_gf_avant_lecture", carteAvant);
          o.ok(!!carteAvant, `k053 : le Bericht depose par « Fuhrpark » (sans droit berichte_lesen) est VISIBLE ici — la porte GF applique sichtbareBerichte, pas un filtre par auteur${carteAvant ? "" : " — ABSENT, sichtbareBerichte semble filtrer a tort"}`);
          o.ok(!!(carteAvant && /Neu/i.test(carteAvant.statusTexte || "")), `k053 : statut encore « Neu » avant toute ouverture cote GF${carteAvant ? ` — lu « ${carteAvant.statusTexte} »` : ""}`);
          o.ok(!!(carteAvant && !carteAvant.gelesenTexte), `k054 : « gelesen von » encore absent juste avant l'ouverture GF${carteAvant && carteAvant.gelesenTexte ? ` — DEJA « ${carteAvant.gelesenTexte} »` : ""}`);
          o.ok(!!(carteAvant && carteAvant.anlagenTexte && carteAvant.anlagenTexte.includes(ANLAGE_NOM)), `k057 : la piece jointe suit le rapport jusqu'a la boite GF${carteAvant ? ` — lu « ${carteAvant.anlagenTexte} »` : ""}`);

          // ---- K054 : premiere ouverture — clique "📖 Lesen", ferme la boite frage().
          const clicLu = await cliquerLesen(page, MARQUE);
          o.mesure("k054_gf_clic_lesen", clicLu);
          if (clicLu) {
            const boite = await boiteFermer(page, o, "k054_gf_lecture");
            o.ok(boite.ok || boite.texte != null, `k054 : la lecture ouvre une boite qui montre le texte du rapport, puis se ferme${boite.texte ? "" : " — AUCUNE boite lue"}`);
          }
          await o.attendre(900);
          const carteApres = await lireCarte(page, MARQUE);
          o.mesure("k054_carte_gf_apres_lecture", carteApres);
          gelesenParGf = carteApres && carteApres.gelesenTexte;
          o.ok(!!(carteApres && carteApres.gelesenTexte && /gelesen von/i.test(carteApres.gelesenTexte)), `k054 : « gelesen von <profil> am <date> » apparait apres la 1ere ouverture${carteApres && carteApres.gelesenTexte ? ` — lu « ${carteApres.gelesenTexte} »` : " — ABSENT"}`);
          o.ok(!!(carteApres && /Gelesen/i.test(carteApres.statusTexte || "")), `k053/k054 : le statut passe a « Gelesen » (👁) apres la 1ere ouverture${carteApres ? ` — lu « ${carteApres.statusTexte} »` : ""}`);
        }
      }
    } catch (e) {
      o.mesure("phase2_k054_k056_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 3 (K054 non-reecriture par un second lecteur · K056 meme
    //  boite chez le Teamleiter) — role Teamleiter (2e lecteur standard),
    //  KOORDINATION > Koordination.
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const versTeamleiter = await profilWechseln(page, o, "Teamleiter");
      o.ok(!!(versTeamleiter && versTeamleiter.ok), `k054/k056 : role « Teamleiter » actif (2e lecteur standard)${versTeamleiter && versTeamleiter.ok ? "" : ` — ${versTeamleiter && versTeamleiter.grund}`}`);
      if (versTeamleiter && versTeamleiter.ok) {
        const koord = await naviZu(page, o, "KOORDINATION", "Koordination");
        o.ok(koord.ok, `k056 : ecran KOORDINATION > Koordination atteint sous Teamleiter${koord.ok ? "" : ` — ${koord.grund}`}`);
        if (koord.ok && berichtSeme) {
          await o.attendre(1200);
          // La boite "ALLE BERICHTE" peut etre repliee sur "Nur die letzten" —
          // bascule si besoin pour etre sur de voir le temoin.
          if (!(await corpsTexte(page)).includes(MARQUE)) {
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Alle Berichte/.test(x.textContent || "")); if (b) b.click(); });
            await o.attendre(900);
          }
          const carteTl = await lireCarte(page, MARQUE);
          o.mesure("k056_carte_teamleiter", carteTl);
          o.ok(!!carteTl, `k056 : le MEME Bericht (meme id, meme titre) est visible dans la boite du Teamleiter — un seul composant partage, pas une seconde boite${carteTl ? "" : " — ABSENT cote Teamleiter"}`);
          o.ok(!!(carteTl && carteTl.gelesenTexte && gelesenParGf && carteTl.gelesenTexte === gelesenParGf), `k054 : « gelesen von » lu cote Teamleiter est EXACTEMENT le meme texte que celui lu cote GF (« ${gelesenParGf} ») — le premier lecteur n'est pas efface${carteTl ? ` — lu ici « ${carteTl.gelesenTexte} »` : ""}`);

          // ---- Un second "Lesen" (Teamleiter) est un NO-OP (Q20) : aucune
          // reecriture du "gelesen von", meme apres un second clic.
          const clicTl = await cliquerLesen(page, MARQUE);
          o.mesure("k054_teamleiter_clic_lesen", clicTl);
          if (clicTl) await boiteFermer(page, o, "k054_teamleiter_lecture");
          await o.attendre(900);
          const carteTlApres = await lireCarte(page, MARQUE);
          o.mesure("k054_carte_teamleiter_apres_second_lesen", carteTlApres);
          o.ok(!!(carteTlApres && carteTlApres.gelesenTexte === gelesenParGf), `k054 : apres un SECOND "Lesen" (Teamleiter), le « gelesen von » reste EXACTEMENT celui du premier lecteur (Q20 — un no-op ne trace rien, ne re-sonne rien)${carteTlApres ? ` — lu « ${carteTlApres.gelesenTexte} », attendu « ${gelesenParGf} »` : ""}`);
        }
      }
    } catch (e) {
      o.mesure("phase3_k054_k056_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 4 (K055 — la matrice des droits, VERWALTUNG > Stammdaten >
    //  SCHREIBRECHTE, ligne "Berichte lesen") — lecture seule : master/
    //  chefin/teamleiter sont `unentziehbar` (protegent la GF d'un
    //  autoverrouillage, Q9) — on LIT la ligne, on n'essaie pas de
    //  decocher un profil protege.
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const stamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(stamm.ok, `k055 : ecran VERWALTUNG > Stammdaten atteint${stamm.ok ? "" : ` — ${stamm.grund}`}`);
      if (stamm.ok) {
        await o.attendre(1000);
        await page.evaluate(() => { const h = [...document.querySelectorAll("*")].find((e) => /SCHREIBRECHTE/i.test(e.textContent || "") && e.children.length < 5); if (h) h.scrollIntoView({ block: "center" }); });
        await o.attendre(500);
        const ligne = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Berichte lesen$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          if (!r) return null;
          return { checkboxes: [...r.querySelectorAll("input[type=checkbox]")]
            .map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked, disabled: c.disabled })) };
        });
        o.mesure("k055_ligne_berichte_lesen", ligne);
        o.ok(!!ligne, `k055 : la ligne SCHREIBRECHTE « Berichte lesen » existe aux Stammdaten — le droit vit dans LA matrice, pas dans une copie gravee${ligne ? "" : " — ABSENTE"}`);
        if (ligne) {
          // Le tableau affiche le LIBELLE humain (DROLE_LABEL, roles.js), pas
          // la clef technique : master->"Administrator", chefin->"Geschäfts-
          // führung", teamleiter->"Teamleiter". C'est la MEME table que
          // `berichtLeser`/`BERICHT_LESER` (logic.js), lue par son nom
          // d'ecran plutot que par sa clef de code.
          const coches = ligne.checkboxes.filter((c) => c.checked).map((c) => c.role.toLowerCase());
          const labelsAttendus = ["administrator", "geschäftsführung", "teamleiter"];
          const memeEnsemble = labelsAttendus.every((r) => coches.includes(r)) && coches.length === labelsAttendus.length;
          o.ok(memeEnsemble, `k055 : les profils coches sont EXACTEMENT Administrator/Geschäftsführung/Teamleiter — soit master/chefin/teamleiter par leur libelle DROLE_LABEL (standard de la decision du 05.09 09h05)${memeEnsemble ? "" : ` — lu : ${JSON.stringify(coches)}`}`);
          const protegees = ligne.checkboxes.filter((c) => labelsAttendus.includes(c.role.toLowerCase()));
          const toutesProtegees = protegees.length > 0 && protegees.every((c) => c.disabled);
          o.mesure("k055_protection_unentziehbar", protegees);
          o.ok(toutesProtegees, `k055 : les trois lecteurs standard sont proteges (case desactivee — unentziehbar, Q9) — une GF ne peut pas se retirer elle-meme le droit de lire les Berichte${toutesProtegees ? "" : ` — lu : ${JSON.stringify(protegees)}`}`);
        }
      }
    } catch (e) {
      o.mesure("phase4_k055_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 5 (K057 — l'entree au Datencenter, sous l'origine "Bericht",
    //  qui RESTE meme apres retrait/archive) — PLANUNG > Datencenter.
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const dz = await naviZu(page, o, "PLANUNG", "Datencenter");
      o.ok(dz.ok, `k057 : ecran PLANUNG > Datencenter atteint${dz.ok ? "" : ` — ${dz.grund}`}`);
      if (dz.ok && berichtSeme) {
        await o.attendre(1200);
        await page.evaluate((nom) => {
          const inp = document.querySelector("input.inp.search");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, nom);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, ANLAGE_NOM.replace(/\.txt$/, ""));
        await o.attendre(900);
        const ligneDz = await page.evaluate((nom) => {
          const cible = [...document.querySelectorAll("td, .tbl-karten *")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
          if (!cible) return null;
          const ligne = cible.closest("tr") || cible.closest("[class*=karte]") || cible.parentElement;
          return ligne ? (ligne.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300) : null;
        }, ANLAGE_NOM.replace(/\.txt$/, ""));
        o.mesure("k057_datencenter_ligne", ligneDz);
        o.ok(!!ligneDz, `k057 : la piece jointe du Bericht entre au Datencenter (recherche « ${ANLAGE_NOM} »)${ligneDz ? ` — lu « ${ligneDz} »` : " — ABSENTE de la recherche"}`);
        o.ok(!!(ligneDz && /bericht/i.test(ligneDz)), `k057 : sa categorie/origine porte le mot « Bericht »${ligneDz ? ` — lu « ${ligneDz} »` : ""}`);
        // K052 (S48, spot-check bon marche pendant qu'on est deja sur cet
        // ecran) : une date en clair JJ.MM.AAAA, coherente avec le jour du
        // lauf (berlinDatum, pas un decalage UTC de minuit).
        const dateVue = (ligneDz && (ligneDz.match(/\d{2}\.\d{2}\.\d{4}/) || [null])[0]) || null;
        o.mesure("k052_s48_date_datencenter_vue", dateVue);
      } else if (!berichtSeme) {
        o.mesure("k057_datencenter_SANS_TEMOIN", true);
      }
    } catch (e) {
      o.mesure("phase5_k057_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 6 (K054 — trace au Verlauf, libelles AKTION_LABEL traduits,
    //  jamais un jeton brut) — PROTOKOLL > Verlauf.
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const verlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(verlauf.ok, `k054 : ecran PROTOKOLL > Verlauf atteint${verlauf.ok ? "" : ` — ${verlauf.grund}`}`);
      if (verlauf.ok && berichtSeme) {
        await o.attendre(1200);
        const corps = await corpsTexte(page);
        const porteMarque = corps.includes(MARQUE) || corps.includes(MARQUE.replace(/-VOIE4$/, ""));
        o.mesure("k054_verlauf_porte_marque", porteMarque);
        // Les libelles attendus (AKTION_LABEL) — jamais le jeton brut.
        const jetonBrutVisible = /\bbericht_erstellt\b|\bbericht_status\b/.test(corps);
        o.mesure("k054_verlauf_jeton_brut_visible", jetonBrutVisible);
        o.ok(!jetonBrutVisible, `k054 : aucun jeton brut (« bericht_erstellt »/« bericht_status ») lisible tel quel dans le Verlauf — AKTION_LABEL le traduit${jetonBrutVisible ? " — JETON BRUT VU" : ""}`);
      }
    } catch (e) {
      o.mesure("phase6_k054_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  SOL : rendu — supprime le Bericht temoin (🗑, boite de danger),
    //  depuis GESCHÄFTSFÜHRUNG > Berichte, role Administrator.
    // ============================================================
    try {
      if (berichtSeme) {
        await profilWechseln(page, o, "Administrator");
        const gfFin = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Berichte");
        if (gfFin.ok) {
          await o.attendre(1000);
          if (!(await corpsTexte(page)).includes(MARQUE)) {
            // au cas ou un filtre serait reste actif d'une phase precedente.
            await page.evaluate(() => { const s = document.querySelector('[data-testid="bericht-f-status"]'); if (s) { s.value = ""; s.dispatchEvent(new Event("change", { bubbles: true })); } });
            await o.attendre(700);
          }
          const supprClic = await page.evaluate((m) => {
            const carte = [...document.querySelectorAll(".kf-item")]
              .find((e) => { const t = e.querySelector(".kf-item-t"); return t && (t.textContent || "").includes(m); });
            const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.textContent || ""));
            if (!btn) return false;
            btn.scrollIntoView({ block: "center" }); btn.click(); return true;
          }, MARQUE);
          o.mesure("sol_suppression_clic", supprClic);
          if (supprClic) {
            const boite = await boiteFermer(page, o, "sol_suppression");
            o.mesure("sol_suppression_boite", boite.texte);
          }
          const dispSol = await attendreDisparition(page, o, MARQUE, 9000);
          o.mesure("sol_attente_disparition", dispSol);
          o.ok(dispSol.disparu, `sol rendu : le Bericht temoin « ${MARQUE} » a disparu${dispSol.disparu ? "" : " — TOUJOURS PRESENT, a nettoyer a la main"}`);
        } else {
          o.mesure("sol_NON_rendu", "ecran GESCHÄFTSFÜHRUNG > Berichte non atteint en fin de lauf — Bericht temoin a nettoyer a la main");
        }
      } else {
        o.mesure("sol_rien_a_rendre", "aucun Bericht temoin depose ce passage");
      }
    } catch (e) {
      o.mesure("sol_erreur", String((e && e.stack) || e));
    }

    o.mesure("k052_063_bilan", { berichtSeme, gelesenParGf });
  },
};
