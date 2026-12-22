// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — CE QU'ON SAIT D'UN VORGANG SUR SON ÉTAPE (audit AU-5.13, AU-5.14). PUR.
//  Remplaçant, délai prévu et observé, prochaine relance. Pas lu = « Nicht gelesen », jamais « keine ».
// ============================================================
import { datumText, tageText } from "./worte.js";
import { tagVon } from "./zeit.js";

const UHR = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const wann = (iso, heute) => { const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return null; const t = tagVon(iso); return `${t === heute ? "heute" : `am ${datumText(t)}`} um ${UHR.format(d)} Uhr`; };

export function vertretungText(t) {
  if (!t || !t.key || t.vertretung == null) return "Nicht gelesen";
  return t.vertretung ? (t.besetzt === false ? "Eingetragen, heute auch nicht da" : "Eingetragen") : "Keine eingetragen";
}

/** Prévu (la copie du dossier, sinon le modèle) et observé (netz_messung, médiane en jours ouvrés). */
export function dauerText(p, fristen) {
  const s = p.schritte.find((x) => x.nr === p.schritt.nr) || {}, f = p.modell.ablauf ? fristen.je.get(`${p.modell.ablauf}#${p.modell.nr}`) || null : null;
  const soll = s.fristWerktage ?? (f ? f.erklaert : null);
  return `${soll == null ? "Nicht hinterlegt" : soll === 0 ? "Am selben Tag" : tageText(soll)}, ${f && f.gemessen != null ? `gemessen ${tageText(f.gemessen)}` : "noch nicht gemessen"}`;
}

/** La relance de cette étape par le Zwilling : annoncée, faite aujourd'hui, aucune ; et à qui elle va. */
export function erinnerungText(p, zwilling, heute) {
  if (!zwilling || !zwilling.jetzt) return "Nicht gelesen";
  const passt = (a) => a.aktion === "erinnern" && a.ablauf === p.ablauf && a.nr === p.schritt.nr;
  const vor = zwilling.jetzt.find(passt), da = (zwilling.heute || []).find(passt), an = `an ${p.traeger.name}`;
  if (vor) return `${an.charAt(0).toUpperCase()}${an.slice(1)}, ${wann(vor.am, heute) || "Zeitpunkt nicht gelesen"}`;
  return da ? `Heute schon erinnert, ${wann(da.am, heute)}; keine weitere geplant` : "Keine geplant";
}

/** Les lignes en plus de la fiche. `m` = le modèle de ablaeufeLesen. */
export function vorgangWerte(p, m) {
  return [["Vertretung", vertretungText(p.traeger)], ["Dauer des Schritts", dauerText(p, m.fristen)], ...(p.motive.length ? [["Nächste Erinnerung", erinnerungText(p, m.kopf.zwilling, m.heute)]] : [])];
}
