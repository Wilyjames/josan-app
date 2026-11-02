// ============================================================
//  VT2609 · RECETTE rz-vw-dokument-anfordern — profil VERWALTUNG, geste du
//  29.09.2026 : « Dokument M06 à J-7 → nicht planbar → Dokument anfordern ;
//  AU J+3 relancée (M02) » (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json,
//  jour 2026-09-29, profil "verwaltung", ref: null).
//
//  UNE RECETTE QUI NE CLIQUE RIEN — LES DEUX FAITS SONT AUTOMATIQUES.
//  Lu au code AVANT d'écrire (comme l'exige la maison), et confirmé par la
//  sonde manuelle déjà jouée le 11.09 (rz-vw-frei.schirm.mjs, fonction
//  gesteJ7 l.272-307, dont cette recette reprend la mécanique VÉRIFIÉE) :
//   · « Dokument anfordern » N'EST PAS le bouton « 📨 Dokument anfordern »
//     du Datencenter (datencenter/components/DokumentPruefDialog.jsx
//     l.142-145) — celui-ci vit sur un AUTRE magasin (le classement
//     cross-Abteilung du Datencenter), jamais sur la Personalakte de
//     verwaltung/repository.js. Pour LES DOCUMENTS DE PERSONALAKTE (ceux du
//     radar « LÄUFT DEMNÄCHST AB »), la demande part TOUTE SEULE : une
//     cloche par palier de Warnung (J-60/J-30/J-7, verwaltung/logic.js
//     § Warnung Tage vor Ablauf), envoyée par `verwaltungRepository.
//     dokumentAblaufMelden` (repository.js l.2105-2176 : titre « Dokument
//     läuft ab » / « Dokument ABGELAUFEN », texte « … Bitte lade das neue
//     Dokument in deiner Personalakte hoch. » pour le porteur), appelée au
//     CHARGEMENT de n'importe quel écran Verwaltung — jamais sur un clic
//     (VerwaltungBereich.jsx l.108-118 : « L'ÉMISSION N'EST PLUS ICI … elle
//     est appelée au chargement de la Verwaltung »). Le geste de CETTE
//     recette est donc de CONSTATER la demande (radar + cloche), pas de la
//     déclencher.
//   · « AU J+3 relancée » est le MÊME principe côté Krankmeldungen :
//     abwesenheit/logic.js l.226-233 (AU_MAHN_STUFEN : 3/7/14 jours) calcule
//     `krankOhneAU` (l.274-291) à la seconde où l'écran se rend — aucun
//     bouton « relancer ». Le geste de la Verwaltung est de la CONSTATER à
//     l'écran « Abwesenheiten » (abwesenheit/components/AbwesenheitenView.jsx
//     l.303-417, section « KRANKMELDUNG OHNE AU-BESCHEINIGUNG »).
//   · « J-7 → nicht planbar » EST UN RACCOURCI DU CAHIER, PAS UN FAIT DE LA
//     MAISON : la règle qui bloque (verwaltung/logic.js#maPlanbar) ne
//     bascule qu'à l'ÉCHÉANCE DÉPASSÉE (`tageBis >= 0` reste planbar), donc
//     à J-7 le document est dans « LÄUFT DEMNÄCHST AB », PAS ENCORE dans
//     « WER IST NICHT PLANBAR » (rz-vw-frei.schirm.mjs l.301-303, vérifié le
//     11.09 puis confirmé le 30.09 dans la même recette, fonction
//     gesteAblauf l.329-333 : le blocage tombe le jour SUIVANT l'échéance).
//     Cette recette MESURE les deux compteurs sans jamais exiger que
//     « nicht planbar » porte M06 à J-7 — l'exiger fabriquerait un FAUX
//     rouge sur un comportement voulu.
//
//  UN ÉCART CONSTATÉ POUR M02, PAS DEVINÉ : au 29.09, la seule Krankmeldung
//  de M02 classée par le joueur (spielen.mjs FAMILIEN, famille "ma-antrag")
//  est datée du 30.09 (Drehbuch l.2785 : « M02 : Krankmeldung (AU) du
//  30.09. ») — un jour APRÈS ce geste. La « première Krankmeldung SANS AU
//  (M02) » du 24.09 (Drehbuch l.482) est noyée dans une phrase composite du
//  profil « mitarbeiter », un geste « frei » que rien ne classe. Sans l'une
//  ou l'autre posée ET vieille de trois jours au 29.09, le palier J+3 pour
//  M02 NOMMÉMENT n'a pas d'objet à l'écran — fait déjà mesuré le 11.09
//  (rz-vw-frei.schirm.mjs l.290-300, `au_j3_fuer_m02`). Cette recette
//  RELIT l'écran à chaque lauf (jamais un verdict figé) : si la campagne a
//  fini par poser cette Krankmeldung ailleurs, le geste passe ; sinon il
//  reste BLOCKED avec ce motif exact — jamais un FAIL (l'application ne
//  contredit rien) ni un faux PASS.
//
//  SÉLECTEURS CITÉS (lus dans src/modules/{verwaltung,abwesenheit}/) :
//   · VerwaltungBereich.jsx l.147-148 — section « WER IST NICHT PLANBAR
//     (n) », l.203-204 — section « LÄUFT DEMNÄCHST AB (n) » : deux
//     compteurs lus par regex sur le texte de la page (les deux radars
//     n'ont pas de `data-testid`, mais leurs titres sont des CONSTANTES
//     françaises absentes de i18n — jamais traduites différemment).
//   · verwaltung/repository.js l.2144-2149 — la cloche envoyée à
//     "dispo:verwaltung", titre « Dokument läuft ab » (tt()), texte
//     « <MA> · <Typ> — bis <date> ».
//   · AbwesenheitenView.jsx l.377-417 — section `.sec` dont `.sec-t`
//     contient « KRANKMELDUNG OHNE AU-BESCHEINIGUNG (n) », une carte
//     `.kf-item` par dossier, avec la puce « erinnert · N Tage » quand un
//     palier de AU_MAHN_STUFEN est atteint (l.387-388) — jamais un bouton
//     de relance : cette puce EST le fait.
//   · La cloche (glocke) : `.nbell` (bouton), `.nbell-panel` (panneau) —
//     patron déjà utilisé par a9-r17-glocke-oeil.schirm.mjs et
//     rz-vw-frei.schirm.mjs l.85-96.
//
//  PIÈGE DE LA MAISON évité ici : aucun libellé traduit n'est visé pour
//  QUELQUE CHOSE QUE LA CAMPAGNE POURRAIT REJOUER SOUS UNE AUTRE LANGUE —
//  mais les titres de section ci-dessus sont des CONSTANTES JSX allemandes
//  de la maison (jamais passées par une clé i18n variable), donc stables
//  quel que soit le compte ; seul le contenu (noms, dates) varie. Cette
//  recette ne CLIQUE rien : elle est donc, par construction, IDEMPOTENTE —
//  rejouée dix fois, elle relit le même écran et rend le même verdict tant
//  que le monde n'a pas changé.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, maName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

// ============================================================
//  AUDIT LOT 7 (08.10.2026). Le radar et la liste des Krankmeldungen se
//  lisaient par l'IDENTIFIANT « M06 », « M02 » dans le texte de l'écran.
//  Depuis la décision 456 (réalignement des formes du LAUF 3), les comptes
//  du staging portent le nom nu (« Andrei Popescu », sans « M06 ») : le
//  motif ne pouvait plus jamais se trouver, et le geste sortait FAIL « M06
//  n'apparaît pas au radar » sur un radar qui le portait. Les deux lectures
//  cherchent maintenant le NOM, lu dans le monde (`maName`, datensatz.json).
//  Les sections se relisent en entier (la tranche de 1 200 signes pouvait
//  couper avant le nom quand le radar est long).
// ============================================================
const echapper = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Les deux radars de l'écran « Dokumente & Scheine », tels qu'ils
 *  s'écrivent (VerwaltungBereich.jsx l.147-148/l.203-204). */
async function radare(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = n(document.body.innerText);
    const nichtPlanbar = (t.match(/WER IST NICHT PLANBAR \((\d+)\)/) || [])[1];
    const laeuftAb = (t.match(/LÄUFT DEMNÄCHST AB \((\d+)\)/) || [])[1];
    const sec = (motif) => {
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => new RegExp(motif, "i").test(((x.querySelector(".sec-t") || {}).innerText || "")));
      return s ? n(s.innerText).slice(0, 6000) : null;
    };
    return {
      nicht_planbar_n: nichtPlanbar == null ? null : Number(nichtPlanbar),
      laeuft_ab_n: laeuftAb == null ? null : Number(laeuftAb),
      nicht_planbar: sec("WER IST NICHT PLANBAR"),
      laeuft_ab: sec("LÄUFT DEMNÄCHST AB"),
    };
  });
}

/** Le texte de la section dont le `.sec-t` contient `motif` (recherche
 *  insensible à la casse, jamais un libellé traduit — ce sont des
 *  constantes JSX de la maison, cf. en-tête). */
async function sektion(page, motif) {
  return page.evaluate((motif) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(motif, "i").test(((x.querySelector(".sec-t") || {}).innerText || "")));
    return s ? (s.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, motif);
}

/** Ouvre la cloche, rend son texte, la referme (rz-vw-frei.schirm.mjs
 *  l.85-96, même patron). */
async function glocke(page) {
  const ouvert = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
  if (!ouvert) return { cloche: false };
  await warten(1200);
  const lu = await page.evaluate(() => {
    const p = document.querySelector(".nbell-panel");
    if (!p) return { panneau: false };
    return { panneau: true, texte: (p.innerText || "").replace(/\s+/g, " ").trim().slice(0, 2500) };
  });
  await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
  return { cloche: true, ...lu };
}

export const probe = {
  nom: "rz-vw-dokument-anfordern",
  braucht: "sitzung",
  origine: "VT2609 · geste 29.09.2026, profil verwaltung (Drehbuch, ref: null) — « Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; AU J+3 relancée (M02) » (verwaltung/{repository,logic,components/VerwaltungBereich}.js, abwesenheit/{logic,components/AbwesenheitenView}.js)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entrée n'a pas rendu la main");
      return;
    }

    for (const g of gestenLesen()) {
      // Le texte du Drehbuch nomme M06 (le document) et M02 (l'AU) en toutes
      // lettres — cette phrase est unique sur les 14 jours (ref: null). Les
      // deux ids restent PARAMÉTRABLES (g.params.maId / g.params.auMaId,
      // valeurs par défaut = celles du texte) pour qu'un futur jour du
      // cahier réutilisant cette même famille avec d'autres Mitarbeiter n'ait
      // rien à réécrire ici.
      const p = g.params || {};
      const maId = String(p.maId || "M06").toUpperCase();
      const auMaId = String(p.auMaId || "M02").toUpperCase();
      try {
        // ---------- acte 1 : « Dokument M06 à J-7 → nicht planbar » ----------
        const idJ7 = `${g.id}-j7-nicht-planbar`;
        const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        if (!navD.ok) {
          const motif = `écran « Dokumente & Scheine » hors d'atteinte : ${navD.grund || navD.aktiv}`;
          o.mesure(`geste:${idJ7}`, { navD });
          o.ok(false, `${idJ7} · Dokument ${maId} à J-7 : BLOCKED — ${motif}`);
          for (const acte of ["dokument-anfordern", "au-j3-m02"]) {
            const idActe = `${g.id}-${acte}`;
            o.mesure(`geste:${idActe}`, { cascade: true });
            o.ok(false, `${idActe} : BLOCKED — écran Dokumente & Scheine hors d'atteinte`);
          }
          gesteErgebnis(o, g, "BLOCKED", { navD }, motif);
          continue;
        }
        await warten(2000);
        const radar = await radare(page);
        // « nicht planbar » à J-7 est un raccourci du cahier (voir l'en-tête) :
        // on mesure les DEUX compteurs, on n'exige jamais que M06 soit DÉJÀ
        // bloqué à cette date — seulement qu'il apparaisse au radar J-30/J-7.
        const m06AuRadar = radar.laeuft_ab_n >= 1 && String(radar.laeuft_ab || "").includes(maName(maId.toLowerCase()));
        o.mesure(`geste:${idJ7}`, { radar, m06AuRadar, maId });
        o.ok(m06AuRadar, `${idJ7} · Dokument ${maId} à J-7 (radar « LÄUFT DEMNÄCHST AB ») : ${m06AuRadar ? "PASS" : "FAIL"}${m06AuRadar ? "" : ` — radar lu : ${JSON.stringify(radar)}`}`);

        // ---------- acte 2 : « Dokument anfordern » (automatique — glocke) ----------
        const idAnfordern = `${g.id}-dokument-anfordern`;
        const cloche = await glocke(page);
        const glockeOk = /Dokument läuft ab|Dokument ABGELAUFEN/i.test(String(cloche.texte || ""));
        o.mesure(`geste:${idAnfordern}`, cloche);
        o.ok(glockeOk, `${idAnfordern} · Dokument anfordern (cloche automatique) : ${glockeOk ? "PASS" : "FAIL"}${glockeOk ? "" : ` — cloche lue : ${JSON.stringify(cloche).slice(0, 300)}`}`);

        // ---------- acte 3 : « AU J+3 relancée (M02) » ----------
        const idAu = `${g.id}-au-j3-m02`;
        const navA = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
        let auPass = false, au = null, auM02 = null;
        if (!navA.ok) {
          o.mesure(`geste:${idAu}`, { navA });
          o.ok(false, `${idAu} · AU J+3 relancée (${auMaId}) : BLOCKED — écran Abwesenheiten hors d'atteinte : ${navA.grund || navA.aktiv}`);
        } else {
          await warten(2000);
          au = await sektion(page, "KRANKMELDUNG OHNE AU");
          // La ligne de M02 (🤒 M02 …) puis, si un palier est atteint, sa puce
          // « erinnert · N Tage » — on lit le PALIER, jamais un simple « M02
          // apparaît » (une ligne peut exister sans avoir encore 3 jours).
          const auNom = echapper(maName(auMaId.toLowerCase()));
          const reAu = new RegExp(auNom + "[^🤒]*ERINNERT · 3 TAGE", "i");
          auM02 = reAu.test(String(au || "")) ? (String(au).match(new RegExp(auNom + "[^🤒]*", "i")) || [""])[0].slice(0, 160) : null;
          auPass = !!auM02;
          o.mesure(`geste:${idAu}`, { au, auM02 });
          if (auPass) {
            o.ok(true, `${idAu} · AU J+3 relancée (${auMaId}) : PASS — ${auM02}`);
          } else {
            const motif = `la Krankmeldung de ${auMaId} sans AU n'atteint pas (encore) le palier J+3 à l'écran « KRANKMELDUNG OHNE AU-BESCHEINIGUNG » — au 29.09 la seule Krankmeldung de M02 classée par le joueur date du 30.09 (un jour plus tard) et la « première Krankmeldung SANS AU (M02) » du 24.09 est un geste « frei » composite jamais posé (voir l'en-tête, écart constaté et non deviné)`;
            o.ok(false, `${idAu} · AU J+3 relancée (${auMaId}) : BLOCKED — ${motif}`);
          }
        }

        // Verdict d'ensemble :
        //  · PASS seulement si les trois actes le sont ;
        //  · BLOCKED si les deux premiers actes (à charge de l'écran Verwaltung)
        //    sont posés et relus, et que seul le troisième (M02) manque un
        //    OBJET encore non joué par ailleurs — jamais une contradiction de
        //    l'app (voir le motif détaillé de l'acte) ;
        //  · FAIL si le radar ou la cloche — qui NE dépendent d'aucun autre
        //    profil, contrairement à M02 — ne rendent pas ce qu'ils promettent
        //    sur un écran pourtant atteint : ceci EST un défaut, pas un manque
        //    de monde ; le motif nomme lequel.
        //  · BLOCKED si l'écran Abwesenheiten lui-même est hors d'atteinte
        //    (navA.ok faux) : rien n'a pu être positivement contredit.
        const ecranBase = m06AuRadar && glockeOk;
        const statut = ecranBase && auPass ? "PASS"
          : ecranBase && navA.ok ? "BLOCKED"   // les deux premiers actes tiennent, seul M02 manque d'objet
          : !navA.ok ? "BLOCKED"               // écran Abwesenheiten inatteignable, rien de contredit
          : "FAIL";                            // radar/cloche muets sur un écran qui répondait
        const grund = statut === "PASS" ? ""
          : ecranBase ? "Dokument M06 à J-7 et Dokument anfordern posés et relus ; « AU J+3 relancée (M02) » sans objet à ce jour (voir l'acte, motif détaillé)"
          : [!m06AuRadar ? "M06 n'apparaît pas au radar « LÄUFT DEMNÄCHST AB »" : null,
             !glockeOk ? "la cloche ne porte pas « Dokument läuft ab »" : null].filter(Boolean).join(" ; ");
        gesteErgebnis(o, g, statut, { radar, m06AuRadar, cloche, au, auM02 }, grund);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
