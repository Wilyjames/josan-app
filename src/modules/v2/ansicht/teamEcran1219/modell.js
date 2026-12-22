// ============================================================
//  K-TEAM-ECRAN (compte 3, 19.12.2026) · modell.js — LA CARTE « NEUE BAUSTELLE » SUR LE PLAN RÉEL (concept 7.7, 7.8 ;
//  recette R40-R43). PUR : l'état déjà chargé (appStand) entre, un modèle d'affichage sort ; rien n'est écrit, le plan
//  réel ne change pas (R41). Les calculs sont ceux du moteur K-R40 (teamUnterkunft1219), passé par SA porte.
//   · Équipe : choisie dans les Stammdaten lues (sd.mitarbeiter) ; non lues → « nicht gelesen », aucune équipe possible.
//   · Absences : appStand.antraege + le juge SANS PAIE (anschluss/juges/richter.js RICHTER_OHNE_LOHN.abwesenheitAm), SEULEMENT
//     si le profil a le droit Anträge ; sinon « nicht gelesen » (jamais un faux « frei », jamais un motif).
//   · Jours déjà tenus : tirés des semaines lues (perDay.maId sur un jour avec Uhrzeit) ; semaines non lues → « nicht gelesen ».
//   · Logement : appStand.unterkuenfte (déposé par zusatz.js), SEULEMENT avec le droit Unterkunft ; sinon « nicht gelesen ».
//   · Date négociable : une colonne par jour de la semaine lue ; date imposée : le jour choisi (et les suivants si plusieurs
//     jours indissociables). Les nuits : du premier jour commun trouvé (sinon du premier jour) pour `tageNoetig` nuits.
//   · Prix : décision du Chef (D3) absente → « Preis je Nacht: nicht festgelegt » ; aucun € n'est jamais calculé ici.
// ============================================================
import { teamUnterkunftPruefen } from "../../teamUnterkunft1219/pruefen.js";
import { nennen, istMitarbeiter } from "../../teamUnterkunft1219/namen.js";
import { tagDe, tageVonBis } from "../../teamUnterkunft1219/teamZeitraum.js";
import { NACHT_TEXT } from "../../teamUnterkunft1219/naechteJePerson.js";
import { plusTage, istIsoTag, tagVon } from "../../kern/zeit.js";
import { RICHTER_OHNE_LOHN } from "../../anschluss/juges/richter.js";
import { teamEcranAn } from "./schalter.js"; import { regeln1222 } from "./regeln1222.js";   // D2 + D4 : deux clés fix:neue_baustelle_*_1222, AUS par défaut

export const PREIS_TEXT = "Preis je Nacht: nicht festgelegt";
export const MAX_TAGE_NOETIG = 7;
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => Array.isArray(x);
const TAGESZEILE = /^(Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\.\d{4}: /;   // le premier manque de chaque jour est dans le tableau

/** Le lundi (jour civil de Berlin) d'une semaine de l'app ; "" si illisible. */
export function wocheMontag(w) {
  const t = w && w.monday ? Date.parse(w.monday) : NaN;
  return Number.isFinite(t) ? tagVon(Math.floor(t / 60000)) : "";
}
/** { [maId]: [iso] } : les jours où chaque personne tient déjà une Schicht (jour avec Uhrzeit) ; null si les semaines ne sont pas lues. */
export function eingeplantAusWochen(weeks) {
  if (!liste(weeks)) return null;
  const out = {};
  for (const w of weeks) {
    const mo = wocheMontag(w);
    if (!mo) continue;
    for (const b of (w && liste(w.blocks) ? w.blocks : [])) for (const p of (b && liste(b.pers) ? b.pers : []))
      (liste(p && p.perDay) ? p.perDay : []).forEach((z, i) => {
        const id = txt(z && z.maId);
        if (!id || !txt(b.days && b.days[i] && b.days[i].uhrzeit)) return;
        const iso = plusTage(mo, i);
        (out[id] = out[id] || []).includes(iso) || out[id].push(iso);
      });
  }
  return out;
}

/**
 * @param stand   l'état déposé (appStand)
 * @param o.auswahl     [maId] l'équipe choisie
 * @param o.festTag     iso : date imposée ; absent → date négociable (chaque jour de la semaine lue)
 * @param o.tageNoetig  jours indissociables (1…7)
 * @param o.stundenJeTag Std. par personne et par jour
 * @param o.L           le lecteur (sicht.js) : profil et droits
 * @param o.an          lecteur de clé (banc) ; absent → la carte de l'app
 * @returns null (porte fermée, ou profil sans droit Plan, ou Mitarbeiter : pas de Planspiel) | le modèle
 */
export function teamEcranModell(stand, { auswahl = [], festTag = null, tageNoetig = 1, stundenJeTag = 8, L = null, an } = {}) {
  if (!teamEcranAn(an)) return null;   // la clé de l'écran d'abord (et echte_daten) ; la porte du moteur ensuite
  const akteur = { drole: L && L.profil };
  if (!L || !L.darf || L.darf.plan !== true || istMitarbeiter(akteur)) return null;
  const s = stand && typeof stand === "object" ? stand : {};
  const w = s.week || (liste(s.weeks) ? s.weeks[0] : null);
  const montag = wocheMontag(w);
  const ma = s.sd && liste(s.sd.mitarbeiter) ? s.sd.mitarbeiter.filter((m) => m && txt(m.id)) : null;
  const gewaehlt = new Set((liste(auswahl) ? auswahl : []).map(txt));
  const team = ma ? ma.filter((m) => gewaehlt.has(txt(m.id))).map((m) => ({ id: txt(m.id), name: txt(m.name) })) : [];
  const noetig = Math.min(MAX_TAGE_NOETIG, Math.max(1, Math.trunc(Number(tageNoetig)) || 1));
  const fest = istIsoTag(txt(festTag)) ? txt(festTag) : null;
  const von = fest || montag;
  const bis = fest ? plusTage(fest, noetig - 1) : montag ? plusTage(montag, 6) : "";
  const antraege = L.darf.antraege === true && liste(s.antraege) ? s.antraege : null;
  const unterkuenfte = L.darf.unterkunft === true && liste(s.unterkuenfte) ? s.unterkuenfte : null;
  const basis = { team, von, bis, tageNoetig: noetig, stundenJeTag, akteur, eingeplant: eingeplantAusWochen(s.weeks),
    ...(antraege ? { antraege, abwesenheitAm: RICHTER_OHNE_LOHN.abwesenheitAm } : {}),
    ...regeln1222(s, { an, team, akteur, tage: tageVonBis(von, bis), stundenJeTag, montage: liste(s.weeks) ? s.weeks.map(wocheMontag) : [], tagDe, nennen }) };
  const erst = teamUnterkunftPruefen({ ...basis, unterkuenfte }, { an });
  if (!erst) return null;
  const zeitraum = erst.zeitraum;
  const anreise = (zeitraum.fenster[0] && zeitraum.fenster[0].von) || von;
  const unterkunft = istIsoTag(anreise) ? teamUnterkunftPruefen({ ...basis, unterkuenfte, anreise, abreise: plusTage(anreise, noetig) }, { an }).unterkunft : erst.unterkunft;
  const naechte = unterkunft.naechte.map((iso) => {
    const z = unterkunft.personen.map((p) => (p.zellen.find((c) => c.iso === iso) || {}).stand);
    return { iso, tag: tagDe(iso), soll: unterkunft.personen.length,
      nachgewiesen: unterkunft.quelle === "gelesen" ? z.filter((x) => x === NACHT_TEXT.NACHGEWIESEN).length : null };
  });
  return Object.freeze({
    montag, wocheText: montag ? `${tagDe(montag)} – ${tagDe(plusTage(montag, 6))}` : null,
    tageDerWoche: montag ? Array.from({ length: 7 }, (_, i) => ({ iso: plusTage(montag, i), tag: tagDe(plusTage(montag, i)) })) : [],
    stammdaten: ma ? "gelesen" : "nicht gelesen",
    wahl: (ma || []).map((m) => ({ id: txt(m.id), wer: nennen({ id: m.id, name: m.name }, akteur), gewaehlt: gewaehlt.has(txt(m.id)) })),
    fest, tageNoetig: noetig, stundenJeTag: Number.isFinite(Number(stundenJeTag)) && Number(stundenJeTag) > 0 ? Number(stundenJeTag) : 8,
    quellen: { Stammdaten: ma ? "gelesen" : "nicht gelesen", ...zeitraum.quellen, "Unterkünfte": unterkunft.quelle },
    zeitraum, unterkunft, naechte, anreise,
    preis: PREIS_TEXT,
    texte: [...zeitraum.texte.filter((t) => !TAGESZEILE.test(t)), ...unterkunft.texte.map((t) => (t === NACHT_TEXT.PREIS_NICHT_GEMESSEN ? PREIS_TEXT : t))],
  });
}
