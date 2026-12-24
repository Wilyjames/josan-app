// ============================================================
//  JUMEAU-3 (24.12.2026) · zwilling:buero_kapazitaet_1224 — « DIE VERTRETUNG IST DA, IHRE KAPAZITÄT IST NICHT GEMESSEN » : MAINTENANT MESURÉE.
//  Le moteur du chapitre 11 (`kapazitaet` : la capacité se déduit des plages de travail) attendait des plages. Elles existent : la Bürozeit de chaque
//  personne (tagesbericht_personen.std_von/std_bis, sinon la Standardzeit de la maison, écran Leitwerk « Einstellungen »), lue par stammLesen().
//  Une plage = un jour ouvré, d'aujourd'hui (ce qu'il en reste) à l'échéance. Le congé de la Vertretung n'est pas dans cette lecture : la phrase le dit.
//  La durée d'une tâche n'est écrite nulle part : on dit les heures et le nombre de points, jamais « ça suffit ». Pas lu (la lecture est à la Leitung) : null.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { berlinTagPlus } from "../../../../lib/dates.js";
import { kapazitaet } from "../../szenario/arbeit11Tor.js";

export const BUERO_KAP_SCHALTER = "zwilling:buero_kapazitaet_1224";
export const bueroKapAn = (an = schalterAn) => { try { return an(BUERO_KAP_SCHALTER) === true; } catch { return false; } };

const liste = (v) => (Array.isArray(v) ? v : []);
const minuten = (t) => { const m = /^(\d{2}):(\d{2})/.exec(String(t || "")); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const paar = (von, bis) => { const a = minuten(von), b = minuten(bis); return a != null && b != null && b > a ? [a, b] : null; };
const TAGE_MAX = 60;

/** `zeit` : { stamm, istWerktag, standard: { von, bis }, heute, jetzt (minutes du jour) }. → { minuten, tag } : la Bürozeit des comptes présents du profil jusqu'à
 *  l'échéance (`tag` null) ; échéance déjà passée : celle du premier jour où il en reste, `tag` = ce jour. Pas lu, pas d'échéance : null. */
export function bueroZeitBis(antwort, profil, frist, zeit, weg = []) {
  const bis = String(frist || "").slice(0, 10); if (!zeit || !zeit.stamm || !Array.isArray(zeit.stamm.personen) || !/^\d{4}-\d{2}-\d{2}$/.test(bis)) return null;
  const p = liste(antwort && antwort.profile).find((x) => x.profil === profil), da = liste(p && p.konten).filter((k) => !weg.includes(k.id)), vorbei = bis < zeit.heute; let tag = null;
  const std = zeit.stamm.einstellungen && zeit.stamm.einstellungen.standardzeit, haus = paar(std && std.von, std && std.bis) || paar(zeit.standard.von, zeit.standard.bis), plagen = [];
  for (let d = zeit.heute, i = 0; (vorbei ? !plagen.length : d <= bis) && i < TAGE_MAX; d = berlinTagPlus(d, 1), i++) { if (!zeit.istWerktag(d)) continue;
    for (const k of da) { const e = zeit.stamm.personen.find((x) => x.profil_id === k.id), [von, z] = paar(e && e.std_von, e && e.std_bis) || haus, ab = i === 0 ? Math.max(von, zeit.jetzt) : von; if (z > ab) plagen.push({ profil, von: i * 1440 + ab, bis: i * 1440 + z }); }
    if (vorbei && plagen.length) tag = d; }
  const r = kapazitaet(plagen, { profile: [profil] }); return r && r[profil] != null ? { minuten: r[profil], tag } : null;
}
/** Combien de points ouverts ce profil porte déjà lui-même. */
export const eigenePunkte = (antwort, profil) => liste(antwort && antwort.offen).filter((f) => [...liste(f.profile), ...liste(f.inhaber)].includes(profil)).length;
const std = (min) => `${(Math.round(min / 6) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Std.`;
/** « 10 Std. Bürozeit bis zur Frist », « 8,5 Std. Bürozeit am Do 24.12. », « keine Bürozeit mehr bis zur Frist ». */
export const zeitText = (z, fristText) => (z.tag ? `${std(z.minuten)} Bürozeit am ${fristText(z.tag)}` : z.minuten ? `${std(z.minuten)} Bürozeit bis zur Frist` : "keine Bürozeit mehr bis zur Frist");

const lesenEcht = async () => {
  const [{ tagesberichtRepository }, { istWerktag }, { STANDARDZEIT }] = await Promise.all([import("../../../tagesbericht/repository.js"), import("../../../tagesbericht/ablauf.js"), import("../../../tagesbericht/konstanten.js")]);
  const stamm = await tagesberichtRepository.stammLesen(); if (!stamm || stamm.fehler || !Array.isArray(stamm.personen)) return null;
  const t = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" }).format(new Date());
  return { stamm, istWerktag, standard: STANDARDZEIT, heute: t.slice(0, 10), jetzt: minuten(t.slice(11)) };
};
/** La Bürozeit, une fois, quand l'écran s'ouvre ; clé éteinte, pas la Leitung, lecture tombée : null, et l'écran dit « nicht gemessen » comme avant. */
export function useBueroZeit(lesen = lesenEcht) {
  const an = bueroKapAn(), [zeit, setZeit] = useState(null);
  useEffect(() => { let lebt = true; if (an) lesen().then((z) => { if (lebt) setZeit(z); }, () => {}); return () => { lebt = false; }; }, [an, lesen]);
  return an ? zeit : null;
}
