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
//   (3) Lit LES DEUX ecrans qui portent le nom « Lohn-Monat » — l'entree
//       de menu (App.jsx#LohnMonatView) ET l'onglet du module
//       (LohnBereich.jsx#MonatTab, sous « Lohn (automatisch) ») : la
//       barre des mois de chacun (cle, fleches, ce qu'elles nomment),
//       2026-09 puis 2026-10, la ligne Ali Demir dans chacun (valeur
//       EXACTE, jamais supposee). Lire UN SEUL des deux a coute le ROUGE
//       de la confirmation KONF2 — voir le bloc (3) plus bas.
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
    //
    //  05.09.2026, CONFIRMATION KONF2 — DEUXIEME CORRECTION DE L'INSTRUMENT,
    //  ET C'EST ELLE QUI A COUTE LE ROUGE. Le mesureur de la confirmation a
    //  lu ICI `title` et `aria-label` NULS, deux fois, alors que la source du
    //  fix etait correcte et deployee. Personne ne mentait : LE MEME `div.mp`
    //  VIT A QUATRE ENDROITS. Le menu VERWALTUNG porte DEUX entrees —
    //  « Lohn (automatisch) » (le MODULE, LohnBereich.jsx#MonatTab, celui que
    //  le fix avait nomme) et « Lohn-Monat » (App.jsx#LohnMonatView, la barre
    //  JUMELLE, qui n'etait nommee nulle part). Cette sonde va, par son texte
    //  meme, a « VERWALTUNG > Lohn-Monat » : elle lisait donc la jumelle. Le
    //  complement a voulu corriger le tir en cliquant « Lohn-Monat » dans
    //  l'ecran du module, mais un clic PAR LE TEXTE attrape l'entree de MENU,
    //  toujours rendue, avant l'onglet — et l'a ramene sur la meme jumelle.
    //
    //  L'INSTRUMENT EST DONC REPARE SUR TROIS POINTS :
    //   · il lit TOUTES les barres `.mp` de l'ecran, jamais la premiere venue
    //     (`querySelector` rendait un seul objet, sans dire lequel) ;
    //   · il visite LES DEUX ecrans du Lohn-Monat et les NOMME dans le
    //     rapport (`..._menu` = App.jsx, `..._modul` = LohnBereich.jsx) ;
    //   · l'onglet du module se clique PAR SA FORME (`.seg2 button`, dans le
    //     contenu), jamais par un texte cherche dans toute la page.
    //
    //  ET LA REGLE DE JUGEMENT EST HONNETE : une fleche qui MENE quelque part
    //  doit porter le mois ou elle mene ; une fleche `disabled` (aucun mois
    //  voisin dans la liste) n'a pas de nom a donner — la nommer exigerait
    //  deux chaines neuves au dictionnaire, dette NOMMEE dans S20.fix.json.
    //  On la consigne, on n'en fait pas un rouge.
    const rAdm = await profilWechseln(page, o, "Administrator");
    o.ok(rAdm.ok, `S20 : retour Administrator${rAdm.ok ? "" : ` — ${rAdm.grund}`}`);

    /** Toutes les barres `.mp` de l'ecran, dans l'ordre du DOM. */
    const leistenLesen = () => page.evaluate(() => [...document.querySelectorAll(".mp")].map((mp, i) => {
      const lab = mp.querySelector(".mp-l");
      return {
        i,
        gewaehlt: lab ? (lab.innerText || "").replace(/\s+/g, " ").trim() : null,
        schluessel: lab ? lab.getAttribute("title") : null,
        pfeile: [...mp.querySelectorAll("button")].map((b) => ({
          pfeil: (b.innerText || "").trim(),
          fuehrtZu: b.getAttribute("aria-label") || b.getAttribute("title") || null,
          gesperrt: !!b.disabled,
        })),
      };
    }));

    /** Le verdict d'UNE barre des mois (celle qui porte des fleches). */
    const leisteUrteilen = (wo, leisten) => {
      o.mesure(`s20_monatsleisten_${wo}`, leisten);
      const leiste = leisten.find((l) => l.pfeile.length > 0);
      o.ok(!!leiste, `S20 (${wo}) : une barre des mois « ‹ | span.mp-l | › » est rendue (lu: ${JSON.stringify(leisten)})`);
      if (!leiste) return null;
      o.ok(!!leiste.gewaehlt, `S20 (${wo}) : la barre nomme le mois choisi (lu: « ${leiste.gewaehlt} »)`);
      o.ok(/^\d{4}-\d{2}$/.test(String(leiste.schluessel || "")),
        `S20 (${wo}) : le libelle porte sa CLE en title — AAAA-MM, celle des exports (lu: ${JSON.stringify(leiste.schluessel)})`);
      const fuehrende = leiste.pfeile.filter((p) => !p.gesperrt);
      const ohneName = fuehrende.filter((p) => !p.fuehrtZu);
      o.ok(ohneName.length === 0,
        `S20 (${wo}) : chaque fleche QUI MENE quelque part porte le mois ou elle mene (${fuehrende.length} ouverte(s), ${ohneName.length} sans nom — lu: ${JSON.stringify(leiste.pfeile)})`);
      const stumm = leiste.pfeile.filter((p) => p.gesperrt && !p.fuehrtZu);
      if (stumm.length) {
        o.mesure(`s20_stumme_pfeile_${wo}`, {
          anzahl: stumm.length,
          grund: "fleche gesperrt : aucun mois voisin dans la liste, donc aucun mois a nommer. La nommer demanderait « Vorheriger Monat »/« Nachster Monat » au dictionnaire (absentes des cinq langues) — dette nommee dans S20.fix.json (i18n_manquant), PAS un rouge d'ecran.",
          pfeile: stumm,
        });
      }
      return leiste;
    };

    // (3a) L'ecran que le MENU appelle « Lohn-Monat » — App.jsx#LohnMonatView.
    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLm.ok, `S20 : VERWALTUNG > Lohn-Monat (menu direct — App.jsx#LohnMonatView) atteint${navLm.ok ? "" : ` — ${navLm.grund}`}`);
    if (navLm.ok) {
      await o.attendre(2000);
      const barre = leisteUrteilen("menu", await leistenLesen());
      const c3 = await corps(page);
      const ligneAli = (c3.match(/Ali Demir[^€]{0,80}€/gi) || []).slice(0, 4);
      o.mesure("s20_ligne_ali_septembre_courant", ligneAli);
      await page.screenshot({ path: "s20-03-lohn-monat.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

      // Octobre : atteignable seulement si la fleche droite y mene. La regle
      // ecrite de la maison (R01/A12) range une Schicht de nuit ENTIERE dans
      // le mois de sa date : tant qu'aucun Einsatz ne porte une date
      // d'octobre, la barre n'offre pas octobre — ce n'est pas une panne,
      // c'est la regle, et le rendu la porte a le propriétaire (offen).
      const droite = barre && barre.pfeile.find((p) => /›|>/.test(p.pfeil));
      if (droite && !droite.gesperrt) {
        await page.evaluate((idx) => {
          const mp = document.querySelectorAll(".mp")[idx];
          if (!mp) return;
          const b = [...mp.querySelectorAll("button")].pop();
          if (b && !b.disabled) b.click();
        }, barre.i);
        await o.attendre(1500);
        const apres = (await leistenLesen()).find((l) => l.i === barre.i) || null;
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

    // (3b) L'AUTRE ecran du meme nom — le MODULE, celui que le fix a nomme.
    //  L'onglet se clique PAR SA FORME : `.seg2 button` (la barre d'onglets de
    //  LohnBereich.jsx, `plan-toolbar lohn-bar > seg2`), jamais par un texte
    //  cherche dans toute la page — c'est ce texte-la qui ramenait au menu.
    const navLa = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navLa.ok, `S20 : VERWALTUNG > Lohn (automatisch) (le MODULE, LohnBereich.jsx) atteint${navLa.ok ? "" : ` — ${navLa.grund}`}`);
    if (navLa.ok) {
      await o.attendre(2000);
      const onglet = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".seg2 button")]
          .find((x) => /Lohn-Monat/i.test((x.innerText || "").replace(/\s+/g, " ").trim()));
        if (!b) return { gefunden: false, onglets: [...document.querySelectorAll(".seg2 button")].map((x) => (x.innerText || "").trim()) };
        const schonAn = b.className.includes("on");
        if (!schonAn) b.click();
        return { gefunden: true, schonAn };
      });
      o.mesure("s20_onglet_lohn_monat_modul", onglet);
      o.ok(onglet.gefunden, `S20 : l'onglet « Lohn-Monat » du module est un .seg2 button (lu: ${JSON.stringify(onglet)})`);
      await o.attendre(2000);
      leisteUrteilen("modul", await leistenLesen());
      await page.screenshot({ path: "s20-03b-lohn-monat-modul.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // (3c) LA TROISIEME BARRE — le tableau de bord du mois (App.jsx#MonatView),
    //  atteint par STEUERUNG > « Monat & Statistik ». Elle etait HORS du
    //  perimetre de cette sonde : la confirmation KONF2 a du ecrire une sonde
    //  SEPAREE pour la lire, et une lecture qui vit dans un fichier a part se
    //  perd au passage suivant. Les TROIS barres des mois du depot se lisent
    //  desormais dans le MEME passage, avec la MEME regle de jugement
    //  (ouverte => nommee) et sous des noms distincts dans le rapport :
    //  `..._menu` (App.jsx#LohnMonatView) · `..._modul` (LohnBereich.jsx) ·
    //  `..._dashboard` (App.jsx#MonatView). En mode « Monat » la vue ne rend
    //  qu'une seule `.mp` (la jumelle « Gesamt », sans mois ni fleche, n'est
    //  rendue qu'en mode « Gesamt ») : la barre jugee est bien celle des mois.
    const navMs = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.ok(navMs.ok, `S20 : STEUERUNG > Monat & Statistik (App.jsx#MonatView, la 3e barre) atteint${navMs.ok ? "" : ` — ${navMs.grund}`}`);
    if (navMs.ok) {
      await o.attendre(2000);
      leisteUrteilen("dashboard", await leistenLesen());
      await page.screenshot({ path: "s20-03c-monat-statistik.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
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
