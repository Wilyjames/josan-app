// ============================================================
//  VT2609 · RECETTE rz-ma-unterweisung — le geste « MNN : Sicherheitsunterweisung
//  (UP) du JJ.MM. » côté MITARBEITER (famille ma-unterweisung, neuf gestes
//  actuellement « frei » : M01, M02, M03, M06, M11, M12, M13, M14, M15).
//  params : { maId, datum } — datum = « 29.09. » (jour.mois. du cahier 2026).
//
//  12.09.2026 — LU AVANT D'ÉCRIRE, ET LA CONCLUSION EST UN REFUS MOTIVÉ.
//
//  Ce texte du Drehbuch n'a AUCUNE porte côté Mitarbeiter — ni pour la
//  DÉPOSER (comme un Antrag), ni pour la SEULEMENT VOIR (comme un Nachweis).
//  Ce n'est pas une supposition : c'est un fait déjà consigné par un autre
//  agent le 11.09.2026 (scripts/v10/kampagne/spielen.mjs, commentaire
//  l.98-103, à côté de la famille « ma-antrag ») et RE-CONFIRMÉ ici par
//  quatre lectures indépendantes du code, avant d'écrire la moindre ligne :
//
//   ① L'ÉCRAN ANTRÄGE (.antr-btns, App.jsx l.14704-14718) n'ouvre que NEUF
//      portes : Kraftstoff, Leistungsnachweise (si Sakra), Urlaub 🏖,
//      Krankmeldung 🤒, Gespräch 💬, Sonstiger Antrag 📝, Schicht-Tausch,
//      Vorschuss, Check-in. `ANTRAG_META` (App.jsx l.8028-8042) ne connaît
//      que urlaub/krank/gespraech/vorschuss/tausch/sonstige — AUCUNE clé
//      « up ». Le même constat vaut déjà pour art==="up" dans
//      rz-ma-antrag.schirm.mjs (même famille, même motif).
//
//   ② LE SOL DE LA CAMPAGNE LUI-MÊME EXCLUT L'UP DE LA PORTE MITARBEITER.
//      `src/__tests__/vt2609/welt/kalender.js` l.162-163 : en semant le
//      monde, la boucle qui écrit les Anträge du Mitarbeiter (Abwesenheit-
//      Tor, ABWESENHEIT_KEY) saute explicitement le typ "up" —
//      `if (a.typ !== "krank" && a.typ !== "urlaub") continue;` — et le même
//      fichier (l.181-191) écrit l'UP UNIQUEMENT via
//      `verwaltungRepository.schulungSpeichern` (déjà couvert par la
//      recette rz-vw-schulung.schirm.mjs, famille vw-schulung). Le texte
//      « MNN : Sicherheitsunterweisung (UP) du JJ.MM. » et le texte
//      « Schulung de MNN enregistrée (8 h) » sont DEUX PHRASES du Drehbuch
//      pour LE MÊME FAIT (drehbuch.mjs l.166-169) : la première est une
//      narration du jour de l'homme, la seconde est le seul geste qui pose
//      réellement quelque chose à l'écran — et côté Verwaltung.
//
//   ③ LE PROFIL DU MITARBEITER (onglet « Profil », tab index 5,
//      App.jsx l.13449) ne montre pas davantage la trace : sa section
//      « 🎓 MEINE NACHWEISE » (App.jsx l.14887, données `meineQ`,
//      App.jsx l.14766) lit `qualis` — un magasin de CERTIFICATS à
//      Ablaufdatum (Sehtest, Tauglichkeit, Atteste…), rempli par
//      `ZertPflege` côté Verwaltung — jamais `vw.schulungen`, le magasin où
//      `schulungSpeichern` écrit l'UP (modules/verwaltung/repository.js
//      l.1479-1501). Le bloc « Meine Angaben » du même onglet
//      (App.jsx l.14856-14859, `a.scheine`) vient de la MÊME fonction
//      `meineAngaben` (modules/einsatzsteuerung/logic.js l.1151), dont les
//      `scheine` (l.1188-1194) et les `abwesenheiten` (l.1197-1200) ne
//      lisent, respectivement, QUE `qualis` et QUE les Anträge
//      urlaub/krank genehmigt — jamais `schulungen`.
//
//   ④ AUCUNE AUTRE VUE MITARBEITER (Plan, Stunden, Chat, Material) ne rend
//      le mot « Schulung » ou « Unterweisung » : balayage de tout App.jsx,
//      seules occurrences hors Verwaltung/Lohn sont les commentaires cités
//      ci-dessus.
//
//  CETTE RECETTE NE FABRIQUE DONC AUCUN SÉLECTEUR INVENTÉ : elle MESURE,
//  à l'écran, exactement ce que le code annonce — l'absence d'une porte
//  Anträge nommée UP, et l'absence de toute trace dans le Profil — et rend
//  le verdict que la doctrine de la maison prévoit pour ce cas précis
//  (_vt2609-kampagne.mjs l.12-15) : « BLOCKED quand l'écran ne permet pas
//  le geste (porte absente) ». Le précédent de la maison pour EXACTEMENT ce
//  genre de situation est rz-frei-lnb.schirm.mjs (ex. `gesteKlaerungSakra`,
//  `gesteRechnungB05B07`) : un geste du Drehbuch qui mélange deux profils,
//  ou qui n'a structurellement aucune porte sous celui-ci, y rend BLOCKED
//  avec un motif complet — jamais un PASS fabriqué.
//
//  IDEMPOTENTE PAR CONSTRUCTION : cette recette ne pose, ne clique sur
//  aucun bouton d'écriture et ne remplit aucun champ — elle ne fait que
//  lire deux onglets déjà ouverts par la session. Rejouée dix fois de
//  suite, elle rend dix fois le même verdict, pour la même raison.
//
//  LANGUE : comme rz-ma-antrag, aucun mot d'écran traduit n'est ciblé côté
//  Mitarbeiter (chaque mNN porte la sienne, datensatz.json). Le scan du
//  Profil cherche la chaîne « Sicherheitsunterweisung » — un terme
//  administratif allemand saisi tel quel (`q.name`, jamais passé par
//  `tt()`, App.jsx l.14890/14858) — donc stable quelle que soit la langue
//  du poste ; son absence est un fait, pas une traduction manquée.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, texte } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTabZu, datumIso } from "./_vt2609-antraege-gemeinsam.mjs";

// App.jsx l.13449 : ["plan","stunden","chat","material","antr","profil"] — le tabbar
// est indexé par POSITION (jamais par libellé traduit), Profil est le SIXIÈME onglet.
// 01.10.2026 (clause 310) : « Heute » est entre en tete le 30.09 ; l onglet se
// vise par son ID, que `maTabZu` resout par l ancre `ma-tab-profil`.
const MA_TAB_PROFIL = "profil";

/** Les boutons réels de l'écran Anträge (App.jsx l.14704-14718, `.antr-btns`) —
 *  aucun ne doit nommer une Unterweisung/UP (ANTRAG_META, App.jsx l.8028-8042,
 *  ne porte pas cette clé). Lu, jamais deviné. */
// ============================================================
//  08.10.2026, AUDIT DU LAUF 3 (lot 6). LE PROFIL A UNE PORTE DE LECTURE
//  DEPUIS LE 13.09, ET CETTE RECETTE NE LA LISAIT PAS.
//
//  L'en-tête ci-dessus date du 12.09. Le 13.09, MaProfil a reçu la section
//  « 🛡 MEINE UNTERWEISUNGEN & SCHULUNGEN » (App.jsx, `<Sec n="🛡" …>`, lignes
//  `.drow` : thème dans `.b.w150`, date ISO dans `.mono`), lue par
//  `lib/eigene-unterweisungen.js` dans la table `public.schulungen`. La
//  recette scannait le Profil ENTIER à la recherche du mot
//  « Sicherheitsunterweisung » et rendait FAIL (« l'écran contredit le
//  code ») s'il y paraissait : le jour où la ligne de l'homme s'affiche, le
//  bon fait aurait été accusé. La lecture vise désormais cette section :
//  une ligne datée du jour du geste veut dire que l'homme RELIT son
//  Unterweisung (PASS) ; « Zurzeit nicht abrufbar » ou une section vide
//  rendent BLOCKED, avec ce que la section dit. Constat consigné le 08.10
//  (BEFUNDE-AUDIT-6.jsonl) : aucun écran n'écrit `public.schulungen`, la
//  Verwaltung pose ses Schulungen dans son magasin ; la section reste donc
//  vide tant que ce lien manque. La porte de DÉPÔT, elle, n'existe toujours
//  pas côté Mitarbeiter : un bouton « Unterweisung » dans Anträge reste un
//  FAIL à instruire.
//
//  09.10.2026, AUDIT DU LOT 9 : LE LIEN QUI MANQUAIT EST POSÉ. La chaîne 19
//  de la coordination (lot 523, déployée le 09.10 à 0 h 26) a changé la
//  SOURCE de la section : `lib/eigene-unterweisungen.js` lit désormais ce
//  que la Verwaltung écrit, `state:verwaltung`, filtré sur le dossier de
//  l'homme (`unterweisung-zeilen.js`), et la table `public.schulungen` n'est
//  plus qu'un complément sans doublon. Le motif du BLOCKED parlait encore de
//  la table « qu'aucun écran n'écrit » : il nomme maintenant la source vraie.
//  La logique du PASS ne change pas : une ligne du jour du geste qui nomme
//  l'Unterweisung.
// ============================================================
async function sectionUnterweisungen(page, iso) {
  return page.evaluate((iso) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).textContent).startsWith("🛡"));
    if (!sec) return { da: false };
    const zeilen = [...sec.querySelectorAll(".sec-b .drow")].map((z) => ({
      thema: n((z.querySelector(".b") || {}).textContent),
      datum: n((z.querySelector(".mono") || {}).textContent),
    }));
    // La ligne du jour du geste, et dont le thème nomme l'Unterweisung
    // (rz-vw-schulung pose « Sicherheitsunterweisung (UP) »).
    const treffer = zeilen.find((z) => (z.datum === iso || z.datum.startsWith(iso)) && /unterweisung|\(UP\)/i.test(z.thema));
    const b = sec.querySelector(".sec-b");
    return { da: true, zeilen: zeilen.slice(0, 10), treffer: treffer || null, text: n(b ? b.innerText : "").slice(0, 200) };
  }, iso);
}

async function boutonsAntraege(page) {
  return page.evaluate(() => [...document.querySelectorAll(".antr-btns button")]
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
}

export const probe = {
  nom: "rz-ma-unterweisung",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-unterweisung (Drehbuch, profil mNN) — Sicherheitsunterweisung (UP)",
  joue: async (page, o) => {
    const s = await sessionMitarbeiter(page, o);
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund);
      return;
    }
    for (const g of gestenLesen()) {
      const { maId, datum } = g.params || {};
      try {
        const iso = datumIso(datum);
        if (!iso) { gesteErgebnis(o, g, "FAIL", null, `date « ${datum} » illisible (attendu « JJ.MM. »)`); continue; }

        // ① L'écran Anträge (tab index 4, MA_TAB_ANTRAEGE dans
        //    _vt2609-antraege-gemeinsam.mjs) : la liste RÉELLE des portes, lue
        //    à l'écran de CE Mitarbeiter (elle varie : « Leistungsnachweise »
        //    n'apparaît que si sakra===true, App.jsx l.14706).
        await maTabZu(page);
        await warten(500);
        const boutons = await boutonsAntraege(page);
        const porteUp = boutons.some((b) => /unterweisung/i.test(b));

        // ② Le Profil : la section « 🛡 MEINE UNTERWEISUNGEN & SCHULUNGEN »
        //    (voir le bloc du 08.10 plus haut), et elle seule. Elle se remplit
        //    par une requête : « wird geladen … » n'est pas une section vide.
        await maTabZu(page, MA_TAB_PROFIL);
        await warten(700);
        let uw = await sectionUnterweisungen(page, iso);
        // Le mot du chargement est traduit : on attend des lignes jusqu'à
        // dix secondes, quel que soit le texte de la section.
        for (let i = 0; i < 20 && uw.da && !(uw.zeilen || []).length; i++) {
          await warten(500); uw = await sectionUnterweisungen(page, iso);
        }
        const traceProfil = !!uw.treffer;
        const lu = { boutons_antraege: boutons, section_unterweisungen: uw, maId, datum: iso };

        // Un bouton de dépôt « Unterweisung » dans Anträge contredirait le
        // code (ANTRAG_META ne porte pas de clé « up ») : FAIL à instruire.
        if (porteUp) {
          gesteErgebnis(o, g, "FAIL", lu, "l'écran contredit le code lu avant d'écrire cette recette : un bouton « Anträge » nomme l'Unterweisung, à instruire, pas à ignorer.");
          continue;
        }
        // L'homme relit SON Unterweisung du jour du geste dans son Profil.
        if (traceProfil) {
          gesteErgebnis(o, g, "PASS", lu);
          continue;
        }

        gesteErgebnis(o, g, "BLOCKED", lu,
          `« Sicherheitsunterweisung (UP) » du ${iso} ne se relit pas côté Mitarbeiter : `
          + `Anträge n'ouvre que ${boutons.length} porte(s) (${boutons.join(" · ") || "aucune"}), aucune UP `
          + `(ANTRAG_META ne porte pas la clé « up ») ; la section 🛡 du Profil `
          + (uw.da ? `dit « ${uw.text || "rien"} » (${(uw.zeilen || []).length} ligne(s), aucune du ${iso})` : "est absente de l'écran")
          + `. Depuis le lot 523 (chaîne 19, 09.10), elle lit les Unterweisungen que la Verwaltung pose dans state:verwaltung, filtrées sur le dossier de cet homme (lib/eigene-unterweisungen.js), la table public.schulungen n'étant qu'un complément : `
          + `aucune ligne du ${iso} veut dire que l'UP n'est pas posée au dossier de cet homme ce jour-là, ou que la source n'a pas pu être lue (la section le dit alors elle-même) ; `
          + `le fait est posé et relu côté Verwaltung par rz-vw-schulung.schirm.mjs (famille vw-schulung).`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
