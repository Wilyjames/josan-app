// ============================================================
//  PLANSPIEL 1215 · LOT O2 — LES SIGNAUX ET LES ÉVÉNEMENTS (clé concept:planspiel_1215, AUS par défaut).
//
//  Module PUR : aucun import React, supabase ou fetch. Il ne lit que ce que l'hôte (H1) lui passe dans `quellen`,
//  et ne recalcule rien d'autre que la règle de distribution DÉJÀ codée en prod (6346443653), recopiée ligne à ligne
//  (le banc compare chaque table recopiée à sa source).
//
//  CE QUE LE LECTEUR DIT
//   · les 46 signaux de la file (REGEL_ANKER, src/modules/zwillingRegler/anker.js) et QUI les reçoit :
//       – 42 : REGEL_ANKER → ligne du catalogue → profils (src/lib/entscheidungen.js#entscheidungenNachKatalog,
//         clés zwilling:katalog_verteilung_1213 + zwilling:alt_rueckbau_1213 AN) ;
//       – 4 protégés (ZWILLING_GESCHUETZT : paie, absence) : les profils qui atteignent l'écran cible de la règle
//         (src/lib/entscheidungen.js#zustandInhaber : ansichtenVon ∋ zielFuer, droit nurRecht compris) ;
//   · les événements du journal (zwilling_fakten) : destinataires = public.zwilling_ereignis_profile
//     (supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116, Etappe 8) et ce que chacun démarre
//     (public.n3_ereignis_start_ziel, 20261213661000_n3_ereignis_start.sql:79-90) ;
//       – Krankmeldung → « Ausfall » (20261213731400_n3_krank_ausfall.sql:102-103 : profils de « ausfall » + Einsatzleitung) ;
//       – Planänderung et LN abgelehnt ne démarrent rien (LN abgelehnt MELDET seulement l'étape 4 de ln_anforderung).
//
//  QUELLEN ATTENDUES (noms exacts du code de la prod ; l'hôte les fournit, toutes facultatives) :
//   · schalter          readFromKarte()                       src/lib/schalterKarte.js (carte read_from de app_config)
//                       clés lues, et seulement celles-ci : zwilling:katalog_verteilung_1213, zwilling:alt_rueckbau_1213,
//                       zwilling:katalog_ueberall_1213, zwilling:concept_reste_1213, n3:q2_reste_1213, entscheidungen:nur_recht
//   · verteilungStand   verteilungStand()                     src/modules/zwillingRegler/stand.js
//                       (posé par verteilungLesen, RPC « zwilling_katalog_stand », src/modules/zwillingRegler/laden.js)
//   · katalogZeile      katalogZeile(id)                      src/modules/zwillingRegler/q1Konzept/katalogAuszug.js
//                       (lignes d'événement absentes de zwilling_katalog_stand, qui ne livre que les lignes regel/signal)
//   · regelVon          regelVon(code)                        src/lib/entscheidungen.js
//   · zielFuer          zielFuer(regel, profil)               src/lib/entscheidungen.js
//   · ansichtenVon      ansichtenVon(drole)                   src/lib/roles.js
//   · rechtOderStandard rechtOderStandard(recht, drole, liste) src/lib/rechteSpeicher.js
//   · profilLabel       DROLE_LABEL                           src/lib/roles.js
//   · profilVerteilung  profilVerteilungV2.json               src/modules/tagesbericht/profilVerteilungV2.json
//   · ereignisStarts    ereignisStartsLesen({ drole })        src/modules/zwillingRegler/q2rest/ereignisStart.js
//                       (RPC « n3_ereignis_starts_lesen » ; null hors GF / Administrator / Einsatzleitung)
//  Aucune clé interdite n'est lue. Aucune donnée de paie, aucun nom, aucun motif d'absence.
//
//  SORTIE : { stand, eintraege: [...], nichtGemessen: [...] }. Valeur inconnue → « nicht gemessen », jamais 0.
// ============================================================
import { REGEL_ANKER, EREIGNIS_ANKER } from "../../zwillingRegler/anker.js";

// --- tables recopiées de la prod (chacune comparée à sa source par le banc) ---------------------------------------

/** stand.js BUERO_PROFILE = public.zwilling_buero_profile() : les 15 profils, dans l'ordre de la prod. */
export const BUERO = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);

/** entscheidungen.js ZWILLING_GESCHUETZT : paie et absence, jamais hors de l'écran d'origine. */
export const GESCHUETZT = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"]);

/** zwilling_ereignis_profile, liste « d'hier » (v_alt), 20261213170000:90-102. sperrpause et panne : clé concept_reste.
 *  chat_problem : 20261219503600 (F55, compte 2), même corps + ce bras, clé zwilling:chat_ereignis_1219 (AUS : rien). */
export const EREIGNIS_ALT = Object.freeze({
  krankmeldung: Object.freeze(["einsatzleiter", "lohn", "fahrgemeinschaft", "unterkunft"]),
  planaenderung: Object.freeze(["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"]),
  neuer_auftrag: Object.freeze(["projektmanager", "einsatzleiter", "material", "unterkunft"]),
  baustellenende: Object.freeze(["material", "unterkunft", "lnb", "projektmanager"]),
  aufnahme: Object.freeze(["verwaltung", "material", "qm", "lohn"]),
  nachweis_ablauf: Object.freeze(["verwaltung", "fuhrpark", "einsatzleiter"]),
  ln_abgelehnt: Object.freeze(["lnb", "qm", "projektmanager", "sakra"]),
  arbeitsunfall: Object.freeze(["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"]),
  ausfall: Object.freeze(["chefin", "einsatzleiter"]),
  sperrpause: Object.freeze(["einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"]),
  panne: Object.freeze(["fuhrpark", "einsatzleiter", "fahrgemeinschaft"]),
  chat_problem: Object.freeze(["einsatzleiter", "projektmanager"]),
});
/** entscheidungen.js ZWILLING_HEIM (= roles.js LAGE_ANSICHT) : où arrive un fait du catalogue hors du menu. */
export const LAGE = "lage";
const NUR_MIT_CONCEPT_RESTE = new Set(["sperrpause", "panne"]);
const NUR_MIT_CHAT_EREIGNIS = new Set(["chat_problem"]);   // F55 : public.zwilling_chat_ereignis_an()
/** Le premier test de zwilling_ereignis_profile : ces trois-là gardent la liste d'hier, toujours. */
const EREIGNIS_IMMER_ALT = new Set(["krankmeldung", "arbeitsunfall", "ausfall"]);

/** n3_ereignis_start_ziel, 20261213661000:79-90 ; null = rien n'est démarré. */
export const START_ZIEL = Object.freeze({
  neuer_auftrag: Object.freeze({ tun: "starten", ablauf: "neue_baustelle", nr: 1 }),
  baustellenende: Object.freeze({ tun: "starten", ablauf: "baustellenende", nr: 1 }),
  aufnahme: Object.freeze({ tun: "starten", ablauf: "neueinstellung", nr: 1 }),
  nachweis_ablauf: Object.freeze({ tun: "starten", ablauf: "nachweis_ablauf", nr: 1 }),
  ausfall: Object.freeze({ tun: "starten", ablauf: "abwesenheit_ersatz", nr: 1 }),
  ln_abgelehnt: Object.freeze({ tun: "melden", ablauf: "ln_anforderung", nr: 4 }),
});

/** Les événements montrés : les 8 du concept (ch. 13), puis les 2 « Störungen » du serveur (clé concept_reste).
 *  `fakt` = l'art écrite au journal ; `bild` = l'élément de la maquette V23 (stadt.json konzept.ereignisse). */
export const EREIGNISSE = Object.freeze([
  { id: "krankmeldung", fakt: "ausfall", bild: "krank", name: "Ausfall", konzept: true },
  { id: "planaenderung", fakt: "planaenderung", bild: "planaenderung", name: "Planänderung", konzept: true },
  { id: "neuer_auftrag", fakt: "neuer_auftrag", bild: "auftrag", name: "Neuer Auftrag", konzept: true },
  { id: "baustellenende", fakt: "baustellenende", bild: "baustellenende", name: "Baustellenende", konzept: true },
  { id: "aufnahme", fakt: "aufnahme", bild: "aufnahme", name: "Neue Person", konzept: true },
  { id: "nachweis_ablauf", fakt: "nachweis_ablauf", bild: "ablauf", name: "Nachweis läuft ab", konzept: true },
  { id: "ln_abgelehnt", fakt: "ln_abgelehnt", bild: "ln_abgelehnt", name: "LN abgelehnt", konzept: true },
  { id: "arbeitsunfall", fakt: "arbeitsunfall", bild: "unfall", name: "Arbeitsunfall", konzept: true },
  { id: "sperrpause", fakt: "sperrpause", bild: null, name: "Sperrpause entfällt", konzept: false },
  { id: "panne", fakt: "panne", bild: null, name: "Panne am Fahrzeug", konzept: false },
].map((e) => Object.freeze(e)));

export const SCHALTER = Object.freeze({
  verteilung: "zwilling:katalog_verteilung_1213",
  rueckbau: "zwilling:alt_rueckbau_1213",
  ueberall: "zwilling:katalog_ueberall_1213",
  conceptReste: "zwilling:concept_reste_1213",
  chatEreignis: "zwilling:chat_ereignis_1219",
  ereignisStart: "n3:q2_reste_1213",
  nurRecht: "entscheidungen:nur_recht",
  werKann: "fix:aufgabe_wer_kann_1223",
});

// --- petits outils purs ---------------------------------------------------------------------------------------------
const fn = (f) => (typeof f === "function" ? f : null);
const an = (karte, k) => !!karte && typeof karte === "object" && karte[k] === "an";
const nachBuero = (set) => BUERO.filter((p) => set.has(p));

/** stand.js#profileDerZeile / zwilling_zeile_profile : « cockpit » déplié, inconnus écartés, ordre de la prod. Bureau seul. */
export function bueroDerZeile(v) {
  const roh = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  const s = new Set();
  for (const x of roh) {
    const p = String(x || "").trim();
    if (p === "cockpit") BUERO.forEach((b) => s.add(b));
    else if (BUERO.includes(p)) s.add(p);
  }
  return nachBuero(s);
}

/** Les profils d'une ligne, lus dans l'état du serveur (Map ou tableau [{id, v}]) ; undefined = ligne absente. */
function standZeile(stand, id) {
  if (!stand || !id) return undefined;
  const z = stand.zeilen;
  if (z instanceof Map) return z.has(id) ? bueroDerZeile(z.get(id)) : undefined;
  if (Array.isArray(z)) { const t = z.find((x) => x && x.id === id); return t ? bueroDerZeile(t.v) : undefined; }
  return undefined;
}

function labelVon(quellen, p) {
  const l = quellen && quellen.profilLabel && typeof quellen.profilLabel === "object" ? quellen.profilLabel[p] : null;
  return typeof l === "string" && l ? l : p;
}

const liste = (worte) => (worte.length <= 1 ? worte.join("") : `${worte.slice(0, -1).join(", ")} und ${worte[worte.length - 1]}`);

// --- les signaux ----------------------------------------------------------------------------------------------------

/** entscheidungen.js#regelDarf, recopié : sans nurRecht ou clé AUS → oui. */
function regelDarf(r, p, nurRechtEin, rechtOderStandard, werKannEin = false) {
  if (werKannEin && r && r.werKann) return rechtOderStandard ? r.werKann.some((x) => rechtOderStandard(x, p, r.werKannFuer) === true) : null;   // C2-ROLLEN16
  if (!nurRechtEin || !r || !r.nurRecht) return true;
  if (!rechtOderStandard) return null;   // le droit ne peut pas être jugé : inconnu
  return rechtOderStandard(r.nurRecht, p, r.nurFuer) === true;
}

/** entscheidungen.js#zustandInhaber : ceux qui atteignent l'écran de la règle (le chemin d'hier). null = pas lisible. */
function zielschirmProfile(regel, q) {
  const { regelVon, zielFuer, ansichtenVon, rechtOderStandard, nurRechtEin, werKannEin } = q;
  if (!regelVon || !zielFuer || !ansichtenVon) return null;
  const r = regelVon(regel);
  if (!r) return null;
  const out = [];
  for (const p of BUERO) {
    const ziel = zielFuer(regel, p);
    const a = ansichtenVon(p);
    if (!Array.isArray(a) || !ziel || !a.includes(ziel)) continue;
    const d = regelDarf(r, p, nurRechtEin, rechtOderStandard, werKannEin);
    if (d === null) return null;
    if (d) out.push(p);
  }
  return out;
}

function signalEintrag(regel, q, profil) {
  const anker = REGEL_ANKER[regel];
  const r = q.regelVon ? q.regelVon(regel) : null;
  const name = r && typeof r.text === "string" ? r.text : regel;
  const geschuetzt = q.geschuetzt.includes(regel);
  let an = null;
  let weg;
  let quelle;
  let inLage = [];
  const kat = q.verteilungEin ? standZeile(q.stand, anker && anker.id) : undefined;
  if (geschuetzt) {
    weg = "zielschirm";
    quelle = "entscheidungen.js#zustandInhaber (ZWILLING_GESCHUETZT)";
    an = zielschirmProfile(regel, q);
  } else if (kat !== undefined) {
    // entscheidungenNachKatalog : le droit de la règle, puis l'écran — celui de la règle s'il est au menu, sinon la Lage
    // (ZWILLING_HEIM) ; sans l'un ni l'autre, le fait ne lui arrive pas.
    const darf = (p) => regelDarf(r, p, q.nurRechtEin, q.rechtOderStandard, q.werKannEin);
    const ort = (p) => {
      if (!q.ansichtenVon || !q.zielFuer) return null;
      const a = q.ansichtenVon(p);
      if (!Array.isArray(a)) return null;
      return a.includes(q.zielFuer(regel, p)) ? "ziel" : a.includes(LAGE) ? "lage" : "";
    };
    const katDarf = kat.some((p) => darf(p) === null || ort(p) === null) ? null : kat.filter((p) => darf(p) && ort(p));
    if (katDarf) inLage = katDarf.filter((p) => ort(p) === "lage");
    if (q.rueckbauEin) {
      weg = "katalog";
      quelle = `REGEL_ANKER → Katalogzeile ${anker.id} (zwilling_katalog_stand)`;
      an = katDarf;
    } else {
      weg = "zielschirm+katalog";
      quelle = `Zielschirm + Katalogzeile ${anker.id} (zwilling:alt_rueckbau_1213 aus)`;
      const alt = zielschirmProfile(regel, q);
      an = alt && katDarf ? nachBuero(new Set([...alt, ...katDarf])) : null;
    }
  } else {
    weg = "zielschirm";
    quelle = q.verteilungEin ? "Zielschirm (Katalogzeile nicht gelesen)" : "Zielschirm (zwilling:katalog_verteilung_1213 aus)";
    an = zielschirmProfile(regel, q);
  }
  const fuerMich = Array.isArray(an) && !!profil && an.includes(profil);
  const worte = Array.isArray(an) ? an.map((p) => labelVon(q.quellen, p)) : [];
  const satz = an === null ? "Wer das bekommt: nicht gemessen."
    : an.length === 0 ? "Geht heute an kein Profil."
      : fuerMich ? `Kommt zu dir${an.length > 1 ? ` (und an ${liste(worte.filter((_, i) => an[i] !== profil))})` : ""}.`
        : `Geht an ${liste(worte)}.`;
  return {
    art: "signal",
    id: regel,
    name,
    katalogZeile: anker ? anker.id : null,
    geschuetzt,
    weg,
    an,
    anzahl: Array.isArray(an) ? an.length : null,
    inLage: Array.isArray(an) ? inLage.filter((p) => an.includes(p)) : null,
    fuerMich,
    satz: geschuetzt ? `${satz} Lohn und Abwesenheit: nur wer den Zielschirm öffnet.` : satz,
    quelle,
  };
}

// --- les événements -------------------------------------------------------------------------------------------------

/** public.zwilling_ereignis_profile(p_art), recopié. → { an, weg } ; an null = pas lisible. */
function ereignisProfile(art, q) {
  if (NUR_MIT_CONCEPT_RESTE.has(art) && !q.conceptResteEin) return { an: undefined, weg: "aus" };
  if (NUR_MIT_CHAT_EREIGNIS.has(art) && !q.chatEreignisEin) return { an: undefined, weg: "aus" };
  const alt = EREIGNIS_ALT[art] ? [...EREIGNIS_ALT[art]] : undefined;
  if (!alt) return { an: undefined, weg: "unbekannt" };
  if (EREIGNIS_IMMER_ALT.has(art)) return { an: alt, weg: "geschuetzt" };
  if (!q.ueberallEin) return { an: alt, weg: "fest" };
  const id = EREIGNIS_ANKER[art];
  if (!id) return { an: alt, weg: "fest" };   // planaenderung : aucune ligne au catalogue
  let kat = standZeile(q.stand, id);
  let von = "zwilling_katalog_stand";
  if (kat === undefined && q.katalogZeile) {
    const z = q.katalogZeile(id);
    if (z && Array.isArray(z.v)) { kat = bueroDerZeile(z.v); von = "katalogAuszug"; }
  }
  if (kat === undefined) return { an: null, weg: "katalog", zeile: id };
  if (kat.length === 0) return { an: alt, weg: "fest", zeile: id };
  if (q.rueckbauEin) return { an: kat, weg: "katalog", zeile: id, von };
  return { an: nachBuero(new Set([...alt, ...kat])), weg: "fest+katalog", zeile: id, von };
}

function ablaufVon(pv, id) {
  const l = pv && Array.isArray(pv.ablaeufe) ? pv.ablaeufe : null;
  if (!l) return undefined;
  return l.find((a) => a && a.id === id) || null;
}

function lohnSchritt(pv, ablauf, nr) {
  const l = pv && Array.isArray(pv.nicht_anwendbar) ? pv.nicht_anwendbar : [];
  return l.some((x) => x && x.ablauf_id === ablauf && Number(x.nr) === Number(nr) && x.grund === "lohn");
}

function startVon(e, q) {
  const z = START_ZIEL[e.fakt] || null;
  if (!q.ereignisStartEin) return { tun: null, satz: "Startet nichts: der Start durch Ereignisse ist aus." };
  if (!z) {
    if (e.id === "arbeitsunfall") return { tun: null, satz: "Startet keinen Ablauf über das Netz. Die Geschäftsführung bekommt den Alarm direkt." };
    return { tun: null, satz: "Startet keinen Ablauf." };
  }
  const a = ablaufVon(q.quellen.profilVerteilung, z.ablauf);
  const ablaufName = a && typeof a.name === "string" ? a.name : null;
  const lohn = lohnSchritt(q.quellen.profilVerteilung, z.ablauf, z.nr);
  const wer = a === null ? "Der Ablauf fehlt in der Verteilung: nichts wird gestartet." : null;
  const titel = ablaufName || z.ablauf;
  const satz = wer || (z.tun === "melden"
    ? `Startet keinen neuen Ablauf. Meldet Schritt ${z.nr} von „${titel}“.`
    : `Startet „${titel}“, Schritt ${z.nr}.${lohn ? " Lohn-Schritt: startet nur mit Ja, solange nichts anderes eingestellt ist." : ""}`);
  return { tun: a === null ? null : z.tun, ablauf: z.ablauf, ablaufName, nr: z.nr, lohnSchritt: lohn, satz };
}

function liveVon(starts, fakt) {
  if (!starts || !Array.isArray(starts.starts)) return null;
  const l = starts.starts.filter((s) => s && s.art === fakt);
  return {
    angestossen: l.length,
    gestartet: l.filter((s) => s.gestartet).length,
    wartet: l.filter((s) => !s.gestartet && (s.stand === "offen" || s.stand === "ohne")).length,
  };
}

function ereignisEintrag(e, q, profil) {
  let { an, weg, zeile, von } = ereignisProfile(e.fakt, q);
  if (an === undefined) return null;   // l'événement n'existe pas sous ces clés
  // Krankmeldung → Ausfall : la porte serveur écrit « ausfall » pour les profils de « ausfall » + Einsatzleitung,
  // triés et sans doublon (array_agg(distinct x order by x), 20261213731400:102-103).
  if (e.id === "krankmeldung" && Array.isArray(an)) an = [...new Set([...an, "einsatzleiter"])].sort();
  const start = startVon(e, q);
  const fuerMich = Array.isArray(an) && !!profil && an.includes(profil);
  const worte = Array.isArray(an) ? an.map((p) => labelVon(q.quellen, p)) : [];
  const live = liveVon(q.quellen.ereignisStarts, e.fakt);
  return {
    art: "ereignis",
    id: e.id,
    fakt: e.fakt,
    bild: e.bild,
    name: e.name,
    konzept: e.konzept,
    weg,
    katalogZeile: zeile || null,
    an,
    anzahl: Array.isArray(an) ? an.length : null,
    fuerMich,
    startet: start,
    live,
    satz: an === null ? "Wer das bekommt: nicht gemessen."
      : fuerMich ? `Kommt zu dir. ${start.satz}` : `Geht an ${liste(worte)}. ${start.satz}`,
    hinweis: e.id === "krankmeldung" ? "Der Server meldet nur „Ausfall“: eine Schicht ohne Besetzung, ohne Grund und ohne Art."
      : e.id === "arbeitsunfall" ? "Wird nie ein Ereignis im Journal. Es kommt als Meldung und als Alarm an die Geschäftsführung."
        : null,
    quelle: weg === "katalog" ? `EREIGNIS_ANKER → Katalogzeile ${zeile} (${von || "nicht gelesen"})`
      : "public.zwilling_ereignis_profile (20261213170000)",
  };
}

// --- le plan des signaux v2-1216 (concept:ablaeufe_v2_1216) -------------------------------------------------------
// L'hôte ne passe `signalPlan` que clé « an » (quellenLeser.js) : la répartition retravaillée (docs/ablaeufe-1216/PROPOSITION.md §3),
// un signal = un fait, au porteur du pas. « mitarbeiter » / « traeger » / « auftraggeber » ne sont pas des profils du bureau.
const KANAL_WORT = Object.freeze({ sofort: "sofort", digest: "einmal am Tag gesammelt", still: "ohne Ton, nur in der App" });
const SONDER_WORT = Object.freeze({ mitarbeiter: "den Mitarbeiter", traeger: "wer den Schritt trägt", auftraggeber: "wer die Aufgabe gestellt hat" });

/** Les profils qui portent le pas « id#nr » du catalogue (profil ou teile) ; [] si inconnu ou porté par la fonction. */
function traegerVon(pv, ref) {
  const [id, nr] = String(ref || "").split("#");
  const a = ablaufVon(pv, id);
  const st = a && Array.isArray(a.schritte) ? a.schritte.find((x) => x && Number(x.nr) === Number(nr)) : null;
  if (!st) return [];
  return Array.isArray(st.teile) && st.teile.length ? [...new Set(st.teile.map((t) => t && t.profil).filter(Boolean))] : st.profil ? [st.profil] : [];
}

function planEintrag(z, q, profil) {
  const pv = q.quellen.profilVerteilung;
  const sonder = z.profile.filter((x) => SONDER_WORT[x]);
  const buero = z.profile.filter((x) => BUERO.includes(x));
  const traeger = z.profile.includes("traeger") && z.ablauf && z.ablauf !== "*" ? traegerVon(pv, z.ablauf) : [];
  const an = [...new Set([...buero, ...traeger])].sort((x, y) => BUERO.indexOf(x) - BUERO.indexOf(y));
  const fuerMich = !!profil && (an.includes(profil) || (z.profile.includes("traeger") && z.ablauf === "*"));
  const [aid, nr] = String(z.ablauf || "").split("#");
  const a = z.ablauf && z.ablauf !== "*" ? ablaufVon(pv, aid) : null;
  const wer = [...an.map((x) => labelVon(q.quellen, x)), ...sonder.filter((x) => x !== "traeger" || !traeger.length).map((x) => SONDER_WORT[x])];
  const wo = z.ablauf === "*" ? " Gilt für jeden Schritt eines Ablaufs." : a ? ` Gehört zu „${a.name}“, Schritt ${nr}.` : " Gehört zu keinem Ablauf (außerhalb des Digitalen Zwillings).";
  return {
    art: "signal",
    id: z.typ,
    name: typeof z.name === "string" && z.name ? z.name : z.typ,
    katalogZeile: null,
    geschuetzt: false,
    weg: "v2_1216",
    an,
    anzahl: an.length,
    inLage: [],
    fuerMich,
    kanal: z.kanal,
    wann: z.wann,
    ablauf: z.ablauf || null,
    satz: `${fuerMich ? "Kommt zu dir" : `Geht an ${liste(wer)}`} · ${KANAL_WORT[z.kanal] || z.kanal}. ${z.wann}.${wo}`,
    quelle: "Katalog v2-1216 (concept:ablaeufe_v2_1216, docs/ablaeufe-1216/PROPOSITION.md)",
  };
}

// --- le lecteur -----------------------------------------------------------------------------------------------------

export function lesenSignale(quellen, { profil, heute } = {}) {
  const qs = quellen && typeof quellen === "object" ? quellen : {};
  const karte = qs.schalter && typeof qs.schalter === "object" ? qs.schalter : null;
  const stand = qs.verteilungStand && (qs.verteilungStand.zeilen instanceof Map || Array.isArray(qs.verteilungStand.zeilen)) ? qs.verteilungStand : null;
  const q = {
    quellen: qs,
    stand,
    verteilungEin: an(karte, SCHALTER.verteilung),
    rueckbauEin: an(karte, SCHALTER.rueckbau),
    ueberallEin: an(karte, SCHALTER.ueberall),
    conceptResteEin: an(karte, SCHALTER.conceptReste),
    chatEreignisEin: an(karte, SCHALTER.chatEreignis),
    ereignisStartEin: an(karte, SCHALTER.ereignisStart),
    nurRechtEin: an(karte, SCHALTER.nurRecht),
    werKannEin: an(karte, SCHALTER.werKann),
    regelVon: fn(qs.regelVon),
    zielFuer: fn(qs.zielFuer),
    ansichtenVon: fn(qs.ansichtenVon),
    rechtOderStandard: fn(qs.rechtOderStandard),
    katalogZeile: fn(qs.katalogZeile),
    geschuetzt: GESCHUETZT,
  };
  const p = typeof profil === "string" ? profil : "";
  const nichtGemessen = [];
  if (!karte) nichtGemessen.push({ id: "schalter", satz: "Die Schalter-Karte ist nicht gelesen: alle Schalter gelten als aus." });
  if (q.verteilungEin && !stand) nichtGemessen.push({ id: "verteilungStand", satz: "Die Verteilung des Katalogs ist nicht gelesen: die Signale folgen dem Zielschirm." });

  const plan = Array.isArray(qs.signalPlan) && qs.signalPlan.length ? qs.signalPlan.filter((z) => z && typeof z.typ === "string" && Array.isArray(z.profile)) : null;
  const signale = plan ? plan.map((z) => planEintrag(z, q, p)) : Object.keys(REGEL_ANKER).map((r) => signalEintrag(r, q, p));
  const ereignisse = EREIGNISSE.map((e) => ereignisEintrag(e, q, p)).filter(Boolean);
  for (const x of [...signale, ...ereignisse]) {
    if (x.an === null) nichtGemessen.push({ id: `${x.art}:${x.id}`, satz: `${x.name}: wer das bekommt, ist nicht gemessen.` });
  }
  if (q.ereignisStartEin && !(qs.ereignisStarts && Array.isArray(qs.ereignisStarts.starts))) {
    nichtGemessen.push({ id: "ereignisStarts", satz: "Was die Ereignisse heute gestartet haben: nicht gemessen." });
  }

  const zaehl = (l, f) => l.filter(f).length;
  const signalBekannt = signale.every((s) => s.an !== null);
  const ereignisBekannt = ereignisse.every((e) => e.an !== null);
  return {
    stand: {
      heute: typeof heute === "string" ? heute : heute instanceof Date ? heute.toISOString().slice(0, 10) : null,
      profil: p || null,
      signale: {
        gesamt: signale.length,
        katalog: zaehl(signale, (s) => s.weg === "katalog"),
        zielschirm: zaehl(signale, (s) => s.weg === "zielschirm"),
        geschuetzt: zaehl(signale, (s) => s.geschuetzt),
        fuerMich: p && signalBekannt ? zaehl(signale, (s) => s.fuerMich) : null,
      },
      ereignisse: {
        gesamt: ereignisse.length,
        starten: zaehl(ereignisse, (e) => e.startet.tun === "starten"),
        melden: zaehl(ereignisse, (e) => e.startet.tun === "melden"),
        fuerMich: p && ereignisBekannt ? zaehl(ereignisse, (e) => e.fuerMich) : null,
      },
      gelesenAm: stand && stand.gelesenAm ? stand.gelesenAm : null,
      schalter: Object.fromEntries(Object.entries(SCHALTER).map(([k, v]) => [k, an(karte, v)])),
    },
    eintraege: [...signale, ...ereignisse],
    nichtGemessen,
  };
}
