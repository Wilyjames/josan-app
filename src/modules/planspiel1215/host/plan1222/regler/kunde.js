// ============================================================
//  PLAN 1222 · REGLER — UNE FRIST POUR UN CLIENT (concept §4). L'app connait trois portées : Betrieb, Baustelle, profil. Pour un
//  client, on pose la MÊME Frist sur chacune de ses Baustellen, par la fonction existante (droits, Verlauf, relecture) : une ligne
//  de Verlauf par Baustelle. Une nouvelle Baustelle du client n'est donc pas comprise, et l'écran doit le dire (`hinweis`).
//  Arrêt au premier refus : ce qui est déjà posé est remis comme avant. Si même cela échoue, les reçus restants sont rendus.
// ============================================================
import { baustellenRegister } from "../../../../projekte/logic.js";
import { reglerNurFuer } from "./katalog.js";
import { reglerUebernehmen, reglerZurueck } from "./schreiben.js";

const OHNE = "— ohne Kunde —";
const txt = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const orte = (n) => (n === 1 ? "1 Baustelle" : `${n} Baustellen`);

/** Les clients et leurs Baustellen dans les semaines lues (toutes les graphies d'une Baustelle) ; null : pas lu. */
export function kundenListe(quellen = {}) {
  const weeks = quellen.leitstand && quellen.leitstand.weeks;
  if (!Array.isArray(weeks)) return null;
  return baustellenRegister({ weeks }).filter((g) => g.kunde && g.kunde !== OHNE)
    .map((g) => ({ kunde: g.kunde, baustellen: [...new Set(g.eintraege.flatMap((b) => b.namen).map(txt).filter((n) => n && n !== "—"))].sort((a, b) => a.localeCompare(b, "de")) }))
    .filter((k) => k.baustellen.length).sort((a, b) => a.kunde.localeCompare(b.kunde, "de"));
}

/** La Frist, une fois par Baustelle du client. null : client inconnu, ou Frist sans portée Baustelle. */
export function reglerFuerKunde(katalog, regler, kunde) {
  const k = katalog && katalog._ && (kundenListe(katalog._.k.q) || []).find((x) => x.kunde === kunde);
  if (!k || !regler || regler.fest) return null;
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
  return belege.length ? { ok: true, text: `Übernommen für ${orte(belege.length)}. Es steht im Verlauf.`, belege, quellen } : { ok: false, text: "Das gilt schon.", belege, quellen };
}
