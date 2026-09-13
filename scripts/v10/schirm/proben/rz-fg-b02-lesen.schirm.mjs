// ============================================================
//  VT2609 · SONDE DE LECTURE rz-fg-b02-lesen — profil fahrgemeinschaft.
//
//  13.09.2026. ELLE N'ECRIT RIEN. Elle existe parce que la reparation du
//  covoiturage B02 du 07.10 se joue en trois gestes irreversibles a l'ecran
//  (« ✏ ändern », « ⏹ beenden », puis une confirmation), et que cette maison
//  a deja paye le prix d'un geste pose sur un etat suppose : la sonde qui
//  change le monde qu'elle mesure, et le verdict qui parle au nom de l'app
//  sans etre alle lire le fait.
//
//  CE QU'ELLE RAPPORTE, et rien d'autre :
//   · les Baustellen que le selecteur offre ce jour-la (`baustellenMitBedarf`
//     — leur presence dit que le PLAN du jour est pose) ;
//   · toutes les cartes de la section « ✓ » (ENTSCHIEDEN AN DIESEM TAG) :
//     statut, Treffpunkt, membres, et les boutons REELLEMENT offerts avec
//     leur etat `disabled` — c'est la liste des portes ouvertes, lue avant
//     d'en actionner une ;
//   · les propositions de la section « 🎯 » si l'analyse en a laisse.
//
//  Elle ne lance PAS l'analyse : `analysieren` clique, donc ecrit.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { tagSetzen, segmentZu, baustellenAngeboten, kartenDerSektion } from "./_rz-fg-gemeinsam.mjs";

const TAG = process.env.JOSAN_FG_TAG || "2026-10-07";

export const probe = {
  nom: "rz-fg-b02-lesen",
  braucht: "sitzung",
  origine: "VT2609 · reparation du 07.10 — lecture prealable, aucune ecriture",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const m = await aufDerMaison(page, o);
    o.ok(m.ok, `session connectee${m.ok ? "" : " — " + m.grund}`);
    if (!m.ok) return;

    let nav = null;
    for (let essai = 0; essai < 3; essai++) {
      nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      if (nav.ok) break;
      await warten(5000);
    }
    o.ok(nav.ok, `ecran Fahrgemeinschaft atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;

    await warten(1200);
    await segmentZu(page, "🎯");
    const tagOk = await tagSetzen(page, TAG);
    o.ok(tagOk, `jour ${TAG} pose dans le selecteur de date`);
    await segmentZu(page, "🎯");
    await warten(1200);

    const angeboten = await baustellenAngeboten(page);
    o.mesure("baustellen_angeboten", (angeboten || []).map((x) => x.text));

    const entschieden = await kartenDerSektion(page, "✓");
    o.mesure("entschieden_anzahl", (entschieden || []).length);
    o.mesure("entschieden", entschieden || []);

    const vorschlaege = await kartenDerSektion(page, "🎯");
    o.mesure("vorschlaege_anzahl", (vorschlaege || []).length);
    o.mesure("vorschlaege", (vorschlaege || []).map((v) => ({ i: v.i, name: v.name, texte: v.texte })));

    // Le fait qui commande la reparation : la carte de Mannheim, son statut,
    // son Treffpunkt, son compte de tetes, et les portes qu'elle offre.
    const b02 = (entschieden || []).filter((k) => /Mannheim/i.test(k.name));
    o.mesure("b02_karten", b02);
    o.ok(b02.length > 0, `la section decidee porte ${b02.length} carte(s) Mannheim le ${TAG}`);
    for (const k of b02) {
      const statut = (k.chips || []).map((c) => c.text).join(" | ");
      const kopf = (k.chips || []).map((c) => c.text).find((t) => /👥/.test(t)) || "?";
      o.mesure(`b02_karte_${k.i}_statut`, statut);
      o.mesure(`b02_karte_${k.i}_koepfe`, kopf);
      o.mesure(`b02_karte_${k.i}_knoepfe`, (k.knoepfe || []).map((x) => `${x.text}${x.aus ? " (INACTIF)" : ""}`));
      o.mesure(`b02_karte_${k.i}_fakten`, k.fakten || []);
    }
  },
};
