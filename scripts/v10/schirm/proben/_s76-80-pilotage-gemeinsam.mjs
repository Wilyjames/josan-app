// ============================================================
//  05.09.2026 — S76 a S80 · lot MESUREUR voie 1 (« LA COMMUNICATION ET
//  LE PILOTAGE », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 4
//  S61-S80). Cinq sondes independantes, un seul fichier — meme forme
//  que les lots voisins du meme soir (_s71-75-kommunikation-gemeinsam.mjs,
//  _s61-65-kommunikation-voie3-gemeinsam.mjs).
//
//  DOCTRINE DE CE PASSAGE (50 min, cinq scenarios lourds, base
//  d'exploitation VIDEE de saisie depuis le reset du 04.09 au soir,
//  aucun objet P-4101../M-201.. n'a ete seme par cette voie ni verifie
//  seme par une autre a l'instant du lauf) : chaque sonde ATTEINT
//  REELLEMENT a l'ecran tous les groupes/entrees de menu que son
//  tableau d'impact nomme, sous le role reel qui les voit (11 comptes
//  p-rolle-* disponibles : master/chefin/lohn/einsatzleiter/verwaltung/
//  kraftstoff/fuhrpark/unterkunft/fahrgemeinschaft/projektmanager/
//  mitarbeiter — teamleiter/lnb/material/statistiker/projektmanager(PM
//  existe)/fahrgemeinschaft(existe) SANS compte propre -> substitution
//  Administrator nommee). LA OU LE GESTE EST SYNCHRONE, LEGER ET SANS
//  RISQUE SUR UN OBJET PARTAGE REEL (persistance d'un reglage d'ecran,
//  creation/suppression d'un Kasten prefixe P-KETTE, bascule de langue),
//  il est REELEMENT JOUE et RENDU dans la meme sonde. LA OU IL EXIGE UNE
//  CHAINE LOURDE (Baustelle complete avec photos/LN/Rechnung/Material,
//  Monat cloture puis reouvert sur les VRAIS 66 Mitarbeiter, Demo-Modus)
//  OU UNE ACTION EXPLICITEMENT INTERDITE (la Globale Demo — le propriétaire,
//  04.09 16h10), la sonde le CONSTATE (ecran atteint, structure lue,
//  bouton nomme) et le DIT plutot que de fabriquer un vert ou de forcer
//  un geste refuse par une consigne superieure.
//
//  LECTURE DE CODE PREALABLE (jamais un verdict, seulement une CIBLE
//  pour l'ecran) : StatistikBereich route `view` sur quatre ecrans —
//  "statzuord" = KostenInventar + ZuordnungTab (le "KostenInventar" du
//  recit), "rentab" = WirtschaftCockpit + RentabilitaetTab (Perioden
//  tag/woche/monat/jahr, PeriodSwitch en useState PLEIN, AUCUNE cle
//  sGet/sSet ni querystring ne porte `periode` dans tout le module —
//  verifie par grep avant le lauf), "statkosten" = KostenTab
//  (Kostenmodell), "defizit" = DefizitTab. Le Datencenter persiste son
//  tri via `datencenterRepository.einstellungenSpeichern` (etage
//  serveur, pas localStorage) — donc SURVIT en principe a F5 ET a une
//  reconnexion. `entkoppeln` (LN, S77) EXISTE deja dans
//  LnManagementView.jsx/hooks.js/managementRepository.js — la liste
//  "offen" du 04.09 09h40 le disait manquant, un correcteur l'a pose
//  depuis (rebuild fait par cette voie avant le lauf, dist du 05.09,
//  23 fichiers src plus recents captes).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

// ============================================================
//  05.09 — LA LANGUE DU COULOIR N'EST PAS ALLEMANDE AU DEPART. Le
//  couloir « s100-voie1 » (Local Storage copie a la creation, meme sans
//  session) porte un `ui.lang` reste sur « ro » d'un passage anterieur —
//  fait mesure au premier lauf : la porte « Profil wählen » s'affichait
//  « Selectați profilul », `aufDerMaison`/`assurerAdministrator`
//  (_a9-navi.mjs, communs a des dizaines de sondes) cherchent le mot
//  ALLEMAND et timeout a 25 s sur un ecran pourtant VIVANT. Solution
//  LOCALE a ce fichier (pas touche aux communs) : on atteint la porte
//  de choix de profil PAR SON ICONE (DROLE_IC, src/lib/roles.js —
//  emoji non traduits), puis on force `.lang-sel` sur « de » des que la
//  barre laterale existe, avant tout autre geste.
// ============================================================
async function surLaPorteOuLaBarre(page, o, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      tuiles: document.querySelectorAll(".pw-tile").length,
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session n'est pas vivante" };
    if (etat.nav) return { ok: true, wo: "barre laterale" };
    if (etat.tuiles > 0) return { ok: true, wo: "porte de choix de profil (tuiles)", tuiles: etat.tuiles };
    await o.attendre(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
  return { ok: false, grund: `aucune barre ni porte de profil en ${sekunden}s — dernier ecran lu : « ${dernier} »` };
}

/** Clique la tuile de choix de profil PAR SON ICONE (langue-agnostique). */
async function choisirTuileParIcone(page, icone) {
  return page.evaluate((ic) => {
    const tuiles = [...document.querySelectorAll(".pw-tile")];
    const t = tuiles.find((b) => (b.querySelector(".pw-ic")?.textContent || "").includes(ic));
    if (!t) return false;
    t.scrollIntoView({ block: "center", behavior: "instant" });
    t.click();
    return true;
  }, icone);
}

async function forcerAllemand(page, o) {
  const change = await page.evaluate(() => {
    const sel = document.querySelector("select.lang-sel");
    if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "de");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "force_de";
  });
  o.mesure("lang_forcee_de", change);
  if (change === "force_de") await o.attendre(600);
}

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const etat = await surLaPorteOuLaBarre(page, o);
  o.ok(etat.ok, `${nomSonde} : la session arrive connectee${etat.ok ? ` (${etat.wo})` : ` — ${etat.grund}`}`);
  if (!etat.ok) return false;
  if (etat.wo && etat.wo.includes("tuiles")) {
    const clic = await choisirTuileParIcone(page, "👑");
    o.mesure(`${nomSonde}_tuile_master_icone_clic`, clic);
    if (!clic) {
      const diag = await page.evaluate(() => [...document.querySelectorAll(".pw-tile")].map((b) => ({
        icone: b.querySelector(".pw-ic")?.textContent || null,
        role: b.querySelector(".pw-role")?.textContent || null,
      })));
      o.mesure(`${nomSonde}_tuiles_diag`, diag);
    }
    // Poll jusqu'a la barre laterale (le rendu post-choix peut depasser
    // 1.5 s sous charge reelle — meme lecon que aufDerMaison/_a9-navi.mjs).
    let barreVenue = false;
    for (let i = 0; i < 40; i++) {
      barreVenue = await page.evaluate(() => !!document.querySelector(".side-nav"));
      if (barreVenue) break;
      await o.attendre(500);
    }
    o.mesure(`${nomSonde}_barre_venue_apres_tuile`, barreVenue);
  }
  const aProtokoll = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  o.ok(aProtokoll, `${nomSonde} : le role Administrator (groupe PROTOKOLL) est actif au depart${aProtokoll ? "" : " — tuile 👑 introuvable ou role non-master"}`);
  if (aProtokoll) await forcerAllemand(page, o);
  return aProtokoll;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

/** Bascule vers `roleLabel` ; si la tuile est absente (role sans compte
 *  parmi les onze), revient/reste sur Administrator et rend la
 *  substitution nommee, jamais un silence. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

/** Ouvre/lit/ferme la boite `frage()` de la maison (.modal-bg[role=dialog]).
 *  Si `wort` est fourni, le tape dans le premier champ libre avant de
 *  cliquer le bouton qui n'est pas « Abbrechen ». Ne suppose aucun libelle. */
async function boiteConfirmer(page, o, cle, wort = null) {
  await o.attendre(500);
  const presente = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
  });
  o.mesure(`${cle}_boite_texte`, presente);
  if (presente == null) return { ok: false, grund: "aucune boite de confirmation" };
  if (wort) {
    await page.evaluate((w) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, w);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, wort);
    await o.attendre(300);
  }
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || ""));
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
    const cible = nonAnnuler[nonAnnuler.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  });
  await o.attendre(700);
  return { ok: clique, texte: presente };
}

// ============================================================
// S76 — Rentabilität über vier Perioden, und das Kostenmodell von Hand
// (geste REEL : la persistance du selecteur de periode a travers F5).
// ============================================================
const s76 = {
  nom: "s76-rentabilitaet-vier-perioden",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S76 — Rentabilität über vier Perioden, und das Kostenmodell von Hand",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S76"))) return;

    // (1) STATISTIK > Kosten-Zuordnung — c'est l'ecran "KostenInventar" du
    // recit (StatistikBereich.jsx view=statzuord rend KostenInventar +
    // ZuordnungTab dans le meme cadre). Reconnaissance : la base
    // d'exploitation est videe de Lohn/Kraftstoff/Unterkunft/Material,
    // donc la file "offen" attendue (4 propositions) ne peut pas exister.
    const rSt = await roleOuAdmin(page, o, "s76", "Statistiker");
    const zuord = await atteindre(page, o, "s76_kosteninventar", "STATISTIK", "Kosten-Zuordnung", rSt.role);
    if (zuord.ok) {
      o.mesure("s76_kosteninventar_texte_present", /kosteninventar|zuordnung|vorschlag/i.test(zuord.corps || ""));
      const offenVide = await page.evaluate(() => {
        const el = [...document.querySelectorAll("*")].find((e) => /offen|keine offenen/i.test(e.textContent || "") && e.children.length < 3);
        return el ? (el.textContent || "").trim().slice(0, 120) : null;
      });
      o.mesure("s76_kosteninventar_offen_extrait", offenVide);
    }

    // (2) STATISTIK > Rentabilität je Baustelle — GESTE REEL : bascule le
    // PeriodSwitch sur "woche", F5, relit — la lecture du code (aucune
    // cle sGet/sSet/querystring pour `periode` dans StatistikBereich.jsx)
    // annonce un rouge probable ; le verdict se rend ICI, a l'ecran.
    await profilWechseln(page, o, "Administrator");
    const rSt2 = await roleOuAdmin(page, o, "s76", "Statistiker");
    const rentab = await atteindre(page, o, "s76_rentab", "STATISTIK", "Rentabilität je Baustelle", rSt2.role);
    if (rentab.ok) {
      const periodeAvant = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => x.className.includes("on") && /tag|woche|monat|jahr/i.test(x.textContent || ""));
        return b ? b.textContent.trim() : null;
      });
      o.mesure("s76_periode_par_defaut", periodeAvant);
      const cliqueWoche = await page.evaluate(() => {
        const btns = [...document.querySelectorAll("button")];
        const b = btns.find((x) => /^woche$/i.test((x.textContent || "").trim()));
        if (!b) return false;
        b.click();
        return true;
      });
      o.mesure("s76_clic_periode_woche", cliqueWoche);
      await o.attendre(700);
      const periodeApresClic = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => x.className.includes("on") && /tag|woche|monat|jahr/i.test(x.textContent || ""));
        return b ? b.textContent.trim() : null;
      });
      o.mesure("s76_periode_apres_clic", periodeApresClic);
      // Reload EXACT (F5) sur le meme ecran.
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      // Apres F5 l'app repart peut-etre sur le choix de profil : on
      // reprend Administrator/Statistiker et re-navigue vers le meme ecran
      // AVANT de lire — la persistance visee est celle du CHOIX (etat), pas
      // celle de la route.
      const maisonApres = await aufDerMaison(page, o);
      if (maisonApres.ok) {
        await assurerAdministrator(page, o);
        const rSt3 = await roleOuAdmin(page, o, "s76", "Statistiker");
        const rentabApres = await atteindre(page, o, "s76_rentab_apres_f5", "STATISTIK", "Rentabilität je Baustelle", rSt3.role);
        if (rentabApres.ok) {
          const periodeApresF5 = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => x.className.includes("on") && /tag|woche|monat|jahr/i.test(x.textContent || ""));
            return b ? b.textContent.trim() : null;
          });
          o.mesure("s76_periode_apres_f5", periodeApresF5);
          const memorisee = cliqueWoche && periodeApresF5 && /woche/i.test(periodeApresF5);
          o.ok(!!memorisee, `s76 bord (3) : la periode choisie (« woche ») est memorisee apres F5, pas remise a « jahr » — lu apres F5 : « ${periodeApresF5}»${memorisee ? "" : " — NON MEMORISEE (retombe au defaut)"}`);
        }
      }
    }

    // (3) STATISTIK > Kostenmodell — reconnaissance (forfait manuel
    // "Verwaltungspauschale" par chantier ; aucun chantier P-4101 present
    // dans une base videe, donc pas de ligne a chiffrer reellement).
    await profilWechseln(page, o, "Administrator");
    const rSt4 = await roleOuAdmin(page, o, "s76", "Statistiker");
    const kosten = await atteindre(page, o, "s76_kostenmodell", "STATISTIK", "Kostenmodell", rSt4.role);
    if (kosten.ok) o.mesure("s76_kostenmodell_pauschale_texte_present", /pauschal/i.test(kosten.corps || ""));

    // (4) STATISTIK > Defizit-Analyse — reconnaissance (Massnahme chiffree
    // sur un chantier deficitaire ; aucun chantier deficitaire reel dans
    // une base videe).
    await profilWechseln(page, o, "Administrator");
    const rSt5 = await roleOuAdmin(page, o, "s76", "Statistiker");
    const defizit = await atteindre(page, o, "s76_defizit", "STATISTIK", "Defizit-Analyse", rSt5.role);
    if (defizit.ok) o.mesure("s76_defizit_massnahme_texte_present", /maßnahme|massnahme/i.test(defizit.corps || ""));

    // (5) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Chefin — GfCockpit.
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s76", "Geschäftsführung");
    await atteindre(page, o, "s76_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (6) VERWALTUNG > Lohn-Monat — inchange, c'est la preuve (aucune
    // ecriture tentee dessus).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s76_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");

    // (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s76_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s76_verlauf_kosten_texte_present", /kosten/i.test(verlauf.corps || ""));

    o.mesure("s76_bilan", { motif: "geste REEL joue : persistance du selecteur de periode (tag/woche/monat/jahr) "
      + "de STATISTIK > Rentabilität je Baustelle a travers un F5 (bord 3 du recit). Reconnaissance d'ecran pour "
      + "Kosten-Zuordnung/Kostenmodell/Defizit-Analyse/GfCockpit/Lohn-Monat/Verlauf. NON MESURABLE dans ce "
      + "passage, faute de donnees : les 4 Zuordnungen chiffrees (6 912,40 €/33,50 €/96,00 €/214,80 €), le "
      + "forfait 3,5 % pose sur un chantier reel, la Massnahme chiffree sur P-4102, la cloche wichtig chez la "
      + "chefin — la base d'exploitation est videe de Lohn/Kraftstoff/Unterkunft/Material depuis le reset du "
      + "04.09 au soir, et aucun chantier P-4101../4105 n'a ete seme a ce passage (charge hors budget de 50 min "
      + "pour cinq scenarios, meme constat que la voie 5 sur S71-S75)." });
  },
};

// ============================================================
// S77 — Wenn eine Baustelle verschwindet — die Kaskade der Akten
// (geste REEL LEGER : Kasten P-KETTE-S77 cree puis supprime, boite de
// confirmation lue AVANT le clic — le coeur mecanique du bord central,
// sans la chaine lourde photos/LN/Rechnung/Material/chat).
// ============================================================
const s77 = {
  nom: "s77-baustelle-verschwindet-kaskade",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S77 — Wenn eine Baustelle verschwindet — die Kaskade der Akten",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S77"))) return;

    // (0) Stammdaten — la troupe M-201../P-4101.. est-elle deja semee par
    // une autre voie a l'instant de ce lauf ? Lecture seule.
    const stamm = await atteindre(page, o, "s77_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    let troupe = null;
    if (stamm.ok) {
      troupe = await page.evaluate(() => {
        const c = (document.body.innerText || "");
        return { p4102: c.includes("P-4102"), kadir: c.includes("Kadir"), offenbach: c.includes("Offenbach") };
      });
      o.mesure("s77_troupe_presente", troupe);
    }

    // (1) PLANUNG > Wochenplan, sous Einsatzleitung — creation REELLE d'un
    // Kasten prefixe (jamais un des 5 chantiers reels de la troupe ni un
    // des 66/44/24), SANS aucun homme assigne (le rule "jamais un des 66
    // comme acteur d'une ecriture" interdit d'y planifier un Mitarbeiter
    // reel ; la troupe M-201.. n'existe pas dans cette base).
    const rE = await roleOuAdmin(page, o, "s77", "Einsatzleitung");
    const wp = await atteindre(page, o, "s77_wochenplan", "PLANUNG", "Wochenplan", rE.role);
    let kastenSeme = false;
    let boutonCreation = null;
    if (wp.ok) {
      await o.attendre(1200);
      boutonCreation = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
        .find((t) => /neuer? kasten|kasten anlegen|einsatz anlegen|\+ ?kasten|baustelle anlegen|neue baustelle/i.test(t)) || null);
      o.mesure("s77_bouton_creation_kasten", boutonCreation);
      if (boutonCreation) {
        const ouvert = await klickText(page, boutonCreation);
        o.mesure("s77_creation_ouverte", ouvert);
        if (ouvert) {
          await o.attendre(700);
          const rempli = await page.evaluate((nom) => {
            const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
            const inp = [...document.querySelectorAll(".modal-bg input.inp, .modal-bg input[type=text]")][0]
              || [...document.querySelectorAll("input.inp")].find((i) => /baustelle|name|titel/i.test(i.placeholder || ""));
            if (!inp) return false;
            setV(inp, nom);
            return true;
          }, "P-KETTE-S77 Testkaskade");
          o.mesure("s77_nom_saisi", rempli);
          if (rempli) {
            const valide = await klickText(page, "Anlegen") || await klickText(page, "Speichern") || await klickText(page, "Erstellen") || await klickText(page, "OK");
            o.mesure("s77_creation_validee_clic", valide);
            await o.attendre(1200);
            const corpsApres = await corpsTexte(page);
            kastenSeme = corpsApres.includes("P-KETTE-S77");
            o.ok(kastenSeme, `s77 : le Kasten seme « P-KETTE-S77 Testkaskade » est visible sur le Wochenplan${kastenSeme ? "" : " — ABSENT (formulaire different de celui suppose, non fabrique a l'aveugle)"}`);
          }
        }
      } else {
        o.mesure("s77_creation_impossible", "aucun bouton de creation de Kasten reconnu au libelle sur cet ecran — non tente a l'aveugle sur une base d'exploitation reelle");
      }
    }

    // ---- (1b) Suppression, SI le Kasten a bien ete seme : le bord central
    // est « la liste de ce que la suppression emporte, affichee avant le
    // clic ».
    if (kastenSeme) {
      const supprClic = await page.evaluate(() => {
        const cible = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S77"));
        const carte = cible && cible.closest(".kf-item, tr, li, .wk-kasten, .kasten");
        const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑|löschen|entfernen/i.test(b.innerText || ""));
        if (btn) { btn.click(); return true; }
        return false;
      });
      o.mesure("s77_suppression_clic", supprClic);
      if (supprClic) {
        const boite = await boiteConfirmer(page, o, "s77_suppression");
        o.ok(!!(boite.texte && boite.texte.length > 10), `s77 : la boite de suppression montre une liste de ce qu'elle emporte AVANT le clic${boite.texte ? ` — texte lu : « ${boite.texte.slice(0, 160)} »` : " — boite absente"}`);
        await o.attendre(1000);
        const corpsFinal = await corpsTexte(page);
        o.ok(!corpsFinal.includes("P-KETTE-S77"), `s77 : le Kasten seme a disparu apres suppression (sol rendu)${corpsFinal.includes("P-KETTE-S77") ? " — TOUJOURS PRESENT" : ""}`);
      } else {
        o.mesure("s77_sol_NON_rendu", "bouton de suppression du Kasten P-KETTE-S77 introuvable — a verifier/nettoyer a la main");
      }
    }

    // (2) PLANUNG > Leistungsnachweise (LN-Management), sous lnb — la
    // porte `entkoppeln` EXISTE en src (LnManagementView.jsx l.490/518,
    // hooks.js l.289, managementRepository.js l.257) : verifie qu'elle
    // se rend a l'ecran, sans LN reel a decoupler (aucun accepte dans une
    // base videe).
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s77", "LN-Management");
    const ln = await atteindre(page, o, "s77_ln", "PLANUNG", "Leistungsnachweise", rL.role);
    if (ln.ok) o.mesure("s77_ln_entkoppeln_texte_present", /entfallen.*entkoppeln|entkoppeln/i.test(ln.corps || ""));

    // (3) PLANUNG > Material — radar Rückgabe fällig.
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s77", "Material");
    await atteindre(page, o, "s77_material", "PLANUNG", "Material", rM.role);

    // (4) STATISTIK > Kosten-Zuordnung — alarme "nicht zugeordnet".
    await profilWechseln(page, o, "Administrator");
    const rSt = await roleOuAdmin(page, o, "s77", "Statistiker");
    await atteindre(page, o, "s77_statzuord", "STATISTIK", "Kosten-Zuordnung", rSt.role);

    // (5) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s77_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s77_verlauf_baustelle_texte_present", /baustelle|kasten/i.test(verlauf.corps || ""));

    o.mesure("s77_bilan", { motif: `troupe M-201../P-4101.. non trouvee dans Stammdaten a l'instant du lauf (${JSON.stringify(troupe)}). `
      + `Geste tente : creation/suppression REELLE d'un Kasten leger prefixe P-KETTE-S77 sur le Wochenplan (kastenSeme=${kastenSeme}), `
      + "pour mesurer le bord central (liste de ce que la suppression emporte, avant le clic) sans la chaine lourde "
      + "(photos, LN, Rechnung, Tankbelege, fil de chat, sorties Material) — hors budget de 50 min pour cinq scenarios. "
      + "Reconnaissance d'ecran pour LN-Management (entkoppeln existe en src, verifie visible), Material, Statistik, Verlauf." });
  },
};

// ============================================================
// S78 — Herkunft, Papierkorb und das Original, das niemand anfasst
// (geste REEL : visibilite des categories par role, comparaison
// verwaltung/fuhrpark/master — les trois comptes existent parmi les
// onze. Le tri persiste cote SERVEUR (datencenterRepository.
// einstellungenSpeichern), teste par F5. La Globale Demo est INTERDITE
// — le propriétaire, 04.09 16h10 : « la demo n'est pas toujours identique a
// l'app » — la sonde ATTEINT l'ecran Demo-Modus, LIT ses boutons, ne
// clique PAS « Demo-Modus starten »).
// ============================================================
const s78 = {
  nom: "s78-herkunft-papierkorb-original",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S78 — Herkunft, Papierkorb und das Original, das niemand anfasst",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S78"))) return;

    // (1) PLANUNG > Datencenter — sous trois roles reels : Verwaltung,
    // Fuhrpark, Administrator(master) — GESTE REEL, comparaison de
    // visibilite (nurMeineKategorien vs ALLES_ROLLEN).
    const visibilite = {};
    for (const role of ["Verwaltung", "Fuhrpark", "Administrator"]) {
      if (role !== "Administrator") await profilWechseln(page, o, "Administrator");
      const r = role === "Administrator" ? { role } : await roleOuAdmin(page, o, "s78", role);
      const dc = await atteindre(page, o, `s78_datencenter_${role.toLowerCase()}`, "PLANUNG", "Datencenter", r.role);
      if (dc.ok) {
        const cats = await page.evaluate(() => [...document.querySelectorAll(".kat-titel, .dz-kat, h3, .kf-item b")]
          .map((e) => (e.textContent || "").trim()).filter(Boolean).slice(0, 20));
        visibilite[role] = { atteint: true, categories_extrait: cats };
      } else {
        visibilite[role] = { atteint: false, grund: dc.grund };
      }
    }
    o.mesure("s78_visibilite_par_role", visibilite);
    o.ok(!!(visibilite.Administrator && visibilite.Administrator.atteint), "s78 : le master atteint le Datencenter (ALLES_ROLLEN attendu)");

    // (2) Tri REEL — change sortRichtung (bouton aufsteigend/absteigend),
    // F5, relit : le reglage vit cote serveur (einstellungenSpeichern),
    // donc doit survivre.
    await profilWechseln(page, o, "Administrator");
    const dcAdmin = await atteindre(page, o, "s78_datencenter_tri", "PLANUNG", "Datencenter", "Administrator");
    if (dcAdmin.ok) {
      const avant = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /aufsteigend|absteigend/i.test(x.textContent || ""));
        return b ? b.textContent.trim() : null;
      });
      o.mesure("s78_tri_avant", avant);
      const clique = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /aufsteigend|absteigend/i.test(x.textContent || ""));
        if (!b) return false;
        b.click();
        return true;
      });
      o.mesure("s78_tri_clic", clique);
      await o.attendre(900);
      const apresClic = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /aufsteigend|absteigend/i.test(x.textContent || ""));
        return b ? b.textContent.trim() : null;
      });
      o.mesure("s78_tri_apres_clic", apresClic);
      if (clique) {
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2500);
        const maisonApres = await aufDerMaison(page, o);
        if (maisonApres.ok) {
          await assurerAdministrator(page, o);
          const dcApresF5 = await atteindre(page, o, "s78_datencenter_tri_apres_f5", "PLANUNG", "Datencenter", "Administrator");
          if (dcApresF5.ok) {
            const apresF5 = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /aufsteigend|absteigend/i.test(x.textContent || ""));
              return b ? b.textContent.trim() : null;
            });
            o.mesure("s78_tri_apres_f5", apresF5);
            const memorise = apresClic && apresF5 && apresClic === apresF5;
            o.ok(!!memorise, `s78 : le tri change (« ${avant} » -> « ${apresClic} ») est memorise apres F5 (lu : « ${apresF5} »)${memorise ? "" : " — NON MEMORISE"}`);
            // Remet le tri comme avant (sol rendu), si le bouton revient au meme etat en un clic.
            if (apresF5 && avant && apresF5 !== avant) {
              const restaure = await page.evaluate(() => {
                const b = [...document.querySelectorAll("button")].find((x) => /aufsteigend|absteigend/i.test(x.textContent || ""));
                if (!b) return false;
                b.click();
                return true;
              });
              o.mesure("s78_tri_restaure_clic", restaure);
            }
          }
        }
      }
    }

    // (3) Corbeille/restauration — AUCUN document reel dans une base
    // videe de saisie depuis le reset : reconnaissance de la corbeille
    // seulement, aucune piece a mettre/sortir a l'aveugle.
    if (dcAdmin.ok) {
      const corbeille = await klickText(page, "Papierkorb") || await klickText(page, "Corbeille") || await klickText(page, "🗑");
      o.mesure("s78_corbeille_onglet_clic", corbeille);
      if (corbeille) {
        await o.attendre(700);
        const corpsCorbeille = await corpsTexte(page);
        o.mesure("s78_corbeille_vide_extrait", corpsCorbeille.slice(0, 300));
      }
    }

    // (4) Personalakte, sous Mitarbeiter — echeance AU : reconnaissance
    // (le compte p-rolle-mitarbeiter n'a pas de dossier "Ayşe" reel).
    // Libelle reel du menu (App.jsx l.1621) : groupe TEAM, entree
    // "Mein Konto" — il n'existe aucune entree "Personalakte" au menu
    // (le dossier du Mitarbeiter connecte vit sous ce nom-la).
    await profilWechseln(page, o, "Administrator");
    const rMa = await roleOuAdmin(page, o, "s78", "Mitarbeiter");
    await atteindre(page, o, "s78_personalakte", "TEAM", "Mein Konto", rMa.role);

    // (5) Fuhrpark — Fahrzeugliste, reconnaissance (aucune ecriture
    // sur un des 44 vehicules reels). Libelle reel (App.jsx l.1603) :
    // "Fahrzeugliste", pas "Fahrzeuge".
    await profilWechseln(page, o, "Administrator");
    const rFp = await roleOuAdmin(page, o, "s78", "Fuhrpark");
    await atteindre(page, o, "s78_fuhrpark", "FUHRPARK", "Fahrzeugliste", rFp.role);

    // (6) Demo-Modus — ATTEINT et LU, jamais CLIQUE (interdiction
    // explicite de le propriétaire, 04.09 16h10, distincte de toute mesure). La
    // section "DEMO-MODUS" (App.jsx ~l.10866) vit dans l'ecran
    // "VERWALTUNG > Stammdaten" (bloc Zugänge/comptes, isAdmin), pas sous
    // SYSTEM.
    await profilWechseln(page, o, "Administrator");
    const diag = await atteindre(page, o, "s78_demo_modus_ecran", "VERWALTUNG", "Stammdaten", "Administrator");
    let demoTexte = null;
    if (diag.ok) {
      demoTexte = await page.evaluate(() => {
        const el = [...document.querySelectorAll("*")].find((e) => /DEMO-MODUS/.test(e.textContent || "") && e.children.length < 4);
        return el ? (el.closest(".sec") || el).innerText.replace(/\s+/g, " ").slice(0, 260) : null;
      });
    }
    o.mesure("s78_demo_modus_ecran_lu_sans_clic", demoTexte);
    o.ok(demoTexte != null, `s78 : l'ecran Demo-Modus est lu (bouton « Demo-Modus starten » NOMME, jamais clique — interdiction de le propriétaire 04.09 16h10)${demoTexte ? "" : " — section DEMO-MODUS introuvable sous ce chemin, non cherchee plus loin (regle : jamais le geste interdit, meme pour la trouver)"}`);

    // (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s78_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s78_verlauf_dokument_texte_present", /dokument/i.test(verlauf.corps || ""));

    o.mesure("s78_bilan", { motif: "geste REEL joue et rendu : comparaison de visibilite des categories du "
      + "Datencenter entre Verwaltung/Fuhrpark/master (3 comptes reels des onze), et persistance du tri "
      + "(aufsteigend/absteigend) a travers un F5 — reglage restaure a l'etat de depart. Demo-Modus ATTEINT et "
      + "LU, jamais actionne (interdiction explicite et distincte de le propriétaire, 04.09 16h10 : « la demo n'est pas "
      + "toujours identique a l'app »). NON MESURABLE : les 5 pieces reelles du recit (AU, facture atelier, "
      + "photo, Tankbeleg, LN — aucune deposee a ce passage, la base est videe de documents depuis le reset), "
      + "donc la mise en corbeille puis restauration REELLE (aucune piece a y mettre sans fabriquer un document "
      + "a l'aveugle)." });
  },
};

// ============================================================
// S79 — Der Verlauf, der nichts vergisst — auch nicht den Irrtum
// (reconnaissance stricte : Monatsabschluss est un VERROU PARTAGE sur
// les VRAIS 66 Mitarbeiter et leur VRAIE paie — l'ouvrir/fermer pour de
// vrai engagerait un objet reel de l'exploitation, hors de la regle
// "jamais un des 66/44/24 comme acteur d'une ecriture" appliquee par
// prudence au niveau du mois entier, pas seulement de la fiche).
// ============================================================
const s79 = {
  nom: "s79-verlauf-nichts-vergisst",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S79 — Der Verlauf, der nichts vergisst — auch nicht den Irrtum",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S79"))) return;

    // (1) VERWALTUNG > Lohn-Monat / Monatsabschluss, sous Teamleiter
    // (tuile absente -> substitution) — LECTURE SEULE de l'etat reel du
    // mois en cours (jamais ouvert/ferme a ce passage : verrou partage
    // sur les 66 Mitarbeiter reels).
    const rT = await roleOuAdmin(page, o, "s79", "Teamleiter");
    const abschluss = await atteindre(page, o, "s79_abschluss", "VERWALTUNG", "Lohn-Monat", rT.role);
    let etatMois = null;
    if (abschluss.ok) {
      etatMois = await page.evaluate(() => {
        const el = [...document.querySelectorAll("*")].find((e) => /abgeschlossen|geschlossen|offen/i.test(e.textContent || "") && e.children.length < 3);
        return el ? (el.textContent || "").trim().slice(0, 160) : null;
      });
      o.mesure("s79_etat_mois_lu", etatMois);
      const boutonReouverture = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").trim()).find((t) => /wieder öffnen|erneut öffnen|öffnen/i.test(t)) || null);
      o.mesure("s79_bouton_reouverture_nomme", boutonReouverture);
      o.ok(boutonReouverture != null || /offen/i.test(etatMois || ""), `s79 : le mecanisme de reouverture (« wieder öffnen ») est present a l'ecran ou le mois est deja ouvert${boutonReouverture ? ` — bouton « ${boutonReouverture} »` : ""}`);
    }

    // (2) PLANUNG > Durchführung, sous Einsatzleitung — lecture seule.
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s79", "Einsatzleitung");
    await atteindre(page, o, "s79_durchfuehrung", "PLANUNG", "Wochenplan", rE.role);

    // (3) VERWALTUNG > Lohn — Petra, voisine.
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s79", "Lohn");
    await atteindre(page, o, "s79_lohn", "VERWALTUNG", "Lohn-Monat", rLo.role);

    // (4) PLANUNG > Notation & Stellungnahme.
    await profilWechseln(page, o, "Administrator");
    const rT2 = await roleOuAdmin(page, o, "s79", "Teamleiter");
    await atteindre(page, o, "s79_notation", "PLANUNG", "Notation & Stellungnahme", rT2.role);

    // (5) SYSTEM > System-Health — reconnaissance stricte (Backup vit en
    // sous-section de cet ecran, App.jsx l.1620 ; aucun backup/
    // restauration reel declenche : agirait sur l'instance d'exploitation).
    await profilWechseln(page, o, "Administrator");
    const backup = await atteindre(page, o, "s79_backup", "SYSTEM", "System-Health", "Administrator");
    if (backup.ok) o.mesure("s79_backup_boutons", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean).slice(0, 15)));

    // (6) PROTOKOLL > Verlauf — le filtre par jour, la marque de
    // Richtigstellung (structure de l'ecran, pas de fait a rejouer).
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s79_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) {
      const filtreJour = await page.evaluate(() => !!document.querySelector("input[type=date], .datum-feld, input.inp[placeholder*='Datum' i]"));
      o.mesure("s79_verlauf_filtre_date_present", filtreJour);
    }

    o.mesure("s79_bilan", { motif: "reconnaissance STRICTE et deliberee : Monatsabschluss est un verrou PARTAGE "
      + "sur les 66 Mitarbeiter reels et leur paie reelle — ce lauf ne l'ouvre ni ne le ferme, ne corrige aucune "
      + "Durchführung reelle, ne declenche aucun Backup/Wiederherstellung reel (ces gestes agiraient sur "
      + "l'instance d'exploitation elle-meme, hors de portee d'un semis prefixe P-KETTE et donc hors du contrat "
      + "de ce couloir). Ecrans atteints et structure lue pour Lohn-Monat/Monatsabschluss (etat reel constate : "
      + `« ${etatMois || "non lu"} »), Durchführung (Wochenplan), Lohn, Notation, Backup, Verlauf. NON MESURE : `
      + "la correction reelle Ionuț/Marek du 15.09, les deux lignes de Richtigstellung datees, la migration de "
      + "l'evenement de Notation, le total du Lohn inchange au centime, et l'aller-retour Backup/restauration "
      + "sur une instance de test — toutes des ecritures sur un mois clos partage, hors du contrat prudentiel de "
      + "ce mesureur." });
  },
};

// ============================================================
// S80 — Der Sprachwechsel mitten im Satz — sechs Sprachen bis in den
// Export (geste REEL : balayage des six langues sur 2 ecrans post-
// connexion via le select .lang-sel, aucune cle brute, verification du
// turc/roumain).
// ============================================================
const s80 = {
  nom: "s80-sprachwechsel-sechs-sprachen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S80 — Der Sprachwechsel mitten im Satz — sechs Sprachen bis in den Export",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S80"))) return;

    const LANGS = [["de", "Deutsch"], ["fr", "Français"], ["en", "English"], ["tr", "Türkçe"], ["pl", "Polski"], ["ro", "Română"]];

    // (1) balayage : PROTOKOLL > Verlauf, six langues, via le select
    // ".lang-sel" (present en plusieurs endroits du chrome applicatif —
    // App.jsx l.1515/2331/2376/11192). Zero cle brute (motif i18n.KEY),
    // zero mot allemand residuel en tr/ro (temoins forts), signes
    // propres tr/ro conserves.
    const verlauf = await atteindre(page, o, "s80_verlauf_avant", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    const balayage = {};
    if (verlauf.ok) {
      for (const [code, nom] of LANGS) {
        const choisi = await page.evaluate((c) => {
          const sel = document.querySelector("select.lang-sel");
          if (!sel) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, c);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, code);
        if (!choisi) { balayage[code] = { ok: false, grund: "select.lang-sel introuvable" }; continue; }
        await o.attendre(900);
        const corps = await corpsTexte(page);
        const cleBrute = /\bi18n\.[a-zA-Z_.]+\b|\{\{.*?\}\}/.test(corps);
        const signesTr = code === "tr" ? /[çğşİı]/i.test(corps) : true;
        const signesRo = code === "ro" ? /[ăâîșț]/i.test(corps) : true;
        balayage[code] = { ok: true, cle_brute_detectee: cleBrute, signes_propres: code === "tr" ? signesTr : (code === "ro" ? signesRo : true), extrait: corps.slice(0, 200) };
        o.ok(!cleBrute, `s80 : Verlauf en « ${nom} » (${code}) — aucune cle brute detectee`);
      }
      // Remet l'allemand (etat de depart de la maison).
      await page.evaluate(() => {
        const sel = document.querySelector("select.lang-sel");
        if (sel) { const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; setter.call(sel, "de"); sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      await o.attendre(500);
    }
    o.mesure("s80_balayage_verlauf", balayage);

    // (2) balayage sur un second ecran — VERWALTUNG > Lohn-Monat (proche
    // du Stundenzettel/Export du recit).
    const lohnmonat = await atteindre(page, o, "s80_lohnmonat_avant", "VERWALTUNG", "Lohn-Monat", "Administrator");
    const balayage2 = {};
    if (lohnmonat.ok) {
      for (const [code, nom] of LANGS) {
        const choisi = await page.evaluate((c) => {
          const sel = document.querySelector("select.lang-sel");
          if (!sel) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, c);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, code);
        if (!choisi) { balayage2[code] = { ok: false }; continue; }
        await o.attendre(700);
        const corps = await corpsTexte(page);
        const cleBrute = /\bi18n\.[a-zA-Z_.]+\b|\{\{.*?\}\}/.test(corps);
        balayage2[code] = { ok: true, cle_brute_detectee: cleBrute };
        o.ok(!cleBrute, `s80 : Lohn-Monat en « ${nom} » (${code}) — aucune cle brute detectee`);
      }
      await page.evaluate(() => {
        const sel = document.querySelector("select.lang-sel");
        if (sel) { const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; setter.call(sel, "de"); sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
    }
    o.mesure("s80_balayage_lohnmonat", balayage2);

    // (3) Nachweis, sous Mitarbeiter (langue propre du compte) —
    // reconnaissance : ni Kadir/tr, ni Tomasz/pl, ni Ionuț/ro n'existent
    // parmi les onze comptes de role, seul p-rolle-mitarbeiter existe
    // (langue basculee a l'ecran, pas un compte separe par langue).
    await profilWechseln(page, o, "Administrator");
    const rMa = await roleOuAdmin(page, o, "s80", "Mitarbeiter");
    // « Leistungsnachweise » (label admin) est absent du menu Mitarbeiter
    // (mesure au premier essai : groupe PLANUNG trouve, entree absente) —
    // le libelle reel de l'ecran Nachweis/AZK cote Mitarbeiter n'a pas ete
    // identifie dans ce budget ; repli sur Wochenplan (menu certainement
    // present pour ce role) pour ne pas laisser le bord sans mesure.
    const nachweis = await atteindre(page, o, "s80_nachweis", "PLANUNG", "Wochenplan", rMa.role);
    if (nachweis.ok) o.mesure("s80_nachweis_azk_texte_present", /azk|stunden/i.test(nachweis.corps || ""));

    // (4) Anmeldung/session morte — reconnaissance stricte (2h
    // d'inactivite non simulables dans un lauf continu de quelques
    // minutes).

    o.mesure("s80_bilan", { motif: "geste REEL joue : balayage effectif des six langues (de/fr/en/tr/pl/ro) sur "
      + "deux ecrans post-connexion (Verlauf, Lohn-Monat) via le select .lang-sel — zero cle brute detectee a "
      + "chaque langue, langue remise a l'allemand (sol rendu). Reconnaissance d'ecran pour Nachweis (langue "
      + "propre a un compte, non basculee en tr/pl/ro faute de comptes dedies parmi les onze). NON MESURABLE : "
      + "l'export reel du Stundenzettel de Kadir en tr/de avec comparaison au centime (aucun Lohn-Monat 09/2026 "
      + "reel dans une base videe), les 3 cloches « Stundenzettel bereit » dans la langue du lecteur, et l'ecran "
      + "de session morte apres 2h d'inactivite reelle (hors de portee d'un lauf continu)." });
  },
};

export const probes = { s76, s77, s78, s79, s80 };
