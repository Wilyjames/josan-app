// ============================================================
//  PLAN 1222 · REGLER — UNE FRIST POUR UN CLIENT (concept §4). L'app connait trois portées : Betrieb, Baustelle, profil. Pour un
//  client, on pose la MÊME Frist sur chacune de ses Baustellen, par la fonction existante (droits, Verlauf, relecture) : une ligne
//  de Verlauf par Baustelle. Une nouvelle Baustelle du client n'est donc pas comprise, et l'écran doit le dire (`hinweis`).
//  Clé fix:frist_kunde_1222 AN : une seule Frist, de portée « kunde » ; une nouvelle Baustelle est comprise (lib/fristKunde1222.js).
//  Arrêt au premier refus : ce qui est déjà posé est remis comme avant. Si même cela échoue, les reçus restants sont rendus.
// ============================================================
import { fristKundeAn } from "../../../../../lib/fristKunde1222.js";
import { kundenListe } from "./kundenListe.js";
import { reglerNurFuer } from "./katalog.js";
import { reglerUebernehmen, reglerZurueck } from "./schreiben.js";

const orte = (n) => (n === 1 ? "1 Baustelle" : `${n} Baustellen`);

/** La Frist, une fois par Baustelle du client. null : client inconnu, ou Frist sans portée Baustelle. */
export function reglerFuerKunde(katalog, regler, kunde) {
  const k = katalog && katalog._ && (kundenListe(katalog._.k.q) || []).find((x) => x.kunde === kunde);
  if (!k || !regler || regler.fest) return null;
  if (fristKundeAn()) {   // fix:frist_kunde_1222 : UNE Frist au nom du client ; une nouvelle Baustelle est comprise d'elle-même
    const r = reglerNurFuer(katalog, regler, { kunde });
    if (!r) return null;
    const eigen = k.baustellen.filter((b) => { const x = reglerNurFuer(katalog, regler, { projekt: b }); return x && x.frist.zeile; }).length;
    return { kunde, regler: [r], baustellen: k.baustellen, name: regler.name, satz: `Gilt für alle Baustellen von ${kunde}.`, grenzen: r.grenzen, form: r.form, heuteText: r.heute.text, darf: r.darf, fuerKunde: true,
      hinweis: `Eine neue Baustelle von ${kunde} ist automatisch dabei.${eigen ? ` ${orte(eigen)} ${eigen === 1 ? "hat" : "haben"} einen eigenen Wert. Der gilt dort weiter.` : ""}` };
  }
  const je = k.baustellen.map((projekt) => reglerNurFuer(katalog, regler, { projekt }));
  if (!je.length || je.some((r) => !r)) return null;
  const werte = [...new Set(je.map((r) => r.heute.text))];
  return { kunde, regler: je, baustellen: k.baustellen, name: regler.name, satz: `Gilt für ${orte(je.length)} von ${kunde}.`, grenzen: je[0].grenzen, form: je[0].form,
    heuteText: werte.length === 1 ? werte[0] : "je Baustelle verschieden", darf: je.find((r) => !r.darf.ja)?.darf || je[0].darf,
    hinweis: "Gezählt sind die Baustellen der gelesenen Wochen. Kommt eine neue dazu, stellst du sie extra ein." };
}

export async function kundeZurueck(belege, o = {}) {
  let quellen = o.quellen || {}; const rest = [...(belege || [])];
  while (rest.length) {
    const r = await reglerZurueck(rest.at(-1), { ...o, quellen });
    if (r.quellen) quellen = r.quellen;
    if (!r.ok) return { ok: false, text: `Bei ${orte(rest.length)} ging es nicht zurück. ${r.text}`, belege: rest, quellen };
    rest.pop();
  }
  return { ok: true, text: "Rückgängig gemacht. Auch das steht im Verlauf.", belege: [], quellen };
}

export async function kundeUebernehmen(gruppe, wert, o = {}) {
  if (!gruppe || !gruppe.regler.length) return { ok: false, text: "Zu diesem Kunden gibt es keine Baustelle.", belege: [] };
  if (!gruppe.darf.ja) return { ok: false, text: gruppe.darf.warum, belege: [] };
  let quellen = o.quellen || {}; const belege = [];
  for (const r of gruppe.regler) {
    if (r.heute.wert != null && Number(r.heute.wert) === Number(wert)) continue;   // là, cette valeur vaut déjà
    const e = await reglerUebernehmen(r, wert, { ...o, quellen });
    if (e.quellen) quellen = e.quellen;
    if (e.ok) { belege.push(e.beleg); continue; }
    const z = await kundeZurueck(belege, { ...o, quellen });
    return { ok: false, text: z.ok ? `${e.text} Es wurde nichts geändert.` : `${e.text} ${z.text}`, belege: z.belege, quellen: z.quellen };
  }
  return belege.length ? { ok: true, text: gruppe.fuerKunde ? `Übernommen für alle Baustellen von ${gruppe.kunde}. Es steht im Verlauf.` : `Übernommen für ${orte(belege.length)}. Es steht im Verlauf.`, belege, quellen } : { ok: false, text: "Das gilt schon.", belege, quellen };
}
