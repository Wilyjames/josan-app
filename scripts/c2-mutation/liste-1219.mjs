// C2-MUTATION-BANCS (I44) · la liste des mutations jouées le 19.12.2026 (outil : muter.mjs). Attendu : ROUGE pour chacune.
// Aucune ne touche un fichier de paie : les « imports de paie » visent un FAUX fichier créé le temps de la mutation.
const V = "src/modules/v2";
const A = `${V}/ansicht`;
const FAUX_LOHN = { fichier: "src/lib/lohnFaux1219.js", contenu: "export const faux = 1;\n" };
const T = {
  keine: `${V}/__tests__/keine-paie.test.js`, graphe: `${V}/__tests__/paie-garde-graphe-1219.test.js`,
  sichtma: "src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx", z403: `${A}/zwilling/__tests__/zwilling-403-c2-1219.test.jsx`,
  scan: "scripts/c2-403/__tests__/c2-403-scan.test.mjs", rechte: `${V}/__tests__/rechte-v2-1219.test.jsx`,
  sql: `${V}/kanal/__tests__/chat-ereignis-503600-pglite.test.js`, sqlrel: `${V}/kanal/__tests__/relecture-sql-c2-1219-pglite.test.js`, einmal: `${V}/kanal/__tests__/einmal-1219.test.js`,
  wirkung: `${V}/propagation/__tests__/wirkung-regeln-1219.test.js`, audit12: `${V}/propagation/__tests__/audit12-1219.test.js`,
  choix: `${A}/choix/__tests__/ecran-choix-1219.test.jsx`, fristen: `${A}/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx`,
  haus: `${A}/haus/__tests__/ziel-haus-1219.test.js`, inverse: `${A}/inverse/__tests__/inverse-reel-1219.test.jsx`,
  gf: `${A}/inverse/__tests__/strategie-gf-1219.test.jsx`, karte: `${A}/karte/__tests__/liste-karte-1219.test.jsx`,
  mao: `${A}/maoptionen/__tests__/ma-optionen-1219.test.jsx`, nutzen: `${A}/nutzen/__tests__/ecran-nutzen-1219.test.jsx`,
  tafel: `${A}/tafel/__tests__/tafel-1219.test.jsx`, zeit: `${A}/zeit/__tests__/ecran-zeit-1219.test.jsx`,
  a0405: `${A}/__tests__/audit-04-05-1219.test.jsx`, chat: `${V}/kanal/__tests__/chat-ereignis-1219.test.jsx`,
  antwort: `${V}/personal/__tests__/antwort-wirkung-1219.test.js`, chiffres: `${V}/modell/__tests__/chiffres-1219.test.js`,
  messen: `${V}/messen/__tests__/nutzen-18-6.test.js`, audit06: `${V}/modell/__tests__/audit06-1219.test.js`, montages: `${A}/__tests__/montages-c2-1219.test.jsx`,
};
const R = (id, banc, fichier, avant, apres, extra = {}) => ({ id, banc, fichier, avant, apres, ...extra });

export default [
  // ── paie : import d'un FAUX chemin de paie ──
  { id: "paie-js-statique", banc: T.keine, nouveau: FAUX_LOHN, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `import { schalterAn } from "../../../lib/schalterKarte.js";`, apres: `import { schalterAn } from "../../../lib/schalterKarte.js";\nimport { faux } from "../../../lib/lohnFaux1219.js";` }] },
  { id: "paie-js-dynamique", banc: T.keine, nouveau: FAUX_LOHN, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `export const einmalTorRpc = () => TOR.rpc;`, apres: `export const einmalTorRpc = () => TOR.rpc;\nexport const _f = () => import("../../../lib/lohnFaux1219.js");` }] },
  { id: "paie-js-sans-ext-jsx", banc: T.keine, nouveau: { fichier: "src/lib/lohnFaux1219.jsx", contenu: "export const faux = 1;\n" }, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `export const einmalTorRpc = () => TOR.rpc;`, apres: `export const einmalTorRpc = () => TOR.rpc;\nexport { faux } from "../../../lib/lohnFaux1219";` }] },
  { id: "paie-jsx-ansicht", banc: T.keine, nouveau: FAUX_LOHN, plus: [{ fichier: `${A}/tafel/tafelHost.jsx`, avant: `export function tafelDazu(el) {`, apres: `import { faux } from "../../../../lib/lohnFaux1219.js";\nexport function tafelDazu(el) {` }] },
  { id: "paie-graphe-jsx", banc: T.graphe, nouveau: FAUX_LOHN, plus: [{ fichier: `${A}/tafel/tafelHost.jsx`, avant: `export function tafelDazu(el) {`, apres: `import { faux } from "../../../../lib/lohnFaux1219.js";\nexport function tafelDazu(el) {` }] },
  { id: "paie-graphe-js-dyn", banc: T.graphe, nouveau: FAUX_LOHN, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `export const einmalTorRpc = () => TOR.rpc;`, apres: `export const einmalTorRpc = () => TOR.rpc;\nexport const _f = () => import("../../../lib/lohnFaux1219.js");` }] },
  { id: "paie-graphe-sans-ext-jsx", banc: T.graphe, nouveau: { fichier: "src/lib/lohnFaux1219.jsx", contenu: "export const faux = 1;\n" }, plus: [{ fichier: `${V}/kanal/einmal.js`, avant: `export const einmalTorRpc = () => TOR.rpc;`, apres: `export const einmalTorRpc = () => TOR.rpc;\nexport { faux } from "../../../lib/lohnFaux1219";` }] },
  { id: "paie-graphe-hors-v2", banc: T.graphe, nouveau: FAUX_LOHN, plus: [{ fichier: "src/hooks/useC2Quellen.js", avant: `import { useMemo } from "react";`, apres: `import { useMemo } from "react";\nimport { faux } from "../lib/lohnFaux1219.js";` }] },
  // ── vue Mitarbeiter (anti-motif, anti-ville, nurLesen) ──
  R("ma-motif-sub", T.sichtma, `${A}/maoptionen/MaOptionen.jsx`, `{ id: "verhinderung", wort: MA_OPTIONEN_TEXTE.verhinderung, sub: MA_OPTIONEN_TEXTE.verhinderungSub,`, `{ id: "verhinderung", wort: MA_OPTIONEN_TEXTE.verhinderung, sub: MA_OPTIONEN_TEXTE.verhinderungSub + ((q && q.antraege && q.antraege[0] && q.antraege[0].grund) || ""),`),
  R("ma-ville", T.sichtma, `${A}/maoptionen/MaOptionen.jsx`, `{ id: "rueckfrage", wort: MA_OPTIONEN_TEXTE.rueckfrage,`, `{ id: "rueckfrage", wort: MA_OPTIONEN_TEXTE.rueckfrage + ((q && q.mappe && q.mappe.ich && q.mappe.ich.wohnort) || ""),`),
  R("ma-nurlesen-p", T.sichtma, `${A}/maoptionen/MaOptionen.jsx`, `!p || p.nurLesen || (p.q`, `!p || (p.q`),
  R("ma-nurlesen-q", T.sichtma, `${A}/maoptionen/MaOptionen.jsx`, ` || (p.q && p.q.nurLesen)) return null;`, `) return null;`),
  R("ma-arbeitsstand-ort", T.sichtma, `${A}/arbeitsstand.js`, "text: `Arbeitsstand: ${a.wort}`", "text: `Arbeitsstand: ${a.wort}`, ort: opts && opts.ort"),
  // ── droits 403 (garde client) ──
  R("403-buero-echt", T.z403, `${A}/zwilling/BueroEcht.jsx`, `  if (!bueroKonto()) throw nichtBueroFehler();`, `  if (false) throw nichtBueroFehler();`),
  R("403-reel-modi", T.z403, `${A}/zwilling/ReelModi.jsx`, `  if (!bueroKonto()) throw nichtBueroFehler();`, `  if (false) throw nichtBueroFehler();`),
  R("403-ma-filtre", T.z403, `${A}/zwilling/bueroTor.js`, ` && d !== "mitarbeiter");`, `);`),
  R("403-trim", T.z403, `${A}/zwilling/bueroTor.js`, `.map((d) => String(d == null ? "" : d).trim())`, `.map((d) => String(d == null ? "" : d))`),
  R("403-sans-acteur-ouvert", T.z403, `${A}/zwilling/bueroTor.js`, `try { x = verlaufAkteur(); } catch { x = null; }`, `try { x = verlaufAkteur() || { drole: "chefin" }; } catch { x = null; }`),
  R("scan-28000", T.scan, "scripts/c2-403/scan.mjs", `if (code === "42501" || code === "28000")`, `if (code === "42501")`),
  R("scan-urteil-alle", T.scan, "scripts/c2-403/scan.mjs", `if (bueroAb.length === BUERO.length) klasse = "alle";`, `if (bueroAb.length >= BUERO.length - 1) klasse = "alle";`),
  R("scan-lohn-vq", T.scan, "scripts/c2-403/scan.mjs", ` || b === "vertretungQuelle.js"`, ``),
  // ── droits des écrans V2 (sicht.js, lecture seule ailleurs : mutation dans l'arbre jetable seulement) ──
  R("rechte-nie-aus", T.rechte, `${V}/anschluss/sicht.js`, `  if (NIE.test(t)) return null;`, `  if (false) return null;`),
  R("rechte-geld-alle", T.rechte, `${V}/anschluss/sicht.js`, `export const darfGeld = (L) => !!(L && L.profil && GELD_PROFILE.includes(L.profil));`, `export const darfGeld = (L) => true;`),
  // ── SQL 503600 ──
  R("sql-cle-defaut-an", T.sql, "supabase/migrations/20261219503600_v2_chat_ereignis.sql", `where key = 'read_from'), '') = 'an';`, `where key = 'read_from'), '') <> 'aus';`),
  R("sql-destinataire", T.sql, "supabase/migrations/20261219503600_v2_chat_ereignis.sql", `then array['einsatzleiter', 'projektmanager'] end`, `then array['einsatzleiter', 'lohn'] end`),
  R("sql-grant-auth", T.sql, "supabase/migrations/20261219503600_v2_chat_ereignis.sql", `grant execute on function public.zwilling_chat_ereignis_an() to service_role;`, `grant execute on function public.zwilling_chat_ereignis_an() to service_role, authenticated;`),
  R("sql-titre", T.sql, "supabase/migrations/20261219503600_v2_chat_ereignis.sql", `                                || ' — Lage vor Ort klären'`, `                                || ' — Lage klären'`),
  R("sqlrel-grant-auth", T.sqlrel, "supabase/migrations/20261219503600_v2_chat_ereignis.sql", `grant execute on function public.zwilling_chat_ereignis_an() to service_role;`, `grant execute on function public.zwilling_chat_ereignis_an() to service_role, authenticated;`),
  R("sqlrel-inverse-reste", T.sqlrel, "supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql", `drop function if exists public.zwilling_chat_ereignis_an();`, `select 1;`),
  // ── même sortie ──
  R("einmal-cle-objektart", T.einmal, `${V}/kanal/einmal.js`, "const k = `${e.art}|${e.objektArt}|${e.objektRef}`;", "const k = `${e.art}|${e.objektRef}`;"),
  R("einmal-oubli-refus", T.einmal, `${V}/kanal/einmal.js`, `if (!r || r.fehler) gemeldet.delete(k);`, `if (!r) gemeldet.delete(k);`),
  R("einmal-nachher", T.einmal, `${V}/kanal/einmal.js`, `    if (nachher) nachher();\n`, ``),
  R("einmal-nachher-sur-refus", T.einmal, `${V}/kanal/einmal.js`, `  } catch (e) { return fehler(e); }`, `  } catch (e) { if (nachher) nachher(); return fehler(e); }`),
  R("wirkung-gewinn-0", T.wirkung, `${V}/propagation/wirkungRegeln.js`, `gewinn: relesen.gewinn ?? null`, `gewinn: relesen.gewinn || null`),
  R("wirkung-gesendet", T.wirkung, `${V}/propagation/wirkungRegeln.js`, `a.status === "gesendet" || a.status === "bestaetigt"`, `a.status === "bestaetigt"`),
  R("wirkung-ergebnis", T.wirkung, `${V}/propagation/wirkungRegeln.js`, `if (relesen.ergebnis !== true)`, `if (!relesen.ergebnis)`),
  R("audit12-cle-ignoree", T.audit12, `${V}/propagation/audit12.js`, `  if (!audit12An(karte)) return signaleBilden(dossiers, opts);`, `  if (false) return signaleBilden(dossiers, opts);`),
  R("audit12-cle-vraie", T.audit12, `${V}/propagation/audit12.js`, `karte[V2_AUDIT_12_SCHALTER] === "an"`, `!!karte[V2_AUDIT_12_SCHALTER]`),
  // ── clé AUS = octet (relais) ──
  R("choix-1car", T.choix, `${A}/choix/Choix.jsx`, `  if (!v2ChoixAn()) return element;`, `  if (!v2ChoixAn()) return <>{element}{" "}</>;`),
  R("choix-cle-ignoree", T.choix, `${A}/choix/Choix.jsx`, `  if (!v2ChoixAn()) return element;`, `  if (false) return element;`),
  R("fristen-1car", T.fristen, `${A}/fristen/fristenHost.jsx`, `if (el == null || !fristenAn()) return el;`, `if (el == null || !fristenAn()) return el == null ? el : <>{el}{" "}</>;`),
  R("fristen-hote-eteint", T.fristen, `${A}/fristen/fristenHost.jsx`, `if (el == null || !fristenAn()) return el;`, `if (!fristenAn()) return el;`),
  R("haus-cle-ignoree", T.haus, `${A}/haus/hausSchalter.js`, `(an === true ? zielSucheHaus : zielSuche)`, `(an !== null ? zielSucheHaus : zielSuche)`),
  R("inverse-1car", T.inverse, `${A}/inverse/InverseEcht.jsx`, `  if (!v2InverseReelAn()) return uebung ? <>{element}{uebung}</> : element;`, `  if (!v2InverseReelAn()) return uebung ? <>{element}{uebung}</> : <>{element}{" "}</>;`),
  R("gf-profil-elargi", T.gf, `${A}/inverse/schalter.js`, `GF_PROFILE = Object.freeze(["chefin", "master"]);`, `GF_PROFILE = Object.freeze(["chefin", "master", "einsatzleiter"]);`),
  R("gf-garde-retiree", T.gf, `${A}/inverse/StrategieGF.jsx`, `  if (!v2InverseAn() || !istGeschaeftsfuehrung()) return mitInverseEcht(element);`, `  if (!v2InverseAn()) return mitInverseEcht(element);`),
  R("karte-aus-1car", T.karte, `${A}/karte/ListeKarte.jsx`, `const AUS = Object.freeze({ an: false, karte: false, knopf: null, ansicht: () => null });`, `const AUS = Object.freeze({ an: false, karte: false, knopf: " ", ansicht: () => null });`),
  R("mao-cle-ignoree", T.mao, `${A}/maoptionen/MaOptionen.jsx`, `if (!maOptionenAn() || !p ||`, `if (!p ||`),
  R("nutzen-garde-retiree", T.nutzen, `${A}/nutzen/V2Nutzen.jsx`, `  if (!ecranNutzenAn() || !darfNutzenSehen(ich)) return el;`, `  if (!ecranNutzenAn()) return el;`),
  R("nutzen-ecran-garde", T.nutzen, `${A}/nutzen/V2Nutzen.jsx`, `  if (!ecranNutzenAn() || !darfNutzenSehen(ich)) return null;`, `  if (!ecranNutzenAn()) return null;`),
  R("nutzen-trim", T.nutzen, `${A}/nutzen/schalter.js`, `l.some((d) => NUTZEN_PROFILE.includes(String(d == null ? "" : d).trim()))`, `l.some((d) => NUTZEN_PROFILE.includes(String(d == null ? "" : d)))`),
  R("tafel-1car", T.tafel, `${A}/tafel/tafelHost.jsx`, `  if (!tafelAn()) return el;`, `  if (!tafelAn()) return <>{el}{" "}</>;`),
  R("tafel-une-cle", T.tafel, `${A}/tafel/schalter.js`, `schalterAn(V2_ECRAN_TAFEL) === true && v2ChiffresAn() === true`, `schalterAn(V2_ECRAN_TAFEL) === true`),
  R("zeit-1car", T.zeit, `${A}/zeit/V2ZeitBand.jsx`, `  if (!v2ZeitAn()) return el;`, `  if (!v2ZeitAn()) return <>{el}{" "}</>;`),
  R("a0405-cle-ignoree", T.a0405, `${A}/arbeitsstand.js`, `  if (!an()) return null;`, ``),
  R("chat-cle-vraie", T.chat, `${V}/kanal/chatEreignis.js`, `readFromKarte()[CHAT_EREIGNIS_SCHALTER] === "an"`, `!!readFromKarte()[CHAT_EREIGNIS_SCHALTER]`),
  R("antwort-cle-ignoree", T.antwort, `${V}/personal/antwortTor.js`, `(v2AntwortAn() ? antwortWirkung(...a) : null)`, `antwortWirkung(...a)`),
  // ── arrondis ──
  R("chiffres-arrondi-tafel", T.chiffres, `${V}/modell/tafel64.js`, `const R2 = (x) => Math.round(x * 100) / 100;`, `const R2 = (x) => Math.floor(x * 100) / 100;`),
  R("chiffres-arrondi-distinkt", T.chiffres, `${V}/modell/distinkt67.js`, `(Math.round(Number(x) * 10) / 10)`, `(Math.floor(Number(x) * 10) / 10)`),
  R("chiffres-arrondi-wahrheit", T.audit06, `${V}/modell/wahrheit06.js`, `const R1 = (x) => Math.round(x * 10) / 10;`, `const R1 = (x) => Math.floor(x * 10) / 10;`),
  R("messen-arrondi-std", T.messen, `${V}/messen/indikatoren.js`, "const std = (min) => `${(Math.round((min / 60) * 10) / 10)", "const std = (min) => `${(Math.floor((min / 60) * 10) / 10)"),
  R("messen-arrondi-pct", T.messen, `${V}/messen/indikatoren.js`, "const pct = (z, n) => `${(Math.round((z / n) * 1000) / 10)", "const pct = (z, n) => `${(Math.floor((z / n) * 1000) / 10)"),
];
