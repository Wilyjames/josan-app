// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/modell.js — tout le plan B en un appel, pour un état et un profil. PUR.
//  quellen : { katalog: zeilen|null, vertretungen, autonomie, karte, ziele, arbeit, vertretungsplan, stamm, namen, namenErlaubt,
//              darfPlan, regelkreise, hebel } — chacune absente → « nicht gelesen ». `spiel.abwesend` : profils joués absents (copie).
// ============================================================
import { PROFILE, liste } from "./daten.js";
import { moduleNachDomaene } from "./module.js";
import { vertretungStand, mitAbwesenheit, lastJeProfil, uebergang, autonomieNach, zeileFiche } from "./zeilen.js";
import { profilKreise, meinZwilling } from "./kreise.js";
import { funktionenHeute } from "./funktionen.js";
import { mechanismen } from "./mechanismen.js";
import { massnahmenVon, ergaenzen, regelkreisVon, fremdeZahl } from "./regelkreis.js";
import { schirmStand, faelleMit } from "./schirme.js";

export function profileModell({ stand = null, quellen = {}, profil = null, heute = "", spiel = null } = {}) {
  const q = quellen || {}, zeilen = Array.isArray(q.katalog) ? q.katalog : null;
  const echt = vertretungStand(q.vertretungen), gespielt = spiel && Array.isArray(spiel.abwesend) && echt
    ? spiel.abwesend.filter((p) => PROFILE.includes(p)).reduce((s, p) => mitAbwesenheit(s, p, true), echt) : echt;
  const autonomie = autonomieNach(q.autonomie), nach = zeilen ? new Map(liste(zeilen).map((z) => [z.id, z])) : null;
  const last = lastJeProfil(zeilen, gespielt);
  const schirm = q.schirme ? schirmStand(q.schirme, heute) : null;
  const kreise = profilKreise({ stand, schirm, faelle: q.faelle || {}, ziele: q.ziele || {}, regelkreise: q.regelkreise || {}, hebel: q.hebel || {}, katalog: nach, autonomie });
  const arbeit = q.arbeit && q.arbeit[profil], mein = meinZwilling({ profil, kreise, arbeit, last }), faelle = faelleMit(q.faelle && Array.isArray(q.faelle[profil]) ? q.faelle[profil] : null, schirm, profil);
  if (mein) {   // la boucle dessinée du profil : ses mesures (son compte seulement), ce qui la frappe, ce qu'elle attend des autres
    mein.massnahmen = massnahmenVon({ profil, aktionen: arbeit && arbeit.gelesen ? arbeit.aktionen : null, faelle, stand, definition: q.regelkreise && q.regelkreise[profil], hebel: q.hebel && q.hebel[profil], zelle: q.zelle, person: q.person, heute });
    mein.fremd = fremdeZahl({ profil, aktionen: arbeit && arbeit.aktionen, faelle, definition: q.regelkreise && q.regelkreise[profil] });
    if (mein.massnahmen && q.zielFuer) mein.massnahmen = mein.massnahmen.map((x) => ({ ...x, ziel: q.zielFuer(x.regel, profil) }));
    mein.massnahmen = ergaenzen(mein.massnahmen, { profil, befunde: mein.kreis.befunde, ziele: mein.kreis.ziele, definition: q.regelkreise && q.regelkreise[profil], hebel: q.hebel && q.hebel[profil], fenster: (mein.kreis.module.find((x) => x.ansicht) || {}).ansicht || null });
    mein.regelkreis = regelkreisVon({ kreis: mein.kreis, massnahmen: mein.massnahmen, faelle, stand, kreise, schirm });
  }
  return { heute, profil, schirm, zeilen, last, kreise, spielt: gespielt !== echt,
    mein,
    funktionen: funktionenHeute({ plan: q.vertretungsplan, stamm: q.stamm, heute, namen: q.namen, namenErlaubt: q.namenErlaubt === true, darfLesen: q.darfPlan !== false }),
    module: moduleNachDomaene(zeilen), wege: mechanismen(q.karte), uebergang: gespielt !== echt ? uebergang(zeilen, echt, gespielt) : [],
    zeile: (id) => zeileFiche(nach && nach.get(id), { stand: gespielt, autonomie }) };
}
