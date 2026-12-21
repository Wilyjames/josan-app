// ============================================================
//  MATERIAL — Konzept Optimierung 08.08 §6, logique PURE.
//    6.1 Prévision du besoin · 6.2 Réutilisation avant sortie
//    6.3 État de stock réel   · 6.4 Retour par exception
//    6.5 Cascade Storniert    · 6.6 Analyse
//
//  §6.3 demande neuf états. L'app en porte une trentaine, accumulés au fil
//  des blocs (« Ausgabe geplant », « teilweise angenommen », « umgebucht »
//  …). On ne les remplace pas — chaque mouvement enregistré les utilise —
//  on les LIT à travers les neuf. Le vocabulaire du concept devient la
//  couche de lecture ; la donnée reste intacte.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { mengeZahl } from "./logic.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { einheitFamilie, einheitWort } from "./materialName.js";   // §17.24 : la table des familles, une seule autorité
import { verlaufEhrlichAn, MATERIAL_MINDEST, materialVerlaufText } from "../../lib/zwilling/verlaufEhrlich.js";   // Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : aucune différence)

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const norm = (s) => clean(s).toLowerCase();

// ---------- 6.3 : les neuf états réels ----------
export const MAT_LAGE = ["verfuegbar", "reserviert", "vorbereitet", "unterwegs",
  "geliefert", "benutzt", "zurueck", "defekt", "verloren"];
export const LAGE_WORT = {
  verfuegbar: "Verfügbar", reserviert: "Reserviert", vorbereitet: "Vorbereitet",
  unterwegs: "In Transit", geliefert: "Geliefert", benutzt: "Benutzt",
  zurueck: "Zurückgegeben", defekt: "Defekt", verloren: "Verloren",
};
/** L'état bloque-t-il l'article pour quelqu'un d'autre ? */
export const LAGE_GEBUNDEN = { reserviert: true, vorbereitet: true, unterwegs: true,
  geliefert: true, benutzt: true };

// Chaque statut historique retrouve sa place. Ce qui n'est pas listé reste
// « verfuegbar » : un état inconnu ne doit pas faire disparaître du stock.
const LAGE_VON_STATUS = new Map(Object.entries({
  "": "verfuegbar", "im lager": "verfuegbar", "zurück im lager": "verfuegbar",
  "reserviert": "reserviert", "ausgabe geplant": "reserviert", "zugewiesen": "reserviert",
  "ausgabe in prüfung": "vorbereitet", "ausstehend": "vorbereitet",
  "unterwegs": "unterwegs", "umgebucht": "unterwegs",
  "auf baustelle": "geliefert", "auf baustelle angekommen": "geliefert",
  "bei mitarbeiter": "geliefert", "vollständig angenommen": "geliefert",
  "teilweise angenommen": "geliefert", "teilweise geliefert": "geliefert",
  "teilweise erhalten": "geliefert",
  "benutzt": "benutzt", "verbraucht": "benutzt",
  "in rückgabe": "zurueck", "rückgabe in prüfung": "zurueck",
  "rückgabe ausstehend": "zurueck", "rückgabe abgelehnt": "zurueck",
  "defekt": "defekt",
  "nicht im bestand": "verloren", "nicht geliefert": "verloren",
  "verloren": "verloren", "fehlgeschlagen": "verloren",
  "ausgabe fehlgeschlagen": "verloren", "abgelehnt": "verloren",
  "storniert": "verfuegbar",   // §6.5 : annuler REND l'article au stock
}));
export function lageVon(status) {
  return LAGE_VON_STATUS.get(norm(status)) || "verfuegbar";
}

/** §6.3 — l'état RÉEL d'un article : ce qui est libre, ce qui est promis,
 *  ce qui est dehors, ce qui est perdu. Les quantités, pas les lignes. */
export function bestandsLage(positionen = []) {
  const je = Object.fromEntries(MAT_LAGE.map((l) => [l, 0]));
  for (const p of positionen || []) {
    if (!p) continue;
    je[p.lage && MAT_LAGE.includes(p.lage) ? p.lage : lageVon(p.status)] += mengeZahl(p.menge) || 0;
  }
  const gebunden = MAT_LAGE.filter((l) => LAGE_GEBUNDEN[l]).reduce((s, l) => s + je[l], 0);
  const gesamt = MAT_LAGE.reduce((s, l) => s + je[l], 0);
  // ============================================================
  //  11.11.2026 · REVUE c-material §17.24 — CES ONZE NOMBRES SONT DES SOMMES
  //  DE TOUS LES ARTICLES (BUGS-947 · S169-4/6).
  //
  //  « BESTANDSLAGE · 77 Einheiten » peut être 20 Kegel, 50 Meter de câble et
  //  7 Rollen : le mot « Einheiten » recouvre le mélange au lieu de le dire.
  //  Chaque tuile des neuf états, `frei` et `gebunden` ont le même défaut.
  //
  //  CE QUE JE PEUX FAIRE ICI, ET CE QUE JE NE PEUX PAS. Les lignes que cet
  //  écran reçoit (`positionen`, `bestand`) sont fabriquées par `App.jsx`
  //  (l. 15766-15777) et NE PORTENT PAS l'unité de l'article — alors que
  //  l'objet article est sous la main des deux côtés. `src/legacy/App.jsx`
  //  n'est pas à moi (jeton) : la demande est partie, AVANT/APRÈS à la ligne.
  //
  //  Donc : ce juge prépare la vérité et ne l'invente pas. Quand les lignes
  //  portent leur unité, il rend `einheiten` (par famille) et dit
  //  `einheitenVollstaendig` ; tant qu'une seule ligne ne la porte pas, il le
  //  dit AUSSI, et l'écran s'en tient au nombre d'aujourd'hui. « Inconnu se
  //  dit, il ne se chiffre pas » — on ne signe pas « Stück » par défaut.
  // ============================================================
  const jeEinheit = {};
  let ohneEinheit = 0;
  for (const p of positionen || []) {
    if (!p) continue;
    const l = p.lage && MAT_LAGE.includes(p.lage) ? p.lage : lageVon(p.status);
    const wort = clean(p.einheit);
    const m = mengeZahl(p.menge) || 0;
    if (!wort) { if (m) ohneEinheit += m; continue; }
    const f = einheitFamilie(wort) || wort;
    const topf = jeEinheit[l] || (jeEinheit[l] = new Map());
    const v = topf.get(f) || { familie: f, einheit: einheitWort(f) || wort, menge: 0 };
    v.menge = Math.round((v.menge + m) * 100) / 100;
    topf.set(f, v);
  }
  const listeVon = (lagen) => {
    const je2 = new Map();
    for (const l of lagen) for (const v of (jeEinheit[l] || new Map()).values()) {
      const alt = je2.get(v.familie) || { familie: v.familie, einheit: v.einheit, menge: 0 };
      alt.menge = Math.round((alt.menge + v.menge) * 100) / 100;
      je2.set(v.familie, alt);
    }
    return [...je2.values()].filter((v) => v.menge !== 0)
      .sort((a2, b2) => b2.menge - a2.menge || String(a2.einheit).localeCompare(String(b2.einheit), "de"));
  };
  const einheiten = Object.fromEntries([...MAT_LAGE.map((l) => [l, listeVon([l])]),
    ["gesamt", listeVon(MAT_LAGE)],
    ["gebunden", listeVon(MAT_LAGE.filter((l) => LAGE_GEBUNDEN[l]))],
    ["frei", listeVon(["verfuegbar"])]]);
  return { ...je, gebunden, gesamt, einheiten, einheitenVollstaendig: ohneEinheit === 0, mengeOhneEinheit: ohneEinheit,
    // BUGS-947 · S168-5 — CE QUI N'EST PAS ENCORE RENTRE N'EST PAS LIBRE.
    //
    // `frei` valait `verfuegbar + zurueck`. Or la lage `zurueck` reunit
    // TROIS statuts dont AUCUN ne remet la marchandise au comptoir :
    // « in Rückgabe » (elle est en route), « Rückgabe in Prüfung » /
    // « Rückgabe ausstehend » (elle attend une Freigabe), et surtout
    // « Rückgabe abgelehnt » — un retour REFUSE, donc un objet qui est
    // reste sur le chantier. L'ecran annoncait ces pieces comme du stock
    // disponible, et on les promettait une seconde fois.
    //
    // `frei` ne compte donc QUE `verfuegbar` : la marchandise que le
    // magasinier peut prendre en main maintenant. `zurueck` garde sa propre
    // colonne a l'ecran (les neuf etats y sont tous listes), et c'est la
    // qu'on lit ce qui doit encore rentrer.
    frei: je.verfuegbar,
    text: MAT_LAGE.filter((l) => je[l] > 0).map((l) => `${LAGE_WORT[l]}: ${je[l]}`).join(" · ") };
}

// ============================================================
//  6.1 PRÉVISION DU BESOIN — proposée, jamais imposée
// ============================================================
/**
 * « Type de Baustelle, équipe, fonctions, durée, historique similaire —
 * modifiable. » La prévision propose une liste ; l'Einsatzleiter la
 * corrige. Chaque ligne dit D'OÙ elle vient : sans cela, personne ne sait
 * s'il faut la croire.
 *  einsatz : { baustelleTyp, teamGroesse, funktionen: [], tage }
 *  historie: [{ baustelleTyp, artikelId, name, menge, tage, teamGroesse }]
 *  regeln  : { jeFunktion: { SIPO: [{artikelId, name, menge}] },
 *              jePerson:   [{artikelId, name, menge}] }
 */
export function bedarfPrognose(einsatz = {}, historie = [], regeln = {}) {
  const e = einsatz || {};
  const team = Math.max(0, +e.teamGroesse || 0);
  const tage = Math.max(1, +e.tage || 1);
  const out = new Map();
  const add = (artikelId, name, menge, herkunft) => {
    if (!(menge > 0)) return;
    const k = artikelId || norm(name);
    if (!k) return;
    const alt = out.get(k);
    // deux sources pour le même article : on garde la plus grande, et on
    // dit les deux — additionner produirait un double comptage silencieux.
    if (alt) {
      alt.herkunft.push(herkunft);
      alt.menge = Math.max(alt.menge, Math.round(menge));
      return;
    }
    out.set(k, { artikelId: artikelId || null, name: clean(name),
      menge: Math.round(menge), herkunft: [herkunft] });
  };

  // par personne
  for (const r of (regeln && regeln.jePerson) || [])
    add(r.artikelId, r.name, (+r.menge || 0) * team, `${r.menge} je Person × ${team}`);
  // par fonction présente dans l'équipe
  for (const f of e.funktionen || [])
    for (const r of ((regeln && regeln.jeFunktion) || {})[f] || [])
      add(r.artikelId, r.name, +r.menge || 0, `Funktion ${f}`);

  // l'historique des chantiers du MÊME type — la moyenne, ramenée à
  // l'équipe et à la durée d'aujourd'hui.
  const aehnlich = (historie || []).filter((h) => h && norm(h.baustelleTyp) === norm(e.baustelleTyp));
  const jeArtikel = new Map();
  for (const h of aehnlich) {
    const k = h.artikelId || norm(h.name);
    if (!k) continue;
    const g = jeArtikel.get(k) || { name: h.name, artikelId: h.artikelId || null, summe: 0, n: 0 };
    // normalisé « par personne et par jour », puis remis à l'échelle
    const proEinheit = (+h.menge || 0) / Math.max(1, (+h.teamGroesse || 1) * (+h.tage || 1));
    g.summe += proEinheit; g.n += 1;
    jeArtikel.set(k, g);
  }
  // Z1 V394 (13.12, clé zwilling:verlauf_ehrlich_1213) : sous la clé, un article vu sur moins de MATERIAL_MINDEST Baustellen
  // semblables n'a PAS de quantité proposée (une ou deux observations ne font pas une moyenne) ; la liste porte alors
  // `verlauf` — la base réelle (le plus grand nombre de Baustellen trouvé pour un article), dite à l'écran. `g.n` compte
  // une ligne d'historique par article et par Baustelle passée (l'hôte en pousse une par ligne Material du bloc). AUS :
  // la boucle d'hier, aucun champ de plus.
  const ehrlich = verlaufEhrlichAn();
  let faelle = 0; let ohnePrognose = 0; let mitPrognose = 0;
  for (const [, g] of jeArtikel) {
    faelle = Math.max(faelle, g.n);
    if (ehrlich && g.n < MATERIAL_MINDEST) { ohnePrognose += 1; continue; }
    mitPrognose += 1;
    add(g.artikelId, g.name, (g.summe / g.n) * team * tage,
      `Ø aus ${g.n} ähnlichen Baustelle(n)`);
  }

  const liste = [...out.values()]
    .map((x) => ({ ...x, quelle: x.herkunft.join(" + "), vorschlag: true }))
    .sort((a, b) => b.menge - a.menge);
  if (ehrlich && (!faelle || ohnePrognose > 0)) {
    const v = { faelle, ohnePrognose, mitPrognose, mindest: MATERIAL_MINDEST };
    liste.verlauf = { ...v, kein: !faelle, text: materialVerlaufText(v) };
  }
  return liste;
}

// ============================================================
//  6.2 RÉUTILISER AVANT DE SORTIR DU NEUF
// ============================================================
/**
 * « Matériel sur Baustelle proche, en retour, non utilisé, libéré par
 * Storniert, déjà affecté à l'équipe. » Cinq sources, dans cet ordre :
 * le plus proche et le plus sûr d'abord.
 *  bedarf  : { artikelId, name, menge, baustelle }
 *  umfeld  : { vorhanden: [{ artikelId, menge, baustelle, lage, distanzKm?,
 *              team?, storniert? }] }
 */
export function wiederverwendung(bedarf = {}, umfeld = {}) {
  const b = bedarf || {};
  const noetig = Math.max(0, +b.menge || 0);
  if (!noetig) return { quellen: [], gedeckt: 0, rest: 0, empfehlung: "" };

  const passt = (v) => v && (b.artikelId ? v.artikelId === b.artikelId
    : norm(v.name) === norm(b.name));
  // `benutzt === false` = quelqu'un a CONSTATÉ que rien n'a servi. Un champ
  // absent ne le prouve pas : on ne le compte pas comme une occasion sûre.
  const unbenutzt = (v) => v.lage === "geliefert" && v.benutzt === false;
  // BA-05 · VT2609 material-7 — DÉCISION M1 (12.11.2026, option A) : « Team » = la MÊME BAUSTELLE que le
  // besoin (`bedarf.baustelle`), définition simple. Un `team` posé par l'appelant reste lu tel quel.
  const imTeam = (v) => !!v.team || (!!clean(b.baustelle) && norm(v.baustelle) === norm(b.baustelle));
  const rang = (v) => {
    if (imTeam(v)) return 0;                    // déjà dans les mains de l'équipe (même Baustelle)
    if (v.storniert) return 1;                  // libéré par une annulation
    if (v.lage === "zurueck") return 2;         // en retour
    if (unbenutzt(v)) return 3;                 // sorti et constaté non utilisé
    return 4;                                   // sur un chantier voisin
  };
  const grund = (v) => imTeam(v) ? "bereits beim Team"
    : v.storniert ? "durch Stornierung frei geworden"
      : v.lage === "zurueck" ? "in Rückgabe"
        : unbenutzt(v) ? "ausgegeben, aber unbenutzt"
          : `auf ${clean(v.baustelle) || "anderer Baustelle"}`
            + (v.distanzKm != null ? ` (${R2(v.distanzKm)} km)` : "");

  const kandidaten = ((umfeld && umfeld.vorhanden) || []).filter(passt)
    .sort((x, y) => rang(x) - rang(y)
      || (+x.distanzKm || 0) - (+y.distanzKm || 0));

  const quellen = [];
  let rest = noetig;
  for (const v of kandidaten) {
    if (rest <= 0) break;
    const nimmt = Math.min(rest, mengeZahl(v.menge) || 0);
    if (nimmt <= 0) continue;
    rest -= nimmt;
    quellen.push({ ...v, nutzbar: nimmt, grund: grund(v) });
  }
  const gedeckt = noetig - rest;
  return { quellen, gedeckt, rest,
    empfehlung: gedeckt <= 0 ? "nichts wiederverwendbar — neu ausgeben"
      : rest > 0 ? `${gedeckt} von ${noetig} wiederverwendbar, ${rest} neu ausgeben`
        : `komplett wiederverwendbar — keine Neuausgabe nötig` };
}

// ============================================================
//  6.4 LE RETOUR PAR EXCEPTION
// ============================================================
export const AUSNAHME_ARTEN = ["fehlt", "defekt", "verweigert", "verloren", "transfer"];
export const AUSNAHME_WORT = { fehlt: "fehlt", defekt: "defekt", verweigert: "Annahme verweigert",
  verloren: "verloren", transfer: "auf andere Baustelle" };
const AUSNAHME_LAGE = { fehlt: "verloren", defekt: "defekt", verweigert: "geliefert",
  verloren: "verloren", transfer: "unterwegs" };

/**
 * « Tout est revenu » puis seulement les exceptions. Un magasinier qui
 * doit cocher quarante lignes n'en coche aucune ; il en coche deux quand
 * ce sont les deux qui posent problème.
 *  positionen : [{ id, artikelId, name, menge }]
 *  ausnahmen  : [{ id, art, menge?, notiz? }]
 */
export function rueckgabeAusnahme(positionen = [], ausnahmen = []) {
  const jeId = new Map();
  for (const a of ausnahmen || []) {
    if (!a || !AUSNAHME_ARTEN.includes(a.art)) continue;
    if (!jeId.has(a.id)) jeId.set(a.id, []);
    jeId.get(a.id).push(a);
  }
  const zeilen = [];
  for (const p of positionen || []) {
    if (!p) continue;
    const gesamt = mengeZahl(p.menge) || 0;
    const liste = jeId.get(p.id) || [];
    let abweichend = 0;
    const teile = [];
    for (const a of liste) {
      // sans quantité, l'exception porte sur TOUTE la ligne
      const m = a.menge == null ? gesamt - abweichend : Math.min(gesamt - abweichend, mengeZahl(a.menge) || 0);
      if (m <= 0) continue;
      abweichend += m;
      teile.push({ art: a.art, wort: AUSNAHME_WORT[a.art], menge: m,
        lage: AUSNAHME_LAGE[a.art], notiz: clean(a.notiz) || null });
    }
    const zurueck = Math.max(0, gesamt - abweichend);
    zeilen.push({ ...p, gesamt, zurueck, ausnahmen: teile,
      lage: zurueck === gesamt ? "zurueck" : teile.length === 1 && zurueck === 0
        ? teile[0].lage : "zurueck",
      text: teile.length
        ? `${zurueck}/${gesamt} zurück · ` + teile.map((t) => `${t.menge} ${t.wort}`).join(", ")
        : `${gesamt} zurück` });
  }
  const mitAusnahme = zeilen.filter((z) => z.ausnahmen.length);
  return { zeilen, mitAusnahme,
    allesZurueck: mitAusnahme.length === 0,
    text: mitAusnahme.length
      ? `${mitAusnahme.length} Position(en) mit Abweichung`
      : `${zeilen.length} Position(en) vollständig zurück` };
}

// ============================================================
//  6.5 STORNIERT : ce que devient chaque position
// ============================================================
/**
 * « Besoin annulé, réservé libéré, préparé en stock, transit signalé,
 * livré réclamé/réaffecté, coût retiré de la Schicht active, historique
 * conservé. » Rien n'est effacé : chaque position reçoit une SUITE.
 *  positionen : [{ id, name, menge, status|lage, kostenCt? }]
 */
export function stornoKaskade(positionen = []) {
  const out = [];
  // La VALEUR en jeu — pas une déduction. Le coût du matériel n'arrive à la
  // Statistik que par une Kostenposition saisie par la Verwaltung ; aucune
  // annulation ne doit l'effacer en douce. On chiffre ce qui n'a plus de
  // raison d'être imputé, et un humain va voir.
  let wertBetroffenCt = 0;
  for (const p of positionen || []) {
    if (!p) continue;
    const lage = p.lage && MAT_LAGE.includes(p.lage) ? p.lage : lageVon(p.status);
    let folge, neueLage, handeln = false;
    switch (lage) {
      case "verfuegbar":
        folge = "Bedarf entfällt"; neueLage = "verfuegbar"; break;
      case "reserviert":
        folge = "Reservierung aufgehoben — wieder frei"; neueLage = "verfuegbar"; break;
      case "vorbereitet":
        folge = "vorbereitet — zurück ins Lager räumen"; neueLage = "verfuegbar"; handeln = true; break;
      case "unterwegs":
        folge = "unterwegs — Transport informieren"; neueLage = "unterwegs"; handeln = true; break;
      case "geliefert":
      case "benutzt":
        folge = "bereits vor Ort — zurückholen oder anderer Baustelle zuordnen";
        neueLage = "geliefert"; handeln = true; break;
      default:
        folge = "unverändert"; neueLage = lage;
    }
    // ce qui a été consommé reste dû : on ne « libère » que ce qui n'a
    // jamais servi.
    const kosten = +p.kostenCt || 0;
    const kostenBleibt = lage === "benutzt" || lage === "verloren" || lage === "defekt";
    if (!kostenBleibt) wertBetroffenCt += kosten;
    out.push({ ...p, lage, neueLage, folge, handeln,
      kostenEntfaellt: !kostenBleibt && kosten > 0,
      text: `${clean(p.name) || "Position"}: ${folge}` });
  }
  return {
    positionen: out,
    zuErledigen: out.filter((p) => p.handeln),
    wertBetroffenCt,
    // et la phrase qui empêche de croire à une déduction automatique
    kostenHinweis: wertBetroffenCt > 0
      ? "Wert des betroffenen Materials — falls dafür schon eine Kostenposition erfasst wurde, muss sie geprüft werden. Nichts wird automatisch abgezogen."
      : "",
    // l'histoire ne s'efface pas — c'est la règle du module
    verlaufBleibt: true,
    text: out.length
      ? `${out.length} Position(en), ${out.filter((p) => p.handeln).length} brauchen eine Handlung`
      : "kein Material betroffen",
  };
}

// ============================================================
//  6.6 L'ANALYSE — ce que le matériel coûte pour rien
// ============================================================
/**
 * BA-05 · VT2609 material-6 — LA CONSOMMATION DES 30 DERNIERS JOURS, par article.
 * `materialAnalyse` lit `bestand[].verbrauch30` ; la fiche du catalogue ne le
 * porte jamais, donc le volet Überbestand ne se déclenchait pas. Source : le
 * tiroir `verbrauch` du magasin, lignes non stornierten, jour Berlin de la
 * Schicht (sinon `ts`), fenêtre [heute − 30, heute]. Map artikelId → menge.
 */
export function verbrauch30Je(verbrauch = [], { heute = berlinTag(new Date()) } = {}) {
  const ab = berlinTagPlus(heute, -30);
  const out = new Map();
  for (const v of verbrauch || []) {
    if (!v || v.storniert === true || !v.artikelId) continue;
    const tag = String((v.schicht && v.schicht.tag) || (v.ts ? berlinTag(new Date(v.ts)) : "")).slice(0, 10);
    if (!tag || tag < ab || tag > heute) continue;
    out.set(v.artikelId, R2((out.get(v.artikelId) || 0) + (mengeZahl(v.menge) || 0)));
  }
  return out;
}

/**
 * « Pertes par Baustelle, dommages, articles rares, surstock, immobilisé,
 * réutilisation possible. » Chaque constat porte son chiffre ; sans
 * chiffre, ce n'est pas un constat, c'est une impression.
 *  positionen : [{ artikelId, name, baustelle, menge, status|lage,
 *                  preisCt?, seitTagen? }]
 *  bestand    : [{ artikelId, name, menge, minMenge?, verbrauch30? }]
 */
export function materialAnalyse(positionen = [], bestand = [], { immobilAbTagen = 30 } = {}) {
  const wert = (p) => (mengeZahl(p.menge) || 0) * (+p.preisCt || 0);
  const lage = (p) => (p.lage && MAT_LAGE.includes(p.lage) ? p.lage : lageVon(p.status));

  const jeBaustelle = new Map();
  let verlustCt = 0, defektCt = 0, immobilCt = 0;
  const immobil = [];
  for (const p of positionen || []) {
    if (!p) continue;
    const l = lage(p);
    if (l === "verloren" || l === "defekt") {
      const k = clean(p.baustelle) || "—";
      const g = jeBaustelle.get(k) || { baustelle: k, verloren: 0, defekt: 0, wertCt: 0 };
      if (l === "verloren") { g.verloren += mengeZahl(p.menge) || 0; verlustCt += wert(p); }
      else { g.defekt += mengeZahl(p.menge) || 0; defektCt += wert(p); }
      g.wertCt += wert(p);
      jeBaustelle.set(k, g);
    }
    // sorti depuis longtemps sans être utilisé : du capital qui dort dehors
    if ((l === "geliefert" || l === "vorbereitet") && +p.seitTagen >= immobilAbTagen) {
      immobilCt += wert(p);
      immobil.push({ name: clean(p.name), baustelle: clean(p.baustelle),
        // §17.24 : l'unité voyage avec la quantité quand la ligne la porte —
        // « 50× Kabel » promet des pièces ; « 50 Meter Kabel » dit le vrai.
        einheit: clean(p.einheit) || "",
        menge: mengeZahl(p.menge), tage: +p.seitTagen, wertCt: wert(p) });
    }
  }

  const knapp = [], ueberbestand = [];
  for (const a of bestand || []) {
    if (!a) continue;
    const m = mengeZahl(a.menge) || 0;
    const min = +a.minMenge || 0;
    const v30 = +a.verbrauch30 || 0;
    if (min > 0 && m < min)
      knapp.push({ name: clean(a.name), einheit: clean(a.einheit) || "", menge: m, minMenge: min, fehlt: min - m });
    // plus de six mois de consommation en rayon : de l'argent immobilisé
    if (v30 > 0 && m > v30 * 6)
      ueberbestand.push({ name: clean(a.name), einheit: clean(a.einheit) || "", menge: m, verbrauch30: v30,
        monate: R2(m / v30) });
    else if (v30 === 0 && m > 0 && a.verbrauch30 != null)
      ueberbestand.push({ name: clean(a.name), einheit: clean(a.einheit) || "", menge: m, verbrauch30: 0, monate: null });
  }

  return {
    verlusteJeBaustelle: [...jeBaustelle.values()].sort((a, b) => b.wertCt - a.wertCt),
    verlustCt, defektCt, immobilCt,
    immobil: immobil.sort((a, b) => b.wertCt - a.wertCt),
    knapp: knapp.sort((a, b) => b.fehlt - a.fehlt),
    ueberbestand: ueberbestand.sort((a, b) => (b.monate ?? 999) - (a.monate ?? 999)),
    text: [
      verlustCt ? `${euro(R2(verlustCt / 100))} verloren` : "",
      defektCt ? `${euro(R2(defektCt / 100))} defekt` : "",
      immobilCt ? `${euro(R2(immobilCt / 100))} liegt seit über ${immobilAbTagen} Tagen draußen` : "",
      knapp.length ? `${knapp.length} Artikel unter Mindestbestand` : "",
    ].filter(Boolean).join(" · ") || "nichts Auffälliges",
  };
}

// ============================================================
//  EXT-02b · M2 · 28.10.2026 — LA PROPOSITION DIT LE STOCK.
//  `bedarfPrognose` part de l'historique seul ; le volet du plan proposait
//  donc « FA Normal » avec un disponible de 0. Chaque ligne reçoit le
//  disponible du Lager (`verfuegbar`, sinon `bestand`), trouvé par id puis
//  par nom. Inconnu du Lager : `bestand: null`, aucune conclusion.
// ============================================================
export function mitBestand(vorschlaege = [], inventar = []) {
  const inv = Array.isArray(inventar) ? inventar : [];
  const out = (Array.isArray(vorschlaege) ? vorschlaege : []).map((v) => {
    const a = (v && v.artikelId && inv.find((x) => x && x.id === v.artikelId))
      || inv.find((x) => x && norm(x.name) && norm(x.name) === norm(v && v.name)) || null;
    const roh = a ? (a.verfuegbar ?? a.bestand) : null;
    const bestand = roh == null || roh === "" || !Number.isFinite(+roh) ? null : +roh;
    return { ...v, bestand, keinBestand: bestand != null && bestand <= 0 };
  });
  if (vorschlaege && vorschlaege.verlauf) out.verlauf = vorschlaege.verlauf;   // Z1 V394 : la base de la prévision suit la liste (présente sous la clé seulement)
  return out;
}
