// ============================================================
//  V2-SELBST · faelleListe1220.js — LOT 7 (compte 3, 20.12.2026), concept §14.7 « Distinguer une action d'un résultat » :
//  « Présenter ces dénombrements avec leurs identifiants » ; « Par domaine, donner les dernières exécutions, les gestes retenus,
//  les délais, les erreurs, les reprises et les corrections humaines » ; « une nouvelle relance sur un même dossier augmente le
//  nombre de tentatives et laisse le nombre de dossiers distincts inchangé ».
//  Clé concept:v2_selbst_faelle_liste_1220, livrée AUS (fiche docs/schalter/concept-v2-selbst-faelle-liste-1220.md).
//  PUR : aucun React, aucun réseau. La donnée = les dossiers stockés (R6, zwilling_entscheidungen_lesen, LECTURE déjà faite par
//  l'écran d'exécution), passés par l'appelant. Un dossier = une tentative ; les dossiers d'un même objet = UN cas (même règle
//  que ausfuehrung/wiederaufnahme1220.js). Le domaine = l'Ablauf de l'ordre (catalogue Vernetzung) → le Bereich de la page
//  (autonomie/zulaessigkeit BEREICH). Ablauf inconnu : « nicht zugeordnet », jamais deviné.
//  Jamais à l'écran : l'objet (il peut porter un nom), un montant, un motif, un nom de personne. L'identifiant montré est
//  « Fall » + 6 signes de l'empreinte de l'objet. Lohn : jamais lu, jamais une ligne (dossier de paie écarté).
//  Performance : rien n'est calculé tant que la clé est AUS ; sous AN, une passe, index en Map.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { ABLAUF_DOMAENE } from "../../../../lib/vernetzung/domaenen.gen.js";
import { BEREICH } from "../../autonomie/zulaessigkeit.js";
import { fnv64 } from "../../kern/verdikt.js";
import { ausfuehrungText, istLohn } from "../ausfuehrung/phasen1220.js";
import { zeitBerlin } from "../ausfuehrung/stand.js";
import { NAME } from "../selbst.js";
import { REIHE } from "./faelle.js";

export const V2_SELBST_FAELLE_LISTE = "concept:v2_selbst_faelle_liste_1220";
export const faelleListeAn = () => { try { return schalterAn(V2_SELBST_FAELLE_LISTE) === true; } catch { return false; } };

export const OHNE_BEREICH = "ohne";
export const OHNE_NAME = "nicht zugeordnet";
export const MAX_FAELLE = 10;
/** Un ordre tombé (une reprise suit) ; une correction humaine (retour ou opposition). */
const GEFALLEN = new Set(["fehler", "abgelehnt", "einspruch"]);
const KORREKTUR = new Set(["rueckgaengig", "einspruch"]);

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeit = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? t : null; };
const BERLIN_TAG = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }); } catch { return null; } })();
export const berlinTag = (ms) => { if (ms == null || !BERLIN_TAG) return ""; try { return BERLIN_TAG.format(new Date(ms)); } catch { return ""; } };

/** La fenêtre de la page : von/bis lus du serveur ; sinon les `tage` derniers jours de Berlin jusqu'à `jetzt`. */
export function zeitraum({ von = null, bis = null, tage = 1, jetzt = Date.now() } = {}) {
  const ok = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  if (ok(von) && ok(bis)) return { von, bis };
  const b = berlinTag(jetzt);
  if (!b) return { von: null, bis: null };
  const n = Number.isInteger(tage) && tage > 0 ? tage : 1;
  const [y, m, d] = b.split("-").map(Number);
  const v = new Date(Date.UTC(y, m - 1, d - (n - 1))).toISOString().slice(0, 10);
  return { von: v, bis: b };
}

/** Le Bereich d'un dossier, par l'Ablauf (ou le geste) de son ordre. null = Lohn (écarté). */
export function bereichVon(d) {
  const a = d && d.auftrag && typeof d.auftrag === "object" ? d.auftrag : {};
  const dom = ABLAUF_DOMAENE[txt(a.ablauf)] || ABLAUF_DOMAENE[txt(a.geste)] || null;
  if (dom === "lohn") return null;
  return (dom && BEREICH[dom]) || OHNE_BEREICH;
}

/** L'identifiant montré : « Fall » + 6 signes de l'empreinte de l'objet (l'objet lui-même n'est jamais montré). */
export const fallKennung = (objekt) => `Fall ${fnv64(`fall|${txt(objekt)}`).slice(0, 6).toUpperCase()}`;

const stunden = (ms) => Math.round((ms / 3_600_000) * 10) / 10;
const stdText = (s) => `${String(s).replace(".", ",")} Std.`;
function median(l) {
  if (!l.length) return null;
  const s = [...l].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * La liste par domaine. `dossiers` : réponse de dossierLesen ({ lief, dossiers }) ou un tableau. `fenster` : { von, bis } (Berlin).
 * → { gelesen: false } | { gelesen: true, bereiche: [{ bereich, name, zaehler, dauer, faelle, mehr }] } (ordre de la page).
 * zaehler : { faelle (distincts), versuche, fehler, wiederaufnahmen, korrekturen }. dauer : médiane Décision → Ausführung (Std.).
 */
export function faelleListe(dossiers, fenster = {}) {
  const liste = Array.isArray(dossiers) ? dossiers : dossiers && dossiers.lief === true && Array.isArray(dossiers.dossiers) ? dossiers.dossiers : null;
  if (!liste) return { gelesen: false, grund: dossiers && dossiers.grund ? String(dossiers.grund) : "" };
  const { von = null, bis = null } = fenster || {};
  const je = new Map();   // bereich → Map(objekt → [dossier])
  for (const d of liste) {
    if (!d || typeof d !== "object" || !d.auftrag || typeof d.auftrag !== "object" || !txt(d.objekt)) continue;   // sans ordre : rien n'est parti
    if ((Array.isArray(d.optionen) && d.optionen.some(istLohn)) || istLohn(d.auftrag)) continue;
    const t = zeit(d.entschieden_am) ?? zeit(d.erstellt_am);
    const tag = berlinTag(t);
    if (von && bis && (!tag || tag < von || tag > bis)) continue;
    const b = bereichVon(d);
    if (b == null) continue;
    let faelle = je.get(b);
    if (!faelle) { faelle = new Map(); je.set(b, faelle); }
    const o = txt(d.objekt);
    const l = faelle.get(o);
    if (l) l.push(d); else faelle.set(o, [d]);
  }
  const rang = new Map(REIHE.map((k, i) => [k, i]));
  const bereiche = [...je.entries()].map(([bereich, faelle]) => {
    const z = { faelle: faelle.size, versuche: 0, fehler: 0, wiederaufnahmen: 0, korrekturen: 0 };
    const dauern = [];
    const zeilen = [];
    for (const [objekt, l] of faelle) {
      const reihe = l.map((d) => ({ d, t: zeit(d.entschieden_am) ?? zeit(d.erstellt_am) ?? 0 })).sort((a, b) => a.t - b.t || txt(a.d.id).localeCompare(txt(b.d.id)));
      let fehler = 0, korr = 0, gefallen = false, wieder = false;
      for (const { d } of reihe) {
        const a = d.auftrag, st = txt(a.status);
        if (gefallen) wieder = true;
        if (st === "fehler") fehler += 1;
        if (KORREKTUR.has(st) || a.rueckgaengig_am) korr += 1;
        if (GEFALLEN.has(st)) gefallen = true;
        const e = zeit(a.entschieden_am) ?? zeit(d.entschieden_am), x = zeit(a.ausgefuehrt_am);
        if (e != null && x != null && x >= e) dauern.push(x - e);
      }
      z.versuche += reihe.length; z.fehler += fehler; z.korrekturen += korr; if (wieder) z.wiederaufnahmen += 1;
      const letzte = reihe[reihe.length - 1].d;
      const zuletzt = zeit(letzte.auftrag.ausgefuehrt_am) ?? zeit(letzte.entschieden_am) ?? zeit(letzte.erstellt_am);
      zeilen.push({ kennung: fallKennung(objekt), stand: ausfuehrungText(letzte), versuche: reihe.length, fehler, korrekturen: korr,
        wiederaufnahme: wieder, zuletztMs: zuletzt, zuletzt: zuletzt != null ? zeitBerlin(zuletzt, true) : "" });
    }
    zeilen.sort((a, b) => (b.zuletztMs ?? -1) - (a.zuletztMs ?? -1) || a.kennung.localeCompare(b.kennung));
    const m = median(dauern);
    return { bereich, name: bereich === OHNE_BEREICH ? OHNE_NAME : NAME[bereich] || OHNE_NAME, zaehler: z,
      dauer: m == null ? null : stdText(stunden(m)),
      faelle: zeilen.slice(0, MAX_FAELLE).map(({ zuletztMs, ...r }) => r), mehr: Math.max(0, zeilen.length - MAX_FAELLE) };
  });
  bereiche.sort((a, b) => (rang.get(a.bereich) ?? 99) - (rang.get(b.bereich) ?? 99) || a.bereich.localeCompare(b.bereich));
  return { gelesen: true, bereiche };
}

/** Le résumé d'un domaine : « 3 Fälle · 5 Versuche · 1 Fehler · 1 Wiederaufnahme · 0 Korrekturen ». */
export function zaehlerText(z) {
  const w = (n, e, m) => `${n} ${n === 1 ? e : m}`;
  return [w(z.faelle, "Fall", "Fälle"), w(z.versuche, "Versuch", "Versuche"), w(z.fehler, "Fehler", "Fehler"),
    w(z.wiederaufnahmen, "Wiederaufnahme", "Wiederaufnahmen"), w(z.korrekturen, "Korrektur", "Korrekturen")].join(" · ");
}

/** Pourquoi la liste n'est pas lue (allemand, jamais un code). */
export function nichtGelesenText(grund) {
  return grund === "aus" ? "Fallliste: Entscheidungsdossiers sind aus — nicht gelesen." : grund === "kein_recht" || grund === "nicht_buero" ? "Fallliste: nur für das Büro lesbar." : "Fallliste: nicht gelesen.";
}
