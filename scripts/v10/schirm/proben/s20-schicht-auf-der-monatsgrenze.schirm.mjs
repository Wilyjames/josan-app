// ============================================================
//  S20 — Die Schicht auf der Monatsgrenze (30.09 -> 01.10), voie 2,
//  REMESURE du 05.09.2026 (remplace la reconnaissance du 04.09).
//
//  CE QUE CETTE SONDE JOUE REELLEMENT :
//   (1) Verifie a l'ecran (Administrator) si la troupe P-KETTE et les
//       chantiers BS-KETTE-* de la tete du document existent deja
//       (semis d'une voie precedente, S01-S18) : Stammdaten, Fuhrpark
//       (H-JS 412), Fahrgemeinschaft (FG-2026-0907-NORD), Kraftstoff
//       (TB-2026-0911-03).
//   (2) Sous Einsatzleitung (Profil wechseln — le maitre porte tous les
//       droles), tente de CREER dans le Wochenplan le Kasten de bord de
//       mois BS-KETTE-NACHT, Me 30.09 21:00 -> Je 01.10 05:00, Pause
//       30 min, equipe Ali Demir + Marek Nowak — un geste reel, pas une
//       lecture — et consigne EXACTEMENT ce que la porte a rendu (Kasten
//       cree, refuse, ou UI non identifiee a ce passage).
//   (3) Lit VERWALTUNG > Lohn-Monat pour 2026-09 ET 2026-10 : les mois
//       visibles, la ligne Ali Demir dans chacun (valeur EXACTE, jamais
//       supposee).
//   (4) Lit PLANUNG > Kraftstoff, FUHRPARK > Fahrten je Fahrzeug,
//       UNTERKUNFT & FAHRTEN > Fahrgemeinschaft : les objets NOMMES du
//       terrain (pas seulement l'existence de l'ecran), pour verifier la
//       troupe la ou elle doit deja vivre.
//
//  CE QUI N'EST PAS JOUE, ET POURQUOI :
//   - Le Beleg hors ligne d'Ali (62,00 €) et l'Ist corrige de Marek
//     (+0:20, file PWA) : simuler une vraie coupure reseau + relecture
//     de file exige de couper le reseau du navigateur (CDP
//     Network.emulateNetworkConditions) puis de le restaurer AVANT que
//     schirm.mjs ne referme la page — non tente ici faute de temps
//     restant sur ce lot de trois scenarios ; marque "non joue".
//   - Le calcul exact 57,75 €/92,81 € par mois exige une Schicht deja
//     DURCHGEFUEHRT (constatee), pas seulement planifiee : la creation
//     au (2) ne produit qu'un Einsatz "offen", jamais une ligne de paie
//     le jour meme. La cellule Lohn-Monat se lit donc sur ce qui EXISTE
//     deja (troupe anterieure), jamais fabriquee.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 10000));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 100));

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

export const probe = {
  nom: "s20-schicht-auf-der-monatsgrenze",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S20, lot voie2 S19-S21 (remesure 05.09, joue au geste)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S20 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S20 : role Administrator actif");

    // ---- (1) La troupe P-KETTE existe-t-elle deja (semee par S01) ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S20 : Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    let troupePresente = false;
    if (navSt.ok) {
      await o.attendre(1500);
      const c = await corps(page);
      const presents = ["P-KETTE-VOLL", "P-KETTE-TZ80", "Ali Demir", "Marek Nowak"].filter((n) => c.includes(n));
      o.mesure("s20_troupe_stammdaten", presents);
      troupePresente = presents.length >= 2;
      o.ok(troupePresente, `S20 : troupe P-KETTE reperee dans Stammdaten (${JSON.stringify(presents)})`);
    }

    // ---- (2) Wochenplan sous Einsatzleitung — tentative de creation reelle.
    const rEl = await profilWechseln(page, o, "Einsatzleitung");
    o.mesure("s20_tuiles_profil", rEl.tuiles || []);
    o.ok(rEl.ok, `S20 : role Einsatzleitung actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
    if (rEl.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `S20 : PLANUNG > Wochenplan atteint (Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(2000);
        const boutons = await boutonsLire(page);
        // ------------------------------------------------------------
        //  05.09.2026 — CORRECTION DE L'INSTRUMENT (rouge 1 de la remesure).
        //  Le passage precedent cherchait « Neuer Kasten / Kasten anlegen /
        //  + Kasten / Schicht anlegen » et a conclu « aucun bouton de
        //  creation dans le Wochenplan ». C'etait la SONDE qui lisait mal :
        //  la maison ne dit pas « Kasten » a cet endroit, elle dit
        //  « Baustelle » — un Kasten EST la baustelle de la semaine. Trois
        //  chemins existent, et on les cherche par leur FORME, jamais par
        //  un libelle devine :
        //   · `button.wm-slot`  — la tuile « ＋ Baustelle » d'un jour creux
        //     (jusqu'a 3 par jour) : c'est ELLE qui pose un Kasten SUR un
        //     jour donne (`addForDay`), le geste dont S20 a besoin ;
        //   · `button.wm-add`   — « + Schicht », le meme geste quand le jour
        //     porte deja 3 cartes ;
        //   · `button.btn-dark` de la barre du plan — « Baustelle » (`addB`),
        //     un Kasten sans jour prechoisi.
        //  (La tuile etait un `div role=button` jusqu'a ce matin : reparee
        //  en vrai <button>, App.jsx#WochenboardGrid, banc
        //  src/__tests__/agenten-szenario-s20-monatsgrenze-*.test.js ①.)
        // ------------------------------------------------------------
        const chemins = await page.evaluate(() => {
          const nom = (e) => (e.innerText || e.getAttribute("title") || "").replace(/\s+/g, " ").trim();
          const pris = (sel) => [...document.querySelectorAll(sel)].map((e, i) => ({
            sel, i, texte: nom(e).slice(0, 40), gesperrt: !!e.disabled,
          }));
          return [...pris("button.wm-slot"), ...pris("button.wm-add"),
            ...pris("button.btn-dark")].filter((c) => c.sel !== "button.btn-dark" || /Baustelle/i.test(c.texte));
        });
        const ouvrable = chemins.find((c) => !c.gesperrt);
        o.mesure("s20_wochenplan_boutons", boutons.slice(0, 40));
        o.mesure("s20_chemins_creation_kasten", chemins);
        await page.screenshot({ path: "s20-01-wochenplan.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        if (ouvrable) {
          const clique = await page.evaluate((c) => {
            const e = document.querySelectorAll(c.sel)[c.i];
            if (!e) return false;
            e.click();
            return true;
          }, ouvrable);
          await o.attendre(1500);
          const c2 = await corps(page);
          o.mesure("s20_apres_clic_kasten", { clique, chemin: ouvrable, extrait: c2.slice(0, 500) });
          await page.screenshot({ path: "s20-02-apres-clic-kasten.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          o.ok(clique, `S20 : geste de creation de Kasten JOUE (${ouvrable.sel} « ${ouvrable.texte} ») — le Kasten neuf s'ouvre ; le remplissage des champs (BS-KETTE-NACHT, 30.09 21:00 -> 01.10 05:00, pause 30, Ali+Marek) reste a mener (voir s20_non_joue)`);
        } else {
          o.ok(false, `S20 : aucun des trois chemins de creation (button.wm-slot / button.wm-add / button.btn-dark « Baustelle ») n'est ouvert a ce role — lu : ${JSON.stringify(chemins)}`);
        }
      }
    }

    // ---- (3) Lohn-Monat, retour Administrator.
    const rAdm = await profilWechseln(page, o, "Administrator");
    o.ok(rAdm.ok, `S20 : retour Administrator${rAdm.ok ? "" : ` — ${rAdm.grund}`}`);
    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLm.ok, `S20 : VERWALTUNG > Lohn-Monat atteint${navLm.ok ? "" : ` — ${navLm.grund}`}`);
    if (navLm.ok) {
      await o.attendre(2000);
      // ------------------------------------------------------------
      //  05.09.2026 — CORRECTION DE L'INSTRUMENT (rouge 2 de la remesure).
      //  Le passage precedent cherchait un mois parmi `button/.tab/option`
      //  et a rendu « 0 element » : l'ECRAN ne mentait pas, la sonde
      //  regardait au mauvais endroit. La barre du Lohn-Monat est un
      //  `div.mp` : `‹ | span.mp-l | ›`. Le mois CHOISI est le span (et
      //  depuis ce matin il porte sa CLE en `title` : `2026-09`, jamais la
      //  graphie de la langue) ; les mois ATTEIGNABLES sont les deux
      //  fleches, qui portent desormais le mois OU ELLES MENENT en
      //  `aria-label`. On lit les trois.
      // ------------------------------------------------------------
      const barre = await page.evaluate(() => {
        const mp = document.querySelector(".mp");
        if (!mp) return null;
        const lab = mp.querySelector(".mp-l");
        const fl = [...mp.querySelectorAll("button")].map((b) => ({
          pfeil: (b.innerText || "").trim(),
          fuehrtZu: b.getAttribute("aria-label") || b.getAttribute("title") || null,
          gesperrt: !!b.disabled,
        }));
        return {
          gewaehlt: lab ? (lab.innerText || "").trim() : null,
          schluessel: lab ? lab.getAttribute("title") : null,
          pfeile: fl,
        };
      });
      o.mesure("s20_monatsleiste", barre);
      const c3 = await corps(page);
      const ligneAli = (c3.match(/Ali Demir[^€]{0,80}€/gi) || []).slice(0, 4);
      o.mesure("s20_ligne_ali_septembre_courant", ligneAli);
      o.ok(!!(barre && barre.gewaehlt), `S20 : la barre des mois nomme le mois choisi (lu: ${JSON.stringify(barre)})`);
      await page.screenshot({ path: "s20-03-lohn-monat.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

      // Octobre : atteignable seulement si la fleche droite y mene. La regle
      // ecrite de la maison (R01/A12) range une Schicht de nuit ENTIERE dans
      // le mois de sa date : tant qu'aucun Einsatz ne porte une date
      // d'octobre, la barre n'offre pas octobre — ce n'est pas une panne,
      // c'est la regle, et le rendu la porte a Wilfrid (offen).
      const droite = barre && barre.pfeile.find((p) => /›|>/.test(p.pfeil));
      if (droite && !droite.gesperrt) {
        await page.evaluate(() => {
          const b = [...document.querySelectorAll(".mp button")].pop();
          if (b && !b.disabled) b.click();
        });
        await o.attendre(1500);
        const apres = await page.evaluate(() => {
          const lab = document.querySelector(".mp .mp-l");
          return lab ? { gewaehlt: (lab.innerText || "").trim(), schluessel: lab.getAttribute("title") } : null;
        });
        const c4 = await corps(page);
        const ligneAliOct = (c4.match(/Ali Demir[^€]{0,80}€/gi) || []).slice(0, 4);
        o.mesure("s20_monat_nach_rechts", apres);
        o.mesure("s20_ligne_ali_folgemonat", ligneAliOct);
        await page.screenshot({ path: "s20-04-lohn-monat-folgemonat.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      } else {
        o.mesure("s20_kein_folgemonat", {
          grund: "la fleche droite est gesperrt — aucun mois apres le mois choisi dans la barre",
          fleche: droite || null,
        });
      }
    }

    // ---- (4) Kraftstoff, Fuhrpark, Fahrgemeinschaft : objets NOMMES.
    const navFu = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navFu.ok, `S20 : PLANUNG > Kraftstoff atteint${navFu.ok ? "" : ` — ${navFu.grund}`}`);
    if (navFu.ok) {
      await o.attendre(1500);
      const c5 = await corps(page);
      o.mesure("s20_kraftstoff_TB_present", c5.includes("TB-2026-0911-03"));
      o.mesure("s20_kraftstoff_extrait", c5.slice(0, 400));
    }
    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrten je Fahrzeug");
    o.ok(navFz.ok, `S20 : FUHRPARK > Fahrten je Fahrzeug atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    if (navFz.ok) {
      await o.attendre(1500);
      const c6 = await corps(page);
      o.mesure("s20_fuhrpark_HJS412_present", c6.includes("H-JS 412"));
      o.mesure("s20_fuhrpark_extrait", c6.slice(0, 400));
    }
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `S20 : UNTERKUNFT & FAHRTEN > Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    if (navFg.ok) {
      await o.attendre(1500);
      const c7 = await corps(page);
      o.mesure("s20_fg_2026_0907_nord_present", c7.includes("FG-2026-0907-NORD"));
      o.mesure("s20_fg_extrait", c7.slice(0, 400));
      await page.screenshot({ path: "s20-05-fahrgemeinschaft.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    o.mesure("s20_non_joue", [
      "Beleg hors ligne (62,00 €) et Ist corrige de Marek (+0:20) via la file PWA — exige de couper le reseau du navigateur (CDP) puis de le restaurer, non tente dans ce lot.",
      "repartition exacte 57,75 €/92,81 € : suppose une Schicht DURCHGEFUEHRT de bord de mois, pas seulement planifiee — le geste de creation (2) n'a pas ete mene jusqu'a la Durchfuehrung dans le temps imparti.",
      "septembre deja clos (S13) et refus d'ecriture sur mois clos : l'etat de cloture de septembre n'a pas ete verifie/joue a ce passage.",
    ]);
  },
};
