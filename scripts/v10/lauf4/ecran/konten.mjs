// ============================================================
//  LAUF 4 · K9 · UN CONTEXTE PAR COMPTE (Wortlaut 540, concept §4.2 point 1).
//
//  Chaque profil est un contexte isolé du même navigateur, avec son état de
//  session (`storageState`) lu dans un dossier HORS du dépôt :
//    %USERPROFILE%\JosanV10\lauf4-state\<konto>.json   (par défaut)
//    --state-dir <dossier> ou JOSAN_LAUF4_STATE           (pour le changer)
//  Un état de session porte un jeton : il n'entre jamais dans le dépôt, et ce
//  module refuse un dossier qui serait dedans.
//
//  QUATRE RÈGLES, chacune payée par une leçon de la maison :
//  1. Un compte, un seul contexte, sur une seule machine. Deux navigateurs sur
//     un compte tuent la session : le refresh token TOURNE à chaque chargement
//     (vt2609-anmeldung.mjs, mesure du 14.09). `--konten` dit quels comptes
//     cette machine joue ; un compte hors de la liste n'est jamais ouvert ici.
//  2. L'état est RÉÉCRIT après chaque geste et à la fermeture, pour que le
//     prochain contexte du même compte reparte du jeton vivant et non d'un
//     jeton déjà dépensé. Un état sans session n'est JAMAIS écrit par-dessus
//     un état qui en a une (une déconnexion ne doit pas effacer le compte).
//  3. Trois contextes au plus en jeu à la fois (clause 198, concept §9 point
//     10) : le moins récemment servi est refermé (et son état écrit) quand un
//     quatrième compte entre en scène.
//  4. L'état a été enregistré pour UNE origine : celle de la copie figée
//     (http://lauf4.staging.localhost:<port>). Un état d'une autre origine ne
//     porte aucune session pour celle-ci ; la cause est nommée au lieu de se
//     découvrir en « formulaire de connexion ».
// ============================================================
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { ALLE_ROLLEN, VT2609_KONTEN } from "../../oeil/rollen-konten.mjs";
import { sitzungBefund } from "../../gemeinsam.mjs";

const RACINE = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));
export const KONTO_DOMAIN = "josan-test.invalid";
export const MAX_KONTEXTE = 3;

/**
 * Le compte de chaque profil de bureau (le Drehbuch nomme « gf » ce que les
 * comptes nomment « chefin »). Les Mitarbeiter jouent sous leur propre compte
 * p-vt2609-mNN, que le geste nomme toujours.
 */
export const PROFIL_KONTO = Object.freeze(Object.fromEntries(
  ALLE_ROLLEN.map((r) => [r.drole === "chefin" ? "gf" : r.drole, r.mail.split("@")[0]]),
));
export const MITARBEITER_KONTEN = Object.freeze(VT2609_KONTEN.map((k) => k.mail.split("@")[0]));

const KONTO_NAME = /^[a-z0-9][a-z0-9._-]{0,62}$/;

/** Le nom d'un compte, vérifié : il devient un nom de fichier. */
export function kontoPruefen(konto) {
  const k = String(konto || "").trim().toLowerCase().replace(new RegExp(`@${KONTO_DOMAIN.replace(/\./g, "\\.")}$`), "");
  if (!KONTO_NAME.test(k)) throw new Error(`compte invalide : « ${konto} »`);
  return k;
}
export const kontoMail = (konto) => `${kontoPruefen(konto)}@${KONTO_DOMAIN}`;

/** Le dossier des états de session : hors du dépôt, toujours. */
export function stateDir({ stateDir: d = null, env = process.env } = {}) {
  const dir = resolve(d || env.JOSAN_LAUF4_STATE || join(env.USERPROFILE || homedir(), "JosanV10", "lauf4-state"));
  const r = relative(RACINE, dir);
  if (r === "" || (!r.startsWith("..") && !r.startsWith(sep) && !/^[A-Za-z]:/.test(r)))
    throw new Error(`dossier d'états refusé (« ${dir} ») : un état de session porte un jeton et ne vit jamais dans le dépôt`);
  return dir;
}
export const statePfad = (dir, konto) => join(dir, `${kontoPruefen(konto)}.json`);

/** Les clefs d'`eingabe` par lesquelles le Drehbuch nomme UN homme, mesurées
 *  le 14.10 sur ses 86 fichiers : maId 1 168, mitarbeiter 442, mitarbeiterId
 *  151, leserId 11 (« celui qui lit »). Les autres clefs qui portent un MNN
 *  (`fahrer`, `empfaengerId`, `kollege`, `bett`…) nomment un AUTRE rôle que
 *  le lecteur : elles n'entrent pas ici, et c'est délibéré. */
export const MA_SCHLUESSEL = Object.freeze(["maId", "mitarbeiterId", "mitarbeiter", "leserId"]);

/**
 * L'HOMME QUE LE GESTE NOMME, quand un lecteur Mitarbeiter ne dit pas son
 * compte. On ne choisit JAMAIS un homme au hasard : on lit celui que le geste
 * nomme lui-même, et seulement quand il n'en nomme qu'un.
 *   1. les clefs d'`eingabe` de `MA_SCHLUESSEL` (ou `maIds` à un seul
 *      élément), qui doivent toutes nommer LE MÊME homme ;
 *   2. à défaut, le suffixe de l'id du geste (« …|M03 », « …|M03#v3 ») : la
 *      convention du Drehbuch, où l'id finit par l'objet du geste.
 * L'id doit être l'un des quinze hommes du monde VT2609 ; sinon, rien n'est
 * rendu, et le lecteur reste une faute. La preuve porte le compte qui a lu
 * (`gelesen[].konto`) : une lecture déduite se relit, elle ne se cache pas.
 *
 * 14.10.2026, le rouge « 18 lectures sans compte » (§2) : `eingabe.mitarbeiter`
 * manquait à cette liste, et 8 des 18 lectures avaient donc leur homme écrit
 * noir sur blanc dans leur geste sans que personne le lise. Deux clefs qui se
 * contrediraient ne rendent RIEN (mesure du 14.10 : zéro geste sur 7 283 en
 * nomme deux ; le jour où il y en aura un, une lecture muette vaut mieux
 * qu'une lecture sous le mauvais compte).
 */
export function maAusGeste(geste) {
  const e = (geste && geste.eingabe) || {};
  const einer = Array.isArray(e.maIds) && e.maIds.length === 1 ? e.maIds[0] : null;
  const genannt = [...MA_SCHLUESSEL.map((k) => e[k]), einer]
    .filter((x) => typeof x === "string" && /^m\d{2}$/i.test(x.trim()))
    .map((x) => x.trim().toLowerCase());
  if (new Set(genannt).size > 1) return null;                 // deux hommes : on ne choisit pas
  const roh = genannt[0] || (/\|M(\d{2})(?:#|$)/.exec(String((geste && geste.id) || "")) || [])[1];
  if (!roh) return null;
  const konto = `p-vt2609-${String(roh).toLowerCase().replace(/^m?/, "m")}`;
  return MITARBEITER_KONTEN.includes(konto) ? konto : null;
}

/**
 * Le compte qui lit, pour un lecteur de `lesen` : le sien s'il le nomme, celui
 * de l'acteur si c'est le même profil, l'homme que le geste nomme (ci-dessus),
 * sinon le compte du profil de bureau.
 */
export function kontoFuerLeser(leser, geste) {
  if (leser && leser.konto) return kontoPruefen(leser.konto);
  const akteur = (geste && geste.akteur) || {};
  if (leser && leser.profil === akteur.profil && akteur.konto) return kontoPruefen(akteur.konto);
  if (leser && leser.profil === "mitarbeiter") {
    const k = maAusGeste(geste);
    if (k) return k;
    throw new Error("lecteur mitarbeiter sans konto : le geste doit nommer le compte de l'homme qui lit (eingabe.maId, ou l'id du geste « …|M03 »)");
  }
  const k = leser && PROFIL_KONTO[leser.profil];
  if (!k) throw new Error(`profil de lecteur sans compte connu : ${leser && leser.profil}`);
  return k;
}

/**
 * La répartition entre machines : `--konten a,b,c` ou `--konten @fichier`
 * (une ligne par compte). Sans liste, cette machine joue tout. Rend un
 * prédicat et la liste lue.
 */
export function kontenFilter(spec, lire = (p) => readFileSync(p, "utf8")) {
  if (!spec) return { erlaubt: () => true, liste: null };
  const roh = String(spec).startsWith("@") ? lire(String(spec).slice(1)) : String(spec);
  const ohneKommentar = roh.split(/\r?\n/).map((l) => l.replace(/#.*$/, "")).join("\n");
  const liste = [...new Set(ohneKommentar.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean).map(kontoPruefen))];
  const set = new Set(liste);
  return { erlaubt: (k) => set.has(kontoPruefen(k)), liste };
}

/** L'origine d'une adresse de base, sans chemin. */
export const originVon = (url) => new URL(url).origin;

/**
 * Ce qu'un état de session porte pour une origine : rend { ok, grund, befund }.
 * Aucun jeton ne sort d'ici : seulement la clé, l'échéance et le motif.
 */
export function stateBefund(state, origin) {
  if (!state || !Array.isArray(state.origins)) return { ok: false, grund: "état illisible (ni cookies ni origins)" };
  const o = state.origins.find((x) => x && x.origin === origin);
  if (!o) {
    const autres = state.origins.map((x) => x && x.origin).filter(Boolean);
    return { ok: false, grund: `état enregistré pour ${autres.join(", ") || "aucune origine"}, pas pour ${origin} : reconnecter le compte sur l'adresse de la copie figée` };
  }
  const cles = (o.localStorage || []).map((e) => ({ cle: e.name, wert: e.value }));
  const b = sitzungBefund(cles);
  return { ok: !!b.lebt, grund: b.motif, befund: { cle: b.cle, echeance: b.echeance, perime: b.perime, relevable: b.relevable } };
}

/** Écrit un état atomiquement, et seulement s'il porte une session. */
export function stateSchreiben(pfad, state, origin, { schreiben = writeFileSync, umbenennen = renameSync, mkdir = mkdirSync } = {}) {
  const b = stateBefund(state, origin);
  if (!b.ok) return { geschrieben: false, grund: `état non écrit : ${b.grund}` };
  mkdir(resolve(pfad, ".."), { recursive: true });
  const tmp = `${pfad}.tmp-${process.pid}`;
  schreiben(tmp, JSON.stringify(state));
  umbenennen(tmp, pfad);
  return { geschrieben: true, grund: b.grund };
}

/**
 * Le pool des contextes. `browser` est un navigateur Playwright (ou une
 * doublure) ; `einrichten(context, konto)` pose l'horloge, le compteur
 * d'écritures, le guetteur de toasts et la trace. Rend { context, page } par
 * compte, jamais deux pour le même.
 */
export class KontextPool {
  constructor({ browser, basisUrl, dir, kontenErlaubt = () => true, max = MAX_KONTEXTE, einrichten = async () => {}, log = () => {}, fs = {}, kontextOpts = {} }) {
    this.kontextOpts = kontextOpts;      // ce que le jeu à blanc ajoute : serviceWorkers « block »
    this.browser = browser;
    this.basisUrl = basisUrl;
    this.origin = originVon(basisUrl);
    this.dir = dir;
    this.kontenErlaubt = kontenErlaubt;
    this.max = max;
    this.einrichten = einrichten;
    this.log = log;
    this.fs = { existiert: existsSync, lesen: (p) => readFileSync(p, "utf8"), ...fs };
    this.offen = new Map();          // konto -> { context, page, zuletzt }
    this.takt = 0;
  }

  /** Le contexte du compte, ouvert au besoin (et un autre refermé si trois sont en jeu). */
  async fuer(konto) {
    const k = kontoPruefen(konto);
    if (!this.kontenErlaubt(k)) throw Object.assign(new Error(`compte ${k} réservé à l'autre machine (--konten)`), { ursache: "konto" });
    const da = this.offen.get(k);
    // UN CONTEXTE DONT LA PAGE A PLANTÉ NE SE REND PAS (journal du 26.11 :
    // la même page morte servait geste après geste, chacun attendant 180 s).
    // On le ferme et on en rouvre un, depuis l'état de session sur disque.
    const tot = da && (da.abgestuerzt || (da.page && typeof da.page.isClosed === "function" && da.page.isClosed()));
    if (tot) {
      this.offen.delete(k);
      try { await da.context.close(); } catch { /* déjà mort */ }
      this.log(`  contexte de ${k} planté : rouvert`);
    } else if (da) { da.zuletzt = ++this.takt; return da; }
    while (this.offen.size >= this.max) await this.schliessen(this.aeltester());
    const pfad = statePfad(this.dir, k);
    if (!this.fs.existiert(pfad)) throw Object.assign(new Error(`aucun état de session pour ${k} (${pfad}) : l'enregistrer d'abord (README, étape 2)`), { ursache: "sitzung" });
    let state;
    try { state = JSON.parse(this.fs.lesen(pfad)); } catch (e) { throw Object.assign(new Error(`état de ${k} illisible : ${e.message}`), { ursache: "sitzung" }); }
    const b = stateBefund(state, this.origin);
    if (!b.ok) throw Object.assign(new Error(`état de ${k} sans session pour ${this.origin} : ${b.grund}`), { ursache: "sitzung" });
    const context = await this.browser.newContext({ storageState: state, locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 }, ...this.kontextOpts });
    await this.einrichten(context, k);
    const page = await context.newPage();
    const eintrag = { konto: k, context, page, zuletzt: ++this.takt, abgestuerzt: false };
    if (typeof page.on === "function") page.on("crash", () => { eintrag.abgestuerzt = true; });
    this.offen.set(k, eintrag);
    this.log(`  contexte ouvert : ${k} (${this.offen.size}/${this.max})`);
    return eintrag;
  }

  aeltester() {
    let alt = null;
    for (const [k, e] of this.offen) if (!alt || e.zuletzt < this.offen.get(alt).zuletzt) alt = k;
    return alt;
  }

  /** Réécrit l'état du compte (après chaque geste). */
  async sichern(konto) {
    const e = this.offen.get(kontoPruefen(konto));
    if (!e) return { geschrieben: false, grund: "contexte fermé" };
    const state = await e.context.storageState();
    const r = (this.fs.stateSchreiben || stateSchreiben)(statePfad(this.dir, e.konto), state, this.origin);
    if (!r.geschrieben) this.log(`  ${e.konto} : ${r.grund}`);
    return r;
  }

  async schliessen(konto) {
    const k = kontoPruefen(konto);
    const e = this.offen.get(k);
    if (!e) return;
    try { await this.sichern(k); } catch (err) { this.log(`  ${k} : état non relu à la fermeture (${err.message})`); }
    this.offen.delete(k);
    try { await e.context.close(); } catch { /* déjà fermé */ }
    this.log(`  contexte fermé : ${k}`);
  }

  async alleSchliessen() { for (const k of [...this.offen.keys()]) await this.schliessen(k); }

  /** Toutes les pages ouvertes, pour le geste de présence entre deux gestes. */
  seiten() { return [...this.offen.values()].flatMap((e) => (e.context.pages ? e.context.pages() : [e.page])); }
}
