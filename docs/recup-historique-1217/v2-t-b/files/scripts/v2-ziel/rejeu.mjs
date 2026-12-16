// ============================================================
//  scripts/v2-ziel/rejeu.mjs (T-B, vague 2, 16.12.2026) — REJEU DE LA RECHERCHE PAR OBJECTIF SUR 4 SEMAINES DU PLAN.
//  NUR LESEN. Modèles : scripts/reparatur/_rahmen.mjs (requêtes NOMMÉES, --abfragen / --lesen-aus, une requête absente
//  est un REFUS) et scripts/kollision/messung.mjs (`nurLesend`, `lesen` : API de gestion, `read_only: true`,
//  `begin transaction read only; … rollback;`, liste blanche des refs).
//
//    node scripts/v2-ziel/rejeu.mjs --abfragen                 → imprime { nom: sql } (lecture seule), rien d'autre
//    node scripts/v2-ziel/rejeu.mjs --lesen-aus=<fichier.json> → rejoue sur { nom: lignes } (essai à blanc)
//    node scripts/v2-ziel/rejeu.mjs --essai                    → rejoue sur le monde INVENTÉ de même forme (_welt4wochen)
//    node scripts/v2-ziel/rejeu.mjs --prod                     → lit la prod par `lesen` (SUPABASE_ACCESS_TOKEN, jamais imprimé)
//
//  SORTIE : AGRÉGATS seulement (comptes, Std., codes d'anomalie, identifiants techniques de Kasten « semaine|bloc|jour »
//  au plus 5 par anomalie). Aucun nom, aucun Kürzel, aucune uid de personne, aucune valeur brute ; l'environnement et
//  le jeton ne sont jamais imprimés. Aucune écriture : aucun chemin d'écriture n'existe dans ce fichier.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { nurLesend, lesen, PRODUKTION } from "../kollision/messung.mjs";
import { realZustand } from "../../src/modules/v2/ziel/lesen/realZustand.js";
import { zielSuche } from "../../src/modules/v2/ziel/varianten.js";
import { ergebnisPruefen } from "../../src/modules/v2/ziel/pruefen.js";

export const WOCHEN = 4;

/** Les lectures, toutes nommées, toutes SELECT/WITH (vérifiées par `nurLesend` avant tout envoi). */
export const ABFRAGEN = Object.freeze({
  //  Les 4 dernières semaines commencées : la liste vient de plan_wochen (monday), la semaine de son sidecar KV.
  wochen: `select w.tag, w.monday::text as monday, a.value as value
    from public.plan_wochen w join public.app_state a on a.key = w.source_key
    where w.deleted_at is null and w.monday is not null and w.monday <= (now() at time zone 'Europe/Berlin')::date
    order by w.monday desc limit ${WOCHEN}`,
  stammdaten: "select value from public.app_state where key = 'app:stammdaten'",
  verf: "select value from public.app_state where key = 'state:verf'",
  //  Prix d'un lit : agrégat seulement (CONTRAT §0 : un prix n'existe que s'il est dans l'app). Aucune ligne, aucun nom.
  unterkunft_preise: `select count(*)::int entscheidungen,
      count(*) filter (where (daten #>> '{angebot,preisProNachtEuro}') ~ '^[0-9]+(\\.[0-9]+)?$')::int mit_preis_pro_nacht,
      count(*) filter (where (daten ->> 'kostenEuro') ~ '^[0-9]+(\\.[0-9]+)?$')::int mit_kosten_euro
    from public.unterkunft_entscheidungen where zurueckgenommen = false`,
  read_from: "select value ->> 'planung' as planung from public.app_config where key = 'read_from'",
});
for (const [n, q] of Object.entries(ABFRAGEN)) nurLesend(q);   // une requête qui écrit ne survit pas au chargement

const json = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
const refus = (t) => { const e = new Error(t); e.code = 2; throw e; };

/** Porte de lecture : un fichier { nom: lignes } (essai à blanc) ou la prod (lecture seule). */
export function porte({ lesenAus = null, daten = null, lesenFn = lesen } = {}) {
  if (lesenAus || daten) {
    const d = daten || JSON.parse(readFileSync(lesenAus, "utf8"));
    return async (name) => {
      if (!d || !Object.prototype.hasOwnProperty.call(d, name)) refus(`REFUS : la requête « ${name} » manque (une requête absente n'est pas un résultat vide).`);
      if (!Array.isArray(d[name])) refus(`REFUS : « ${name} » n'est pas une liste de lignes.`);
      return d[name];
    };
  }
  return async (name) => lesenFn(PRODUKTION, ABFRAGEN[name]);
}

/** Le rejeu entier, depuis une porte. Rend un objet d'AGRÉGATS seulement. */
export async function rejeu(abfrage, { jetzt = () => performance.now() } = {}) {
  const t0 = jetzt();
  const wl = await abfrage("wochen");
  const wochen = wl.map((z) => { const w = json(z.value); return w && typeof w === "object" ? { ...w, tag: w.tag || z.tag, monday: w.monday || z.monday } : null; }).filter(Boolean);
  const sdZ = await abfrage("stammdaten");
  const verfZ = await abfrage("verf");
  const preise = await abfrage("unterkunft_preise");
  let planung = null;
  try { const r = await abfrage("read_from"); planung = r[0] ? r[0].planung ?? null : null; } catch { planung = "nicht gelesen"; }
  const montage = wl.map((z) => String(z.monday || "")).filter(Boolean).sort();
  if (!montage.length) return { gelesen: false, grund: "keine Woche gelesen" };
  const von = montage[0];
  const d = new Date(`${montage[montage.length - 1]}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 6);
  const bis = d.toISOString().slice(0, 10);
  const t1 = jetzt();
  const { mandat, zustand, stand } = realZustand({ wochen, stammdaten: json(sdZ[0] && sdZ[0].value), verf: json(verfZ[0] && verfZ[0].value), von, bis });
  const t2 = jetzt();
  const r = zielSuche(mandat, zustand, { analyse: false });
  const t3 = jetzt();
  const p = ergebnisPruefen(r, zustand);
  return {
    gelesen: true, wochen: wochen.length, zeitraum: { von, bis }, readFromPlanung: planung,
    stand,
    varianten: r.varianten.map((v) => ({ key: v.key, zustand: v.zustand, stunden: v.volumen.text, abgedeckt: v.abgedeckt.length,
      verstaerkungen: v.zuteilungen.filter((z) => String(z.ressourceId).startsWith("extern:")).length, kosten: v.kosten.text })),
    offenePosten: (r.offenePosten || []).length,
    gruppen: { anzahl: r.gruppen.length, exakt: r.gruppen.filter((g) => g.exakt).length, begrenzt: r.gruppen.filter((g) => !g.vollstaendig).length },
    anomalien: p.anomalien.map((a) => ({ code: a.code, text: a.text, anzahl: a.anzahl, beispiele: a.code.startsWith("P") ? a.beispiele.filter((x) => !/name:/.test(x)) : [] })),
    preise: { unterkunft: preise[0] || null, fremdPreise: "nicht gemessen (auftrag.fremdPreise wird nicht gespeichert)" },
    ms: { lesen: Math.round(t2 - t1), suche: Math.round(t3 - t2), gesamt: Math.round(t3 - t0) },
  };
}

/** Les lignes inventées, de même forme que la prod (monde _welt4wochen : « Testperson NNN »). */
export async function essaiDaten() {
  const { welt4Wochen } = await import("../../src/modules/v2/ziel/__tests__/_welt4wochen.js");
  const w = welt4Wochen();
  return {
    wochen: w.wochen.map((x) => ({ tag: x.tag, monday: String(x.monday).slice(0, 10), value: JSON.stringify(x) })).reverse(),
    stammdaten: [{ value: JSON.stringify(w.stammdaten) }], verf: [{ value: "{}" }],
    unterkunft_preise: [{ entscheidungen: 0, mit_preis_pro_nacht: 0, mit_kosten_euro: 0 }], read_from: [{ planung: "tabellen" }],
  };
}

async function main(argv) {
  if (argv.includes("--abfragen")) { console.log(JSON.stringify(ABFRAGEN, null, 1)); return 0; }
  const la = (argv.find((a) => a.startsWith("--lesen-aus=")) || "").slice(12);
  let abfrage;
  if (la) abfrage = porte({ lesenAus: la });
  else if (argv.includes("--essai")) abfrage = porte({ daten: await essaiDaten() });
  else if (argv.includes("--prod")) {
    if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("Prod nicht gelesen: SUPABASE_ACCESS_TOKEN fehlt"); return 2; }
    abfrage = porte();
  } else { console.error("--abfragen | --lesen-aus=<datei> | --essai | --prod"); return 2; }
  console.log(JSON.stringify(await rejeu(abfrage), null, 1));
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
    console.error("v2-ziel/rejeu :", String((e && e.message) || e).replace(/Bearer\s+\S+/g, "Bearer …").slice(0, 300));
    process.exit(e && e.code === 2 ? 2 : 1);
  });
}
