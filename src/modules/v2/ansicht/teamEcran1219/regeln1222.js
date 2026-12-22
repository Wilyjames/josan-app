// D2 + D4 (RECETTE-60, R04, R40, R41) — la carte « Neue Baustelle » (app et ville) lit les disponibilités déclarées et le repos.
//  D2 · fix:neue_baustelle_verfuegbarkeit_1222 : `state:verf`, même lecture que la V2 (personenLesen.js) : « ja » = libre,
//       « nein » = pas libre, vide = « Verfügbarkeit offen » (jamais un faux « frei ») ; source non lue = « nicht gelesen ».
//  D4 · fix:neue_baustelle_ruhe_1222 : 11 Std. entre deux Schichten. La carte ne connaît pas l'heure du nouveau chantier, seulement
//       les Std. par jour : le jour est libre si ces heures tiennent DANS le jour, après le repos de la Schicht d'avant et avant
//       celui de la suivante. Sinon la raison dit la plage qui reste.
//  Deux clés AUS par défaut : le calcul d'hier. PUR : rien n'est écrit, aucune paie, l'identité est le maId.
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { schichtenAusWochen } from "../../personal/lesen/wocheLesen.js";
import { berlinTeile, plusTage, schichtSegment, tagSegment } from "../../kern/zeit.js";

/** = ARBZG_MINUTEN.ruhe et RUHE_STANDARD du moteur (banc : égalité) ; recopié pour ne pas charger le moteur avec la carte. */
export const RUHE_STANDARD = 660;
export const VERF_SCHALTER = "fix:neue_baustelle_verfuegbarkeit_1222";
export const RUHE_SCHALTER = "fix:neue_baustelle_ruhe_1222";
export const REGEL_TEXT = Object.freeze({ NICHT_VERFUEGBAR: "nicht verfügbar", OFFEN: "Verfügbarkeit offen", NICHT_GELESEN: "Verfügbarkeit nicht gelesen" });
const an1 = (an, k) => { try { return (an || schalterAn)(k) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v)).trim();
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Le lecteur des disponibilités : (id, iso) → null (« ja ») | la raison. */
function verfPruefer(verf) {
  if (!objekt(verf)) return () => REGEL_TEXT.NICHT_GELESEN;
  return (id, iso) => {
    const v = objekt(verf[id]) ? txt(verf[id][iso]) : "";
    return v === "ja" ? null : v === "nein" ? REGEL_TEXT.NICHT_VERFUEGBAR : REGEL_TEXT.OFFEN;
  };
}

/** Les Schichten tenues, par maId : segments d'heure de Berlin ; `ohneZeit` : les jours à l'heure illisible. */
function dienste(weeks) {
  const je = new Map(), ohneZeit = new Map();
  const dazu = (m, id, x) => { if (!m.has(id)) m.set(id, []); m.get(id).push(x); };
  for (const s of schichtenAusWochen(weeks)) {
    if (s.storniert) continue;
    let seg = null;
    try { seg = schichtSegment(s.datum, s.von, s.bis); } catch { seg = null; }
    for (const p of s.personen) if (p.maId) { if (seg) dazu(je, p.maId, seg); else dazu(ohneZeit, p.maId, s.datum); }
  }
  return { je, ohneZeit };
}

/** La plage du jour qui respecte 11 Std. de repos de chaque côté : { von, bis, eng } en minutes ; bis <= von = rien. */
export function ruhePlage(segmente, iso) {
  const t = tagSegment(iso);
  let von = t.von, bis = t.bis;
  for (const s of segmente || []) {
    if (s.von < t.von) von = Math.max(von, s.bis + RUHE_STANDARD);
    else if (s.von >= t.bis) bis = Math.min(bis, s.von - RUHE_STANDARD);
  }
  return { von, bis, eng: von > t.von || bis < t.bis, ende: t.bis };
}
const uhr = (m, ende) => (m === ende ? "24:00" : berlinTeile(m).uhr);
const plageText = (p) => `${uhr(p.von, p.ende)}–${uhr(p.bis, p.ende)} Uhr`;

/**
 * Ce que les deux clés ajoutent à l'appel du moteur ; {} quand les deux sont AUS.
 * @param o.tagDe, o.nennen   les mots du moteur, passés par modell.js (seul importeur admis)
 * @returns {{ weitere?: (id, iso) => string|null, quellenDazu?: object, ungelesen?: string|null, texteDazu?: string[] }}
 */
export function regeln1222(stand, { an, team, akteur, tage, stundenJeTag, montage, tagDe, nennen }) {
  const mitVerf = an1(an, VERF_SCHALTER), mitRuhe = an1(an, RUHE_SCHALTER);
  if (!mitVerf && !mitRuhe) return {};
  const quellenDazu = {}, texteDazu = [], prueft = [];
  let ungelesen = null;
  if (mitRuhe && Array.isArray(stand.weeks)) {
    const d = dienste(stand.weeks);
    const noetig = (Number(stundenJeTag) > 0 ? Number(stundenJeTag) : 8) * 60;
    prueft.push((id, iso) => {
      const p = ruhePlage(d.je.get(id), iso);
      if (p.bis - p.von >= noetig) return null;
      return p.bis <= p.von ? "wegen 11 Std. Ruhe nicht möglich" : `wegen 11 Std. Ruhe nur ${plageText(p)} möglich`;
    });
    for (const iso of tage) for (const p of team) {
      const r = ruhePlage(d.je.get(p.id), iso);
      if (r.eng && r.bis - r.von >= noetig) texteDazu.push(`Ruhe, ${tagDe(iso)}: ${nennen(p, akteur)} nur ${plageText(r)}.`);
      if ([-1, 1].some((n) => (d.ohneZeit.get(p.id) || []).includes(plusTage(iso, n)))) texteDazu.push(`Ruhe, ${tagDe(iso)}: ${nennen(p, akteur)} nicht geprüft, Uhrzeit der Nachbarschicht fehlt.`);
    }
    const gelesen = (iso) => montage.some((mo) => mo && iso >= mo && iso <= plusTage(mo, 6));
    if (team.length && tage.length) {
      if (!gelesen(plusTage(tage[0], -1))) texteDazu.push(`Ruhe am ${tagDe(tage[0])}: Woche davor nicht gelesen, nicht geprüft.`);
      if (!gelesen(plusTage(tage[tage.length - 1], 1))) texteDazu.push(`Ruhe am ${tagDe(tage[tage.length - 1])}: Woche danach nicht gelesen, nicht geprüft.`);
    }
  }
  if (mitVerf) {
    const gelesen = objekt(stand.verf);
    quellenDazu["Verfügbarkeit"] = gelesen ? "gelesen" : "nicht gelesen";
    if (!gelesen) ungelesen = "Verfügbarkeit";
    prueft.push(verfPruefer(stand.verf));
  }
  return { quellenDazu, texteDazu, ungelesen,
    weitere: (id, iso) => { const r = prueft.map((f) => f(id, iso)).filter(Boolean); return r.find((x) => x === REGEL_TEXT.NICHT_VERFUEGBAR) || r[0] || null; } };
}
