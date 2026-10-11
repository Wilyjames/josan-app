// ============================================================
//  LAUF 4 · LE PLAN DE COUVERTURE, VERSION 4 (Wortlaut 540 : « tout est
//  rejoué deux fois, au banc et à l'écran, du premier au dernier jour »).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §2
//  (tout, deux fois), §3 (le geste et les gestes de couverture), §3 bis (les
//  liens, les chaînes, la perturbation du jour), §3 ter (chaque profil, tout
//  son travail), §5 (le Gate Sweep joué), §6 (la Seitenabdeckung jouée), §8
//  (la porte de sortie de la phase B : « zéro élément sans geste ») et §11.
//
//  CE QU'IL LIT. Tout ce qui doit être couvert, chaque source dans le fichier
//  qui la porte :
//    1. l'inventaire de l'app (LAUF-4/APP-STRUKTUR-LAUF-4.json, par
//       app-struktur-4.mjs) : vues et leurs onglets, onglets du Mitarbeiter,
//       écrans P5, fonctions, composants, clauses de comportement ;
//    2. le Gate Sweep (src/diagnose/gate-sweep.json) : les 502 portes
//       d'écriture et leurs 5 522 contrôles, les 159 portes de lecture, les
//       30 modules qui les portent ;
//    3. la Seitenabdeckung (src/diagnose/seiten-abdeckung.json), à travers
//       l'inventaire qui en reprend les 765 fonctions ;
//    4. les liens entre modules (LAUF-4/LIENS-LAUF-4.json, lot K1) ;
//    5. le travail de chaque profil (LAUF-4/PROFILE-LAUF-4.json, lot K10) :
//       les couples profil et entrée de menu, les tâches de métier au jour, à
//       la semaine et au mois, les refus relevés à essayer ;
//    6. les chaînes T1 à T17, maillon par maillon (tables des concepts du
//       LAUF 3, §6, et du LAUF 4, §3 bis ; Drehbuch v3 pour les maillons
//       qu'il numérote au delà) ;
//    7. les gestes : TOUS les fichiers de LAUF-4/drehbuch/, toutes sources,
//       par liesDrehbuch (scripts/v10/lauf4/geste-schema.mjs) ;
//    8. la liste des exclusions (LAUF-4/AUSSCHLUESSE-LAUF-4.json), qui ne
//       vaut que ligne signée par Wilfrid (§12, décision 4).
//  Une source de liens ou de profils absente du socle est lue sur la branche
//  de son lot (origin/lauf4-k1-liens, origin/lauf4-k10-profile) ; absente
//  partout, ou lue sans qu'aucun élément n'en sorte, elle n'est JAMAIS
//  comptée pour zéro : sa famille est « source absente » et le plan reste
//  fermé.
//
//  CE QU'IL ÉCRIT. LAUF-4/DECKUNG-PLAN-LAUF-4.json : pour chaque chose à
//  couvrir, les gestes qui la couvrent au banc et à l'écran ; la liste des
//  trous, par famille, par jour et par profil ; un résumé lisible. Le
//  résultat est déterministe : aucune heure de calcul, tout est trié, deux
//  passages sur les mêmes fichiers donnent le même octet.
//
//  LES RÈGLES DE COUVERTURE, écrites ici et nulle part ailleurs :
//    R1. Un geste couvre ce que nomme son `deckt`, et ce que ses autres champs
//        désignent sans ambiguïté : sa porte (`tor`) ; les contrôles de cette
//        porte qu'il nomme (`kontrollen`) ; ses liens (`liens`) ; son maillon
//        (`kette`, `glied`). Un nom de l'inventaire du LAUF 3 que le code
//        d'aujourd'hui range ailleurs (les six onglets de « Kosten & Erlöse »
//        et les deux de l'accueil, rangés le 08.10 parmi les onglets du
//        Mitarbeiter ; une fonction dont la Seitenabdeckung a joint deux ids)
//        est suivi vers son nom d'aujourd'hui, et le plan liste ces alias.
//    R2. GOOD ACTOR se déduit : un geste qui appelle une porte d'écriture sous
//        son acteur et en attend « ok » est l'essai du bon acteur, même s'il
//        ne le nomme pas. Aucun autre contrôle ne se déduit : un refus peut
//        venir du mauvais acteur, du mois clos ou du motif manquant, le geste
//        doit dire lequel.
//    R3. Une lecture couvre ce qu'elle lit (« partie d'un autre », §2,
//        précision 3) : la vue ou l'onglet du Mitarbeiter nommé par son
//        `schirm`, l'écran P5 et le composant qui portent son `anker`. Une
//        fonction ne se couvre jamais par une lecture : c'est un acte. Un
//        `schirm` qui n'est l'id d'aucune vue, d'aucun onglet ni d'aucun écran
//        P5 de l'inventaire ne couvre rien ; le plan le liste, sans le compter
//        pour une faute (le joueur d'écran peut le lire quand même).
//    R4. Un geste non jouable d'un côté (`banc` ou `ecran` à
//        `spielbar: false`) ne couvre pas la colonne de ce côté. Sans
//        déclaration, un geste est jouable des deux côtés (§2 : tout se joue
//        deux fois) ; le joueur le vérifiera.
//    R5. Familles déduites : un module est couvert d'un côté quand toutes ses
//        portes le sont ; un couple profil et menu quand ce profil y joue un
//        geste « ok » (sa porte, une vue, un écran), y lit, ou qu'un geste
//        converti depuis ses renvois au Drehbuch v3 (`herkunft`) le joue ; une
//        tâche de métier quand un geste de ce profil la nomme (`aufgabe`) ou
//        vient de ses renvois v3 ; un refus relevé quand ce profil essaie la
//        porte et attend « refus » ; un compte Mitarbeiter quand il joue au
//        moins un geste ; un jour quand sa perturbation (gestes `stoerung`)
//        touche au moins trois lieux (modules de ses portes, écrans de ses
//        lectures) ; chaque jour ouvré et chaque profil quand ce profil y joue
//        au moins un geste en acteur (§3 ter : « chaque jour où leur métier
//        travaille »).
//    R6. Un élément est un trou tant qu'il lui manque le banc ou l'écran. Les
//        clauses de procédure et les clauses remplacées ne sont pas à couvrir :
//        elles sont listées à part. Une exclusion n'enlève un trou que signée.
//
//  Usage :
//    node scripts/v10/lauf4/deckung-plan.mjs              écrit le plan ; sort 1 tant qu'un trou existe
//    node scripts/v10/lauf4/deckung-plan.mjs --rapport    écrit le plan ; sort toujours 0
//    node scripts/v10/lauf4/deckung-plan.mjs --drehbuch <dossier>   lit les gestes d'un autre dossier
//  La sortie 1 est la porte de sortie de la phase B (§8) : elle tombe aussi
//  quand une source manque, quand un fichier du Drehbuch viole le schéma, ou
//  quand un geste couvre un élément qui n'existe pas. Une porte qu'un geste
//  nomme et que le Gate Sweep ne connaît pas (une écriture d'App.jsx comme
//  `App.mutiereAnwesen`) n'est pas un trou : elle est listée à part, comme un
//  constat pour le registre des portes, et ne ferme pas la porte de sortie.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR, FENSTER, PROFILE, KONTROLLEN, RACINE } from "./geste-schema.mjs";

const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const ZIEL = join(LAUF4, "DECKUNG-PLAN-LAUF-4.json");
export const QUELLEN_PFADE = Object.freeze({
  inventar: "docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json",
  gateSweep: "src/diagnose/gate-sweep.json",
  liens: ["docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json", "docs/AUTOPILOT/VT2609/LIENS-LAUF-4.json"],
  profile: ["docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json", "docs/AUTOPILOT/VT2609/PROFILE-LAUF-4.json"],
  ausschluesse: "docs/AUTOPILOT/VT2609/LAUF-4/AUSSCHLUESSE-LAUF-4.json",
  konzept3: "docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md",
  konzept4: "docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md",
  drehbuchV3: "docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json",
});
export const ZWEIGE = Object.freeze({ liens: "origin/lauf4-k1-liens", profile: "origin/lauf4-k10-profile" });

/** Les familles, dans l'ordre du résumé. */
export const FAMILIEN = Object.freeze([
  "funktion", "tor-schreiben", "kontrolle", "tor-lesen", "modul", "ansicht", "ma-tab", "schirm-p5",
  "komponente", "klausel", "lien", "kette", "profil-modul", "aufgabe", "profil-refus", "konto",
  "tag-stoerung", "tag-profil",
]);
/** Les familles que l'inventaire porte, et la sorte d'élément (`deckt`) de chacune. */
const INVENTAR_ARTEN = ["funktion", "ansicht", "ma-tab", "schirm-p5", "komponente", "klausel"];
/** Les quinze comptes Mitarbeiter du monde VT2609. */
export const KONTEN = Object.freeze(Array.from({ length: 15 }, (_, i) => `M${String(i + 1).padStart(2, "0")}`));

// ---------------------------------------------------------------- outils
const sortiert = (l) => [...l].sort();
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const spielbar = (g, seite) => !(g && g[seite] && g[seite].spielbar === false);

/** Les jours de la fenêtre, du 26.11 au 16.12.2026, et lesquels sont ouvrés. */
export function fensterTage(von = FENSTER.von, bis = FENSTER.bis) {
  const aus = [];
  for (let t = new Date(`${von}T12:00:00Z`); t <= new Date(`${bis}T12:00:00Z`); t = new Date(t.getTime() + 864e5)) {
    const d = t.toISOString().slice(0, 10);
    const wt = t.getUTCDay();
    aus.push({ tag: d, werktag: wt >= 1 && wt <= 5 });
  }
  return aus;
}

/** Une clé d'élément écrite par un geste, ramenée à la forme du plan. */
export function normKey(d) {
  const s = String(d).trim();
  const i = s.indexOf(":");
  if (i < 0) return s;
  const art = s.slice(0, i), id = s.slice(i + 1);
  if (art === "kontrolle" || art === "kette") return `${art}:${id.replace("#", "|")}`;
  return `${art}:${id}`;
}

// ---------------------------------------------------------------- sources tolérantes
/** Les liens de LIENS-LAUF-4.json, quelle que soit l'enveloppe : { id, titel, funktionen }. */
export function liensNormalisieren(json) {
  if (!json) return null;
  const roh = Array.isArray(json) ? json : json.liens || json.kanten || json.links || [];
  const ohneId = [];
  const liste = [];
  for (const l of roh) {
    if (!l || !l.id) { ohneId.push(l); continue; }
    const von = l.von || l.schreiber || l.quelle || {};
    const nach = l.nach || l.leser || l.ziel || {};
    const vm = typeof von === "string" ? von : von.modul;
    const nm = typeof nach === "string" ? nach : Array.isArray(nach) ? nach.map((x) => x.modul || x).join(", ") : nach.modul;
    const funktionen = [l.funktion, ...(l.funktionen || []), von.funktion, ...(Array.isArray(nach) ? [] : [nach.funktion])].filter(Boolean);
    liste.push({ id: String(l.id), titel: l.titel || l.text || l.fakt || [vm, nm].filter(Boolean).join(" › ") || String(l.id), funktionen: sortiert(new Set(funktionen.map(String))) });
  }
  return { liste, ohneId: ohneId.length };
}

/**
 * Le relevé du travail de chaque profil (PROFILE-LAUF-4.json, lot K10) :
 *   { profile: { <profil>: { menue: [{ view, v3?, verweigert?: [{ tor }] }],
 *                             aufgaben: [{ id, takt, titel?, v3? }] } } }
 * rendu en trois listes : les couples profil et entrée de menu, les tâches de
 * métier, les refus relevés (ce que le profil voit sans pouvoir l'écrire).
 * Les formes plus simples ({ paare: [{ profil, modul }] }, un tableau) sont
 * lues aussi, pour qu'un relevé qui change d'enveloppe ne devienne pas zéro.
 */
export function profileNormalisieren(json) {
  if (!json) return null;
  const paare = new Map(), aufgaben = new Map(), verweigert = new Map();
  const add = (profil, modul, ansichten = [], v3 = []) => {
    if (!profil || !modul) return;
    const k = `${profil}|${modul}`;
    const alt = paare.get(k) || { profil, modul, ansichten: [], v3: [] };
    alt.ansichten = sortiert(new Set([...alt.ansichten, ...ansichten.filter(Boolean).map(String)]));
    alt.v3 = sortiert(new Set([...alt.v3, ...v3.filter(Boolean).map(String)]));
    paare.set(k, alt);
  };
  const modulName = (m) => (typeof m === "string" ? m : m && (m.view || m.modul || m.id || m.name));
  const modulSichten = (m) => (m && typeof m === "object" ? [].concat(m.ansichten || m.views || m.ansicht || []).map((x) => (typeof x === "string" ? x : x.ansicht || x.id)) : []);
  const liste = Array.isArray(json) ? json : json.paare || json.couples || json.matrix || json.matrice || null;
  if (Array.isArray(liste)) for (const p of liste) add(p.profil, p.modul || p.view, [].concat(p.ansichten || p.ansicht || []), [].concat(p.v3 || []));
  const profile = !Array.isArray(json) && (json.profile || json.profiles);
  if (profile && typeof profile === "object" && !Array.isArray(profile)) {
    for (const [profil, d] of Object.entries(profile)) {
      if (!d) continue;
      for (const m of [].concat(d.menue || d.menu || d.module || d.modules || [])) {
        add(profil, modulName(m), modulSichten(m), [].concat((m && m.v3) || []));
        for (const v of (m && m.verweigert) || []) if (v && v.tor) verweigert.set(`${profil}|${v.tor}`, { profil, tor: v.tor, modul: modulName(m) });
      }
      for (const a of [].concat(d.aufgaben || [])) if (a && a.id)
        aufgaben.set(String(a.id), { id: String(a.id), profil, takt: a.takt || null, titel: a.titel || a.text || a.was || String(a.id), v3: sortiert(new Set([].concat(a.v3 || []).map(String))) });
    }
  }
  const nach = (m) => [...m.values()].sort((a, b) => cmp(a.id || `${a.profil}|${a.modul || a.tor}`, b.id || `${b.profil}|${b.modul || b.tor}`));
  return { paare: nach(paare), aufgaben: nach(aufgaben), verweigert: nach(verweigert) };
}

/** Les chaînes et leurs maillons : la table d'un concept (`| T<n> nom | a › b › c | … |`). */
export function kettenAusKonzept(text) {
  const aus = {};
  for (const z of String(text || "").split("\n")) {
    const m = z.match(/^\|\s*(T(?:[1-9]|1[0-7]))\s+([^|]+)\|([^|]+)\|/);
    if (!m) continue;
    aus[m[1]] = { name: m[2].trim(), glieder: m[3].split(/\s›\s|\s;\s/).map((x) => x.trim()).filter(Boolean) };
  }
  return aus;
}

/** Les chaînes du LAUF 4 : T1 à T14 du LAUF 3, T15 à T17 du LAUF 4 ; autant de maillons que le plus long des deux registres. */
export function kettenBauen({ konzept3 = "", konzept4 = "", drehbuchV3 = null } = {}) {
  const k3 = kettenAusKonzept(konzept3), k4 = kettenAusKonzept(konzept4);
  const v3max = {};
  for (const t of (drehbuchV3 && drehbuchV3.tage) || []) for (const gs of Object.values(t.profile || {})) for (const g of gs)
    if (g.kette && Number.isInteger(g.maillon)) v3max[g.kette] = Math.max(v3max[g.kette] || 0, g.maillon);
  const aus = [];
  for (let n = 1; n <= 17; n++) {
    const id = `T${n}`;
    const k = (n <= 14 ? k3[id] : k4[id]) || k4[id] || k3[id];
    if (!k && !v3max[id]) continue;
    const nKonzept = k ? k.glieder.length : 0;
    const anzahl = Math.max(nKonzept, v3max[id] || 0);
    aus.push({
      id, name: k ? k.name : id, konzept: nKonzept, drehbuchV3: v3max[id] || 0,
      glieder: Array.from({ length: anzahl }, (_, i) => (k && k.glieder[i]) || `maillon ${i + 1} (numéroté par le Drehbuch v3)`),
    });
  }
  return aus;
}

// ---------------------------------------------------------------- le calcul
/**
 * Le plan, sans rien lire ni écrire : tout entre en argument.
 * @param {object} a
 * @param {object} a.inventar      APP-STRUKTUR-LAUF-4.json
 * @param {object} a.gateSweep     gate-sweep.json
 * @param {Array}  a.gesten        les gestes de liesDrehbuch
 * @param {Array}  [a.drehbuchFehler]  les fautes de liesDrehbuch
 * @param {object|null} a.liens    liensNormalisieren(...) ou null (source absente)
 * @param {object|null} a.profile  profileNormalisieren(...) ou null (source absente)
 * @param {Array}  a.ketten        kettenBauen(...)
 * @param {Array}  [a.ausschluesse]  lignes { id, motif, signiert: { von, am } }
 * @param {object} [a.quellen]     d'où vient chaque source (pour le fichier)
 */
export function planBerechnen({ inventar, gateSweep, gesten = [], drehbuchFehler = [], liens = null, profile = null, ketten = [], ausschluesse = [], quellen = {} }) {
  const el = new Map();            // clé -> élément
  const nichtZuDecken = new Map(); // clé -> clause de procédure ou remplacée
  const neu = (key, familie, titel, extra = {}) => el.set(key, { key, familie, titel, profile: [], ...extra, banc: new Set(), ecran: new Set() });

  // 1. l'inventaire
  for (const e of (inventar && inventar.elemente) || []) {
    if (!INVENTAR_ARTEN.includes(e.art)) continue;
    const key = `${e.art}:${e.id}`;
    if (e.art === "klausel" && e.klasse && e.klasse !== "verhalten") {
      nichtZuDecken.set(key, { klasse: e.klasse, titel: e.titel, motif: e.motif || null, ...(e.durch ? { durch: e.durch } : {}) });
      continue;
    }
    neu(key, e.art, e.titel, { profile: sortiert(e.profile || []), ...(e.anker ? { anker: [].concat(e.anker) } : {}) });
  }

  // 2. le Gate Sweep
  const torModul = new Map(), torSchreibend = new Map(), modulTore = new Map();
  for (const t of (gateSweep && gateSweep.tore) || []) {
    torModul.set(t.porte, t.modul);
    torSchreibend.set(t.porte, !!t.schreibend);
    if (!modulTore.has(t.modul)) modulTore.set(t.modul, []);
    modulTore.get(t.modul).push(`tor:${t.porte}`);
    neu(`tor:${t.porte}`, t.schreibend ? "tor-schreiben" : "tor-lesen", `${t.porte} (${t.datei}:${t.zeile})`, { modul: t.modul });
    if (t.schreibend) for (const [k, v] of Object.entries(t.kontrollen || {}))
      neu(`kontrolle:${t.porte}|${k}`, "kontrolle", `${t.porte} · ${k}`, { modul: t.modul, stand: v.stand, ...(v.grund ? { grund: v.grund } : {}) });
  }
  for (const m of modulTore.keys()) neu(`modul:${m}`, "modul", `module ${m} (${modulTore.get(m).length} portes)`);

  // 3. liens, chaînes, travail des profils, comptes, jours
  if (liens) for (const l of liens.liste) neu(`lien:${l.id}`, "lien", l.titel, { funktionen: l.funktionen });
  for (const k of ketten) k.glieder.forEach((g, i) => neu(`kette:${k.id}|${i + 1}`, "kette", `${k.id} ${k.name}, maillon ${i + 1} : ${g}`));
  if (profile) {
    for (const p of profile.paare) neu(`profil-modul:${p.profil}|${p.modul}`, "profil-modul", `${p.profil} dans ${p.modul}`, { profile: [p.profil], paar: p });
    for (const a of profile.aufgaben) neu(`aufgabe:${a.id}`, "aufgabe", `${a.profil}${a.takt ? ` (${a.takt})` : ""} : ${a.titel}`, { profile: [a.profil], aufgabe: a });
    for (const v of profile.verweigert) neu(`profil-refus:${v.profil}|${v.tor}`, "profil-refus", `${v.profil} essaie ${v.tor} et se voit refuser`, { profile: [v.profil], refus: v });
  }
  for (const m of KONTEN) neu(`konto:${m}`, "konto", `compte ${m} (p-vt2609-${m.toLowerCase()})`, { profile: ["mitarbeiter"] });
  const tage = fensterTage();
  for (const t of tage) {
    neu(`tag-stoerung:${t.tag}`, "tag-stoerung", `perturbation transversale du ${t.tag} (au moins trois lieux)`, { tag: t.tag });
    if (t.werktag) for (const p of PROFILE) neu(`tag-profil:${t.tag}|${p}`, "tag-profil", `${p} joue le ${t.tag}`, { tag: t.tag, profile: [p] });
  }

  // Les anciens noms (inventaire du LAUF 3) que le code d'aujourd'hui range ailleurs.
  const aliasVon = new Map();
  const unterTab = new Map();
  for (const e of el.values()) if (e.familie === "ansicht" && e.key.includes("/")) {
    const tab = e.key.slice(e.key.lastIndexOf("/") + 1);
    unterTab.set(tab, unterTab.has(tab) ? null : e.key);
  }
  const funktionTeile = new Map();
  for (const e of el.values()) if (e.familie === "funktion" && e.key.includes(" · "))
    for (const teil of e.key.slice("funktion:".length).split(" · ")) funktionTeile.set(`funktion:${teil}`, e.key);
  const aufloesen = (key) => {
    if (el.has(key) || nichtZuDecken.has(key)) return key;
    let ziel = null;
    if (key.startsWith("ma-tab:")) ziel = unterTab.get(key.slice("ma-tab:".length)) || null;
    else if (key.startsWith("funktion:")) ziel = funktionTeile.get(key) || null;
    if (ziel) aliasVon.set(key, ziel);
    return ziel || key;
  };

  // Index des lectures : schirm -> clés, ancre -> clés (exacte, ou préfixe « …* »).
  const ankerExakt = new Map(), ankerPraefix = [];
  for (const e of el.values()) {
    if (e.familie !== "schirm-p5" && e.familie !== "komponente") continue;
    for (const a of e.anker || []) {
      if (a.endsWith("*")) ankerPraefix.push([a.slice(0, -1), e.key]);
      else { if (!ankerExakt.has(a)) ankerExakt.set(a, []); ankerExakt.get(a).push(e.key); }
    }
  }
  const fremdeSchirme = new Map(); // schirm d'une lecture qui ne nomme ni vue, ni onglet, ni écran P5 -> nombre
  const lesenDeckt = (l) => {
    const aus = [];
    const s = l && l.schirm ? String(l.schirm) : null;
    if (s) {
      if (l.profil === "mitarbeiter" && el.has(`ma-tab:${s}`)) aus.push(`ma-tab:${s}`);
      else if (el.has(`ansicht:${s}`)) aus.push(`ansicht:${s}`);
      if (el.has(`schirm-p5:${s}`)) aus.push(`schirm-p5:${s}`);
      if (!aus.length) fremdeSchirme.set(s, (fremdeSchirme.get(s) || 0) + 1);
    }
    const a = l && l.anker ? String(l.anker) : null;
    if (a) {
      aus.push(...(ankerExakt.get(a) || []));
      for (const [p, k] of ankerPraefix) if (a.startsWith(p) && a.length > p.length) aus.push(k);
    }
    return aus;
  };

  // 4. les gestes
  const unbekannt = [];
  const ausserhalb = new Map(); // porte nommée par un geste, absente du Gate Sweep -> ids des gestes
  const gesteTage = new Map();  // clé -> Set(jours)
  const gesteOrte = new Map();  // id -> lieux touchés
  const gestenSortiert = gesten.filter((g) => g && g.id).sort((a, b) => cmp(a.id, b.id));
  const vermerken = (g, key) => {
    const e = el.get(key);
    if (!e) return;
    if (spielbar(g, "banc")) e.banc.add(g.id);
    if (spielbar(g, "ecran")) e.ecran.add(g.id);
    if (!gesteTage.has(key)) gesteTage.set(key, new Set());
    gesteTage.get(key).add(g.tag);
  };
  const quelleFehlt = (key) => (key.startsWith("lien:") && !liens) || (/^(profil-modul|aufgabe|profil-refus):/.test(key) && !profile);
  const istOk = (g) => !!(g.erwartet && g.erwartet.ergebnis === "ok");
  for (const g of gestenSortiert) {
    const keys = new Set();
    for (const d of [].concat(g.deckt || [])) {
      const key = aufloesen(normKey(d));
      if (el.has(key)) keys.add(key);
      else if (nichtZuDecken.has(key) || quelleFehlt(key) || /^kette:T([1-9]|1[0-7])$/.test(key)) continue; // la chaîne entière se joue par kette et glied
      else unbekannt.push({ geste: g.id, verweis: String(d) });
    }
    if (g.tor) {
      const key = `tor:${g.tor}`;
      if (el.has(key)) keys.add(key);
      else { if (!ausserhalb.has(g.tor)) ausserhalb.set(g.tor, []); ausserhalb.get(g.tor).push(g.id); }
      if (torSchreibend.get(g.tor)) {
        for (const k of g.kontrollen || []) keys.add(`kontrolle:${g.tor}|${k}`);
        if (istOk(g)) keys.add(`kontrolle:${g.tor}|GOOD ACTOR`);
      }
    }
    for (const l of g.liens || []) {
      const key = `lien:${l}`;
      if (el.has(key)) keys.add(key);
      else if (liens) unbekannt.push({ geste: g.id, verweis: `lien ${l} (absent de LIENS-LAUF-4.json)` });
    }
    if (g.kette && Number.isInteger(g.glied)) {
      const key = `kette:${g.kette}|${g.glied}`;
      if (el.has(key)) keys.add(key);
      else unbekannt.push({ geste: g.id, verweis: `maillon ${g.kette} ${g.glied} (la chaîne n'a pas ce maillon)` });
    }
    for (const l of g.lesen || []) for (const k of lesenDeckt(l)) keys.add(k);
    const konto = g.akteur && String(g.akteur.konto || "").match(/-m(\d{2})$/i);
    if (konto && el.has(`konto:M${konto[1]}`)) keys.add(`konto:M${konto[1]}`);
    if (g.akteur && g.akteur.profil && el.has(`tag-profil:${g.tag}|${g.akteur.profil}`)) keys.add(`tag-profil:${g.tag}|${g.akteur.profil}`);
    for (const k of keys) vermerken(g, k);
    const ansichtIds = [...keys].filter((k) => /^(ansicht|ma-tab|schirm-p5):/.test(k)).map((k) => k.slice(k.indexOf(":") + 1));
    gesteOrte.set(g.id, {
      orteAkteur: new Set([g.tor && torModul.get(g.tor), ...ansichtIds].filter(Boolean)),
      orteLesen: (g.lesen || []).filter((l) => l && l.schirm).map((l) => ({ profil: l.profil, schirm: String(l.schirm) })),
    });
  }

  // 5. les familles déduites
  const seiten = ["banc", "ecran"];
  for (const [m, tore] of modulTore) {
    const e = el.get(`modul:${m}`);
    for (const s of seiten) if (tore.every((t) => el.get(t)[s].size > 0)) for (const t of tore) for (const id of el.get(t)[s]) e[s].add(id);
    if (seiten.some((s) => e[s].size)) gesteTage.set(e.key, new Set(tore.flatMap((t) => [...(gesteTage.get(t) || [])])));
  }
  if (profile) {
    const nachHerkunft = new Map();
    for (const g of gestenSortiert) if (g.herkunft) { if (!nachHerkunft.has(g.herkunft)) nachHerkunft.set(g.herkunft, []); nachHerkunft.get(g.herkunft).push(g); }
    const ausV3 = (refs, profil) => refs.flatMap((r) => nachHerkunft.get(r) || []).filter((g) => g.akteur && g.akteur.profil === profil);
    for (const p of profile.paare) {
      const key = `profil-modul:${p.profil}|${p.modul}`;
      const passt = (ort) => ort === p.modul || p.ansichten.includes(ort);
      for (const g of gestenSortiert) {
        const o = gesteOrte.get(g.id);
        const alsAkteur = g.akteur && g.akteur.profil === p.profil && istOk(g) && [...o.orteAkteur].some(passt);
        const alsLeser = o.orteLesen.some((l) => l.profil === p.profil && passt(l.schirm));
        if (alsAkteur || alsLeser) vermerken(g, key);
      }
      for (const g of ausV3(p.v3, p.profil)) vermerken(g, key);
    }
    for (const a of profile.aufgaben) {
      const key = `aufgabe:${a.id}`;
      for (const g of gestenSortiert) if (g.akteur && g.akteur.profil === a.profil && [].concat(g.aufgabe || []).includes(a.id)) vermerken(g, key);
      for (const g of ausV3(a.v3, a.profil)) vermerken(g, key);
    }
    for (const v of profile.verweigert) {
      const key = `profil-refus:${v.profil}|${v.tor}`;
      for (const g of gestenSortiert) if (g.akteur && g.akteur.profil === v.profil && g.tor === v.tor && g.erwartet && g.erwartet.ergebnis === "refus") vermerken(g, key);
    }
  }
  const tagesOrte = {};
  for (const t of tage) {
    const e = el.get(`tag-stoerung:${t.tag}`);
    const st = gestenSortiert.filter((g) => g.tag === t.tag && g.quelle === "stoerung");
    tagesOrte[t.tag] = {};
    for (const s of seiten) {
      const gs = st.filter((g) => spielbar(g, s));
      const orte = new Set();
      for (const g of gs) { const o = gesteOrte.get(g.id); for (const x of o.orteAkteur) orte.add(x); for (const l of o.orteLesen) orte.add(l.schirm); }
      tagesOrte[t.tag][s] = orte.size;
      if (orte.size >= 3) for (const g of gs) e[s].add(g.id);
    }
    if (st.length) gesteTage.set(e.key, new Set([t.tag]));
  }

  // 6. les exclusions : signées seulement
  const ausgeschlossen = new Map();
  const unsigniert = [];
  for (const a of ausschluesse || []) {
    const key = a && a.id ? normKey(a.id) : null;
    if (!key) continue;
    const sig = a.signiert || {};
    if (sig.von && sig.am && el.has(key)) ausgeschlossen.set(key, { id: key, motif: a.motif || null, signiert: { von: sig.von, am: sig.am } });
    else unsigniert.push({ id: key, motif: a.motif || null, grund: el.has(key) ? "non signée" : "élément inconnu" });
  }

  // 7. trous, couverture, jours
  const familien = {};
  for (const f of FAMILIEN) familien[f] = { gesamt: 0, ausgeschlossen: 0, banc: 0, ecran: 0, beide: 0, trous: 0 };
  const deckung = {};
  const trous = [];
  const MIT_TITEL = new Set(["funktion", "lien", "kette", "profil-modul", "aufgabe", "profil-refus", "modul"]);
  for (const e of [...el.values()].sort((a, b) => cmp(a.key, b.key))) {
    const z = familien[e.familie];
    z.gesamt++;
    if (ausgeschlossen.has(e.key)) { z.ausgeschlossen++; continue; }
    const b = e.banc.size > 0, s = e.ecran.size > 0;
    if (b) z.banc++;
    if (s) z.ecran++;
    if (b && s) z.beide++;
    if (b || s) deckung[e.key] = { banc: sortiert(e.banc), ecran: sortiert(e.ecran) };
    if (b && s) continue;
    z.trous++;
    const tg = sortiert(gesteTage.get(e.key) || (e.tag ? [e.tag] : []));
    trous.push({
      key: e.key, familie: e.familie, fehlt: seiten.filter((x) => !e[x].size),
      ...(MIT_TITEL.has(e.familie) ? { titel: e.titel } : {}),
      ...(e.profile && e.profile.length ? { profile: e.profile } : {}),
      ...(tg.length ? { tage: tg } : {}),
      ...(e.familie === "kontrolle" ? { stand: e.stand, ...(e.grund ? { grund: e.grund } : {}) } : {}),
      ...(e.familie === "tag-stoerung" ? { orte: tagesOrte[e.tag] } : {}),
    });
  }
  const parFamille = {}, parJour = {}, parProfil = {};
  let ohneTag = 0, ohneProfil = 0;
  for (const t of trous) {
    const { familie, ...rest } = t;
    (parFamille[familie] ||= []).push(rest);
    if (t.tage) for (const d of t.tage) (parJour[d] ||= []).push(t.key); else ohneTag++;
    if (t.profile) for (const p of t.profile) (parProfil[p] ||= []).push(t.key); else ohneProfil++;
  }
  const ordne = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));

  // Les gestes : combien, d'où, jouables de quel côté.
  const g = { gesamt: gestenSortiert.length, parQuelle: {}, nurBanc: [], nurEcran: [], keinerSeite: [], ohneErklaerung: 0 };
  for (const x of gestenSortiert) {
    g.parQuelle[x.quelle] = (g.parQuelle[x.quelle] || 0) + 1;
    const b = spielbar(x, "banc"), s = spielbar(x, "ecran");
    if (b && !s) g.nurBanc.push({ id: x.id, motif: x.ecran.motif || null });
    if (!b && s) g.nurEcran.push({ id: x.id, motif: x.banc.motif || null });
    if (!b && !s) g.keinerSeite.push({ id: x.id, motif: [x.banc.motif, x.ecran.motif].filter(Boolean).join(" / ") || null });
    if (!x.banc || !x.ecran) g.ohneErklaerung++;
  }
  g.parQuelle = ordne(g.parQuelle);

  // La journée : ce qui se joue, qui joue, la perturbation, les trous datés.
  const tagUebersicht = {};
  for (const t of tage) {
    const gs = gestenSortiert.filter((x) => x.tag === t.tag);
    const quellen = {}, profile = {};
    for (const x of gs) {
      quellen[x.quelle] = (quellen[x.quelle] || 0) + 1;
      const p = x.akteur && x.akteur.profil;
      if (p) profile[p] = (profile[p] || 0) + 1;
    }
    tagUebersicht[t.tag] = {
      werktag: t.werktag, gesten: gs.length, quellen: ordne(quellen), profile: ordne(profile),
      ohneProfil: t.werktag ? PROFILE.filter((p) => !profile[p]) : [],
      stoerungOrte: tagesOrte[t.tag], trous: (parJour[t.tag] || []).length,
    };
  }

  // La transversalité par fonction, quand les liens nomment leurs fonctions.
  const transversal = {};
  if (liens) for (const l of liens.liste) for (const f of l.funktionen) {
    const t = (transversal[f] ||= { liens: 0, beide: 0 });
    t.liens++;
    const e = el.get(`lien:${l.id}`);
    if (e.banc.size && e.ecran.size) t.beide++;
  }

  // Une source lue mais vide (une enveloppe que ce fichier ne sait pas lire) compte comme absente : jamais un zéro.
  const fehlendeQuellen = [];
  if (!inventar || !(inventar.elemente || []).length) fehlendeQuellen.push("inventar");
  if (!gateSweep || !(gateSweep.tore || []).length) fehlendeQuellen.push("gateSweep");
  if (!liens || !liens.liste.length) fehlendeQuellen.push("liens");
  if (!profile || !(profile.paare.length + profile.aufgaben.length + profile.verweigert.length)) fehlendeQuellen.push("profile");
  if (!ketten.length) fehlendeQuellen.push("ketten");

  const ok = trous.length === 0 && fehlendeQuellen.length === 0 && drehbuchFehler.length === 0 && unbekannt.length === 0;
  const aliase = [...aliasVon.entries()].sort((a, b) => cmp(a[0], b[0])).map(([von, nach]) => ({ von, nach }));
  const toreAusserhalb = [...ausserhalb.entries()].sort((a, b) => cmp(a[0], b[0])).map(([tor, ids]) => ({ tor, gesten: ids.length, beispiel: ids[0] }));
  const resume = resumeSchreiben({ familien, trous, fehlendeQuellen, gesten: g, drehbuchFehler, unbekannt, nichtZuDecken, ausgeschlossen, unsigniert, aliase, toreAusserhalb, ok });

  return {
    _: "Le plan de couverture du LAUF 4 (scripts/v10/lauf4/deckung-plan.mjs, version 4, Wortlaut 540). Pour chaque chose à couvrir, les gestes qui la couvrent au banc et à l'écran ; les trous par famille, par jour et par profil. Déterministe : aucune heure de calcul.",
    version: 4,
    ok,
    resume,
    quellen,
    regeln: REGELN,
    familien,
    fehlendeQuellen,
    gesten: g,
    drehbuchFehler: [...drehbuchFehler],
    unbekannteVerweise: unbekannt.sort((a, b) => cmp(a.geste + a.verweis, b.geste + b.verweis)),
    toreAusserhalbDesRegisters: toreAusserhalb,
    schirmeAusserhalbDesInventars: [...fremdeSchirme.entries()].sort((a, b) => cmp(a[0], b[0])).map(([schirm, lesungen]) => ({ schirm, lesungen })),
    aliase,
    ketten: ketten.map((k) => ({ id: k.id, name: k.name, maillons: k.glieder.length, konzept: k.konzept, drehbuchV3: k.drehbuchV3 })),
    tage: tagUebersicht,
    transversalitaet: ordne(transversal),
    nichtZuDecken: [...nichtZuDecken.entries()].sort((a, b) => cmp(a[0], b[0])).map(([key, v]) => ({ key, ...v })),
    ausschluesse: { angewendet: [...ausgeschlossen.values()], nichtAngewendet: unsigniert },
    trous: { gesamt: trous.length, ohneTag, ohneProfil, parJour: ordne(parJour), parProfil: ordne(parProfil), parFamille: ordne(parFamille) },
    deckung,
  };
}

export const REGELN = Object.freeze([
  "R1 Un geste couvre ce que nomme son deckt, sa porte (tor), les contrôles de cette porte qu'il nomme (kontrollen), ses liens (liens) et son maillon (kette, glied). Un nom de l'inventaire du LAUF 3 que le code range ailleurs est suivi (aliase).",
  "R2 GOOD ACTOR se déduit d'un geste qui appelle une porte d'écriture et attend « ok » ; aucun autre contrôle ne se déduit.",
  "R3 Une lecture couvre la vue ou l'onglet nommé par son schirm, l'écran P5 et le composant qui portent son anker ; une fonction ne se couvre jamais par une lecture.",
  "R4 Un geste non jouable d'un côté (banc ou ecran à spielbar false) ne couvre pas cette colonne ; sans déclaration, il est jouable des deux côtés.",
  "R5 Familles déduites : un module quand toutes ses portes sont couvertes ; un couple profil et menu quand ce profil y joue un geste « ok » ou y lit, ou qu'un geste converti de ses renvois v3 le joue ; une tâche quand un geste de ce profil la nomme (aufgabe) ou vient de ses renvois v3 ; un refus relevé quand ce profil essaie la porte et attend « refus » ; un compte quand il joue ; un jour quand sa perturbation touche au moins trois lieux ; chaque jour ouvré et chaque profil quand ce profil y joue en acteur.",
  "R6 Un trou est un élément à qui il manque le banc ou l'écran ; procédure et clauses remplacées sont tenues à part ; une exclusion ne vaut que signée.",
]);

function resumeSchreiben({ familien, trous, fehlendeQuellen, gesten, drehbuchFehler, unbekannt, nichtZuDecken, ausgeschlossen, unsigniert, aliase, toreAusserhalb, ok }) {
  const z = [];
  z.push(ok ? "Le plan est fermé : chaque chose à couvrir a son geste au banc et à l'écran." : `Le plan est ouvert : ${trous.length} trou(s).`);
  z.push(`Gestes lus : ${gesten.gesamt} (${Object.entries(gesten.parQuelle).map(([q, n]) => `${q} ${n}`).join(", ") || "aucun"}) ; jouables au banc seulement ${gesten.nurBanc.length}, à l'écran seulement ${gesten.nurEcran.length}, d'aucun côté ${gesten.keinerSeite.length}.`);
  const quelleVon = { lien: "liens", "profil-modul": "profile", aufgabe: "profile", "profil-refus": "profile" };
  for (const f of FAMILIEN) {
    const x = familien[f];
    if (fehlendeQuellen.includes(quelleVon[f])) { z.push(`${f} : source absente, rien n'est compté.`); continue; }
    z.push(`${f} : ${x.gesamt} à couvrir, ${x.beide} au banc et à l'écran, ${x.banc} au banc, ${x.ecran} à l'écran, ${x.trous} trou(s)${x.ausgeschlossen ? `, ${x.ausgeschlossen} exclu(s) signé(s)` : ""}.`);
  }
  if (fehlendeQuellen.length) z.push(`Sources absentes (jamais comptées pour zéro) : ${fehlendeQuellen.join(", ")}.`);
  const nz = [...nichtZuDecken.values()];
  if (nz.length) z.push(`Tenues à part, sans geste : ${nz.filter((x) => x.klasse === "prozedur").length} clause(s) de procédure, ${nz.filter((x) => x.klasse === "ersetzt").length} clause(s) remplacée(s).`);
  if (ausgeschlossen.size || unsigniert.length) z.push(`Exclusions : ${ausgeschlossen.size} signée(s), ${unsigniert.length} sans effet (non signée ou inconnue).`);
  if (aliase.length) z.push(`Anciens noms suivis vers l'inventaire d'aujourd'hui : ${aliase.length}.`);
  if (drehbuchFehler.length) z.push(`Fautes de schéma dans le Drehbuch : ${drehbuchFehler.length}.`);
  if (unbekannt.length) z.push(`Renvois de gestes vers un élément inconnu : ${unbekannt.length}.`);
  if (toreAusserhalb.length) z.push(`Portes nommées par des gestes et absentes du Gate Sweep (constat pour le registre, pas un trou) : ${toreAusserhalb.length}, dans ${toreAusserhalb.reduce((n, t) => n + t.gesten, 0)} geste(s).`);
  return z;
}

// ---------------------------------------------------------------- l'écriture
/** Le JSON du plan, une ligne par élément de liste : lisible, et un diff montre l'élément qui change. */
export function planText(plan) {
  const ein = (n) => " ".repeat(n);
  const lang = (v) => JSON.stringify(v).length > 300;
  const fmt = (v, tiefe) => {
    if (Array.isArray(v)) {
      if (!v.length) return "[]";
      if (v.every((x) => x === null || typeof x !== "object") && JSON.stringify(v).length <= 100) return JSON.stringify(v);
      return "[\n" + v.map((x) => ein(tiefe + 1) + (x && typeof x === "object" && lang(x) ? fmt(x, tiefe + 1) : JSON.stringify(x))).join(",\n") + "\n" + ein(tiefe) + "]";
    }
    if (v && typeof v === "object" && (tiefe < 2 || lang(v))) {
      const e = Object.entries(v);
      if (!e.length) return "{}";
      return "{\n" + e.map(([k, x]) => `${ein(tiefe + 1)}${JSON.stringify(k)}: ${fmt(x, tiefe + 1)}`).join(",\n") + "\n" + ein(tiefe) + "}";
    }
    return JSON.stringify(v);
  };
  return fmt(plan, 0) + "\n";
}

// ---------------------------------------------------------------- les lectures sur disque
const lireJson = (p) => JSON.parse(readFileSync(p, "utf8"));
/** Lit une source dans le dépôt, sinon sur la branche de son lot ; rend { daten, herkunft } ou { daten: null }. */
export function quelleLesen(pfade, zweig, repo = RACINE) {
  for (const p of [].concat(pfade)) if (existsSync(join(repo, p))) return { daten: lireJson(join(repo, p)), herkunft: `fichier ${p}` };
  if (zweig) for (const p of [].concat(pfade)) {
    try {
      const roh = execFileSync("git", ["-C", repo, "show", `${zweig}:${p}`], { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();
      return { daten: JSON.parse(roh), herkunft: `branche ${zweig}:${p}` };
    } catch { /* la branche ou le fichier n'existe pas encore */ }
  }
  return { daten: null, herkunft: "absente" };
}

/** Tout lire, puis calculer. */
export function planAusDateien({ repo = RACINE, drehbuchDir = DREHBUCH_DIR } = {}) {
  const pf = QUELLEN_PFADE;
  const inv = existsSync(join(repo, pf.inventar)) ? lireJson(join(repo, pf.inventar)) : null;
  const gs = existsSync(join(repo, pf.gateSweep)) ? lireJson(join(repo, pf.gateSweep)) : null;
  const li = quelleLesen(pf.liens, ZWEIGE.liens, repo);
  const pr = quelleLesen(pf.profile, ZWEIGE.profile, repo);
  const au = existsSync(join(repo, pf.ausschluesse)) ? lireJson(join(repo, pf.ausschluesse)) : [];
  const text = (p) => (existsSync(join(repo, p)) ? readFileSync(join(repo, p), "utf8").replace(/\r\n/g, "\n") : "");
  const ketten = kettenBauen({ konzept3: text(pf.konzept3), konzept4: text(pf.konzept4), drehbuchV3: existsSync(join(repo, pf.drehbuchV3)) ? lireJson(join(repo, pf.drehbuchV3)) : null });
  const { gesten, fehler } = liesDrehbuch(drehbuchDir);
  const liens = liensNormalisieren(li.daten);
  const profile = profileNormalisieren(pr.daten);
  const rel = (p) => p.replace(repo, "").replace(/^[/\\]/, "").split("\\").join("/");
  const quellen = {
    inventar: inv ? { datei: pf.inventar, elemente: (inv.elemente || []).length, abdeckungErzeugt: inv.quellen && inv.quellen.abdeckungErzeugt } : "absente",
    gateSweep: gs ? { datei: pf.gateSweep, erzeugtAm: gs.erzeugtAm, tore: (gs.tore || []).length } : "absente",
    liens: li.daten ? { herkunft: li.herkunft, liens: liens.liste.length, ohneId: liens.ohneId } : "absente",
    profile: pr.daten ? { herkunft: pr.herkunft, paare: profile.paare.length, aufgaben: profile.aufgaben.length, verweigert: profile.verweigert.length } : "absente",
    ketten: { konzepte: [pf.konzept3, pf.konzept4], drehbuchV3: pf.drehbuchV3, anzahl: ketten.length },
    drehbuch: { dossier: rel(drehbuchDir), gesten: gesten.length, fehler: fehler.length },
    ausschluesse: Array.isArray(au) && au.length ? { datei: pf.ausschluesse, zeilen: au.length } : "aucune",
  };
  return planBerechnen({ inventar: inv, gateSweep: gs, gesten, drehbuchFehler: fehler, liens, profile, ketten, ausschluesse: Array.isArray(au) ? au : au.ausschluesse || [], quellen });
}

/** Le code de sortie : 1 tant que le plan est ouvert, sauf en --rapport. */
export const ausgangsCode = (plan, { rapport = false } = {}) => (rapport || plan.ok ? 0 : 1);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const i = process.argv.indexOf("--drehbuch");
  const drehbuchDir = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : DREHBUCH_DIR;
  const plan = planAusDateien({ drehbuchDir });
  writeFileSync(ZIEL, planText(plan));
  console.log("LAUF 4 · plan de couverture, version 4 → docs/AUTOPILOT/VT2609/LAUF-4/DECKUNG-PLAN-LAUF-4.json");
  for (const z of plan.resume) console.log("  " + z);
  const code = ausgangsCode(plan, { rapport: process.argv.includes("--rapport") });
  if (code) console.log("  Sortie 1 : la porte de sortie de la phase B reste fermée (--rapport pour sortir 0).");
  process.exit(code);
}
