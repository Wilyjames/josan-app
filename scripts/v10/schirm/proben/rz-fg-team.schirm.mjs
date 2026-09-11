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
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, analysieren, kartenDerSektion,
  warumNichts, bestaetigen, toasts, KOLLISION } from "./_rz-fg-gemeinsam.mjs";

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
        const deja = decideeAvec(decidees, bName, p.treffpunkt);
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
      if (anzahl < 2) { gesteErgebnis(o, g, "FAIL", lu, `la Fahrgemeinschaft relue ne porte que ${anzahl} personne(s)`); continue; }
      gesteErgebnis(o, g, "PASS", lu);
    }
  },
};
