// ============================================================
//  VT2609 · DÉFAIRE UN KASTEN D'ESSAI, SANS LA CASCADE DE LA BAUSTELLE
//  (11.09.2026, mise au point de la famille schicht).
//
//  POURQUOI CETTE RECETTE EXISTE. Une mise au point pose de vraies Schichten
//  sur une semaine que la campagne n'utilise pas, et il faut les reprendre :
//  laissées là, elles ajoutent des heures à la paie et des coûts à la
//  rentabilité d'un chantier réel. Le geste qui vient à l'esprit — le « × »
//  de la carte — est le SEUL qu'il ne faut pas faire : quand la Schicht est
//  la dernière de son Kasten (le cas de tout Kasten d'essai, qui ne porte
//  qu'un jour), `delSchicht` (App.jsx l.4575) passe la main à `delB`
//  (l.4709), la cascade qui supprime la BAUSTELLE DANS TOUTE L'APPLICATION :
//  tous ses Kästen de toutes les semaines, son matériel, ses QR, ses
//  Leistungsnachweise, ses fichiers, ses notifications. La carte le dit
//  elle-même (`wm-del kaskade`, et l'infobulle « löscht die Baustelle in der
//  ganzen Anwendung »). Sur VT2609-B01, ce clic emporterait la campagne.
//
//  CE QUE FAIT CETTE RECETTE, À LA PLACE. Elle vide le jour, champ par
//  champ, exactement comme une main le ferait :
//   1. chaque ligne d'équipe part par son « × » de ligne (`button.edp-del`
//      → `delP`, l.5515) : la cellule du jour est vidée, la ligne disparaît
//      (`zeileSichtbarAmTag`, einsatzsteuerung/logic.js l.1518) ;
//   2. le NOM du Kasten part ensuite (`input.k2-name` → `setTitle`, l.4776 —
//      il n'écrit que sur les jours qui portent encore quelque chose, donc
//      AVANT que l'heure ne soit effacée) ;
//   3. l'heure, le client et l'A-Nr. du jour partent en dernier : sans eux
//      `tagHatDaten` est faux (src/lib/woche.js l.341), la carte quitte la
//      mosaïque (`tagAmBoard`) et `weekEinsaetze` ne compte plus rien — ni
//      heure, ni argent.
//  Le bloc reste dans la semaine, vide et sans jour : une coquille qui ne
//  produit aucun fait. Aucune cascade n'est déclenchée, aucune Baustelle
//  n'est touchée ailleurs.
//
//  LE GARDE-FOU. La recette REFUSE tout jour compris dans la fenêtre du
//  monde de la campagne (`kalender.von` … `kalender.bis` du sol) : on ne
//  démonte jamais par cet outil ce que le Drehbuch a posé. Le refus est un
//  BLOCKED nommé, pas un silence.
//
//  Paramètres d'un geste : { baustelle, von, bis } — le triplet qui fait
//  l'identité d'un Kasten avec le jour du geste.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, DATENSATZ, norm } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, wocheSichern, tagIndex,
  kastenLesen, kastenSchliessen, kartenLesen, karteOeffnen, tagAbschnitt,
  feldSetzen, toastsHorchen, toastsHolen,
} from "./_rz-el-gemeinsam.mjs";

const BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || [])
  .map((b) => [b.key, { name: b.name }]));

/** La fenêtre du monde de la campagne, telle que le sol la déclare. */
const WELT_VON = ((DATENSATZ.kalender || {}).von || "").slice(0, 10);
const WELT_BIS = ((DATENSATZ.kalender || {}).bis || "").slice(0, 10);
const imWelt = (tag) => !!(WELT_VON && WELT_BIS && tag >= WELT_VON && tag <= WELT_BIS);

const SCHREIBEN_MS = 2100;

/** Clique le « × » de la PREMIÈRE ligne d'équipe du jour (`delP`). La table
 *  du matériel porte la même classe `k2-team` : `:not(.k2-mat)` l'écarte. */
const zeileLoeschen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tr = tg.querySelector("table.k2-team:not(.k2-mat) tbody tr");
  if (!tr) return { ok: false, leer: true };
  const b = tr.querySelector("button.edp-del");
  if (!b) return { ok: false, grund: "la ligne ne porte pas son « × » (lecture seule ?)" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, abschnitt);

/** Vide un champ de l'en-tête du jour (heure, client, A-Nr.) et le quitte. */
const tagFeldLeeren = (page, abschnitt, was) => page.evaluate(({ abschnitt, was }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const el = was === "uhrzeit" ? tg.querySelector("input.k2-in.t")
    : was === "kunde" ? [...tg.querySelectorAll("input.k2-in")].find((e) => e.getAttribute("list") === "k2-kunden")
      : [...tg.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  if (!el) return { ok: false, grund: `le champ « ${was} » manque à l'en-tête du jour` };
  el.scrollIntoView({ block: "center" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "");
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return { ok: true };
}, { abschnitt, was });

export const probe = {
  nom: "rz-essai-aufraeumen",
  braucht: "sitzung",
  origine: "VT2609 · outil de mise au point — vide un Kasten d'essai (lignes, nom, heure, client, A-Nr.) sans jamais cliquer le « × » de la carte, qui déclencherait la cascade de la Baustelle",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    o.mesure("rz_gesten", gesten.map((g) => ({ id: g.id, tag: g.tag, params: g.params })));
    if (!gesten.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const start = await anfangEinsatzleitung(page, o);
    o.mesure("rz_anfang", start);
    o.ok(start.ok, `la session de l'Einsatzleitung est vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, start.grund); return; }

    const tag = gesten[0].tag;
    const d = tagIndex(tag);

    // LE GARDE-FOU : rien de ce que le monde de la campagne porte.
    if (imWelt(tag)) {
      const grund = `le ${tag} est DANS la fenêtre du monde de la campagne (${WELT_VON} … ${WELT_BIS}) : cet outil ne démonte jamais ce que le Drehbuch a posé`;
      o.ok(false, grund);
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, grund);
      return;
    }

    const nav = await zumWochenplan(page, o);
    const w = nav.ok ? await wocheSichern(page, o, tag) : { ok: false, wie: nav.grund || nav.aktiv };
    o.ok(!!(nav.ok && w.ok), `le Wochenplan de la semaine du ${tag} est ouvert${w.ok ? ` (${w.wie})` : " — " + w.wie}`);
    if (!(nav.ok && w.ok)) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `plan inatteignable : ${w.wie}`); return; }

    const vorher = await kartenLesen(page, d);
    o.mesure("rz_karten_vorher", vorher);

    const schritte = {};
    for (const g of gesten) {
      const p = g.params || {};
      const nom = (BAUSTELLE[p.baustelle] || { name: baustelleName(p.baustelle) }).name;
      const zeit = `${p.von}-${p.bis}`;
      const s = { baustelle: nom, zeit };
      schritte[g.id] = s;
      try {
        await toastsHolen(page);
        const lage = await kartenLesen(page, d);
        const karte = (lage.karten || []).find((c) => norm(c.titel) === norm(nom) && norm(c.uhrzeit) === norm(zeit));
        if (!karte) {
          gesteErgebnis(o, g, "PASS", { karten: (lage.karten || []).map((c) => ({ titel: c.titel, uhrzeit: c.uhrzeit })) },
            `aucun Kasten « ${nom} » ${zeit} sur le ${tag} : il n'y a rien à reprendre`);
          continue;
        }
        s.karte = { i: karte.i, team: karte.team };
        if (!await karteOeffnen(page, d, karte.i)) { gesteErgebnis(o, g, "FAIL", s, "le Kasten ne s'ouvre pas"); continue; }
        await o.attendre(1200);
        const ab = await tagAbschnitt(page, d);
        s.abschnitt = ab;
        if (!ab.ok) { gesteErgebnis(o, g, "FAIL", s, `la section du jour manque au Kasten : ${ab.grund}`); continue; }

        // 1. les lignes d'équipe, une par une, par le « × » de la LIGNE.
        s.zeilen = [];
        for (let n = 0; n < 12; n++) {
          const lu = await kastenLesen(page, ab.index);
          if (!(lu.zeilen || []).length) break;
          const weg = await zeileLoeschen(page, ab.index);
          s.zeilen.push({ war: (lu.zeilen || []).map((z) => z.gemeldet), weg });
          if (!weg.ok) break;
          await o.attendre(SCHREIBEN_MS);
        }
        // 2. le NOM du Kasten, tant que le jour porte encore son heure.
        s.name = await feldSetzen(page, "input.k2-name", "", { wurzel: "#k2-detail" });
        await o.attendre(600);
        // 3. l'heure, le client, l'A-Nr. : le jour s'éteint.
        s.uhrzeit = await tagFeldLeeren(page, ab.index, "uhrzeit");
        s.kunde = await tagFeldLeeren(page, ab.index, "kunde");
        s.anr = await tagFeldLeeren(page, ab.index, "anr");
        await o.attendre(SCHREIBEN_MS);
        await kastenSchliessen(page);
        await o.attendre(600);
        s.toasts = await toastsHolen(page);
        gesteErgebnis(o, g, "PASS", s, "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", s, String((e && e.message) || e).slice(0, 200));
      }
    }
    o.mesure("rz_schritte", schritte);

    // LA PREUVE : après rechargement, la colonne ne porte plus ces cartes.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const nav2 = await zumWochenplan(page, o);
    if (nav2.ok) await wocheSichern(page, o, tag);
    const nachher = await kartenLesen(page, d);
    o.mesure("rz_karten_nachher", nachher);
    const reste = (nachher.karten || []).filter((c) => gesten.some((g) => {
      const p = g.params || {};
      const nom = (BAUSTELLE[p.baustelle] || { name: baustelleName(p.baustelle) }).name;
      return norm(c.titel) === norm(nom) && norm(c.uhrzeit) === norm(`${p.von}-${p.bis}`);
    }));
    o.ok(reste.length === 0,
      `après rechargement, le ${tag} ne porte plus aucun des Kästen d'essai (lu ${(nachher.karten || []).length} carte(s)`
      + `${reste.length ? ", il reste " + reste.map((c) => `${c.titel} ${c.uhrzeit}`).join(" · ") : ""})`);
    o.mesure("rz_namen", gesten.map((g) => maName((g.params || {}).maId)).filter(Boolean));
    await page.screenshot({ path: `v10-rz-essai-aufraeumen-${tag}.jpeg` });
  },
};
