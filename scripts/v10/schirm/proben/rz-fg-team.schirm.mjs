// ============================================================
//  VT2609 · RECETTE rz-fg-team — famille fg-team, profil fahrgemeinschaft.
//
//  LE GESTE : pour une Baustelle et un jour, lancer l'analyse (§6), lire la
//  proposition qui réunit l'équipage nommé par le Drehbuch, la CONFIRMER avec
//  un Treffpunkt qui remplace les adresses privées (§12), puis la RELIRE après
//  rechargement de la page.
//
//  params : { baustelle:"B02", uhrzeit:"06:00", fahrer:"m09",
//             kennzeichen:"MA-VT 2602", mitfahrer:["m06"],
//             treffpunkt:"Sammelplatz VT2609 Mannheim", melder:null|"m15" }
//
//  CE QUI EST LU AVANT D'ÊTRE ÉCRIT (FgVorschlaege.jsx, logic.js#fgAnalyse) :
//   · le sélecteur ne propose que les Baustellen qui réunissent au moins DEUX
//     hommes ce jour-là (`baustellenMitBedarf`). Une Baustelle absente veut
//     dire que le PLAN du jour n'est pas posé — c'est un préalable, pas un
//     défaut du module : verdict BLOCKED, avec la liste réellement offerte ;
//   · `bestaetigen` refuse une proposition « Simulation » (§4 : elle contient
//     des Schichten non confirmées) et une proposition périmée
//     (`fgAktualitaet`) : les deux se disent, le bouton est alors désactivé ou
//     le refus arrive en toast ;
//   · une fois confirmée, la FG quitte la file des propositions et paraît dans
//     la section « ✓ » du jour. Un rejeu ne retrouve donc PLUS de proposition :
//     la recette commence par là, et rend PASS si la FG du geste y est déjà,
//     avec son Treffpunkt. Sans cette lecture d'abord, un rejeu fabriquerait
//     un BLOCKED sur un fait parfaitement posé.
//
//  LA RELECTURE EST FAITE APRÈS RECHARGEMENT, pour tous les gestes d'un coup :
//  un écran qui garde son état en mémoire n'a rien prouvé du magasin.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { frageMitGrund } from "./rz-frei-f1-gemeinsam.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, analysieren, kartenDerSektion,
  warumNichts, bestaetigen, toasts, KOLLISION } from "./_rz-fg-gemeinsam.mjs";


/** ============================================================
 *  REMETTRE EN SERVICE UNE FAHRGEMEINSCHAFT LAISSEE EN « ANDERUNG ERFORDERLICH ».
 *
 *  13.09.2026. L'app leve ce statut quand le plan a bouge sous une
 *  Fahrgemeinschaft deja confirmee (fgAktualitaet, logic.js:1045) — un homme
 *  qui n'est plus planifie, un vehicule immobilise, un permis perime. Dans cet
 *  etat la carte n'est plus verte, et l'ecran des Mitarbeiter ne la montre
 *  plus : les pas aval deviennent rouges sans qu'aucun d'eux soit en cause.
 *
 *  L'app offre sa propre porte : « ↺ wieder aktivieren » (« die Regeln 9/10
 *  werden neu geprueft »). On l'emprunte, et on juge sur l'EFFET — la puce
 *  est-elle redevenue verte — jamais sur le clic. Si la reactivation echoue,
 *  c'est que les regles 9/10 refusent encore : le rouge qui suit dira quoi.
 *
 *  Rend { versucht:false } quand il n'y a rien a reactiver : ce geste ne doit
 *  jamais s'inventer une raison d'ecrire.
 *  ============================================================ */
async function wiederAktivieren(page, bName, treffpunkt) {
  const etat = await page.evaluate(({ bName, treffpunkt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
    if (!sec) return { versucht: false, grund: "aucune section decidee a l'ecran" };
    const c = [...sec.querySelectorAll(".uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(bName) && n(x.innerText).includes(treffpunkt));
    if (!c) return { versucht: false, grund: "aucune carte de ce chantier avec ce Treffpunkt" };
    const chips = [...c.querySelectorAll(".uk-kopf .wchip")].map((x) => ({ klasse: String(x.className || ""), text: n(x.innerText) }));
    if (chips.some((x) => /\bgreen\b/.test(x.klasse))) return { versucht: false, grund: "la carte est deja verte", chips };
    const b = [...c.querySelectorAll(".uk-akt button")].find((x) => /^↺/.test(n(x.innerText)) && !x.disabled);
    if (!b) return { versucht: false, grund: "la carte n'offre pas de remise en service", chips,
      boutons: [...c.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText)) };
    const choisi = { text: n(b.innerText), title: n(b.getAttribute("title")) };
    b.click();
    return { versucht: true, avant: chips, choisi };
  }, { bName, treffpunkt });
  if (!etat.versucht) return etat;

  // ============================================================
  //  CE BOUTON OUVRE UNE QUESTION, IL N'AGIT PAS.
  //
  //  `↺ wieder aktivieren` appelle mitGrund("Wieder aktivieren — warum?
  //  (Pflicht)") : une boite a motif OBLIGATOIRE (FgVorschlaege.jsx l.444-451).
  //  La premiere version de ce helper cliquait et s'arretait la. La boite
  //  restait ouverte, rien ne partait, la puce restait ambre — et le verdict
  //  accusait « les regles 9/10 refusent encore », c'est a dire l'application,
  //  pour une question que personne n'avait fermee. C'est la forme de faux
  //  rouge que cette maison a deja nommee : un geste arrete sur une boite de
  //  dialogue ne rend ni erreur ni compte.
  // ============================================================
  const motif = await frageMitGrund(page,
    "Remise en service apres verification du plan : les Schichten de ce jour sont posees, l'equipage peut rouler.");
  if (!motif.ok) return { ...etat, ok: false, grund: `la boite de motif de la remise en service n'a pas ete remplie — ${motif.grund}` };

  // L'EFFET : la puce redevient-elle verte ?
  for (let essai = 0; essai < 30; essai++) {
    await warten(500);
    const cartes = await kartenDerSektion(page, "✓");
    const c = decideeAvec(cartes, bName, treffpunkt);
    if (c && (c.chips || []).some((x) => /\bgreen\b/.test(x.klasse))) return { ...etat, ok: true, essais: essai + 1, apres: c.chips };
  }
  const cartes = await kartenDerSektion(page, "✓");
  const c = decideeAvec(cartes, bName, treffpunkt);
  return { ...etat, ok: false, apres: c ? c.chips : null,
    grund: "la puce n'est pas redevenue verte 15 s apres la remise en service — les regles 9/10 refusent encore" };
}


/** Session du compte dédié (coquille side-nav) — sans forcer un rôle
 *  « Administrator » que ce compte ne porte pas. */
async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

async function surLEcran(page, o) {
  // 11.09.2026 (LAUF 2) — LE MENU N'EST PAS LÀ AU PREMIER REGARD APRÈS UN
  // RECHARGEMENT. `naviZu` rendait « entrée Fahrgemeinschaft absente du groupe
  // UNTERKUNFT & FAHRTEN » alors que la barre latérale se dessinait encore : quatre
  // équipages parfaitement posés (B06 Nürnberg, 27.09) sont restés BLOCKED faute
  // d'avoir pu être relus. On laisse au menu le temps d'arriver (trois essais,
  // quinze secondes) avant de dire qu'il manque.
  let nav = null;
  for (let essai = 0; essai < 3; essai++) {
    nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    if (nav.ok) break;
    await warten(5000);
  }
  if (!nav.ok) return nav;
  await warten(1200);
  await segmentZu(page, "🎯");
  return nav;
}

/** La carte de la section « ✓ » qui porte ce Treffpunkt et ce chantier. */
const decideeAvec = (karten, bName, treffpunkt) => (karten || []).find((k) =>
  k.name.includes(bName) && k.texte.includes(treffpunkt));

export const probe = {
  nom: "rz-fg-team",
  braucht: "sitzung",
  origine: "VT2609 · famille fg-team (Drehbuch, profil fahrgemeinschaft) — FgVorschlaege.jsx",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!gesten.length) return;
    // 11.09.2026 — l'ouverture aussi peut tomber (rechargement de l'app en
    // cours de `goto`). Un geste sans verdict n'apprend rien : on réessaie une
    // fois, puis on dit BLOCKED avec la vraie cause.
    let vivant = false, ouverture = "";
    for (let essai = 0; essai < 2 && !vivant; essai++) {
      try { vivant = await connecte(page, o); }
      catch (e) { ouverture = String((e && e.message) || e).slice(0, 160); await warten(2500); }
    }
    if (!vivant) {
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `session absente : le profil Chrome fahrgemeinschaft n'est plus connecté${ouverture ? " (" + ouverture + ")" : ""} — node scripts/v10/oeil/vt2609-profile.mjs --nur fahrgemeinschaft`);
      return;
    }
    const nav = await surLEcran(page, o);
    o.ok(nav.ok, `écran Fahrgemeinschaft atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", { nav }, `écran Fahrgemeinschaft non atteint : ${nav.grund || nav.aktiv}`);
      return;
    }

    //  ---- pas ① : poser (ou reconnaître) chaque équipage ----
    const zwischen = new Map();     // id du geste → ce qu'on a mesuré en posant
    for (const g of gesten) {
      const p = g.params || {};
      const bName = baustelleName(p.baustelle);
      const namen = [p.fahrer, ...(p.mitfahrer || [])].map(maName);
      const etat = { baustelle: bName, erwartet: namen, treffpunkt: p.treffpunkt };
      try {
        await tagSetzen(page, g.tag);
        await segmentZu(page, "🎯");
        // (a) déjà décidée ? (rejeu, ou la campagne est repassée par là)
        let decidees = await kartenDerSektion(page, "✓");
        // ============================================================
        //  13.09.2026 — « DÉJÀ DÉCIDÉE » NE VEUT PAS DIRE « BIEN DÉCIDÉE ».
        //
        //  Ce court-circuit acceptait n'importe quelle carte confirmée portant
        //  le bon chantier et le bon Treffpunkt, sans jamais regarder QUI est
        //  dedans. Le 07.10, l'équipage de Mannheim avait été formé le 11.09 à
        //  14 h 42, dix minutes après que l'app eut refusé la Schicht de M06 :
        //  il s'est donc formé À DEUX. Chaque rejeu retombait sur cette carte,
        //  la déclarait déjà faite, et le trou se reconduisait tout seul.
        //
        //  L'équipage incomplet est désormais MESURÉ ici, et rendu ROUGE à la
        //  relecture plus bas. On ne tente plus de le réparer tout seul : voir
        //  juste en dessous ce que cette tentative a coûté.
        // ============================================================
        const deja = decideeAvec(decidees, bName, p.treffpunkt);
        const erwarteteZahl = 1 + (p.mitfahrer || []).length;
        const dejaZahl = deja ? Number(((deja.chips || []).map((c) => c.text).find((t) => /👥/.test(t)) || "").match(/(\d+)/)?.[1] || 0) : 0;
        if (deja && dejaZahl >= erwarteteZahl) { zwischen.set(g.id, { ...etat, wo: "déjà décidée avant ce lauf", karte: deja }); continue; }
        // ============================================================
        //  13.09.2026 — CE QUE J'AI ESSAYE ICI, ET POURQUOI JE L'AI RETIRE.
        //
        //  Premiere idee : quand l'equipage decide est incomplet, reprendre la
        //  confirmation (« ↩ Bestatigung zurucknehmen ») et laisser l'analyse
        //  du jour le reformer. La reprise a parfaitement fonctionne — la carte
        //  porte encore le motif ecrit ce jour-la. Mais l'app fait alors passer
        //  la Fahrgemeinschaft en « Anderung erforderlich », un etat ou elle
        //  n'offre plus que « ↺ wieder aktivieren » et « 🔁 Fahrer wechseln » :
        //  l'analyse ne reprend pas un chantier deja decide, et la recette n'a
        //  aucune porte pour AJOUTER un homme. Resultat : un covoiturage sans
        //  confirmation, que plus personne ne voyait. M09 et M10, verts avant,
        //  sont devenus rouges. Une reparation qu'on ne sait pas mener jusqu'au
        //  bout fait plus de mal qu'un rouge honnete.
        //
        //  Ce qui reste, et qui est l'essentiel : l'equipage incomplet est
        //  MESURE et rendu ROUGE plus bas, au lieu de passer pour vert. Le
        //  monde se repare au pupitre, par les portes de l'app, pas ici.
        //
        //  On garde en revanche la REMISE EN SERVICE : une carte laissee en
        //  « Anderung erforderlich » (par ce lauf-ci, ou par un changement de
        //  plan) se reactive par sa propre porte, sinon plus personne ne la
        //  voit et trois pas sains restent rouges pour rien.
        // ============================================================
        if (deja && dejaZahl < erwarteteZahl) {
          o.mesure(`geste:${g.id}:unvollstaendig`, { gelesen: dejaZahl, erwartet: erwarteteZahl, karte: deja });
        }
        const wiederAktiviert = await wiederAktivieren(page, bName, p.treffpunkt);
        if (wiederAktiviert.versucht) {
          o.mesure(`geste:${g.id}:wieder_aktiviert`, wiederAktiviert);
          decidees = await kartenDerSektion(page, "✓");
        }

        // ============================================================
        //  13.09.2026 — IL N'Y A AUCUNE PORTE POUR COMPLETER UN EQUIPAGE, ET
        //  C'EST UN MANQUE DE L'APPLICATION, PAS DE CETTE RECETTE.
        //
        //  Cherche dans cet ordre, et mesure a l'ecran :
        //   · « ✏ ändern » (FgVorschlaege.jsx l.482-497) ne change QUE le
        //     Treffpunkt et l'heure de depart — ni conducteur ni passagers ;
        //   · « 🔁 Fahrer wechseln » remplace le conducteur, n'ajoute personne ;
        //   · l'analyse ne reprend pas un chantier deja decide ;
        //   · « + Mitfahrer » / « Einsteigen » existe bien, mais sur le segment
        //     « 🚗 Fahrten » et sur l'AUTRE registre. Le depot le dit dans ses
        //     propres termes (repository.js l.1236 : « Le module tient deux
        //     registres ») : `einsteigen` ecrit dans state:fahrgemeinschaft,
        //     tandis qu'un equipage forme par l'analyse vit dans FAHRGN_KEY.
        //     Essaye le 13.09 : le segment Fahrten ne portait qu'une carte,
        //     « + Neue Fahrt · 2026-10-07 ». Les deux listes ne se croisent pas.
        //
        //  Conclusion : quand l'analyse a forme un equipage AVANT qu'un homme
        //  soit planifie, plus rien ne l'y fait entrer. Le geste reste au
        //  pupitre, et le verdict le dit franchement plutot que de bricoler.
        // ============================================================
        const nachAllem = decideeAvec(decidees, bName, p.treffpunkt);
        if (nachAllem) { zwischen.set(g.id, { ...etat, wo: wiederAktiviert.versucht ? "remise en service, puis equipage complete" : "déjà décidée avant ce lauf", karte: nachAllem }); continue; }
        if (deja) { zwischen.set(g.id, { ...etat, wo: "déjà décidée avant ce lauf", karte: deja }); continue; }

        // (b) l'analyse du jour sur CE chantier
        const angeboten = await baustellenAngeboten(page);
        etat.baustellen_angeboten = angeboten.map((x) => x.text);
        if (!angeboten.some((x) => x.text.startsWith(bName))) {
          zwischen.set(g.id, { ...etat, blockiert: `le sélecteur n'offre pas « ${bName} » le ${g.tag} : `
            + (angeboten.length ? "il offre " + angeboten.map((x) => x.text).join(", ") : "aucune Baustelle ne réunit deux hommes ce jour-là")
            + " — les Schichten du jour ne sont pas posées au plan (préalable : famille schicht)" });
          continue;
        }
        const an = await analysieren(page, bName);
        etat.analyse = an;
        // L'analyse qui n'a pas TOURNÉ n'est pas une absence de proposition :
        // sans cette distinction, un bouton encore occupé se lisait « aucun
        // équipage possible » (mesuré le 11.09 sur B04 et B06 du 25.09).
        if (!an.lauf || an.fertig === false) {
          zwischen.set(g.id, { ...etat, blockiert: `l'analyse du ${g.tag} sur ${bName} n'a pas pu être menée à son terme : ${an.grund || "cause inconnue"}` });
          continue;
        }
        const vorschlaege = await kartenDerSektion(page, "🎯");
        etat.vorschlaege = (vorschlaege || []).map((v) => v.texte.slice(0, 200));
        // la carte qui réunit le plus de membres attendus (au moins deux)
        const bewertet = (vorschlaege || []).map((v) => ({ v, treffer: namen.filter((nm) => v.texte.includes(nm)).length }))
          .sort((a, b) => b.treffer - a.treffer);
        const beste = bewertet[0];
        if (!beste || beste.treffer < 2) {
          const warum = await warumNichts(page);
          zwischen.set(g.id, { ...etat, warum, blockiert: `aucune proposition ne réunit ${namen.join(" + ")} sur ${bName} le ${g.tag}`
            + ` (${(vorschlaege || []).length} proposition(s) à l'écran, ${beste ? beste.treffer : 0} membre(s) attendus au mieux)`
            + (warum.vide ? ` — l'écran dit : « ${warum.vide} »` : "")
            + (warum.panel ? ` — non proposés : « ${String(warum.panel).slice(0, 300)} »` : "") });
          continue;
        }
        etat.gewaehlteKarte = beste.v.texte.slice(0, 300);
        etat.mitglieder_gefunden = beste.treffer;

        // (c) confirmer avec le Treffpunkt du geste
        //  11.09.2026 — CE PAS RENDAIT « bestaetigt: true » POUR UN CLIC PERDU.
        //  Il cliquait le premier `.btn-prim` du document et attendait 2,5 s,
        //  sans jamais regarder si le clic était arrivé jusqu'à React ni si la
        //  Fahrgemeinschaft paraissait. `bestaetigen` mesure maintenant les
        //  deux (`klick`, `bewiesen`) et relève les toasts PENDANT l'attente.
        const b = await bestaetigen(page, beste.v.i, { treffpunkt: p.treffpunkt,
          beweis: { name: bName, treffpunkt: p.treffpunkt } });
        etat.bestaetigung = b;
        const t = b.toasts || [];
        etat.toasts = t;
        if (!b.ok) { zwischen.set(g.id, { ...etat, blockiert: `la confirmation ne s'ouvre pas : ${b.grund}` }); continue; }
        if (b.formular === false) { zwischen.set(g.id, { ...etat, blockiert: b.grund }); continue; }
        if (!b.bestaetigt) { zwischen.set(g.id, { ...etat, blockiert: b.grund || "le bouton de validation du formulaire Treffpunkt est absent ou inactif" }); continue; }
        // REZEPTE §6.4 — une collision d'écriture n'est pas un défaut : on
        // recharge, on relit, on rejoue UNE fois.
        if (t.some((x) => KOLLISION.test(x.text))) {
          etat.kollision = true;
          await page.reload({ waitUntil: "networkidle2" });
          await warten(1500);
          await surLEcran(page, o);
          await tagSetzen(page, g.tag);
          const nochmal = await kartenDerSektion(page, "🎯");
          const b2 = (nochmal || []).map((v) => ({ v, treffer: namen.filter((nm) => v.texte.includes(nm)).length })).sort((x, y) => y.treffer - x.treffer)[0];
          if (b2 && b2.treffer >= 2) etat.bestaetigung2 = await bestaetigen(page, b2.v.i, { treffpunkt: p.treffpunkt, beweis: { name: bName, treffpunkt: p.treffpunkt } });
        }
        const fehler = t.find((x) => x.typ === "err");
        if (fehler) { zwischen.set(g.id, { ...etat, blockiert: `l'application refuse la confirmation : « ${fehler.text} »` }); continue; }
        //  UN CLIC QUI N'ARRIVE PAS JUSQU'À REACT N'EST PAS UNE CONFIRMATION.
        //  Le diagnostic le nomme : « react:onClick » absent = le bouton n'a
        //  pas reçu le geste ; « react:threw/rejected » = le geste a été fait
        //  et l'application l'a repoussé (le motif est dans la ligne).
        const klick = (b.klick || []).join(" > ");
        if (!(b.klick || []).includes("react:onClick")) {
          zwischen.set(g.id, { ...etat, blockiert: `le clic de validation n'a pas atteint le gestionnaire de l'application (clic : ${klick || "aucune trace"})` });
          continue;
        }
        //  ET ON N'AVANCE PAS TANT QUE LE FAIT N'EST PAS À L'ÉCRAN. Mesuré le
        //  11.09 : sur staging chargé, une confirmation met parfois plus de
        //  dix secondes à rendre la main (l'écriture, le Vorschlag retiré, les
        //  cloches des trois membres, tout dans la même file). Le geste
        //  SUIVANT — et surtout le rechargement du pas ② — emportait ce qui
        //  n'était pas encore parti : B06 du 26.09, dernier de sa liste, se
        //  perdait ainsi à chaque lauf, avec un clic pourtant arrivé jusqu'à
        //  React et pas un seul toast. `bestaetigen` attend donc la carte « ✓ ».
        zwischen.set(g.id, { ...etat, wo: "confirmée pendant ce lauf", klick_gemessen: klick,
          bewiesen_am_schirm: !!b.bewiesen });
      } catch (e) {
        zwischen.set(g.id, { ...etat, ausnahme: String((e && e.message) || e).slice(0, 200) });
      }
    }

    //  ---- pas ② : RELIRE après rechargement (le magasin, pas la mémoire) ----
    let nachLaden = new Map();
    let relecture = "";
    try {
      await page.reload({ waitUntil: "networkidle2" });
      await warten(2000);
      const nav2 = await surLEcran(page, o);
      o.ok(nav2.ok, `écran Fahrgemeinschaft ré-atteint après rechargement${nav2.ok ? "" : " — " + (nav2.grund || nav2.aktiv)}`);
      // Un écran non ré-atteint n'est pas une Fahrgemeinschaft absente : sans
      // cette distinction, une navigation ratée aurait rendu ROUGE six faits
      // parfaitement posés.
      if (!nav2.ok) relecture = `l'écran Fahrgemeinschaft n'a pas été ré-atteint après le rechargement (${nav2.grund || nav2.aktiv}) — le fait posé n'a pas pu être relu`;
      for (const tag of [...new Set(gesten.map((g) => g.tag))]) {
        await tagSetzen(page, tag);
        await segmentZu(page, "🎯");
        nachLaden.set(tag, await kartenDerSektion(page, "✓"));
      }
    } catch (e) {
      relecture = `relecture après rechargement impossible : ${String((e && e.message) || e).slice(0, 160)}`;
      o.ok(false, relecture);
    }

    //  ---- pas ③ : le verdict de chaque geste ----
    for (const g of gesten) {
      const p = g.params || {};
      const bName = baustelleName(p.baustelle);
      const etat = zwischen.get(g.id) || {};
      const karten = nachLaden.get(g.tag) || [];
      const karte = decideeAvec(karten, bName, p.treffpunkt);
      const lu = { ...etat, nach_neuladen: karte || null,
        entschieden_am_tag: karten.map((k) => `${k.name} | ${(k.chips[0] || {}).text || ""}`) };
      if (etat.ausnahme) { gesteErgebnis(o, g, "FAIL", lu, etat.ausnahme); continue; }
      if (relecture && !karte) { gesteErgebnis(o, g, "BLOCKED", lu, relecture); continue; }
      if (!karte) {
        // Un geste perdu DIT ce qu'on a mesuré du clic : où il est tombé, si
        // l'application l'a pris, ce qu'elle a répondu, et si la carte avait
        // paru avant le rechargement. Sans ces quatre-là, « aucune
        // Fahrgemeinschaft » se cherche dans le magasin, dans les droits et
        // dans la file — trois endroits où elle n'est pas.
        const b = etat.bestaetigung || {};
        const detail = etat.blockiert ? "" : [
          b.klick ? `clic : ${(b.klick || []).join(" > ")}` : "",
          (etat.toasts || []).length ? `toasts : ${(etat.toasts || []).map((t) => t.typ + " « " + t.text + " »").join(" | ")}` : "aucun toast pendant l'attente",
          b.bestaetigt ? (b.bewiesen ? "la carte « ✓ » avait paru avant le rechargement" : "la carte « ✓ » n'avait pas paru avant le rechargement") : "",
          (b.magasin && (b.magasin.warnungen || []).length) ? `magasin : ${b.magasin.warnungen.join(" | ")}` : "",
          (b.magasin && (b.magasin.warteschlange || []).length) ? `file d'écriture : ${b.magasin.warteschlange.join(", ")}` : "",
        ].filter(Boolean).join(" · ");
        gesteErgebnis(o, g, etat.blockiert ? "BLOCKED" : "FAIL", lu,
          etat.blockiert || `après rechargement, aucune Fahrgemeinschaft « ${bName} » du ${g.tag} ne porte le Treffpunkt « ${p.treffpunkt} »${detail ? " — " + detail : ""}`);
        continue;
      }
      // le statut se lit à la COULEUR de la puce, jamais au mot (§langue).
      //  11.09.2026 — UN REJEU NE DOIT PAS RENDRE ROUGE CE QUE LA CAMPAGNE A
      //  VOULU. Quand le Drehbuch nomme un `melder`, le dernier pas de la
      //  famille fait passer l'équipage en « Problem » (§13) : la puce est
      //  alors ROUGE, légitimement. Sans cette exception, rejouer un jour
      //  transformait en FAIL l'exact état que la campagne venait de poser.
      const grune = karte.chips.some((c) => /\bgreen\b/.test(c.klasse));
      const rote = karte.chips.some((c) => /\bred\b/.test(c.klasse));
      const problemErwartet = !!p.melder && rote;
      const personen = karte.chips.map((c) => c.text).find((t) => /👥/.test(t)) || "";
      const anzahl = Number((personen.match(/(\d+)/) || [])[1] || 0);
      const erwartet = 1 + (p.mitfahrer || []).length;
      const treffpunktGelesen = (karte.fakten || []).some((f) => f.includes("📍") && f.includes(p.treffpunkt));
      lu.status_gruen = grune; lu.personen = anzahl; lu.personen_erwartet = erwartet;
      lu.treffpunkt_gelesen = treffpunktGelesen;
      if (problemErwartet) lu.problem_erwartet = `${String(p.melder).toUpperCase()} s'est décommandé : la puce rouge est l'état voulu par le Drehbuch (§13)`;
      if (!grune && !problemErwartet) { gesteErgebnis(o, g, "FAIL", lu, `la Fahrgemeinschaft est relue mais sa puce de statut n'est pas verte (« ${(karte.chips[0] || {}).text || "?"} »)`); continue; }
      if (!treffpunktGelesen) { gesteErgebnis(o, g, "FAIL", lu, `la carte ne relit pas « 📍 Treffpunkt: ${p.treffpunkt} »`); continue; }
      // ============================================================
      //  13.09.2026 — CETTE LIGNE CALCULAIT `erwartet`, L'INSCRIVAIT AU
      //  REGISTRE, ET NE S'EN SERVAIT JAMAIS.
      //
      //  Le seuil était « au moins deux », c'est-à-dire « un équipage, même
      //  amputé ». Mesure sur les quatorze registres : 41 cartes relues, 39
      //  portent exactement l'équipage attendu, 2 sont incomplètes — et ces
      //  deux-là étaient VERTES. Les deux fois, l'homme manquant est M06, que
      //  l'app refusait d'inscrire au plan faute d'un document valide : le
      //  covoiturage s'est donc formé sans lui, et la recette a déclaré la
      //  journée bonne. Un faux vert est pire qu'un rouge : il éteint la
      //  question au lieu de la poser.
      //
      //  On exige désormais l'équipage NOMMÉ par le Drehbuch, et le verdict
      //  dit qui manque — pas seulement combien.
      // ============================================================
      if (anzahl < erwartet) {
        const lus = (karte.fakten || []).filter((f) => /👤|👷/.test(f)).map((f) => f.replace(/^[^A-Za-zÀ-ÿ]*/, "").trim());
        // `namen` vit dans la boucle de POSE ; ici on est dans celle de la
        // RELECTURE, qui ne la voit pas. On la recalcule depuis les memes
        // parametres plutot que de la faire remonter : deux boucles, deux
        // portees, et une variable qui traverse les deux serait un piege de plus.
        const attendus = [p.fahrer, ...(p.mitfahrer || [])].map(maName);
        const manquants = attendus.filter((x) => !(karte.fakten || []).some((f) => f.includes(x)));
        gesteErgebnis(o, g, "FAIL", { ...lu, equipage_lu: lus, manquants },
          `la Fahrgemeinschaft relue ne porte que ${anzahl} personne(s) sur les ${erwartet} du Drehbuch`
          + (manquants.length ? ` — absent(s) : ${manquants.join(", ")}` : "")
          + ` (lu : ${lus.join(" · ") || "rien"})`);
        continue;
      }
      gesteErgebnis(o, g, "PASS", lu);
    }
  },
};
