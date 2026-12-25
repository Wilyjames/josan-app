// ============================================================
//  PUPITRE 1217 (fenêtre P, clé planspiel:pupitre_1217) — LECTEUR PUR du « Steuerpult » du Planspiel.
//  Pour chaque Ablauf des 10 domaines de la Vernetzung (et la paie à part, « Lohn: manuell ») : le niveau réglé, sa source,
//  le plafond que le code donne à ses pas, ce qui tourne seul (ordres du Zwilling, suites, trous comblés, Rückgängig,
//  attente d'un Ja), et le signal de fin avec ses destinataires.
//  Sources (l'hôte les lit, ce fichier ne lit rien) :
//   · gen          : pupitre.gen.json (scripts/pupitre-1217/bauen.mjs) — pas, plafonds (gesteDeckel), chaînes, suites, signal ;
//   · karte        : la carte read_from déjà lue — les clés du moteur (maîtresse, exécuteurs, événement, chaînes, trous, domaines) ;
//   · ablaufStufen : zwilling_ablauf_stufen_lesen → { stufen: { id: { stufe, quelle } }, darf } (null = pas lu) ;
//   · autopilot    : autopilot_stufen_lesen → { domaine: 1–5 } ({} = Autopilot aus ; null = pas lu) ;
//   · auftraege    : zwilling_auftraege_lesen → [ordre] (null = pas lu) ;
//   · netzVerlauf  : steuerungRepository.verlauf(28) → .stufen (lignes netz_motor_stufen ; null = pas lu).
//  Le niveau suit LE lecteur unique (src/lib/vernetzung/stufe.js, stufeFuer) ; rien n'est inventé : null = « nicht gemessen ».
// ============================================================
import { eingestelltAn, STUFE_STANDARD, stufeHerkunft } from "./einstellung1221.js";   // C2-PS-EING (planspiel:eingestellt_1221)
import { istNurVorschlag, NUR_EINSATZLEITUNG_SCHALTER } from "../../../lib/vernetzung/nurVorschlag1225.js";
import { stufeFuer, QUELLE_TEXT } from "../../../lib/vernetzung/stufe.js";
/** fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-4, point 8, 22.12) : AN → un Ablauf de paie n'est plus « Lohn: manuell » ;
 *  il a sa Stufe lue, son plafond, et « … auf Maximum » le monte comme les autres (le serveur décide, migration 20261221090000).
 *  AUS : à l'octet. */
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";

export const PUPITRE_SCHALTER = "planspiel:pupitre_1217";
export const DOMAENEN = Object.freeze(["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation"]);
export const DOMAENE_NAME = Object.freeze({ verw: "Verwaltung", plan: "Planung", terrain: "Terrain", res: "Ressourcen", komm: "Kommunikation",
  netz: "Netz", geld: "Geld", ln: "Leistungsnachweise", projekte: "Projekte", notation: "Bewertung", lohn: "Lohn" });
export const STUFE_NAME = Object.freeze({ 0: "Aus", 1: "Signal", 2: "Vorschlag", 3: "Nach Ja", 4: "Allein mit Einspruch", 5: "Allein" });
export const SIGNAL_ART = Object.freeze({ glocke: "Glocke", chat: "Chat", mail: "E-Mail", aufgabe: "Aufgabe", verlauf: "Verlauf", keins: "kein Signal außerhalb des Bildschirms", sonst: "Signal" });
export const STATUS = Object.freeze(["vorschlag", "wartet_ja", "einspruch_frist", "faellig", "ausgefuehrt", "rueckgaengig", "fehler", "verworfen"]);
export const STATUS_TEXT = Object.freeze({ vorschlag: "Vorschlag", wartet_ja: "wartet auf Ja", einspruch_frist: "Einspruchsfrist läuft", faellig: "fällig",
  ausgefuehrt: "ausgeführt", rueckgaengig: "zurückgenommen", fehler: "Fehler", verworfen: "verworfen" });
// Stufe 5 : le Zwilling seul sans Einspruch — pas encore construit (V12) ; aucun exécuteur ne va au-delà de 4.
export const STUFE_HART = 4;

const MASTER = "concept:vernetzung_1217";
const K = Object.freeze({ ausfuehrer: "vernetzung:ausfuehrer_1217", ereignis: "vernetzung:ereignis_1217", kette: "vernetzung:kette_1217", schutz: "vernetzung:schutz_regler_1217", leser: "vernetzung:leser_1217" });
const TUEREN = Object.freeze(["vernetzung:admin_tuer_1217", "vernetzung:entwurf_objekt_1217", "vernetzung:ich_1217"]);
export const wirkungSchluessel = (d) => `vernetzung:wirkung_${d}_1217`;
export const lueckenSchluessel = (d) => `vernetzung:luecken_${d}_1217`;

const istObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const ganz = (n, lo, hi) => (Number.isInteger(n) && n >= lo && n <= hi ? n : null);

/** Les clés du moteur, lues dans la carte (null = carte pas lue). */
export function schluesselAus(karte) {
  if (!istObj(karte)) return null;
  const an = (k) => karte[k] === "an";
  const master = an(MASTER);
  const s = { master, ausfuehrer: master && an(K.ausfuehrer), kette: master && an(K.kette), schutz: master && an(K.schutz), leser: master && an(K.leser), tueren: TUEREN.some(an) };
  s.ereignis = s.ausfuehrer && an(K.ereignis);
  s.wirkung = Object.fromEntries(DOMAENEN.map((d) => [d, s.ausfuehrer && an(wirkungSchluessel(d))]));
  s.luecken = Object.fromEntries(DOMAENEN.map((d) => [d, s.ereignis && an(lueckenSchluessel(d))]));
  return s;
}

/** Les lignes Netz-Steuerung « alle » (netz_motor_stufen) → { "art:element": { stufe, schutz } } ; null = pas lu. */
export function netzAus(netzVerlauf) {
  if (!istObj(netzVerlauf) || netzVerlauf.fehler || !Array.isArray(netzVerlauf.stufen)) return null;
  const out = {};
  for (const z of netzVerlauf.stufen) if (z && z.aktion === "alle" && (z.art === "ablauf" || z.art === "schritt") && ganz(z.stufe, 0, 3) != null) out[`${z.art}:${z.element}`] = { stufe: z.stufe, schutz: z.schutz || null };
  return out;
}

/** Un pas du relevé → { id, text, deckel, grund, ausfuehrer, rueckweg, fakt }. `tueren` : les clés des Türen sont AN. */
export function schrittAus(roh, gruende = [], tueren = false) {
  const [id, text, d0, gi, a0, r0, fakt, d1, a1, r1] = roh;
  const t = tueren && Number.isInteger(d1);
  return { id, text: text || null, deckel: t ? d1 : d0, grund: !t && gi >= 0 ? gruende[gi] || null : null, ausfuehrer: !!(t ? a1 : a0), rueckweg: !!(t ? r1 : r0), fakt: !!fakt, ohneGeste: !text };
}

/** S2 (23.12.2026, zwilling:kontingent_einmal_1223, AUS = à l'octet) : la question unique du Wochenkontingent s'exécute après un Ja (Stufe 3), et se défait. */
const kontingentPas = (p, ablauf, karte) => (ablauf === "D4.stammdaten.planungNachVertrag" && p.id === "stammdaten.wochenkontingentSetzen" && istObj(karte) && karte["zwilling:kontingent_einmal_1223"] === "an"
  ? { ...p, deckel: 3, grund: "Den Wert bestätigt ein Mensch, für alle zusammen: höchstens Stufe 3", ausfuehrer: true, rueckweg: true } : p);

const leerZaehler = () => Object.fromEntries(STATUS.map((s) => [s, 0]));

/** Les ordres du Zwilling par Ablauf → { ablauf: { status: n } } ; null = pas lus. */
export function auftraegeJeAblauf(auftraege) {
  if (!Array.isArray(auftraege)) return null;
  const out = {};
  for (const a of auftraege) {
    if (!a || !a.ablauf || !STATUS.includes(a.status)) continue;
    const z = out[a.ablauf] || (out[a.ablauf] = leerZaehler());
    z[a.status] += 1;
  }
  return out;
}

/** Ce que l'Ablauf fait seul, en mots (allemand), depuis sa Stufe wirksam et les clés. */
export function laeuftText(a, s) {
  if (a.paie) return "Lohn: manuell";
  if (!s) return "nicht gemessen";
  if (!s.master) return "Vernetzung aus: läuft wie heute, von Hand";
  if (!s.ausfuehrer || !s.wirkung[a.domaene]) return "Ausführer für diesen Bereich aus: nur Signal";
  if (a.wirksam == null) return "nicht gemessen";
  const n = Math.min(a.wirksam, a.deckel);
  if (n <= 0) return "Aus";
  if (n === 1) return "Signal: ein Mensch handelt";
  if (n === 2) return "Bereitet einen Vorschlag vor";
  if (n === 3) return "Bereitet vor und wartet auf Ja";
  return "Handelt allein, mit Einspruchsfrist und Rückgängig";
}

/**
 * Le Steuerpult entier.
 * @returns {{ schluessel, gelesen: { stufen, autopilot, auftraege, netz }, darf: boolean|null, domaenen: Array, lohn: object, summe: object }}
 */
export function pupitreLesen({ gen = null, karte = null, ablaufStufen = null, autopilot = null, auftraege = null, netzVerlauf = null, namen = {} } = {}) {
  const s = schluesselAus(karte);
  const ab = gen && istObj(gen.ablaeufe) ? gen.ablaeufe : {};
  const gruende = gen && Array.isArray(gen.gruende) ? gen.gruende : [];
  const stufenGelesen = istObj(ablaufStufen) && !ablaufStufen.fehler && istObj(ablaufStufen.stufen);
  const eigene = stufenGelesen ? ablaufStufen.stufen : null;
  const apGelesen = istObj(autopilot) && !autopilot.fehler;
  const netz = netzAus(netzVerlauf);
  const jeAblauf = auftraegeJeAblauf(auftraege);
  const kette = !!(s && s.kette);
  const quellen = {
    kette,
    ablauf: kette && eigene ? Object.fromEntries(Object.entries(eigene).filter(([, v]) => v && ganz(v.stufe, 0, 5) != null).map(([k, v]) => [k, v.stufe])) : undefined,
    domaenen: apGelesen ? autopilot : undefined, gewollt: apGelesen && Array.isArray(autopilot.gewollt) ? autopilot.gewollt : [],
    netz: netz || undefined,
    // C2-PS-EING (planspiel:eingestellt_1221 AN) : un Ablauf que personne n'a réglé tourne au Standard 4 (ordre du Chef 21.12),
    // et un domaine sans niveau lu (« {} ») prend aussi le Standard 4. AUS : le défaut d'hier (1), à l'octet.
    ...(eingestelltAn(karte) ? { standard: STUFE_STANDARD } : {}),
    ...(istObj(karte) && karte[NUR_EINSATZLEITUNG_SCHALTER] === "an" ? { nurVorschlag: istNurVorschlag } : {}),   // 25.12. : planification et paie, 3 au plus, comme le serveur
  };
  const profilName = (p) => (namen && namen[p]) || p;
  const gruppen = Object.fromEntries([...DOMAENEN, "lohn"].map((d) => [d, []]));
  for (const id of Object.keys(ab).sort()) {
    const r = ab[id];
    const d = r.d;
    if (!d || !gruppen[d]) continue;
    const schritte = (r.s || []).map((x) => kontingentPas(schrittAus(x, gruende, !!(s && s.tueren)), id, karte));
    const deckel = schritte.length ? Math.max(...schritte.map((x) => x.deckel)) : 1;
    const paie = (!!r.p || d === "lohn") && !(istObj(karte) && karte[OHNE_DECKEL_SCHLUESSEL] === "an");   // fix:autonomie_ohne_deckel_1221 AN : la paie se lit et se règle comme les autres
    // niveau : le lecteur unique ; sans la lecture des niveaux propres alors que les chaînes sont AN → « nicht gemessen »
    let stufe = null;
    if (!paie && s && (!kette || stufenGelesen)) {
      const v = stufeFuer({ ablauf: id, domaene: d }, quellen);
      stufe = { stufe: v.stufe, quelle: v.quelle, quelleText: QUELLE_TEXT[v.quelle] || "", wirksam: v.wirksam, grund: v.grund,
        ...(eingestelltAn(karte) ? { einstellung: stufeHerkunft(v.quelle) } : {}) };
    }
    const eigen = eigene && eigene[id] ? { stufe: eigene[id].stufe, quelle: eigene[id].quelle === "eigen" ? "eigen" : "kette" } : null;
    const auftr = jeAblauf ? jeAblauf[id] || leerZaehler() : null;
    const a = {
      id, titel: r.t || id, domaene: d, paie, kette: r.k || null, deckel, schritte, eigen,
      stufe: stufe ? stufe.stufe : null, quelle: stufe ? stufe.quelle : null, quelleText: stufe ? stufe.quelleText : null,
      wirksam: stufe ? stufe.wirksam : null, grund: stufe ? stufe.grund : null, ...(stufe && stufe.einstellung ? { einstellung: stufe.einstellung } : {}),
      amMaximum: stufe ? Math.min(stufe.wirksam, STUFE_HART) >= Math.min(deckel, STUFE_HART) : null,
      folgen: Array.isArray(r.f) ? r.f : [], luecken: Array.isArray(r.l) ? r.l.map(([nach, dom]) => ({ nach, domaene: dom, an: !!(s && s.luecken[dom]) })) : [],
      kettenende: !!r.e,
      signal: r.sig ? { arten: (r.sig.art || []).map((x) => SIGNAL_ART[x] || x), an: (r.sig.an || []).map(profilName), mitarbeiter: !!r.sig.ma } : null,
      auftraege: auftr,
      rueckgaengig: auftr ? (schritte.some((x) => x.rueckweg) ? auftr.ausgefuehrt : 0) : null,
      wartetJa: auftr ? auftr.wartet_ja : null,
    };
    a.laeuft = laeuftText(a, s);
    a.ereignis = !!(s && s.ereignis) && a.folgen.length > 0;
    gruppen[d].push(a);
  }
  const zaehle = (liste) => {
    const z = { ablaeufe: liste.length, amMaximum: 0, darunter: 0, nichtGemessen: 0, wartetJa: null, einspruch: null, rueckgaengig: null, ausgefuehrt: null, vorschlag: null };
    for (const a of liste) { if (a.amMaximum === true) z.amMaximum += 1; else if (a.amMaximum === false) z.darunter += 1; else z.nichtGemessen += 1; }
    if (jeAblauf) {
      z.wartetJa = 0; z.einspruch = 0; z.rueckgaengig = 0; z.ausgefuehrt = 0; z.vorschlag = 0;
      for (const a of liste) { z.wartetJa += a.auftraege.wartet_ja; z.einspruch += a.auftraege.einspruch_frist; z.ausgefuehrt += a.auftraege.ausgefuehrt; z.vorschlag += a.auftraege.vorschlag; z.rueckgaengig += a.rueckgaengig; }
    }
    return z;
  };
  const domaenen = DOMAENEN.map((d) => ({
    id: d, name: DOMAENE_NAME[d], ablaeufe: gruppen[d],
    wirkungAn: s ? s.wirkung[d] : null, lueckenAn: s ? s.luecken[d] : null,
    autopilot: apGelesen ? (Number.isInteger(autopilot[d]) ? autopilot[d] : null) : null,
    zahl: zaehle(gruppen[d]),
  }));
  const alle = domaenen.flatMap((x) => x.ablaeufe);
  return {
    schluessel: s,
    gelesen: { stufen: stufenGelesen, autopilot: apGelesen, auftraege: !!jeAblauf, netz: !!netz },
    darf: stufenGelesen ? ablaufStufen.darf === true : null,
    domaenen,
    lohn: { id: "lohn", name: DOMAENE_NAME.lohn, ablaeufe: gruppen.lohn, text: istObj(karte) && karte[OHNE_DECKEL_SCHLUESSEL] === "an" ? "Lohn: Ablauf für Ablauf einstellbar" : "Lohn: manuell" },
    summe: zaehle(alle),
  };
}

/** Le plafond réglable d'un Ablauf (jamais au-delà de 4 : Stufe 5 n'est pas construite) ; null pour la paie. */
export const reglerDeckel = (a) => (!a || a.paie ? null : Math.min(a.deckel, STUFE_HART));

/** Les réglages « au maximum » d'une liste d'Abläufe : [{ id, stufe }] pour ceux qui sont sous leur plafond (paie exclue). */
export function maximumPlan(ablaeufe = []) {
  return ablaeufe.filter((a) => a && !a.paie && a.amMaximum === false && !(a.eigen && a.eigen.stufe === reglerDeckel(a)))
    .map((a) => ({ id: a.id, stufe: reglerDeckel(a) }));
}

/** Contrat des lecteurs (garde H4 ④) : `quellen` = { pupitreGen, karte, ablaufStufen, autopilotStufen, auftraege, netzVerlauf, profilNamen }. */
export function lesenPupitre(quellen = {}, _opts = {}) {
  const q = quellen || {};
  return pupitreLesen({ gen: q.pupitreGen || null, karte: q.karte || null, ablaufStufen: q.ablaufStufen || null, autopilot: q.autopilotStufen || null,
    auftraege: q.auftraege || null, netzVerlauf: q.netzVerlauf || null, namen: q.profilNamen || {} });
}
