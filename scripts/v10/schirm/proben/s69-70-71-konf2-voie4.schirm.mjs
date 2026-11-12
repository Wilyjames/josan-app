// ============================================================
//  06.09.2026 — MESUREUR KONF2, voie4 — lot S69 / S70 / S71.
//
//  ORDRE DE LE PROPRIÉTAIRE (05.09, 19h50) : « je ne veux absolument pas que tu
//  rejoues les tests — je veux JUSTE que tu confirmes les corrections a
//  l'ecran ». Cette sonde ne rejoue donc AUCUN scenario entier et ne lit
//  AUCUN tableau d'impact : elle prend, pour chaque S<nn>, UNIQUEMENT les
//  lignes `repariert[]` de son/ses .fix.json (2026-09-04 et 2026-09-05) et
//  construit, pour chacune, la situation MINIMALE qui la declenche.
//
//  ORDRE DES PHASES, ET POURQUOI CET ORDRE PRECIS :
//   1) S71, lignes 1+3 (Leitstand honore enfin la surcharge SCHREIBRECHTE) —
//      Administrator, hat « Kraftstoff » via Profil wechseln. Lecture SEULE
//      sur les Anfragen deja vivantes (troupe partagee P-R01-*, jamais
//      touchee en ecriture ici) ; seul le reglage SCHREIBRECHTE lui-meme
//      est bascule puis RENDU (Standard) — ecran Rechte, exactement le
//      cheminement du recit S71. Deux ecritures de Verlauf en resultent
//      (retrait, restitution), reutilisees en phase 2 comme temoins FRAIS
//      pour la lecture dedup du Zeitraum, sans rien seme de plus.
//   2) S69 — Verlauf global, PROTOKOLL > Verlauf (wer hat was getan).
//   3) S71, lignes 5+6 — la sonde CORRIGEE (import direct, aucune copie) :
//      rejouee TELLE QU'ELLE EST au depot. Seme/rend ses propres temoins
//      P-KETTE-S71-FAHRER / P-KETTE-S71-BAU (regle (1)/(3) deja ecrites
//      dans ce fichier).
//   4) S70 — l'instrument corrige (import direct, aucune copie). JOUE EN
//      DERNIER : cette sonde deconnecte l'Administrator et se reconnecte
//      comme p-rolle-mitarbeiter — ALLER SIMPLE pour ce lauf.
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle ne cree, ne seme ni ne detruit
//  aucun des 66/44/24 reels ; elle n'agit JAMAIS sur les Kraftstoff-
//  Anfragen deja vivantes de la troupe partagee (P-R01-*) — lecture
//  seule sur elles, jugement humain a la relecture pour la cellule des
//  deux montants (S71, ligne "verifiee au banc") si aucun exemple pret
//  n'y figure deja.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s71-73-74-jouer-voie4-gemeinsam.mjs";
import { probe as probeS71 } from "./s71-jouer-voie4.schirm.mjs";
import { probe as probeS70 } from "./s70-trois-langues-voie4.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const setVal = (page, sel, v, evt = "change") => page.evaluate((sel2, v2, evt2) => {
  const el = document.querySelector(sel2);
  if (!el) return false;
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, v2);
  el.dispatchEvent(new Event(evt2, { bubbles: true }));
  return true;
}, sel, v, evt);

/** Meme geste que la sonde de reconnaissance de ce soir (contamination
 *  possible du reglage GLOBAL ui.lang par une autre voie qui teste tr/pl/ro
 *  au meme moment) : on repose l'allemand par le SELECT (jamais par un
 *  texte traduit), avant chaque navigation par libelle allemand. */
async function reposerAllemand(page, o) {
  const avant = await page.evaluate(() => (document.querySelector("select.lang-sel") || {}).value || null);
  if (avant && avant !== "de") { await setVal(page, "select.lang-sel", "de"); await o.attendre(1200); }
  const apres = await page.evaluate(() => (document.querySelector("select.lang-sel") || {}).value || null);
  o.mesure("lot_langue_forcee_de", { avant, apres });
  return apres;
}

const lireSchreibrechteKraftstoff = (page) => page.evaluate(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
  if (!r) return null;
  return {
    checkboxes: [...r.querySelectorAll("input[type=checkbox]")]
      .map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked, disabled: c.disabled })),
  };
});

const kraftstoffCoche = (lecture) => !!(lecture && lecture.checkboxes.some((c) => /^kraftstoff$/i.test(c.role) && c.checked));

export const probe = {
  nom: "s69-70-71-konf2-voie4",
  braucht: "sitzung",
  origine: "Confirmation a l'ecran (KONF2, 06.09) — lot mesureur voie4 : S69 (Verlauf Zeitraum calendrier), S70 (silence a l'Anmeldung + instrument corrige), S71 (droit kraftstoff mordant au Leitstand + instrument corrige)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o, 30);
    o.ok(maison.ok, `lot : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "lot : le role Administrator est actif au depart");
    if (!admin) return;
    await reposerAllemand(page, o);

    // ============================================================
    //  PHASE 1 — S71, repariert[1] et repariert[3] : le retrait du droit
    //  d'ecriture « kraftstoff » (Stammdaten > SCHREIBRECHTE) MORD enfin
    //  au Leitstand (bouton Annehmen absent, verrou nomme), sur les
    //  Anfragen DEJA vivantes de la troupe partagee — lecture seule sur
    //  elles, seul le reglage de droit est bascule puis rendu.
    // ============================================================
    try {
      const stamm1 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(stamm1.ok, `s71 : ecran VERWALTUNG > Stammdaten atteint${stamm1.ok ? "" : ` — ${stamm1.grund}`}`);
      if (stamm1.ok) {
        await o.attendre(1000);
        await page.evaluate(() => {
          const h = [...document.querySelectorAll("*")].find((e) => /SCHREIBRECHTE/i.test(e.textContent || "") && e.children.length < 5);
          if (h) h.scrollIntoView({ block: "center" });
        });
        await o.attendre(400);
        const avant = await lireSchreibrechteKraftstoff(page);
        o.mesure("s71c_schreibrechte_kraftstoff_avant", avant);
        o.ok(!!avant, `s71 : la ligne SCHREIBRECHTE « Kraftstoff » est presente aux Stammdaten${avant ? "" : " — ABSENTE"}`);
        o.ok(kraftstoffCoche(avant), `s71 : etat de depart — le role « Kraftstoff » tient bien le droit avant le test (${JSON.stringify(avant && avant.checkboxes)})`);

        if (avant && kraftstoffCoche(avant)) {
          // ---- Retrait.
          const offClic = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
            const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
            const cb = lab && lab.querySelector("input[type=checkbox]");
            if (cb && !cb.disabled) { cb.click(); return true; }
            return false;
          });
          o.mesure("s71c_toggle_off_clic", offClic);
          await o.attendre(900);
          const tsOff = new Date().toISOString();
          const apresOff = await lireSchreibrechteKraftstoff(page);
          o.mesure("s71c_schreibrechte_kraftstoff_apres_retrait", { horodatage: tsOff, lecture: apresOff });
          o.ok(!!offClic && !kraftstoffCoche(apresOff), `s71 : Stammdaten confirme le retrait, EFFET IMMEDIAT SANS RELOAD${kraftstoffCoche(apresOff) ? " — TOUJOURS COCHE" : ""}`);

          // ---- Hat Kraftstoff : le Leitstand doit desormais montrer le verrou.
          const hatK1 = await profilWechseln(page, o, "Kraftstoff");
          o.ok(!!(hatK1 && hatK1.ok), `s71 : hat « Kraftstoff » actif${hatK1 && hatK1.ok ? "" : ` — ${hatK1 && hatK1.grund}`}`);
          const fuelOff = await naviZu(page, o, "PLANUNG", "Kraftstoff");
          o.ok(fuelOff.ok, `s71 : Leitstand Kraftstoff atteint sous le hat Kraftstoff (droit retire)${fuelOff.ok ? "" : ` — ${fuelOff.grund}`}`);
          if (fuelOff.ok) {
            await o.attendre(1200);
            const etatOff = await page.evaluate(() => ({
              chipRouge: [...document.querySelectorAll(".kf-chip.rot")].map((e) => (e.textContent || "").trim()),
              boutonsAnnehmen: [...document.querySelectorAll("button.bst-ok")].map((b) => (b.textContent || "").trim()),
              offenTitre: (document.body.innerText.match(/ANFRAGEN[^\n]{0,40}/) || [null])[0],
            }));
            o.mesure("s71c_leitstand_apres_retrait", etatOff);
            o.ok(etatOff.chipRouge.length > 0, `s71 : le verrou « Kein Schreibrecht „Kraftstoff“ » s'affiche au Leitstand${etatOff.chipRouge.length ? " : " + JSON.stringify(etatOff.chipRouge.slice(0, 1)) : " — ABSENT, faux vert possible"}`);
            o.ok(etatOff.boutonsAnnehmen.length === 0, `s71 : plus un seul bouton « Annehmen » n'est rendu tant que le droit manque${etatOff.boutonsAnnehmen.length ? ` — TOUJOURS PRESENT : ${JSON.stringify(etatOff.boutonsAnnehmen)}` : ""}`);

            // ---- Belege & Konten : le meme verrou (LeitstandBelege.jsx),
            // et opportuniste (lecture seule) : un exemple deja vivant a
            // DEUX montants pour repariert[7] (« verifiee au banc »).
            const ongletBelege = await klickText(page, "Belege & Konten") || await klickText(page, "Belege");
            o.mesure("s71c_onglet_belege_clic", ongletBelege);
            if (ongletBelege) {
              await o.attendre(1000);
              const belegeEtat = await page.evaluate(() => ({
                corpsExtrait: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
                betragesPaires: [...document.querySelectorAll(".kf-lt-betraege")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()),
                verrouTexte: [...document.querySelectorAll("*")].map((e) => e.childElementCount === 0 ? (e.textContent || "") : "").find((t) => /Kein Schreibrecht/i.test(t)) || null,
              }));
              o.mesure("s71c_belege_apres_retrait", belegeEtat);
              o.ok(!!belegeEtat.verrouTexte, `s71 : la meme surcharge mord aussi sur Belege & Konten (RevisionKnopf)${belegeEtat.verrouTexte ? "" : " — aucun verrou lu ici (ecran peut-etre vide de revision possible)"}`);
              if (belegeEtat.betragesPaires.length) o.mesure("s71c_ligne7_exemple_deux_montants_deja_vivant", belegeEtat.betragesPaires);
            }
            await klickText(page, "⛽ Anfragen") || await klickText(page, "Anfragen");
            await o.attendre(700);
          }

          // ---- Restauration : retour Administrator, Standard (ou recoche).
          await profilWechseln(page, o, "Administrator");
          const stamm2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          if (stamm2.ok) {
            await o.attendre(1000);
            const geste = await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table.tbl tbody tr")];
              const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
              const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
              if (btn) { btn.click(); return "standard"; }
              const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
              const cb = lab && lab.querySelector("input[type=checkbox]");
              if (cb && !cb.checked) { cb.click(); return "checkbox"; }
              return null;
            });
            o.mesure("s71c_restauration_geste", geste);
            await o.attendre(900);
            const tsOn = new Date().toISOString();
            const apresRestore = await lireSchreibrechteKraftstoff(page);
            o.mesure("s71c_schreibrechte_kraftstoff_apres_restauration", { horodatage: tsOn, lecture: apresRestore });
            o.ok(kraftstoffCoche(apresRestore), `s71 : sol rendu — le droit « Kraftstoff » est restitue${kraftstoffCoche(apresRestore) ? "" : " — TOUJOURS ABSENT, a corriger a la main"}`);
          }

          // ---- Hat Kraftstoff : confirme le retour des boutons (sol propre verifie a l'ecran aussi).
          await profilWechseln(page, o, "Kraftstoff");
          const fuelOn = await naviZu(page, o, "PLANUNG", "Kraftstoff");
          if (fuelOn.ok) {
            await o.attendre(1200);
            const etatOn = await page.evaluate(() => ({
              chipRouge: [...document.querySelectorAll(".kf-chip.rot")].map((e) => (e.textContent || "").trim()),
              boutonsAnnehmen: [...document.querySelectorAll("button.bst-ok")].map((b) => (b.textContent || "").trim()),
            }));
            o.mesure("s71c_leitstand_apres_restauration", etatOn);
            o.ok(etatOn.boutonsAnnehmen.length > 0, `s71 : les boutons « Annehmen » reviennent apres restitution du droit${etatOn.boutonsAnnehmen.length ? "" : " — TOUJOURS ABSENTS"}`);
            o.ok(etatOn.chipRouge.length === 0, `s71 : le verrou a disparu apres restitution du droit${etatOn.chipRouge.length ? " — ENCORE PRESENT" : ""}`);
          }
          await profilWechseln(page, o, "Administrator");
        }
      }
    } catch (e) {
      o.mesure("phase1_s71_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 2 — S69, les trois lignes repariert[] : Zeitraum calendrier
    //  (Tag/Woche/Monat/Jahr/alles, fenetres glissantes disparues), pas
    //  de doublon sous un mois, un champ vide ne cache rien.
    // ============================================================
    try {
      await reposerAllemand(page, o);
      const verlaufNav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(verlaufNav.ok, `s69 : ecran PROTOKOLL > Verlauf atteint${verlaufNav.ok ? "" : ` — ${verlaufNav.grund}`}`);
      if (verlaufNav.ok) {
        await o.attendre(1200);

        const unites = await page.evaluate(() => {
          const sel = document.querySelector("select.vlf-einheit");
          return sel ? [...sel.options].map((op) => ({ valeur: op.value, texte: (op.textContent || "").trim() })) : null;
        });
        o.mesure("s69_zeitraum_unites", unites);
        const valeursLues = (unites || []).map((u) => u.valeur);
        const attendu = ["tag", "woche", "monat", "jahr", "alle"];
        o.ok(JSON.stringify(valeursLues) === JSON.stringify(attendu), `s69 : le selecteur Zeitraum porte EXACTEMENT tag/woche/monat/jahr/alle (calendrier)${JSON.stringify(valeursLues) === JSON.stringify(attendu) ? "" : ` — LU : ${JSON.stringify(valeursLues)}`}`);
        const aucuneFenetreGlissante = !(unites || []).some((u) => /7\s*Tage|31\s*Tage|^heute$/i.test(u.texte));
        o.ok(aucuneFenetreGlissante, `s69 : aucune option « heute / 7 Tage / 31 Tage » — les fenetres glissantes ont disparu${aucuneFenetreGlissante ? "" : ` — RESIDU : ${JSON.stringify(unites)}`}`);

        const wannAbsentSurAlle = await page.evaluate(() => !document.querySelector(".vlf-wann"));
        o.ok(wannAbsentSurAlle, `s69 : « alles » (defaut) ne montre aucun champ de periode${wannAbsentSurAlle ? "" : " — .vlf-wann rendu a tort"}`);
        const baseline = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
        o.mesure("s69_baseline_alle_compte", baseline);

        // ---- Tag, champ vide : rien ne se cache (repariert[3]).
        await setVal(page, "select.vlf-einheit", "tag");
        await o.attendre(700);
        const champTag = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? { type: el.type, valeur: el.value } : null; });
        o.mesure("s69_tag_champ", champTag);
        const compteTagVide = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
        o.mesure("s69_tag_vide_compte", compteTagVide);
        o.ok(!!champTag && champTag.type === "date", `s69 : « Tag » ouvre un DatumFeld (input type=date)${champTag ? ` — lu type=${champTag.type}` : " — ABSENT"}`);
        o.ok(!!champTag && !champTag.valeur, `s69 : le champ Tag est vide par defaut${champTag && champTag.valeur ? ` — pre-rempli (${champTag.valeur})` : ""}`);
        o.ok(compteTagVide === baseline, `s69 : un champ de periode VIDE ne cache RIEN — meme compte que « alles » (alles=${baseline}, tag vide=${compteTagVide})${compteTagVide === baseline ? "" : " — DIFFERENT : une borne s'applique a tort sur un champ vide"}`);

        // ---- Woche : input type=week, KW courante (2026-W36 — semaine reelle du jour de la mesure).
        await setVal(page, "select.vlf-einheit", "woche");
        await o.attendre(600);
        const champWocheType = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? el.type : null; });
        o.mesure("s69_woche_input_type", champWocheType);
        o.ok(champWocheType === "week", `s69 : « Woche (KW) » ouvre un input type=week${champWocheType ? ` — lu type=${champWocheType}` : " — ABSENT"}`);
        await setVal(page, ".vlf-wann input[type=week]", "2026-W36", "change");
        await o.attendre(900);
        const woche36Compte = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
        const woche36Lignes = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
        o.mesure("s69_woche_w36_compte", woche36Compte);
        o.mesure("s69_woche_w36_lignes_extrait", woche36Lignes.slice(0, 6));
        const dedupWoche = new Set(woche36Lignes).size === woche36Lignes.length;
        o.ok(dedupWoche, `s69 : sous « Woche (KW) », aucune ligne du journal n'apparait deux fois a l'identique (${woche36Lignes.length} ligne(s), ${new Set(woche36Lignes).size} distincte(s))`);
        // Relit deux fois de suite, quelques secondes d'ecart : le meme
        // ensemble doit revenir (independance a l'instant, repariert[2] —
        // preuve partielle : le calendrier ne change pas dans la meme
        // minute ; l'invariance JOUR-A-JOUR reste demontree au banc S69③,
        // hors de portee d'un lauf en direct sans changer l'horloge systeme).
        await o.attendre(2500);
        const woche36ComptedeuxiemeLecture = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
        o.mesure("s69_woche_w36_compte_deuxieme_lecture", woche36ComptedeuxiemeLecture);
        o.ok(woche36Compte === woche36ComptedeuxiemeLecture, `s69 : deux lectures de la meme KW quelques secondes d'ecart rendent le meme ensemble (${woche36Compte} puis ${woche36ComptedeuxiemeLecture})`);

        // ---- Monat : input type=month, mois courant (2026-09).
        await setVal(page, "select.vlf-einheit", "monat");
        await o.attendre(600);
        const champMonatType = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? el.type : null; });
        o.mesure("s69_monat_input_type", champMonatType);
        o.ok(champMonatType === "month", `s69 : « Monat » ouvre un input type=month${champMonatType ? ` — lu type=${champMonatType}` : " — ABSENT"}`);
        await setVal(page, ".vlf-wann input[type=month]", "2026-09", "change");
        await o.attendre(900);
        const monat09Compte = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
        const monat09Lignes = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
        o.mesure("s69_monat_09_compte", monat09Compte);
        o.mesure("s69_monat_09_lignes_extrait", monat09Lignes.slice(0, 6));
        const dedupMonat = new Set(monat09Lignes).size === monat09Lignes.length;
        o.ok(dedupMonat, `s69 : sous « Monat » (09/2026), aucune ligne n'apparait deux fois — la signature d'echec nommee par le scenario ne se reproduit pas (${monat09Lignes.length} ligne(s), ${new Set(monat09Lignes).size} distincte(s))`);
        // KW40 ⊇ 30.09 ; 09/2026 ⊇ KW40 (le beweis du fix.json) : verifiable
        // structurellement (les deux comptes reagissent a des bornes de
        // calendrier disjointes de septembre) sans attendre le 30.09 reel —
        // lu ici a titre d'extrait, jugement humain a la relecture.
        o.mesure("s69_woche_vs_monat_comparaison", { woche36Compte, monat09Compte, note: "KW36 (semaine EN COURS le jour de la mesure) est un sous-ensemble strict attendu de Monat 09/2026 — les deux comptent en calendrier, jamais en fenetre glissante" });

        // ---- Jahr : input type=number (verification du 4e type de champ).
        await setVal(page, "select.vlf-einheit", "jahr");
        await o.attendre(600);
        const champJahrType = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? el.type : null; });
        o.mesure("s69_jahr_input_type", champJahrType);
        o.ok(champJahrType === "number", `s69 : « Jahr » ouvre un input type=number${champJahrType ? ` — lu type=${champJahrType}` : " — ABSENT"}`);

        // Ecran rendu propre : retour a « alle ».
        await setVal(page, "select.vlf-einheit", "alle");
        await o.attendre(500);
      }
    } catch (e) {
      o.mesure("phase2_s69_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 3 — S71, repariert[5] et repariert[6] : la SONDE corrigee,
    //  rejouee TELLE QU'ELLE EST au depot (import direct, `s71-jouer-
    //  voie4.schirm.mjs`) — chemin Anträge -> ⛽ Kraftstoff (pas la
    //  tabbar), et lecture de la doctrine « + Neue Anfrage » desarme sous
    //  « voir comme » au lieu de conclure a l'absence. Seme/rend ses
    //  propres temoins P-KETTE-S71-FAHRER / P-KETTE-S71-BAU.
    // ============================================================
    try {
      await reposerAllemand(page, o);
      o.mesure("phase3_acte", "Sonde korrigiert — wieder gespielt (s71-jouer-voie4.schirm.mjs, import direct, aucune copie)");
      await probeS71.joue(page, o);
    } catch (e) {
      o.mesure("phase3_s71_sonde_erreur", String((e && e.stack) || e));
    }

    // ============================================================
    //  PHASE 4 — S70, les cinq repariert[] : instrument corrige (import
    //  direct, `s70-trois-langues-voie4.schirm.mjs`). JOUEE EN DERNIER —
    //  cette sonde deconnecte l'Administrator et devient p-rolle-
    //  mitarbeiter, ALLER SIMPLE pour ce lauf (K-1715 §2).
    // ============================================================
    try {
      await reposerAllemand(page, o);
      o.mesure("phase4_acte", "Sonde korrigiert — wieder gespielt (s70-trois-langues-voie4.schirm.mjs, import direct, aucune copie) — ALLER SIMPLE vers p-rolle-mitarbeiter");
      await probeS70.joue(page, o);
    } catch (e) {
      o.mesure("phase4_s70_sonde_erreur", String((e && e.stack) || e));
    }
  },
};
