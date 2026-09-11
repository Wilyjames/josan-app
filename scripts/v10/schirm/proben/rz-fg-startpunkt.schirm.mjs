// ============================================================
//  VT2609 · RECETTE rz-fg-startpunkt — famille fg-startpunkt, profil
//  fahrgemeinschaft. Le geste du Drehbuch, mot pour mot (25.09) :
//
//    « Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif ;
//      après confirmation, les adresses privées disparaissent, seul le
//      Treffpunkt reste »
//
//  DEUX FAITS, DEUX LECTURES, AUCUNE INVENTION :
//   ① AVANT la confirmation, l'analyse du jour doit partir du LOGEMENT et le
//      DIRE. `startpunktVon` (§5C) fait primer l'Unterkunft active sur le
//      domicile, et la carte de proposition l'écrit « 🏠 Start: <nom du
//      logement> ». On relit donc ce nom dans les propositions du jour, et on
//      le compare aux quatre logements du monde (datensatz.json) : un nom
//      inventé par l'écran ne passerait pas.
//   ② APRÈS la confirmation, le dossier ne transporte plus AUCUNE adresse
//      privée (repository.js#bestaetigen : `ohneAdresse` retire `start` du
//      conducteur et de chaque passager) ; il ne reste que le Treffpunkt. On
//      relit donc les Fahrgemeinschaften DÉCIDÉES et on cherche, dans leur
//      texte, les quinze adresses privées du monde. Zéro trouvé, et un
//      « 📍 Treffpunkt: » sur chacune : le fait est prouvé par ce qui MANQUE
//      autant que par ce qui reste.
//
//  L'ORDRE DES PAS. Le joueur range les gestes dans l'ordre du Drehbuch, et
//  ce geste-ci est le PREMIER du 25.09 : les équipages du jour (famille
//  fg-team) ne sont donc pas encore confirmés quand cette recette passe.
//  Le fait ② se lit alors sur les Fahrgemeinschaften déjà décidées des jours
//  PRÉCÉDENTS de la campagne — celles du 24.09, posées la veille par la même
//  famille. Si la campagne n'en a encore aucune, la recette rend BLOCKED en
//  le disant : aucune confirmation à relire n'est pas une preuve.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, analysieren, kartenDerSektion,
  warumNichts, PRIVATADRESSEN } from "./_rz-fg-gemeinsam.mjs";

const UNTERKUENFTE = (DATENSATZ.unterkuenfte || []).map((u) => u.name).filter(Boolean);
/** Les jours de la campagne jusqu'à `tag` inclus, du plus récent au plus ancien. */
function tageBis(tag) {
  const out = [];
  const von = (DATENSATZ.periode || {}).von || tag;
  for (let d = new Date(von + "T12:00:00Z"); d.toISOString().slice(0, 10) <= tag; d.setUTCDate(d.getUTCDate() + 1))
    out.push(d.toISOString().slice(0, 10));
  return out.reverse();
}

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

export const probe = {
  nom: "rz-fg-startpunkt",
  braucht: "sitzung",
  origine: "VT2609 · famille fg-startpunkt (Drehbuch 25.09, profil fahrgemeinschaft)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!gesten.length) return;
    let vivant = false, ouverture = "";
    for (let essai = 0; essai < 2 && !vivant; essai++) {
      try { vivant = await connecte(page, o); }
      catch (e) { ouverture = String((e && e.message) || e).slice(0, 160); await warten(2500); }
    }
    if (!vivant) {
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `session absente${ouverture ? " (" + ouverture + ")" : ""}`);
      return;
    }
    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(nav.ok, `écran Fahrgemeinschaft atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", { nav }, `écran Fahrgemeinschaft non atteint : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1200);

    for (const g of gesten) {
      const lu = {};
      try {
        // ---- ① le Startpunkt des propositions du jour ----
        await tagSetzen(page, g.tag);
        await segmentZu(page, "🎯");
        const angeboten = await baustellenAngeboten(page);
        lu.baustellen_angeboten = angeboten.map((x) => x.text);
        if (!angeboten.length) {
          gesteErgebnis(o, g, "BLOCKED", lu, `aucune Baustelle ne réunit deux hommes le ${g.tag} — les Schichten du jour ne sont pas posées au plan (préalable : famille schicht)`);
          continue;
        }
        const starts = [];
        for (const b of angeboten) {
          const an = await analysieren(page, b.text.replace(/\s*\(\d+\s*👷\)\s*$/, ""));
          if (!an.lauf) continue;
          const karten = await kartenDerSektion(page, "🎯");
          for (const k of karten || []) {
            const m = /🏠 Start:\s*([^👷🪑🚐🕓🚪🏠]+)/.exec(k.texte);
            if (m) starts.push({ baustelle: b.text, start: m[1].trim() });
          }
          if (starts.length) break;   // un logement lu suffit à prouver la règle
        }
        lu.startpunkte = starts;
        const ausUnterkunft = starts.filter((s) => UNTERKUENFTE.some((u) => s.start.includes(u)));
        lu.startpunkte_unterkunft = ausUnterkunft;
        if (!ausUnterkunft.length) {
          const warum = await warumNichts(page);
          gesteErgebnis(o, g, "BLOCKED", { ...lu, warum },
            `aucune proposition du ${g.tag} ne part d'un logement du monde (« 🏠 Start: » lu : ${starts.map((s) => s.start).join(" | ") || "aucun"})`
            + " — soit aucun conducteur du jour n'a de lit actif, soit la règle §5C ne s'est pas déclenchée");
          continue;
        }

        // ---- ② ce qui survit à la confirmation ----
        let entschieden = [], amTag = null;
        for (const tag of tageBis(g.tag)) {
          await tagSetzen(page, tag);
          await segmentZu(page, "🎯");
          const k = await kartenDerSektion(page, "✓");
          if (k && k.length) { entschieden = k; amTag = tag; break; }
        }
        lu.entschieden_am = amTag;
        lu.entschieden = entschieden.map((k) => k.texte.slice(0, 260));
        if (!entschieden.length) {
          gesteErgebnis(o, g, "BLOCKED", lu,
            "aucune Fahrgemeinschaft confirmée à relire dans toute la campagne jusqu'au " + g.tag
            + " — la famille fg-team n'a encore rien posé, il n'y a donc rien dont les adresses privées puissent avoir disparu");
          continue;
        }
        const mitAdresse = entschieden.map((k) => ({ name: k.name, adressen: PRIVATADRESSEN.filter((a) => k.texte.includes(a)) }))
          .filter((x) => x.adressen.length);
        const ohneTreffpunkt = entschieden.filter((k) => !(k.fakten || []).some((f) => f.includes("📍")));
        lu.mit_privatadresse = mitAdresse;
        lu.ohne_treffpunkt = ohneTreffpunkt.map((k) => k.name);
        if (mitAdresse.length) {
          gesteErgebnis(o, g, "FAIL", lu, `une Fahrgemeinschaft confirmée porte encore une adresse privée : ${JSON.stringify(mitAdresse).slice(0, 240)}`);
          continue;
        }
        if (ohneTreffpunkt.length === entschieden.length) {
          gesteErgebnis(o, g, "FAIL", lu, `aucune des ${entschieden.length} Fahrgemeinschaft(en) confirmée(s) du ${amTag} ne porte « 📍 Treffpunkt: »`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", lu);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", lu, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
