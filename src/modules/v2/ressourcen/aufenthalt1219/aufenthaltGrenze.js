// ============================================================
//  V2 · RESSOURCEN · aufenthaltGrenze.js (I166e, compte 2, 19.12.2026) — H2 / R07 : LA LIMITE DU SÉJOUR DITE À L'ÉCRAN.
//  Le chemin réel (anschluss/gesamtEcht.js weltAusLesung) juge un lit par Schicht : `naechte = [jour de la Schicht]`, sur la
//  SEULE semaine lue. Un séjour enregistré (Belegung { von, bis } d'un membre de l'équipe, dans une maison active de la
//  Baustelle) qui dépasse cette semaine n'était jamais signalé : 90 nuits demandées, 7 jugées, rien ne le disait (R33-ECHT.md).
//  Ici : la part du séjour HORS de la semaine lue, en Personennächte, jamais un prix (aucun montant n'est lu ni calculé).
//  Règle de la maison (ressourcen/betten.js, unterkunft/logic.js `deckt`) : une Belegung couvre chaque nuit de `von` à `bis`
//  INCLUS ; sans `bis`, le séjour est ouvert (« ohne Abreisedatum ») et rien n'est estimé.
//  PUR : aucune horloge, aucun import hors de la V2 ; aucun nom, motif ou ville dans le texte.
// ============================================================
import { plusTage, istIsoTag } from "../../kern/index.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const liste = (x) => (Array.isArray(x) ? x : []);
const tag10 = (v) => txt(v).slice(0, 10);
const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };
const hausAktiv = (u) => !!u && !u.geloescht && !/beendet|gekündigt|inaktiv/i.test(String(u.status || "Aktiv"));
const gueltig = (b) => !!b && b.geloescht !== true && b.storniert !== true && b.zurueckgenommen !== true;

/** Nombre de nuits de `von` à `bis` inclus (0 si l'ordre est faux). */
export function naechteZwischen(von, bis) {
  if (!istIsoTag(von) || !istIsoTag(bis) || bis < von) return 0;
  let n = 0;
  for (let t = von; t <= bis && n < 4000; t = plusTage(t, 1)) n += 1;
  return n;
}

/**
 * La limite du séjour pour UNE Schicht.
 * @param o.haeuser     les maisons lues (state:unterkunft) — null = non lues → null
 * @param o.baustelle   la Baustelle de la Schicht
 * @param o.personIds   les membres de l'équipe (ids du plan = maId des Belegungen)
 * @param o.tag         le jour de la Schicht (ISO)
 * @param o.von, o.bis  la semaine lue (ISO, incluses)
 * → null (aucun séjour, ou séjour entièrement dans la semaine) | { naechte, geprueft, offen, offenOhneEnde, text }
 */
export function aufenthaltGrenze({ haeuser = null, baustelle = "", personIds = [], tag = "", von = "", bis = "" } = {}) {
  if (!Array.isArray(haeuser) || !istIsoTag(tag) || !istIsoTag(von) || !istIsoTag(bis)) return null;
  const ids = new Set(liste(personIds).map(txt).filter(Boolean));
  if (!ids.size) return null;
  const stays = [];
  for (const u of haeuser) {
    if (!hausAktiv(u) || !txt(u.baustelle) || !gleich(u.baustelle, baustelle)) continue;
    for (const b of liste(u.belegungen)) {
      if (!gueltig(b) || !ids.has(txt(b.maId))) continue;
      const a = tag10(b.von), e = tag10(b.bis);
      if (!istIsoTag(a) || a > tag || (e && (!istIsoTag(e) || e < tag))) continue;   // ne couvre pas la nuit de la Schicht
      stays.push({ a, e: e || "" });
    }
  }
  const draussen = stays.filter((s) => s.a < von || !s.e || s.e > bis);
  if (!draussen.length) return null;
  let naechte = 0, geprueft = 0, offen = 0, offenOhneEnde = 0;
  for (const s of draussen) {
    const innenVon = s.a < von ? von : s.a;
    const innenBis = !s.e || s.e > bis ? bis : s.e;
    const drin = naechteZwischen(innenVon, innenBis);
    geprueft += drin;
    if (!s.e) { offenOhneEnde += 1; continue; }
    const n = naechteZwischen(s.a, s.e);
    naechte += n; offen += n - drin;
  }
  const teile = [];
  if (naechte) teile.push(`${naechte} Personennächte erfasst, ${geprueft} in der gelesenen Woche ${datum(von)}–${datum(bis)} geprüft, ${offen} nicht geprüft`);
  if (offenOhneEnde) teile.push(`${offenOhneEnde} ${offenOhneEnde === 1 ? "Aufenthalt" : "Aufenthalte"} ohne Abreisedatum: nur die gelesene Woche ${datum(von)}–${datum(bis)} geprüft`);
  return Object.freeze({ naechte, geprueft, offen, offenOhneEnde,
    text: `Aufenthalt über die gelesene Woche hinaus — ${teile.join(" · ")}. Kein Preis berechnet.` });
}
