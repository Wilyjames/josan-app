// ============================================================
//  LAUF 4 · K9 · LA RÉPÉTITION À SEC, SANS NAVIGATEUR (Wortlaut 540, Wortlaut 541).
//
//  DEMANDE DE LA PHASE F (12.10, mobilisation) : prouver que l'exécuteur
//  traverse des JOURS ENTIERS à blanc, et rendre les BLOCKED et les SKIP par
//  cause. Le jeu à blanc lui-même (`spielen.mjs --trocken`) demande trois
//  choses qui vivent sur le PC de Wilfrid et nulle part ailleurs : la copie
//  figée servie en local, les trente états de session, et un Chrome. Cet
//  outil-ci ne les remplace pas et ne prétend pas le faire.
//
//  CE QU'IL PROUVE, et c'est ce qui se casse d'habitude :
//    · l'ordre du jour (uhr, puis nach, puis la source) sur le vrai Drehbuch ;
//    · un compte par acteur et par lecteur, trois contextes au plus, l'état
//      relu et réécrit à chaque geste ;
//    · l'arrivée sur l'écran de chaque geste et de chaque lecteur, par les
//      adresses de l'app (y compris les écrans P5 par leur porte) ;
//    · les pas résolus, joués dans l'ordre, aucun clic qui agit à blanc ;
//    · la garde réseau posée sur chaque contexte, et ZÉRO requête sortie ;
//    · une ligne BEWEIS par geste, au format du LAUF 2, et la cause de chaque
//      rouge (ursache.mjs).
//
//  CE QU'IL NE PROUVE PAS, et il faut le lire avant d'y croire : la scène est
//  CONSTRUITE DEPUIS LE GESTE LUI-MÊME. Chaque ancre que le geste nomme est
//  déclarée présente, et chaque valeur attendue est déclarée telle quelle.
//  Donc une ancre qui n'existe pas dans la vraie app passe ici, et une valeur
//  fausse passe ici. Autrement dit : tout rouge rendu par cette répétition est
//  une faute DU DREHBUCH OU DE L'EXÉCUTEUR, jamais de l'app ; et un vert ne
//  dit rien de l'app. C'est exactement ce qu'on veut avant le PC : y arriver
//  sans traîner une faute qui n'avait pas besoin d'un navigateur pour se voir.
//
//  Usage :
//    node scripts/v10/lauf4/ecran/probe.mjs [--ab 2026-12-10] [--bis 2026-12-16]
//         [--tag 2026-12-10] [--drehbuch D] [--nach <fichier.json>] [--still]
//  Sortie 0 si tous les gestes des jours demandés sont verts (ANKER_OK ou SKIP).
// ============================================================
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DREHBUCH_DIR, RACINE } from "../geste-schema.mjs";
import { tagesplan, testTage } from "./tagesplan.mjs";
import { Spieler, tagSpielen } from "./spielen.mjs";
import { KontextPool, kontoFuerLeser } from "./konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "./doublure.mjs";
import { schritteFuer, schritteAufloesen, trockenSchritte } from "./schritte.mjs";
import { rezeptFuerGeste } from "./rezepte.mjs";
import { schirmForm, schirmAdresse, ankerResolution } from "./seite.mjs";

export const STANDARD_ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "PROBE-TROCKEN.json");
export const BASIS = "http://lauf4.staging.localhost:4609";

/** La sorte d'un pas, et l'ancre qu'il nomme (null si le pas n'en nomme pas). */
const ankerVonSchritt = (s) => {
  for (const art of ["klick", "doppelklick", "fuelle", "waehle", "warte", "lies"]) {
    if (typeof s[art] === "string" && s[art].trim()) return s[art];
  }
  return null;
};

/** La vue d'un écran, pour la liste du menu que le profil doit porter. */
function vueVon(schirm, tag, profil) {
  try {
    const a = schirmAdresse(schirm, tag, { profil });
    return a.view || null;
  } catch { return schirmForm(typeof schirm === "string" ? schirm : "", { profil }).kopf || null; }
}

/**
 * Les scènes d'un jour : `{ szenen, unlesbar }`. Une scène par compte, avec
 * les vues qu'il doit avoir au menu et chaque ancre qu'un geste lui demande,
 * déclarée présente avec la valeur attendue ; `unlesbar` liste les sélecteurs
 * qu'une doublure ne peut pas porter. PURE au sens où elle ne lit que le plan
 * du jour.
 */
export function szenenVonTag(plan, { katalog = null } = {}) {
  const pro = new Map();                 // konto -> { menue:Set, anker:Map }
  const fuer = (konto) => {
    if (!pro.has(konto)) pro.set(konto, { menue: new Set(), anker: new Map() });
    return pro.get(konto);
  };
  // Une ancre du Drehbuch peut être RÉSOLUE en une autre par la table du
  // LAUF 3 (`lage` se cherche sous `lage.schirm`) : la scène déclare donc le
  // nom brut ET ses noms résolus, sinon le joueur cherche ce que la scène
  // n'a pas et la répétition rend un rouge qui n'existe pas.
  const resolution = ankerResolution();
  const unlesbar = new Set();            // les sélecteurs qu'une doublure ne peut pas porter
  const ankerSetzen = (konto, name, el = {}) => {
    if (!name || typeof name !== "string" || !name.trim()) return;
    const a = fuer(konto).anker;
    const el2 = { text: "", wert: "", sichtbar: true, aus: false, ...el };
    // UN PAS PEUT NOMMER UN SÉLECTEUR CSS plutôt qu'une ancre de la maison
    // (`.btn-addp`, `.kf-entry.antr-vorschuss`) : l'exécuteur les accepte par
    // construction (ankerSelektor les laisse passer). La doublure peut porter
    // une chaîne de classes sur UN élément ; un sélecteur de descendance ou
    // un `:nth-of-type` demanderait de maquetter le DOM de l'app, ce qui
    // transformerait la répétition en décor. Ceux-là sont COMPTÉS À PART, et
    // les gestes qui les nomment ne sont pas traversés ici.
    if (/^[.#]/.test(name) || /[\s>[:]/.test(name)) {
      const einfach = /^([a-z]+)?((?:\.[A-Za-z0-9_-]+)+)$/.exec(name);
      if (!einfach) { unlesbar.add(name); return; }
      a.set(name, [{ ...el2, tag: einfach[1] || "button", klassen: einfach[2].slice(1).split("."), selektor: name }]);
      return;
    }
    for (const x of [name, ...(Array.isArray(resolution[name]) ? resolution[name] : [])]) a.set(x, [{ ...el2 }]);
  };
  for (const g of plan) {
    const konto = g.akteur && g.akteur.konto;
    if (!konto) continue;
    const s = fuer(konto);
    const vue = vueVon(g.rezept && g.rezept.schirm, g.tag, g.akteur.profil);
    if (vue) s.menue.add(vue);
    // les pas : propres, ou ceux du gabarit de la famille ; sinon les ancres
    const gefunden = schritteFuer(g, katalog, rezeptFuerGeste);
    const schritte = gefunden ? schritteAufloesen(gefunden.schritte, g.eingabe) : trockenSchritte(g) || [];
    for (const x of schritte) {
      const name = ankerVonSchritt(x);
      if (!name) continue;
      const el = {};
      // `null` est une décision — « ce champ doit finir vide » (`fuellen`,
      // seite.mjs) — et non une valeur à attendre : `String(null)` aurait posé
      // « null » comme valeur exigée dans la table de la sonde. La ligne des
      // lecteurs, douze lignes plus bas, écarte déjà `null` de la même façon.
      if (x.wert !== undefined && x.wert !== null) el.wert = String(x.wert);
      if (x.text !== undefined) el.text = String(x.text);
      ankerSetzen(konto, name, el);
      if (x.geh) { const v = vueVon(x.geh, g.tag, g.akteur.profil); if (v) s.menue.add(v); }
    }
    for (const a of (g.rezept && g.rezept.anker) || []) ankerSetzen(konto, a);
    // les lecteurs : chacun sous SON compte, avec la valeur et l'état attendus
    for (const l of g.lesen || []) {
      let lk = null;
      try { lk = kontoFuerLeser(l, g); } catch { lk = null; }
      if (!lk) continue;
      const ls = fuer(lk);
      const lv = vueVon(l.schirm, g.tag, l.profil);
      if (lv) ls.menue.add(lv);
      const el = {};
      if (l.wert !== undefined && l.wert !== null) el.text = String(l.wert);
      if (l.zustand === "deaktiviert") el.aus = true;
      if (l.zustand === "unsichtbar") el.sichtbar = false;
      ankerSetzen(lk, l.anker, el);
      if (l.voletAnker) ankerSetzen(lk, l.voletAnker);
      try {
        const a = schirmAdresse(l.schirm, g.tag, { profil: l.profil });
        for (const v of a.voletAnker || []) ankerSetzen(lk, v);
      } catch { /* l'écran se dira lui-même */ }
    }
  }
  const szenen = {};
  for (const [konto, s] of pro) {
    // L'APP DU MITARBEITER EST L'APP QU'UN MITARBEITER VOIT : un compte dont
    // un écran est un onglet (`ma/…`) la porte, sinon le joueur conclut que
    // l'onglet n'est pas au menu de ce profil (`menueHatInDerSeite`).
    const maApp = [...s.menue].some((v) => /^ma\//.test(v));
    szenen[konto] = neueSzene({ maApp, menue: [...s.menue], anker: Object.fromEntries(s.anker), navigation: () => true });
  }
  return { szenen, unlesbar: [...unlesbar].sort() };
}

/** Un jour, joué à blanc sur la doublure. Rend les comptes et les causes. */
/**
 * `zeilenSenke` reçoit chaque ligne de preuve telle qu'elle serait écrite.
 * Posé le 13.10 pour que la colonne écran du comparateur puisse être ÉPROUVÉE
 * sur un jour entier sans qu'une ligne à blanc entre dans un BEWEIS : une
 * preuve à blanc n'est pas une preuve, et le comparateur sait lire un autre
 * fichier (`--ecran`).
 */
export async function probeTag(tag, { drehbuch = DREHBUCH_DIR, katalog = null, log = () => {}, zeilenSenke = null } = {}) {
  const { plan, fehler } = tagesplan(tag, drehbuch);
  if (fehler.length) return { tag, anzahl: plan.length, schema: fehler.slice(0, 20), zaehler: {}, ursachen: [], netz: null };
  const { szenen, unlesbar } = szenenVonTag(plan, { katalog });
  const konten = Object.keys(szenen);
  const browser = new FakeBrowser({ szenen });
  const fs = fakeStateFs(Object.fromEntries(konten.map((k) => [k, fakeState(k)])));
  const dir = mkdtempSync(join(tmpdir(), "k9-probe-"));
  const spieler = new Spieler({ browser, basis: BASIS, dir: "/etats-hors-depot", trocken: true, timeoutMs: 300, haltenMs: 0, log: () => {}, katalog, maschine: "probe-sans-navigateur" });
  spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/etats-hors-depot", fs, kontextOpts: spieler.kontextOpts, einrichten: (c, k) => spieler.einrichten(c, k) });
  const zeilen = [];
  try {
    const r = await tagSpielen({
      tag, spieler, drehbuch, log: () => {}, beweisDir: dir,
      schreiben: (_d, z) => { zeilen.push(z); if (zeilenSenke) zeilenSenke(z); },
      netzSchreiben: () => dir,
    });
    // LES BLOCKED ET LES SKIP, PAR CAUSE : un SKIP n'est pas un vert muet, il
    // dit pourquoi ce geste ne se joue pas à l'écran (`ecran.spielbar: false`
    // et son motif, ou un compte réservé à l'autre machine).
    const ursachen = zeilen.filter((z) => z.statut !== "ANKER_OK")
      .map((z) => ({ id: z.id, statut: z.statut, ursache: z.ursache || null, klasse: z.klasse || null, grund: String(z.grund || "").slice(0, 200) }));
    log(`${tag} : ${Object.entries(r.zaehler).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun geste"}`);
    return {
      // Le détail est PLAFONNÉ : les sommes et les causes restent entières,
      // mais la liste geste par geste de 7 236 gestes pesait 1,8 Mo dans le
      // dépôt pour une mesure qui se refait en une commande.
      tag, anzahl: plan.length, schema: [], zaehler: r.zaehler, unlesbar,
      ursachen_zahl: ursachen.length, ursachen: ursachen.slice(0, 25), alle_ursachen: ursachen,
      netz: { abgewiesen: spieler.netzZeilen.filter((x) => x.blockiert).length, durchgelassen: spieler.netzZeilen.filter((x) => !x.blockiert).length },
      konten: konten.length, beweis: zeilen.length,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Plusieurs jours. */
export async function probeFenster({ tage = null, ab = null, bis = null, drehbuch = DREHBUCH_DIR, katalog = null, log = () => {} } = {}) {
  const alle = tage || testTage().filter((t) => (!ab || t >= ab) && (!bis || t <= bis));
  const berichte = [];
  for (const t of alle) berichte.push(await probeTag(t, { drehbuch, katalog, log }));
  const somme = {};
  const parUrsache = {};
  for (const b of berichte) {
    for (const [k, v] of Object.entries(b.zaehler)) somme[k] = (somme[k] || 0) + v;
    for (const u of b.alle_ursachen || b.ursachen) {
      // un SKIP n'a pas de `ursache` : son motif EST sa cause, résumé à sa tête
      const c = u.ursache ? `${u.statut}/${u.ursache}` : `${u.statut}/${String(u.grund).split(/[:(]/)[0].trim() || "(sans motif)"}`;
      parUrsache[c] = (parUrsache[c] || 0) + 1;
    }
    delete b.alle_ursachen;
  }
  const netz = berichte.reduce((a, b) => ({
    abgewiesen: a.abgewiesen + ((b.netz && b.netz.abgewiesen) || 0),
    durchgelassen: a.durchgelassen + ((b.netz && b.netz.durchgelassen) || 0),
  }), { abgewiesen: 0, durchgelassen: 0 });
  return {
    erzeugt: new Date().toISOString(),
    quoi: "LAUF 4, lot K9 : la répétition à sec de l'écran, SANS NAVIGATEUR. La scène est construite depuis chaque geste (chaque ancre nommée est déclarée présente, chaque valeur attendue est déclarée telle quelle), donc tout rouge ici est une faute du Drehbuch ou de l'exécuteur, jamais de l'app, et un vert ne dit rien de l'app. Le jeu à blanc réel (spielen.mjs --trocken) demande la copie figée, les trente états de session et un Chrome : il se joue sur le PC.",
    tage: alle, anzahl: berichte.reduce((n, b) => n + b.anzahl, 0), zaehler: somme, netz,
    nach_ursache: Object.fromEntries(Object.entries(parUrsache).sort((a, b) => b[1] - a[1])),
    berichte,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const still = args.includes("--still");
  const tag = arg("--tag");
  const r = await probeFenster({
    tage: tag ? [tag] : null, ab: arg("--ab"), bis: arg("--bis"),
    drehbuch: arg("--drehbuch", DREHBUCH_DIR), log: still ? () => {} : console.log,
  });
  const ziel = arg("--nach", STANDARD_ZIEL);
  writeFileSync(ziel, JSON.stringify(r, null, 2) + "\n");
  const z = r.zaehler;
  console.log(`LAUF 4 · écran · probe (sans navigateur) : ${r.tage.length} jour(s), ${r.anzahl} geste(s) — ${Object.entries(z).map(([k, v]) => `${k} ${v}`).join(", ") || "aucun"}`
    + ` ; garde réseau : ${r.netz.abgewiesen} requête(s) abandonnée(s), ${r.netz.durchgelassen} sortie(s) → ${ziel}`);
  for (const [c, n] of Object.entries(r.nach_ursache)) console.log(`    ${String(n).padStart(5)} ${c}`);
  const gruen = Object.keys(z).every((k) => ["ANKER_OK", "SKIP", "schon"].includes(k));
  process.exit(gruen && !r.netz.durchgelassen ? 0 : 1);
}
