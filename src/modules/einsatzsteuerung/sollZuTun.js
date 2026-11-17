// ============================================================
//  M1.ba-02 (audit métier, 11.11.2026) · F-BA02-01 — LA SOLLBESETZUNG
//  MANQUANTE ENTRE DANS « ZU TUN ».
//
//  Wortlaut 374/375 : une fonction requise qui manque rend la Schicht
//  incomplète. Le Wochenplan le dit en rouge ; le Planungsassistent, qui ne
//  lisait que les lignes posées sans nom (`offenePosten`), disait « nichts
//  offen ». Cette lecture-ci reprend LA règle qui colore la Schicht
//  (`schichtLuecken`, code « soll ») : les deux écrans ne peuvent plus se
//  contredire. Pure, sans écriture, sans réseau.
// ============================================================
import { schichtLuecken } from "../../lib/schichtVollstaendig.js";
import { schalterAn } from "../../data/backendFlag.js";   // T44 P44 : la clé de « Zu tun », AUS
import { clean } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";

/** Les manques de Sollbesetzung de la semaine :
 *  `[{ bi, d, datum, baustelle, funktion, fehlt }]`, triés par jour puis Kasten. */
export function sollLueckenDerWoche(week) {
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  for (let d = 0; d < 7; d++) {
    week.blocks.forEach((b, bi) => {
      if (!b) return;
      for (const l of schichtLuecken(b, d)) {
        if (l.code !== "soll") continue;
        const datum = week.monday ? isoDay(dayDate(week.monday, d)) || null : null;
        out.push({ bi, d, datum, funktion: l.funktion, fehlt: l.fehlt,
          baustelle: clean((b.titles && b.titles[d]) || "") || clean((b.titles || []).find(Boolean) || "") });
      }
    });
  }
  return out;
}

// ============================================================
//  M1.ba-02 · F-BA02-02 (11.11.2026) — LA SCHICHT REFUSÉE ENTRE DANS
//  « ZU TUN », AVEC SON REMPLAÇANT À PROPOSER.
//
//  Geste du terrain (Wortlaut 09.08, l. 2590–2613 et 2757) : « MA-03 refuse
//  uniquement cette Schicht … Einsatzleitung est informée » puis
//  « Einsatzleitung choisit un remplaçant ». La Dispo était informée (Team,
//  Bestätigungen) ; mais le Planungsassistent disait « nichts offen » et
//  n'offrait aucun remplaçant. La Schicht refusée devient ici un point du
//  même genre qu'un conflit de la porte (ZU_TUN.TUER) : l'écran lui offre
//  « Ersatz vorschlagen » puis « Ersetzen », qui écrit en « abgerechnet als »
//  (Wortlaut 378, la porte de l'hôte). `statusVon` est celui du hook de
//  confirmation (`useBestaetigung(week).statusVon`) ; sans lui, rien ne change.
// ============================================================
const ZU_TUN_TUER = "tuer";   // = ZU_TUN.TUER (lib/planung/wochenVorschlag.js)

/** Les Schichten refusées de la semaine, comme points « Zu tun » à remplacer. */
// ------------------------------------------------------------
//  T44 · 41 P44 (ordre M3 ldwa, 16.11) — L'INTERRUPTEUR DE « ZU TUN ».
//  L'hôte (App.jsx:11322) passe enfin `statusVon` au PlanungsPanel : « Zu tun »
//  compte alors AUSSI les Schichten refusées de la semaine. C'est un
//  comportement neuf — l'écran dit un nombre différent — donc il passe derrière
//  une clé, livrée AUS. À AUS, la fonction rend la liste vide : exactement ce
//  qu'elle rend aujourd'hui, puisque personne ne lui passait `statusVon`.
//  Une lecture de carte qui échoue vaut AUS.
//  Fiche : docs/schalter/planung-zutun-abgelehnt.md
// ------------------------------------------------------------
export const P44_ABGELEHNT_SCHALTER = "planung:zutun_abgelehnt";
export function p44AbgelehntAn() { try { return schalterAn(P44_ABGELEHNT_SCHALTER) === true; } catch { return false; } }

export function abgelehnteDerWoche(week, statusVon, t = (x) => x) {
  if (!p44AbgelehntAn()) return [];   //  AUS : la liste vide d'aujourd'hui, au bit près
  const out = [];
  if (!week || !Array.isArray(week.blocks) || typeof statusVon !== "function") return out;
  week.blocks.forEach((b, bi) => {
    if (!b) return;
    (b.pers || []).forEach((p, pi) => {
      for (let d = 0; d < 7; d++) {
        const z = (p && p.perDay && p.perDay[d]) || {};
        const name = clean(z.abgerechnet) || clean(z.gemeldet);
        if (!name) continue;
        const s = (() => { try { return statusVon({ id: `${week.tag}_${bi}_${d}_${pi}` }); } catch { return null; } })();
        if (!s || s.st !== "abgelehnt") continue;
        const grund = clean(s.grund || "");
        out.push({ art: ZU_TUN_TUER, abgelehnt: true, bi, pi, d,
          datum: week.monday ? isoDay(dayDate(week.monday, d)) || null : null,
          name, funktion: clean(z.funktion), baustelle: clean((b.titles && b.titles[d]) || "") || clean((b.titles || []).find(Boolean) || ""),
          grund: t("abgelehnt") + (grund ? ` — „${grund}“` : "") });
      }
    });
  });
  return out;
}
