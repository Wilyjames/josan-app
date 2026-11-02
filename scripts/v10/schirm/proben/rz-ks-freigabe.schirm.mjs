// ============================================================
//  VT2609 · KRAFTSTOFF — la Freigabe du Leitstand (famille ks-freigabe,
//  profil kraftstoff). LeitstandAnfragen.jsx : la carte porte DEUX montants
//  (Vorschlag de l'app, Freigegeben éditable) — on pose ici le montant du
//  MONDE (params.betrag), jamais la proposition de l'app.
//
//  L'Anfrage se retrouve par (Mitarbeiter, Baustelle) — jamais un nr recopié
//  à l'écran (celui-ci n'existe que dans le monde, datensatz.json). Comme la
//  recette du Mitarbeiter, celle-ci évite tout libellé traduit susceptible
//  de varier avec la langue du compte kraftstoff (onglets visés par leur
//  EMOJI, boutons par leur classe — bst-ok/bst-nein, jamais « Annehmen »).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ, schreibungenAbwarten, tagLabelsVon } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

/** Session connectée (rôle kraftstoff : coquille side-nav) — sans forcer un
 *  rôle « Administrator » que ce compte dédié ne porte pas. */
async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

/** Le premier onglet du Leitstand dont le libellé commence par l'EMOJI donné
 *  (jamais son mot traduit). */
// 08.10.2026, audit du lot 5 (LAUF 3) : App.jsx pose AU-DESSUS du Leitstand
// une seconde `.seg2.wide` (`ks-ansicht`) dont le premier bouton est « ⛽
// Leitstand (Anfragen & Belege) ». Le sélecteur `.seg2.wide button` le
// prenait et le volet « ⛽ Anfragen » n'était jamais choisi. On vise l'ancre
// du volet (KraftstoffLeitstand.jsx, `kraftstoff.reiter-anfragen`).
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const anker = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" }[e];
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

// 08.10.2026, audit du lot 5 : la date qui identifie l'Anfrage est celle de
// sa SCHICHT, écrite par `dateLabel` sur DEUX chiffres (« 26.11.26 »). Les
// formes à quatre chiffres de `tagLabelsVon` trouvaient aussi l'en-tête
// `tsLabel(createdAt)` (« 26.11.2026, 07:12 »), c'est-à-dire le jour de
// DÉPÔT : une Anfrage du 28.11 déposée le 26.11 passait pour celle du 26.11.
const schichtLabelsVon = (iso) => tagLabelsVon(iso).filter((t) => !/\d{4}$/.test(t));

// La carte visée (même règle que `carteAnfrage` : du jour et ouverte, sinon
// la seule ouverte) ; ses pièces jointes s'ouvrent quand un bouton d'argent
// est désactivé par `dateiGeprueft` (LeitstandAnfragen.jsx).
const carteCible = `(x) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const l = [...document.querySelectorAll(".kf-item")].filter((c) => n(c.innerText).includes(x.nom) && n(c.innerText).includes(x.baustelle));
  const duTag = l.filter((c) => (x.tagLabels || []).some((t) => n(c.innerText).includes(t)));
  const ouvertes = l.filter((c) => c.querySelector(".bst-ok"));
  return duTag.find((c) => c.querySelector(".bst-ok")) || (ouvertes.length === 1 ? ouvertes[0] : null) || duTag[0] || null;
}`;
const dateienOeffnen = (page, args) => page.evaluate(`(() => { const c = (${carteCible})(${JSON.stringify(args)}); if (!c) return 0;
  const l = [...c.querySelectorAll(".kf-datei button.linkbtn")]; l.forEach((b) => b.click()); return l.length; })()`);
const knopfZustand = (page, args, sel) => page.evaluate(`(() => { const c = (${carteCible})(${JSON.stringify(args)}); const b = c && c.querySelector(${JSON.stringify(sel)});
  return b ? { da: true, aus: !!b.disabled, title: b.getAttribute("title") || "" } : { da: false }; })()`);
// La « Unterkunft-Prüfung » (Wortlaut 269) : quatre réponses, une est
// OBLIGATOIRE avant « Annehmen & senden » quand le contrôle est actif. Le
// Drehbuch ne la nomme pas : la recette ne l'invente pas. Elle la pose
// seulement si le geste la porte (`params.ukPruefung`, une des clés de
// PRUEFUNG_ERGEBNISSE, src/modules/unterkunft/tankgeld.js).
const ukWahl = (page, args, key) => page.evaluate(`(() => { const c = (${carteCible})(${JSON.stringify(args)}); const f = c && c.querySelector(".kf-lt-form fieldset.kf-uk-wahl");
  if (!f) return { da: false };
  const radios = [...f.querySelectorAll("input[type=radio]")];
  const r = { da: true, optionen: radios.map((x) => x.value), gewaehlt: (radios.find((x) => x.checked) || {}).value || null };
  const key = ${JSON.stringify(key || null)};
  if (key && !r.gewaehlt) { const x = radios.find((y) => y.value === key); if (x) { x.click(); r.gewaehlt = key; } }
  return r; })()`);

/** La carte `.kf-item` de l'écran Anfragen qui porte le nom ET la Baustelle.
 *  L'INDEX N'EST JAMAIS MIS EN CACHE D'UN APPEL À L'AUTRE : `leitstandSortiert`
 *  (logic.js) range les Anfragen « eingereicht » en tête — dès qu'UNE carte
 *  bascule en « angenommen » pendant qu'on traite les six du jour, TOUTES les
 *  cartes qui suivent glissent d'un rang. On retrouve donc la carte par son
 *  CONTENU (nom + Baustelle) à CHAQUE geste sur elle, jamais par un index gardé. */
// 11.09.2026 — LAUF 2, jour 3 (nr 21, M14/B06, 400 €) : DEUX cartes OUVERTES du même homme
// sur le même chantier (nr 20 du 24.09, restée ouverte après un gel ; nr 21 du 26.09). La
// recette libérait la première ouverte, nr 20, avec le montant de nr 21. Le fait qui
// distingue deux Anfragen d'un homme sur un chantier est la DATE DE LA SCHICHT que la
// carte porte (« Samstag 26.09.26 » ou « 26/09/26 » selon la langue) : on la préfère,
// ouverte d'abord, puis n'importe quelle ouverte, puis la carte de la date, puis la première.
const carteAnfrage = (page, nom, baustelle, tagLabels = []) => page.evaluate(({ nom, baustelle, tagLabels }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".kf-item")];
  // La carte encore OUVERTE d'abord (voir plus bas : deux cartes peuvent porter
  // le même homme et le même chantier, une close et une à traiter).
  const candidates = cartes.map((c, i) => ({ c, i })).filter(({ c }) => n(c.innerText).includes(nom) && n(c.innerText).includes(baustelle));
  const tagPasst = ({ c }) => (tagLabels || []).some((t) => n(c.innerText).includes(t));
  // 11.09.2026 (LAUF 2) — LA DATE N'EST PLUS UN SIMPLE VOEU. Le repli « n'importe
  // quelle carte ouverte de cet homme sur ce chantier » a libéré des Anfragen qui
  // n'étaient pas celle du geste : nr 10 (26.09, 335 €) posée sur la carte du 24.09
  // (nr 9, 300 € attendus), et c'est la même faute que nr 21 sur nr 20 le 26.09.
  // Deux Anfragen d'un homme sur un chantier ne se distinguent QUE par la date de
  // leur Schicht : sans elle, on ne traite rien et on rend BLOCKED en comptant
  // (REZEPTE §7.13) — jamais une écriture sur la voisine.
  const duTages = candidates.filter(tagPasst);
  const ouverte = duTages.find(({ c }) => c.querySelector(".bst-ok"));
  // 11.09.2026 — LAUF 2, jour 6 (nr 22, M07) : Krankmeldung le 29.09, aucune Schicht
  // ce jour-là ; l'homme a posé l'Anfrage sur sa Schicht du 24.09, la SEULE carte
  // qu'il a. Quand AUCUNE carte ne porte la date du monde et qu'UNE SEULE carte de
  // cet homme sur ce chantier est encore ouverte, elle est l'Anfrage du geste sans
  // ambiguïté : on la prend et on le DIT (`andererTag`). Deux cartes ouvertes sans
  // la date restent BLOCKED — la règle ci-dessus n'a pas changé.
  const ouvertes = candidates.filter(({ c }) => c.querySelector(".bst-ok"));
  // ============================================================
  //  13.09.2026 — UNE CARTE REFUSEE DU BON JOUR PASSAIT DEVANT LA SEULE
  //  CARTE OUVERTE.
  //
  //  `einzige` ne se calculait que si AUCUNE carte ne portait le jour du
  //  geste. Mesure du 13.09 sur nr 12 (M11/B03) : apres le nettoyage des deux
  //  depots mal rattaches, DEUX cartes portaient encore le 05.10 — toutes deux
  //  ABGELEHNT — et la vraie Anfrage, redeposee sur la Schicht du 04.10, etait
  //  la SEULE ouverte. `duTages.length` valant 2, le repli ne s'armait pas et
  //  `idx` retombait sur `duTages[0]`, c'est a dire une carte refusee : la
  //  recette a rendu BLOCKED « pas de bouton d'acceptation », en montrant le
  //  motif de refus que je venais d'ecrire.
  //
  //  La regle de securite du 11.09 ne change pas d'un pouce — on ne libere
  //  jamais la VOISINE quand deux Anfragen sont ouvertes sans date pour les
  //  departager. Ce qui change, c'est qu'une carte DEJA TRANCHEE ne compte
  //  plus comme une candidate a la liberation : s'il n'existe qu'une seule
  //  carte ouverte, elle est l'Anfrage du geste, que d'autres cartes portent
  //  ou non la date. Et si elle avait deja ete liberee, les gardes `schonFrei`
  //  et `schonFreiOhneTag` — qui passent AVANT ce choix — auraient deja rendu
  //  PASS.
  // ============================================================
  const einzige = (!ouverte && ouvertes.length === 1) ? ouvertes[0] : null;
  const idx = ouverte ? ouverte.i : (einzige ? einzige.i : (duTages.length ? duTages[0].i : -1));
  return { idx, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 600) : null, total: cartes.length, anzahl: candidates.length, amTag: duTages.length, offen: !!(ouverte || einzige), andererTag: !!einzige, offene: ouvertes.length };
}, { nom, baustelle, tagLabels });

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);
// 11.09.2026 — COMBIEN DE CARTES CET HOMME DOIT-IL AVOIR SUR CE CHANTIER ce jour-là ?
// Le monde le sait (toutes ses Anfragen déposées jusqu'au jour du geste, refusées
// comprises, brouillon exclu). Si l'écran en montre MOINS, l'Anfrage du geste n'y est
// pas — et une carte plus ancienne au même montant ne vaut jamais « déjà traitée »
// (nr 16 sur nr 15, M12/B04, 300 € : mesuré dans la base).
const cartesAttendues = (monde, tag) => (DATENSATZ.kosten || []).filter((k) =>
  k.quelle === "kraftstoff" && k.maId === monde.maId && k.baustelle === monde.baustelle && !k.entwurf && String(k.datum || "") <= String(tag || "")).length;

export const probe = {
  nom: "rz-ks-freigabe",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-freigabe (Drehbuch, profil kraftstoff) — LeitstandAnfragen.jsx",
  joue: async (page, o) => {
    // 12.09.2026 — DEUX SORTIES MUETTES. Les gestes `2026-09-24|kraftstoff|2`
    // et `|3` sont restés SANS VERDICT tout au long de la campagne : la
    // recette sortait ici sans rien inscrire, et le joueur ne pouvait dire que
    // « la recette n'a pas rendu de verdict », sans le motif. Or le motif est
    // connu des deux côtés. Une sortie muette est pire qu'un rouge : elle ne
    // se compte nulle part et ne se corrige donc jamais.
    if (!(await connecte(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entrée n'a pas rendu la main");
      return;
    }
    let surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(surEcran, "écran Kraftstoff (Leitstand) atteint");
    if (!surEcran) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "écran Kraftstoff (Leitstand) hors d'atteinte, ni par PLANUNG ni par KRAFTSTOFF");
      return;
    }
    await warten(1500);

    for (const g of gestenLesen()) {
      const { nr, betrag } = g.params || {};
      const monde = anfrageDuMonde(nr);
      if (!monde) { gesteErgebnis(o, g, "BLOCKED", null, `nr ${nr} absent de datensatz.json kosten[quelle=kraftstoff]`); continue; }
      const nom = maName(monde.maId), bName = baustelleName(monde.baustelle);
      let tagLabels = schichtLabelsVon(monde.datum);
      try {
        await ongletParEmoji(page, "⛽");
        await warten(1000);
        let av = await carteAnfrage(page, nom, bName, tagLabels);
        // La seule carte ouverte porte un AUTRE jour (voir carteAnfrage) : tous les
        // chercheurs qui suivent visent la carte par sa date — on prend donc la date
        // que la carte porte elle-même (« 24.09.26 », jamais « 24.09.2026 »), et on
        // mesure l'écart avec le monde.
        if (av.andererTag) {
          const m = String(av.texte || "").match(/(\d\d)[./](\d\d)[./](\d\d)(?!\d)/);
          if (m) tagLabels = [`${m[1]}.${m[2]}.${m[3]}`, `${m[1]}/${m[2]}/${m[3]}`];
          o.mesure(`geste:${g.id}:anderer_tag`, { erwartet: tagLabelsVon(monde.datum)[0], karte: m ? tagLabels[0] : null, texte: String(av.texte || "").slice(0, 200) });
        }
        const attendu = cartesAttendues(monde, g.tag);
        // 11.09.2026 (LAUF 2) — LE FAIT DÉJÀ POSÉ NE SE REPOSE PAS. Un rejeu de la
        // demande (recette du Mitarbeiter relancée après un faux rouge) laisse DEUX
        // cartes du même homme, du même chantier et du même jour : l'une tranchée au
        // bon montant, l'autre encore ouverte et marquée « UNGEWÖHNLICH » par le
        // score de plausibilité. Libérer l'ouverte doublerait l'argent. On cherche
        // donc D'ABORD la carte REFERMÉE qui porte déjà le montant du monde : elle
        // est la preuve que le geste est fait, et on ne touche plus à rien.
        // 12.09.2026 — LE MONTANT SE COMPARE PAR `hatBetrag`, JAMAIS PAR `includes`.
        // MESURE : `eur(250)` rend « 250,00 » + U+00A0 + « € » (l'espace insecable
        // d'Intl, que le `.replace()` d'eur ne vise pas), tandis que le texte de
        // l'ecran passe par `\s+` qui, LUI, ecrase U+00A0 en espace ordinaire. Les
        // deux chaines se ressemblent a l'oeil et ne s'egalent jamais. La carte de
        // M07 portait « FREIGEGEBEN 250,00 € » et la recette rendait BLOCKED
        // « l'Anfrage n'a pas ete deposee ». On rapporte donc les candidates, et on
        // compare en Node avec le comparateur de la maison, qui accepte les trois
        // espaces (32, 160, 8239). Voir la memoire « Sondes : montants et casse ».
        const kandidaten = await page.evaluate(({ nom, baustelle, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".kf-item")]
            .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle))
            .map((x) => ({
              texte: n(x.innerText).slice(0, 600),
              amTag: (tagLabels || []).some((t) => n(x.innerText).includes(t)),
              offen: !!x.querySelector(".bst-ok") || !!x.querySelector(".kf-lt-form"),
            }));
        }, { nom, baustelle: bName, tagLabels });
        const geschlossenMitBetrag = kandidaten.filter((k) => !k.offen && hatBetrag(k.texte, betrag));
        const amTagGeschlossen = geschlossenMitBetrag.find((k) => k.amTag) || null;
        const schonFrei = amTagGeschlossen ? amTagGeschlossen.texte : null;
        // La regle `einzige` (plus haut) dit qu'une SEULE carte de cet homme sur ce
        // chantier, quand aucune ne porte la date du monde, EST l'Anfrage du geste
        // (nr 22, M07 : malade le 29.09, Anfrage posee sur sa Schicht du 24.09).
        // Elle exigeait la carte OUVERTE. Une fois le geste joue, la carte se
        // referme, et le rejeu du meme jour rendait BLOCKED pour une Anfrage liberee
        // quelques minutes plus tot (12.09 : PASS a 17h45, BLOCKED a 18h14, rien
        // n'ayant change que le geste lui-meme). Une recette qui ne sait pas relire
        // son propre travail ne se rejoue pas. La symetrie est stricte : une seule
        // carte candidate, refermee, portant le montant exact du monde.
        const schonFreiOhneTag = (!schonFrei && kandidaten.length === 1 && !av.amTag && geschlossenMitBetrag.length === 1)
          ? geschlossenMitBetrag[0].texte : null;
        // ============================================================
        //  13.09.2026 — J'AI ESSAYE DE RECONNAITRE L'ANFRAGE A SON MONTANT, ET
        //  C'ETAIT FAUX PAR CONSTRUCTION. Je le laisse ecrit pour que personne
        //  ne le retente.
        //
        //  L'idee : quand aucune carte ne porte le jour du monde, prendre la
        //  seule carte OUVERTE qui porte le montant exact. Mesure a l'ecran :
        //  une carte encore ouverte ne porte PAS le montant du Drehbuch, elle
        //  porte la PROPOSITION calculee par l'app d'apres les kilometres
        //  (« VORSCHLAG 0,00 € »). Le montant du monde, c'est ce que le
        //  Kraftstoff POSERA en liberant — la carte nr 10, refermee, le montre :
        //  « VORSCHLAG 0,00 € FREIGEGEBEN 335,00 € ». Chercher 500 € parmi des
        //  cartes a 0 € ne pouvait rien trouver, et si cela avait trouve, c'eut
        //  ete par coincidence.
        //
        //  CE QUI RESTE VRAI, ET QUI EST LE VRAI DEFAUT : deux cartes OUVERTES
        //  de M11 sur B03 sont rigoureusement identiques — meme Schicht du
        //  24.09, meme 0 km, meme « UNGEWÖHNLICH ». Chaque rejeu de la recette
        //  de depot en a cree une de plus. Aucune identite ne peut les
        //  departager, et en liberer une au hasard paierait peut-etre deux fois.
        //  Le verdict doit donc le DIRE, et laisser le menage au pupitre.
        // ============================================================
        if (!schonFrei && !schonFreiOhneTag && av.idx < 0) {
          const offene = kandidaten.filter((k) => k.offen);
          if (offene.length > 1) {
            o.mesure(`geste:${g.id}:doublons_ouverts`, {
              combien: offene.length, betrag_erwartet: eur(betrag),
              textes: offene.map((k) => String(k.texte || "").slice(0, 160)),
              warum: "plusieurs cartes ouvertes du meme homme sur le meme chantier, indiscernables : rejeux successifs de la recette de depot",
            });
            gesteErgebnis(o, g, "BLOCKED", { ...av, offene_doublons: offene.length },
              `${offene.length} Anfragen OUVERTES de « ${nom} · ${bName} » sont indiscernables (meme Schicht, meme 0 km) et aucune ne porte le ${tagLabelsVon(monde.datum)[0]} : `
              + `liberer au hasard paierait peut-etre deux fois. Le doublon se retire au pupitre (✕ Ablehnen), et la recette de depot doit devenir idempotente.`);
            continue;
          }
        }
        if (!schonFrei && !schonFreiOhneTag && av.idx < 0) {
          // Le rouge dira ce que les cartes PORTENT, pas seulement ce qu'on n'y a pas trouve.
          o.mesure(`geste:${g.id}:cartes_de_cet_homme`, kandidaten);
        }
        if (schonFreiOhneTag) {
          o.mesure(`geste:${g.id}:deja_traitee_sans_date`, "la seule carte de cet homme sur ce chantier est refermée et porte le montant du monde, mais ne porte pas la date du geste (Anfrage posée sur une autre Schicht — voir la règle `einzige`)");
          gesteErgebnis(o, g, "PASS", { carte: schonFreiOhneTag, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}`, deja_traitee: true, sans_date_du_geste: true });
          continue;
        }
        if (schonFrei) {
          gesteErgebnis(o, g, "PASS", { carte: schonFrei, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName} · Schicht ${tagLabels[0]}`, deja_traitee: true });
          continue;
        }
        // 11.09.2026 — nr 6 (M09/B02, 25.09) : nr 5 de la veille n'avait pas été déposée
        // (lanceur), l'écran portait UNE carte pour deux attendues, et c'était bien nr 6,
        // OUVERTE. Une carte ouverte est toujours la plus récente : on la libère ; le
        // comptage ne bloque que lorsqu'aucune carte n'est ouverte (là seulement une carte
        // plus ancienne pourrait passer pour « déjà traitée »).
        if (av.idx >= 0 && av.anzahl < attendu && !av.offen) {
          gesteErgebnis(o, g, "BLOCKED", av, `l'Anfrage nr ${nr} n'est pas à l'écran : ${av.anzahl} carte(s) « ${nom} · ${bName} » pour ${attendu} attendue(s) au ${g.tag} — l'Anfrage n'a pas été déposée`);
          continue;
        }
        if (av.idx < 0) { gesteErgebnis(o, g, "BLOCKED", av, `aucune carte « ${nom} · ${bName} » du ${tagLabels.join(" / ")} dans l'onglet Anfragen (${av.anzahl} carte(s) de cet homme sur ce chantier, ${av.total} au total) — l'Anfrage nr ${nr} n'a pas été déposée, ou une autre carte du même homme a déjà pris sa place`); continue; }

        // 08.10.2026, audit du lot 5 : « ✓ Annehmen » est DÉSACTIVÉ tant
        // qu'une pièce jointe de la carte n'a pas été ouverte. Le clic sur un
        // bouton désactivé ne fait rien, et la recette rendait FAIL « le
        // formulaire ne s'est pas ouvert ». On ouvre les pièces de LA carte.
        const cible = { nom, baustelle: bName, tagLabels };
        const k0 = await knopfZustand(page, cible, ".kf-lt-akt > .bst-ok");
        if (k0.da && k0.aus) {
          const n0 = await dateienOeffnen(page, cible);
          o.mesure(`geste:${g.id}:dateien_geoeffnet`, n0);
          await warten(1500);
          await page.keyboard.press("Escape").catch(() => null);
          await warten(400);
          const k1 = await knopfZustand(page, cible, ".kf-lt-akt > .bst-ok");
          if (k1.da && k1.aus) { gesteErgebnis(o, g, "BLOCKED", { ...av, knopf: k1 }, `« ✓ Annehmen » reste désactivé sur la carte « ${nom} · ${bName} » (${k1.title || "sans motif"}) après ouverture de ${n0} pièce(s)`); continue; }
        }

        const accepte = await page.evaluate(({ nom, baustelle, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          // 11.09.2026 — DEUX CARTES POUR LE MÊME HOMME SUR LE MÊME CHANTIER : la
          // première trouvée était celle d'une Anfrage déjà close, et la recette
          // rendait PASS « déjà traitée » pendant que la vraie restait « eingereicht »
          // (M14 sur B06, M05 et M04 sur B07, mesuré dans la base). On préfère
          // toujours la carte encore OUVERTE (bouton .bst-ok), et seulement à
          // défaut une carte déjà tranchée.
          const c = (() => { const l = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)); const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)); const duTages = l.filter(tagPasst); return duTages.find((x) => x.querySelector(".bst-ok")) || duTages[0] || null; })();
          const b = c && c.querySelector(".bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName, tagLabels });
        if (!accepte) {
          // Déjà tranchée (un essai précédent, ou une Anfrage qui a depuis
          // avancé jusqu'au Beleg/Prüfung — kf-chip GRIS « abgeschlossen »,
          // plus vert du tout) : ce n'est un défaut que si le montant ne
          // correspond PAS au monde — sinon l'écran relit exactement le fait
          // qu'on cherchait à poser. « Freigegeben » reste affiché tant que
          // betragFreigegeben est posé, quel que soit le statut qui a suivi
          // (AnfrageKarte.jsx, .kf-lt-b.frei) — c'est CE fait-là qu'on vérifie,
          // jamais un mot de statut traduit.
          const dejaAcceptee = await page.evaluate(({ nom, baustelle, tagLabels }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            // 11.09.2026 — DEUX CARTES POUR LE MÊME HOMME SUR LE MÊME CHANTIER : la
          // première trouvée était celle d'une Anfrage déjà close, et la recette
          // rendait PASS « déjà traitée » pendant que la vraie restait « eingereicht »
          // (M14 sur B06, M05 et M04 sur B07, mesuré dans la base). On préfère
          // toujours la carte encore OUVERTE (bouton .bst-ok), et seulement à
          // défaut une carte déjà tranchée.
          const c = (() => { const l = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)); const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)); const duTages = l.filter(tagPasst); return duTages.find((x) => x.querySelector(".bst-ok")) || duTages[0] || null; })();
            return !!(c && !c.querySelector(".bst-ok") && !c.querySelector(".bst-nein"));
          }, { nom, baustelle: bName, tagLabels });
          if (dejaAcceptee && hatBetrag(av.texte, betrag)) {
            gesteErgebnis(o, g, "PASS", { carte: av.texte, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}`, deja_traitee: true });
          } else {
            gesteErgebnis(o, g, "BLOCKED", av, `pas de bouton d'acceptation sur la carte « ${nom} · ${bName} », et son texte ne relit pas ${eur(betrag)} avec le statut « angenommen » — l'Anfrage n'est peut-être plus « eingereicht » sans avoir le bon montant`);
          }
          continue;
        }
        await warten(500);

        // Le montant FREIGEGEBEN est celui du MONDE, jamais le Vorschlag de l'app.
        // Le champ .kf-betrag vit dans .kf-lt-betraege (toujours visible tant que
        // « offen »), la Notiz Pflicht dans .kf-lt-form (n'apparaît qu'une fois
        // modus === "annehmen") — deux conteneurs distincts sur la même carte.
        // La carte se retrouve à CHAQUE étape par son contenu, jamais un index
        // gardé (leitstandSortiert la déplace dès qu'une autre bascule).
        const betragPose = await page.evaluate(({ nom, baustelle, betrag, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          // 11.09.2026 — DEUX CARTES POUR LE MÊME HOMME SUR LE MÊME CHANTIER : la
          // première trouvée était celle d'une Anfrage déjà close, et la recette
          // rendait PASS « déjà traitée » pendant que la vraie restait « eingereicht »
          // (M14 sur B06, M05 et M04 sur B07, mesuré dans la base). On préfère
          // toujours la carte encore OUVERTE (bouton .bst-ok), et seulement à
          // défaut une carte déjà tranchée.
          const c = (() => { const l = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)); const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)); const duTages = l.filter(tagPasst); return duTages.find((x) => x.querySelector(".bst-ok")) || duTages[0] || null; })();
          const champ = c && c.querySelector("input.kf-betrag");
          const notiz = c && c.querySelector(".kf-lt-form textarea");
          if (!champ || !notiz) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setter.call(champ, String(betrag));
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          const setterTa = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
          setterTa.call(notiz, "Freigegeben gemäß Fahrtantrag (VT2609).");
          notiz.dispatchEvent(new Event("input", { bubbles: true }));
          notiz.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { nom, baustelle: bName, betrag, tagLabels });
        if (!betragPose) { gesteErgebnis(o, g, "FAIL", av, "le formulaire de Freigabe (montant + notiz) ne s'est pas ouvert sur la carte"); continue; }
        await warten(400);

        // 08.10.2026, audit du lot 5 : la Unterkunft-Prüfung (Wortlaut 269)
        // désactive « Annehmen & senden » tant qu'aucune réponse n'est cochée.
        // La recette cliquait le bouton désactivé et rendait FAIL « la boîte
        // de confirmation ne s'est pas ouverte ». Sans réponse nommée par le
        // geste, rien n'est envoyé et le verdict dit pourquoi.
        const uk = await ukWahl(page, cible, (g.params || {}).ukPruefung);
        if (uk.da) o.mesure(`geste:${g.id}:unterkunft_pruefung`, uk);
        if (uk.da && !uk.gewaehlt) {
          await page.evaluate(`(() => { const c = (${carteCible})(${JSON.stringify(cible)}); const b = c && [...c.querySelectorAll(".kf-lt-form .btn-ghost")].pop(); if (b) b.click(); })()`).catch(() => null);
          gesteErgebnis(o, g, "BLOCKED", { ...av, unterkunft_pruefung: uk }, `la carte exige la « Unterkunft-Prüfung » avant l'envoi et le geste ne nomme aucune réponse (params.ukPruefung, une de : ${uk.optionen.join(", ")}) : rien n'est envoyé`);
          continue;
        }
        if (uk.da) await warten(400);
        const k2 = await knopfZustand(page, cible, ".kf-lt-form .bst-ok");
        if (k2.da && k2.aus) { gesteErgebnis(o, g, "FAIL", { ...av, knopf: k2 }, `« Annehmen & senden » est désactivé après la saisie (${k2.title || "sans motif"})`); continue; }

        const envoye = await page.evaluate(({ nom, baustelle, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          // 11.09.2026 — DEUX CARTES POUR LE MÊME HOMME SUR LE MÊME CHANTIER : la
          // première trouvée était celle d'une Anfrage déjà close, et la recette
          // rendait PASS « déjà traitée » pendant que la vraie restait « eingereicht »
          // (M14 sur B06, M05 et M04 sur B07, mesuré dans la base). On préfère
          // toujours la carte encore OUVERTE (bouton .bst-ok), et seulement à
          // défaut une carte déjà tranchée.
          const c = (() => { const l = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)); const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)); const duTages = l.filter(tagPasst); return duTages.find((x) => x.querySelector(".bst-ok")) || duTages[0] || null; })();
          const b = c && c.querySelector(".kf-lt-form .bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName, tagLabels });
        if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "le bouton « Annehmen & senden » est introuvable dans le formulaire"); continue; }
        await warten(900);

        // La question de la maison (Bestaetigen.jsx) — un seul .btn-prim dans .m-actions.
        const confirme = await page.evaluate(() => {
          const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
          if (!b || b.disabled) return false;
          b.click(); return true;
        });
        if (!confirme) { gesteErgebnis(o, g, "FAIL", null, "la boîte de confirmation (Bestaetigen.jsx) ne s'est pas ouverte, ou son bouton est désactivé"); continue; }

        // PASS : la carte relit FREIGEGEBEN avec le montant du monde — le
        // magasin écrit puis l'écran se recharge (invalidateQueries) : on
        // attend le fait (et on la retrouve par son contenu, la liste s'étant
        // peut-être triée à nouveau), on ne le suppose pas après un délai fixe.
        // 11.09.2026 — 45 s au lieu de 10 : le magasin journalise chaque décision dans
        // state:eventlog puis rejoue l'archive (1,2 Mo sur le staging) avant de rendre la
        // main à l'écran ; la carte ne se referme qu'après. La durée est MESURÉE (dauer_s).
        // 11.09.2026 (LAUF 2) — L'ÉCRAN NE SE RAFRAÎCHIT PAS TOUJOURS TOUT SEUL.
        // Mesuré le 25.09 sur nr 6 et nr 14 : la décision EST partie (le toast
        // « ✓ Angenommen — 400,00 € » arrive, la base la porte), mais la carte garde
        // son formulaire ouvert au-delà de 46 s — le composant reste en modus
        // « annehmen » et la liste n'est pas réinvalidée. Le contrat le prévoit
        // (§7.14) : on attend le fait, et à défaut ON RECHARGE et on relit, en
        // NOTANT le rafraîchissement manqué. Deux recharges espacées, 75 s en tout.
        let apres = null; const toastsVus = []; const t0 = Date.now();
        const neuGeladen = [];
        for (let i = 0; i < 150; i++) {
          await warten(500);
          if (i === 60 || i === 110) {
            try {
              await page.reload({ waitUntil: "networkidle2" });
              await warten(2500);
              await ongletParEmoji(page, "⛽");
              await warten(1500);
              neuGeladen.push(Math.round((Date.now() - t0) / 100) / 10);
            } catch { /* la relecture dira ce qu'il en est */ }
          }
          apres = await page.evaluate(({ nom, baustelle, betragRe, tagLabels }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            // 11.09.2026 — DEUX CARTES POUR LE MÊME HOMME SUR LE MÊME CHANTIER : la
          // première trouvée était celle d'une Anfrage déjà close, et la recette
          // rendait PASS « déjà traitée » pendant que la vraie restait « eingereicht »
          // (M14 sur B06, M05 et M04 sur B07, mesuré dans la base). On préfère
          // toujours la carte encore OUVERTE (bouton .bst-ok), et seulement à
          // défaut une carte déjà tranchée.
          const c = (() => { const l = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)); const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)); const duTages = l.filter(tagPasst); return duTages.find((x) => x.querySelector(".bst-ok")) || duTages[0] || null; })();
            // 11.09.2026 — FAUX VERT (nr 26, M04) : le texte de la carte portait « FREIGEGEBEN »
            // (le libellé du champ) et « 300,00 € » (le bouton « Annehmen & senden · 300,00 € »)
            // alors que le formulaire était encore OUVERT et la base encore « eingereicht ».
            // Le fait se lit sur la carte REFERMÉE : plus de formulaire (.kf-lt-form), plus
            // de bouton d'acceptation (.bst-ok), et le montant du monde — jamais sur un
            // libellé ou un bouton. Les toasts sont relevés pour nommer la vraie cause.
            const toasts = [...document.querySelectorAll(".toasts .toast")].map((t) => n(t.innerText)).filter(Boolean);
            // 11.09.2026 — LAUF 2, jour 2 (nr 14, M13/B04, 350 €) : une fois libérée, la carte
            // visée est REFERMÉE comme celle de nr 13 (même homme, même chantier) ; le repli
            // « première carte » relisait 300 € et rendait FAIL. Le fait qui distingue les
            // deux est le MONTANT libéré : on cherche d'abord la carte refermée qui le porte.
            const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)
              && (tagLabels || []).some((t) => n(x.innerText).includes(t)));
            const refermeeMitBetrag = alle.find((x) => !x.querySelector(".kf-lt-form") && !x.querySelector(".bst-ok") && new RegExp(betragRe).test(n(x.innerText)));
            const cc = refermeeMitBetrag || c;
            return cc ? { texte: n(cc.innerText).slice(0, 600), formOffen: !!cc.querySelector(".kf-lt-form"), offen: !!cc.querySelector(".bst-ok"), toasts } : { texte: null, formOffen: false, offen: false, toasts };
          }, { nom, baustelle: bName, betragRe: Number(betrag).toFixed(2).replace(".", ",") + "[" + String.fromCharCode(32, 160, 8239) + "]*€", tagLabels });
          if (apres && apres.toasts.length) toastsVus.push(...apres.toasts.filter((t) => !toastsVus.includes(t)));
          if (apres && apres.texte && !apres.formOffen && !apres.offen && hatBetrag(apres.texte, betrag)) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, { ...apres, toasts: toastsVus, dauer_s: Math.round((Date.now() - t0) / 100) / 10, neu_geladen_s: neuGeladen });
        let relu = apres && apres.texte && !apres.formOffen && !apres.offen && hatBetrag(apres.texte, betrag);
        if (!relu) {
          // 11.09.2026 — jour 6 : après 45 s le formulaire est encore ouvert, mais l'écriture
          // est en vol (journalisation lente). On attend qu'elle soit PARTIE (compteur de la
          // page), on recharge, on revient à l'onglet et on cherche la carte REFERMÉE qui
          // porte le montant et la date de la Schicht : le fait, relu après rechargement.
          const w = await schreibungenAbwarten(page, 120);
          o.mesure(`geste:${g.id}:schreibungen`, w);
          try { await page.reload({ waitUntil: "networkidle2", timeout: 60000 }); } catch { /* la relecture le dira */ }
          await warten(1500);
          const nav2 = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
          if (nav2) {
            await warten(1000); await ongletParEmoji(page, "⛽"); await warten(1500);
            const nach = await page.evaluate(({ nom, baustelle, betragRe, tagLabels }) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
              const tagPasst = (x) => (tagLabels || []).some((t) => n(x.innerText).includes(t));
              const c = alle.find((x) => !x.querySelector(".kf-lt-form") && !x.querySelector(".bst-ok") && new RegExp(betragRe).test(n(x.innerText)) && tagPasst(x))
                || alle.find((x) => !x.querySelector(".kf-lt-form") && !x.querySelector(".bst-ok") && new RegExp(betragRe).test(n(x.innerText)));
              return c ? { texte: n(c.innerText).slice(0, 600), formOffen: false, offen: false, toasts: [] } : null;
            }, { nom, baustelle: bName, betragRe: Number(betrag).toFixed(2).replace(".", ",") + "[" + String.fromCharCode(32, 160, 8239) + "]*€", tagLabels });
            if (nach) { apres = nach; relu = true; o.mesure(`geste:${g.id}:nach_reload`, nach.texte.slice(0, 200)); }
          }
        }
        if (!relu) {
          const cause = toastsVus.length ? ` — toasts : ${toastsVus.join(" | ").slice(0, 240)}` : "";
          gesteErgebnis(o, g, "FAIL", { apres, toasts: toastsVus }, apres && apres.formOffen
            ? `le formulaire de Freigabe est resté ouvert après « Annehmen & senden », la confirmation, 75 s d'attente et ${neuGeladen.length} rechargement(s)${cause}`
            : `la carte ne relit pas ${eur(betrag)} refermée après la Freigabe (75 s accordées, ${neuGeladen.length} rechargement(s))${cause}`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { carte: apres.texte, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        // ============================================================
        //  12.09.2026 — LA CONTAGION D'UN GESTE AU SUIVANT, MESUREE.
        //  Rejeu des deux gestes du 24.09 : le premier a jete « Execution
        //  context was destroyed » (la page avait navigue sous l'evaluation),
        //  et le SECOND a mesure l'ecran laisse derriere — il a lu « aucune
        //  carte, zero au total » et s'est inscrit BLOQUE. Joue seul, le meme
        //  geste retrouve sa carte a l'instant. Le rouge n'etait donc pas le
        //  sien : une faute d'instrument en avait fabrique un second.
        //  Apres une exception, l'ecran se refait avant le geste suivant ; si
        //  cela ne tient pas, on le DIT au lieu de mesurer un ecran inconnu.
        // ============================================================
        try {
          await page.reload({ waitUntil: "networkidle2", timeout: 60000 });
          await warten(1200);
          const repris = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
            || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
          o.mesure(`geste:${g.id}:ecran_repris`, repris);
          if (!repris) o.ok(false, `${g.id} · l'ecran Kraftstoff n'a pas ete repris apres l'exception — les gestes suivants mesureraient un ecran inconnu`);
          else await warten(1200);
        } catch (e2) {
          o.ok(false, `${g.id} · reprise de l'ecran impossible apres l'exception : ${String((e2 && e2.message) || e2).slice(0, 120)}`);
        }
      }
    }
  },
};
