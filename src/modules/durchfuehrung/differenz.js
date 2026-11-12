// ============================================================
//  DURCHFÜHRUNG PAR DIFFÉRENCE — Konzept Optimierung 08.08 §5.1,
//  logique PURE.
//
//  « L'écran reprend automatiquement le planning. L'utilisateur modifie
//    UNIQUEMENT : absences, remplaçants, horaires réels, fonctions
//    réelles, véhicule réel, événements, incidents. »
//
//  Deux services :
//   ① `schichtDifferenz` — ce qui a VRAIMENT changé entre le plan et le
//      réel, en clair, plus le raccourci « wie geplant » (un seul clic
//      quand rien ne diffère) ;
//   ② `widersprueche` — les sept contradictions que le concept nomme.
//      Elles ne bloquent pas : elles se montrent, l'homme tranche.
// ============================================================
import { clean } from "../../lib/format.js"; import { funktionsSchluessel } from "../../lib/funktionen.js"; import { minutenSeitBasis } from "../../lib/dates.js";

const norm = (s) => clean(s).toLowerCase();
const minuten = (hhmm) => {
  const m = String(hhmm || "").match(/^\s*(\d{1,2})[:.](\d{2})/);
  return m ? +m[1] * 60 + +m[2] : null;
}; /** MOD-DF-1111 ① — deux heures diffèrent par leurs MINUTES, pas par leur écriture : « 7:00 » (Kasten, `splitUhrzeit` ne complète pas le zéro) et « 07:00 » (Ist, `normierteIstZeit`) sont la même heure. Une heure et RIEN d'autre (« 07:00–15:00 » n'en est pas une) ; illisible d'un côté : la comparaison d'avant, à l'octet. */ export const zeitAnders = (a, b) => { const hm = (t) => (/^\s*\d{1,2}[:.]\d{2}\s*$/.test(String(t ?? "")) ? minuten(t) : null), x = hm(a), y = hm(b); return x != null && y != null ? x !== y : a !== b; };

// ============================================================
//  05.09.2026 · S04 « Ist-Zeiten unter dem Regen » — LA DIFFÉRENCE ÉTAIT
//  RESTÉE UN CHIFFRE NU. « L'écran doit afficher la DIFFÉRENCE : `+0:40`
//  en clair, pas un chiffre nu » : l'app montrait « geplant 13:00–23:00 »
//  et « Ist 13:00–23:40 » et laissait la soustraction à l'homme qui décide
//  — or c'est CE chiffre-là qui déclenche `Ist akzeptiert`, part au Lohn et
//  justifie le Nachtzuschlag. Le calcul se fait sur les plages BRUTES.
//
//  21.10.2026 · SOLL-X18-DST — DÉCISION DE LE PROPRIÉTAIRE : « la nuit du 25.10
//  compte le temps réellement écoulé, pour le repos et la paie ». Le tour
//  d'horloge de 1440 minutes ne portait AUCUNE Date, donc le changement
//  d'heure ne pouvait pas y entrer : 22:00 → 06:00 valait 480 minutes la
//  nuit du 24 au 25.10.2026, où 540 se sont écoulées — et 480 aussi fin
//  mars, où 420 l'ont été. CINQUIÈME jumelle à l'horloge ; O2 a aligné les
//  quatre de `src/lib` sur `minutenSeitBasis` (lib/dates.js). Ce
//  `datum`, le jour du DÉBUT du service, est FACULTATIF : sans lui le tour
//  d'horloge tient intact, et `b < a` — jamais `b <= a` — garde à zéro deux
//  bornes égales, au lieu d'en faire une journée entière.
// ============================================================
/** Minutes brutes d'une plage `{von,bis}`, écoulées si `datum` est lisible. */
export function spanneMinuten({ von, bis, datum } = {}) {
  const a = minuten(von), b = minuten(bis);
  if (a == null || b == null) return null;
  const d = b - a < 0 ? b - a + 1440 : b - a;
  const s = datum ? minutenSeitBasis(datum, 0, a) : null, e = datum ? minutenSeitBasis(datum, b < a ? 1 : 0, b) : null;
  return (s != null && e != null && e > s) ? e - s : d;
}

/** « +0:40 » / « -0:15 » / « ±0:00 » — le signe se lit AVANT le chiffre. */
export function abweichungText(min) {
  const m = Math.round(Number(min) || 0);
  const z = Math.abs(m);
  return `${m > 0 ? "+" : m < 0 ? "-" : "±"}${Math.floor(z / 60)}:${String(z % 60).padStart(2, "0")}`;
}

/**
 * L'écart entre la Schicht PRÉVUE et la CONSTATÉE. `{ plan, ist, datum? }` →
 *  `{ minuten, art, text }`, ou `null` quand un côté n'a pas ses deux heures :
 *  on ne dit pas « ±0:00 » de ce que personne n'a saisi (P4). `datum` va aux
 *  DEUX plages : si toutes deux enjambent la nuit du changement d'heure
 *  l'heure s'annule, c'est quand UNE SEULE l'enjambe (SOLL-X18). */
export function istAbweichung({ plan = {}, ist = {}, datum = null } = {}) {
  const p = spanneMinuten({ ...plan, datum }), i = spanneMinuten({ ...ist, datum });
  if (p == null || i == null) return null;
  const d = i - p;
  return { minuten: d, art: d > 0 ? "mehr" : d < 0 ? "weniger" : "gleich",
    text: abweichungText(d) };
}

// ============================================================
//  05.09.2026 · S04, PASSAGE DE CONFIRMATION — LA SAISIE DE MAREK
//  N'ARRIVAIT NULLE PART.
//
//  Le cahier (S04, tableau d'impact, verbatim) attend TROIS choses de la
//  saisie du soir, et l'app n'en tenait aucune :
//
//    | Durchfuehrung | 1 saisie, pas deux apres la panne | `state:durchfuehrung`
//      cle du jour | une seule entree, un seul horodatage |
//    | Notifications | 1 cloche pour Nadine, 0 pour Ali | cloche `einsatzleiter`
//      / cloche Ali | « Abweichung Ist/Soll · Marek Nowak · +0:40 » ; Ali : rien |
//    | Verlauf | 2 lignes | domaine `durchfuehrung` | saisie (akteur Marek)
//      puis decision (akteur Nadine) |
//
//  MESURÉ EN SOURCE : `MaPlan#saveIst` (legacy/App.jsx) faisait `setIst(…)`
//  puis `toast(…)`. Rien d'autre. Aucun `logEreignis` — la ligne « saisie
//  (akteur Marek) » n'existait dans AUCUNE version. Aucun
//  `notificationsRepository.sende` hors de la branche « mois clos » : la
//  recherche `Abweichung Ist|ist_abweichung|Ist/Soll` sur tout `src/` rendait
//  ZÉRO occurrence. Et le `ts` repartait à `new Date()` à CHAQUE envoi — le
//  téléphone rallumé à 23:19 après la panne de 23:14 réécrivait la saisie de
//  23:12 avec l'heure de la reconnexion : « un seul horodatage » perdu, en
//  silence, sur le geste que le scénario joue exprès.
//
//  Trois manques, un seul fait : personne ne disait qu'une Ist-Zeit venait
//  d'être annoncée. La différence, elle, était déjà calculée (`istAbweichung`,
//  au-dessus) — elle restait dans la ligne de l'écran et n'allait ni au
//  journal ni à la cloche de celle qui doit décider.
//
//  CE QUI EST POSÉ ICI EST LA PORTE, pas l'écran : une fonction pure qui dit
//  si la saisie est un FAIT NEUF et ce qu'elle apprend. Elle ne refait PAS la
//  règle de tolérance (`Math.abs(istN-e.net)<=tol`) : celle-ci vit chez son
//  appelant, et la dupliquer ici recréerait exactement le défaut qu'on ferme.
// ============================================================
/**
 * Une saisie d'Ist-Zeit : est-ce un fait NEUF, et que dit-il ?
 *  `{ vorher: {von,bis}|null, plan: {von,bis}, ist: {von,bis} }` →
 *  `{ neu, abw, vorherText, nachherText }`.
 *  · `neu === false` — même von ET même bis qu'en magasin : le téléphone
 *    rallumé renvoie la même chose. Ce n'est pas une seconde saisie, et
 *    l'appelant ne doit ni réécrire l'horodatage, ni sonner, ni journaliser.
 *  · `abw` — `istAbweichung` telle quelle, donc `null` tant que les quatre
 *    heures ne sont pas là : on ne sonne pas « ±0:00 » de ce que personne
 *    n'a saisi (P4).
 */
export function istMeldung({ vorher = null, plan = {}, ist = {}, datum = null } = {}) {
  // Un défaut de paramètre ne couvre PAS un `null` explicite — et `state:ist`
  // en porte (une entrée effacée, un magasin à peine chargé). Le banc l'a
  // mesuré sur cette porte même : même leçon que `weekEinsaetze` (« un champ
  // manquant n'est pas une raison de tout éteindre »).
  const I = ist || {}, P = plan || {}, V = vorher || {};
  const von = clean(I.von), bis = clean(I.bis);
  const altVon = clean(V.von), altBis = clean(V.bis);
  return {
    neu: !(altVon === von && altBis === bis),
    abw: istAbweichung({ plan: P, ist: { von, bis }, datum }),
    vorherText: (altVon || altBis) ? `${altVon || "—"}–${altBis || "—"}` : null,
    nachherText: `${von || "—"}–${bis || "—"}`,
  };
}

/** Une personne au plan ou au réel :
 *  { name, funktion, anwesend, von, bis, fahrzeug } */
const person = (p) => ({ name: clean(p && p.name), funktion: clean(p && p.funktion),
  anwesend: p && p.anwesend !== false, von: clean(p && p.von), bis: clean(p && p.bis),
  fahrzeug: clean(p && p.fahrzeug),
  // Ce que l'appelant SAIT et que nous ne pouvons pas déduire : le motif
  // de l'absence, et le verdict « cette fonction lui est interdite »
  // (la règle des Scheine vit chez la Verwaltung, pas ici).
  grund: clean(p && p.grund), funktionUnmoeglich: !!(p && p.funktionUnmoeglich) });

/**
 * §5.1 — le DIFF entre le planning et la réalité constatée.
 *  `plan` / `ist` : { von, bis, fahrzeug, status, personen: [...] }
 *  Rend : { wieGeplant, unterschiede: [{art, wer?, text}], zahlen }
 *  « wieGeplant » ne dit pas « tout va bien » — il dit « rien ne
 *  diffère », ce qui est exactement le clic que le concept demande.
 */
export function schichtDifferenz({ plan = {}, ist = {}, datum = null } = {}) {
  const planP = (plan.personen || []).map(person).filter((p) => p.name);
  const istP = (ist.personen || []).map(person).filter((p) => p.name);
  const planVon = new Map(planP.map((p) => [norm(p.name), p]));
  const istVon = new Map(istP.map((p) => [norm(p.name), p]));
  const unterschiede = [];

  // ---- les gens : absents, remplaçants, fonctions ----
  for (const p of planP) {
    const r = istVon.get(norm(p.name));
    if (!r || !r.anwesend) {
      unterschiede.push({ art: "abwesend", wer: p.name,
        text: `${p.name} war nicht dabei${r && r.grund ? ` (${r.grund})` : ""}` });
      continue;
    }
    if (r.funktion && p.funktion && funktionsSchluessel(r.funktion) !== funktionsSchluessel(p.funktion)) // 21.10.2026 : par code (ARB = HELFER)
      unterschiede.push({ art: "funktion", wer: p.name,
        text: `${p.name}: Funktion ${p.funktion} → ${r.funktion}` });
    // AUDIT G08 — L'HEURE PRÉVUE D'UNE PERSONNE EST CELLE DE SA SCHICHT.
    //
    // Dans le plan, l'horaire vit sur la SCHICHT ; les personnes en héritent
    // et ne le répètent pas. La comparaison exigeait pourtant `p.von` sur la
    // personne : sans lui, elle ne se déclenchait jamais. Anna arrivée à 09:00
    // pour une Schicht de 07:00 donnait « wie geplant » — l'Einsatzleitung
    // cliquait sur le bouton vert et deux heures se payaient sans avoir été
    // travaillées. À défaut d'heure propre, on prend celle de la Schicht.
    const sollVon = p.von || clean(plan.von);
    const sollBis = p.bis || clean(plan.bis);
    if ((r.von && sollVon && zeitAnders(r.von, sollVon)) || (r.bis && sollBis && zeitAnders(r.bis, sollBis))) {
      // S04 : la ligne portait les deux plages et laissait la soustraction à
      // celui qui lit. `abw` la fait — quand les quatre heures sont là.
      const abw = istAbweichung({ plan: { von: sollVon, bis: sollBis },
        ist: { von: r.von, bis: r.bis }, datum });
      unterschiede.push({ art: "zeit_person", wer: p.name, minuten: abw ? abw.minuten : null,
        text: `${p.name}: ${sollVon || "?"}–${sollBis || "?"} → ${r.von || "?"}–${r.bis || "?"}`
          + (abw ? ` · ${abw.text}` : "") });
    }
  }
  for (const r of istP) {
    if (!r.anwesend) continue;
    if (!planVon.has(norm(r.name)))
      unterschiede.push({ art: "ersatz", wer: r.name,
        text: `${r.name} war zusätzlich dabei (nicht geplant)` });
  }

  // ---- l'horaire et le véhicule de la Schicht ----
  const pv = clean(plan.von), pb = clean(plan.bis), iv = clean(ist.von), ib = clean(ist.bis);
  if ((iv && pv && zeitAnders(iv, pv)) || (ib && pb && zeitAnders(ib, pb))) {
    const abwS = istAbweichung({ plan: { von: pv, bis: pb }, ist: { von: iv, bis: ib }, datum });
    unterschiede.push({ art: "zeit", minuten: abwS ? abwS.minuten : null,
      text: `Uhrzeit ${pv || "?"}–${pb || "?"} → ${iv || "?"}–${ib || "?"}`
        + (abwS ? ` · ${abwS.text}` : "") });
  }
  const pf = clean(plan.fahrzeug), inf = clean(ist.fahrzeug);
  if (inf && pf && norm(inf) !== norm(pf))
    unterschiede.push({ art: "fahrzeug", text: `Fahrzeug ${pf} → ${inf}` });

  const anwesend = istP.filter((p) => p.anwesend).length;
  return {
    wieGeplant: unterschiede.length === 0,
    unterschiede,
    zahlen: { geplant: planP.length, anwesend,
      fehlend: unterschiede.filter((u) => u.art === "abwesend").length,
      ersatz: unterschiede.filter((u) => u.art === "ersatz").length },
  };
}

/**
 * §5.1 — LES SEPT CONTRADICTIONS. Chacune décrit un état du monde qui ne
 * peut pas être vrai en même temps. On les MONTRE (l'homme tranche) —
 * jamais de correction automatique.
 *  `status` : le statut de Schicht (Erfolgreich / Ausfallschicht … / Problem)
 */
export function widersprueche({ plan = {}, ist = {}, status = "" } = {}) {
  const out = [];
  const istP = (ist.personen || []).map(person).filter((p) => p.name);
  const planP = (plan.personen || []).map(person).filter((p) => p.name);
  const planNamen = new Set(planP.map((p) => norm(p.name)));
  const planFn = new Map(planP.map((p) => [norm(p.name), p.funktion]));
  const st = clean(status);

  // ① absent MAIS des heures saisies
  for (const p of istP)
    if (!p.anwesend && (p.von || p.bis))
      out.push({ typ: "abwesend_mit_zeit", wer: p.name,
        text: `${p.name}: als abwesend markiert, aber Zeiten erfasst (${p.von || "?"}–${p.bis || "?"})` });

  // ② présent mais JAMAIS planifié — un remplaçant se saisit, il ne se devine pas
  for (const p of istP)
    if (p.anwesend && !planNamen.has(norm(p.name)))
      out.push({ typ: "nicht_geplant", wer: p.name,
        text: `${p.name}: anwesend, aber nicht eingeplant — als Ersatz eintragen?` });

  // ③ fonction impossible : le réel nomme une fonction que le plan ignorait
  //    ET que la personne ne portait pas
  for (const p of istP) {
    if (!p.anwesend || !p.funktion) continue;
    const gp = planFn.get(norm(p.name));
    if (gp && funktionsSchluessel(gp) !== funktionsSchluessel(p.funktion) && p.funktionUnmoeglich)
      out.push({ typ: "funktion_unmoeglich", wer: p.name,
        text: `${p.name}: Funktion ${p.funktion} ohne gültigen Schein` });
  }

  // ④ véhicule différent de celui qui était prévu
  const pf = clean(plan.fahrzeug), inf = clean(ist.fahrzeug);
  if (inf && pf && norm(inf) !== norm(pf))
    out.push({ typ: "fahrzeug_abweichend",
      text: `Fahrzeug ${inf} statt ${pf} — Fuhrpark und Kraftstoff prüfen` });

  // ⑤ fin AVANT le début (hors service de nuit déclaré)
  const v = minuten(ist.von), b = minuten(ist.bis);
  if (v != null && b != null && b <= v && !ist.nachtschicht)
    out.push({ typ: "ende_vor_beginn",
      text: `Ende ${ist.bis} liegt vor dem Beginn ${ist.von} — Nachtschicht?` });

  // ⑥ Ausfallschicht MAIS activité complète
  const anwesend = istP.filter((p) => p.anwesend).length;
  if (st.startsWith("Ausfallschicht") && anwesend > 0 && (ist.von || ist.bis))
    out.push({ typ: "ausfall_mit_aktivitaet",
      text: `Status „${st}“, aber ${anwesend} Mitarbeiter mit Zeiten erfasst` });

  // ⑦ Erfolgreich SANS personne présente
  if (st === "Erfolgreich" && anwesend === 0)
    out.push({ typ: "erfolg_ohne_personal",
      text: "Status „Erfolgreich“, aber niemand als anwesend erfasst" });

  return out;
}

// ============================================================
//  n°193 — CE QU'ON A CONSTATÉ, ET CE QU'ON N'A PAS ENCORE REGARDÉ.
//
//  Mesuré au TEST 28 : après avoir marqué UNE personne « nicht durchgeführt »,
//  la section « WAS ANDERS WAR » affirmait aussi « Dorian Hellmann war nicht
//  dabei » — alors que sa ligne était encore « ○ NOCH NICHT BESTÄTIGT » et que
//  la Präsenz-Kontrolle du même écran affichait « abwesend: 0 ». Deux lecteurs
//  du même fait, un seul servi.
//
//  La faute n'était pas dans `schichtDifferenz` : on lui donnait un `ist`
//  amputé des lignes encore ouvertes, et il en concluait — correctement, pour
//  ce qu'il voyait — qu'elles n'étaient pas là. Le concept §5.1 dit pourtant
//  quoi faire : « L'écran reprend automatiquement le planning. L'utilisateur
//  modifie UNIQUEMENT : absences, remplaçants… ». Tant que rien n'est
//  constaté, le réel EST le plan. Une absence s'affirme quand on l'a vue,
//  jamais parce qu'on n'a rien vu (P4 : « not found » ≠ « absent »).
// ============================================================
/** Le RÉEL de chaque Schicht, groupé par `block:tag`, à partir de la liste de
 *  la Durchführung. Rend une Map `clé -> { z0, ist: [{name, anwesend, grund}] }`.
 *
 *  · une ligne constatée entre avec son verdict et son motif ;
 *  · une ligne ENCORE OUVERTE entre « comme au plan » (présente, sans motif) —
 *    mais seulement si la journée est déjà en cours de constat ;
 *  · une journée dont AUCUNE ligne n'est constatée n'ouvre pas de groupe : on
 *    ne déclare pas « wie geplant » ce dont personne n'a rien dit.
 *
 *  16.10.2026 · BUGS-947 S119-2 — LES HEURES REELLES ENTRENT ICI OU NULLE
 *  PART. `zeiten` est `state:ist`, la carte des Ist-Zeiten par id d'Einsatz.
 *  Sans elle, aucune personne du réel ne portait d'heure : la comparaison
 *  `zeit_person` de `schichtDifferenz` ne pouvait JAMAIS se déclencher, et
 *  une Schicht finie à 23:40 pour un plan de 15:00 s'affichait « wie
 *  geplant ». Seule une Ist-Zeit CONFIRMEE (`st === "ok"`, ses deux bornes
 *  presentées) entre — c'est exactement ce que la paie paiera, et c'est la
 *  même lecture que les contradictions du board font déjà. L'argument est
 *  facultatif : sans lui, rien ne change pour les appelants d'avant. */
export function istJeSchicht(liste, zeiten = null) {
  const Z = zeiten && typeof zeiten === "object" ? zeiten : null;
  const echteZeit = (z) => {
    const iz = Z ? Z[z && z.id] : null;
    return iz && iz.st === "ok" && iz.von && iz.bis ? { von: iz.von, bis: iz.bis } : null;
  };
  const je = new Map();
  for (const z of liste || []) {
    if (!z || z.status === "offen") continue;
    const k = z.block + ":" + z.tag;
    if (!je.has(k)) je.set(k, { z0: z, ist: [] });
    je.get(k).ist.push({ name: z.name,
      anwesend: z.status === "durchgefuehrt", grund: z.grundId || null, ...(echteZeit(z) || {}) });
  }
  for (const z of liste || []) {
    if (!z || z.status !== "offen") continue;
    const g = je.get(z.block + ":" + z.tag);
    if (g) g.ist.push({ name: z.name, anwesend: true, grund: null, ...(echteZeit(z) || {}) });
  }
  return je;
}
