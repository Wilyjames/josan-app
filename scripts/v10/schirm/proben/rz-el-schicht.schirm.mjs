// ============================================================
//  VT2609 · RECETTE « schicht » — L'EINSATZLEITUNG POSE UNE SCHICHT AU
//  WOCHENPLAN (voie 1, 11.09.2026).
//
//  LE GESTE, TEL QUE LE DREHBUCH LE NOMME : « Schicht M01 · VT2609-B05
//  Darmstadt · 100 SI · 06:00-18:00 ». Le joueur le traduit en paramètres
//  { maId, baustelle, code, von, bis, sonntag, samstag, buero, nacht } et
//  cette recette le pose à l'écran, sous le compte de l'Einsatzleitung.
//
//  UNE SCHICHT = UN KASTEN. Le monde de référence (WELT-VOLL-DUMP.json,
//  `plan:week:21.09-27.09.26`) porte DIX-HUIT blocs pour la semaine du
//  24.09 : un par Schicht, chacun avec SON heure et SON unique ligne de
//  Mitarbeiter. Ce n'est pas un détail de forme — le 24.09, la B01 porte
//  deux Schichten de 06:00-18:00 et une de 13:00-19:00 (le Bürotag du
//  matin de M05), et l'heure du Kasten vit sur le JOUR (`days[d].uhrzeit`,
//  App.jsx l.5807), pas sur la personne : trois hommes dans un seul Kasten
//  ne pourraient pas porter trois horaires. La recette crée donc un Kasten
//  par geste, comme le fait l'oracle.
//
//  LE CHEMIN, LU DANS App.jsx (jamais deviné) :
//   1. `button.wm-slot` de la colonne du jour → `addForDay(d)` (l.4512) :
//      un bloc neuf, `days[d].uhrzeit = "07:00-15:00"`, et le Kasten OUVERT.
//   2. `input.k2-name` → `setTitle` (l.4776) : le nom ne se pose que sur
//      les jours qui portent déjà quelque chose — donc sur CE jour, puisque
//      l'heure par défaut vient d'y être écrite.
//   3. `input.k2-in.t` → `setDay(bi,d,"uhrzeit",v)` (l.5137).
//   4. `button.btn-addp` → `addP(bi,d)` (l.5267) : la ligne neuve.
//   5. la FONCTION d'abord (`select.k2-in.cell`), le NOM ensuite : la porte
//      du plan (`zellenEntscheidung` → `darfEingeplantWerden`, l.5430) juge
//      le nom AVEC la fonction déjà posée dans la cellule.
//
//  ------------------------------------------------------------
//  LE RYTHME EST UNE PIÈCE DE LA RECETTE, PAS UN CONFORT.
//
//  Mesuré le 11.09 sur le staging, premier lauf des quinze gestes : les
//  cinq premiers passent, le sixième reçoit « Daten wurden zwischenzeitlich
//  geändert » et les dix derniers avec lui — quinze Schichten à l'écran,
//  SIX au serveur. La cause n'est pas la vitesse en soi : `schreibFile`
//  (src/lib/schreibfile.js) RETARDE les écritures de 400 ms mais ne les
//  SÉRIALISE pas — son minuteur appelle `jetztSchreiben` sans attendre
//  l'écriture précédente. Deux écritures de la même clé peuvent donc voler
//  ensemble ; la seconde part avec la version d'avant la première, le
//  serveur la refuse (CAS), et `nachKollision` (storage.js l.404) ferme
//  alors la clé jusqu'à une LECTURE FRAÎCHE. Le défaut est consigné dans
//  BEFUNDE.jsonl ; ici, la recette fait deux choses :
//   · elle GROUPE les champs d'un même Kasten dans la fenêtre de 400 ms
//     (une écriture au lieu de quatre) puis LAISSE PARTIR l'écriture avant
//     le geste suivant — c'est ce qu'un humain fait sans y penser ;
//   · si la collision survient quand même, elle RECHARGE la page (la
//     lecture fraîche rouvre la clé) et REJOUE le geste. Poser deux fois
//     n'est pas un risque : la pose est idempotente (voir plus bas).
//  ------------------------------------------------------------
//
//  LE VERDICT SE PREND APRÈS UN RECHARGEMENT. Relire un champ qu'on vient
//  de remplir ne prouve que React ; la Schicht n'existe que si elle revient
//  du serveur — c'est exactement ce que le lauf du 11.09 a montré.
//
//  Elle n'active AUCUN mode démo (contrairement à
//  `m8-k0345-schicht-lebenszyklus`, qui pose `sessionStorage.josan_demo`
//  pour ne rien écrire) : la campagne écrit pour de vrai sur le staging.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, maName, baustelleName, verlauf, DATENSATZ } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, wocheSichern, tagIndex, montagVon, alsDatum,
  kastenAnlegen, kastenLesen, kastenSchliessen, kartenLesen, karteOeffnen,
  feldSetzen, feldVerlassen, klickSelektor, anrSetzen, toastsHorchen, toastsHolen, norm,
} from "./_rz-el-gemeinsam.mjs";

/** Le sol du monde, par clé de Baustelle : le nom d'affichage, le client et
 *  l'A-Nummer. Le geste ne porte que la clé ; le reste appartient au monde
 *  (src/__tests__/vt2609/welt/datensatz.json), jamais à cette recette. */
const BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || [])
  .map((b) => [b.key, { name: b.name, kunde: b.kunde || "", anr: b.anr || "" }]));

/** Le temps qu'on laisse à UNE écriture de la semaine pour aller au serveur :
 *  les 400 ms de repos de `schreibFile` plus le voyage. En dessous, deux
 *  écritures de la même clé volent ensemble et la seconde est refusée. */
const SCHREIBEN_MS = 2100;

/** La phrase du refus de version (`KOLLISION_MELDUNG`, src/lib/storage.js). */
const istKollisionsToast = (toasts) => (toasts || [])
  .some((t) => /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps|changed in the meantime/i.test(t.text || ""));

/** Écrit dans la DERNIÈRE ligne de la table d'équipe du Kasten ouvert.
 *  `feld` vaut "funktion" (le `<select>`) ou "gemeldet" (le premier
 *  `input.k2-in.cell` de la ligne — le second est « Abgerechnet als »). */
const zeileSetzen = (page, feld, wert) => page.evaluate(({ feld, wert }) => {
  const zeilen = [...document.querySelectorAll("#k2-detail table.k2-team tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans le Kasten" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell")
    : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque à la ligne` };
  el.scrollIntoView({ block: "center" });
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n'est pas offerte par le sélecteur`,
      angeboten: [...el.options].map((o) => o.value).filter(Boolean).slice(0, 20) };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { feld, wert });

/** Le blur de la case du nom : `StabilesFeld` rend alors la cellule à la
 *  vérité du magasin (S01). Un nom REFUSÉ par la porte disparaît ici — c'est
 *  ce silence-là qui se lit ensuite dans `kastenLesen`. */
const zeileVerlassen = (page) => page.evaluate(() => {
  const zeilen = [...document.querySelectorAll("#k2-detail table.k2-team tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? [...tr.querySelectorAll("input.k2-in.cell")][0] : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
});

const zeit = (g) => `${g.params.von}-${g.params.bis}`;

export const probe = {
  nom: "rz-el-schicht",
  braucht: "sitzung",
  origine: "VT2609 · famille schicht (DREHBUCH-14-TAGE.json, profil einsatzleiter) — la Schicht posée au Wochenplan, relue après rechargement",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    o.mesure("rz_gesten", gesten.map((g) => ({ id: g.id, tag: g.tag, params: g.params })));
    if (!gesten.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const alleBlockiert = (grund) => { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, grund); };

    // ---------- 1. la maison, sous le compte de l'Einsatzleitung ----------
    const start = await anfangEinsatzleitung(page, o);
    o.mesure("rz_anfang", start);
    o.ok(start.ok, `la session de l'Einsatzleitung est vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { alleBlockiert(start.grund); return; }

    const tag = gesten[0].tag;
    const d = tagIndex(tag);
    const quantieme = alsDatum(tag) ? alsDatum(tag).getDate() : null;

    /** Le plan, sur la bonne semaine. Rejoué après chaque rechargement. */
    const zumPlan = async () => {
      const nav = await zumWochenplan(page, o);
      if (!nav.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${nav.grund || nav.aktiv}` };
      const w = await wocheSichern(page, o, tag);
      if (!w.ok) return { ok: false, grund: `la semaine du ${tag} n'est ni affichée ni créable : ${w.wie}` };
      return { ok: true, nav, woche: w };
    };

    const ankunft = await zumPlan();
    o.mesure("rz_ankunft", ankunft);
    o.ok(ankunft.ok, `le Wochenplan de la semaine du ${tag} est ouvert${ankunft.ok ? ` (${ankunft.woche.wie})` : " — " + ankunft.grund}`);
    if (!ankunft.ok) { alleBlockiert(ankunft.grund); return; }

    const vorher = await kartenLesen(page, d);
    o.mesure("rz_karten_vorher", vorher);

    // ---------- 2. la pose, geste par geste ----------
    //
    //  ELLE NE POSE JAMAIS DEUX FOIS LA MÊME SCHICHT. Un jour rejoué après
    //  un correctif — le pupitre le fera, et la reprise de collision
    //  ci-dessous aussi — doublerait sinon quinze Schichten, et la paie du
    //  jour avec elles (le Wochenplan le dit lui-même : chip « Doppel: 2× »).
    //  L'identité d'une Schicht est le TRIPLET homme + Baustelle + heures,
    //  jamais le seul nom : le cahier planifie DEUX Schichten le même jour au
    //  même homme (M10 le 29.09, M11 le 28.09), et une reconnaissance par le
    //  nom seul avalerait la seconde en silence.
    //
    //  ELLE REPREND AUSSI LE KASTEN LAISSÉ VIDE par une tentative refusée en
    //  cours de route (l'en-tête écrit, la ligne de Mitarbeiter perdue) : une
    //  carte sans personne n'est la Schicht de personne, et la laisser là
    //  ferait un doublon de plus à chaque reprise.
    const belegt = new Set();
    const passtZu = (k, nom, bs, g) => (k.team || []).some((t) => norm(t.nm) === norm(nom))
      && norm(k.titel) === norm(bs.name) && norm(k.uhrzeit) === norm(zeit(g));
    const istLeereHuelle = (k, bs, g) => (k.team || []).length === 0
      && norm(k.titel) === norm(bs.name) && norm(k.uhrzeit) === norm(zeit(g));

    /** UNE tentative de pose. Rend { ok, schon, schritte, toasts, beansprucht }.
     *  `beansprucht` porte les cartes que CETTE tentative s'est attribuées :
     *  une tentative refusée les rend, sinon la reprise croirait la carte prise
     *  par quelqu'un d'autre et fabriquerait un doublon (mesuré le 11.09 : la
     *  coquille vide de la B02 est restée au plan pour cette raison). */
    const posieren = async (g, bs, nom) => {
      const p = g.params || {};
      const beansprucht = [];
      const schritte = { baustelle: bs.name, ma: nom, zeit: zeit(g) };
      const lage = await kartenLesen(page, d);
      // La colonne affichée est-elle encore celle du geste ? Une semaine
      // arrivée par le temps réel peut décaler l'index (mesuré le 11.09 :
      // « KW 37 » apparue en cours de lauf).
      if (quantieme != null && !String(lage.kopf || "").includes(String(quantieme))) {
        const w = await wocheSichern(page, o, tag);
        schritte.woche_neu = w;
        if (!w.ok) return { ok: false, beansprucht, schritte, grund: `la colonne du ${tag} n'est plus affichée : ${w.wie}` };
      }
      const fertig = (lage.karten || []).find((k) => !belegt.has(k.i) && passtZu(k, nom, bs, g));
      if (fertig) {
        belegt.add(fertig.i); beansprucht.push(fertig.i);
        schritte.schon_da = { i: fertig.i, titel: fertig.titel, uhrzeit: fertig.uhrzeit, team: fertig.team };
        return { ok: true, schon: true, beansprucht, schritte };
      }

      const huelle = (lage.karten || []).find((k) => !belegt.has(k.i) && istLeereHuelle(k, bs, g));
      if (huelle) {
        belegt.add(huelle.i); beansprucht.push(huelle.i);
        schritte.huelle = { i: huelle.i, titel: huelle.titel, uhrzeit: huelle.uhrzeit };
        if (!await karteOeffnen(page, d, huelle.i)) return { ok: false, beansprucht, schritte, grund: "la carte vide ne s'ouvre pas" };
        await o.attendre(1200);
      } else {
        await kastenSchliessen(page);
        await o.attendre(500);
        schritte.angelegt = await kastenAnlegen(page, d);
        if (!schritte.angelegt.ok) return { ok: false, beansprucht, schritte, grund: schritte.angelegt.grund };
        await o.attendre(SCHREIBEN_MS);
        const neu = await kastenLesen(page);
        schritte.kasten_neu = { offen: neu.offen, id: neu.id, uhrzeit: neu.uhrzeit, zeilen: (neu.zeilen || []).length };
        if (!neu.offen) return { ok: false, beansprucht, schritte, grund: "le Kasten ne s'ouvre pas après la création" };
        // Les quatre champs de l'en-tête D'UN SEUL SOUFFLE : ils tombent dans
        // la même fenêtre de repos de 400 ms, donc dans UNE écriture.
        schritte.name = await feldSetzen(page, "input.k2-name", bs.name, { wurzel: "#k2-detail" });
        schritte.uhrzeit = await feldSetzen(page, "input.k2-in.t", zeit(g), { wurzel: "#k2-detail" });
        if (bs.kunde) schritte.kunde = await feldSetzen(page, "input.k2-in[list=k2-kunden]", bs.kunde, { wurzel: "#k2-detail" });
        if (bs.anr) schritte.anr = await anrSetzen(page, bs.anr);
        await feldVerlassen(page, "input.k2-in.t", { wurzel: "#k2-detail" });
        await o.attendre(SCHREIBEN_MS);
      }

      schritte.zeile = await klickSelektor(page, "#k2-detail button.btn-addp");
      if (!schritte.zeile) return { ok: false, beansprucht, schritte, grund: "le bouton « + Mitarbeiter » n'est pas offert (droit d'écriture du plan ?)" };
      await o.attendre(900);
      schritte.funktion = await zeileSetzen(page, "funktion", p.code);
      schritte.gemeldet = await zeileSetzen(page, "gemeldet", nom);
      await zeileVerlassen(page);
      await o.attendre(SCHREIBEN_MS);

      schritte.gelesen = await kastenLesen(page);
      return { ok: true, beansprucht, schritte };
    };

    const posen = {};
    for (const g of gesten) {
      const p = g.params || {};
      const bs = BAUSTELLE[p.baustelle] || { name: baustelleName(p.baustelle), kunde: "", anr: "" };
      const nom = maName(p.maId);
      let versuch = null;
      let erste = null;                          // ce que la tentative refusée a rendu
      for (let n = 1; n <= 2; n++) {
        try {
          await toastsHolen(page);              // la boîte part vide : les toasts lus seront CEUX de ce geste
          versuch = await posieren(g, bs, nom);
          versuch.toasts = await toastsHolen(page);
          versuch.versuch = n;
          if (erste) versuch.erster_versuch = erste;
          if (!istKollisionsToast(versuch.toasts) || n === 2) break;
          // COLLISION : la clé de la semaine est fermée jusqu'à une lecture
          // fraîche (storage.js, n°428). Un rechargement EST cette lecture.
          // Les cartes que cette tentative s'était attribuées lui sont
          // REPRISES : sans cela la reprise les croirait à quelqu'un d'autre
          // et créerait un Kasten de plus.
          for (const i of versuch.beansprucht || []) belegt.delete(i);
          erste = { toasts: versuch.toasts, schritte: versuch.schritte, kollision: true, neu_geladen: true };
          await page.reload({ waitUntil: "networkidle2" });
          await o.attendre(3500);
          await toastsHorchen(page);
          const zurueck = await zumPlan();
          if (!zurueck.ok) { versuch.grund = zurueck.grund; break; }
        } catch (e) {
          versuch = { ok: false, versuch: n, erster_versuch: erste, schritte: {}, grund: String((e && e.message) || e).slice(0, 200) };
          break;
        }
      }
      posen[g.id] = versuch || { ok: false, schritte: {}, grund: "aucune tentative n'a abouti" };
    }
    o.mesure("rz_posen", posen);
    await kastenSchliessen(page);
    await o.attendre(600);
    await page.screenshot({ path: `v10-rz-el-schicht-${tag}-plan.jpeg` });

    // ---------- 3. LE RECHARGEMENT : la Schicht revient-elle du serveur ? ----------
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const zurueck = await zumPlan();
    o.mesure("rz_ankunft_nach_reload", zurueck);
    if (!zurueck.ok) {
      alleBlockiert(`après rechargement, le Wochenplan de la semaine du ${tag} n'est pas relisible : ${zurueck.grund}`);
      return;
    }
    const nachher = await kartenLesen(page, d);
    o.mesure("rz_karten_nachher", nachher);
    o.ok((nachher.karten || []).length >= gesten.length,
      `la colonne du ${tag} porte au moins ${gesten.length} carte(s) après rechargement (lu ${(nachher.karten || []).length})`);

    // ---------- 4. le verdict, geste par geste ----------
    //  On cherche D'ABORD la carte qui répond au triplet complet (homme,
    //  Baustelle, heures) ; à défaut, la première carte non encore rattachée
    //  qui porte au moins le NOM — c'est elle qui nommera l'écart. Une carte
    //  ne sert qu'un geste : deux Schichten du même homme le même jour se
    //  jugent chacune sur la sienne.
    const gerichtet = new Set();
    for (const g of gesten) {
      const p = g.params || {};
      const bs = BAUSTELLE[p.baustelle] || { name: baustelleName(p.baustelle) };
      const nom = maName(p.maId);
      const pose = posen[g.id] || {};
      try {
        const mitName = (nachher.karten || []).filter((k) => !gerichtet.has(k.i)
          && (k.team || []).some((t) => norm(t.nm) === norm(nom)));
        const karte = mitName.find((k) => passtZu(k, nom, bs, g)) || mitName[0] || null;
        if (karte) gerichtet.add(karte.i);
        if (!karte) {
          const toasts = pose.toasts || [];
          const kollision = istKollisionsToast(toasts);
          const err = toasts.filter((t) => t.typ === "err");
          const grund = kollision
            ? `l'écran a porté la Schicht mais le serveur l'a refusée (collision de version, clé plan:week) : « ${err.map((t) => t.text).join(" · ").slice(0, 200)} »`
            : err.length
              ? `l'application a refusé la pose : « ${err.map((t) => t.text).join(" · ").slice(0, 200)} »`
              : (pose.grund || `aucune carte du ${tag} ne porte « ${nom} » après rechargement`);
          gesteErgebnis(o, g, (kollision || err.length) ? "BLOCKED" : "FAIL",
            { karten: (nachher.karten || []).map((k) => ({ titel: k.titel, uhrzeit: k.uhrzeit, team: k.team })).slice(0, 24) }, grund);
          continue;
        }
        // Le Kasten lui-même, rouvert depuis la carte : la ligne et ses heures.
        await karteOeffnen(page, d, karte.i);
        await o.attendre(1100);
        // 11.09.2026 · décision 1 du pupitre (REZEPTE §7) — LE STATUT DU JOUR.
        //  Le monde de référence porte « Erfolgreich » sur chaque jour de
        //  Schicht et aucun geste du Drehbuch ne le pose. L'argent ne bouge
        //  pas (statusWirkung est le même qu'un statut vide), mais l'Ampel de
        //  clôture réclame « Status setzen ». Il se pose ICI, dans le Kasten,
        //  là où un Einsatzleiter le poserait : le seul endroit de l'app qui
        //  l'offre est `select.k2-in.st-sel`. On ne l'écrase jamais s'il est
        //  déjà rempli, et on laisse partir l'écriture avant de relire.
        const statusVorher = await page.evaluate(() => {
          const s = document.querySelector(".k2-open select.k2-in.st-sel, select.k2-in.st-sel");
          return s ? s.value : null;
        });
        if (statusVorher === "") {
          const gesetzt = await page.evaluate(() => {
            const s = document.querySelector(".k2-open select.k2-in.st-sel, select.k2-in.st-sel");
            if (!s) return false;
            const opt = [...s.options].find((x) => x.value === "Erfolgreich");
            if (!opt) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
            s.scrollIntoView({ block: "center" });
            setter.call(s, "Erfolgreich");
            s.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          });
          o.mesure(`statut:${g.id}`, { vorher: statusVorher, gesetzt });
          await o.attendre(2100);   // la file d'écriture repose 400 ms, le réseau fait le reste
        }
        const kasten = await kastenLesen(page);
        const zeile = (kasten.zeilen || []).find((z) => norm(z.gemeldet) === norm(nom)) || null;
        const lu = {
          karte: { titel: karte.titel, uhrzeit: karte.uhrzeit, kunde: karte.kunde, anr: karte.anr, team: karte.team },
          kasten: { id: kasten.id, titel: kasten.titel, uhrzeit: kasten.uhrzeit, kunde: kasten.kunde, anr: kasten.anr, status: kasten.status, zeile },
        };
        const fehler = [];
        if (norm(karte.titel) !== norm(bs.name)) fehler.push(`Baustelle lue « ${karte.titel} » au lieu de « ${bs.name} »`);
        if (norm(karte.uhrzeit) !== norm(zeit(g))) fehler.push(`heures lues « ${karte.uhrzeit} » au lieu de « ${zeit(g)} »`);
        if (!zeile) fehler.push(`le Kasten rouvert ne porte aucune ligne au nom de « ${nom} »`);
        else {
          if (norm(kasten.uhrzeit) !== norm(zeit(g))) fehler.push(`heures du Kasten « ${kasten.uhrzeit} » au lieu de « ${zeit(g)} »`);
          if (norm(zeile.funktion) !== norm(p.code)) fehler.push(`fonction lue « ${zeile.funktion} » au lieu de « ${p.code} »`);
        }
        gesteErgebnis(o, g, fehler.length ? "FAIL" : "PASS", lu, fehler.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }

    await kastenSchliessen(page);
    await o.attendre(500);
    // Le Verlauf, si l'écran en montre un. Le Wochenplan n'en rend aucun : la
    // ligne `plan.schicht_zugewiesen` part au journal (écran PROTOKOLL), que
    // l'Einsatzleitung ne porte pas dans son menu — on le DIT au lieu de le taire.
    o.mesure("rz_verlauf_am_schirm", await verlauf(page, 8));
    o.mesure("rz_seitentext", (await texte(page)).slice(0, 600));
    await page.screenshot({ path: `v10-rz-el-schicht-${tag}-nach-reload.jpeg` });
  },
};
