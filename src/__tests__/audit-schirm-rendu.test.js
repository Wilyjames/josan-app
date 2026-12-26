// ============================================================
//  AUDIT · LE RENDU HORS LIGNE DE TOUS LES ÉCRANS DE MODULE
//  (ordre de Proprietaire du 11.09.2026 : « tu peux également examiner toute
//   l'app pour voir des erreurs et les corriger » — l'examen se fait avec
//   des instruments, jamais à l'œil.)
//
//  CE QUE CE BANC FAIT. Il prend les 96 composants d'écran de
//  `src/modules/*/components/*.jsx`, leur donne le MONDE VT2609 — le dump
//  complet des 14 jours, `docs/AUTOPILOT/VT2609/WELT-VOLL-DUMP.json`, posé
//  dans `MEM` — et les rend par `react-dom/server`. Sur le HTML obtenu il
//  cherche quatre poisons qui se voient à l'écran et que personne ne lit
//  dans une revue de code :
//
//    · « undefined »      un champ absent traversé jusqu'au texte ;
//    · « [object Object] » un objet donné à un gabarit de chaîne ;
//    · « NaN »            un calcul parti d'une valeur non numérique ;
//    · « Invalid Date »   une date que le formateur n'a pas su lire.
//
//  Il relève EN MÊME TEMPS trois autres choses, dans la même course :
//
//    · les EXCEPTIONS de rendu (le composant tombe) ;
//    · les CRIS de React (console.error / console.warn), dont « Each child
//      in a list should have a unique key » ;
//    · les CLÉS DUPLIQUÉES, mesurées et non devinées : le runtime JSX est
//      intercepté (`react/jsx-dev-runtime`), et chaque tableau d'enfants
//      est relu à la recherche de deux enfants portant la même clef.
//      React ne crie PAS là-dessus en rendu serveur — vérifié : seule la
//      clef MANQUANTE le fait crier. La mesure vaut donc quelque chose que
//      ni la relecture ni la suite existante ne donnaient.
//
//  CE QU'IL NE MESURE PAS, ET POURQUOI. `renderToStaticMarkup` ne joue
//  aucun `useEffect` : un écran qui charge ses données après la peinture
//  rend ici son état VIDE. C'est déjà la moitié utile (les poisons de
//  l'état vide sont ceux que voit un utilisateur au premier affichage) ;
//  ce n'est pas un navigateur, et ce banc ne prétend pas l'être — leçon
//  « un banc n'est pas un navigateur ». Pour les données, `useQuery` est
//  remplacé par une version qui ENREGISTRE la lecture demandée, puis le
//  banc la joue vraiment contre `MEM` et re-rend : trois passes suffisent
//  à ce que les écrans qui lisent par react-query voient leurs données.
//
//  LES PROPS. Un composant d'écran reçoit ce que son hôte lui donne. Le
//  banc lit la SIGNATURE (la destructuration du composant par défaut) et
//  sert, pour chaque nom qu'il connaît, la valeur correspondante du monde.
//  Les noms qu'il ne connaît pas restent absents : le composant retombe
//  alors sur ses défauts, ou tombe — et la liste `SANS_PROP` dit lesquels
//  et ce qui leur manque, plutôt que de faire rougir le banc pour une
//  donnée que le banc n'a pas su fabriquer.
//
//  11.09.2026 (reprise) — QUAND LA PROP VIENT D'UN HOOK, LE BANC LA FABRIQUE
//  POUR DE BON : un hôte minuscule tient le vrai hook du parent et passe son
//  résultat (⑥). Huit écrans excusés se peignent ainsi vraiment. Et la portée
//  qui reste est MESURÉE, plus supposée : le dernier `describe` du fichier dit
//  combien d'écrans ont peint, lesquels ne peignent rien et pourquoi, et
//  rougit si une tolérance n'excuse plus rien.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR : `setDemo(true)` et
//  `MEM` seuls. Le dump n'est pas modifié.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { bisNaechsteFunktion } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// ------------------------------------------------------------
//  ① LE REGISTRE DES LECTURES — `useQuery` remplacé.
//     Première passe : on note la lecture demandée. Entre deux passes, on
//     la JOUE contre `MEM`. Deuxième passe : l'écran reçoit ses données.
// ------------------------------------------------------------
const REGISTRE = new Map();
const CACHE = new Map();
const cleVon = (k) => { try { return JSON.stringify(k); } catch { return String(k); } };

vi.mock("@tanstack/react-query", () => {
  const lesen = (opts) => {   // sans préfixe « use » : useQueries l'appelle dans un map (règle des hooks)
    const o = opts || {};
    const k = cleVon(o.queryKey);
    if (o.queryFn && !REGISTRE.has(k)) REGISTRE.set(k, o.queryFn);
    const da = CACHE.has(k);
    const brut = da ? CACHE.get(k) : (o.initialData !== undefined ? o.initialData : undefined);
    // 15.11.2026 (gel 41, M4 jvsx, au 42) : comme react-query, `select` transforme la donnée lue (UK-08, 43dcda6438 :
    // une lecture `beides()`, chaque écran tire sa liste par select). Sans lui, l écran recevait l objet brut.
    const data = brut !== undefined && typeof o.select === "function" ? o.select(brut) : brut;
    return { data, isLoading: !da, isPending: !da, isFetching: false, isError: false,
      error: null, status: da ? "success" : "pending", isSuccess: da,
      refetch: async () => ({ data }), dataUpdatedAt: 0 };
  };
  const useQuery = (opts) => lesen(opts);
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
    getQueryState: () => undefined,   // 08.11.2026 (décision B) : HeuteFreiQuellen lit l'état d'une requête
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  // 30.09.2026 — E2 (KonditionenGueltigAb) écrit par useMutation : le double
  // rend un objet inerte, comme useQueryClient ; l'audit ne mesure que le rendu.
  const useMutation = (opts) => {
    const o = opts || {};
    return { mutate: () => {}, mutateAsync: async (v) => (o.mutationFn ? o.mutationFn(v) : undefined),
      isPending: false, isLoading: false, isError: false, isSuccess: false, error: null, data: undefined, reset: () => {} };
  };
  // 08.11.2026 (décision B) : NeuInTeamQuellen lit plusieurs requêtes d'un coup ; chacune passe par useQuery (le registre les note).
  const useQueries = (a) => ((a && a.queries) || (Array.isArray(a) ? a : [])).map((o) => lesen(o));
  // 11.11.2026 (fix31) : PapierkorbAnsicht garde la page précédente pendant la lecture plus profonde ; la vraie lib exporte keepPreviousData (query-core), le double rend l'identité.
  const keepPreviousData = (prev) => prev;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueries, useMutation, useQueryClient, QueryClient, QueryClientProvider, keepPreviousData };
});

// ------------------------------------------------------------
//  ② LES CLÉS DUPLIQUÉES — le runtime JSX intercepté.
//     `jsxDEV(type, props, key)` reçoit déjà le tableau d'enfants bâti par
//     un `.map()`. On y relit les clefs : deux fois la même dans le même
//     tableau, et React remontera la mauvaise ligne au premier tri.
// ------------------------------------------------------------
let DOUBLONS = [];
const controleClefs = (props) => {
  const enf = props && props.children;
  if (!Array.isArray(enf)) return;
  const vus = new Set();
  for (const e of enf) {
    if (!e || typeof e !== "object" || e.key == null) continue;
    if (vus.has(e.key)) DOUBLONS.push(String(e.key));
    else vus.add(e.key);
  }
};
vi.mock("react/jsx-dev-runtime", async (orig) => {
  const vrai = await orig();
  const out = { ...vrai };
  if (vrai.jsxDEV) out.jsxDEV = (t, p, k, s, src, self) => { controleClefs(p); return vrai.jsxDEV(t, p, k, s, src, self); };
  if (vrai.jsx) out.jsx = (t, p, k) => { controleClefs(p); return vrai.jsx(t, p, k); };
  if (vrai.jsxs) out.jsxs = (t, p, k) => { controleClefs(p); return vrai.jsxs(t, p, k); };
  return out;
});

const { MEM, setDemo, setGlobalDemo } = await import("../lib/storage.js");
const { unpackWeek } = await import("../lib/woche.js");
const { normSd } = await import("../lib/lohn.js");
const { tt } = await import("../i18n.js");

// ------------------------------------------------------------
//  ③ LE MONDE — le dump des 14 jours, posé tel quel dans `MEM`.
//     Le dump range chaque valeur en JSON : sans cette relecture, `MEM`
//     reçoit des CHAÎNES et chaque écran croit lire un objet. La sonde qui
//     a écrit ce banc y est tombée — elle rendait 96 écrans vides et les
//     déclarait sains.
// ------------------------------------------------------------
const BRUT = JSON.parse(readFileSync(
  new URL("../../docs/AUTOPILOT/VT2609/WELT-VOLL-DUMP.json", import.meta.url), "utf8")).dump;
const DUMP = Object.fromEntries(Object.entries(BRUT).map(([k, v]) => {
  if (typeof v !== "string") return [k, v];
  try { return [k, JSON.parse(v)]; } catch { return [k, v]; }
}));

setDemo(true);
setGlobalDemo(false);
for (const k of Object.keys(MEM)) delete MEM[k];
for (const [k, v] of Object.entries(DUMP)) MEM[k] = v;

const SD = normSd({ ...(DUMP["app:stammdaten"] || {}), ...(DUMP["state:lohnsaetze"] || {}) });
const WEEKS = Object.keys(DUMP).filter((k) => k.startsWith("plan:week:")).sort()
  .map((k) => unpackWeek(DUMP[k]));
const MA = SD.mitarbeiter || [];
const BAUSTELLEN = [...new Set(WEEKS.flatMap((w) => (w.kaesten || []).map((k) => k.baustelle)).filter(Boolean))];

/** Le monde doit ÊTRE là : sans lui, tout ce banc rendrait du vide en vert. */
export const MONDE_OK = MA.length > 0 && WEEKS.length > 0;

// ------------------------------------------------------------
//  ④ LES NOMS DE PROPS, lus dans la signature du composant par défaut.
// ------------------------------------------------------------
function propNamen(src) {
  const i = src.indexOf("export default function");
  if (i < 0) return [];
  const o = src.indexOf("(", i); if (o < 0) return [];
  let d = 0, j = o;
  for (; j < src.length; j++) { if (src[j] === "(") d++; else if (src[j] === ")") { d--; if (!d) break; } }
  let sig = src.slice(o + 1, j);
  if (sig.indexOf("{") < 0) {
    // `function X(props)` — la destructuration est dans le corps.
    const m = /const\s*\{([\s\S]*?)\}\s*=\s*props/.exec(bisNaechsteFunktion(src, j));
    if (!m) return [];
    sig = "{" + m[1] + "}";
  }
  const b = sig.indexOf("{");
  let d2 = 0, k = b;
  for (; k < sig.length; k++) { if (sig[k] === "{") d2++; else if (sig[k] === "}") { d2--; if (!d2) break; } }
  let dep = 0, cur = "";
  const parts = [];
  for (const ch of sig.slice(b + 1, k)) {
    if ("([{".includes(ch)) dep++; else if (")]}".includes(ch)) dep--;
    if (ch === "," && dep === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  parts.push(cur);
  return parts.map((p) => p.trim().split(/[=:]/)[0].trim()).filter((n) => /^[A-Za-z_$][\w$]*$/.test(n));
}

// ------------------------------------------------------------
//  ⑤ LE SAC DE PROPS — ce que le monde sait donner, par nom.
// ------------------------------------------------------------
const rien = () => {};
const SAC = {
  toast: rien, tt, drole: "master", rolle: "master",
  akteur: "Proprietaire", wer: "Proprietaire", bearbeiter: "Proprietaire", me: "Proprietaire", name: "Proprietaire",
  maName: MA[0] && MA[0].name, benutzerVorname: "Proprietaire", who: "Proprietaire", mich: "Proprietaire",
  maId: MA[0] && MA[0].id, userId: MA[0] && MA[0].id, kontoId: MA[0] && MA[0].id,
  mitarbeiter: MA, gesamtMitarbeiter: MA, personen: MA,
  data: { weeks: WEEKS, stammdaten: SD }, sd: SD, stammdaten: SD,
  weeks: WEEKS, week: WEEKS[1] || WEEKS[0], wi: 1, alleWochen: WEEKS,
  baustellen: BAUSTELLEN, baustellenAdr: SD.baustellenAdr || {}, baustelle: BAUSTELLEN[0],
  schreibRechte: null, nurLesen: false, admin: true, darf: true, darfVerwalten: true,
  darfStorno: true, darfKorrigieren: true, istSakra: false, aktiv: true, busy: false,
  ist: DUMP["state:ist"] || {}, setIst: rien, conf2: DUMP["state:conf2"] || {},
  konfig: DUMP["state:lohnkonfig"] || {}, rechnreg: DUMP["state:rechnreg"] || {},
  monat: "2026-09", monatLabel: "September 2026", datum: "2026-09-28",
  startIso: "2026-09-28", ankerIso: "2026-09-28", selIso: "2026-09-28", von: "2026-09-28",
  suche: "", view: "uebersicht", ansicht: "uebersicht",
  einsaetze: [], antraege: [], vorschlaege: [], probleme: [], liste: [], dokumente: [],
  fahrzeuge: [], fahrgemeinschaften: [], fahrten: [], unterkuenfte: [], zuordnungen: [],
  zahlungen: [], vertraege: [], vorschuesse: [], bewegungen: [], positionen: [], bestand: [],
  artikel: [], inventar: [], kaesten: [], anfragen: [], chats: [], msgs: [], regeln: [],
  leer: [], doppel: [], zusammen: [], erkannt: [], konflikte: [], qualis: [],
  // `statusMap` est une Map dans toute la maison : son seul producteur,
  // `wochenStatus` (bestaetigung/logic.js:228), rend `new Map()`, et son
  // premier écran-consommateur, BestaetigungsStand (5c5c524c2, fondu au train 4
  // par 37d0a8c56), lit `.get`. Un `{}` n'était pas « la valeur du monde ».
  statusMap: new Map(), matrix: {}, zuordnung: {}, einstellungen: {}, quittiert: {}, lnState: {},
  label: "Test", titel: "Test", text: "Test", details: "", okLabel: "OK",
  eingabeLabel: "", platzhalter: "", className: "", testId: "t", status: "offen",
  stunden: 8, anzahl: 1, stundensatz: 17, preisEurL: 1.75, vormonatBrutto: 0,
  geladen: true, laedt: false, kompakt: false, gefahr: false,
  offenStandard: true, nurMitDatei: false, erfolg: true, selbst: false,
};

// ------------------------------------------------------------
//  ⑥ L'HÔTE — l'écran enfant rendu À TRAVERS le hook de son parent.
//
//  11.09.2026 (reprise de l'audit) — HUIT ÉCRANS NE TOMBAIENT PAS D'UN
//  DÉFAUT, ILS TOMBAIENT D'UNE PROP QUE LE BANC N'AVAIT PAS SU FABRIQUER.
//  Mesuré avant : douze écrans « absturz », tous sur la même phrase —
//  « Cannot read properties of undefined (reading 'anfragen' / 'inventar' /
//  'alleKosten') ». Ce n'est pas l'application qui parle là, c'est le banc
//  qui n'a rien donné : ces écrans sont des ENFANTS, et leur objet est bâti
//  par un hook du parent (`useLeitstand`, `useMaterial`, `useStatistik`).
//
//  Ces hooks lisent par `useQuery` — qui est déjà remplacé ici (①) et déjà
//  rejoué contre `MEM` en trois passes. Il suffit donc de les appeler DANS
//  un composant : un hôte minuscule, qui ne fait que tenir le hook et
//  passer son résultat. Rien n'est simulé, c'est le vrai hook sur le vrai
//  monde VT2609.
//
//  Résultat : les huit écrans se peignent pour de bon, et les quatre poisons
//  y sont mesurés comme partout ailleurs — au lieu d'être excusés.
// ------------------------------------------------------------
const { useLeitstand } = await import("../modules/kraftstoff/hooks.js");
const { useMaterial } = await import("../modules/material/hooks.js");
const { useStatistik } = await import("../modules/statistik/hooks.js");

/** nom de l'écran → hook qui fabrique sa prop, et le nom de cette prop. */
const HOTES = {
  "kraftstoff/LeitstandAnfragen": ["lt", () => useLeitstand({ bearbeiter: "Proprietaire", rolle: "kraftstoff" })],
  "kraftstoff/LeitstandBelege": ["lt", () => useLeitstand({ bearbeiter: "Proprietaire", rolle: "kraftstoff" })],
  "kraftstoff/LeitstandBericht": ["lt", () => useLeitstand({ bearbeiter: "Proprietaire", rolle: "kraftstoff" })],
  "kraftstoff/LeitstandRueckzahlungen": ["lt", () => useLeitstand({ bearbeiter: "Proprietaire", rolle: "kraftstoff" })],
  "kraftstoff/LeitstandZuordnung": ["lt", () => useLeitstand({ bearbeiter: "Proprietaire", rolle: "kraftstoff" })],
  "material/MaterialVerfolgung": ["mat", () => useMaterial()],
  "material/MaterialVorschlaege": ["mat", () => useMaterial()], "material/LagerAbgleich": ["mat", () => useMaterial()],
  "statistik/KostenInventar": ["st", () => useStatistik()],
};

// ------------------------------------------------------------
//  ⑥ bis · CE QUE LE BANC NE SAIT TOUJOURS PAS FABRIQUER — et le dit.
//
//  Il en reste quatre, et leur objet ne vient PAS d'un hook : c'est un
//  calcul de la vue parente (`ctx` de StatistikBereich, `mgmt` de
//  LnManagementView, `kal` de TodoEcke, le couple `fahrzeug`+`fp` du
//  protocole d'un véhicule). Le parent, lui, EST rendu par ce banc ;
//  l'enfant l'est donc à travers lui quand le segment est ouvert. Les
//  nommer ici est un aveu de portée, pas une dispense : le jour où l'un
//  d'eux reçoit un défaut, c'est le parent qui le montrera.
// ------------------------------------------------------------
const SANS_PROP = new Set([
  "fuhrpark/FahrzeugProtokollSheet", "ln/RechnungAbgleich",
  "statistik/WirtschaftCockpit", "todo/Kalender",
  "notifications/AndereProfile",   // C2-EINSTELLEN K1 (23.12) : `stand` vient de son hook ; clé AUS, jamais monté ; peint dans notifications/__tests__/c2-andere-profile-1223
]);

/** `DiagnoseView` touche `window` à l'import (supabase.js) : hors portée d'un
 *  rendu serveur, et dit comme tel plutôt que masqué par un try/catch muet. */
const SANS_IMPORT = new Set(["diagnose/DiagnoseView"]);

/** Écrans qui n'exportent pas de composant par défaut (jeux d'exports nommés). */
// 08.11.2026 · MA-DESIGN-B1 (B1-r7) — `chat/MaTeamHeld` : MaTeamHeld.jsx porte DEUX composants nommés (MaTeamHeld, TeamSuche) et aucun défaut, PAR CONCEPTION (comme BerichtEingang : une fiche, deux écrans ; `MaTeamHeld` est importé par nom par TeamMaB1/MaChatSchichten). Les deux sont PEINTS et mesurés dans la clause « ohne-default » (art « ohne-default »). Mutant : un `export default` dans MaTeamHeld.jsx fait rougir le ⑧ (entrée périmée) ; l'entrée ôtée fait rougir « se peint sans poison ».
// 08.11.2026 · KOMM-10 (ordre A) : trois fichiers de composants NOMMÉS, sans défaut, comme les quatre premiers — chat/ChatTermin
// (TerminKarte, TerminErstellen : la carte et le formulaire d'un Termin du fil), chat/MaTeamHeld (MaTeamHeld, TeamSuche) et
// maHeute/TabBadges (Pastille, TankPastille, TeamPastille, PlanPastille : les pastilles des onglets). Leurs exports sont PEINTS
// et mesurés comme tout écran (FEHLER 83) : la tolérance ne dispense pas du rendu.
const SANS_DEFAUT = new Set([
  "ln/LnBlattZeigen",   // 25.12. : une porte (lnBlattZeigen ouvre le bon dans sa fenêtre), aucun composant à peindre seul ; appelée par u-nachweise-tueren.js
  "fahrgemeinschaft/FgEchtPlatz1223",   // A4 23.12. : trois morceaux nommés d'une liste, null sans lecture ni clé ; peints nourris : fahrgemeinschaft/__tests__/a4-eine-liste-1223
  "statistik/FinanzHinweise",   // 24.12. : quatre notes nommées sous les chiffres de Kosten & Erlöse, aucun défaut ; peintes : src/__tests__/finanzen-gleiche-zahlen-1224
  "audit/MassnahmeErgebnis",   // N6 24.12. : la ligne et le panneau du résultat, deux noms, aucun défaut ; peints dans le registre
  "statistik/ZahlenInfo",   // A6 23.12. : deux écrans nommés (MonatInfo, EingangInfo), peints par leur nom
"fuhrpark/BussgeldTeil", "chat/MaTeamHeld", "koordination/BerichtEingang", "lohn/ZuschlagRegelZusatz", "lohn/sammelRueckfrage", "material/MaterialQrCodes", "maHeute/TabBadges", "chat/ChatTermin", "tagesbericht/DialogGesten", "tagesbericht/ZielgespraechTeile", "tagesbericht/Fristen", "tagesbericht/NurLesen", "kraftstoff/BelegTeilannahme", "kraftstoff/BelegAblehnen", "kraftstoff/BelegStellvertretend", "tagesbericht/TagMarke", "kraftstoff/Teilbelege", "ln/BoxKarte", "ln/EintragKarte", "antraege/TauschPruefung1213", "material/LagerZuordnen"]);   // REPRISE 15.12 hotfix:lager_zuordnen_1215 : LagerZuordnen.jsx porte deux composants nommés (ZuordnenKnopf, ZuordnungenListe), montés par LagerAbgleich, et aucun défaut — même cas que DialogGesten ; peints dans src/__tests__/lager-zuordnen-1215   // Z1 N3 (13.12) : antraege/TauschPruefung1213.jsx porte trois composants nommés (TauschPruefungKarte, TauschPruefungMa, MaTauschZusage), montés par SonstigeAntraegeBereich et MaSonstigeAntraege, et aucun défaut — même cas que DialogGesten ; peints dans src/__tests__/n3-q2-1213/2-tausch-pruefung-karte.test.jsx   // M9 (03.12) LN-STRUKTUR A : BoxKarte.jsx et EintragKarte.jsx portent chacun UNE fonction de rendu (boxKarte, eintragKarte — pas un composant : appelées par LnManagementView pendant son rendu, comme hier BoxCard / EintragCard) et aucun défaut — même cas que lohn/sammelRueckfrage ; elles sont PEINTES dans « ln/LnManagementView se peint sans poison » (même fichier) et dans tous les bancs de rendu de la vue ; le ⑧ rougit si un défaut apparaît.   // M9 (01.12) kraftstoff-mehrere-belege (hier : Teilbelege.jsx porte des composants nommés — TeilbelegeMa, TeilbelegePruefung, TeilUpload, OffenZeile — montés par MeineAnfragen et LeitstandBelege, aucun défaut ; peints dans kraftstoff/__tests__/mehrere-belege.test.jsx)   // 28.11.2026 · M3 train22 : BelegAblehnen.jsx (Dialog, Knopf, Hinweis, Verlauf), BelegStellvertretend.jsx (Marke, Dialog, Zeile, Kontrolle) et TagMarke.jsx (TagMarke, MarkenLegende) portent des composants nommés, montés par nom, et aucun défaut — même cas que DialogGesten ; peints dans la clause « ohne-default ».   // 28.11.2026 · M3 KV2 : kraftstoff/BelegTeilannahme.jsx porte deux composants nommés (BelegTeilannahmeKnopf, BelegTeilannahmeDialog), montés par LeitstandBelege, et aucun défaut — même cas que DialogGesten ; peints dans kraftstoff/__tests__/beleg-teilannahme.test.jsx.   // 26.11.2026 · R2b du k97p final (M9) : tagesbericht/Fristen.jsx (D5 : FristMarke, FristenListe, FristenWoche…, montés par TagEditor et le Cockpit) et tagesbericht/NurLesen.jsx (Design n° 12 : le bandeau « Nur lesen », monté par MeinTagesbericht et TagesberichteTeam) portent des composants nommés et aucun défaut, PAR CONCEPTION — même cas que DialogGesten ; peints et mesurés dans la clause « ohne-default », le ⑧ rougit si un défaut apparaît.   // 25.11.2026 · Tagesbericht B (TB.2) : DialogGesten.jsx porte DEUX gestes nommés (BrauchtGf, Weitergeben), montés par DialogTagRahmen, et aucun défaut — même cas que chat/MaTeamHeld ; peints dans la clause « ohne-default ».   // 08.11.2026 · MA-DESIGN (A 11:28Z) : maHeute/TabBadges porte QUATRE pastilles nommées (Pastille, TankPastille, TeamPastille, PlanPastille) et aucun défaut — la barre MA les monte une à une ; même cas que MaterialQrCodes.   // Fall B (31.10.2026, FEHLER 83) : ZuschlagRegelZusatz.jsx porte TROIS composants nommes (ZuschlagEinheitWahl, UezSchwelle, UezHinweis) et aucun defaut — une seule fiche pour les trois zusatzes de la table « Zuschlag-Regeln », pour qu App.jsx reste neutre en lignes (en-tete l.14-15). Comme BerichtEingang : pas d ecran par defaut, mais des ecrans. Rien n est assoupli — les trois sont PEINTS et mesures dans la clause (art « ohne-default »), la tolerance ne porte que sur l absence de defaut. // Fall A (30.10.2026, K4-TRAIN-FIX) : « Rein (keine Komponente), damit die Bank sie lesen kann. » — sammelRueckfrage.jsx l.4, mot pour mot. Son seul export est `export function sammelRueckfrage(plan, monat)` (l.12) ; elle rend l objet `{titel, text, details}` que `frage()` attend, PAS un ecran. Le glob `../modules/*/components/*.jsx` la voit donc, le rendu non — c est le dessein, pas un oubli. Rien n est assoupli : le ⑧ rougit le jour ou elle exporte un defaut.   // T07 (13.11.2026, M1.ba-22) : fuhrpark/BussgeldTeil.jsx porte DEUX composants nommés (BussgeldFormTeil, BussgeldZeileTeil), importés par nom par FuhrparkBereich, et aucun défaut — même cas que chat/MaTeamHeld ; peints et mesurés dans la clause « ohne-default », le ⑧ rougit si un défaut apparaît. · 25.11 (intégration TB.2, k97p E4) : tagesbericht/ZielgespraechTeile.jsx (E4) porte des composants nommés, aucun défaut — même cas.
//  Fall B ter (31.10.2026, K1-BAU-BANK6, r363.6, Zugkopf 48cba8f30) : `material/MaterialQrCodes`
//  (34af460b2, QR je Material) porte TROIS composants nommés (QrDoppelte l.25,
//  QrCodeAendern l.54, QrVerlauf l.89) et aucun défaut, rendus par MaterialBereich.
//  Même mécanisme que FEHLER 83 : la tolérance ne porte que sur l'absence de
//  défaut ; les trois sont PEINTS et mesurés dans la clause (art « ohne-default »),
//  et le ⑧ rougit le jour où le fichier exporte un défaut.
//  Fall B bis (31.10.2026, FEHLER 83) : un export NOMMÉ qui tombe faute d'une
//  prop que le sac ne porte pas. C'est la même classe que `SANS_PROP` — le
//  composant n'a pas de défaut sur cette prop — mais la clef est le COMPOSANT,
//  pas le fichier, et `SANS_PROP` ne peut pas la porter (l'art du fichier est
//  « ohne-default », pas « absturz », et le ⑧ la déclarerait périmée).
//  Mesuré : BerichtFilterLeiste lit `f.status` sans défaut sur `f`.
//  Rien n'est assoupli : le ⑧ rougit le jour où ce composant ne tombe plus.
//  26.11.2026 · R2b du k97p final (M9) : `tagesbericht/Fristen/FristenWoche` (D5, Cockpit de la Leitung) lit `heute`
//  sans défaut (wochenAnfang(heute)) ; le Cockpit le lui donne toujours. Les autres exports de Fristen.jsx se peignent
//  ici sans prop ; FristenWoche est peint AVEC ses props par fristen-ansicht.test.jsx.
const SANS_PROP_NOMME = new Set(["koordination/BerichtEingang/BerichtFilterLeiste", "tagesbericht/Fristen/FristenWoche"]);

const POISONS = ["undefined", "[object Object]", "NaN", "Invalid Date"];

/** Ce que chaque écran a VRAIMENT peint, relevé au passage — voir le dernier
 *  `describe` du fichier, « la toile n'est pas blanche ». */
const RAPPORT = [];

const SOURCES = import.meta.glob("../modules/*/components/*.jsx", { query: "?raw", import: "default" });
const MODULES = import.meta.glob("../modules/*/components/*.jsx");

const nomDe = (pfad) => {
  const m = /modules\/([^/]+)\/components\/([^/]+)\.jsx$/.exec(pfad);
  return m ? m[1] + "/" + m[2] : pfad;
};
const PAR_MODUL = {};
for (const pfad of Object.keys(SOURCES)) {
  const m = /modules\/([^/]+)\//.exec(pfad)[1];
  (PAR_MODUL[m] = PAR_MODUL[m] || []).push(pfad);
}

/** Rend UN écran et rapporte ce qu'il a montré. */
async function rendre(pfad, sac = SAC) {
  const r = await _rendre(pfad, sac);
  if (sac === SAC) RAPPORT.push(r);
  return r;
}

async function _rendre(pfad, sac) {
  const nom = nomDe(pfad);
  const noms = propNamen(await SOURCES[pfad]());
  let mod;
  try { mod = await MODULES[pfad](); }
  catch (e) { return { nom, art: "import", detail: String((e && e.message) || e) }; }
  const C = mod.default;
  if (typeof C !== "function") {
    //  31.10.2026 · FEHLER 83 — UN FICHIER SANS DEFAUT N'EST PAS UN FICHIER
    //  SANS ECRAN. `lohn/ZuschlagRegelZusatz` et `koordination/BerichtEingang`
    //  portent trois et quatre composants React NOMMES et aucun defaut : le
    //  glob les voyait, le rendu les laissait tomber, et leur nom dans
    //  `SANS_DEFAUT` les aurait excuses EN SILENCE. On peint donc chaque
    //  export nomme qui est un composant (convention React : majuscule) ;
    //  `art` reste « ohne-default », car c'est le FAIT du fichier et le ⑧
    //  s'appuie dessus.
    const props0 = {};
    for (const n of noms) if (n in sac) props0[n] = sac[n];
    const benannt = Object.keys(mod)
      .filter((k) => typeof mod[k] === "function" && /^[A-Z]/.test(k)).sort();
    const gift = [], cris = [], doublons = [], chutes = [], chutesToutes = [], peints = [];
    let extrait = "";
    for (const k of benannt) {
      const b = await peindre(mod[k], props0);
      if (b.err) {
        chutesToutes.push(nom + "/" + k);
        if (!SANS_PROP_NOMME.has(nom + "/" + k))
          chutes.push(k + " : " + String((b.err && b.err.message) || b.err)
            + " (props absentes : " + noms.filter((n) => !(n in sac)).join(", ") + ")");
        continue;
      }
      peints.push(k);
      for (const g of b.gift) gift.push(k + " → " + g);
      for (const c of b.cris) cris.push(k + " → " + c);
      for (const d of b.doublons) doublons.push(k + " → " + d);
      if (!extrait && b.extrait) extrait = b.extrait;
    }
    return { nom, art: "ohne-default", benannt, peints, gift, cris, doublons,
      chutes, chutesToutes, extrait };
  }

  const props = {};
  for (const n of noms) if (n in sac) props[n] = sac[n];

  //  L'hôte, quand l'écran est un enfant : un composant qui tient le vrai
  //  hook et passe son résultat. Bâti UNE fois — un type de composant
  //  refabriqué à chaque passe serait un composant neuf à chaque fois.
  const h = HOTES[nom];
  const Racine = h ? function Hote(p) { return createElement(C, { ...p, [h[0]]: h[1]() }); } : C;
  const b = await peindre(Racine, props);
  if (b.err) return { nom, art: "absturz", detail: String((b.err && b.err.message) || b.err),
    fehlt: noms.filter((n) => !(n in sac)) };
  return { nom, art: "ok", laenge: b.html.length, gift: b.gift, extrait: b.extrait,
    cris: b.cris, doublons: b.doublons };
}

/**
 * Peint UN composant et rapporte ce qu'il a montré : poisons, cris de React,
 * clefs en double. Sorti de `_rendre` le 31.10.2026 (FEHLER 83) pour servir
 * AUSSI aux exports NOMMÉS d'un fichier sans composant par défaut.
 */
async function peindre(Racine, props) {
  const cris = [];
  const vraiErr = console.error, vraiWarn = console.warn;
  DOUBLONS = [];
  let html = "", err = null;
  for (let passe = 0; passe < 3; passe++) {
    REGISTRE.clear();
    console.error = (...a) => cris.push("E: " + a.map(String).join(" ").slice(0, 200));
    console.warn = (...a) => cris.push("W: " + a.map(String).join(" ").slice(0, 200));
    try { html = renderToStaticMarkup(createElement(Racine, props)); err = null; }
    catch (e) { err = e; }
    finally { console.error = vraiErr; console.warn = vraiWarn; }
    if (err) break;
    let neuf = 0;
    for (const [k, fn] of REGISTRE) {
      if (CACHE.has(k)) continue;
      try { CACHE.set(k, await fn()); } catch { CACHE.set(k, undefined); }
      neuf++;
    }
    if (!neuf) break;
  }
  if (err) return { err };
  const gift = POISONS.filter((p) => html.includes(p))
    .map((p) => p + " ×" + (html.split(p).length - 1));
  const extrait = gift.length
    ? html.slice(Math.max(0, html.indexOf(gift[0].split(" ×")[0]) - 120),
      html.indexOf(gift[0].split(" ×")[0]) + 60).replace(/\s+/g, " ")
    : "";
  return { html, gift, extrait, cris: [...new Set(cris)], doublons: [...new Set(DOUBLONS)] };
}

describe("AUDIT · le monde VT2609 est bien en mémoire", () => {
  it("quinze hommes et trois semaines, sinon ce banc mesure du vide", () => {
    expect(MONDE_OK, "le dump VT2609 est chargé").toBe(true);
    expect(MA.length).toBeGreaterThanOrEqual(15);
    expect(WEEKS.every((w) => !!w.tag), "chaque semaine porte son tag").toBe(true);
  });
});

for (const [modul, pfade] of Object.entries(PAR_MODUL)) {
  describe("AUDIT · rendu hors ligne — " + modul, () => {
    for (const pfad of pfade) {
      const nom = nomDe(pfad);
      // 01.10.2026 . QM3 — LE DELAI PAR DEFAUT ETAIT UN PARI SUR UNE MACHINE
      //  CALME. Ce fichier peint cent quarante-quatre ecrans ; seul, il met
      //  vingt-deux secondes, et dans la suite entiere quatre-vingt-quatre.
      //  Un ecran a donc depasse les vingt secondes par defaut et le banc a
      //  rougi sur la CHARGE de l atelier, pas sur un ecran empoisonne. Le
      //  delai suit ce que ce banc mesure vraiment : un rendu, pas une vitesse.
      it(nom + " se peint sans poison", { timeout: 60000 }, async () => {
        const r = await rendre(pfad);
        if (r.art === "import") {
          expect(SANS_IMPORT.has(nom), nom + " : import impossible — " + r.detail).toBe(true);
          return;
        }
        if (r.art === "ohne-default") {
          expect(SANS_DEFAUT.has(nom), nom + " : aucun composant par défaut").toBe(true);
          //  31.10.2026 · FEHLER 83 — la tolérance ne dispense pas du rendu :
          //  les exports NOMMÉS qui sont des composants sont peints, et ce
          //  qu'ils montrent est mesuré comme pour n'importe quel écran. Sans
          //  cela, un nom dans `SANS_DEFAUT` serait un blanc-seing muet.
          expect(r.chutes, nom + " : export(s) nommé(s) qui tombent au rendu — "
            + r.chutes.join(" | ")).toEqual([]);
          expect(r.gift, nom + " montre un poison : " + r.gift.join(", ")
            + " — « " + r.extrait + " »").toEqual([]);
          expect(r.cris, nom + " fait crier React : " + r.cris.join(" | ")).toEqual([]);
          expect(r.doublons, nom + " rend deux enfants sous la même clef : "
            + r.doublons.join(", ")).toEqual([]);
          //  Et la tolérance ne peut pas devenir un vide : un fichier excusé
          //  qui porte des composants nommés doit en avoir peint au moins un.
          if (r.benannt.length)
            expect(r.peints.length, nom + " : aucun des " + r.benannt.length
              + " export(s) nommé(s) n'a été peint — la tolérance ne mesure plus rien")
              .toBeGreaterThan(0);
          return;
        }
        if (r.art === "absturz") {
          expect(SANS_PROP.has(nom),
            nom + " tombe au rendu : " + r.detail + " (props absentes : " + r.fehlt.join(", ") + ")").toBe(true);
          return;
        }
        expect(r.gift, nom + " montre un poison : " + r.gift.join(", ") + " — « " + r.extrait + " »").toEqual([]);
        expect(r.cris, nom + " fait crier React : " + r.cris.join(" | ")).toEqual([]);
        expect(r.doublons, nom + " rend deux enfants sous la même clef : " + r.doublons.join(", ")).toEqual([]);
      });
    }
  });
}

// ============================================================
//  LA PORTÉE DE CE BANC EST DÉCLARÉE, PAS SUPPOSÉE.
//
//  11.09.2026 (reprise de l'audit) — POURQUOI CE BLOC EXISTE. Le banc rendait
//  « ZÉRO poison » et personne ne pouvait savoir sur QUOI. Mesuré alors :
//  quarante écrans peignaient moins de mille caractères, et QUINZE n'en
//  peignaient AUCUN. Un écran qui ne peint rien ne peut montrer aucun poison :
//  son vert ne dit rien. C'est le « faux vert » que cette maison a déjà payé
//  ailleurs, et il vaut pour l'instrument comme pour l'application.
//
//  Ces trois clauses ne cherchent pas un défaut de l'application : elles
//  gardent l'HONNÊTETÉ du banc. Chacune rougit sur un glissement différent.
// ============================================================
describe("AUDIT · la portée du rendu hors ligne", () => {
  it("⑧ aucune tolérance n'est périmée — un nom excusé doit VRAIMENT tomber", () => {
    // Mesuré le 11.09 : `koordination/TeamleiterBereich` était excusé dans
    // `SANS_PROP` alors qu'il se rendait très bien (1 923 caractères). Une
    // tolérance qui ne sert plus n'est pas inoffensive : elle attend, et le
    // jour où cet écran tombe pour de bon, elle l'excuse en silence.
    const noms = new Set(RAPPORT.map((r) => r.nom));
    const perimees = [
      ...[...SANS_PROP].filter((n) => noms.has(n)
        && !RAPPORT.some((r) => r.nom === n && r.art === "absturz")).map((n) => "SANS_PROP: " + n),
      ...[...SANS_IMPORT].filter((n) => noms.has(n)
        && !RAPPORT.some((r) => r.nom === n && r.art === "import")).map((n) => "SANS_IMPORT: " + n),
      ...[...SANS_DEFAUT].filter((n) => noms.has(n)
        && !RAPPORT.some((r) => r.nom === n && r.art === "ohne-default")).map((n) => "SANS_DEFAUT: " + n),
      //  31.10.2026 · FEHLER 83 — la tolérance par COMPOSANT nommé vieillit
      //  comme les autres : le jour où il ne tombe plus, elle doit partir.
      ...[...SANS_PROP_NOMME].filter((n) => noms.has(n.slice(0, n.lastIndexOf("/")))
        && !RAPPORT.some((r) => (r.chutesToutes || []).includes(n)))
        .map((n) => "SANS_PROP_NOMME: " + n),
    ];
    expect(perimees,
      "tolérance(s) qui n'excusent plus rien, à retirer : " + perimees.join(" | ")).toEqual([]);
  });

  it("⑨ les écrans qui ne peignent RIEN sont exactement ceux-ci, et chacun a sa raison", () => {
    //  Ces dix-huit-là rendent `null` PAR DESSEIN quand il n'y a rien à montrer :
    //  un Wächter sans alerte, un dialogue fermé, un bandeau sans avis, un lien
    //  sans fichier. Leur vide est juste — mais il ne prouve rien sur les
    //  poisons, et il doit donc être NOMMÉ. Le jour où un écran qui peignait
    //  devient blanc, il tombe dans cette liste et ce banc rougit : c'est la
    //  seule façon qu'a un rendu hors ligne de voir un écran s'éteindre.
    const VIDE_PAR_DESSEIN = [ "assistent/WilyFuehrtWeiter", "smart/LageAnkunft", /* 26.12 (zwilling:vier_apps_1226) : ohne Schlüssel oder ohne mitgebrachte Sache nichts ; gemalt in components/vierApps/__tests__/weiter-1226-chromium */ "chat/TeamAnhang", /* 25.12. : Nachricht ohne Anhang → nichts */ "lohn/KonstatMonat", /* 26.12 (lohn:konstat_monat_1226) : `if (!alle.length && !fertig) return null` — sans Schicht à constater, rien ; peint dans lohn/__tests__/jumeau2-konstat-monat-1226 */ "assistent/WilyWeiter", /* 25.12. (S1) : kein nächster Schritt → nichts */ "unterkunft/HausFotos1225", /* 25.12 (SMART-4) : ein Haus ohne Foto zeigt nichts */ "kraftstoff/KopfWocheFilter", "kraftstoff/KopfWocheSatz", "statistik/FinanzenZeit", /* 25.12 (Z2) : sprechen nur, wenn eine andere Zeit gewählt ist ; gemalt in __tests__/zeit-ueberall-1225 */ "kraftstoff/KopfWocheZeile", /* 25.12 (Kraftstoff) : spricht nur, wenn oben eine andere Woche gewählt ist */ "tagesbericht/AblaufTafel", /* 25.12 (Z1) : ordnet nur, was man ihm gibt ; ohne Inhalt nichts (im Leitwerk gesehen, 390 und 1440) */ "verwaltung/ScheineEnde", /* 25.12 (K7) : rend null tant qu aucun Schein ne finit bientôt (peint nourri : vu dans l app montée le 25.12, 390 et 1440) */ "einsatzsteuerung/AusfallVorOrt", "lohn/AusfallVma", "lohn/PfaendungLohnart", "lohn/PfaendungTeil", /* Z4 24.12 : clé éteinte, autre profil ou aucun Ausfall payé → rien ; joués dans l'app montée, calculs dans lohn/__tests__/pfaendung-1224 et ausfall-vor-ort-1224 */ "assistent/JaWarten1224", /* MA-3 24.12 : aucun « Ja » en attente de réseau — rien ; joué dans l'app à 360 */ "assistent/JosanHoert", /* MA-TELEFON 24.12 : Josan n'écoute pas → rien ; peint nourri : assistent/__tests__/josan-telefon-1224-chromium */ "abwesenheit/StundenTrotzAbwesenheit", /* 24.12 : sans jour en double, rien ; peint nourri : lohn/__tests__/ma-lohn-wege-1224 */ "fahrgemeinschaft/FgWartet", /* MA-1 24.12 : une enveloppe autour de la phrase de l'écran ; sans phrase, `return null`, voulu */ "ln/PlanAbgleich", /* 24.12 : sans plan lu ou sans écart avec le Wochenplan → null ; peint nourri dans ln/__tests__/plan-abgleich-karte-1224 */ "statistik/Ohne", /* 24.12 : la note « ohne … » sous un chiffre ; sans donnée, rien ne manque : `return null`, voulu */ "einsatzsteuerung/DispoInsBlock", /* A1 (24.12, seite:ein_block_1224, AUS) : une enveloppe, elle rend ce qu on lui donne ; sans panneau, rien */ "einsatzsteuerung/BaustelleKarte", /* A1 (23.12, baustelle:karte_1223, AUS) : sans Baustelle gelesen, `return null` ; peinte nourrie dans einsatzsteuerung/__tests__/baustelle-karte-1223 */
  "antraege/StatusOffen",   // MA-1 23.12. : rien qui attende, rien de refusé → null ; peint nourri : __tests__/ma1-arbeit-1223/ma1-feierabend-netz-1223

  "tagesbericht/DiktatPruefen",   // FONCTIONS-2 25.12. : kein unsicheres Wort → nichts zu prüfen ; gemalt in der App (390 und 1440), Wörter in stimme-geraet/diktat-bericht
  "koordination/HauptZahl",   // MA-3 23.12. : ohne Inhalt nichts ; sie setzt nur eine Zahl aus einer gelesenen Quelle
  "lohn/ZuVielAbgezogenTeil", "verwaltung/UrlaubProrataPruefen", "verwaltung/UrlaubZuViel",   // A6 24.12. : clés lohn:abzug_erstattung_1224 et urlaub:prorata_fiche_1224 éteintes, ou personne à voir → null ; peints nourris : verwaltung/__tests__/urlaub-zu-viel-1224, lohn/__tests__/paie-1224-zu-viel-knopf et verwaltung/__tests__/urlaub-prorata-fiche-1224
  "lohn/SatzFehltHier", "verwaltung/KostenOffenHier",   // A6 25.12. : kein fehlender Satz, keine offenen Kosten → nichts ; in der App gedrückt (390 und 1440), Regeln in josan-handeln-1223/zwilling-lohn-kosten-1225
  "verwaltung/ScheineEnde",   // Z3 24.12. : ohne Scheine, die enden, keine Zeile ; gemalt in verwaltung/__tests__
  "lohn/IstWarten", "lohn/OhneZusage", "einsatzsteuerung/ZusagenNachziehen",   // JUMEAU-2 26.12. : nichts offen → nichts ; gemalt in jumeau2-konstat-monat-1226 und in der App gedrückt (390 und 1440)
  "lohn/LohnSperreBand",   // A5 24.12. : ohne gefallene Lesung kein Band ; gemalt in lohn/__tests__
  "assistent/JaWarten1224", // MA-3 24.12. : kein « Ja » wartet → nichts ; gemalt in den Versuchen ohne Netz (ma:zwei_geraete_1224)
  "statistik/KostenFehlenLage", "statistik/KostenFehlenZeile", "material/VerlustLohnabzug", // 24.12. : Schalter aus, anderes Profil oder nichts offen → nichts ; ihre Ansichten sind in den eigenen Versuchen gemalt
  "statistik/FehltInKosten",   // 24.12. : nichts fehlt und kein Satz → kein Wort ; gemalt in statistik/__tests__/fehlt-in-kosten-1224
  "statistik/OhneSatz", /* 25.12. : jeder hat einen Stundensatz → nichts ; gemalt in statistik/__tests__/kosten-einmal-1225 */ "statistik/KostenFehlenZeile",   // 24.12. : eine Hülle um FehltInKosten ; nichts fehlt → kein Wort ; gemalt in statistik/__tests__/kosten-fehlen-zeile-1224
  "statistik/Ohne", "statistik/ZahlLoch", "statistik/BetriebZahlen", /* 25.12. : kein Loch → nichts ; gemalt in __tests__/zahl-oeffnet-1224 */ "statistik/ZahlAuf", /* 24.12. : keine Zahl offen → nichts ; gemalt in __tests__/zahl-oeffnet-1224 */   // 24.12. : alles gelesen → kein Vermerk ; gemalt in statistik/__tests__/quellen-gelesen-1224
  "fahrgemeinschaft/VorschlagKorb1224",   // JUMEAU-3 24.12. : nichts entfernt, oder fahrgemeinschaft:vorschlag_korb_1224 aus → nichts ; gemalt in fahrgemeinschaft/__tests__/vorschlag-korb-1224
  "material/KopfWocheMaterial", /* A4 25.12. : nur wenn oben eine ANDERE Woche steht ; gemalt in material/__tests__/woche-oben-1225 */ "unterkunft/Papierkorb1224", "material/Papierkorb1224", "fuhrpark/Papierkorb1224",   // JUMEAU-3 24.12. : leerer Papierkorb, oder fuhrpark:papierkorb_1224 aus → nichts ; gemalt in fuhrpark/__tests__/papierkorb-schirm-1224
  "statistik/InfoLage",   // A6 23.12. : ohne Lesart keine Karte, die bisherigen Kacheln bleiben
      "fuhrpark/FsEintragen1223",   // A4 (23.12) : sans personne, sans profil ou sans le droit « Führerscheine pflegen » → null
      "durchfuehrung/KrankAmTag", "durchfuehrung/LageZuerst",   // A2-TERRAIN (23.12, durchfuehrung:lage_zuerst_1223) : sans Lage lue → null ; peint nourri : durchfuehrung/__tests__/a2-terrain-1223-lage-zuerst
      "smart/RelaisVoll",   // S2-HANDELN (23.12, josan:zwilling_eins_1223) : `r` undefined = éteint → null ; pas lu et liste vide se DISENT ; peint nourri : josan-handeln-1223/relais-rendu.test.jsx
      "koordination/HauptZahl",   // MA-3 (23.12) : le grand chiffre d'une Kachel, nu il n'a pas d'enfant ; peint nourri dans koordination/GfCockpit
      "verwaltung/UrlaubVoraus",   // A3 (23.12) : sans konto, ou sans jour accordé pour l'année suivante → rien ; peint nourri : verwaltung/__tests__/a3-urlaub-voraus-1223
      "diagnose/SystemLage", "verwaltung/PersonalLage",   // A3 INFO-STANDARD (23.12, personal:lage_zuerst_1223) : clé AUS → rien rendu
      "ln/BoxDateienKnopf",   // A2-TERRAIN (23.12, ln:box_datei_zuerst_1223) : rien à ouvrir → null ; peint nourri : ln/__tests__/a2-terrain-1223-box-datei-zuerst
      "fuhrpark/LetzteUebergaben1223",   // CSS-BUERO (23.12, ressourcen:info_1223) : sans véhicule lu → null ; peint nourri : fuhrpark/__tests__/a4-letzte-uebergabe-1223
      "tagesbericht/TagLage",   // A2-TERRAIN (23.12, tagesbericht:lage_zuerst_1223) : rapport pas lu → null ; peint nourri : tagesbericht/__tests__/a2-terrain-1223-tag-lage
      "projekte/HerkunftKopie", "projekte/NichtZugeordnet", "projekte/ProjektUnklar", "projekte/ProjektAuftrag" /* 23.12 : ohne Projekt `if (!id) return null` */, "projekte/ProjektLnListe" /* 24.12 : sans projet ni LN, rien ; peinte nourrie : projekte/__tests__/projekt-ln-liste-1224 */,   // V2 §5.4 (22.12, concept:v2_identitaet_1222) : pas une copie, rien de non attribué, pas d'ambiguïté → null ; peints nourris : projekte/__tests__/identitaet-1222
      "einsatzsteuerung/UnterkunftStand1222", "ln/ZeitbefundZumLn",   // V2 §4.2 (22.12, concept:v2_parcours_1222) : aucun besoin de lit, clé AUS ou rien en attente → null ; peints nourris : v2/modell/__tests__/parcours-verlaengert-1222
      "fuhrpark/FsEintragen1223", /* A4 23.12 : rien sans personne, sans profil ou sans le droit « Führerscheine pflegen » ; peint nourri dans fuhrpark/__tests__/a4-fs-eintragen-1223 */ "fuhrpark/GleichzeitigFrage", /* FUHRPARK-GLEICHZEITIG (18.12, fix:fuhrpark_gleichzeitig_1218) : sans conflit `return null` — rien à demander ; peinte nourrie dans src/modules/fuhrpark/__tests__/gleichzeitig-1218 */ "kraftstoff/GeldAutopilotKarte", /* AUTO-GELD (14.12) : rien sous AUS autopilot:geld_1214 / zwilling:autopilot_1214 ; la vue PEINT dans src/__tests__/auto-geld-1214/geld-autopilot-karte.test.jsx */ "audit/NkFoto1214", "einsatzsteuerung/PlanUnterkunftHinweis", "tagesbericht/KommAutopilotKarte", /* FUSION POSE 3 (14.12, ordre DOK) : NkFoto1214 rien sans référence nkf- ni clé zwilling:uploads_verbunden (peint : ultra-uploads-1214/abweichung-foto l.94) ; PlanUnterkunftHinweis rien sous AUS concept:plan_unterkunft_1214 ou sans Einsatz sans Unterkunft (peint via PlanSendenKnopf : manque-1214/manque-312-282) ; KommAutopilotKarte rien avant la réponse de kommHeuteLesen ni sous AUS autopilot:komm_1214 (peinte : tagesbericht/__tests__/komm-autopilot-karte-1214) */
      "notifications/glockeBuendel1213", "tagesbericht/AutopilotKarte", "tagesbericht/AutopilotNurTitel", /* Z1 AUTO-1214 : sans autopilote ni étape paie/geld, `return null` (peintes : tagesbericht/__tests__/autopilot-cockpit-1214, autopilot-mz-nur-titel-1214) */ "antraege/EinreichenImpakt1213", /* Z1 N3 (13.12) : rendus nus, rien à peindre — BuendelZeile sans paquet ni ligne `return null` (peint : src/__tests__/n3-q2-1213/1-glocken-buendel.test.jsx), EinreichenImpakt sans Antrag ni impact (peint : src/__tests__/n3-q2-1213/6-einreichen-impakt.test.jsx) */
      "kraftstoff/LexofficeVerweis", "projekte/LnStandKarte", "projekte/SollLvMatrix", /* M3 (13.12) : rendus nus, rien à peindre — LexofficeVerweis `if (!v) return null` (peint : kraftstoff/__tests__/lexoffice-tab-1212), LnStandKarte `if (!lnStand) return null` (peint : projekte/__tests__/ln-stand-massgeblich-1211), SollLvMatrix sans projet ni LV (peint : projekte/__tests__/soll-lv-gruppen-1212). */
      "abwesenheit/AbwesenheitWaechter", "abwesenheit/ErsatzSuchenLinks", "ketten/ErsatzWeiter1223", /* 23.12 : ErsatzPlanSenden1223 n'est plus ici, il se peint aussi sans données depuis 74ba056fd8e */ /* 23.12 : rien sans une Schicht à remplacer, rien tant qu'aucun Ersatz n'est choisi ; peints dans a1-krank-zaehlt-nicht-1223 et ersatz-weiter-1223 */ "abwesenheit/MaAuNachreichen", "abwesenheit/MaAntragAktionen", "zeitMeldung/FolgeWaechter" /* M3 L2 vague 2 (C09) : sentinelle, rend null */,   // rien à signaler → pas de bandeau · K3-FIX-MA-AU (30.10) : MaAuNachreichen ne rend rien sans Krankmeldung sans AU, MaAntragAktionen rien sans motif ni Rückfrage (02-M2)
      "abwesenheit/UrlaubArbeitHinweis",   // audit 10.11 Urlaub B1 : `if (!konflikte.length) return null` — sans Urlaub sur un jour travaillé, rien à dire ; sa liste est bancée dans lohn/__tests__/audit1011-urlaub-arbeit-geht-vor (④⑤)
      "abwesenheit/UrlaubGenehmigungZeile", // 30.10.2026 · W1-e : ohne Vorschau `v` (kein Urlaub) nichts; gemalt in abwesenheit/__tests__/k3fix-w1e-urlaub
      "arbeitsunfall/MeineUnfaelle",       // MA-2 (23.12) : sans déclaration lue, `return null` ; lecture ratée = dite ; peinte nourrie (`start`) par son banc
      "antraege/RueckfrageAntworten", /* MA-3 (24.12) : sans Rückfrage, pas de bouton ; peint nourri : __tests__/ma3-rueckfrage-antworten-1224 */ "antraege/MaSonstigeKurz",           // MA-3 (23.12) : sans Vorschuss ni Tausch, il rend la phrase vide de son hôte (`leer`), nue = null ; peinte nourrie : ma-profil/__tests__/ma-sachen-1223
      "anschlaege/AushangWarnung", "lohn/LohnUngeklaertSignal",   // `if (!offen.length) return null` · M3.w11d (22.11) : lohn:gruppe_maid_1122 AUS, ou rien sans maId au nom partagé → null ; peint nourri : m3-w11d-1122/lohn-ungeklaert-signal
      "anschlaege/MaAnschlaege",           // `if (an.liste.length === 0) return null`
      "ln/LnErledigt",                     // M9 (03.12) LN-STRUKTUR C-2 : la coque « ✓ Erledigt » ne peint que ses enfants (aucun sans appelant) ; peinte nourrie : ln-struktur-1203/ln-struktur-c
      "ln/LnStrukturSicht",                // M9 (03.12) LN-STRUKTUR C : sans onglet neuf ouvert (`seg`), rien — la vue LN rend ses onglets d'hier ; peinte nourrie : ln-struktur-1203/ln-struktur-c
      // 07.10.2026 — le bloc de la Mappe « Aushänge zu bestätigen » se tait
      // quand rien n'est lu ou que tout est confirmé : un « tout va bien »
      // fabriqué serait pire qu'un silence. Il PEINT dès que les deux
      // magasins du Brett répondent et qu'un avis attend ; son banc le mesure
      // (modules/anschlaege/__tests__/mappe-aushaenge, avec les vraies règles).
      "anschlaege/MappeAushaenge",
      // 07.10.2026 — la question qu'une analyse qualité pose au Mitarbeiter :
      // sans question qui l'attend, rien à montrer. Il PEINT dès qu'une
      // explication lui est demandée ; son banc le mesure
      // (lib/audit/__tests__/nk-erklaerung-des-mitarbeiters).
      "audit/MaNkErklaerungen",
      "bautagebuch/BautagebuchBuero",      // T48 · 12.11.2026 : `if (!ein) return null` — interrupteur read_from["doku:bautagebuch"] AUS (absent) : le bureau ne voit pas l'onglet ; peint sous AN dans bautagebuch/__tests__/t48-bautagebuch-client
      "bautagebuch/BautagebuchEintrag",    // T48 · 12.11.2026 : `if (!schicht) return null` — sans Schicht, aucune feuille à ouvrir ; la feuille peinte est bancée dans bautagebuch/__tests__/t48-bautagebuch-client
      "bautagebuch/BautagebuchKnopf",      // T48 · 12.11.2026 : `if (!ein || nurLesen || !schicht || !schicht.binSakra) return null` — AUS, ou pas le Sakra de cette Schicht : pas de bouton
      "bautagebuch/BautagebuchHeute",      // A2 · 23.12.2026 : `if (!q || !q.data …) return null` — sans données, clé AUS ou pas le Sakra du jour : rien ; peint dans bautagebuch/__tests__/a2-terrain-1223-heute-knopf
      "bestaetigung/GanzeWocheLeiste",     // `if (!sammel && !neu) return null`
      "bestaetigung/KannNichtMarke1223",    // 23.12.2026 : `if (!absage) return null` — sans « Kann nicht » reçu (ou clé planung:absage_im_plan_1223 AUS) : rien
      // 24.10.2026 · TRAIN 9 rueckzug-sagt-sich-dem-ma — le bandeau « Deine
      // Bestätigung wurde zurückgestellt » : sans statut pendeln motivé
      // (`rueckzugGrund` rend null), rien à dire. Il PEINT dès que la
      // ré-conciliation d'absence a défait la confirmation ; son banc le mesure
      // (modules/bestaetigung/__tests__/t9-rueckzug-sagt-sich-dem-ma).
      "bestaetigung/RueckzugHinweis",
      "bestaetigung/ZuvorBestaetigtMarke",   // M8 21.11 : clé planung:ersetzt_hinweis_1121 AUS (défaut) → `return null` ; AN : rien sans ancien confirmé
      "bestaetigung/SchichtBestaetigung",  // une Schicht qui ne compte pas
      // 29.09.2026 · F4 — `if (!dokument || !G) return null` : sans document
      // NI gabarit, l'aperçu n'a rien à montrer, et une feuille vide avec un
      // bandeau ferait croire à un document qui n'existe pas. Même désaveu que
      // `DokumentPruefDialog` juste en dessous. Cet écran PEINT dès qu'on lui
      // passe les deux ; ses bancs de livraison le mesurent autrement
      // (modules/dateien/__tests__/f4-dokument-ansicht-charte-und-sprachen).
      "dateien/DokumentAnsicht", "diagnose/DivergenzAufheben",   // DivergenzAufheben : aucune marque ouverte, rien à lever (M1 13.11 06:20Z, AUDIT2-1113 reprise ba-08 ; posé sur une ligne existante : ce fichier est cité par numéro)
      "datencenter/DokumentPruefDialog",   // `if (!dok) return null` — boîte fermée
      "datencenter/DokumentPruefung",      // aucun document à contrôler
      // 29.09.2026 · W2 — « wer plant gerade ». Sans liste MESURÉE, le
      // composant ne rend rien du tout, et c'est le contraire d'une panne :
      // `null` n'est pas `[]`. Une pastille « personne » affirmerait que
      // personne ne travaille sur ce Kasten, alors que la seule chose qu'on
      // sache est qu'on n'a pas encore regardé. Il PEINT dès qu'on lui passe
      // une liste ; son banc de livraison le mesure ainsi
      // (modules/einsatzsteuerung/__tests__/w2-plan-konflikte-und-praesenz-schirm).
      "einsatzsteuerung/PlanPraesenz", "einsatzsteuerung/WochePruefen", /* SMART CH9 (12.11.) : sans read_from["smart.zwilling_woche"] = "an" le panneau se tait ; peint dans einsatzsteuerung/__tests__/woche-pruefen. Sur la ligne de la voisine : aucune ligne citée ne bouge. */
      // 30.10.2026 · QCM PK.1 — la liste des remplaçants du plan. Une
      // semaine où personne n'a remplacé personne ne porte pas de liste :
      // `if (!liste.anzahl) return null`, et le plan reste libre. Une
      // section « aucun remplaçant » occuperait l'écran pour dire qu'il
      // n'y a rien à dire. Elle PEINT dès qu'une cellule porte deux noms
      // différents (gemeldet ≠ abgerechnet als) ; son banc de livraison le
      // mesure ainsi (einsatzsteuerung/__tests__/qcm-pk-1-ersatz-liste).
      "einsatzsteuerung/ErsatzListe",
      "einsatzsteuerung/BaustelleKarte",   // A1 23.12, clé baustelle:karte_1223 éteinte : rien avant toute lecture ; peinte nourrie dans son propre banc
      // 08.10.2026 · Wortlaut 474 — la rangée des dépliants de la Dispo n'est
      // qu'un rangement : au bureau (sans `telefon`) elle rend ses enfants
      // tels quels, et sans enfants elle ne rend rien. Elle peint au
      // téléphone autour des panneaux de PlanEdit ; son banc la mesure ainsi
      // (src/__tests__/wortlaut-474-portrait.test.js).
      "einsatzsteuerung/DispoFalten",
      "fuhrpark/FuhrparkWaechter", "fuhrpark/FahrzeugAkte" /* HF 18.11 : rien sous AUS fuhrpark:fahrzeug_akte ; peint sous AN dans fuhrpark/__tests__/hf-1118-fahrzeug-akte ⑦ */, "fuhrpark/FuehrerscheinWaechter", "fuhrpark/AnfrageZuordnen", "fuhrpark/ReparaturFreigabe", "fuhrpark/SchadenMelden", "kraftstoff/RueckzahlungAusnahmen", /* KS-04 (C5, 14.11.2026) : `if (!ausnahmeAn() || !darfAusnahmeSehen(...)) return null` — interrupteur kraftstoff:rueckzahlung_ausnahme AUS par défaut ; il PEINT allumé : src/modules/kraftstoff/__tests__/t10-die-ausnahme-des-tankmanagers.test.js */        // les Wächter ne peignent que l'alerte ; T02 (12.11.2026, M1.ba-05) SchadenMelden : `if (!schadenJedesFahrzeugAn({ an }) || nurLesen) return null` — interrupteur fuhrpark:schaden_jedes_fahrzeug AUS par défaut, le profil d'aujourd'hui ; il PEINT allumé : src/__tests__/t02-schaden/t02-schaden-jedes-fahrzeug.test.jsx. Sur la ligne de son voisin : aucune ligne citée ne bouge. · FZ-02 (09-K6, 09-K5) : le permis monté par FuhrparkWaechter ; AnfrageZuordnen sans demande (ou clé AUS) ne peint rien, peint par FuhrparkBereich (banc fz02-fristen-glocken)
      "koordination/GfAbteilungLeiste", /* T45.5 (19.11.2026) : sans read_from["gf:abteilung_steuerung_1119"]="an", hors profil chefin ou hors groupe d Abteilung, rien ne se peint ; peint dans koordination/__tests__/t45-5-gf-abteilung-steuerung (GfAbteilungLeisteSicht). */ "koordination/KoordinationWaechter", "projekte/LvWaechter",   // lv-lose L4 (09.11.2026) : la cloche LV, un Wächter comme les autres
      "kraftstoff/DateiLink", "kraftstoff/ChatZuruecknehmenKnopf" /* 21.11 (n°27, complément) : sans message (`nachricht`), pas de bouton — monté par TransaktionsChat sous la clé AUS kraftstoff:chat_zuruecknehmen_knopf_1121; son geste (chatZuruecknehmenKlick) est bancé par le lot */, "kraftstoff/FahrtenWahl", "kraftstoff/FreigabeFahrten", "kraftstoff/TagAbsageGruende" /* T45.2 (18.11, M6.diag) : sans jour décoché, aucun motif à demander (`if (!tage.length) return null`) ; monté seulement sous AN kraftstoff:tag_absage_grund_1119 ; il PEINT dans t45-tank-tagesabsage/tag-absage-r9-browser */,   // DateiLink : `if (!dateiId) return null` ; cs4n 09.11.2026 : sans jours de Schicht (FahrtenWahl) ou sans Anfrage multi-jours (FreigabeFahrten), rien à choisir — ils PEIGNENT dans kraftstoff/__tests__/cs4n-mehrtage-ma-schirm et cs4n-mehrtage-leitstand
      "kraftstoff/KraftstoffWaechter", "kraftstoff/LeitstandDoppelbelege", "kraftstoff/KraftstoffDossier", "kraftstoff/OffenOhneBeleg" /* 28.11 M3 KV2 : `if (!belegTeilannahmeAn()) return null` — clé kraftstoff:beleg_teilannahme_1128 AUS ; il PEINT allumé (kraftstoff/__tests__/beleg-teilannahme.test.jsx) */, "kraftstoff/LexofficeStatus" /* M9 (01.12) lexoffice-tankbeleg : sans ligne de suivi kraftstoff_lexoffice_belege (hors ligne : aucune), rien à dire — et LeitstandBelege ne le monte que sous kraftstoff:lexoffice_status_1201 ; il PEINT avec des lignes (kraftstoff/__tests__/lexoffice-status.test.jsx) */,   // 27.10.2026 (R3.2) : sans Beleg refusé comme doublon, rien à décider — il PEINT dès qu’un essai attend (kraftstoff/__tests__/r32-doppelbeleg-sperre) ; 12.11.2026 (M2.reste-non-fait, Wortlaut 523 ①) : KraftstoffDossier rend `null` sous l’interrupteur AUS kraftstoff:wochen_archiv — il PEINT allumé (m2-reste-1112/k523-1-kraftstoff-wochenarchiv)
      "notifications/GlockeAngekuendigt", "smart/LageAngekuendigt", /* 25.12 (FONCTIONS-1) : clé zwilling:angekuendigt_1225 éteinte ou rien d annoncé : rien */ "ln/LnPruefPanel", "ln/LnHinweise", /* 25.12 : le même panneau et le bandeau des autres semaines, sans données rien ; peint dans ln-hinweise-1225 */ "ln/LnDrehAnsicht",                   // liste vide · HF22 (17.11) : LnDateiVorschau sans pièce = DateiVorschau sans pièce = rien ; peint dans hf22/ln-drehen-ansicht et hf22/ln-drehen-buehne
      // 30.09.2026 · Wortlaut 263 ② — `if (!dokument || !gabarit) return null`.
      // L'écran de correction du Leistungsnachweis-Manager se monte DANS
      // `dateien/DokumentAnsicht`, qui ne l'ouvre que sur un document et son
      // gabarit ; sans les deux, il n'a aucune case à offrir, et une grille de
      // champs vides ferait croire à un Leistungsnachweis qui n'existe pas.
      // Même désaveu que l'aperçu qui le porte, deux lignes plus haut. Il PEINT
      // dès qu'on lui passe les deux, et son banc de livraison le mesure ainsi
      // (lib/__tests__/wortlaut-263-der-ln-wird-digital, bloc « l'écran rendu
      // offre la correction »).
      "ln/LnwBearbeiten",
      "arbeitsunfall/MeineUnfaelle", /* MA-2 (23.12.2026) : sans eigene Unfallmeldung (oder vor der Antwort) steht dort nichts */
      "lohn/KonstatMonat", /* 26.12 (lohn:konstat_monat_1226) : `if (!alle.length && !fertig) return null` — sans Schicht à constater, rien ; peint dans lohn/__tests__/jumeau2-konstat-monat-1226 */ "assistent/WilyWeiter", /* 25.12 (josan:wily_denkt_weiter_1225) : `if (!schritte.length) return null` — sans suite à proposer, rien sous la carte */ "mitteilungen/PlanVorher", /* 25.12 (planung:plan_ersetzt_ungelesen_1225) : rien tant que le message n a remplace aucun plan */ "material/MaterialWaechter", "material/VerlustMaMelden", /* H-MAT volet MA (12.11.2026, M1.ba-16) : `if (nurLesen || !clean(maName) || !verlustMaAn({ an })) return null` — les deux clés material:verlust_nachtraeglich (an) ET material.ma_verlust_melden (ein), AUS par défaut : l'écran MA d'aujourd'hui à l'octet (banc h-mat-verlust/verlust-ma.test.jsx ①④) */ "material/VerlustMelden", /* H-MAT-VERLUST (12.11.2026, M1.ba-05) : `if (!verlustNachtraeglichAn({ an }) || !darf) return null` — interrupteur material:verlust_nachtraeglich AUS par défaut : l'écran d'aujourd'hui, aucun bouton ; il PEINT allumé pour qui écrit le matériel : src/__tests__/h-mat-verlust/verlust-nachtraeglich.test.jsx (⑥). Sur la ligne de sa voisine : aucune ligne citée ne bouge. */ "lohn/AbwesenheitHinweise", "lohn/AzkMonatsentscheid", /* 05.11.2026 · AZK-Monatsentscheid : `if (!zeilen.length) return null` (modules/lohn/components/AzkMonatsentscheid.jsx) — ohne Mitarbeiter mit AZK-Bewegung im Monat gibt es nichts zu entscheiden ; genährt MALT er (modules/lohn/__tests__/azk-monatsentscheid.test.js, Übersicht). Auf der Zeile seiner Nachbarin : keine zitierte Zeile bewegt sich. */ /* 30.10.2026 · LOS-B1 B5 (Nachtrag K3-B6) : `if (!krank.length && !kuerzung.length) return null` (modules/lohn/components/AbwesenheitHinweise.jsx l.36). Der Sack dieses Banks trägt weder `antraege` noch `sd`, also bleiben beide Fakten leer — ohne Krankheitswochen und ohne Kürzung hat der Hinweiskasten nichts zu sagen. Ein gemalter leerer Kasten hieße « keine 7. Krankheitswoche, keine gekürzten Tage » : eine Aussage, die dieser Schirm aus leeren Props nicht treffen kann. Er MALT genährt, GEMESSEN und nicht vermutet — modules/lohn/__tests__/k3-b6-nachtrag-abwesenheit-hinweise-genaehrt : ② füttert die echten Regeln und erwartet `data-anker="lohn-krank-7-woche"` UND `data-anker="lohn-urlaub-kuerzung-unbezahlt"` im HTML (samt der vier Gifte dieses Banks, keines davon drin), ③ jede Hälfte für sich, ④ hält das Schweigen ohne Props fest. Auf der Zeile seiner Nachbarin gesetzt: keine zitierte Zeile bewegt sich. */
      "notation/MaStellungnahme",          // `if (st.laedt || !st.liste.length) return null`
      "notation/StellungnahmeBanner",      // aucun avis ouvert sur la Baustelle
      // 30.09.2026 · P5 — `if (!bar.eintraege.length) return null`. La barre
      // mobile se construit à partir du MENU du profil : sans menu, elle n'a
      // aucune entrée, et une barre vide collée au bas de l'écran serait un
      // meuble qui ne mène nulle part. Elle peint dès qu'on lui passe `nav` ;
      // son banc de livraison la mesure ainsi (p3.coque, section 8).
      "schale/Mobbar",
      // 22.10.2026 · SIM5/O1 — `if (!nacht) return null` (l. 39). La pièce
      // qui énonce la règle du changement d'heure ne paraît que dans la
      // SEMAINE qui porte la nuit de bascule : deux fois l'an. Un encart de
      // règle affiché les cinquante autres semaines serait un avertissement
      // sans objet, et la maison en a déjà payé le prix ailleurs. ELLE PEINT
      // dès qu'on lui passe le lundi d'une telle semaine, et son banc de
      // livraison la mesure ainsi, rendue par `renderToStaticMarkup`
      // (modules/schale/__tests__/sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel,
      // bloc ③ : la phrase de règle, « 25 Stunden » et « 23 Stunden »).
      // INSCRITE EN RETARD, ET C'EST MA DETTE : la pièce est née le 21.10 avec
      // mon lot X18 et je ne l'avais pas déclarée ici, donc la clause ⑨
      // comptait 33 écrans muets pour 32 inscrits. La liste reste EXHAUSTIVE
      // et chaque entrée garde sa raison — c'est son contrat, pas un
      // assouplissement.
      "schale/ZeitumstellungHinweis",
      "tagesbericht/VerlaufAbdeckung",   // Z1 fusion (13.12, V394 ligne 394) : clé zwilling:verlauf_ehrlich_1213 AUS ou sans couverture à dire → `return null` ; peint nourri : src/__tests__/v394-verlauf-1213 (Netz « Verlauf: n von 4 Wochen »)
      // 07.10.2026 · SMART v2 — les écrans de Josan ne peignent pas sans leur
      // objet : la bande sans `beifahrer` (la file pas lue par la coque), le
      // bouton sans porte `onOeffnen`, la Lage sans `lage`, la provenance sans
      // `herkunft`. Une bande, un bouton ou une Lage vides seraient des meubles
      // sans contenu. Ils PEIGNENT avec ce que la coque leur donne, nourris par
      // les vrais producteurs : modules/smart/__tests__/smart-schirme-gemalt
      // (bande, bouton, Lage) et lib/smart/__tests__/smart-i-herkunft.
      "smart/Herkunft",
      "smart/DimensionFuss", "smart/KompassAngaben", "smart/Vorschau1226", /* 26.12 (CSS-BUERO) : Fuß, Angaben und Fächer der Lage ; ohne Dimension, ohne Eintrag, ohne Liste nichts ; peints nourris : a6-smart-1226/alt-bleibt, vorschau-1226 */ "smart/JosanBand", "smart/JosanTat", "smart/JosanTatKarte",   /* S5 (24.12) : sans une chose de la liste, Josan ne fait rien ; peint nourri dans smart/__tests__/josan-tut-es-1224 */
      "smart/JosanKnopf", "smart/KiSchalter",   /* 12.11 (train 36) : sans read_from[smart.ki_knopf] = ein ET le droit sonder.josan_ki, rien (AUS = DOM d aujourd hui) ; peint dans modules/smart/__tests__/ki-schalter-sichtbar */
      "smart/Lage", "smart/LageKetten", "smart/LageHilfe", /* S5-LAGE (23.12) : ni droit aux comptes, ni bilan : le bloc n'existe pas ; peint dans band-messung-1223 */ "smart/LageTag", "smart/WennZahl", /* S5 (24.12) : clés éteintes ou écran sans simulation : aucun bouton ; peint dans wenn-zahl-1224 */ /* sans le monde jugé (josan:zwilling_eins_1223 AUS) : rien ; le contenu est celui de ProfilTag */ /* SMART CH7 (12.11.) : sans `ketten` (interrupteur smart.kette_kompass AUS) la vue se tait ; peinte dans modules/smart/__tests__/lage-ketten-gerendert. Sur la ligne de la voisine : aucune ligne citée ne bouge. */ "smart/LageZiele", /* Hotfix 02.11. : ohne Datenquelle (QueryClient) und ohne offene Ziele schweigt der Block ; gemalt in src/__tests__/hotfix-0211-ziele-alle-abteilungen-empfang (LageZieleTafel). Auf der Zeile der Nachbarin : keine zitierte Zeile bewegt sich. */ "assistent/JosanVorwarnung", /* JA7 (12.11.) : interrupteur josan.vorwarnen AUS, ou rien à prévenir → la carte se tait ; peinte EIN dans modules/smart/__tests__/josan-vorwarnen. Sur la ligne de la voisine : aucune ligne citée ne bouge. */ "smart/WarumZahl", /* S4-VERBUNDEN (23.12.) : interrupteur josan:zwilling_eins_1223 AUS → « Warum? » se tait ; ses contenus sont jugés dans src/lib/smart/__tests__/herkunft-zahlen-1223. */ "smart/VerbundenKnopf", /* SMART CH5 (12.11.) : interrupteur smart.verbunden_alle AUS → le bouton se tait ; peint EIN dans modules/smart/__tests__/verbunden-acht (②). Sur la ligne de la voisine : aucune ligne citée ne bouge. */ "notifications/PushEinladung", /* 03.11.2026 (design/lage-real, nachgetragen) : die Einladung zu den Benachrichtigungen schweigt ohne bereites Gerät (kein Push-Support, schon abonniert oder « Später ») ; gemalt in src/__tests__/hotfix-0311/push-einladung. Auf der Zeile der Nachbarin : keine zitierte Zeile bewegt sich. */
      // 01.10.2026 · Wortlaut 322 : le veilleur de l'Unterkunft. Il tourne en
      // arrière-plan, inscrit des candidats et sonne ; il ne peint rien, comme
      // les trois autres veilleurs de cette liste.
      "unterkunft/UnterkunftWaechter", "verwaltung/UebertragVerfallWaechter", "verwaltung/UrlaubJahreswechselKnopf", /* P1 P37 (lu, repris par M1.a2-ma) : `if (!luAn(LU_SCHALTER.JAHRESWECHSEL) || !liste.length …) return null` — clé AUS, le bouton ne peint rien */ // 30.10 · Audit 18-K4 : le veilleur du report échu (01.04) — il booke la marque et sa ligne de Verlauf, il ne peint rien. Posé sur la ligne de son voisin : aucune ligne citée ne bouge.
      // 07.10.2026 · SMART v2 — cinq hôtes qui ne peignent que ce qu'on leur
      // donne, et dont le silence est la règle écrite dans le composant :
      // `ketten/AufgabenKetteBlock` sans code de chaîne connu (un bouton qui ne
      // nomme pas sa chaîne en ouvrirait une que personne n'a choisie) ;
      // `smart/Herkunft` sans provenance (pas de « Warum ? » qui ouvre du
      // vide, lib/smart/herkunft.js) ; `smart/JosanBand` sans bande lue, ou
      // quand le Kompass est déjà sur l'écran, ou quand rien ne presse (« le
      // silence quand il n'a rien à dire », lib/smart/beifahrer.js) ;
      // `smart/JosanKnopf` sans geste d'ouverture (un bouton qui ne mène
      // nulle part) ; `smart/Lage` sans Lage calculée. Chacun peint dès qu'on
      // lui passe sa donnée ; leurs bancs de livraison le mesurent
      // (lib/smart/__tests__, modules/ketten/__tests__).
      //
      // 07.10.2026, plus tard — ET LE VIDE DES QUATRE ÉCRANS SMART EST
      // DÉSORMAIS CONTREDIT PAR UN RENDU, ce qui est la seule chose qui rende
      // cette excuse honnête. Quand ils sont tombés dans cette liste, AUCUN
      // banc ne les MONTAIT avec leur prop : on écrivait une raison sans
      // contrepartie, et un écran qui se serait éteint pour de bon aurait eu
      // la même tête. Ils ont maintenant la leur,
      // modules/smart/__tests__/smart-band-knopf-lage-gerendert, qui les rend
      // nourris et mesure que la bande DIT une file non lue au lieu de se
      // taire, que le bouton ne se peint pas sans porte, qu une dimension
      // muette ne se confond pas avec une dimension à zéro, et qu aucune
      // phrase ne porte de chiffre.
      "ketten/AufgabenKetteBlock",
      "ketten/KundeFrage1224", "ketten/NaechsterSchritt1224", // A1 24.12 : sans kette, sans geste ou sans prochain pas : rien (par dessein) ; NOURRIS : modules/ketten/__tests__/naechster-schritt-1224.test.jsx
      "ketten/KetteSteuerung", // K3/fn-kette : « Kette abbrechen » sans chaîne en cours, sans onAbbrechen ou sans rôle Disposition ne peint rien (par dessein) ; NOURRI : modules/ketten/__tests__/fn-kette-abbrechen-wiederholen.test.js
      "smart/Herkunft",
      "smart/JosanBand",
      "smart/JosanKnopf",
      "smart/Lage",
      // 08.10.2026 · Wortlaut 455, lot C — le tiroir de Josan FERMÉ (ou sans
      // geste de fermeture) et la carte d'un ordre SANS ordre ne peignent rien ;
      // nourris, ils peignent et disent ce qui manque
      // (modules/smart/__tests__/w455-c-schirme-gerendert).
      "smart/JosanTiroir",
      "assistent/AuftragKarte", "assistent/AntwortDimensionen", /* 12.11. · G6/G7 (RAPPORT m2-josan-suite) : sans entrée de réponse qui nomme un objet, et sans read_from["josan.dimensionen"] = "ein" chez l'hôte, rien ne se peint ; peint dans modules/assistent/__tests__/dimensionen-g567. */ "tagesbericht/AuftraegeBlock", /* G1 (25.11.2026, clé tagesbericht:auftrag) : sans Auftrag du jour (lecture vide, ou clé AUS : la démo rend une liste vide) le bloc « Aufträge » se tait ; peint nourri dans modules/tagesbericht/__tests__/auftrag-bloecke ① (titre, fonction, Frist, état). Sur la ligne de la voisine : aucune ligne citée ne bouge. */ "tagesbericht/GeplantBlock", /* F1 (25.11.2026, fiche TB.2 FICHE 3, clé tagesbericht:schnell) : sans dernier rapport dans les 14 jours, ou sans Punkt encore à reprendre, le bloc « Seit deinem letzten Bericht » se tait ; peint nourri dans modules/tagesbericht/__tests__/schnell-ansicht (cas 4, 6, 8, 9). Sur la ligne de la voisine : aucune ligne citée ne bouge. */ "tagesbericht/MeineDatenStufen", /* A+3 (25.11.2026, TB.2, DSGVO des étapes) : sous « Meine Daten », seulement si l'Auskunft du serveur rend une section dialog / ziele / vertretung (chacune sous sa clé) ; sans elle, rien n'est monté (l'écran d'A+2 au bit près) ; peint nourri dans modules/tagesbericht/__tests__/meine-daten-stufen. Sur la même ligne : aucune ligne citée ne bouge. */
      // 25.11.2026 · A+2b (Angaben Art. 13, 20261125330000) : `if (!an) return null` — l'éditeur de la GF ne se montre que sous
      // read_from["tagesbericht:modul"] = "an" (absent au rendu hors ligne) ; peint nourri dans
      // modules/tagesbericht/__tests__/hinweis-angaben (④ ⑤, clé du module « an »).
      "tagesbericht/HinweisAngaben",
      // 08.10.2026 · lot G (FG §20) — l'indicateur d'une Schicht sans plan de
      // covoiturage se tait (`KEIN_PLAN`) : un « 0 voiture » affirmerait un
      // plan qui n'existe pas. Il peint dès qu'une Schicht a son plan.
  "fahrgemeinschaft/FahrerImPlan1223",   // Z5 23.12 : enveloppe du nom du conducteur ; sans contenu passé, rien
      "fahrgemeinschaft/FgSchichtIndikator", "dispoteam/DispoTeamKopf", "dispoteam/DispoTeamLeiste", // Dispo-Team (03.11.2026) : `if (!email) return null` (DispoTeamKopf.jsx l.37, DispoTeamLeiste.jsx l.23) — ohne angemeldete Dispo-Person kein Team, und die Leiste nur auf einem Schirm der Kommunikation-Zentrale ; ein leerer Stapel hiesse « niemand da ». Beide MALEN genährt (modules/dispoteam/__tests__/dispoteam-schirme-gerendert). Auf die Zeile einer Nachbarin gesetzt : keine zitierte Zeile rückt.
      // 08.10.2026 · lot 522 : la sentinelle du refus de `notify` rend null
      // par dessein ; sa voix est un toast, posé quand `notifyForm.js` émet le
      // refus. Sa contrepartie la monte et mesure le toast (phrase, motif,
      // statut, silence après démontage) :
      // modules/notifications/__tests__/lot522-notify-abweisung-gerendert.
      "notifications/ErledigtWaechter", "notifications/GlockeReich", /* A5 23.12 : une sentinelle, et la ligne d'une cloche — clés éteintes, rien ; peinte dans notifications/__tests__/a5-info-standard-1223 */ "notifications/NotifyAbweisung", "notifications/PushErreichbarkeit", /* train 25 · 07.11.2026 (A.t24, m1 de C.rel-t25) : notif-bout-en-bout D1 — sans chiffres (démo, fonction non posée, pas de droit) la ligne « 📵 N Mitarbeiter ohne verbundenes Handy » ne peint rien et la cloche reste telle quelle (PushErreichbarkeit.jsx:15-17) ; peinte nourrie dans src/__tests__/notif-bout-en-bout/d1-telefon-nicht-verbunden.test.jsx */ "notifications/PushAufsHandy", // rappels-push P3 (06.11.2026) : `null` sans réponse du serveur (push_abdeckung) ou sur un téléphone — jamais sur un doute ; il PEINT nourri (src/__tests__/rappels-push/push-aufs-handy.test.jsx ④)
      // 22.10.2026 · X18 (ABW-X18-DST-01), arrivé par la fusion d'intégration
      // de la ligne Istzeiten — `if (!umstellungsNacht(montag)) return null` :
      // la règle du changement d'heure ne parle que la semaine qui porte la
      // bascule (« un écran qui l'annoncerait cinquante-deux fois par an
      // n'apprendrait plus rien la semaine où il compte »). Sa contrepartie
      // le rend NOURRI, les deux bascules et les cinq langues :
      // modules/schale/__tests__/sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel.
      // 23.10.2026 · SIM5 lot A — TROIS ECRANS A MOI, INSCRITS EN RETARD, ET
      // C'EST MA DETTE : meme cas que la piece du lot X18 declaree plus haut
      // (l.510-515), et je reprends ses mots parce qu'ils sont justes — « la
      // liste reste EXHAUSTIVE et chaque entree garde sa raison, c'est son
      // contrat, pas un assouplissement ».
      //  · `lohn/IstzeitFehltHinweis` (456df84a0) : `tageOhneIstzeit` vide ->
      //    rien a dire ; une phrase « toutes les Istzeiten sont la » serait une
      //    affirmation que ce composant ne sait pas faire.
      //  · `ln/IstNachAblageHinweis` (f6ab31974) : aucun releve arrive apres la
      //    pose -> `istNachAblageHinweis` rend `null` a zero, par dessein.
      //  · `verwaltung/SchulungOrtFeld` (ce lot) : `if (!form) return null` —
      //    sans formulaire ouvert, un champ de lieu n'a rien a border.
      // JE LES AI POUSSES SANS VOIR CE ROUGE. Les deux premiers manquaient
      // DEJA a c042973c0 : la clause ⑨ comptait 35 ecrans muets pour 33
      // inscrits, et je ne l'ai su qu'en jouant la suite COMPLETE — la suite
      // voisine de chaque lot etait verte. Chacun PEINT des qu'on le nourrit,
      // et son propre banc le mesure ainsi (le ⑭ de
      // modules/verwaltung/__tests__/sim5-schulung-avis-ort-und-datum pour le
      // troisieme).
      "lohn/IstzeitFehltHinweis", "lohn/SammelRuecknahmeKnopf", "abwesenheit/MaAntragZurueckziehen", "statistik/KundenAuswertung", // K3/fn-retours : `if (!an || !darf || monatZu) return null` + sans Freigabe rien à zurücknehmen — interrupteur `lohn:sammelruecknahme` éteint par défaut ; il PEINT allumé avec des Freigaben (lohn/__tests__/k3-fn-retours-sammel-ruecknahme-knopf, ②). // MaAntragZurueckziehen : même règle (`!an || nurLesen || demande tranchée`), interrupteur `abwesenheit:selbstrueckzug` ; PEINT allumé (abwesenheit/__tests__/k3-fn-retours-selbstrueckzug-knopf, ②). // K20.7 (30.10.2026) : `if (!zeilen.length) return null` (KundenAuswertung.jsx l.26) — sans lignes client, l'évaluation n'a pas d'objet ; elle PEINT nourrie (__tests__/cockpit/k4-k20-7-je-kunde). Posée sur la ligne d'une voisine : aucune ligne citée ne bouge.
      "dispoteam/BearbeitetGerade", /* Lot E (11.11.2026) : `if (!namen.length) return null` — solange niemand ANDERES die Fiche bearbeitet, gibt es nichts zu sagen (ein leerer Hinweis hiesse « jemand ist da ») ; er MALT, sobald der Kanal eine Kollegin nennt : modules/dispoteam/__tests__/lot-e-bearbeitet-gerade (⑥) und lot-e-bearbeitet-browser (①). Auf der Zeile der Nachbarin : keine zitierte Zeile bewegt sich. */ "todo/ErinnerungenSenden", /* fn-rappels : `if (!anzahl && phase !== "fertig") return null` — ohne fällige Aufgabe (und ohne Schreibrecht) kein Knopf ; er MALT sobald eine Aufgabe fällig ist : modules/todo/__tests__/fn-rappels-erinnerungen-knopf. */ "ln/IstNachAblageHinweis", "material/LagerWarnung", "material/MatCodeWarnung", // EXT-02b M1 (28.10) : `if (!doppelt.length) return null` — sans code double, rien à dire ; NOURRIE : modules/material/__tests__/ext02b-m1-doppelte-codes-werden-genannt. // r35 M2 (27.10) : `if (!h) return null` — Bestand reicht (oder keine Menge), nichts zu warnen ; ein leerer Chip hiesse « Engpass ». NOURRI : modules/material/__tests__/r35-m2-lager-im-plan
      // W2 · 26.10.2026 — la liste des Pflichtangaben d'une période et leur
      // quittance : `null` quand rien n'est ouvert ni quittancé. Elle peint dès
      // qu'on la nourrit (modules/ln/__tests__/w2-pflicht-quittung, Q ③).
      "ln/PflichtOffen", "ln/LnEinreichungen", "ln/LnPruefDialog", "ln/LnPlanLuecken", /* K3-LN-MITTEL (Audit 13-M1/M2, 12-4/7) : `if (!wert) return null` — le dialogue n'existe qu'après le geste ; `if (!liste.length) return null` — sans Baustelle sautée, rien à dire. NOURRIS : modules/ln/__tests__/k3-ln-mittel-postfach-pruefen, lib/__tests__/k3-ln-mittel-plan-luecken. */ // R35 N1 (28.10.2026) : `if (!liste.length) return null` — sans remise, la box n'a rien à lister ; elle PEINT nourrie (modules/ln/__tests__/r35-n1-pf1-ein-ln-eine-lesung, N1 ③). Posée sur la ligne de sa voisine : aucune ligne citée ne bouge.
      "verwaltung/SchulungOrtFeld", "einsatzsteuerung/NichtGesendetMarke", "einsatzsteuerung/KontingentMarke", "einsatzsteuerung/KontingentPanel", /* HF 20.11 (planung:vertrag_kontingent_durchgehend_1120) : KontingentPanel rend `null` sans jugement ni `schliessen` (il n'existe qu'ouvert par la pastille) ; il PEINT nourri : src/__tests__/hf-kontingent-durchgehend-1120/pastille-cliquable (Chromium). */ /* HOTFIX 19.11.2026 (Planung nach Vertrag) : `if (!urteil || !urteil.stufe) return null` — le jugement vaut `null` sous read_from["planung:vertrag_kontingent_1119"] AUS (l'écran d'hier) et le sac de ce banc n'en porte pas ; elle PEINT nourrie : lib/planung/__tests__/vertrags-kontingent-zelle-1119 (pastille courte, message entier, sans contrat ; AUS → ""). Posée sur la ligne d'une voisine : aucune ligne citée ne bouge. */ "bestaetigung/ErinnerungVermerk",   // LAUF 4 · ma-erreichbarkeit D1 (06.11 ; D5 au 39) : rendent `null` sans marque à poser ; peints nourris par src/__tests__/ma-erreichbarkeit/
      // K3/fn-datencenter : `statistik/BefundRueckwege` rend `null` sans droit « kosten » ou sans geste
      // possible pour l'état du Befund ; `datencenter/DatencenterPlan` rend `null` sans plan ouvert.
      // Les deux PEIGNENT nourris : modules/statistik/__tests__/fn-befund-rueckwege-am-schirm (droits)
      // et modules/datencenter/__tests__/fn-aktionsplan-am-schirm (panneau, étapes).
      "statistik/BefundRueckwege", "datencenter/DatencenterPlan",
      // K3/fn-datencenter (« Ziel zuordnen ») : `datencenter/ZielWahl` et `datencenter/DatencenterZuordnen` rendent
      // `null` tant qu'aucune pièce n'est choisie (`if (!stueck) return null`). Ils PEIGNENT nourris :
      // modules/datencenter/__tests__/fn-ziel-zuordnen-am-schirm (sélecteur sans valeur d'avance).
      "datencenter/ZielWahl", "datencenter/DatencenterZuordnen",
      // 23.10.2026 · O6, A15 ② — le panneau des tâches « chercher le logement »
      // du Unterkunft-Manager. `if (!liste.length) return null` : une section
      // vide dirait « il y a du travail » là où il n'y en a pas, et la règle de
      // l'écran voisin vaut ici (« `null` n'est pas `[]` »,
      // UnterkunftEntscheidung.jsx l.236-238). Il est PUR : ses tâches arrivent
      // en props, composées par le cockpit — le sac de ce banc ne porte pas
      // `aufgaben`, donc il se tait ici PAR DESSEIN. Sa contrepartie le rend
      // NOURRI (le nom en tête, le lieu, les nuits) :
      // modules/unterkunft/__tests__/sim5-a15-la-tache-du-manager-se-voit-a-l-ecran.
      "unterkunft/UnterkunftSucheAufgaben", "unterkunft/MaUnterkunftKommend", // R34 U5 : `if (!liste.length) return null` — sans séjour à venir, rien à dire ; NOURRI : modules/unterkunft/__tests__/r34-u5-ma-sieht-kommende-unterkunft
      "verwaltung/SchulungOrtFeld", "audit/NachfassMarke", "lohn/SammelFreigabeKnopf", /* Fall A (30.10.2026, K4-TRAIN-FIX) : `if (kandidaten.length < 2) return null` (lohn/SammelFreigabeKnopf.jsx l.26). Le sac de ce banc ne porte PAS `zeilen` : le defaut `zeilen = []` (l.19) s applique, `kandidaten` est vide, et une « Sammel »-Freigabe de moins de deux lignes n a pas d objet. CE N EST PAS le droit qui le tait, MESURE et non suppose : ce banc sert `darf: true` (l.202 de ce fichier), donc `if (!darf) return null` (l.22, defaut `darf = false` l.20) ne joue pas ici ; le droit `lohn` vaut pour l ecran reel (SammelFreigabeKnopf.jsx l.7-8), pas pour ce sac. Il PEINT des qu on lui passe deux candidats et le droit, et son banc le mesure ainsi — modules/lohn/__tests__/k3-lohn-sammelfreigabe-15-h1, qui attend `data-anker="lohn.sammelfreigabe"` dans le HTML. Pose sur la ligne de sa voisine : aucune ligne citee ne bouge. */ // TRAIN 5 (23.10) : `if (!eintrag || !eintrag.ts) return null` — sans relance posee, la carte du decideur n a rien a dire ; une marque vide affirmerait un pointage qui n a pas eu lieu. Elle PEINT des qu on lui passe un regard, et son banc le mesure ainsi (src/__tests__/t5a-qm-nachfassen-glocke-urlaub-leitstand, bloc ②). Posee sur la ligne de sa voisine : aucune ligne citee ne bouge.
      // 07.11.2026 · Team-Chat (C.rel-dt, hotfix rouges prod) — quatre écrans NEUFS que le sac de ce banc ne nourrit pas :
      // `chat/AlleMitarbeiterKanal` (`if (!z.mitglied) return null` — pas membre, l'écran ne devine pas), `chat/Reaktionen`
      // (`if (!rk || rk.aus || !id) return null` — sans état de réactions ni id de message), `chat/TeamGruppen`
      // (`if (!stand) return null`, `if (!gruppen.length && !darfAnlegen) return null` — pas d'accès, pas de groupe) et
      // `dispoteam/TeamPushHinweis` (`if (zu || !teamPushHinweisSichtbar(status)) return null` — rien à dire sans état push).
      // Tous PEIGNENT nourris : modules/chat/__tests__/team-alle-offen, modules/chat/__tests__/team-reaktionen-ui,
      // __tests__/team-gruppen/gruppen-ui et modules/dispoteam/__tests__/team-chat-tab.
      "chat/AlleMitarbeiterKanal", "chat/Reaktionen", "chat/TeamGruppen", "dispoteam/TeamPushHinweis",
      // 08.11.2026 · MA-DESIGN (A 11:28Z, rouges hérités de 789859abbb) — six écrans MA muets PAR DESSEIN, sac vide :
      // Z1 hotfix 5 (13.12) : `maHeute/DeinStand` (« Jetzt dran » : rien à faire, rien à dire — la carte se tait sans props).
      // `maHeute/FuerDichPlatz` (Für dich ne se lit pas sans compte Mitarbeiter : la requête n'a rien, `if (nurLesen) return null`
      // et la liste vide se tait) ; `maHeute/HeuteHeld` (`if (!schicht) return null` — pas de Schicht, pas de héros) ;
      // `maHeute/SchichtFahrgemeinschaft` (`if (!f) return null` — aucune FG pour ce jour) ; `anforderungen/MaFuerDich`
      // (`offenAnf === 0 && tausch.length === 0` → rien à demander) ; `chat/ChatStatus` (`if (!geladen) return null` —
      // l'écran ne devine pas un statut qu'il n'a pas lu) ; `chat/MaGesendet` (`liste === null` — rien n'est encore lu).
      // Tous PEIGNENT nourris, et le mutant `return null` rougit leur banc (C.rel-cets MJ1) : FuerDichPlatz,
      // SchichtFahrgemeinschaft, MaGesendet, MaFuerDich et HeuteHeld dans dispoteam/__tests__/komm-schirm-nourri (banc de
      // KOMM-10, repris à l'identique, A 13:15Z) — et aussi ma-design/__tests__/vide-par-dessein-nourris et
      // vide-par-dessein-fg-nourrie ; HeuteHeld encore dans
      // maHeute/__tests__/ma-cablage-checkin et ma-cablage-held-unterschrift ; ChatStatus dans chat/__tests__/ma-chat-status-ui.
      "maHeute/DeinStand", "maHeute/FuerDichPlatz", "maHeute/HeuteHeld", "maHeute/SchichtFahrgemeinschaft",
      "anforderungen/MaFuerDich", "chat/ChatStatus", "chat/MaGesendet", "chat/WartendeBlasen", /* MA-TELEFON 23.12 : les messages encore sur le téléphone — aucun ici ; nourri par useWartende */ "material/UebergabeNichtGezaehlt", /* MA-3 24.12 : aucune réponse arrivée trop tard — rien ; peint nourri : ma3-1224/uebergabe-nicht-gezaehlt-1224 */ "bestaetigung/PlanGeoeffnetZeile", /* MA-3 24.12 : clé ma:plan_geoeffnet_1224 éteinte, ou rien de prouvé — rien ; jugé par ma3-1224/plan-geoeffnet-bureau-1224 */ "material/UebergabeWartet", /* MA-TELEFON 23.12 : une réponse en attente — le sac n'en a pas ; peints nourris dans leurs tests */ "maHeute/TeamRestZaehler",   /* nuit 1121 (M8.ma) : `return null` TOUJOURS — un compteur sans dessin (reste de la pastille Team, sous team:pastille_vollstaendig_1121) ; il COMPTE nourri : src/__tests__/nuit-1121-ma/team-pastille-vollstaendig */
      // 09.11.2026 · G1 (Proprietaire : « Lohn/Büro importe le Rechnungsausgang chaque mois ») : `lohn/RechnungsausgangImport`
      // rend `null` sans `setRechnreg` ou sans le droit rechnung.register.import — le sac de ce banc n'a ni l'un ni l'autre.
      // Il PEINT nourri (profil Lohn, registre) : modules/lohn/__tests__/g1-rechnungsausgang-import ④.
      "lohn/RechnungsausgangImport", "lohn/UrlaubKuerzungEntscheidung", /* B5 (13.11.2026, M3.paiea39) : `if (!k || !k.name) return null` — sans proposition rien à peindre ; peint nourri : modules/lohn/__tests__/b5-entscheidung ③ */ "lohn/FuhrparkAbzuegeTeil", /* T07 (13.11.2026, M1.ba-22) : `if (!an) return null` (lohn/components/FuhrparkAbzuegeTeil.jsx) — interrupteur fuhrpark:bussgeld_abzug AUS = l'écran Lohnabzüge d'aujourd'hui, à l'identique ; il PEINT sous EIN (banc t07-1112). */
      // 10.11.2026 · HOTFIX Ablehnung (Proprietaire : « rattraper une Schicht abgelehnt, avec Grund ») : `bestaetigung/AblehnungKorrigieren`
      // rend `null` sans Schicht dont le statut courant est « abgelehnt » — le sac de ce banc n'en a pas. Il PEINT nourri :
      // modules/bestaetigung/__tests__/hotfix-1011-ablehnung-korrigieren.
      "bestaetigung/AblehnungKorrigieren", "bestaetigung/ErinnertStand", // 25.12 : ohne Druck auf « Alle erinnern » nichts ; peint nourri dans bestaetigung/__tests__/erinnert-stand-1225
      "antraege/StatusOffen", // MA-1 (23.12) D20 : rien tant qu'aucun « Vor Ort » / « Feierabend » n'est refusé sur ce téléphone ; peint nourri dans ma1-arbeit-1223/ma1-feierabend-netz-1223
      // 10.11.2026 · KOMM-12 ⑨ (Proprietaire : anniversaires dans « Alle Mitarbeiter ») : `chat/GeburtstagKarte` rend `null` sans
      // anniversaire du jour (team_alle_geburtstage_heute) — le sac de ce banc n'en a pas. Il PEINT nourri : chat/__tests__/geburtstag-feier.
      "chat/GeburtstagKarte", ...["projekte/NachtragZahlung", "projekte/NachtragNachweis"].filter((x) => Object.keys(SOURCES).some((p) => nomDe(p) === x)),   /* T41 · PN-07 / PN-08 (C3b, 14.11) : montés seulement sous read_from["projekte:nachtrag_zahlung"] = "an" ; sans Nachtrag (sac de ce banc) → `return null`, NachtragZahlung aussi hors « abgerechnet ». Leur porte et leur montage sous l interrupteur sont bancés dans projekte/__tests__/pn07-zahlungseingang et pn08-nachweis-am-nachtrag (rendu nourri : pas encore banc). Attendus seulement si le fichier existe. */
      // Audit 10.11.2026 (baustelle-ln M4) : `ln/NachtraegeAbrechenbar` rend `null` tant qu'aucun Nachtrag n'est genehmigt
      // (rien à facturer, le sac de ce banc n'en a pas). Il PEINT nourri : projekte/__tests__/audit-1011-m4-nachtrag-zur-rechnung ②.
      "lohn/MonatRuhig1223", "statistik/GeldRuhig1223", /* 23.12 (perf:app_tempo_1223) : des enveloppes, elles rendent leur contenu ; ce banc n'en donne pas ; leur contenu peint sous lohn/LohnBereich et statistik/StatistikBereich */ "projekte/ProjektAuftrag", /* 23.12 : rien sans projet (ProjektAuftrag.jsx l.28), ce banc le monte sans props ; l'hôte ne le monte que sous planspiel:konzept_auftrag_daten_1222 ; peint nourri dans src/__tests__/c2-konzept-daten-1222/ecrans-1222 */ "ln/NachtraegeAbrechenbar", "projekte/MehrleistungMelden", "projekte/MehrleistungenListe", "projekte/NachtragTerrainKarte", "projekte/LvDbPanel", /* M3 · LV DB (08.12) : LvDbPanel rend `null` sous read_from["projekte:lv_db_1208"] AUS ; il PEINT allumé : projekte/__tests__/m3-lv-db-1208 ④ */ /* M3 · NACHTRAG TERRAIN (08.12.2026) : les trois rendent `null` sous read_from["projekte:nachtrag_terrain_1208"] AUS (et sans droit nachtrag_nachweis/nachtrag, sans projet, sans Mehrleistung) ; ils PEIGNENT allumés et nourris : src/__tests__/m3-nachtrag-terrain-1208/nachtrag-terrain-client.test.jsx ④ et les captures 440/1280. Posée sur la ligne d'une voisine : aucune ligne ne bouge. */ "abwesenheit/MaUrlaubAenderung", "abwesenheit/UrlaubAenderungen", /* 12.11.2026 · T06 (M1.ba-02) : les deux rendent `null` derrière read_from["abwesenheit:aenderung_nach_genehmigung"] (STANDARD AUS) et sans Urlaub genehmigt / sans demande ouverte ; ils PEIGNENT nourris, interrupteur allumé : abwesenheit/__tests__/ba02-t06-aenderung-schirm. Union au train 38 (chef M1.ba-24) posée sur la ligne d'une voisine : aucune ligne ne bouge. */ "projekte/EinsatzProjektChip", "projekte/ProjektFacette", /* T51 W1 (12.11.2026, M1.ba-14) : `if (!schalterAn(NACHTRAG_TRACKER_SCHALTER)) return null` (l.12 et l.13) — l'interrupteur read_from["projekte:nachtrag_tracker"] est AUS par défaut, et AUS doit rester l'écran d'aujourd'hui à l'identique (docs/schalter/projekte-nachtrag-tracker.md) ; les deux se taisent aussi sans le droit `projekte` ou sans liste de projets lue. Les deux PEIGNENT allumés et nourris : src/__tests__/t51-w1-1112/chip-facette-aus-an. Posée sur la ligne d'une voisine : aucune ligne citée ne bouge. */
      // 12.11.2026 · T51 W4 (Alarm-Zentrale, M1.ba-13, FAUTE z84v posée par M1.ba-14) : `projekte/TrackerAlarm` rend `null` sous l'interrupteur AUS
      // (read_from["projekte:nachtrag_tracker"]) ou sans Los — le sac de ce banc n'en a pas. Il PEINT nourri :
      // modules/projekte/__tests__/t51-w4-onglet (AN, un Los). Le nom n'est attendu que si le fichier existe (W4 pas encore
      // fusionné sur W1) : sitôt présent, il doit se taire ici, et il rougit ce banc le jour où il peint ou disparaît d'un arbre qui l'a.
      ...(Object.keys(SOURCES).some((p) => nomDe(p) === "projekte/TrackerAlarm") ? ["projekte/TrackerAlarm"] : []),
      "zeitbefund/IstOhnePerson", ...["AkustikAbschnitt", "AufbauAbschnitt", "BedarfAbschnitt", "BesetzungVorschlag", "BlattEingabenAbschnitt", "BlattVorschau", "DossierAblauf", "DossierPdfKnopf", "EinweisungAbschnitt", "ErgebnisSeite", "FaAbschnitt", "HinweiseKlaeren", "KalkulationAbschnitt", "KastenSipla", "LageplanAbschnitt", "LeseberichtAbschnitt", "NeueFassung", "ParameterAbschnitt", "PersonalMaterialSeite", "PrueflisteAbschnitt", "RechenwegAbschnitt", "PlanungAusSipla", "SchichtProjektierung", "SchichtenSerie", "StreckenbandAbschnitt", "SystemAbschnitt", "UnterschriftenAbschnitt", "WeitereAbschnitt", "WochenplanAbschnitt"].map((n) => "projektierung/" + n),   /* 16.11.2026 · Projektierung : les sections du dossier rendent `null` sans plan calculé (le sac de ce banc ne porte aucun Sicherungsplan) et `SchichtProjektierung` sous read_from["projektierung:modul"] absente ; elles PEIGNENT nourries dans modules/projektierung/__tests__ (bereich, schirm, bedarfListe, wochenplan, einweisung, pruefliste, rechenweg…) */          // T41 · P1 P18 (D6) : sous read_from["zeit:ist_person_zuordnen"] AUS (ou sans le droit sonder.ist_person_zuordnen) → `return null` ; peint AN dans zeitbefund/__tests__/d6-ohne-person ③
      "material/FallEinheiten", "unterkunft/FallNacht", /* V2-MZ E-7 (18.12, concept:v2_audit_10_4_1219) : rien sans lien de cas ?v2fall= (et ?v2tag=) ni la clé — c'est le bandeau « ce cas, ce jour » quand on vient de Mein Zwilling ; peints nourris dans src/modules/v2/ansicht/mz/__tests__/mz-e7-1218 */ "tagesbericht/NetzVorschlaege", "tagesbericht/NetzLeitstand",   /* M9 (01.12) audit-schirm-netzleitstand (hier : NetzLeitstand.jsx l.40 `if (!sicht) return null` — sans réponse de netz_leitstand, lue au montage sous netz:leitstand_1201, rien à peindre ; hors ligne le sac de ce banc n'en a pas ; peint nourri dans modules/tagesbericht/__tests__/netz-leitstand.test.jsx) */ // NETZ UI 29.11 (M3, NO-GO train26) : `if (!darfEntscheiden && (!Array.isArray(liste) || !liste.length) && !lesefehler) return null` — sous la clé tagesbericht:netz seulement ; hors ligne, sans liste lue, le Büro ne voit rien ; peint dans modules/tagesbericht/__tests__/netz-vorschlaege
      "tagesbericht/MeineSchritteV2", /* REPRISE 15.12 hotfix:meine_schritte_v2_1215 (H3) : rend null sous la clé AUS (livrée AUS) et sans profil qui porte une étape ; peint nourri dans src/__tests__/meine-schritte-v2-1215 ② */ "tagesbericht/NetzQvLesen",   /* M10 (03.12) zwilling-qv2-entlastung : comme NetzLeitstand — rien avant la réponse de netz_leitstand (lue après la peinture, clé zwilling:qv2_entlastung_1203 AN seulement), rien sur 42501 ; peint nourri dans modules/tagesbericht/__tests__/zwilling-qv2-entlastung-1203.test.jsx */
      "tagesbericht/NetzCockpitLesen", "tagesbericht/NetzPauseFragtKarte",   /* M10-A10 (04.12) T11 : comme NetzQvLesen — rien avant la réponse du serveur (netz_cockpit_teil / netz_pause_fragt_status, lues après la peinture, clés netz:cockpit_alle_1204 / netz:pause_fragt_1204 AN seulement), rien sur 42501 ; peints nourris dans modules/tagesbericht/__tests__/netz-t11-1204.test.jsx */   "maHeute/AutopilotTerrainKarte",   /* AUTO-TERRAIN (14.12) : rien sans les clés zwilling:autopilot_1214 + autopilot:terrain_1214 ni sans réponse de autopilot_terrain_1214_heute ; peinte nourrie dans maHeute/__tests__/autopilot-terrain-1214-karte.test.jsx */
      "tagesbericht/LernKarte",   /* M10 (03.12) zwilling-lernen : rien sans la clé zwilling:lernen_1203, le rôle Leitung (lernenSichtbar) et une mesure lue avec au moins une proposition (LernKarte.jsx l.31 et l.57) ; peint nourri dans zwilling-lernen-1203.test.jsx et -browser */
      "audit/SchliessenLassen", /* JUMEAU-2 (25.12, zwilling:loest_alles_1224) : rien tant que le dossier n'est pas entièrement contrôlé ; qui a le droit garde son bouton (children) */ "audit/QmNachfassen", /* A2 (23.12, qm:lage_zuerst_1223) : rien sans le cas choisi ; peint nourri dans modules/audit/__tests__/qm-tafel-1223 (nachfassBlatt) */ "abwesenheit/ErsatzSuchenLinks", "ketten/ErsatzWeiter1223", // 23.12 (h97b) : sans absence à couvrir, sans chaîne à poursuivre → null
      "ketten/ErsatzAbgelehnt", "ln/KlaerungFristChip", "ln/ZahlungseingangFeld", "verwaltung/PsaAusgabeErfassen", "abwesenheit/GespraechTerminMaZeile", "abwesenheit/MaDatumVorschlag", /* A1 25.12 : seulement sous une demande qui porte une proposition de jours */ "abwesenheit/GespraechTerminEntscheiderZeile", "abwesenheit/GespraechTerminHeuteKarte", "maHeute/LoesKnopf", /* 24.12 : le bouton d une ligne, rien sans ligne ; peint nourri dans maHeute/__tests__/knoepfe-1224 */ "maHeute/MeinZwillingPlatz", /* K2 05.12 : rend null hors ligne sous zwilling:mein_zwilling_ma_1205 AUS (clé client livrée AUS) ; peint dans src/__tests__/k2-mein-zwilling-ma-1205 (② AN, Chromium ①) */ /* M9 C24-2 (relecture M3, 30.11) : rendent null hors ligne sous antraege:gespraech_termin_2_1201 AUS ; peints nourris dans src/__tests__/l5/gespraech-termin-2-client */ /* train54/55 (M3) : rendent null hors ligne sous leurs interrupteurs AUS — psa:ausgabe_signatur_1130 (C41), antraege:gespraech_termin_ma_1130 (G) */ /* train52 (M3) : rendent null sous leurs interrupteurs AUS — ketten:ersatz_abgelehnt_1130 (L1 C03), ln:klaerung_frist_1130 (L3), rechnung:bezahlt_1130 (L3) */ "tagesbericht/MeineAblaufSchritte",   // G2 25.11 : `if (!schritte || (!schritte.length && !meldung)) return null` — sous la clé tagesbericht:ablauf seulement, et rien tant qu'aucune étape de chaîne n'attend la personne (hors ligne : rien de lu) ; peint dans modules/tagesbericht/__tests__/ablauf-ansicht ②
      "ln/LnIkon",   /* M13 (04.12) format LN : l'icône du module rend null sans `name` (une clé de ses dessins) — ce banc la monte sans
                        props ; elle peint nourrie dans les cartes LN (ln-struktur-c, l.148 / l.217 / l.220 : <svg class="ln-ikon">). */   "projekte/ProjektSpur1223", /* anciens lots (23.12) : sans Schicht à venir, ou clé projekte:plan_ab_morgen_1223 AUS : rien ; peint nourri dans projekte/__tests__/anciens-1223-spur */ "projekte/TrackerRegister",   /* M11 (04.12, PROJEKT-FORMAT-1204) : un registre sans aucune ligne rend `null` (TrackerRegister.jsx l.42 `if (!zeilen.length) return null`) — sa section « Nachträge » porte déjà l'état vide de la maison (« Noch keiner erfasst. ») ; avant, il peignait deux en-têtes nus et des filtres sans objet. Monté sans props, il n'a donc rien à peindre. Peint nourri : modules/projekte/__tests__/t51-w3-register (AN, quatre Lose) */   "projekte/AbrufRechnungVorschlag",   /* P4-LN-AUTO (23.12, clé projekte:abruf_rechnung_vorschlag_1223, AUS) : rend `null` sans la clé, et sans facture confirmée */ "projekte/AbrufVorschlaege",   /* M3 (06.12) mission D1 W2 : AbrufVorschlaege.jsx l.108 `if (!nichtGelesen && !liste.length && !abw.length) return null` — monté sous projekte:ln_abruf_vorschlag_1204 seulement, null seulement si state:dokumente a été LU sans LN freigegeben pour ce Los ni écart (ou en chargement) ; lecture tombée → avis « nicht gelesen » (07.12 M3 W-C, banc modules/projekte/__tests__/abruf-vorschlaege-nicht-gelesen-1207) ; peint nourri dans modules/projekte/__tests__/d1-abruf-uebernehmen-1206 et d1-rendu-v7-1206 */
    ];
    const vides = RAPPORT.filter((r) => r.art === "ok" && r.laenge === 0).map((r) => r.nom).sort();
    expect(vides,
      "un écran s'est éteint, ou l'un de ceux de VIDE_PAR_DESSEIN s'est rallumé")  /* 12.11 (A.chef-uniques) : plus de compte écrit dans le message, il périmait à chaque entrée */.toEqual([...new Set(VIDE_PAR_DESSEIN)].sort()); // 23.10 : le message disait « vingt-cinq » quand la liste en portait 33 — un compte perime egare le prochain lecteur du rouge. 36 avec mes trois. (Et `schale/ZeitumstellungHinweis` y est declare DEUX fois, l.516 et l.584, par deux lots qui ne se voyaient pas : le `Set` l'absorbe, je le nomme sans y toucher pour ne deplacer aucune ligne citee.)
  });

  it("⑩ la toile n'est pas blanche : soixante-seize écrans peints, huit cent mille caractères", () => {
    //  Le seuil est une MESURE du 11.09 (76 écrans, 863 083 caractères), pas un
    //  vœu. Il est posé un peu en dessous : ce qu'il interdit, c'est que le banc
    //  se mette un jour à rendre du vide en vert — un monde mal chargé, un mock
    //  qui avale tout, une passe de données qui ne se joue plus.
    const peints = RAPPORT.filter((r) => r.art === "ok" && r.laenge > 0);
    const total = peints.reduce((a, r) => a + r.laenge, 0);
    expect(peints.length, "écrans qui ont vraiment peint").toBeGreaterThanOrEqual(74);
    expect(total, "caractères peints en tout").toBeGreaterThan(750000);
  });
});

// ============================================================
//  LA SECONDE PASSE — LE MÊME MONDE, VU PAR QUELQU'UN QUI N'A PAS LE DROIT.
//
//  11.09.2026 (reprise de l'audit) — POURQUOI UNE DEUXIÈME PASSE. La première
//  donne à chaque écran le sac du MASTER : `admin: true`, `darf: true`,
//  `nurLesen: false`. Elle ne peint donc que la moitié permissive de
//  l'application. Or c'est dans l'autre moitié que vit la règle de la maison
//  — « un refus exige son motif » : le jeton 🔒, la phrase qui nomme ce qui
//  manque, le bouton qui reste et refuse. Ces textes-là sont bâtis à partir
//  d'un motif, d'une date, d'un nom ; un champ absent y devient « undefined »
//  ou « Invalid Date » aussi facilement qu'ailleurs, et PERSONNE ne les
//  regardait.
//
//  Le sac restreint n'invente rien : c'est le même monde VT2609, lu par un
//  `mitarbeiter` sans surcharge de droits — le profil que la matrice
//  `SCHREIB_BEREICHE` exclut de presque tous les domaines.
//
//  Mesuré le 11.09 : 91 écrans peints, ZÉRO poison, ZÉRO cri de React, ZÉRO
//  clef dupliquée, et exactement les mêmes quatre chutes que sous le Master
//  (celles des props que le banc ne sait pas fabriquer). Les refus de cette
//  maison se peignent donc aussi proprement que ses autorisations.
// ============================================================
const SAC_ENG = { ...SAC, drole: "mitarbeiter", rolle: "mitarbeiter", admin: false, darf: false,
  darfVerwalten: false, darfStorno: false, darfKorrigieren: false, nurLesen: true,
  schreibRechte: null, istSakra: false };

describe("AUDIT · le même monde, sans les droits", () => {
  it("aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit", async () => {
    const gift = [], cris = [], doublons = [], tombes = [];
    for (const pfad of Object.keys(SOURCES)) {
      const nom = nomDe(pfad);
      if (SANS_IMPORT.has(nom) || SANS_DEFAUT.has(nom)) continue;
      const r = await rendre(pfad, SAC_ENG);
      if (r.art === "absturz") { tombes.push(nom + " — " + r.detail); continue; }
      if (r.art !== "ok") continue;
      if (r.gift.length) gift.push(nom + " : " + r.gift.join(", ") + " — « " + r.extrait + " »");
      if (r.cris.length) cris.push(nom + " : " + r.cris.join(" | "));
      if (r.doublons.length) doublons.push(nom + " : " + r.doublons.join(", "));
    }
    expect(gift, "poison(s) sur le chemin du REFUS : " + gift.join(" | ")).toEqual([]);
    expect(cris, "cri(s) de React sur le chemin du REFUS : " + cris.join(" | ")).toEqual([]);
    expect(doublons, "clef(s) dupliquée(s) sur le chemin du REFUS : " + doublons.join(" | ")).toEqual([]);
    //  Un écran qui tomberait ICI et pas sous le Master serait un vrai défaut :
    //  le droit retiré change alors le CODE parcouru, pas seulement la couleur.
    expect(tombes.map((t) => t.split(" — ")[0]).sort(),
      "chute(s) propres au lecteur sans droit : " + tombes.join(" | ")).toEqual([...SANS_PROP].sort());
  }, 180000);
});

// ============================================================
//  31.10.2026 · K1-BAU-R3637B (r363.7) — Auflage K1-PRÜFER-R29 (#43 6543760287) :
//  la clause « chaque composant exporté, sur chaque règle » de K1-BAU-BANK6
//  (`bbd7710b7`) revient, EN PLUS de FEHLER 83. Le ⑦ peint les exports nommés
//  de `lohn/ZuschlagRegelZusatz` UNE fois, avec le sac (donc sans `r`) : un
//  poison qui n'apparaît que lorsqu'une règle est là lui échappe (mesuré par
//  R29 : `{r ? String(r.gibtEsNicht) : null}` dans UezSchwelle → F83 vert).
//  Ici chaque export-composant est peint pour CHAQUE règle Zuschlag (celles du
//  monde, puis celles de lib/lohn.js#ZUSCHLAG_DEF), via `peindre` — mêmes
//  poisons, cris et clefs. Ne double pas F83 : SANS_DEFAUT et ⑧ restent seuls
//  juges du défaut ; cette clause ne mesure que la profondeur par règle.
// ============================================================
describe("AUDIT · lohn/ZuschlagRegelZusatz — ses exports nommés, peints règle par règle", () => {
  it("chaque composant exporté, sur chaque règle Zuschlag du monde et par défaut", { timeout: 60000 }, async () => {
    const { ZUSCHLAG_DEF } = await import("../lib/lohn.js");
    const mod = await import("../modules/lohn/components/ZuschlagRegelZusatz.jsx");
    const composants = Object.entries(mod).filter(([n, f]) => /^[A-Z]/.test(n) && typeof f === "function");
    expect(composants.map(([n]) => n), "ses trois composants au moins").toEqual(
      expect.arrayContaining(["UezHinweis", "UezSchwelle", "ZuschlagEinheitWahl"]));
    const jeux = [["monde", ((SD.zuschlaege || ZUSCHLAG_DEF).regeln) || []], ["ZUSCHLAG_DEF", ZUSCHLAG_DEF.regeln || []]];
    expect(jeux[0][1].length, "le monde porte ses règles Zuschlag").toBeGreaterThan(0);
    expect(jeux[1][1].length, "les règles par défaut existent").toBeGreaterThan(0);
    const gift = [], cris = [], doublons = [], tombes = [];
    let peints = 0;
    for (const [jeu, regeln] of jeux) {
      for (let i = 0; i < regeln.length; i++) {
        let cetteRegle = 0;
        for (const [n, C] of composants) {
          const ou = n + " · " + jeu + "#" + i;
          const b = await peindre(C, { r: regeln[i], regeln, i, sd: SD, drole: "lohn",
            setStammdaten: rien, onEinheit: rien, onReferenz: rien, journal: null });
          if (b.err) { tombes.push(ou + " — " + String((b.err && b.err.message) || b.err)); continue; }
          if (b.html) cetteRegle++;
          if (b.gift.length) gift.push(ou + " : " + b.gift.join(", ") + " — « " + b.extrait + " »");
          if (b.cris.length) cris.push(ou + " : " + b.cris.join(" | "));
          if (b.doublons.length) doublons.push(ou + " : " + b.doublons.join(", "));
        }
        if (cetteRegle) peints++;
      }
    }
    expect(tombes, "chute(s) au rendu : " + tombes.join(" | ")).toEqual([]);
    expect(gift, "poison(s) : " + gift.join(" | ")).toEqual([]);
    expect(cris, "cri(s) de React : " + cris.join(" | ")).toEqual([]);
    expect(doublons, "clef(s) dupliquée(s) : " + doublons.join(" | ")).toEqual([]);
    expect(peints, "la toile n'est pas blanche : au moins un rendu par règle")
      .toBe(jeux[0][1].length + jeux[1][1].length);
  });
});
