// ============================================================
//  VT2609 · RECETTE « ma-tag, pas 2 » — L'EINSATZLEITUNG CONSTATE LA
//  DURCHFÜHRUNG D'UNE SCHICHT (voie 1, 11.09.2026).
//
//  LE GESTE. Le Drehbuch écrit « M01 confirme sa Schicht (B05 06:00-18:00),
//  Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung) ». Le
//  premier pas appartient au Mitarbeiter (voie 2, rz-ma-schicht) ; celui-ci
//  est le SECOND : après la Schicht, l'Einsatzleitung dit qu'elle a bien eu
//  lieu. Paramètres : { maId, baustelle, von, bis }.
//
//  CE QU'EST LE CONSTAT, ET CE QU'IL N'EST PAS (src/modules/durchfuehrung/
//  logic.js, en-tête) : ce n'est NI la Bestätigung (une promesse, faite
//  AVANT par le Mitarbeiter), NI le statut de la Schicht (Erfolgreich /
//  Ausfall / Storniert, qui vaut pour le chantier entier). C'est un fait
//  par personne et par Schicht, et c'est LUI, et lui seul, qui commande la
//  paie (`durchfuehrungStatus`, src/lib/woche.js l.17). Il n'exige AUCUNE
//  Bestätigung préalable : `arbeitsliste` (logic.js l.250) ne filtre que
//  sur « la Schicht est terminée » et « elle n'est pas annulée » — une
//  Schicht non confirmée reste constatable, et c'est voulu (« le terrain ne
//  dépend pas d'un clic »).
//
//  L'HEURE. Une Schicht ne se constate qu'une fois FINIE : `istFaellig`
//  (logic.js l.201) compare `jetzt` à la fin du jour de la Schicht, et
//  compte le lendemain quand la fin est antérieure au début (service de
//  nuit 22:00-06:00). La recette avance donc l'horloge de la page à la plus
//  TARDIVE des fins de ses gestes, plus cinq minutes, et RECHARGE : la
//  liste de travail est mémoïsée sur `[week, q.data, jetzt, einsaetze]`
//  (hooks.js l.17-20) avec `jetzt` indéfini — elle ne relit l'heure qu'au
//  remontage du panneau ou à un changement du magasin. Un lauf qui
//  couvrirait PLUSIEURS jours devrait donc avancer l'horloge jour par jour
//  et recharger entre deux ; pour un jour, une fois suffit.
//
//  DEUX ÉCRITURES, PAS UNE. Le constat ✓ Durchgeführt (bouton `.bst-ok` de
//  la ligne, section « BEENDETE SCHICHTEN ») dit QUE la Schicht a eu lieu ;
//  les Ist-Zeiten de la « PRÄSENZ-KONTROLLE » disent COMBIEN — et depuis
//  ISTZEIT_PFLICHT_AB (01.09.2026) l'Ampel de clôture du Kasten les EXIGE
//  (App.jsx l.5780-5790 : sans elles, « die Schicht zählt sonst 0 Stunden »).
//  Le cahier dit « les heures du plan, sans écart » : la recette pose donc
//  von et bis du geste, et le verdict lit les DEUX faits.
//
//  LE VERDICT SE PREND APRÈS UN RECHARGEMENT, comme pour la pose : un chip
//  qui vient de changer sous React ne prouve pas que le serveur l'a gardé.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, uhrLesen, maName, baustelleName, texte, verlauf, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, zurDurchfuehrung, wocheSichern, endeIso,
  klickSelektor, toastsHorchen, toastsHolen, norm,
} from "./_rz-el-gemeinsam.mjs";

/** Les deux phrases de refus d'écriture : la collision de version du plan
 *  (`KOLLISION_MELDUNG`) et celle du miroir (`spiegelSchreiben`, App.jsx
 *  l.1187) — deux textes pour un même fait, il faut lire les deux. */
const istKollisionsToast = (toasts) => (toasts || []).some((t) =>
  /zwischenzeitlich ge[äa]ndert|anderes Ger[äa]t war schneller|modifi[ée]es entre-temps|changed in the meantime/i.test(t.text || ""));

/** Les heures se comparent sans se soucier du tiret : la colonne « Soll »
 *  écrit « 06:00–18:00 » avec un tiret demi-cadratin (PraesenzKontrolle
 *  l.559), le Kasten et le geste écrivent « 06:00-18:00 ». */
const zeitNorm = (s) => norm(s).replace(/[–—]/g, "-").replace(/\s*-\s*/g, "-");

/** Les lignes de « BEENDETE SCHICHTEN ». La section « WAS ANDERS WAR »
 *  emprunte la même classe `.kf-item` : on ne garde que celles dont le titre
 *  est une PERSONNE (« 👤 … », DurchfuehrungBoard l.495), jamais un chantier
 *  (« 🚧 … », l.350). */
const zeilenLesen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))))
    .map((x, i) => ({
      i,
      name: t(x.querySelector(".kf-item-t")).replace(/^👤\s*/, ""),
      kopf: t(x.querySelector(".kf-item-g")),
      chip: t(x.querySelector(".kf-item-h .kf-chip")),
      klasse: String(x.className || ""),
      knoepfe: [...x.querySelectorAll(".kf-lt-akt button")].map((b) => t(b)),
      hat_durchgefuehrt: !!x.querySelector(".kf-lt-akt button.bst-ok"),
    }));
});

/** « ✓ Durchgeführt » de la ligne `i`. On vise la CLASSE (`.bst-ok`), pas le
 *  texte : « ✗ Nicht durchgeführt » porte le même mot, dans les six langues,
 *  et le geste qui se trompe de bouton retire une paie. */
const durchfuehrtKlicken = (page, i) => page.evaluate((i) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zeilen = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
  const z = zeilen[i];
  if (!z) return { ok: false, grund: "ligne absente" };
  const b = z.querySelector(".kf-lt-akt button.bst-ok");
  if (!b) return { ok: false, grund: "la ligne n'offre pas « ✓ Durchgeführt » (droit refusé, ou déjà constatée)" };
  if (b.disabled) return { ok: false, grund: "le bouton « ✓ Durchgeführt » est désactivé" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true, text: t(b) };
}, i);

/** Les cartes de la « PRÄSENZ-KONTROLLE » et leurs lignes (Soll, Ist, statut). */
const praesenzLesen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".pkx .pkx-card")].map((c, ci) => ({
    ci,
    baustelle: t(c.querySelector(".pkx-h b")),
    tag: t(c.querySelector(".pkx-tag")),
    zeilen: [...c.querySelectorAll(".pkx-row")].map((r, ri) => {
      const felder = [...r.querySelectorAll(".pkx-ist input")];
      return {
        ri,
        name: t(r.querySelector(".pkx-name b")),
        soll: t(r.querySelector(".pk-soll")),
        ist_felder: felder.length,
        ist: felder.length ? { von: felder[0].value, bis: felder[1] ? felder[1].value : "" }
          : { text: t(r.querySelector(".pkx-ist")) },
        differenz: t(r.querySelector(".pk-diff")),
        status: t(r.querySelector(".pk-status")),
      };
    }),
  }));
});

/** Pose une Ist-Zeit. Les deux champs sont NON contrôlés (`defaultValue`) et
 *  l'app n'écrit qu'au blur (`istSetzen`, PraesenzKontrolle l.421) : on pose
 *  la valeur, puis on quitte le champ. */
const istSetzen = (page, ci, ri, idx, wert) => page.evaluate(({ ci, ri, idx, wert }) => {
  const c = [...document.querySelectorAll(".pkx .pkx-card")][ci];
  const r = c ? [...c.querySelectorAll(".pkx-row")][ri] : null;
  const el = r ? [...r.querySelectorAll(".pkx-ist input")][idx] : null;
  if (!el) return false;
  el.scrollIntoView({ block: "center" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, { ci, ri, idx, wert });

/** Le repos laissé à UNE écriture : `state:ist` part par `spiegelSchreiben`
 *  (App.jsx l.1184), un `sSet` NU — ni retardé ni sérialisé. Deux poses trop
 *  rapprochées se refusent l'une l'autre en compare-and-swap. */
const SCHREIBEN_MS = 1900;

export const probe = {
  nom: "rz-el-durchfuehrung",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-tag pas 2 (DREHBUCH-14-TAGE.json, profil einsatzleiter) — le constat de Durchführung à l'heure de fin, relu après rechargement",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    o.mesure("rz_gesten", gesten.map((g) => ({ id: g.id, tag: g.tag, params: g.params })));
    if (!gesten.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const alleBlockiert = (grund) => { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, grund); };
    const zeit = (g) => `${g.params.von}-${g.params.bis}`;

    const start = await anfangEinsatzleitung(page, o);
    o.mesure("rz_anfang", start);
    o.ok(start.ok, `la session de l'Einsatzleitung est vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { alleBlockiert(start.grund); return; }

    // ---------- 1. l'horloge, à la fin de la dernière Schicht ----------
    const tag = gesten[0].tag;
    // La fin de CHAQUE geste, puis la plus tardive : c'est elle qui décide
    // l'instant du tour de constats. Jamais AVANT une fin, jamais en arrière.
    const enden = gesten.map((g) => ({ id: g.id, ende: endeIso(g.tag, g.params.von, g.params.bis, 0) }));
    let zielIso = null;
    for (const g of gesten) {
      const e = endeIso(g.tag, g.params.von, g.params.bis, 5);
      if (e && (!zielIso || new Date(e).getTime() > new Date(zielIso).getTime())) zielIso = e;
    }
    o.mesure("rz_uhr_ziel", { enden, ziel: zielIso, vorher: await uhrLesen(page) });
    if (!zielIso) { alleBlockiert("les heures du geste ne se lisent pas (von/bis)"); return; }
    await uhrSetzen(page, zielIso);
    await schreibungenAbwarten(page, 90); await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    o.mesure("rz_uhr_nach_reload", await uhrLesen(page));

    // ---------- 2. la semaine, puis le board ----------
    /** L'écran de travail : la semaine se CHOISIT sur le Wochenplan (le seul
     *  qui rende la mosaïque où la vérifier), et l'index de semaine survit au
     *  changement de vue — il vit dans l'écran Dispo, pas dans le panneau. */
    const zumBoard = async () => {
      const nav1 = await zumWochenplan(page, o);
      if (!nav1.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${nav1.grund || nav1.aktiv}` };
      const w = await wocheSichern(page, o, tag);
      if (!w.ok) return { ok: false, grund: `la semaine du ${tag} n'est pas affichée : ${w.wie}` };
      const nav2 = await zurDurchfuehrung(page, o);
      if (!nav2.ok) return { ok: false, grund: `l'entrée « Durchführung » n'est pas atteignable : ${nav2.grund || nav2.aktiv}` };
      await o.attendre(2500);
      // « Alle » plutôt que « Nur offene » : une ligne constatée QUITTE la
      // liste sous le filtre par défaut (DurchfuehrungBoard l.96), et la
      // recette ne pourrait plus la relire.
      const filter = await klickSelektor(page, ".sec-act button.btn-ghost.sm", { text: "Alle", genau: true });
      await o.attendre(1500);
      return { ok: true, woche: w, filter };
    };

    const ankunft = await zumBoard();
    o.mesure("rz_ankunft", ankunft);
    o.ok(ankunft.ok, `l'écran « Durchführung » de la semaine du ${tag} est ouvert${ankunft.ok ? "" : " — " + ankunft.grund}`);
    if (!ankunft.ok) { alleBlockiert(ankunft.grund); return; }

    const vorher = await zeilenLesen(page);
    const praesenzVorher = await praesenzLesen(page);
    o.mesure("rz_zeilen_vorher", vorher);
    o.mesure("rz_praesenz_vorher", praesenzVorher);
    o.ok(vorher.length > 0,
      `la liste « BEENDETE SCHICHTEN » porte des Schichten terminées à ${String(zielIso).slice(11, 16)} (lu ${vorher.length})`);

    // ---------- 3. le constat, geste par geste ----------
    const findeZeile = (zeilen, g) => {
      const nom = maName(g.params.maId);
      const bs = baustelleName(g.params.baustelle);
      const kandidaten = zeilen.filter((z) => norm(z.name) === norm(nom));
      return kandidaten.find((z) => norm(z.kopf).includes(norm(bs)) && zeitNorm(z.kopf).includes(zeitNorm(zeit(g))))
        || kandidaten.find((z) => norm(z.kopf).includes(norm(bs)))
        || null;
    };
    const findePraesenz = (karten, g) => {
      const nom = maName(g.params.maId);
      const bs = baustelleName(g.params.baustelle);
      for (const k of karten) {
        if (norm(k.baustelle) !== norm(bs)) continue;
        for (const z of k.zeilen) {
          if (norm(z.name) !== norm(nom)) continue;
          if (z.soll && zeitNorm(z.soll) !== zeitNorm(zeit(g))) continue;
          return { ci: k.ci, ri: z.ri, zeile: z, karte: { baustelle: k.baustelle, tag: k.tag } };
        }
      }
      return null;
    };

    const taten = {};
    for (const g of gesten) {
      const schritte = { ma: maName(g.params.maId), baustelle: baustelleName(g.params.baustelle), zeit: zeit(g) };
      try {
        await toastsHolen(page);

        // 3a. les Ist-Zeiten : les heures du plan, sans écart.
        const karten = await praesenzLesen(page);
        const treffer = findePraesenz(karten, g);
        if (!treffer) {
          schritte.praesenz = { gefunden: false, karten: karten.map((k) => ({ b: k.baustelle, n: k.zeilen.map((z) => z.name) })).slice(0, 20) };
        } else {
          schritte.praesenz = { gefunden: true, ci: treffer.ci, ri: treffer.ri, vorher: treffer.zeile.ist, felder: treffer.zeile.ist_felder };
          if (!treffer.zeile.ist_felder) {
            schritte.praesenz.grund = "la ligne n'offre aucun champ Ist (contrôle clos, ou droit d'écriture refusé)";
          } else {
            if (norm(treffer.zeile.ist.von) !== norm(g.params.von)) {
              schritte.ist_von = await istSetzen(page, treffer.ci, treffer.ri, 0, g.params.von);
              await o.attendre(SCHREIBEN_MS);
            }
            if (norm(treffer.zeile.ist.bis) !== norm(g.params.bis)) {
              schritte.ist_bis = await istSetzen(page, treffer.ci, treffer.ri, 1, g.params.bis);
              await o.attendre(SCHREIBEN_MS);
            }
            // 11.09.2026 — LAUF 2, jour 2 : quatre Schichten de l'après-midi (13:00-19:00)
            // relisaient « —–— » après le constat alors que les deux poses avaient été
            // faites. `state:ist` part par un sSet nu : une écriture concurrente (le
            // Feierabend de l'homme à la même heure de test) la refuse en compare-and-swap.
            // On RELIT la ligne avant le constat et on repose UNE fois ce qui manque, tant
            // que les champs sont encore ouverts.
            const relu = findePraesenz(await praesenzLesen(page), g);
            if (relu && relu.zeile.ist_felder) {
              const fehltVon = norm(relu.zeile.ist.von) !== norm(g.params.von);
              const fehltBis = norm(relu.zeile.ist.bis) !== norm(g.params.bis);
              if (fehltVon || fehltBis) {
                schritte.ist_nachgesetzt = { von: fehltVon, bis: fehltBis };
                if (fehltVon) { await istSetzen(page, relu.ci, relu.ri, 0, g.params.von); await o.attendre(SCHREIBEN_MS); }
                if (fehltBis) { await istSetzen(page, relu.ci, relu.ri, 1, g.params.bis); await o.attendre(SCHREIBEN_MS); }
              }
            }
          }
        }

        // 3b. le constat. La liste se RE-TRIE à chaque constat (les ouvertes
        //     d'abord, logic.js l.270) : on la relit avant de viser.
        const zeilen = await zeilenLesen(page);
        const z = findeZeile(zeilen, g);
        schritte.zeile = z ? { i: z.i, name: z.name, kopf: z.kopf, chip: z.chip } : null;
        if (!z) {
          schritte.alle_zeilen = zeilen.map((x) => ({ name: x.name, kopf: x.kopf, chip: x.chip })).slice(0, 24);
          taten[g.id] = { ok: false, schritte, grund: "la Schicht n'est pas dans la liste « BEENDETE SCHICHTEN »" };
          continue;
        }
        if (/durchgef/i.test(z.chip) && !/nicht/i.test(z.chip)) {
          schritte.schon = true;                       // déjà constatée : on ne reclique pas
        } else {
          schritte.klick = await durchfuehrtKlicken(page, z.i);
          if (!schritte.klick.ok) {
            taten[g.id] = { ok: false, schritte, grund: schritte.klick.grund };
            continue;
          }
          // 11.09.2026 — LAUF 2, jour 4 (dimanche) : treize constats perdus. Le clic était
          // bon, mais chaque acte de l'app réécrit tout `state:eventlog` (250 Ko, 6 478
          // versions en quatre jours) et l'archive (355 Ko) : l'écriture met plusieurs
          // secondes, et le rechargement qui suivait 1,9 s plus tard la COUPAIT en vol.
          // On attend le toast de l'app (succès ou erreur), jusqu'à 60 s, avant de
          // poursuivre ; la durée est mesurée (toast_wartezeit_s), jamais supposée.
          const t0 = Date.now();
          let gehoert = [];
          // 11.09.2026 — LAUF 2, jour 8 : la page GÈLE après le clic (machine saturée : le
          // relevé des toasts dépasse le protocolTimeout, « callFunctionOn timed out ») et
          // l'exception faisait tomber le geste ET les suivants. Le gel n'est pas un verdict :
          // on le note, on cesse d'attendre le toast, et c'est la relecture après
          // rechargement (étape 4, qui attend la page) qui tranche.
          for (let i = 0; i < 120 && !gehoert.length; i++) {
            await o.attendre(500);
            try { gehoert = await toastsHolen(page); }
            catch (e) { schritte.toast_fehler = String((e && e.message) || e).slice(0, 120); break; }
          }
          schritte.toast_wartezeit_s = Math.round((Date.now() - t0) / 100) / 10;
          schritte.toasts = gehoert;
        }
        if (!schritte.toasts) schritte.toasts = await toastsHolen(page);
        taten[g.id] = { ok: true, schritte };
      } catch (e) {
        taten[g.id] = { ok: false, schritte, grund: String((e && e.message) || e).slice(0, 200) };
      }
    }
    o.mesure("rz_taten", taten);
    await page.screenshot({ path: `v10-rz-el-durchfuehrung-${tag}-board.jpeg` });

    // ---------- 4. LE RECHARGEMENT : le constat revient-il du serveur ? ----------
    // 11.09.2026 — jour 8 : quatorze écritures en vol coupées par ce rechargement sur une
    // page gelée. On attend que la page réponde et n'ait plus rien en vol, jusqu'à 7 min
    // (le temps d'un gel mesuré), et on mesure ; un rechargement sur une page encore
    // occupée est un fait consigné (`rz_reload_trotz_flug`), jamais un silence.
    const ruhe = await schreibungenAbwarten(page, 420);
    o.mesure("rz_ruhe_vor_reload", ruhe);
    if (!ruhe.ok) o.mesure("rz_reload_trotz_flug", ruhe);
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const zurueck = await zumBoard();
    o.mesure("rz_ankunft_nach_reload", zurueck);
    if (!zurueck.ok) { alleBlockiert(`après rechargement, l'écran Durchführung n'est pas relisible : ${zurueck.grund}`); return; }
    const nachher = await zeilenLesen(page);
    const praesenzNachher = await praesenzLesen(page);
    o.mesure("rz_zeilen_nachher", nachher);
    o.mesure("rz_praesenz_nachher", praesenzNachher);

    // ---------- 5. le verdict ----------
    for (const g of gesten) {
      const tat = taten[g.id] || {};
      try {
        const z = findeZeile(nachher, g);
        const pr = findePraesenz(praesenzNachher, g);
        const lu = {
          zeile: z ? { name: z.name, kopf: z.kopf, chip: z.chip, klasse: z.klasse } : null,
          praesenz: pr ? { baustelle: pr.karte.baustelle, soll: pr.zeile.soll, ist: pr.zeile.ist, differenz: pr.zeile.differenz, status: pr.zeile.status } : null,
        };
        if (!z) {
          const toasts = (tat.schritte && tat.schritte.toasts) || [];
          const grund = istKollisionsToast(toasts)
            ? `le constat a été refusé par le serveur (collision de version) : « ${toasts.map((t) => t.text).join(" · ").slice(0, 200) }»`
            : (tat.grund || "la Schicht n'est pas relisible dans « BEENDETE SCHICHTEN » après rechargement");
          gesteErgebnis(o, g, "BLOCKED", { ...lu, alle: nachher.map((x) => ({ name: x.name, kopf: x.kopf, chip: x.chip })).slice(0, 24) }, grund);
          continue;
        }
        const fehler = [];
        const constate = /durchgef/i.test(z.chip) && !/nicht/i.test(z.chip);
        if (!constate) fehler.push(`la ligne se relit « ${z.chip} » et non « ✓ Durchgeführt »`);
        if (!zeitNorm(z.kopf).includes(zeitNorm(zeit(g)))) fehler.push(`la ligne ne porte pas les heures « ${zeit(g)} » (lu « ${z.kopf} »)`);
        if (!pr) fehler.push("la Präsenz-Kontrolle ne rend aucune ligne pour cette Schicht");
        else {
          const ist = pr.zeile.ist || {};
          if (norm(ist.von) !== norm(g.params.von) || norm(ist.bis) !== norm(g.params.bis)) {
            fehler.push(`les Ist-Zeiten se relisent « ${ist.von || "—"}–${ist.bis || "—"} » au lieu de « ${g.params.von}–${g.params.bis} »`
              + ((tat.schritte && tat.schritte.praesenz && tat.schritte.praesenz.grund) ? ` (${tat.schritte.praesenz.grund})` : ""));
          }
        }
        gesteErgebnis(o, g, fehler.length ? "FAIL" : "PASS", lu, fehler.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }

    o.mesure("rz_verlauf_am_schirm", await verlauf(page, 8));
    o.mesure("rz_seitentext", (await texte(page)).slice(0, 700));
    await page.screenshot({ path: `v10-rz-el-durchfuehrung-${tag}-nach-reload.jpeg` });
  },
};
