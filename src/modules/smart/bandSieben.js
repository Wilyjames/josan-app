// ============================================================
//  PLAN SMART 12.11 · CH1 — LA BANDE PARLE LES SEPT DIMENSIONS.
//
//  « Chaque écran reçoit une à trois phrases venant de N'IMPORTE quelle
//  dimension (pas seulement la file), marquée de son nom, avec Warum /
//  Erledigen / Später. » (V5 §2.2, §3.)
//
//  CONSTAT (12.11, @ed6b4c7ad0) : `beifahrerFuer` (lib/smart/beifahrer.js) ne
//  parle que de la file (Kompass), du plan (sur le plan) et des leçons (sur
//  cinq écrans de planification). Une tâche de Vorschau ou de Radar qui
//  atterrit AILLEURS que sur l'écran ouvert ne se dit pas ; les chaînes qui
//  attendent ce profil, les variantes du Zwilling et les ordres de
//  l'Assistent ne se disent jamais — la Lage les compte, la bande se tait.
//
//  CE FICHIER : une phrase AU PLUS par dimension, tirée des MÊMES sources que
//  la Lage (`lageFuer`, `lageQuellenAus`) — aucun second calcul. Puis le
//  mélange : la phrase la plus grave de la file reste en tête, et chaque
//  dimension qui a quelque chose à dire prend une place, jusqu'à trois.
//
//  AUS par défaut : `read_from["smart.band_sieben"] = "ein"`. À AUS,
//  `bandSiebenMischen` rend la bande d'hier, LE MÊME objet.
//  Fiche : docs/schalter/smart-band-sieben.md.
//
//  AUCUN NOMBRE DANS UNE PHRASE (règle de la maison) : le compte voyage dans
//  `anzahl`, les noms dans `namen`.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { kompassFuerProfil, aufschubFuer } from "../../lib/kompass.js";
import { DIMENSION, DIMENSION_ZIELE, dimensionVonRegel, dimensionZiel } from "../../lib/smart/dimensionen.js";
import { ERFAHRUNG_VIEWS } from "../../lib/smart/erfahrungSaetze.js";
import { BEIFAHRER_MAX, bandStumm, kompassAnsicht } from "../../lib/smart/beifahrer.js";
import { ABWESENHEIT_KETTE } from "../../lib/ketten/abwesenheit.js";
import { BAUSTELLENENDE_KETTE } from "../../lib/ketten/baustellenende.js";
import { NEUER_AUFTRAG_KETTE } from "../../lib/ketten/neuerAuftrag.js";
import { AUFNAHME_KETTE } from "../../lib/ketten/aufnahme.js";
import { AUDIT_PROBE_KETTE } from "../../lib/ketten/auditProbe.js"; import { folgeVon, namenMitZeit, titelJetzt } from "../../lib/entscheidungKlar.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const SMART_BAND_SIEBEN = "smart.band_sieben";

export function bandSiebenAn(karte) {
  try {
    const k = karte === undefined ? readFromKarte() : karte;
    return !!k && typeof k === "object" && k[SMART_BAND_SIEBEN] === "ein";
  } catch { return false; }
}

/** Les textes (clés), un par dimension, et le « Warum ? » qui les explique. */
export const BAND_SIEBEN_TEXT = Object.freeze({
  [DIMENSION.VORSCHAU]: { text: "Bald fehlt etwas: Fristen laufen ab", ursache: "Die Vorschau sieht Nachweise, Fristen oder Rückgaben, die demnächst fällig werden — bevor sie fehlen." },
  [DIMENSION.RADAR]: { text: "Ein Prüfer würde hier etwas finden", ursache: "Der Radar sieht offene Abweichungen, Maßnahmen oder Dokumente, die eine Prüfung beanstanden würde." },
  [DIMENSION.KETTE]: { text: "Eine Kette wartet auf dich", ursache: "Ein Schritt einer laufenden Handlungskette liegt bei deinem Profil; die Kette geht erst nach deinem Ja weiter." },
  [DIMENSION.ZWILLING]: { text: "Varianten warten auf eine Entscheidung", ursache: "Der Zwilling hat Varianten gerechnet und gespeichert; keine ist entschieden." },
  [DIMENSION.ASSISTENT]: { text: "Aufträge warten auf dein Ja", ursache: "Wily hat Aufträge vorbereitet; nichts wird geschrieben, bevor du Ja sagst." },
  [DIMENSION.ERFAHRUNG]: { text: "Lektionen gelten für deine Woche", ursache: "Das Erfahrungsgedächtnis hat Lektionen für die Baustellen dieser Woche." },
});

/** L'ordre dans lequel les dimensions prennent une place (la file d'abord,
 *  puis ce qui va manquer, ce qui serait trouvé, ce qui attend un oui). */
export const BAND_SIEBEN_REIHE = Object.freeze([
  DIMENSION.VORSCHAU, DIMENSION.RADAR, DIMENSION.KETTE, DIMENSION.ASSISTENT, DIMENSION.ZWILLING, DIMENSION.ERFAHRUNG,
]);

const KETTE_ZU = new Set(["erledigt", "abgebrochen"]);
const SCHWERE_RANG = Object.freeze({ rot: 0, orange: 1, info: 2 });
// Les définitions PURES des chaînes (sans le dépôt, qui se charge à la demande) :
// elles disent QUI porte chaque étape (`traeger`).
const DEFINITIONEN = new Map([ABWESENHEIT_KETTE, BAUSTELLENENDE_KETTE, NEUER_AUFTRAG_KETTE, AUFNAHME_KETTE, AUDIT_PROBE_KETTE]
  .map((d) => [d.code, d]));
const traegerVon = (kette, code) => {
  const d = DEFINITIONEN.get(txt(kette && kette.kette));
  const s = d ? d.schritte.find((x) => x.code === code) : null;
  return s ? txt(s.traeger) : "";
};
const SCHRITT_WARTET = new Set(["offen", "zu_genehmigen"]);

/** Une phrase au format de la bande (`fremderSatz` de beifahrer.js la relit). */
function satz(dim, { anzahl, namen = [], aktion = null, schwere = "info" }) {
  const t = BAND_SIEBEN_TEXT[dim];
  return {
    id: `band7:${dim}`,
    regel: "",
    dimension: dim,
    dimensionBekannt: true,
    ic: "",
    schwere,
    text: t.text,
    ursache: t.ursache,
    namen: namen.filter(Boolean),
    wochentag: null,
    anzahl: Number.isFinite(anzahl) && anzahl > 1 ? anzahl : null,
    aktion: aktion && aktion.view ? { view: aktion.view, anker: aktion.anker || null } : { view: null, anker: null },
    verantwortlichLabel: null, frist: null, abschluss: null,
    // Ce que « Später » retient : un compte qui change fait revenir la phrase.
    stand: "offen", schwereRoh: schwere, anzahlRoh: anzahl,
    band7: true,
  };
}

/**
 *  LES PHRASES DES DIMENSIONS, pour un écran.
 *  @param profil, view, welt   comme `beifahrerFuer`
 *  @param opt { jetzt, aufschuebe, erlaubt, quellen: { ketten, varianten, auftraege, lektionen } }
 *             — chaque source `undefined` (pas lue) ou `null` (muette) se TAIT : jamais un zéro inventé.
 *  @returns { gelesen, saetze } — `gelesen:false` quand la file elle-même n'est pas lue.
 */
export function bandSiebenSaetze(profil, view, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const p = txt(profil);
  const v = txt(view);
  const q = o.quellen && typeof o.quellen === "object" ? o.quellen : {};
  const erlaubt = Array.isArray(o.erlaubt) ? o.erlaubt : [];
  const k = kompassFuerProfil(p, welt, { jetzt: o.jetzt, aufschuebe: o.aufschuebe });
  if (!k || !k.gelesen) return { gelesen: false, saetze: [] };
  if (bandStumm(v, kompassAnsicht(p, erlaubt))) return { gelesen: true, saetze: [] };

  const aus = [];
  const ziel = (dim) => {
    const z = dimensionZiel(dim, erlaubt);
    return z && z !== v ? { view: z, anker: null } : null;
  };

  // VORSCHAU et RADAR : les tâches de la file de cette dimension qui
  // atterrissent AILLEURS (celles d'ici, la bande les dit déjà).
  for (const dim of [DIMENSION.VORSCHAU, DIMENSION.RADAR]) {
    const weg = k.aufgaben.filter((a) => a && dimensionVonRegel(a.regel).id === dim
      && !(a.aktion && txt(a.aktion.view) === v));
    if (!weg.length) continue;
    // C2-ROLLEN16 (23.12) : « Erledigen » n'ouvre qu'un écran du menu (Material allait à « TÜV & Wartung », fermé pour lui).
    const offenFuer = (a) => !!(a.aktion && a.aktion.view && (!erlaubt.length || erlaubt.includes(txt(a.aktion.view))));
    const erst = weg.find(offenFuer) || weg[0];
    // 23.12 : la ligne dit LE fait le plus urgent (qui, quoi, depuis quand), plus « Fristen laufen ab » sans nom ;
    // « Später » vaut pour ce fait-là : un autre fait en tête fait revenir la phrase.
    const wer = namenMitZeit(erst, o.jetzt ? new Date(o.jetzt) : new Date());
    const satzDazu = satz(dim, {
      anzahl: weg.length,
      namen: [...wer, weg.length > 1 ? `und ${weg.length - 1} weitere` : ""],
      aktion: offenFuer(erst) ? erst.aktion : ziel(dim),
      schwere: weg.some((a) => a.schwere === "rot") ? "rot" : (weg.some((a) => a.schwere === "orange") ? "orange" : "info"),
    });
    aus.push({ ...satzDazu, anzahl: null, kurz: wer.length > 3 ? [...wer.slice(0, 2), wer[wer.length - 1]] : wer, stand: txt(erst.id) || "offen", text: titelJetzt(erst, o.jetzt ? new Date(o.jetzt) : new Date()) || satzDazu.text,
      ursache: [txt(erst.ursache) || satzDazu.ursache, folgeVon(erst) ? `${folgeVon(erst)}.` : ""].filter(Boolean).join(" "),
      verantwortlichLabel: txt(erst.verantwortlichLabel) || null, frist: txt(erst.frist) || null, abschluss: txt(erst.abschluss) || null });
  }

  // KETTE : les chaînes ouvertes dont un pas attend CE profil.
  if (ketteKlarAn()) {   // 26.12 : la même lecture que la carte « Ketten » (qui, quoi, depuis quand), jamais une seconde
    const mir = (kettenSchritteGewiss(q.ketten) || []).filter((x) => x.fuer.includes(p)), e = [...mir].sort((x, y) => (x.zeit || "~").localeCompare(y.zeit || "~"))[0];
    if (e) aus.push({ ...satz(DIMENSION.KETTE, { anzahl: mir.length, namen: [SCHRITT_WORT[`kette.schritt.${e.schritt}`] || "", e.name, e.zeit ? `seit ${anzeigeTag(e.zeit)}` : "", mir.length > 1 ? `und ${mir.length - 1} weitere` : ""], aktion: ziel(DIMENSION.KETTE), schwere: "orange" }), anzahl: null, stand: `${e.id}:${e.stand}`, text: KETTE_BAND[e.stand] || BAND_SIEBEN_TEXT[DIMENSION.KETTE].text });
  } else if (Array.isArray(q.ketten)) {
    const warten = q.ketten.filter((kt) => kt && !KETTE_ZU.has(txt(kt.stand))
      && (Array.isArray(kt.schritte) ? kt.schritte : []).some((s) => s && SCHRITT_WARTET.has(txt(s.stand))
        && traegerVon(kt, txt(s.code)) === p));
    if (warten.length) {
      aus.push(satz(DIMENSION.KETTE, {
        anzahl: warten.length,
        namen: [txt(warten[0].kontext && (warten[0].kontext.baustelle || warten[0].kontext.abwesender))],
        aktion: ziel(DIMENSION.KETTE), schwere: "orange",
      }));
    }
  }

  // ASSISTENT : les ordres préparés qui attendent le oui.
  if (Array.isArray(q.auftraege)) {
    const offen = q.auftraege.filter((x) => x && txt(x.stand) === "offen");
    if (offen.length) aus.push(satz(DIMENSION.ASSISTENT, { anzahl: offen.length, aktion: ziel(DIMENSION.ASSISTENT) }));
  }

  // ZWILLING : les variantes enregistrées et pas encore tranchées.
  if (Array.isArray(q.varianten) && q.varianten.length) {
    aus.push(satz(DIMENSION.ZWILLING, { anzahl: q.varianten.length, aktion: ziel(DIMENSION.ZWILLING) }));
  }

  // ERFAHRUNG : hors des écrans de planification (là, la bande dit déjà la
  // leçon elle-même), le compte des leçons de la semaine.
  if (!ERFAHRUNG_VIEWS.includes(v) && Array.isArray(q.lektionen)) {
    const gelten = q.lektionen.filter((l) => l && l.stand === "treffen");
    if (gelten.length) aus.push(satz(DIMENSION.ERFAHRUNG, { anzahl: gelten.length, aktion: ziel(DIMENSION.ERFAHRUNG) }));
  }

  // « Später » vaut ici comme ailleurs : une phrase reportée se tait jusqu'à
  // son heure, ou jusqu'à ce que son compte change.
  const offen = aus.filter((s) => {
    const a = aufschubFuer(s, o.aufschuebe, o.jetzt);
    return !(a && (a.vertagt || a.abgelehnt));
  });
  // LE RANG : d'abord la dimension dont CET écran est l'écran (sur les
  // Projekte, le Zwilling ; sur les Abwesenheiten, la Kette), puis la gravité,
  // puis l'ordre fixe. Sans cette règle, trois places ne laissaient jamais
  // parler les dernières dimensions de la liste.
  const rang = (s) => [
    (DIMENSION_ZIELE[s.dimension] || []).includes(v) ? 0 : 1,
    SCHWERE_RANG[s.schwere] ?? 3,
    BAND_SIEBEN_REIHE.indexOf(s.dimension),
  ];
  const saetze = offen.map((s) => ({ s, r: rang(s) }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.r[2] - b.r[2]).map((x) => x.s);
  return { gelesen: true, saetze };
}

/**
 *  LE MÉLANGE. `beifahrer` = ce que `beifahrerFuer` rend ; `extra` = ce que
 *  `bandSiebenSaetze` rend.
 *  AUS, bande non lue, ou écran qui porte déjà la liste : `beifahrer` TEL QUEL.
 *  EIN : la tête de la file reste première ; puis une place par dimension
 *  absente ; puis le reste de la file. Trois au plus, le reste en pastille.
 */
export function bandSiebenMischen(beifahrer, extra, { an } = {}) {
  const ein = an === undefined ? bandSiebenAn() : !!an;
  const b = beifahrer;
  if (!ein || !b || !b.gelesen || b.grund === "kompass_hier") return b;
  const neu = extra && extra.gelesen && Array.isArray(extra.saetze) ? extra.saetze : [];
  if (!neu.length) return b;
  const alt = Array.isArray(b.saetze) ? b.saetze : [];
  const haben = new Set(alt.map((s) => txt(s.dimension)));
  const fehlend = neu.filter((s) => !haben.has(txt(s.dimension)));
  const reihe = [...alt.slice(0, 1), ...fehlend, ...alt.slice(1)];
  const saetze = reihe.slice(0, BEIFAHRER_MAX);
  const weitere = (b.weitere || 0) + reihe.length - saetze.length;
  return { ...b, grund: saetze.length ? null : b.grund, saetze, weitere };
}
// SMART · KETTE 26.12 (clé smart:kette_klar_1226)
import { ketteKlarAn } from "../../lib/ketten/ketteKlar1226.js"; import { kettenSchritteGewiss } from "../../lib/ketten/ketteKompass.js"; import { SCHRITT_WORT } from "../ketten/wortlaut.js"; import { anzeigeTag } from "../../lib/dates.js";
const KETTE_BAND = Object.freeze({ freigabe: "Eine Kette wartet auf dein Ja", antwort: "Eine Kette wartet auf deine Aufgabe", zusage: "Der Ersatz hat noch nicht zugesagt", steht: "Eine Kette steht: Aufgabe blockiert", aufgabe_fehlt: "Eine Kette steht: ihre Aufgabe fehlt", fehler: "Ein Schritt einer Kette ging nicht", vorbei: "Eine Ersatz-Kette ist nicht geschlossen" });
