// ============================================================
//  VT2609 · LAUF 3 · LA ZEITERFASSUNG CONTRE LE SOL — Soll et Ist par
//  Schicht, LIGNE PAR LIGNE.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7,
//  première ligne du tableau : « Heures d'une Schicht (Soll, Ist) ».)
//
//  CE QU'ELLE MESURE. Pour chaque semaine de la fenêtre, elle ouvre la
//  Zeiterfassung sous « Durchführung » (le volet `df-volet-zeit`, registre P5),
//  relit la grille entière par ses ancres (`ze-gitter`, `ze-gruppe`,
//  `ze-kasten`, `ze-zeile`, `td.ze-plan`, `ze-ist-von`, `ze-ist-bis`), RELIE
//  chaque ligne à SA Schicht du cahier, puis compare :
//    · le Plan affiché aux heures du sol, en MINUTES NETTES (`netMinutes`, la
//      fonction de la paie) et en bornes von/bis ;
//    · la fonction affichée à celle du sol ;
//    · l'Ist à ce que le monde pose réellement — et le monde de ce cahier ne
//      pose AUCUNE heure réelle (`kalender.js` : `await sSet(IST_KEY, {})`),
//      donc une cellule Ist vide est le fait attendu et une heure posée est
//      l'exception à nommer, jamais un zéro inventé
//      ([[une-source-absente-et-un-zero-disent-deux-choses]]).
//
//  POURQUOI LA LIAISON EST LE VRAI SUJET. L'identifiant d'une ligne
//  (`s:<sid>|p:<personne>`) naît d'un `neueSid()` au moment où le plan s'écrit :
//  il ne se dérive pas du cahier. Et un homme peut porter DEUX Schichten le
//  même jour sur deux chantiers. La clé est donc le triple (chantier, jour,
//  personne), unique par construction du rejeu. Tout cela est jugé par
//  `_vt2609-schichten.mjs`, qui est PUR et tenu par un banc.
//
//  UNE LIGNE AMBIGUË NE REND JAMAIS UN VERT. Deux lignes au même triple, deux
//  lignes au même identifiant, ou une date de Kasten illisible : la sonde
//  passe par `o.ohneMessung` et NOMME la ligne. Un vert sur du vide est
//  exactement le défaut que le troisième état de l'assertion existe pour
//  empêcher ([[un-pass-qui-commente-le-desastre]]).
//
//  LECTURE SEULE : aucune heure saisie, aucun bouton « Speichern », aucun
//  « Freigeben », aucun geste en masse. La sonde ne change pas le monde
//  qu'elle mesure ([[sonde-efface-sa-propre-preuve]]).
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { zeiterfassungZeilenLesen, wocheWaehlen, voletOeffnen } from "./_vt2609-leser.mjs";
import { WOCHEN, SCHICHTEN, SOL_DOPPELT, zeilenZuordnen, planUrteil, istUrteil }
  from "./_vt2609-schichten.mjs";

export const probe = {
  nom: "vt2609-zeiterfassung",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · le sol (datensatz.json kalender, déplié par entfalten.js) et netMinutes — concept §7 ligne « Heures d'une Schicht »",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;

    // Le sol doit être sain AVANT de juger un écran : si le cahier portait
    // deux Schichten au même triple, aucune ligne ne pourrait être rapportée
    // et la sonde accuserait l'app d'un défaut du sol.
    o.mesure("sol_schichten", SCHICHTEN.length);
    o.ok(SOL_DOPPELT.length === 0,
      `le cahier ne porte aucun triple (chantier, jour, personne) en double — ${SOL_DOPPELT.length} trouvé(s)${SOL_DOPPELT.length ? " : " + SOL_DOPPELT.slice(0, 3).join(" ; ") : ""}`);
    if (SOL_DOPPELT.length) return;

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(nav.ok, `écran Durchführung atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    let bilan = { gebunden: 0, mehrdeutig: 0, ohneSol: 0, unlesbar: 0, plan_gleich: 0, plan_abweichend: 0, ist_erfasst: 0 };

    for (const woche of WOCHEN) {
      const w = await wocheWaehlen(page, woche.libelle);
      o.mesure(`woche_${woche.lundiIso}`, w);
      o.ok(w.ok, `la semaine ${woche.libelle} se choisit${w.ok ? "" : " — " + w.grund}`);
      if (!w.ok) continue;
      await o.attendre(1600);

      const volet = await voletOeffnen(page, "df-volet-zeit");
      o.mesure(`volet_${woche.lundiIso}`, volet);
      o.ok(volet.geklickt,
        volet.da ? `le volet « Zeiterfassung » (df-volet-zeit) s'ouvre sur la semaine ${woche.libelle}`
          : `le volet « Zeiterfassung » (df-volet-zeit) n'est pas rendu sur la semaine ${woche.libelle} — la Durchführung n'offre pas la grille`);
      if (!volet.geklickt) continue;
      await o.attendre(1800);

      const lu = await zeiterfassungZeilenLesen(page);
      o.mesure(`grille_${woche.lundiIso}`, { gitter: lu.gitter, gruppen: lu.gruppen, zeilen: lu.zeilen.length });
      if (!lu.gitter) {
        o.ohneMessung(`semaine ${woche.libelle} : la grille (ze-gitter) n'est pas rendue — rien à relire sur cette semaine`);
        continue;
      }
      o.gemessen({ objekte: lu.zeilen.length, mindestens: 1, was: `lignes de la grille, semaine ${woche.libelle}`,
        erwartet: woche.tage.length, urteil: true,
        phrase: `semaine ${woche.libelle} : la grille porte des lignes (${lu.zeilen.length} lues, ${woche.tage.length} jours du cahier dans cette semaine)` });
      if (!lu.zeilen.length) continue;

      // « Ohne Baustelle (Abwesenheit) » EN DERNIER : la règle du registre
      // (schirme-nach-abbildung, U-ZE-01). Le groupe sans chantier n'a pas de
      // Schicht au sol — c'est un fait, pas un trou.
      const zu = zeilenZuordnen(lu.zeilen);
      o.mesure(`zuordnung_${woche.lundiIso}`, {
        gebunden: zu.gebunden, mehrdeutig: zu.mehrdeutig, ohneSol: zu.ohneSol, unlesbar: zu.unlesbar });
      bilan = { ...bilan,
        gebunden: bilan.gebunden + zu.gebunden, mehrdeutig: bilan.mehrdeutig + zu.mehrdeutig,
        ohneSol: bilan.ohneSol + zu.ohneSol, unlesbar: bilan.unlesbar + zu.unlesbar };

      for (let i = 0; i < zu.zeilen.length; i++) {
        const z = zu.zeilen[i];
        const brut = lu.zeilen[i];
        const nom = `${brut.baustelle || "sans chantier"} · ${brut.tagText || "sans date"} · ${brut.person || "sans nom"}`;

        if (z.lage === "mehrdeutig" || z.lage === "unlesbar") {
          o.ohneMessung(`${nom} : ligne AMBIGUË — ${z.grund}`);
          continue;
        }
        if (z.lage === "ohne_sol") {
          // Une ligne sans Schicht au cahier est légitime quand elle porte une
          // absence décidée du sol ; sinon elle est un fait à instruire, et la
          // sonde le dit sans rougir l'app sur une ligne qu'elle n'attendait pas.
          if (z.abwesend) {
            o.ok(true, `${nom} : aucune Schicht au cahier, et le cahier porte une absence décidée ce jour-là — la ligne est à sa place`);
          } else {
            o.ohneMessung(`${nom} : la grille montre une ligne que le cahier ne porte pas (${z.grund}) et aucune absence décidée ne l'explique`);
          }
          continue;
        }

        // Liée. Son identifiant doit venir d'une Schicht (`s:<sid>`), sinon le
        // plan ne lui a donné aucune case et le fait se nomme.
        if (z.gebundenOhneSid) {
          o.ohneMessung(`${nom} : la ligne est rapportée à une Schicht du cahier, mais son identifiant « ${z.id} » ne porte pas de sid — le plan ne lui a pas donné de Schicht`);
          continue;
        }

        const p = planUrteil(z, brut.planText);
        o.mesure(`zeile_${woche.lundiIso}_${i}`, { id: z.id, lu: brut, soll: z.schicht, plan: p });
        if (!p.messbar) {
          o.ohneMessung(`${nom} : ${p.grund} — le Soll du cahier est ${p.soll} minutes (${z.schicht.von}–${z.schicht.bis})`);
        } else {
          const bon = p.gleich;
          bilan[bon ? "plan_gleich" : "plan_abweichend"] += 1;
          o.ok(bon,
            `${nom} · Plan = ${z.schicht.von}–${z.schicht.bis} soit ${p.soll} minutes nettes (cahier) — lu ${p.von}–${p.bis} soit ${p.gelesen} minutes`);
        }

        if (brut.funktion != null) {
          o.ok(brut.funktion === z.schicht.funktion,
            `${nom} · la fonction de la Schicht est « ${z.schicht.funktion} » (cahier) — lu « ${brut.funktion} »`);
        }

        const ist = istUrteil(brut.istVon, brut.istBis);
        if (ist.erfasst || ist.halb) {
          bilan.ist_erfasst += 1;
          o.mesure(`ist_${woche.lundiIso}_${i}`, ist);
          o.ok(false,
            `${nom} · le cahier ne pose AUCUNE heure réelle (state:ist vide au rejeu), et la grille en montre une : ${ist.von || "—"}–${ist.bis || "—"}${ist.halb ? " (une seule borne)" : ""}`);
        } else {
          o.ok(true, `${nom} · aucune heure réelle saisie, comme le cahier le pose — la cellule Ist est vide, pas à zéro`);
        }
      }
    }

    o.mesure("bilan", bilan);
    o.ok(bilan.gebunden > 0,
      `au moins une ligne de la grille a pu être rapportée à SA Schicht du cahier (liées ${bilan.gebunden}, ambiguës ${bilan.mehrdeutig}, hors cahier ${bilan.ohneSol}, illisibles ${bilan.unlesbar})`);
    o.ok(bilan.mehrdeutig === 0,
      `aucune ligne ambiguë dans la grille — ${bilan.mehrdeutig} trouvée(s)`);
  },
};
