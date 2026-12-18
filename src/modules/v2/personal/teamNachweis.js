// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — PROUVER QU'UNE ÉQUIPE EXISTE VRAIMENT (concept 7.6).
//  AJOUT SEULEMENT : `personalPruefen` (motor.js, aktiviert) n'est ni modifié ni appelé autrement ; ce fichier lit
//  sa sortie et y ajoute ce que 7.6 demande encore :
//   · « Sortie de chaque contrôle » : besoins totaux, postes déjà tenus, postes encore ouverts, ceux qui ont une
//     affectation commune admissible, confirmations manquantes, postes sans solution, blocs touchés, équipes
//     complètes, heures de service prêtes ; une affectation proposée reste OUVERTE au plan réel ;
//   · « La preuve du manque est lisible » : un groupe de postes simultanés qui a moins de personnes distinctes
//     admissibles que de postes (le tableau 7.6 : si Y disparaît, deux postes pour une seule personne) ;
//   · « une borne sur le manque si elle est établie et la raison de l'arrêt » ; « L'échec d'une tentative ne
//     démontre aucune impossibilité » : sans recherche complète, jamais une preuve, seulement la borne prouvée ;
//   · « Si les droits du lecteur sont restreints, renvoyer uniquement le conflit autorisé ».
//  Absence : seulement « abwesend » / « nicht einsetzbar », jamais un motif (le moteur ne le connaît pas).
//  PUR : aucun import hors de v2, ni React, ni I/O, ni horloge, ni paie.
// ============================================================
import { personalPruefen } from "./motor.js";
import { stundenText as std } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const vergleiche = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const plural = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

/** Les postes d'un résultat de `personalPruefen`, à plat, avec leur engagement et leur segment. */
function postenAus(r) {
  const out = [];
  for (const v of liste(r.verdikte)) {
    for (const t of liste(v.detail && v.detail.teams)) {
      t.posten.forEach((p, i) => out.push({
        key: `${v.engagementId}#${t.team}#${p.funktion}#${i}`, engagementId: v.engagementId, baustelle: v.baustelle || "",
        segment: v.segment, funktion: p.funktion, ressourceId: p.ressourceId, sicher: !!p.sicher, fest: !!p.fest,
        zulaessig: liste(p.kandidaten).filter((k) => k.zulaessig).map((k) => k.ressourceId),
      }));
    }
  }
  return out;
}

/** Couplage maximal (chemins augmentants) : slot → personne. Rend { paar: Map(slot→rid), rid: Map(rid→slot) }. */
function kopplung(slots, kand) {
  const vonRid = new Map(), vonSlot = new Map();
  const versuche = (s, besucht) => {
    for (const rid of kand.get(s)) {
      if (besucht.has(rid)) continue;
      besucht.add(rid);
      if (!vonRid.has(rid) || versuche(vonRid.get(rid), besucht)) { vonRid.set(rid, s); vonSlot.set(s, rid); return true; }
    }
    return false;
  };
  for (const s of slots) versuche(s, new Set());
  return { vonSlot, vonRid };
}

/**
 * Le témoin d'un manque dans un groupe de postes simultanés (Hall / König) : les postes S et leurs personnes
 * admissibles N(S), avec |N(S)| < |S|. Les personnes qui tiennent déjà un poste du plan à cet instant sont exclues.
 */
function mangelImPunkt(t, posten) {
  const imPunkt = posten.filter((p) => p.segment.von <= t && t < p.segment.bis);
  const belegt = new Set(imPunkt.filter((p) => p.fest).map((p) => p.ressourceId));
  const offen = imPunkt.filter((p) => !p.fest).sort((a, b) => vergleiche(a.key, b.key));
  if (!offen.length) return null;
  const kand = new Map(offen.map((p) => [p.key, p.zulaessig.filter((rid) => !belegt.has(rid)).sort()]));
  const { vonSlot, vonRid } = kopplung(offen.map((p) => p.key), kand);
  const defizit = offen.length - vonSlot.size;
  if (defizit <= 0) return null;
  // König : depuis les postes non couplés, chemins alternés → S (postes atteints) et N(S) (personnes atteintes).
  const S = new Set(offen.filter((p) => !vonSlot.has(p.key)).map((p) => p.key));
  const N = new Set();
  const stapel = [...S];
  while (stapel.length) {
    const s = stapel.pop();
    for (const rid of kand.get(s)) {
      if (N.has(rid)) continue;
      N.add(rid);
      const weiter = vonRid.get(rid);
      if (weiter && !S.has(weiter)) { S.add(weiter); stapel.push(weiter); }
    }
  }
  const gruppe = offen.filter((p) => S.has(p.key));
  return { zeitpunkt: t, posten: gruppe, personen: [...N].sort(), defizit: gruppe.length - N.size };
}

/**
 * @param {object} eingabe   l'entrée de `personalPruefen` (inchangée)
 * @param {object} optionen  { erlaubteBaustellen?: string[] } — droits restreints du lecteur (absent : tout)
 */
export function teamNachweis(eingabe = {}, { erlaubteBaustellen = null } = {}) {
  const r = personalPruefen(eingabe);
  const anzeige = new Map(liste(eingabe.ressourcen).filter((x) => x && x.id).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  const wer = (rid) => anzeige.get(rid) || rid;
  const alle = postenAus(r);

  // Les témoins de manque, un par instant de début ; on garde les groupes distincts, le plus grand défaut d'abord.
  const punkte = [...new Set(alle.map((p) => p.segment.von))].sort((a, b) => a - b);
  const gesehen = new Set();
  const nachweiseAlle = [];
  for (const t of punkte) {
    const m = mangelImPunkt(t, alle);
    if (!m) continue;
    const k = m.posten.map((p) => p.key).join("|");
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    nachweiseAlle.push(m);
  }
  nachweiseAlle.sort((a, b) => b.defizit - a.defizit || a.zeitpunkt - b.zeitpunkt);

  // Les droits du lecteur : seulement les engagements autorisés ; un témoin qui touche un site non autorisé est retiré.
  const frei = Array.isArray(erlaubteBaustellen) ? new Set(erlaubteBaustellen.map(String)) : null;
  const sichtbar = (p) => !frei || frei.has(String(p.baustelle));
  const posten = alle.filter(sichtbar);
  const nachweise = nachweiseAlle.filter((m) => m.posten.every(sichtbar)).map((m) => ({
    zeitpunkt: m.zeitpunkt, defizit: m.defizit,
    posten: m.posten.map((p) => ({ engagementId: p.engagementId, funktion: p.funktion })),
    personen: m.personen,
    text: `${plural(m.posten.length, "Posten", "Posten")} zur selben Zeit (${m.posten.map((p) => `${p.engagementId} · ${p.funktion}`).join(", ")}), `
      + `zulässig ${m.personen.length === 1 ? "ist nur 1 verschiedene Person" : `sind nur ${m.personen.length} verschiedene Personen`}`
      + `${m.personen.length ? ` (${m.personen.map(wer).join(", ")})` : ""}: mindestens ${plural(m.defizit, "Posten bleibt", "Posten bleiben")} offen.`,
  }));
  // C2-RELECTURE : la borne ne compte que les témoins que le lecteur a le droit de voir (aucun manque d'un autre chantier)
  const untereSchranke = nachweise.reduce((n, m) => Math.max(n, m.defizit), 0);

  // ① la sortie du contrôle (7.6, dernier paragraphe), sur les postes visibles.
  const gehalten = posten.filter((p) => p.fest).length;
  const gemeinsam = posten.filter((p) => !p.fest && p.ressourceId).length;
  const bestaetigung = posten.filter((p) => p.ressourceId && !p.sicher).length;
  const ohneLoesung = posten.filter((p) => !p.ressourceId).length;
  const verdikte = liste(r.verdikte).filter((v) => !frei || frei.has(String(v.baustelle || "")));
  const bloecke = verdikte.filter((v) => posten.some((p) => p.engagementId === v.engagementId && !p.ressourceId)).length;
  let teamsGesamt = 0, teamsVoll = 0, minutenGefordert = 0, minutenBereit = 0;
  for (const v of verdikte) {
    const dauer = v.segment.bis - v.segment.von;
    for (const t of liste(v.detail && v.detail.teams)) {
      teamsGesamt++;
      minutenGefordert += dauer * t.posten.length;
      if (t.vollstaendig) {
        teamsVoll++;
        if (t.posten.every((p) => p.sicher)) minutenBereit += dauer * t.posten.length;
      }
    }
  }
  if (r.summe.minutenBereit === 0) minutenBereit = 0;   // règle 1 du moteur : une source obligatoire manque → rien n'est prêt
  const vorschlaege = liste(r.zuteilungen).filter((z) => !z.fest && (!frei || posten.some((p) => p.engagementId === z.engagementId)))
    .map((z) => ({ ...z, status: "vorgeschlagen", text: "Vorschlag – im Plan noch offen, nichts wurde eingetragen." }));

  // ② la borne et la raison de l'arrêt : sans recherche complète, jamais une preuve d'impossibilité.
  const vollstaendig = !!(r.suche && r.suche.vollstaendig);
  const knoten = r.suche ? r.suche.knoten : 0;
  const schranke = vollstaendig
    ? { vollstaendig: true, knoten, untereSchranke: untereSchranke || null, offenInBesterLoesung: ohneLoesung, beweis: "vollständige Suche",
      text: ohneLoesung ? `Vollständig gesucht: in der besten Lösung bleiben ${plural(ohneLoesung, "Posten", "Posten")} offen (vollständige Teams gehen vor).` : "Vollständig gesucht: alle Posten sind gemeinsam besetzbar." }
    : { vollstaendig: false, knoten, untereSchranke: untereSchranke || null, offenInBesterLoesung: ohneLoesung, beweis: untereSchranke ? "Mangelnachweis" : null,
      grund: `Suche nach ${knoten} Schritten abgebrochen (Grenze erreicht).`,
      text: `Suche nach ${knoten} Schritten abgebrochen. Beste geprüfte Lösung: ${plural(ohneLoesung, "Posten", "Posten")} offen. `
        + (untereSchranke ? `Belegt: mindestens ${plural(untereSchranke, "Posten fehlt", "Posten fehlen")}.` : "Keine Untergrenze belegt: der Abbruch beweist keine Unmöglichkeit.") };

  const kontrolle = {
    bedarfGesamt: posten.length, postenGehalten: gehalten, postenOffen: posten.length - gehalten,
    postenGemeinsamBesetzbar: gemeinsam, bestaetigungenFehlen: bestaetigung, postenOhneLoesung: ohneLoesung,
    bloeckeBetroffen: bloecke, teamsGesamt, teamsVollstaendig: teamsVoll,
    minutenGefordert, minutenBereit,
    text: `${plural(posten.length, "Posten", "Posten")} verlangt: ${gehalten} im Plan gehalten, ${posten.length - gehalten} offen `
      + `(${gemeinsam} gemeinsam besetzbar, ${ohneLoesung} ohne Lösung) · ${plural(bestaetigung, "Bestätigung fehlt", "Bestätigungen fehlen")} · `
      + `${teamsVoll} von ${plural(teamsGesamt, "Team", "Teams")} vollständig · ${std(minutenBereit)} von ${std(minutenGefordert)} bereit · `
      + `${plural(bloecke, "Block", "Blöcke")} betroffen.`,
  };

  // ③ le conflit autorisé seulement : les textes qui nomment un engagement d'ailleurs sont rendus neutres.
  const verdikteAus = frei
    ? verdikte.map((v) => ({ ...v, gruende: v.gruende.map((g) => (g.code === "RESSOURCE_GETEILT" ? { ...g, text: `${wer(g.ressourceId)} wäre zulässig, ist aber in der gemeinsamen Lösung an anderer Stelle eingeteilt.` } : g)) }))
    : r.verdikte;
  return {
    kopie: true, schreibt: false,
    eingeschraenkt: !!frei,
    verdikte: verdikteAus,
    zuteilungen: frei ? liste(r.zuteilungen).filter((z) => posten.some((p) => p.engagementId === z.engagementId)) : r.zuteilungen,
    vorschlaege,
    kontrolle,
    mangelNachweise: nachweise,
    schranke,
    quellen: r.quellen,
    text: `${kontrolle.text} ${schranke.text}${nachweise.length ? ` ${nachweise[0].text}` : ""}`,
  };
}
