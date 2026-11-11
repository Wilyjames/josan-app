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
