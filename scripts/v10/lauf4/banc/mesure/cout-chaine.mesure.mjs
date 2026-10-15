// ============================================================
//  LAUF 4 · INSTRUMENT DE MESURE — LE COUT D UNE CHAINE DE GESTES.
//
//  Il n ASSERTE RIEN. Il mesure, pour chacune des six chaines que
//  `src/__tests__/lauf4/m4-avis-les-six.test.js` rejoue, ce que cette chaine
//  coute : sa longueur, sa duree, le cout par geste, le geste median et le plus
//  cher, et le nombre de clefs du monde a la fin. C est l instrument qui a
//  nomme la cause de la non-terminaison de la suite du LAUF 4 le 15.10.2026.
//
//  POURQUOI IL NE S APPELLE PAS `*.test.js` ET NE VIT PAS DANS `src/__tests__/`.
//  Parce qu il mesure une suite dont il ferait autrement PARTIE : pose en banc,
//  il s ajouterait aux 105 fichiers et paierait une deuxieme fois le cout qu il
//  est charge de mesurer. Il porte donc un nom qu aucun `include` de vitest ne
//  ramasse, et il a sa propre configuration.
//
//  Commande (elle ne joue QUE ce fichier) :
//    TZ=Europe/Berlin MESURE_SORTIE=<fichier.jsonl>
//      npx vitest run --config scripts/v10/lauf4/banc/mesure/konfig-mesure.mjs
//  Une seule chaine : `MESURE_SEUL=2026-12-06`.
// ============================================================
import { describe, it, beforeAll, afterAll, vi } from "vitest";
import { readdirSync, readFileSync, appendFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { tagSpielen, ordnen, schnappschussLesen } from "../spieler.mjs";
import { RACINE } from "../../geste-schema.mjs";
const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const SORTIE = process.env.MESURE_SORTIE;
const dire = (o) => { if (SORTIE) appendFileSync(SORTIE, JSON.stringify(o) + "\n"); };
const SIX = [
  "2026-11-26|einsatzleiter|durchfuehrung-feststellen|M05-B01-1300#v3",
  "2026-11-28|lnb|passage|lnPostfachRepository.kwOeffnen#kontrolle",
  "2026-11-28|lnb|passage|lnPostfachRepository.erwartungZuruecknehmen#kontrolle",
  "2026-11-30|gf|passage|verwaltungRepository.urlaubStornieren#kontrolle",
  "2026-12-06|master|t8-9-monat-schliessen|2026-11#v3",
  "2026-12-06|master|t8-9-monat-oeffnen|2026-11#v3",
].filter((id) => !process.env.MESURE_SEUL || id.includes(process.env.MESURE_SEUL));
function veilleDeLaCampagne(tag) {
  const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1);
  const veille = d.toISOString().slice(0, 10);
  if (existsSync(join(LAUF4, `SCHNAPPSCHUSS-BANC-${veille}.json`))) return null;
  const jours = readdirSync(LAUF4).map((f) => /^SCHNAPPSCHUSS-BANC-(\d{4}-\d{2}-\d{2})\.json$/.exec(f))
    .filter(Boolean).map((m) => m[1]).filter((j) => j < tag).sort();
  const dernier = jours[jours.length - 1];
  return dernier ? join(LAUF4, `SCHNAPPSCHUSS-BANC-${dernier}.json`) : null;
}
const jourEntier = (tag) => readdirSync(join(LAUF4, "drehbuch"))
  .filter((f) => f.startsWith(`${tag}.`) && f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(LAUF4, "drehbuch", f), "utf8")).gesten || []);
beforeAll(() => { vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); });
describe("coût de chaque chaîne", () => {
  for (const id of SIX) {
    const tag = id.split("|")[0];
    it(`${tag} — ${id.split("|").slice(2).join("|")}`, async () => {
      const tous = ordnen(jourEntier(tag).filter((g) => g.tag === tag));
      const i = tous.findIndex((g) => g.id === id);
      const start = veilleDeLaCampagne(tag);
      const t0 = performance.now();
      const r = await tagSpielen({ tag, aus: LAUF4, schreiben: false,
        ...(start ? { start: schnappschussLesen(start).zustand } : {}),
        gesten: tous.slice(0, i + 1) });
      const ms = Math.round(performance.now() - t0);
      const d = r.zeilen.map((z) => z.dauer_ms || 0);
      const somme = d.reduce((a, b) => a + b, 0);
      const trie = [...d].sort((a, b) => a - b);
      dire({ id, tag, chaine: i + 1, total_ms: ms, aufbau_ms: r.dauer.aufbau_ms, gesten_ms: r.dauer.gesten_ms,
        depart: start ? start.replace(/.*[\/]/, "") : "J0", depart_octets: start ? statSync(start).size : null,
        ms_par_geste: +(somme / d.length).toFixed(1), geste_median_ms: trie[Math.floor(trie.length / 2)],
        geste_max_ms: trie[trie.length - 1], dix_plus_chers: trie.slice(-10),
        premiers_50_ms: d.slice(0, 50).reduce((a, b) => a + b, 0), derniers_50_ms: d.slice(-50).reduce((a, b) => a + b, 0),
        memcles: r.memSchluessel });
    }, 3600000);
  }
});
