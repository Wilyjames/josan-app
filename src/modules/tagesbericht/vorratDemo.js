// ============================================================
//  TAGESBERICHT · C1 — LA RÉSERVE DE LA KW EN DÉMO (données de démo SEULEMENT).
//
//  ① VORRAT_VORSCHLAG — la table de départ signal → fonction → tâche de l'axe T2 (§4.3, ~30 lignes), telle que le
//    concept la PROPOSE. Elle est À VALIDER PAR LA GF (concept v7 §4 « C », décision TB.2) : elle ne vit qu'ici,
//    jamais dans une migration, jamais comme vérité de prod. Les ids de fonction sont des PROPOSITIONS (« ln »,
//    « tank »…) ; les vrais sont ceux que la GF pose dans le référentiel (C1-d, hors de ce lot). Aucun nom de
//    personne. Aucune règle de paie (la garde de vorrat.js la refuserait, le banc le vérifie).
//  ② DEMO_VORRAT_SIGNALE — la même idée posée sur les trois fonctions de la démo (disposition, abrechnung,
//    verwaltung) : ce que la démo de « Mein Tagesbericht » montre sous ?demo=.
//  ③ demoVorratAuf — tagesbericht_vorrat_lesen() rejoué sur le magasin de démo : qui porte quoi cette KW (logique
//    de la Stufe A : titulaire ; remplaçant les jours où tous les titulaires sont absents), les signaux actifs.
//  ④ demoVorratWelt — un petit monde de la file des décisions (mêmes noms de sources que la coque) : quelques
//    faits nommés, un compte, et des sources muettes (« nicht gemessen »).
//  Rien n'est écrit, rien ne part au serveur. Le banc : __tests__/wochen-vorrat.test.jsx (⑤).
// ============================================================

/** T2 §4.3 — PROPOSITION à valider par la GF (démo seulement). [typ, fonction proposée, tâche proposée]. */
export const VORRAT_VORSCHLAG = Object.freeze([
  ["schicht_problem", "disposition", "Schichten mit Problem klären"],
  ["schicht_unbestaetigt", "disposition", "Bestätigungen nachfassen"],
  ["einweisung_fehlt", "disposition", "Einweisungen vor Einsatz sichern"],
  ["fahrt_nach_planaenderung", "disposition", "Fahrgemeinschaften nach Planänderung"],
  ["unterkunft_fehlt", "unterkunft", "Unterkünfte buchen"],
  ["ln_fehlt", "ln", "LN der Woche einsammeln"],
  ["ln_abgelehnt", "ln", "Abgelehnte LN nachfassen"],
  ["ln_korrektur_angefordert", "ln", "Abgelehnte LN nachfassen"],
  ["ln_scan_ohne_zuordnung", "ln", "LN-Postfach abarbeiten"],
  ["ln_freigabe_ohne_empfaenger", "ln", "LN-Postfach abarbeiten"],
  ["ln_unterschrift_fehlt", "ln", "LN-Postfach abarbeiten"],
  ["ln_ruecklauf_zu_pruefen", "ln", "LN-Postfach abarbeiten"],
  ["ln_zuordnung_abweichung", "ln", "LN-Postfach abarbeiten"],
  ["kraftstoff_offen", "tank", "Kraftstoff-Anfragen entscheiden"],
  ["beleg_fehlt", "tank", "Tankbelege nachfassen"],
  ["ma_nicht_planbar", "verwaltung", "Sperren wegen Nachweisen lösen"],
  ["pflicht_vor_einsatz", "verwaltung", "Sperren wegen Nachweisen lösen"],
  ["nachweis_laeuft_ab", "verwaltung", "Ablaufende Nachweise erneuern"],
  ["kontrolle_offen", "verwaltung", "Kontrollen vervollständigen"],
  ["material_nicht_bereit", "material", "Material bereitstellen"],
  ["material_rueckgabe_ueberfaellig", "material", "Rückgaben einfordern"],
  ["fahrzeug_tuev_laeuft_ab", "fuhrpark", "TÜV-Termine vereinbaren"],
  ["fuehrerschein_laeuft_ab", "fuhrpark", "Führerscheine prüfen"],
  ["nk_wirksamkeit_offen", "qm", "Abweichungen bearbeiten"],
  ["nk_frist_ueberschritten", "qm", "Abweichungen bearbeiten"],
  ["nk_bewertung_offen", "qm", "Abweichungen bearbeiten"],
  ["dokument_auffaelligkeit", "verwaltung", "Datencenter-Auffälligkeiten sichten"],
].map(([typ, funktion, aufgabe]) => Object.freeze({ typ, funktion, aufgabe })));

/** Non mappées dans la proposition (T2 §4.3) : les tâches des autres, la GF, la Lage, et la paie (P3, exclue). */
export const VORRAT_NICHT_GEMAPPT = Object.freeze(["aufgabe_ueberfaellig", "aufgabe_blockiert", "bericht_kritisch", "kette_schritt_wartet"]);

/** La démo de « Mein Tagesbericht » : [typ, fonction de la démo, titre d'une tâche de la démo | null]. */
export const DEMO_VORRAT_SIGNALE = Object.freeze([
  ["schicht_problem", "disposition", "Einsatzplanung der Woche"],
  ["schicht_unbestaetigt", "disposition", "Einsatzplanung der Woche"],
  ["fahrt_nach_planaenderung", "disposition", "Fahrzeuge und Material"],
  ["material_nicht_bereit", "disposition", "Fahrzeuge und Material"],
  ["einweisung_fehlt", "disposition", null],
  ["ln_fehlt", "abrechnung", "Leistungsnachweise prüfen"],
  ["ln_abgelehnt", "abrechnung", "Leistungsnachweise prüfen"],
  ["nachweis_laeuft_ab", "verwaltung", null],
].map(([typ, funktion_id, titel]) => Object.freeze({ typ, funktion_id, titel })));

/** Le profil de démo dont la file est lue (il atteint tous les écrans : la porte des droits ne retire rien). */
export const DEMO_VORRAT_PROFIL = "master";

const plus = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const montag = (d) => { const w = new Date(d + "T12:00:00Z").getUTCDay(); return plus(d, -((w + 6) % 7)); };
const gilt = (z, d) => z.gueltig_ab <= d && (z.gueltig_bis == null || z.gueltig_bis >= d);
const ABWESEND = ["urlaub", "krank", "frei"];

/** tagesbericht_vorrat_lesen() rejoué sur le magasin de démo `s` pour `ich`, KW de `heute`. */
export function demoVorratAuf(s, ich, heute) {
  const von = montag(heute);
  const aktiv = new Set(s.funktionen.filter((f) => !f.archiviert_am).map((f) => f.id));
  const abwesend = (profil, d) => s.tage.some((g) => g.profil_id === profil && g.datum === d && !g.archiviert_am && ABWESEND.includes(g.status));
  const traeger = [];
  for (let i = 0; i < 7; i++) {
    const d = plus(von, i);
    const meine = s.zuordnungen.filter((z) => z.profil_id === ich && !z.archiviert_am && aktiv.has(z.funktion_id) && gilt(z, d));
    for (const z of meine) {
      const traegt = z.art === "haupt" || !s.zuordnungen.some((h) => h.funktion_id === z.funktion_id && h.art === "haupt" && !h.archiviert_am
        && h.profil_id !== ich && gilt(h, d) && !abwesend(h.profil_id, d));
      if (traegt && !traeger.some((t) => t.funktion_id === z.funktion_id && t.datum === d && t.art === z.art)) traeger.push({ funktion_id: z.funktion_id, datum: d, art: z.art });
    }
  }
  traeger.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.funktion_id < b.funktion_id ? -1 : a.funktion_id > b.funktion_id ? 1 : 0));
  const getragen = new Set(traeger.map((t) => t.funktion_id));
  const signale = DEMO_VORRAT_SIGNALE
    .filter((x) => getragen.has(x.funktion_id))
    .map((x) => {
      const t = x.titel ? s.themen.find((th) => th.funktion_id === x.funktion_id && th.titel === x.titel && !th.archiviert_am) : null;
      return { typ: x.typ, funktion_id: x.funktion_id, thema_id: t ? t.id : null };
    })
    .sort((a, b) => (a.funktion_id < b.funktion_id ? -1 : a.funktion_id > b.funktion_id ? 1 : a.typ < b.typ ? -1 : 1));
  return { von, bis: plus(von, 6), heute, traeger, signale };
}

/** Un petit monde de la file (mêmes noms de sources que la coque, App.jsx menueWeltBau). Données inventées. */
export function demoVorratWelt(heute) {
  return {
    jetzt: heute + "T08:00:00.000Z",
    problemSchichten: [{ sid: "demo-s-1", title: "Baustelle Nord", tag: heute }, { sid: "demo-s-2", title: "Baustelle Süd", tag: plus(heute, 1) }],
    bestaetigungOffen: 4,
    einweisungFehlt: [],
    lnFehlt: 3,
    lnAbgelehnt2x: [{ id: "demo-ln-7", title: "Baustelle Ost" }],
    nachweisLaeuftAb: [{ id: "demo-n-1", name: "Nachweis Arbeitsschutz", frist: plus(heute, 5) }],
    // fahrtNachPlanaenderung, nichtErhaltenGemeldet / materialNichtBereit : absentes → « nicht gemessen »
  };
}
