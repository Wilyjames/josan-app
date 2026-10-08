// ============================================================
//  VT2609 · LAUF 3 · L'ASSISTANT, DIX QUESTIONS ET DIX NOMBRES.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7 :
//  « vt2609-assistent (dix questions, dix nombres) ».)
//
//  CE QUE LE MOTEUR SAIT RÉPONDRE, ET CE QU'IL NE SAIT PAS. Le Faktenraum
//  (src/lib/assistent/faktenraum.js, `FRAGEN`) porte CINQ familles de
//  questions, et cinq seulement : `WER_KANN`, `LN_VORBEREITEN`, `WAS_FEHLT`,
//  `ABWEICHUNGEN`, `TAGESLAGE`. AUCUNE ne rend un euro : il n'existe pas de
//  question « combien coûte le Lohn de Jonas Weber » ni « quel est l'Erlös de
//  B04 ». Les nombres que l'assistant produit sont des COMPTES de personnes et
//  d'écarts. Les lignes du tableau §7 qui nomment l'Assistant comme lecteur
//  d'un euro (Lohn d'un homme, Erlös, résultat) ne sont donc PAS mesurables
//  ici, et cette sonde le DIT par un troisième état nommé plutôt que
//  d'inventer une réponse — c'est la consigne du lot : « si le moteur ne sait
//  pas répondre à une question, la sonde le dit, elle n'invente pas ».
//
//  LES DIX QUESTIONS SONT DONC DIX JOURNÉES du cahier, posées en allemand avec
//  leur année (« Wer arbeitet am 27.11.2026? » — `datumAus`, lesehilfe.js l.83,
//  lit « 27.11.2026 », et l'année n'est jamais devinée). Chaque réponse rend un
//  NOMBRE, et ce nombre est comparé DEUX fois :
//    · à l'oracle du jour — le compte des Schichten du cahier ce jour-là,
//      déplié par `entfalten.js`, la même vérité que le rejeu ;
//    · à l'écran métier qui montre le même nombre — la grille de la
//      Zeiterfassung, où les lignes de ce jour se comptent par ancre
//      (`ze-kasten` / `ze-zeile`), et jamais par un mot.
//
//  LE NOMBRE SE LIT DANS SON ANCRE. Chaque bloc de faits de la réponse porte
//  `data-anker="assistent.block"`, `data-block="<id>"` et, dans sa tête,
//  `span.ja-zahl` = `b.zahl` (lesart.js l.84-85). C'est le compte ENTIER :
//  compter les cartes rendues mentirait, elles sont tronquées à six
//  (`BLOCK_SICHTBAR`). La phrase de tête porte aussi le nombre, mais une
//  phrase est traduite en six langues et se lit par un mot — on ne la lit pas
//  ([[couverture-par-ancre-pas-par-mot]], [[un-mot-se-verifie-chez-celui-qui-le-lit]]).
//
//  LECTURE SEULE. Aucun geste de la réponse n'est exécuté (`assistent.geste-*`
//  reste intouché), aucun ordre n'est confié, aucun retour n'est donné : une
//  sonde ne change pas le monde qu'elle mesure.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { anfang, BAUSTELLE, KEYS } from "./_vt2609-gemeinsam.mjs";
import { assistentFragen, assistentAntwortLesen, zeiterfassungZeilenLesen,
  wocheWaehlen, voletOeffnen, gleichUeberall, lesungZahl } from "./_vt2609-leser.mjs";
import { SCHICHTEN, ABWESENHEITEN, WOCHEN, tagAusDeutsch, nameSchluessel }
  from "./_vt2609-schichten.mjs";

/** Les noms de chantier du monde — ils servent à reconnaître un GROUPE de la
 *  grille sans passer par le libellé traduit « Ohne Baustelle (Abwesenheit) »,
 *  qui, lui, n'est pas une donnée du monde. */
const BAU_NAMEN = KEYS.map((k) => nameSchluessel(BAUSTELLE[k]));

/** LES DIX JOURNÉES. Elles se DÉRIVENT du cahier : les dix jours de la fenêtre
 *  qui portent le plus de Schichten, dans l'ordre du calendrier — jamais une
 *  liste de dates écrite en dur. */
const TAGE = (() => {
  const compte = new Map();
  for (const s of SCHICHTEN) compte.set(s.datum, (compte.get(s.datum) || 0) + 1);
  return [...compte.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([datum, n]) => ({ datum, geplant: n }))
    .sort((a, b) => a.datum.localeCompare(b.datum));
})();

/** « 2026-11-27 » → « 27.11.2026 », la forme que `datumAus` lit sans ambiguïté
 *  et dans laquelle l'année est ÉCRITE (elle ne se devine pas). */
const deutschesDatum = (iso) => { const [j, m, t] = iso.split("-"); return `${t}.${m}.${j}`; };

/** Les absences DÉCIDÉES du cahier ce jour-là. */
const abwesendAm = (iso) => ABWESENHEITEN.filter((a) => a.tage.includes(iso));

export const probe = {
  nom: "vt2609-assistent",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · le sol (entfalten.js : Schichten et absences par jour) contre la réponse de l'Assistant et la grille de la Zeiterfassung — concept §7",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;

    o.mesure("fragen_geplant", TAGE);
    o.ok(TAGE.length === 10,
      `dix journées du cahier sont retenues pour les dix questions — ${TAGE.length} dérivée(s) du sol`);

    // ---------- ① L'ÉCRAN MÉTIER D'ABORD : la grille, semaine par semaine.
    //  On relit AVANT de questionner l'assistant, pour que les deux lectures
    //  portent sur le même état du monde — l'assistant ne change rien, mais
    //  l'ordre se dit plutôt que de se supposer.
    const nav1 = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(nav1.ok, `écran Durchführung atteint${nav1.ok ? "" : " — " + nav1.grund}`);
    const grilleJeTag = new Map();
    if (nav1.ok) {
      await o.attendre(1500);
      for (const woche of WOCHEN) {
        const w = await wocheWaehlen(page, woche.libelle);
        if (!w.ok) { o.ohneMessung(`la grille : la semaine ${woche.libelle} ne se choisit pas — ${w.grund}`); continue; }
        await o.attendre(1500);
        const volet = await voletOeffnen(page, "df-volet-zeit");
        if (!volet.geklickt) { o.ohneMessung(`la grille : le volet df-volet-zeit ne s'ouvre pas sur ${woche.libelle}`); continue; }
        await o.attendre(1700);
        const lu = await zeiterfassungZeilenLesen(page);
        if (!lu.gitter) { o.ohneMessung(`la grille : ze-gitter absent sur ${woche.libelle}`); continue; }
        for (const z of lu.zeilen) {
          const tag = tagAusDeutsch(z.tagText);
          if (!tag) continue;
          // Seuls les groupes qui portent le nom d'un chantier DU MONDE
          // comptent : le groupe des absences n'est pas un Einsatz, et son
          // titre est un libellé traduit qu'on ne lit pas.
          if (!BAU_NAMEN.includes(nameSchluessel(z.baustelle))) continue;
          grilleJeTag.set(tag, (grilleJeTag.get(tag) || 0) + 1);
        }
      }
      o.mesure("grille_je_tag", [...grilleJeTag.entries()].sort());
    }

    // ---------- ② L'ASSISTANT.
    const nav2 = await naviZu(page, o, "SMART", "Josan-Assistent");
    o.ok(nav2.ok, `écran Josan-Assistent atteint${nav2.ok ? "" : " — " + nav2.grund}`);
    if (!nav2.ok) return;
    await o.attendre(2000);

    const champ = await page.evaluate(() => ({
      eingabe: !!document.querySelector('[data-anker="assistent.eingabe"]'),
      fragen: !!document.querySelector('[data-anker="assistent.fragen"]'),
      feld: !!document.querySelector('[data-anker="assistent.feld"]'),
    }));
    o.mesure("champ", champ);
    o.ok(champ.eingabe && champ.fragen,
      `le champ de question (assistent.eingabe) et son bouton (assistent.fragen) sont rendus — lu ${JSON.stringify(champ)}`);
    if (!(champ.eingabe && champ.fragen)) return;

    let einig = 0, abweichend = 0, ohne = 0;

    for (const t of TAGE) {
      const frage = `Wer arbeitet am ${deutschesDatum(t.datum)}?`;
      const pose = await assistentFragen(page, frage);
      o.mesure(`frage_${t.datum}`, { frage, pose });
      if (!pose.gestellt) {
        ohne += 1;
        o.ohneMessung(`« ${frage} » : la question n'a pas pu partir (champ ${pose.feld ? "présent" : "absent"}, bouton ${pose.zu ? "fermé" : pose.knopf ? "présent" : "absent"}) — aucune réponse à juger`);
        continue;
      }
      await o.attendre(2200);
      // `nurNeu` (audit du lot 9) : la réponse de la question PRÉCÉDENTE,
      // restée à l'écran, ne se lit plus comme celle de celle-ci.
      const a = await assistentAntwortLesen(page, { nurNeu: true });
      o.mesure(`antwort_${t.datum}`, a);
      if (!a) {
        ohne += 1;
        o.ohneMessung(`« ${frage} » : aucune réponse NOUVELLE rendue dans le fil (ni assistent.antwort, ni .praezisierung, ni .refus) après 2,2 s`);
        continue;
      }
      if (a.art !== "antwort") {
        // Ce n'est ni un vert ni un rouge : le moteur a REFUSÉ ou DEMANDÉ une
        // précision, et c'est un fait de l'app qu'on nomme tel quel.
        ohne += 1;
        o.ohneMessung(`« ${frage} » : le moteur n'a pas répondu par un nombre — il a rendu « ${a.art} » (« ${(a.kopf || a.rueckfrage || a.text).slice(0, 140)} »)`);
        continue;
      }
      const bloc = a.bloecke && a.bloecke.eingeplant;
      const zahl = bloc && bloc.zahl != null ? Number(String(bloc.zahl).replace(/[^0-9]/g, "")) : null;
      if (zahl == null || !Number.isFinite(zahl)) {
        ohne += 1;
        o.ohneMessung(`« ${frage} » : le bloc « eingeplant » n'a pas rendu son compte (span.ja-zahl absent) — blocs lus : ${Object.keys(a.bloecke || {}).join(", ") || "aucun"} ; la réponse disait « ${(a.kopf || "").slice(0, 120)} »`);
        continue;
      }

      // LE JUGEMENT : l'oracle du jour, l'Assistant, et l'écran métier.
      const lesungen = [lesungZahl("Assistent (assistent.block[eingeplant] .ja-zahl)", "assistent.block", zahl)];
      if (grilleJeTag.has(t.datum)) {
        lesungen.push(lesungZahl("Zeiterfassung (ze-kasten / ze-zeile)", "ze-zeile", grilleJeTag.get(t.datum)));
      }
      const u = gleichUeberall({ name: `${t.datum} · personnes planifiées`, oracle: t.geplant, lesungen, eps: 0.5 });
      o.mesure(`urteil_${t.datum}`, u);
      if (u.urteil === "abweichung") { abweichend += 1; o.ok(false, u.satz); }
      else if (u.urteil === "einig") { einig += 1; o.ok(true, u.satz); }
      else {
        // Un seul lecteur : l'Assistant dit le même nombre que l'oracle, mais
        // la règle « même nombre partout » n'est pas mesurée — on dit les deux.
        einig += 1;
        o.ok(true, `${t.datum} · l'Assistant dit ${zahl} personnes planifiées, le cahier en pose ${t.geplant}`);
        o.ohneMessung(`${t.datum} : la grille de la Zeiterfassung n'a pas rendu ce jour-là — la règle « même nombre partout » n'a qu'un lecteur pour cette journée`);
      }

      // En plus du compte planifié, les ABSENCES décidées du jour, quand le
      // bloc existe. Le cahier les porte ; l'absence du bloc n'est pas un zéro.
      const bAbw = a.bloecke && a.bloecke.abwesend;
      const soll = abwesendAm(t.datum).length;
      if (bAbw && bAbw.zahl != null) {
        const n = Number(String(bAbw.zahl).replace(/[^0-9]/g, ""));
        o.ok(n === soll,
          `${t.datum} · absences décidées : le cahier en pose ${soll} — l'Assistant en compte ${n} (assistent.block[abwesend])`);
      } else if (soll > 0) {
        o.ohneMessung(`${t.datum} : le cahier pose ${soll} absence(s) décidée(s) ce jour-là et la réponse ne porte aucun bloc « abwesend » chiffré — rien n'est conclu`);
      }
    }

    o.mesure("bilan", { einig, abweichend, ohne, fragen: TAGE.length });
    o.ok(abweichend === 0,
      `aucune des dix questions ne fait dire deux nombres différents à l'Assistant, à l'oracle et à la grille — ${abweichend} écart(s)`);
    o.gemessen({ objekte: einig + abweichend, mindestens: 1, urteil: einig + abweichend === TAGE.length,
      was: "questions dont la réponse a pu être chiffrée",
      erwartet: TAGE.length,
      phrase: `les dix questions ont reçu une réponse chiffrée (${einig + abweichend} sur ${TAGE.length} ; ${ohne} sans mesure)` });

    // ---------- ③ CE QUE LE MOTEUR NE SAIT PAS, DIT UNE FOIS.
    //  On le PROUVE à l'écran plutôt que de le déduire du code : une question
    //  d'euro est posée, et le refus ou la non-reconnaissance est relevé.
    const euroFrage = "Wie hoch ist der Lohn von " + (SCHICHTEN[0] ? SCHICHTEN[0].person : "einem Mitarbeiter") + " im November 2026?";
    const poseEuro = await assistentFragen(page, euroFrage);
    if (poseEuro.gestellt) {
      await o.attendre(2200);
      const a = await assistentAntwortLesen(page, { nurNeu: true });
      o.mesure("euro_frage", { frage: euroFrage, antwort: a });
      o.ohneMessung(`les lignes du §7 qui nomment l'Assistant comme lecteur d'un EURO (Lohn d'un homme, Erlös, résultat) ne se mesurent pas : le Faktenraum ne porte aucune famille de question d'argent (FRAGEN : WER_KANN, LN_VORBEREITEN, WAS_FEHLT, ABWEICHUNGEN, TAGESLAGE). Posée à l'écran, « ${euroFrage} » a rendu « ${a ? a.art : "aucune réponse"} » : ${a ? (a.kopf || a.rueckfrage || a.text || "").slice(0, 160) : "—"}`);
    } else {
      o.ohneMessung(`la question d'euro n'a pas pu partir — le constat du moteur (aucune famille de question d'argent dans FRAGEN) reste à prouver à l'écran`);
    }
  },
};
