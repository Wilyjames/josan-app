// ============================================================
//  BAUSTELLEN-WIRTSCHAFTLICHKEIT — Konzept 07.08 (docs/KONZEPT-
//  STATISTIK-2026-08-07.md), logique PURE. Le module répond à quatre
//  questions : quels coûts, bien affectés ? rentable ? quelles décisions
//  pour revenir au vert ?
//
//  Rien ici ne lit le stockage : l'appelant apporte les positions déjà
//  collectées (sammler.js + rentabilitaetJeBaustelle) — règle 19 : pas
//  une deuxième saisie. La SIMULATION (§L) est pure par construction :
//  elle rend un nouveau calcul, jamais une écriture.
// ============================================================
import { clean, euro, prozent } from "../../lib/format.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// ------------------------------------------------------------
//  §E — L'IDENTIFIANT ÉCONOMIQUE STABLE : un coût = une identité.
//  kostenart + quellmodul + quellobjektId + zeitraum + baustelleId.
// ------------------------------------------------------------
export function kostenId({ kostenart, quellmodul, quellobjektId, zeitraum, baustelleId } = {}) {
  return [clean(kostenart) || "?", clean(quellmodul) || "?",
    clean(quellobjektId) || "?", clean(zeitraum) || "?",
    clean(baustelleId) || "-"].join("|").toLowerCase();
}

/** §E — deux positions qui SEMBLENT être le même coût : même source
 *  (module+objet) sous deux katégories, ou même art+période+Baustelle au
 *  même montant depuis deux modules. Alerte, jamais suppression muette. */
export function doppelVerdacht(positionen = []) {
  const out = [];
  // §E — l'identité économique composite : la MÊME identité portée par deux
  // positions différentes est un double certain, pas un soupçon.
  const jeIdent = new Map();
  for (const p of positionen || []) {
    if (!p || !p.id) continue;
    const ident = kostenId({ kostenart: p.kategorie, quellmodul: p.quelle,
      quellobjektId: p.quelleId || p.quellobjektId,
      zeitraum: String(p.datum || "").slice(0, 7), baustelleId: p.baustelle });
    if (ident.includes("|?|")) continue;            // identité incomplète : rien à jurer
    if (!jeIdent.has(ident)) jeIdent.set(ident, []);
    jeIdent.get(ident).push(p);
  }
  for (const [ident, liste] of jeIdent) {
    const ids = [...new Set(liste.map((p) => p.id))];
    if (ids.length > 1)
      out.push({ typ: "gleiche_identitaet", quelle: ident, positionen: ids,
        text: `${liste[0].kategorie} · ${euro(liste[0].betrag)} — zwei Positionen mit IDENTISCHER Kosten-Identität (${ident}) — sicher doppelt.` });
  }
  const jeQuelle = new Map();
  for (const p of positionen || []) {
    if (!p) continue;
    const q = (clean(p.quelle) || "?") + "|" + (clean(p.quelleId || p.quellobjektId) || "?");
    if (q.includes("|?")) continue;                 // sans objet source, rien à comparer
    if (!jeQuelle.has(q)) jeQuelle.set(q, []);
    jeQuelle.get(q).push(p);
  }
  for (const [q, liste] of jeQuelle) {
    const arten = new Set(liste.map((p) => clean(p.kategorie)));
    if (liste.length > 1 && arten.size > 1)
      out.push({ typ: "gleiche_quelle", quelle: q,
        positionen: liste.map((p) => p.id),
        text: `Gleiche Quelle in ${arten.size} Kategorien (${[...arten].join(", ")}) — doppelt?` });
  }
  // même mois + même Baustelle NOMMÉE + même montant, sources différentes —
  // même à travers DEUX catégories (§E : « Tankbeleg dans Kraftstoff ET dans
  // une Rechnung »). Sans Baustelle, pas de rapprochement : trop de bruit.
  const jeForm = new Map();
  for (const p of positionen || []) {
    if (!p || !(+p.betrag > 0) || !clean(p.baustelle)) continue;
    const k = [String(p.datum || "").slice(0, 7),
      clean(p.baustelle).toLowerCase(), R2(p.betrag)].join("|");
    if (!jeForm.has(k)) jeForm.set(k, []);
    jeForm.get(k).push(p);
  }
  for (const liste of jeForm.values()) {
    const quellen = new Set(liste.map((p) => clean(p.quelle)));
    if (liste.length > 1 && quellen.size > 1) {
      const arten = [...new Set(liste.map((p) => clean(p.kategorie)))];
      out.push({ typ: "gleicher_betrag", positionen: liste.map((p) => p.id),
        text: `${arten.join("/")} · ${euro(liste[0].betrag)} zweimal im selben Monat auf ${liste[0].baustelle} (${[...quellen].join(" + ")}) — doppelt?` });
    }
  }

  // ------------------------------------------------------------
  //  11.08 · DÉFAUT n°78 — LA SAISIE MANUELLE EN DOUBLE N'ÉTAIT JAMAIS VUE.
  //
  //  Les trois passes ci-dessus rapprochent des positions VENUES D'UN MODULE :
  //  elles s'appuient toutes sur `quelle`/`quelleId`, et écartent d'emblée ce
  //  qui n'en a pas (« identité incomplète : rien à jurer »). Prudence juste —
  //  mais elle laissait dehors le double comptage le PLUS banal : quelqu'un
  //  saisit deux fois la même facture à la main.
  //
  //  Mesuré à l'écran le 11.08 : deux coûts `fremdleistung` de 777,00 €, même
  //  date, même libellé, saisis coup sur coup. Le cockpit n'a rien dit — et
  //  les 1554 € sont partis dans la répartition comme s'ils étaient deux
  //  charges distinctes.
  //
  //  C'est un SOUPÇON, pas une certitude : une maison peut réellement payer
  //  deux fois le même montant le même jour. D'où le mot « doppelt? », et
  //  d'où le fait qu'on ne supprime rien — on montre, l'humain tranche.
  // ------------------------------------------------------------
  const jeHand = new Map();
  for (const p of positionen || []) {
    if (!p || !p.id || !(+p.betrag > 0)) continue;
    // Uniquement ce que les passes précédentes ne peuvent pas juger : sans
    // source, elles passent leur chemin. Avec source, elles ont déjà tranché.
    if (clean(p.quelle) || clean(p.quelleId || p.quellobjektId)) continue;
    const k = [clean(p.kategorie).toLowerCase(), R2(p.betrag),
      String(p.datum || "").slice(0, 10),
      clean(p.bezeichnung).toLowerCase()].join("|");
    if (!jeHand.has(k)) jeHand.set(k, []);
    jeHand.get(k).push(p);
  }
  for (const liste of jeHand.values()) {
    if (liste.length < 2) continue;
    const p = liste[0];
    out.push({ typ: "gleiche_handerfassung", positionen: liste.map((x) => x.id),
      text: `${clean(p.bezeichnung) || clean(p.kategorie)} · ${euro(p.betrag)} — `
        + `${liste.length}× von Hand am selben Tag erfasst (${String(p.datum || "").slice(0, 10)}) — doppelt?` });
  }
  return out;
}

// ------------------------------------------------------------
//  §H — GRÜN, ORANGE, ROT : seuils RÉGLABLES, jamais en dur. Le statut
//  écoute la marge ET la Prognose (§H : « une Baustelle encore rentable
//  peut être rouge si sa Prognose montre une perte certaine »)
//  ET la qualité des données (règle 11 : verte incomplète = provisoire).
// ------------------------------------------------------------
export const WIRTSCHAFT_REGELN_STANDARD = {
  margeGruen: 12,          // % — au-dessus : vert
  margeOrange: 5,          // % — en-dessous : rouge
  qualitaetMin: 70,        // % — sous ce niveau, un vert devient provisoire
  verwaltungMethode: "keine",   // §B.9 : keine | prozent_erloes | je_schicht | je_monat
  verwaltungWert: 0,
  prognoseHorizontTage: 30,
};
export const wirtschaftRegelnMitStandard = (r) => ({ ...WIRTSCHAFT_REGELN_STANDARD, ...(r || {}) });

export function baustellenStatus({ marge = null, prognoseMarge = null,
  datenQualitaet = null, regeln = null } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const gruende = [];
  let stufe = "gruen";
  if (marge == null) { stufe = "unvollstaendig"; gruende.push("keine Marge berechenbar — Daten fehlen"); }
  else if (marge < R.margeOrange) { stufe = "rot"; gruende.push(`Marge ${prozent(marge)} unter ${prozent(R.margeOrange)}`); }
  else if (marge < R.margeGruen) { stufe = "orange"; gruende.push(`Marge ${prozent(marge)} unter ${prozent(R.margeGruen)}`); }
  // la Prognose peut DÉGRADER, jamais embellir (§H).
  if (prognoseMarge != null && prognoseMarge < R.margeOrange && stufe !== "rot") {
    stufe = "rot"; gruende.push(`Prognose ${prozent(prognoseMarge)} — Verlust absehbar`);
  } else if (prognoseMarge != null && prognoseMarge < R.margeGruen && stufe === "gruen") {
    stufe = "orange"; gruende.push(`Prognose ${prozent(prognoseMarge)} unter Ziel`);
  }
  const provisorisch = datenQualitaet != null && datenQualitaet < R.qualitaetMin;
  if (provisorisch) gruende.push(`Datenqualität ${prozent(datenQualitaet)} — Bild unvollständig`);
  return { stufe, provisorisch, gruende };
}

// ------------------------------------------------------------
//  §G — PROGNOSE ZUM PROJEKTENDE : le rythme des coûts déjà courus,
//  projeté sur ce qui reste — plus les Restkosten connus. Une PROJECTION
//  assumée, marquée comme telle (§O : Geschätzt), jamais un fait.
// ------------------------------------------------------------
// ============================================================
//  12.08 · DÉFAUT n°92 — LA PROGNOSE LISAIT TROIS CHAMPS QUI N'EXISTENT
//  SUR AUCUN PROJET.
//
//  Le commentaire disait l'intention : « la Prognose vit sur les PROJEKTE
//  réels : leur période donne le couru et le restant ». Le câblage, lui,
//  lisait `p.baustelle`, `p.von` et `p.bis`.
//
//  Or un projet stocké porte `zeitraum: { von, bis }` — et **aucun champ
//  `baustelle`** : il rassemble ses chantiers par Projekt-Nr et A-Nummern,
//  c'est écrit dans son propre écran. Les trois lectures tombaient donc
//  toujours à vide.
//
//  Conséquence mesurée : la colonne Prognose affichait « — » sur les sept
//  lignes, et j'ai d'abord cru à la règle « pas de prévision sans base
//  réelle ». La règle est juste ; ce n'est pas elle qui parlait. **Aucune
//  donnée, quelle qu'elle soit, n'aurait pu allumer cette colonne.**
//
//  Troisième forme de défaut du projet : la règle est juste, elle est lue —
//  mais rien ne l'appelle jamais.
// ============================================================

/** Les périodes de projet, ramenées à leurs Baustellen. Le rattachement suit
 *  les trois voies que le projet revendique lui-même, dans cet ordre :
 *    1. `baustellen[]` — celles qu'un humain lui a assignées à la main
 *       (« Baustelle von Hand zuordnen ») : le plus explicite gagne ;
 *    2. ses A-Nummern ;
 *    3. son titre, quand une Baustelle le porte.
 *  Oublier la première aurait refait le n°92 sous une autre forme : une
 *  assignation qu'on saisit et que personne ne lit.
 *  `heute` est injecté pour qu'un banc puisse se placer dans le temps.
 *  Retour : { [baustelle-normalisée]: { tageGelaufen, tageRest } }. */
export function projektZeitraeume({ projekte = [], zeilen = [], heute = new Date() } = {}) {
  const by = Object.create(null);
  const norm = (x) => clean(x).toLowerCase();
  for (const p of projekte || []) {
    const von = clean(p && p.zeitraum && p.zeitraum.von);
    const bis = clean(p && p.zeitraum && p.zeitraum.bis);
    if (!von || !bis) continue;
    const dVon = new Date(von + "T00:00:00"), dBis = new Date(bis + "T23:59:59");
    if (isNaN(dVon) || isNaN(dBis)) continue;
    const gelaufen = Math.max(0, Math.round((heute - dVon) / 86400000));
    const rest = Math.max(0, Math.round((dBis - heute) / 86400000));
    // Un projet fini n'a plus de « reste » : sa Prognose serait son Ist.
    if (!(gelaufen > 0 && rest > 0)) continue;
    const anrs = new Set((p.anrs || []).map(norm).filter(Boolean));
    const zugeordnet = new Set((p.baustellen || []).map(norm).filter(Boolean));
    const titel = norm(p.titel);
    for (const z of zeilen || []) {
      const k = norm(z && z.baustelle);
      if (!k) continue;
      const trifft = zugeordnet.has(k)
        || (clean(z.anr) && anrs.has(norm(z.anr)))
        || (titel && k === titel);
      if (trifft) by[k] = { tageGelaufen: gelaufen, tageRest: rest };
    }
  }
  return by;
}

export function prognoseRechnen({ erloesIst = 0, erloesOffen = 0, kostenIst = 0,
  restKosten = 0, tageGelaufen = 0, tageRest = 0 } = {}) {
  const lauf = tageGelaufen > 0 && tageRest > 0 ? (kostenIst / tageGelaufen) * tageRest : 0;
  const kostenEnde = R2(kostenIst + restKosten + lauf);
  const erloesEnde = R2(erloesIst + erloesOffen);
  const ergebnis = R2(erloesEnde - kostenEnde);
  return { erloesEnde, kostenEnde, ergebnis,
    marge: erloesEnde > 0 ? R2(ergebnis / erloesEnde * 100) : null,
    art: "geschaetzt" };
}

// ------------------------------------------------------------
//  §I — L'ANALYSE DES CAUSES : chaque écart Plan→Ist par Kostenart,
//  trié du plus lourd, cause principale nommée. `zeilen` :
//  [{kostenart, soll, ist, offen?, hinweis?}].
// ------------------------------------------------------------
export function ursachenAnalyse({ zeilen = [], erloesOffen = 0, erloesGruende = [] } = {}) {
  const ursachen = [];
  for (const z of zeilen || []) {
    const abw = R2((+z.ist || 0) - (+z.soll || 0));
    if (abw <= 0) continue;
    // Sans Soll/médiane, « über Plan » serait un mensonge — on dit ce qu'on
    // sait : le montant existe, la base de comparaison manque.
    const ohneBasis = !!z.unsicher && !(+z.soll > 0);
    ursachen.push({ bereich: z.kostenart, abweichung: abw,
      text: ohneBasis
        ? `${z.kostenart}: ${euro(abw)} — ohne Vergleichsbasis`
        : `${z.kostenart}: +${euro(abw)} über Plan${z.hinweis ? " — " + z.hinweis : ""}`,
      art: z.strukturell ? "strukturell" : "punktuell",
      unsicher: !!z.unsicher });
  }
  if (erloesOffen > 0)
    ursachen.push({ bereich: "Erlöse", abweichung: R2(erloesOffen),
      text: `Erlöse: ${euro(erloesOffen)} nicht gesichert${erloesGruende.length ? " — " + erloesGruende.join(", ") : ""}`,
      art: "punktuell", unsicher: false });
  ursachen.sort((a, b) => b.abweichung - a.abweichung);
  return ursachen.map((u, i) => ({ ...u, rang: i === 0 ? "hauptursache" : "nebenursache" }));
}

// ------------------------------------------------------------
//  §L — LE SIMULATEUR : « que se passe-t-il si… ». Entrée = l'état réel
//  (lecture seule) + une liste de mesures ; sortie = nouveau Ergebnis,
//  nouvelle marge, nouveau statut. `massnahmen` :
//  [{label, kostenDelta?, erloesDelta?}] — négatif = économie.
// ------------------------------------------------------------
export function simulation({ erloes = 0, kosten = 0, massnahmen = [],
  datenQualitaet = null, regeln = null } = {}) {
  let k = +kosten || 0, e = +erloes || 0;
  const schritte = [];
  for (const m of massnahmen || []) {
    k = R2(k + (+m.kostenDelta || 0));
    e = R2(e + (+m.erloesDelta || 0));
    const erg = R2(e - k);
    const marge = e > 0 ? R2(erg / e * 100) : null;
    schritte.push({ label: m.label || "Maßnahme", ergebnis: erg, marge,
      status: baustellenStatus({ marge, datenQualitaet, regeln }).stufe });
  }
  const ergebnis = R2(e - k);
  const marge = e > 0 ? R2(ergebnis / e * 100) : null;
  return { vorher: { ergebnis: R2(erloes - kosten),
      marge: erloes > 0 ? R2((erloes - kosten) / erloes * 100) : null },
    nachher: { erloes: e, kosten: k, ergebnis, marge,
      status: baustellenStatus({ marge, datenQualitaet, regeln }).stufe },
    schritte };
}

// ------------------------------------------------------------
//  §O — DATENQUALITÄT : combien du tableau est FERME ? Chaque manque
//  nommé pèse ; le pourcentage dit ce qu'on sait, la liste dit ce qui
//  manque. `fehlend` : [{text, gewicht?}] (gewicht 1 par défaut).
// ------------------------------------------------------------
export function datenQualitaet({ fehlend = [], basisGewicht = 20 } = {}) {
  const last = (fehlend || []).reduce((s, f) => s + (+f.gewicht || 1), 0);
  const prozent = Math.max(0, Math.round((1 - last / Math.max(basisGewicht, last || 1)) * 100));
  return { prozent, fehlend: (fehlend || []).map((f) => f.text) };
}

// ------------------------------------------------------------
//  §K — LE SUIVI DES DÉCISIONS : les huit statuts du concept, et la
//  mesure « prévu contre obtenu » qui dit si une décision MARCHE.
// ------------------------------------------------------------
export const ENTSCHEIDUNG_STATUS = ["Vorgeschlagen", "In Prüfung", "Entschieden",
  "In Umsetzung", "Umgesetzt", "Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"];

export function entscheidungFehler(e) {
  if (!clean(e && e.problem)) return "Problem ist Pflicht";
  if (!clean(e && e.massnahme)) return "Maßnahme (Entscheidung) ist Pflicht";
  if (!clean(e && e.verantwortlich)) return "Verantwortlicher ist Pflicht (Regel 14)";
  if (!clean(e && e.baustelle)) return "Baustelle ist Pflicht";
  return null;
}

/** La Wirkung : obtenu contre prévu — au moins 60 % du prévu = bestätigt. */
export function wirkungBewerten({ geplant = 0, erreicht = null } = {}) {
  if (erreicht == null) return { urteil: "offen", quote: null };
  const g = +geplant || 0;
  const quote = g > 0 ? R2(erreicht / g * 100) : null;
  // Sans potentiel chiffré au départ, un effet mesuré POSITIF reste un
  // effet — on ne le condamne pas faute de plan.
  if (!(g > 0)) return { urteil: +erreicht > 0 ? "Wirkung bestätigt" : "Ohne Wirkung", quote };
  return { urteil: erreicht >= g * 0.6 ? "Wirkung bestätigt" : "Ohne Wirkung", quote };
}


// ------------------------------------------------------------
//  §M — LE TABLEAU DE PILOTAGE : chaque ligne de rentabilité reçoit son
//  statut, sa Prognose, son potentiel de décisions et son ordre — rouges
//  d'abord, puis orange, puis données incomplètes, puis vertes.
//  Entrées : les `zeilen` de rentabilitaetJeBaustelle (règle 19 : on ne
//  recompte rien), les décisions (§K), les règles (§H), et par Baustelle
//  l'optionnel : Erlöse offen, Restkosten, temps couru/restant, manques.
// ------------------------------------------------------------
export function pilotUebersicht({ zeilen = [], entscheidungen = [], regeln = null,
  erloesOffenBy = {}, restKostenBy = {}, zeitraumBy = {}, fehlendBy = {} } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const key = (b) => clean(b).toLowerCase();
  // Lookup sûr : une Baustelle nommée « constructor » ne doit pas lire le
  // prototype ; la clé se cherche normalisée PUIS telle quelle.
  const hol = (obj, k, roh) => {
    if (obj && Object.prototype.hasOwnProperty.call(obj, k)) return obj[k];
    if (obj && Object.prototype.hasOwnProperty.call(obj, roh)) return obj[roh];
    return undefined;
  };
  const offeneJeBaustelle = new Map();
  for (const e of entscheidungen || []) {
    if (["Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"].includes(e.status)) continue;
    const k = key(e.baustelle);
    if (!offeneJeBaustelle.has(k)) offeneJeBaustelle.set(k, { anzahl: 0, potenzial: 0 });
    const o = offeneJeBaustelle.get(k);
    o.anzahl += 1;
    o.potenzial = R2(o.potenzial + (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0));
  }
  const rows = (zeilen || []).map((z) => {
    const k = key(z.baustelle);
    const erloesOffen = +hol(erloesOffenBy, k, z.baustelle) || 0;
    const restKosten = +hol(restKostenBy, k, z.baustelle) || 0;
    const zeit = hol(zeitraumBy, k, z.baustelle) || null;
    const prognose = prognoseRechnen({ erloesIst: z.erloes, erloesOffen,
      kostenIst: z.kosten, restKosten,
      tageGelaufen: zeit ? +zeit.tageGelaufen || 0 : 0,
      tageRest: zeit ? +zeit.tageRest || 0 : 0 });
    const qualitaet = datenQualitaet({ fehlend: hol(fehlendBy, k, z.baustelle) || [] });
    // La Prognose ne compte comme signal que si elle a une vraie base
    // (temps restant connu ou Erlöse/Restkosten ouverts renseignés).
    const prognoseAktiv = !!zeit || erloesOffen > 0 || restKosten > 0;
    const status = baustellenStatus({ marge: z.marge,
      prognoseMarge: prognoseAktiv ? prognose.marge : null,
      datenQualitaet: qualitaet.prozent, regeln: R });
    const offen = offeneJeBaustelle.get(k) || { anzahl: 0, potenzial: 0 };
    return { ...z, status, prognose: prognoseAktiv ? prognose : null,
      erloesOffen, qualitaet, potenzial: offen.potenzial, entscheidungenOffen: offen.anzahl };
  });
  const rang = { rot: 0, orange: 1, unvollstaendig: 2, gruen: 3 };
  rows.sort((a, b) => (rang[a.status.stufe] - rang[b.status.stufe])
    || ((a.gewinn ?? 0) - (b.gewinn ?? 0)));
  return { rows,
    kennzahlen: {
      rot: rows.filter((r) => r.status.stufe === "rot").length,
      orange: rows.filter((r) => r.status.stufe === "orange").length,
      unvollstaendig: rows.filter((r) => r.status.stufe === "unvollstaendig").length,
      gruen: rows.filter((r) => r.status.stufe === "gruen").length,
      potenzialGesamt: R2(rows.reduce((s, r) => s + r.potenzial, 0)),
    } };
}

// ------------------------------------------------------------
//  §I (bis) — les causes SANS budget par poste : la comparaison à la
//  médiane des autres Baustellen (defizitAnalyse existante) devient des
//  zeilen d'ursachenAnalyse. `posten` : [{label, wert, median}].
// ------------------------------------------------------------
export function ursachenAusVergleich({ posten = [], erloesOffen = 0, erloesGruende = [] } = {}) {
  return ursachenAnalyse({
    zeilen: (posten || []).map((p) => ({ kostenart: p.label,
      soll: +p.median || 0, ist: +p.wert || 0,
      hinweis: p.median > 0 ? `Median vergleichbarer Baustellen: ${euro(p.median)}` : "",
      strukturell: p.median > 0 && p.wert >= p.median * 1.5,
      unsicher: !(p.median > 0) })),
    erloesOffen, erloesGruende });
}

// ------------------------------------------------------------
//  §P — LES ALERTES PRIORITAIRES : chacune mène à une décision ou à un
//  contrôle, jamais au vague. Rendues triées, prêtes pour la cloche
//  (l'écran les émet avec des ids déterministes).
// ------------------------------------------------------------
export function wirtschaftsAlarme({ rows = [], nichtZugeordnet = 0,
  offeneStundenText = "", regeln = null } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const alarme = [];
  for (const r of rows || []) {
    if (r.prognose && r.prognose.marge != null && r.prognose.marge < R.margeOrange
      && r.marge != null && r.marge >= R.margeOrange)
      alarme.push({ typ: "prognose_rot", baustelle: r.baustelle, prio: "wichtig",
        text: `${r.baustelle}: aktuell ${prozent(r.marge)} Marge, aber die Prognose fällt auf ${prozent(r.prognose.marge)} — Gegensteuern jetzt.` });
    if (r.status && r.status.stufe === "rot" && !r.entscheidungenOffen)
      alarme.push({ typ: "rot_ohne_entscheidung", baustelle: r.baustelle, prio: "wichtig",
        text: `${r.baustelle} ist rot — und ohne offene Entscheidung (Regel 13).` });
    if (r.erloesOffen > 0 && (!(r.erloes > 0) || r.erloesOffen >= r.erloes * 0.1))
      alarme.push({ typ: "erloes_offen", baustelle: r.baustelle, prio: "info",
        text: `${r.baustelle}: ${euro(r.erloesOffen)} Erlöse noch nicht gesichert.` });
    if (r.qualitaet && r.qualitaet.prozent < R.qualitaetMin)
      alarme.push({ typ: "daten_unvollstaendig", baustelle: r.baustelle, prio: "info",
        text: `${r.baustelle}: Datenqualität ${prozent(r.qualitaet.prozent)} — ${(r.qualitaet.fehlend || []).slice(0, 3).join(", ") || "Angaben fehlen"}.` });
  }
  if (nichtZugeordnet > 0)
    alarme.push({ typ: "nicht_zugeordnet", baustelle: null, prio: "wichtig",
      text: `${euro(nichtZugeordnet)} Kosten sind keiner Baustelle zugeordnet — sie verschwinden nicht, sie warten (Regel 8).` });
  if (clean(offeneStundenText))
    alarme.push({ typ: "stunden_ohne_ln", baustelle: null, prio: "info", text: clean(offeneStundenText) });
  const prioRang = { wichtig: 0, info: 1 };
  return alarme.sort((a, b) => prioRang[a.prio] - prioRang[b.prio]);
}

// ------------------------------------------------------------
//  §B.9 — VERWALTUNGSKOSTEN par règle, jamais arbitraires : une position
//  DÉRIVÉE par Baustelle selon la méthode réglée (§H regeln). Id stable —
//  recalculée à chaque lecture, jamais dédoublée (règle 3).
// ------------------------------------------------------------
export function verwaltungsPauschale({ zeilen = [], regeln = null, monat = "",
  monate = 1, hatEchteVerwaltung = false } = {}) {
  const R = wirtschaftRegelnMitStandard(regeln);
  const wert = +R.verwaltungWert || 0;
  if (R.verwaltungMethode === "keine" || !(wert > 0)) return [];
  // Regel 3 : des Verwaltungskosten RÉELS déjà saisis dans la période
  // rendent la Pauschale muette — jamais les deux à la fois.
  if (hatEchteVerwaltung) return [];
  const out = [];
  for (const z of zeilen || []) {
    let betrag = 0;
    if (R.verwaltungMethode === "prozent_erloes") betrag = (+z.erloes || 0) * wert / 100;
    else if (R.verwaltungMethode === "je_schicht") betrag = (+z.anzahl || 0) * wert;
    else if (R.verwaltungMethode === "je_monat") betrag = wert * Math.max(+monate || 1, 0);
    if (!(betrag > 0)) continue;
    out.push({ id: `verwaltung:pauschale:${clean(z.baustelle).toLowerCase()}:${monat || "gesamt"}`,
      kategorie: "verwaltung", baustelle: z.baustelle, betrag: R2(betrag),
      bezeichnung: `Verwaltung (${R.verwaltungMethode === "prozent_erloes" ? wert + " % vom Erlös"
        : R.verwaltungMethode === "je_schicht" ? euro(wert) + " je Schicht" : euro(wert) + " im Monat"})`,
      quelle: "statistik_regel", erstelltRolle: "statistiker",
      pauschalisiert: true, abgeleitet: true });
  }
  return out;
}
