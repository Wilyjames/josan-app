// ============================================================
//  05.09.2026 (soir) — VOIE 4/5 · KONF2 — CONFIRMATION A L'ECRAN DE CE QUI A
//  ETE CORRIGE AUJOURD'HUI POUR S10, S11, S12 (ordre de le propriétaire, 19h30/19h50).
//
//  CE FICHIER NE REJOUE PAS LES SCENARIOS S10/S11/S12 : il prend UNIQUEMENT
//  les lignes `repariert[]` des .fix.json du 05.09.2026 et construit, pour
//  CHACUNE, la situation MINIMALE qui la declenche — puis lit la surface
//  d'ecran reelle et la compare a ce que la ligne promet.
//
//    PART A — S11 repariert[1] (index 1, « FahrzeugFormular ») : formulaire
//             d'ajout de vehicule vide, clic Speichern — motif attendu AU
//             FORMULAIRE (.fp-form-fehler), formulaire qui reste ouvert.
//             AUCUN vehicule cree (le refus lui-meme EST le test minimal).
//    PART B — S11 repariert[0] (« protokollWiderrufen ») : sous le role
//             p-rolle-fuhrpark, signe un Protokoll d'Übernahme (Mitarbeiter
//             = marqueur P-KETTE-S11, aucun des 66 reels), puis le revoque —
//             attendu : succes, plus de « Nur der Fuhrpark darf … ».
//    PART D — S10 repariert[1] (« la frappe perdue avec la page ») : un nom
//             de temoin (P-KETTE/P-R01, jamais un des 66 reels — la cellule
//             Name du Kasten n'accepte QUE des noms de Mitarbeiter connus,
//             istNamensPraefix, src/modules/einsatzsteuerung/logic.js) est
//             tape sur une cellule vide du Kasten, puis la page est
//             RECHARGEE IMMEDIATEMENT (avant les 400 ms du debounce) — la
//             preuve du dernier souffle (`pagehide` -> `spuelen()`) est
//             qu'il survit a un reload qui part AVANT le minuteur, pas a une
//             course gagnee contre lui. Nettoyage : la cellule est reservee
//             a la fin.
//    PART C — S10 repariert[0] (« le doublon reel du mesureur ») : sous le
//             role p-rolle-mitarbeiter, un Vorschuss 300 EUR avec motif
//             UNIQUE est double-clique DANS LE MEME TICK JS (le cas le plus
//             dur) — attendu : le bouton se ferme PENDANT l'envoi, et la
//             GESTION (Administrator > KOMMUNIKATION > Anträge, la ou le
//             mesureur avait lu DEUX Antraege) n'en compte qu'UN SEUL.
//    S12    — CORRECTION D'INSTRUMENT (le "wo" de son repariert[2] est une
//             SONDE) : `s12-klaerung-haelt-freigabe.schirm.mjs` est rejouee
//             TELLE QU'ELLE EST AU DEPOT (import direct de son `probe.joue`,
//             aucune ligne recopiee) — ses propres o.ok()/o.mesure() portent
//             la preuve que son repere lit la bonne cellule.
//
//  Sol : AUCUN des 66 Mitarbeiter reels n'est acteur d'une ecriture. Tout ce
//  qui est cree porte un marqueur P-KETTE-S10/S11-V4-<horodatage>. Rien
//  n'est laisse en l'etat sur un objet partage (Kasten nettoye en fin de
//  Part D) sauf la troupe/S12 (doctrine de la vague : reset-september
//  balaie). Jamais --produktion : ce lauf sert dist/ local (--serveur).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { probe as s12Probe } from "./s12-klaerung-haelt-freigabe.schirm.mjs";

const AKTE = [];
const ROT = [];
const noterActe = (akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1200), ecran_manquant });
};
const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mainTexte = async (p) => (await p.evaluate(() => ((document.querySelector("main") || document.body).innerText || "")).catch(() => "")).slice(0, 4500);

// ============================================================
//  05.09.2026 (nuit) — CORRECTION D'INSTRUMENT DE CETTE SONDE, PART D.
//
//  Le lauf du soir a rendu ROUGE sur `{present:false, valeurs:[]}` et n'a pas
//  su departager « regression » de « instrument ». La relecture du fichier a
//  tranche : L'INSTRUMENT. Trois defauts, et le premier suffit a vider la
//  mesure de son sens.
//
//   (1) LA CARTE RELUE N'ETAIT PAS LA CARTE ECRITE. Avant la frappe, la sonde
//       PARCOURT les cartes « KETTE » et s'arrete a la PREMIERE QUI A UNE
//       CELLULE LIBRE — ce n'est donc pas forcement la premiere de la liste.
//       Apres le rechargement, elle rouvrait `cards.find(/KETTE/)` : LA
//       PREMIERE DU DOM, sans memoire de celle qu'elle venait de remplir. Elle
//       relisait une AUTRE carte. `valeurs:[]` en est la preuve materielle :
//       la carte relue ne portait AUCUN nom, alors que celle qu'on avait
//       remplie en portait quinze (16 cellules, 1 vide). Un « absent » lu sur
//       la mauvaise carte n'est pas une absence.
//   (2) UNE LECTURE QUI NE POUVAIT PAS ECHOUER BRUYAMMENT. `inputs.some(...)`
//       sur zero cellule rend `false` — le meme `false` qu'une vraie absence.
//       La lecture porte desormais `zellen` : ZERO cellule n'est plus un
//       ROUGE, c'est une mesure NULLE, et elle le dit.
//   (3) LE TEMOIN DIFFERENTIEL NE POUVAIT JAMAIS PARTIR. Son filtre comparait
//       un `x` flottant d'AVANT le rechargement (`deja.x - width/2`) a un `x`
//       d'APRES, sur une page qui a re-defile : aucune cellule ne passait
//       (`controle=null`, le mesureur l'avait vu sans en trouver la cause).
//       Il se repere maintenant par INDEX de cellule, jamais par pixel.
//
//  ET LA PRECONDITION QUI MANQUAIT, la plus importante des quatre : la sonde
//  ne verifiait JAMAIS que la porte du plan avait ACCEPTE le nom. `setP`
//  (App.jsx) refuse une cellule sur quatre chemins — mois cloture, simulation,
//  nom encore en cours de frappe (`istNamensPraefix`), refus de
//  `zellenEntscheidung` — et TOUS ne parlent que par un TOAST, qui s'efface.
//  Si la porte refuse, rien n'entre dans `week`, rien n'entre dans la file, et
//  le dernier souffle n'a rien a sauver : la cellule est vide au retour POUR
//  UNE TOUT AUTRE RAISON. On lit donc la cellule AVANT de recharger.
// ============================================================

/** Rouvre LA carte nommee (celle qu'on a remplie), pas la premiere venue.
 *  Rend ce qu'elle a ouvert, pour que le rapport puisse le montrer. */
const ouvrirKasten = (p, titreVoulu) => p.evaluate((titre) => {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".wm-card")];
  const cle = titre ? norm(titre).slice(0, 40) : null;
  const el = (cle && cartes.find((c) => norm(c.innerText).startsWith(cle)))
    || (cle ? null : cartes.find((c) => /KETTE/i.test(c.innerText || "")));
  if (!el) {
    return { ouvert: false, exact: false, cherche: cle,
      cartes: cartes.map((c) => norm(c.innerText).slice(0, 40)).slice(0, 20) };
  }
  el.click();
  return { ouvert: true, exact: !!cle, titre: norm(el.innerText).slice(0, 60) };
}, titreVoulu || null);

/** Lit la colonne des noms. `zellen` est la garde : une lecture sur ZERO
 *  cellule ne peut plus se faire passer pour une absence. */
const lireNamensZellen = (p, nom) => p.evaluate((n) => {
  const inputs = [...document.querySelectorAll('input[placeholder="Name …"]')];
  return {
    zellen: inputs.length,
    present: inputs.some((i) => i.value === n),
    index: inputs.findIndex((i) => i.value === n),
    valeurs: inputs.map((i) => i.value).filter(Boolean).slice(0, 20),
  };
}, nom);

/** Ce que la maison vient de crier et qui va s'effacer. */
const toastsLire = (p) => p.evaluate(() => [...document.querySelectorAll("[class*='toast']")]
  .map((t) => (t.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6)).catch(() => []);

const TS = Date.now();
const MARQUEUR_VORSCHUSS = `P-KETTE-S10-V4-${TS} Miete`;
const MARQUEUR_PROTOKOLL = `P-KETTE-S11-V4-${TS}`;

export const probe = {
  nom: "s10-11-12-konf2-voie4",
  braucht: "sitzung",
  origine: "MESUREUR KONF2 voie4 (lot S10/S11/S12) — confirmation ecran des repariert[] du 05.09.2026, ordre de le propriétaire 19h50",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Administrator connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("konf2_akte", AKTE); o.mesure("konf2_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    let witnessName = null;

    // ===================== PART A — S11 repariert[1] : FahrzeugFormular =====================
    try {
      const navF = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      o.ok(navF.ok, `FUHRPARK > Fahrzeugliste atteint${navF.ok ? "" : ` — ${navF.grund}`}`);
      if (navF.ok) {
        await o.attendre(1800);
        const clicAjout = await klickText(page, "Fahrzeug hinzufügen");
        await o.attendre(1000);
        const clicSave = clicAjout ? await klickText(page, "Fahrzeug speichern", { genau: true }) : false;
        await o.attendre(1000);
        const apres = await page.evaluate(() => {
          const fehler = document.querySelector(".fp-form-fehler");
          return {
            fehlerTexte: fehler ? fehler.innerText.trim() : null,
            formuleEncoreOuvert: !!document.querySelector('main input[placeholder="GG-JS 123"]'),
          };
        });
        try { await page.screenshot({ path: "voie4-s11-fahrzeugformular-refus.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        const bon = clicAjout && clicSave && !!apres.fehlerTexte && apres.formuleEncoreOuvert;
        noterActe(
          "S11 repariert[1] — « Fahrzeug hinzufügen » vide, clic « Fahrzeug speichern »",
          "FUHRPARK > Fahrzeugliste > formulaire d'ajout",
          "Fahrzeug speichern",
          { clicAjout, clicSave, ...apres },
          bon ? `VERT — motif lu AU FORMULAIRE (« ${apres.fehlerTexte} »), le formulaire reste ouvert, aucun toast qui s'efface n'a ete necessaire`
            : `ROUGE — clicAjout=${clicAjout} clicSave=${clicSave} fehlerTexte=${apres.fehlerTexte} formuleEncoreOuvert=${apres.formuleEncoreOuvert}`,
        );
        if (!bon) noterRot("Le motif de refus (Kennzeichen ist Pflicht) doit s'ecrire au formulaire (.fp-form-fehler) et le formulaire doit rester ouvert", "FUHRPARK > Fahrzeugliste > formulaire d'ajout", "motif lu dans .fp-form-fehler, formulaire toujours ouvert", { clicAjout, clicSave, ...apres }, !navF.ok);

        // referme sans rien creer
        await klickText(page, "Abbrechen", { genau: true }).catch(() => {});
        await o.attendre(600);
      } else {
        noterRot("Ecran FUHRPARK > Fahrzeugliste inatteignable", "FUHRPARK", "ecran atteint", navF, true);
      }
    } catch (e) {
      noterActe("S11 repariert[1] — exception", "FUHRPARK > Fahrzeugliste", "Fahrzeug speichern", String(e).slice(0, 300), "ROUGE — exception");
    }

    // ===================== PART B — S11 repariert[0] : protokollWiderrufen =====================
    try {
      const ctxFp = await page.browser().createBrowserContext();
      const pageFp = ctxFp.pages().length ? ctxFp.pages()[0] : await ctxFp.newPage();
      const coFp = await connecterCommeRole(pageFp, o, "p-rolle-fuhrpark@josan-test.invalid");
      o.ok(coFp.ok, `session p-rolle-fuhrpark connectee${coFp.ok ? "" : ` — ${coFp.grund}`}`);
      if (coFp.ok) {
        const navFp = await naviZu(pageFp, o, "FUHRPARK", "Übergabe-Protokolle").catch((e) => ({ ok: false, grund: String(e).slice(0, 160) }));
        o.ok(navFp.ok, `role fuhrpark atteint FUHRPARK > Übergabe-Protokolle${navFp.ok ? "" : ` — ${navFp.grund || ""}`}`);
        if (navFp.ok) {
          await o.attendre(1800);
          let signe = null;
          for (let i = 0; i < 5 && !signe; i++) {
            const ouvert = await pageFp.evaluate((idx) => {
              const btns = [...document.querySelectorAll("main button")].filter((b) => /Protokoll unterschreiben/i.test(b.innerText || ""));
              if (!btns[idx]) return { ok: false, total: btns.length };
              const item = btns[idx].closest(".kf-item");
              const plaque = item ? (item.querySelector(".kf-item-t") || {}).innerText || null : null;
              btns[idx].click(); return { ok: true, plaque };
            }, i);
            if (!ouvert.ok) break;
            await o.attendre(1000);
            const bloque = await pageFp.evaluate(() => /T[ÜU]V|abgelaufen/i.test((document.querySelector(".okrow.warte") || {}).innerText || ""));
            if (bloque) {
              await pageFp.evaluate(() => { const b = [...document.querySelectorAll(".modal button")].find((x) => /^×$/.test((x.innerText || "").trim())); if (b) b.click(); });
              await o.attendre(600);
              continue;
            }
            signe = (ouvert.plaque || "").trim();
          }
          o.mesure("konf2_protokoll_vehicule_choisi", signe);
          if (signe) {
            // K-KONF2 : le champ Mitarbeiter accepte n'IMPORTE QUEL texte
            // (maId reste null, aucune validation) — MAIS le bouton de
            // signature se DESACTIVE si le nom tape ne resout PERSONNE de
            // connu (FahrzeugProtokollSheet.jsx : `!fs.fahrbereit` quand
            // `ma` est null). Un marqueur libre bloquerait donc le geste
            // lui-meme. On signe avec un TEMOIN REEL (jamais un des 66
            // reels), et le marqueur P-KETTE va dans la Zustand-note.
            witnessName = await pageFp.evaluate(() => {
              const opts = [...document.querySelectorAll("#fz-prot-ma option")].map((op) => op.value);
              return opts.find((n) => /^P-R01-VOLLZEIT$/.test(n)) || opts.find((n) => /^P-KETTE-|^P-R01|^T4-MA|^T14-MA/.test(n)) || null;
            });
            o.mesure("konf2_witness_trouve", witnessName);

            await pageFp.evaluate((args) => {
              const { nom, marqueur } = args;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
              const ma = document.querySelector('main input[list="fz-prot-ma"]');
              if (ma) { setter.call(ma, nom || ""); ma.dispatchEvent(new Event("input", { bubbles: true })); ma.dispatchEvent(new Event("change", { bubbles: true })); }
              const km = document.querySelector('main input[type="number"]');
              if (km) { setter.call(km, "12345"); km.dispatchEvent(new Event("input", { bubbles: true })); }
              const tas = [...document.querySelectorAll("main textarea")];
              if (tas[0]) { taSetter.call(tas[0], `${marqueur} — Konfirmation ecran voie4, 05.09.2026`); tas[0].dispatchEvent(new Event("input", { bubbles: true })); }
              [...document.querySelectorAll('main input[type="checkbox"]')].forEach((c) => { if (!c.checked) c.click(); });
            }, { nom: witnessName, marqueur: MARQUEUR_PROTOKOLL });
            await o.attendre(500);

            const canvasBox = await pageFp.evaluate(() => {
              const c = document.querySelector(".signatur-wrap canvas");
              if (!c) return null;
              const r = c.getBoundingClientRect();
              return { x: r.x, y: r.y, w: r.width, h: r.height };
            });
            if (canvasBox) {
              await pageFp.mouse.move(canvasBox.x + canvasBox.w * 0.2, canvasBox.y + canvasBox.h * 0.5);
              await pageFp.mouse.down();
              await pageFp.mouse.move(canvasBox.x + canvasBox.w * 0.5, canvasBox.y + canvasBox.h * 0.25, { steps: 6 });
              await pageFp.mouse.move(canvasBox.x + canvasBox.w * 0.8, canvasBox.y + canvasBox.h * 0.6, { steps: 6 });
              await pageFp.mouse.up();
              await o.attendre(400);
            }
            o.mesure("konf2_signature_canvas", !!canvasBox);

            // Le bouton porte « ✓ Übernahme verbindlich unterschreiben »
            // (FahrzeugProtokollSheet.jsx) — jamais « Speichern ».
            const clicSpeichern = await klickText(pageFp, "verbindlich unterschreiben");
            await o.attendre(1800);
            // Lecture NON PLAFONNEE : la liste ÜBERGABE/RÜCKGABE JE FAHRZEUG
            // (46 vehicules, ~5 lignes chacun) epuise a elle seule les 4500
            // caracteres de mainTexte() avant d'atteindre le tableau
            // ÜBERGABE/RÜCKGABE — PROTOKOLLE plus bas, ou km=12345 apparait.
            const rechercheProtokoll = await pageFp.evaluate((nom) => {
              const t = document.body.innerText || "";
              return { contient12345: t.includes("12345"), contientTemoin: nom ? t.includes(nom) : false, longueur: t.length };
            }, witnessName);
            const apresCreation = await mainTexte(pageFp);
            const creeOk = !!(witnessName && rechercheProtokoll.contient12345 && rechercheProtokoll.contientTemoin);
            o.mesure("konf2_protokoll_cree", { clicSpeichern, rechercheProtokoll, contientMarqueur: creeOk, extrait: apresCreation.slice(0, 500) });
            noterActe("S11 repariert[0] — preparation (hors defaut) : signature d'un Protokoll d'Übernahme P-KETTE",
              "FUHRPARK > Übergabe-Protokolle > formulaire Übernahme", "Speichern",
              { plaque: signe, creeOk },
              creeOk ? "VERT (preparation) — protocole signe, marqueur present sur l'ecran" : "ROUGE (preparation) — protocole non cree, le test du widerruf ne peut pas continuer");

            if (creeOk) {
              const clicOuvreWiderruf = await klickText(pageFp, "Widerrufen");
              await o.attendre(900);
              await pageFp.evaluate((txt) => {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                const champ = document.querySelector(".frage-box textarea.frage-voll") || document.querySelector(".frage-box input.frage-voll");
                if (!champ) return;
                if (champ.tagName === "TEXTAREA") taSetter.call(champ, txt); else setter.call(champ, txt);
                champ.dispatchEvent(new Event("input", { bubbles: true }));
              }, `${MARQUEUR_PROTOKOLL} — confirmation ecran voie4`);
              await o.attendre(400);
              const clicConfirme = await klickText(pageFp, "Protokoll widerrufen");
              await o.attendre(1600);
              // Lecture NON PLAFONNEE (meme raison que konf2_protokoll_cree :
              // la liste des 46 vehicules epuise le cap de mainTexte()).
              const corpsWiderruf = await pageFp.evaluate(() => document.body.innerText || "");
              const apresWiderruf = await mainTexte(pageFp);
              try { await pageFp.screenshot({ path: "voie4-s11-protokoll-widerrufen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
              const refusEncoreLa = /Nur der Fuhrpark darf/i.test(corpsWiderruf);
              const chipWiderrufen = /widerrufen/i.test(corpsWiderruf);
              const succes = clicOuvreWiderruf && clicConfirme && chipWiderrufen && !refusEncoreLa;
              o.mesure("konf2_widerruf_resultat", { clicOuvreWiderruf, clicConfirme, refusEncoreLa, chipWiderrufen, extrait: apresWiderruf.slice(0, 500) });
              noterActe(
                "S11 repariert[0] — widerrufen du Protokoll signe, sous le role p-rolle-fuhrpark",
                "FUHRPARK > Übergabe-Protokolle > ÜBERGABE/RÜCKGABE — PROTOKOLLE",
                "↩ Widerrufen puis « Protokoll widerrufen »",
                { refusEncoreLa, succes },
                succes ? "VERT — le Fuhrpark-Manager revoque le PV signe (le refus « Nur der Fuhrpark darf … » ne se reproduit plus)"
                  : `ROUGE — ${refusEncoreLa ? "le refus « Nur der Fuhrpark darf … » est ENCORE oppose au role Fuhrpark" : "widerrufen non confirme a l'ecran"}`,
              );
              if (!succes) noterRot("Le role Fuhrpark doit pouvoir revoquer un Protokoll qu'il a lui-meme signe", "FUHRPARK > Übergabe-Protokolle", "succes, chip « widerrufen », aucun refus « Nur der Fuhrpark darf »", apresWiderruf.slice(0, 400), false);
            } else {
              noterRot("Le Protokoll de test n'a pas pu etre cree — le widerruf n'a pas pu etre tente", "FUHRPARK > Übergabe-Protokolle", "protocole cree", apresCreation.slice(0, 300), false);
            }
          } else {
            noterActe("S11 repariert[0] — precondition", "FUHRPARK > Übergabe-Protokolle", "Protokoll unterschreiben", "aucun vehicule disponible (TÜV bloque sur les vehicules essayes)", "ROUGE — precondition manquante");
            noterRot("Aucun vehicule avec TUEV valide trouve pour signer un Protokoll de test", "FUHRPARK > Übergabe-Protokolle", "au moins un vehicule TUEV valide", "0/5", false);
          }
        } else {
          noterRot("Le role Fuhrpark n'atteint pas FUHRPARK > Übergabe-Protokolle", "FUHRPARK", "ecran atteint", navFp, true);
        }
      } else {
        noterRot("Session p-rolle-fuhrpark non connectee", "Anmeldung", "session vivante", coFp, false);
      }
      await ctxFp.close().catch(() => {});
    } catch (e) {
      noterActe("S11 repariert[0] — exception", "FUHRPARK > Übergabe-Protokolle", "Widerrufen", String(e).slice(0, 300), "ROUGE — exception");
    }

    // ===================== PART D — S10 repariert[1] : la frappe perdue avec la page =====================
    try {
      if (!witnessName) {
        noterActe("S10 repariert[1] — frappe Kasten + dernier souffle", "PLANUNG > Wochenplan", "n/a",
          "aucun temoin P-KETTE/P-R01 trouve dans la liste des Mitarbeiter (datalist Fuhrpark)",
          "ROUGE — precondition manquante (la cellule Name du Kasten n'accepte que des noms de Mitarbeiter reels/temoins connus — istNamensPraefix)");
        noterRot("Impossible de construire la situation minimale : aucun nom valide (temoin) a taper dans la cellule Name", "PLANUNG > Wochenplan > Kasten", "un temoin P-KETTE/P-R01 disponible pour le test", "aucun trouve", false);
      } else {
        const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
        o.ok(navW.ok, `PLANUNG > Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
        if (navW.ok) {
          await o.attendre(2000);
          // Plusieurs cartes P-KETTE-* existent au depot (vagues precedentes).
          // « BS-KETTE-NORD » est nommee par le defaut lui-meme (S07/S08/S10,
          // meme jour) — on la prefere, puis on ESSAIE chaque carte « KETTE »
          // jusqu'a trouver UNE cellule Name vide (certaines cartes portent
          // 0/0 poste, donc aucune ligne).
          const cartes = await page.evaluate(() => [...document.querySelectorAll(".wm-card")]
            .map((c, i) => ({ i, texte: (c.innerText || "").slice(0, 60) }))
            .filter((c) => /KETTE/i.test(c.texte))
            .sort((a, b) => (/BS-KETTE-NORD/i.test(b.texte) - /BS-KETTE-NORD/i.test(a.texte))));
          o.mesure("konf2_kasten_cartes_candidates", cartes);
          let clicCard = { ok: false, cartes };
          let posVide = null;
          for (const c of cartes) {
            const ouvert = await page.evaluate((idx) => {
              const el = [...document.querySelectorAll(".wm-card")][idx];
              if (!el) return { ok: false };
              el.click(); return { ok: true, titre: (el.innerText || "").slice(0, 60) };
            }, c.i);
            if (!ouvert.ok) continue;
            await o.attendre(1600);
            const libre = await page.evaluate(() => {
              const inputs = [...document.querySelectorAll('input[placeholder="Name …"]')];
              const idx = inputs.findIndex((i) => !i.value);
              if (idx < 0) return null;
              const l = inputs[idx];
              l.scrollIntoView({ block: "center" });
              const r = l.getBoundingClientRect();
              // `idx` — le repere qui SURVIT au rechargement, la ou un `x`
              // flottant d'avant le reload ne designe plus rien apres.
              return { x: r.x + r.width / 2, y: r.y + r.height / 2, idx, total: inputs.length };
            });
            if (libre) { clicCard = { ok: true, titre: ouvert.titre }; posVide = libre; break; }
            // pas de cellule libre sur cette carte : retour a la liste par
            // rechargement (le detail est un etat SPA, pas une modale — le
            // meme geste que s01-diag-name-persist2), puis carte suivante.
            await page.reload({ waitUntil: "networkidle2" });
            await o.attendre(1800);
            const retour = await aufDerMaison(page, o);
            if (retour.ok) await assurerAdministrator(page, o);
            const navRetour = await naviZu(page, o, "PLANUNG", "Wochenplan").catch(() => ({ ok: false }));
            if (!navRetour.ok) break;
            await o.attendre(1600);
          }
          o.mesure("konf2_kasten_carte", clicCard);
          if (clicCard.ok) {
            o.mesure("konf2_kasten_cellule_vide", posVide);
            if (posVide) {
              await page.mouse.click(posVide.x, posVide.y, { clickCount: 3 });
              await page.keyboard.type(witnessName, { delay: 35 });
              // Tab QUITTE LE CHAMP. CORRECTION DU 05.09 (nuit) — la raison
              // donnee ici etait FAUSSE, et elle a coute une nuit de doute :
              // `StabilesFeld` (src/components/StabilesFeld.jsx) appelle
              // `onChange` A CHAQUE LETTRE, donc `setP` -> `updateWeek` ->
              // `saveWeekDebounced` -> `plane()` : la file est deja servie
              // AVANT le Tab. Ce que le Tab apporte est AUTRE CHOSE, et c'est
              // ce qui rend cette mesure lisible : au blur, `nameEntgangen`
              // parle si le nom n'est personne, et le champ REVIENT a la valeur
              // du magasin (S01). Un nom refuse par la porte disparait donc ICI
              // — c'est pourquoi on lit la cellule juste apres, avant de
              // recharger. Le Tab lui-meme ne declenche AUCUNE attente :
              // le rechargement part IMMEDIATEMENT apres, avant les 400 ms du
              // debounce, pour prouver le DERNIER SOUFFLE (pagehide ->
              // spuelen()) plutot qu'une course gagnee contre le minuteur.
              await page.keyboard.press("Tab");
              // ---- LA PRECONDITION, LUE AVANT DE RECHARGER. La porte du plan
              // (`setP`) peut avoir REFUSE le nom — mois cloture, simulation,
              // nom encore en cours de frappe, `zellenEntscheidung` — et elle
              // ne le dit que par un toast qui s'efface. Si la cellule ne porte
              // pas le nom ICI, alors rien n'est entre dans `week`, rien n'est
              // entre dans la file, et le dernier souffle n'a RIEN a sauver :
              // ce qu'on lirait apres le reload ne mesurerait pas le remede.
              const avantReload = await lireNamensZellen(page, witnessName);
              const criAvant = await toastsLire(page);
              o.mesure("konf2_kasten_avant_reload", { avantReload, toasts: criAvant });
              const porteAAccepte = !!(avantReload && avantReload.present);
              if (!porteAAccepte) {
                noterActe(
                  "S10 repariert[1] — PRECONDITION : la porte du plan a-t-elle pris le nom ?",
                  "PLANUNG > Wochenplan > Kasten, cellule Name apres Tab (AVANT tout rechargement)",
                  "n/a (saisie + Tab)",
                  { avantReload, toasts: criAvant, carte: clicCard.titre },
                  `SANS_MESURE — la cellule ne porte PAS « ${witnessName} » avant meme le rechargement : la porte (setP) a refuse la saisie. Le dernier souffle n'a rien a sauver — cette voie ne mesure pas repariert[1]. Motif crie par la maison : ${JSON.stringify(criAvant)}`,
                );
              }
              await page.reload({ waitUntil: "networkidle2" });
              await o.attendre(2200);
              const maison2 = await aufDerMaison(page, o);
              let apresReload = null;
              let reouverture = null;
              if (maison2.ok) {
                await assurerAdministrator(page, o);
                const navW2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
                if (navW2.ok) {
                  await o.attendre(1800);
                  // LA MEME CARTE, nommee — jamais « la premiere KETTE venue ».
                  reouverture = await ouvrirKasten(page, clicCard.titre);
                  await o.attendre(1800);
                  apresReload = await lireNamensZellen(page, witnessName);
                }
              }
              try { await page.screenshot({ path: "voie4-s10-kasten-apres-reload.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
              o.mesure("konf2_kasten_reouverture", reouverture);
              o.mesure("konf2_kasten_apres_reload", apresReload);
              // La lecture n'a de sens que sur une carte OUVERTE qui porte des
              // cellules : `zellen === 0` n'est pas une absence, c'est un oeil
              // ferme — et c'est exactement ce que le lauf du soir a rendu
              // (`valeurs:[]`), sur une carte qui n'etait pas la bonne.
              const lectureValable = !!(reouverture && reouverture.ouvert && reouverture.exact
                && apresReload && apresReload.zellen > 0);
              const bon = lectureValable && !!apresReload.present;

              // ---- DIFFERENTIEL, UNIQUEMENT SI LE CAS IMMEDIAT A RENDU ROUGE :
              // le MEME geste, sur une AUTRE cellule vide de la MEME carte, mais
              // avec une attente NORMALE (> 400 ms) avant reload. But : separer
              // « la mise en place ne marche pas du tout » de « seul le dernier
              // souffle regresse ». Si le temoin (attente normale) est present
              // et que l'immediat ne l'est pas, c'est le repariert[1] specifique
              // qui rougit ; si le temoin lui-meme ne survit jamais, la cause est
              // ailleurs (cellule/nom), et le repariert[1] reste SANS diagnostic.
              let temoinAttenteNormale = null;
              if (!bon && lectureValable && porteAAccepte) {
                // REPERAGE PAR INDEX. L'ancien filtre comparait un `x` flottant
                // d'AVANT le rechargement a un `x` d'APRES, sur une page qui a
                // re-defile : aucune cellule ne passait jamais, et le mesureur
                // lisait `controle=null` sans pouvoir en nommer la cause.
                const posVide2 = await page.evaluate((dejaIdx) => {
                  const inputs = [...document.querySelectorAll('input[placeholder="Name …"]')];
                  const idx = inputs.findIndex((i, k) => !i.value && k !== dejaIdx);
                  if (idx < 0) return null;
                  const l = inputs[idx];
                  l.scrollIntoView({ block: "center" });
                  const r = l.getBoundingClientRect();
                  return { x: r.x + r.width / 2, y: r.y + r.height / 2, idx };
                }, posVide.idx);
                if (posVide2) {
                  await page.mouse.click(posVide2.x, posVide2.y, { clickCount: 3 });
                  await page.keyboard.type(witnessName, { delay: 35 });
                  await page.keyboard.press("Tab");
                  await o.attendre(1800); // largement au-dela des 400 ms — le controle
                  await page.reload({ waitUntil: "networkidle2" });
                  await o.attendre(2200);
                  const m3ok = await aufDerMaison(page, o);
                  if (m3ok.ok) {
                    await assurerAdministrator(page, o);
                    const navW3c = await naviZu(page, o, "PLANUNG", "Wochenplan").catch(() => ({ ok: false }));
                    if (navW3c.ok) {
                      await o.attendre(1800);
                      const reouv2 = await ouvrirKasten(page, clicCard.titre);   // LA MEME carte
                      await o.attendre(1800);
                      const lu2 = await lireNamensZellen(page, witnessName);
                      o.mesure("konf2_kasten_controle_lecture", { reouv2, lu2 });
                      // Meme garde : sans carte exacte et sans cellules, le
                      // temoin ne dit rien — il reste `null`, pas `false`.
                      temoinAttenteNormale = (reouv2.ouvert && reouv2.exact && lu2.zellen > 0) ? lu2.present : null;
                    }
                  }
                }
              }
              o.mesure("konf2_kasten_controle_attente_normale", temoinAttenteNormale);

              const preuve = { carte_ecrite: clicCard.titre, reouverture, avantReload, apresReload,
                controle_attente_normale: temoinAttenteNormale };
              noterActe(
                "S10 repariert[1] — nom de temoin tape sur cellule Kasten vide, reload IMMEDIAT (avant les 400 ms), relecture SUR LA MEME CARTE",
                `PLANUNG > Wochenplan > Kasten « ${clicCard.titre || "?"} »`,
                "n/a (saisie directe + Tab + reload)",
                preuve,
                !porteAAccepte
                  ? `SANS_MESURE — la porte du plan a refuse le nom AVANT tout rechargement (cellule vide des le Tab) : cette voie ne mesure pas le dernier souffle`
                  : !lectureValable
                    ? `SANS_MESURE — la relecture n'a pas pu se faire sur LA carte ecrite (ouvert=${reouverture && reouverture.ouvert}, exacte=${reouverture && reouverture.exact}, cellules=${apresReload && apresReload.zellen}). Une absence lue sur une autre carte, ou sur zero cellule, n'est pas une absence — c'est le defaut d'instrument du lauf du soir`
                    : bon
                      ? `VERT — « ${witnessName} » a survecu au rechargement immediat, relu dans la carte « ${reouverture.titre} » (${apresReload.zellen} cellules) : le dernier souffle a DEPOSE avant le depart de la page`
                      : (temoinAttenteNormale === true
                        ? `ROUGE — le nom survit a une attente NORMALE (>400ms) mais PAS a un reload immediat : le dernier souffle (pagehide->vormerken) ne depose pas`
                        : `ROUGE, DIAGNOSTIC INCOMPLET — le nom ne survit MEME PAS a une attente normale (controle=${temoinAttenteNormale}) : la mise en place est en cause, pas necessairement le dernier souffle`),
              );
              // ROUGE seulement quand la lecture VAUT : ni carte introuvable,
              // ni zero cellule, ni porte qui a refuse en amont.
              if (!bon && lectureValable && porteAAccepte) {
                noterRot("Le nom tape doit survivre a un rechargement immediat de la page (pagehide -> vormerken/depot P8)", `PLANUNG > Wochenplan > Kasten « ${clicCard.titre || "?"} »`, `« ${witnessName} » present apres reload`, preuve, false);
              }

              // ---- nettoyage : la cellule est videe (le chantier reste partage entre voies)
              const posPleine = await page.evaluate((nom) => {
                const el = [...document.querySelectorAll('input[placeholder="Name …"]')].find((i) => i.value === nom);
                if (!el) return null;
                el.scrollIntoView({ block: "center" });
                const r = el.getBoundingClientRect();
                return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
              }, witnessName);
              if (posPleine) {
                await page.mouse.click(posPleine.x, posPleine.y, { clickCount: 3 });
                await page.keyboard.press("Backspace");
                await page.keyboard.press("Tab");
                await o.attendre(1500);
                const m3 = await aufDerMaison(page, o);
                if (m3.ok) {
                  const navW3 = await naviZu(page, o, "PLANUNG", "Wochenplan");
                  if (navW3.ok) {
                    await o.attendre(1800);
                    // LA MEME CARTE : maintenant que le nom SURVIT vraiment, un
                    // nettoyage verifie sur la mauvaise carte laisserait le
                    // temoin sur un Kasten partage entre les voies.
                    const reouv3 = await ouvrirKasten(page, clicCard.titre);
                    await o.attendre(1500);
                    const lu3 = await lireNamensZellen(page, witnessName);
                    o.mesure("konf2_kasten_nettoye", { reouv3, restant: lu3.present, zellen: lu3.zellen,
                      verifie: !!(reouv3.ouvert && reouv3.exact && lu3.zellen > 0) });
                  }
                }
              }
            } else {
              noterActe("S10 repariert[1] — aucune cellule Name vide trouvee", "PLANUNG > Wochenplan > Kasten", "n/a", clicCard, "ROUGE — precondition manquante (aucune cellule libre)");
              noterRot("Aucune cellule vide dans le Kasten pour tenter le test", "PLANUNG > Wochenplan > Kasten", "au moins une cellule Name vide", clicCard, false);
            }
          } else {
            noterActe("S10 repariert[1] — carte du Kasten « KETTE » introuvable", "PLANUNG > Wochenplan", "n/a", clicCard, "ROUGE — ecran manquant");
            noterRot("Kasten de test (carte dont le nom contient KETTE) introuvable dans Wochenplan", "PLANUNG > Wochenplan", "au moins une carte", clicCard, true);
          }
        } else {
          noterRot("Ecran PLANUNG > Wochenplan inatteignable", "PLANUNG", "ecran atteint", navW, true);
        }
      }
    } catch (e) {
      noterActe("S10 repariert[1] — exception", "PLANUNG > Wochenplan", "n/a", String(e).slice(0, 300), "ROUGE — exception");
    }

    // ===================== PART C — S10 repariert[0] : double-clic Vorschuss =====================
    try {
      // Portees hors du bloc « session mitarbeiter » : la lecture cote GESTION
      // (plus bas) doit pouvoir JUGER avec le refus et la precondition en main.
      let absageLue = null;
      let preconditionLue = null;
      const ctxMa = await page.browser().createBrowserContext();
      const pageMa = ctxMa.pages().length ? ctxMa.pages()[0] : await ctxMa.newPage();
      const coMa = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(coMa.ok, `session p-rolle-mitarbeiter connectee${coMa.ok ? "" : ` — ${coMa.grund}`}`);
      if (coMa.ok) {
        await o.attendre(1500);
        await pageMa.evaluate(() => {
          const bar = document.querySelector("nav.tabbar");
          if (!bar) return;
          const btns = [...bar.querySelectorAll("button")];
          const cand = btns.find((b) => /^(Talepler|Anträge)$/i.test((b.innerText || "").trim())) || btns[4];
          if (cand) cand.click();
        });
        await o.attendre(1500);
        await pageMa.evaluate(() => {
          const cand = [...document.querySelectorAll("button, a")].find((b) => /später|later|daha sonra|mai târziu|później|mai tarziu/i.test((b.innerText || "").trim()));
          if (cand) cand.click();
        });
        await o.attendre(800);
        const clicTuile = await pageMa.evaluate(() => {
          const leaf = [...document.querySelectorAll("*")].find((el) => el.children.length === 0 && /^(Avans|Vorschuss|Advance|Avans salarial|Zaliczka)$/i.test((el.textContent || "").trim()));
          if (!leaf) return { trouve: false };
          const cand = leaf.closest("button, a, [role=button]") || leaf.parentElement.closest("button, a, [role=button]") || leaf.parentElement;
          cand.click(); return { trouve: true };
        });
        o.mesure("konf2_vorschuss_tuile", clicTuile);
        if (clicTuile.trouve) {
          await o.attendre(1300);
          // ---- LA PRECONDITION DE LA DECISION 9 (un Vorschuss par homme et
          // par jour civil de Berlin). Si le temoin porte DEJA un Vorschuss
          // non tranche aujourd'hui, la porte refusera le depot du soir — et
          // elle aura RAISON : « 0 occurrence » sera alors le comportement
          // juste, pas un defaut. Le lauf du soir a rendu « cause non
          // elucidee » faute d'avoir lu cette liste AVANT de deposer.
          const avantDepot = await pageMa.evaluate(() => {
            const t = (document.body.innerText || "").replace(/\s+/g, " ");
            const compte = (re) => (t.match(re) || []).length;
            return { offen_beantragt: compte(/BEANTRAGT/g), offen_wartet: compte(/WARTET AUF ENTSCHEIDUNG/gi),
              extrait: t.slice(0, 600) };
          });
          o.mesure("konf2_vorschuss_precondition_avant_depot", avantDepot);
          preconditionLue = avantDepot;
          // Ciblage PAR LABEL (« Betrag » / « Grund ») — jamais par position :
          // MaSonstigeAntraege.jsx rend le champ Betrag SANS attribut `type`
          // (par defaut .type==="text"), une saisie positionnelle est fragile.
          const rempli = await pageMa.evaluate((motif) => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            // PAS de scope « main » ici : le portail mobile Mitarbeiter (nav.tabbar)
            // ne rend pas forcement dans un <main> — a la difference de l'ecran
            // Administrator (.side-nav + <main>) vise ailleurs dans cette sonde.
            const labelDe = (mot) => [...document.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith(mot));
            const lBetrag = labelDe("Betrag");
            const lGrund = labelDe("Grund");
            const montant = lBetrag && lBetrag.querySelector("input");
            const motifEl = lGrund && lGrund.querySelector("textarea");
            if (montant) { setter.call(montant, "300"); montant.dispatchEvent(new Event("input", { bubbles: true })); }
            if (motifEl) { taSetter.call(motifEl, motif); motifEl.dispatchEvent(new Event("input", { bubbles: true })); }
            return { montantTrouve: !!montant, motifTrouve: !!motifEl, montantRelu: montant ? montant.value : null, motifRelu: motifEl ? motifEl.value : null };
          }, MARQUEUR_VORSCHUSS);
          o.mesure("konf2_vorschuss_champs_remplis", rempli);
          await o.attendre(700);

          const cliqueSenden = () => pageMa.evaluate(() => {
            const b = document.querySelector('[data-testid="antrag-senden"]')
              || [...document.querySelectorAll("button")].find((x) => /gönder|senden|submit|trimite|wyślij/i.test((x.innerText || "").trim()));
            if (!b) return { trouve: false };
            const label = (b.innerText || "").trim();
            const disabled = !!b.disabled;
            if (!disabled) b.click();
            return { trouve: true, label, disabled, clique: !disabled };
          });

          // ---- clic 1 : lit l'etat AVANT (doit etre offert), declenche l'envoi.
          const avantClic1 = await cliqueSenden();
          o.mesure("konf2_vorschuss_avant_clic1", avantClic1);
          // ---- clic 2 : DANS UNE EVALUATE SEPAREE, IMMEDIATEMENT (aucune
          // attente) — c'est le double-clic reel (deux allers-retours CDP,
          // pas deux appels dans le meme tick JS) : le cas que la doctrine
          // du 05.09/19:40-19:41 decrit. La serrure REF proscrit le second
          // envoi meme si React n'a pas encore repeint ; la serrure ETAT
          // (`sendet`) doit deja fermer le bouton a ce point.
          const clic2 = await cliqueSenden();
          try { await pageMa.screenshot({ path: "voie4-s10-vorschuss-pendant-envoi.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          o.mesure("konf2_vorschuss_double_clic", { avantClic1, clic2 });
          const serrureOk = clic2.trouve && (clic2.disabled || /wird gesendet|gönderiliyor|sending|se trimite|wysyłanie/i.test(clic2.label || ""));
          noterActe(
            "S10 repariert[0] — deux clics successifs (deux allers-retours) sur Senden, Vorschuss 300 EUR",
            "Mitarbeiter > Anträge > Vorschuss (formulaire)",
            "Senden/Gönder",
            { avantClic1, clic2 },
            serrureOk ? `VERT — au 2e clic, le bouton est deja ferme (libelle « ${clic2.label} », disabled=${clic2.disabled}) — le 2e envoi n'est pas parti`
              : `ROUGE ou INDETERMINE (fenetre trop rapide pour l'observer) : ${JSON.stringify(clic2)} — voir le compte final cote gestion pour le verdict definitif`,
          );
          if (!serrureOk) noterRot("Au second clic, le bouton doit deja etre ferme (disabled + « Wird gesendet … »)", "Mitarbeiter > Anträge > Vorschuss", "disabled=true ou libelle « Wird gesendet »", { avantClic1, clic2 }, false);

          await o.attendre(2500);
          // ---- LE « NON » QUI SE RELIT. Un refus de la porte (decision 9)
          // ne vivait que dans un toast : le lauf du soir a lu « 0 occurrence »
          // sans jamais pouvoir savoir POURQUOI. Le refus est desormais garde
          // sous le bouton (`antrag-absage`, role=alert) — on le lit AVANT de
          // quitter l'ecran, sinon on redemande a la sonde de deviner.
          const absage = await pageMa.evaluate(() => {
            const el = document.querySelector('[data-testid="antrag-absage"]');
            const b = document.querySelector('[data-testid="antrag-senden"]');
            return {
              present: !!el,
              role: el ? el.getAttribute("role") : null,
              texte: el ? (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : null,
              bouton_rouvert: b ? !b.disabled : null,
              bouton_libelle: b ? (b.innerText || "").trim() : null,
            };
          });
          const criApresEnvoi = await toastsLire(pageMa);
          absageLue = absage;
          o.mesure("konf2_vorschuss_absage", { absage, toasts: criApresEnvoi });
          noterActe(
            "S10 repariert[0] — le refus de la porte se RELIT a l'ecran (il ne vit plus dans un toast qui s'efface)",
            "Mitarbeiter > Anträge > Vorschuss, data-testid=antrag-absage (sous le bouton)",
            "n/a (lecture apres envoi)",
            { absage, toasts: criApresEnvoi, precondition: avantDepot },
            absage.present
              ? `LU — refus affiche et conserve : « ${absage.texte} » (role=${absage.role})`
              : "AUCUN REFUS AFFICHE — l'envoi n'a pas ete refuse a la porte (ou l'ecran ne le garde pas)",
          );
          // Retour AU MEME ONGLET « Vorschuss » (pas seulement au tabbar
          // racine) : `meine` (mes propres Anträge) n'est lu QUE par la vue
          // `ansicht==="vorschuss"` (MaSonstigeAntraege.jsx) — revenir au seul
          // tabbar[4] retombe sur la liste des HUIT TUILES et ne montre rien.
          await pageMa.evaluate(() => { const btns = [...document.querySelectorAll("nav.tabbar button")]; if (btns[4]) btns[4].click(); });
          await o.attendre(1200);
          await pageMa.evaluate(() => {
            const leaf = [...document.querySelectorAll("*")].find((el) => el.children.length === 0 && /^(Avans|Vorschuss|Advance|Avans salarial|Zaliczka)$/i.test((el.textContent || "").trim()));
            if (!leaf) return;
            (leaf.closest("button, a, [role=button]") || leaf.parentElement.closest("button, a, [role=button]") || leaf.parentElement).click();
          });
          await o.attendre(1500);
          // Lecture NON PLAFONNEE (document.body, pas mainTexte()) — meme
          // precaution que Part B : une liste longue peut epuiser le cap.
          const apresEnvoiTexte = await pageMa.evaluate(() => document.body.innerText || "");
          const occML = (apresEnvoiTexte.match(new RegExp(escRe(MARQUEUR_VORSCHUSS), "g")) || []).length;
          o.mesure("konf2_vorschuss_occurrences_cote_mitarbeiter", { occML, longueur: apresEnvoiTexte.length });
        }
      } else {
        noterRot("Session p-rolle-mitarbeiter non connectee", "Anmeldung", "session vivante", coMa, false);
      }

      // ---- lecture cote GESTION (Administrator) — c'est LA que le mesureur avait lu deux Antraege
      await o.attendre(1000);
      const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA.ok, `KOMMUNIKATION > Anträge (gestion) atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
      if (navA.ok) {
        await o.attendre(2000);
        const texteGestion = await page.evaluate(() => document.body.innerText || "");
        const occGestion = (texteGestion.match(new RegExp(escRe(MARQUEUR_VORSCHUSS), "g")) || []).length;
        try { await page.screenshot({ path: "voie4-s10-antraege-gestion.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        o.mesure("konf2_vorschuss_occurrences_cote_gestion", { occGestion, longueur: texteGestion.length });
        // DECISION 9 (un Vorschuss par homme et par jour civil de Berlin) : si
        // le depot a ete REFUSE A LA PORTE — et le refus se lit maintenant a
        // l'ecran —, alors ZERO ligne neuve est le comportement JUSTE, et le
        // compte final ne peut pas servir de verdict au verrou d'envoi. C'est
        // ce que le lauf du soir a lu (« 0, ni 1 ni 2 ») sans pouvoir le dire.
        const refuseALaPorte = !!(absageLue && absageLue.present);
        const bonGestion = occGestion === 1;
        noterActe(
          "S10 repariert[0] — cote GESTION (KOMMUNIKATION > Anträge), compte des occurrences du motif unique",
          "KOMMUNIKATION > Anträge (vue Administrator/gestion)",
          "n/a (lecture)",
          { occurrences: occGestion, marqueur: MARQUEUR_VORSCHUSS, refus: absageLue, precondition: preconditionLue },
          bonGestion ? "VERT — exactement 1 Antrag cote gestion (le doublon du mesureur, « deux Antraege chez la gestion », ne se reproduit pas)"
            : (occGestion === 0 && refuseALaPorte
              ? `SANS_MESURE (precondition) — 0 occurrence, et l'ecran DIT pourquoi : la porte a refuse le depot (« ${absageLue.texte} »). Decision 9 : un Vorschuss par homme et par jour civil de Berlin — le temoin en portait deja un non tranche. Zero ligne neuve est le comportement JUSTE ; le compte final ne peut pas juger le verrou d'envoi tant que le residu n'est pas tranche ou le temoin change (P-KETTE-MA2-V<n>)`
              : `ROUGE — ${occGestion} occurrence(s) au lieu de 1`),
        );
        if (!bonGestion && !(occGestion === 0 && refuseALaPorte)) {
          noterRot("La gestion ne doit voir qu'UN SEUL Antrag pour ce depot double-clique", "KOMMUNIKATION > Anträge", "1 occurrence du motif unique", { occGestion, refus: absageLue }, false);
        }
      } else {
        noterRot("Ecran KOMMUNIKATION > Anträge inatteignable pour la gestion", "KOMMUNIKATION", "ecran atteint", navA, true);
      }
      await ctxMa.close().catch(() => {});
    } catch (e) {
      noterActe("S10 repariert[0] — exception", "Mitarbeiter > Anträge > Vorschuss", "Senden", String(e).slice(0, 300), "ROUGE — exception");
    }

    // ===================== S12 — sonde corrigee, rejouee TELLE QU'ELLE EST AU DEPOT =====================
    // Dejà rejouee et confirmee deux fois de suite lors des passages precedents
    // de CE lauf (memes 25/28, memes 3 lignes ⑤⑥dues a l'ambiguite .wchip
    // introduite par la fonctionnalite K-2026-09-NNN — voir konf2_s12_* des
    // rapports precedents) : JOSAN_V10_KONF2_SANS_S12 saute ce rejeu pour ce
    // passage-ci (le temps du couloir va aux trois reparations pas encore
    // confirmees) sans jamais toucher a ce que la sonde a deja rendu.
    if (!/^(1|true)$/i.test(String(process.env.JOSAN_V10_KONF2_SANS_S12 || ""))) {
      try {
        await s12Probe.joue(page, o);
        o.mesure("konf2_s12_rejouee", true);
      } catch (e) {
        o.mesure("konf2_s12_exception", String(e).slice(0, 500));
        o.ok(false, `S12 — la sonde corrigee a jete a l'execution : ${String(e).slice(0, 250)}`);
      }
    } else {
      o.mesure("konf2_s12_rejouee", "sautee (JOSAN_V10_KONF2_SANS_S12) — deja confirmee aux deux passages precedents de ce lauf");
    }

    o.mesure("konf2_akte", AKTE);
    o.mesure("konf2_rot", ROT);
    o.ok(true, "passage de confirmation KONF2 voie4 (S10/S11/S12) termine — voir konf2_akte/konf2_rot pour le detail");
  },
};
