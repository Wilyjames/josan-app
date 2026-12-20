// ============================================================
//  V2 · ANSCHLUSS · assistentAnwendung1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1172, 15-26) : « Avant tout geste réel, le même
//  circuit d'autorisation que dans l'écran métier s'applique. » Clé concept:v2_assistent_anwendung_1220, AUS par défaut : `mitAnwendung`
//  rend la réponse reçue, MÊME OBJET (app identique à l'octet), et ne lit rien.
//  AN, et SEULEMENT pour une demande d'application (absicht « anwendung ») : le geste demandé (domaine « plan », le Wochenplan, l'écran
//  métier du domaine V2 ; jamais Projekte) passe par le MÊME contrôle que l'écran métier — `anwendungPruefen` (gedaechtnis/assistent.js)
//  → `gesteZulaessig` (autonomie/zulaessigkeit.js, §14.6, points 1 à 6) — avec ce que le client a DÉJÀ lu :
//   · la carte des clés (lib/schalterKarte.js `readFromKarte`, vide = « Schalter nicht gelesen ») ;
//   · les droits du profil courant (le lecteur L de sicht.js, la vue « plan ») ;
//   · les réglages Selbstständigkeit seulement si l'hôte les fournit (`welt.selbst`, réponse de zwilling_selbststaendigkeit_lesen) :
//     aujourd'hui l'hôte ne les fournit pas → « Stufe nicht gelesen », donc « nicht freigegeben » ;
//   · les sources que les verdicts n'ont pas lues (« Quelle nicht gelesen ») ; aucun « Ja », aucune opposition inventés.
//  La réponse DIT le résultat (freigegeben, ou nicht freigegeben et pourquoi), puis renvoie au Wochenplan, où une personne exécute.
//  L'assistant n'EXÉCUTE jamais rien : aucun appel d'écriture, aucune porte d'exécution, `ausgefuehrt: false` partout ; il ne débloque
//  rien. Aucun nom de clé ni code technique à l'écran (les blocages « Schalter » sont dits sans leur nom). PUR (lecteurs injectables).
//  Fiche : docs/schalter/concept-v2-assistent-anwendung-1220.md.
// ============================================================
import { schalterAn, readFromKarte } from "../../../lib/schalterKarte.js";
import { anwendungPruefen } from "../gedaechtnis/assistent.js";
import { STUFE5_SCHLUESSEL } from "../autonomie/zulaessigkeit.js";

export const ANWENDUNG_SCHALTER = "concept:v2_assistent_anwendung_1220";
export const anwendungAn = () => { try { return schalterAn(ANWENDUNG_SCHALTER) === true; } catch { return false; } };
export const DOMAENE = "plan";
export const ALTER_SATZ = " Ausführen kann ich das nicht: du entscheidest im Wochenplan.";
export const SCHALTER_GRUND = "Der Zwilling darf in diesem Bereich nicht von allein handeln (Schalter aus)";
const SCHALTER_CODES = new Set(["meister_aus", "domaene_aus", "vernetzung_meister_aus", "vernetzung_ausfuehrer_aus", "vernetzung_aus"]);
const TECHNISCH = /[a-z0-9]+:[a-z0-9_]+|\b\d{14}\b|\.jsx?\b/i;   // nom de clé, numéro de migration, fichier : jamais à l'écran

/** Le geste que la demande vise, dans le domaine du Wochenplan. Accepter un chantier engage le client : `kunde: true` (plus strict). */
export function gesteAusFrage(typ) {
  const t = typ && typeof typ.typ === "string" ? typ.typ : "wochenplan";
  return { id: `${DOMAENE}:${t}`, domaene: DOMAENE, noetig: 4, ...(t === "baustelle_annehmen" ? { kunde: true } : {}) };
}

/** Les réglages Selbstständigkeit fournis par l'hôte (forme zwilling_selbststaendigkeit_lesen) → { global, [bereich]: stufe } | null (nicht gelesen). */
export function seiteAusWelt(welt) {
  const s = welt && welt.selbst;
  if (!s || typeof s !== "object" || s.fehler) return null;
  const ok = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
  if (!Array.isArray(s.bereiche) && !ok(s.global)) return null;
  const seite = {};
  if (ok(s.global)) seite.global = s.global;
  for (const b of Array.isArray(s.bereiche) ? s.bereiche : []) if (b && typeof b.bereich === "string" && ok(b.stufe)) seite[b.bereich] = b.stufe;
  return seite;
}

const isoVon = (j) => { const t = j instanceof Date ? j.getTime() : typeof j === "number" ? j : null; return t == null || Number.isNaN(t) ? undefined : new Date(t).toISOString(); };

/** La « lage » du contrôle, faite seulement de ce que le client a déjà lu. */
export function lageAusWelt({ welt = {}, L = null, ungelesen = [], karte = readFromKarte } = {}) {
  let k = null; try { const x = karte(); k = x && typeof x === "object" && Object.keys(x).length ? x : null; } catch { k = null; }
  const darf = !!(L && L.gelesen && L.darf && L.darf.plan === true);
  return {
    karte: k, seite: seiteAusWelt(welt), stufe5Verfuegbar: !!k && k[STUFE5_SCHLUESSEL] === "an",
    recht: L && L.gelesen ? { verantwortlich: darf, ausfuehrend: darf } : null,
    zustimmung: null, widerspruch: null,
    quellen: Object.fromEntries((Array.isArray(ungelesen) ? ungelesen : []).map((q) => [String(q), "nicht gelesen"])),
    jetzt: isoVon(welt && welt.jetzt),
  };
}

/** Un blocage, dit sans code ni nom de clé. */
export function grundText(bl) {
  if (!bl) return null;
  if (SCHALTER_CODES.has(bl.code)) return SCHALTER_GRUND;
  const t = String(bl.text || "").trim();
  if (!t) return null;
  return TECHNISCH.test(t) ? "Ein weiterer Grund (nicht anzeigbar)" : t;
}

/** Le contrôle : → { erlaubt, ausgefuehrt: false, gruende: [texte] }. Toujours `anwendungPruefen`, le circuit de l'écran métier. */
export function pruefen(typ, lage) {
  const p = anwendungPruefen("anwendung", gesteAusFrage(typ), lage);
  const bl = p.pruefung && Array.isArray(p.pruefung.blockaden) ? p.pruefung.blockaden : [];
  const gruende = [...new Set(bl.map(grundText).filter(Boolean))];
  return Object.freeze({ erlaubt: p.erlaubt === true, ausgefuehrt: false, gruende: Object.freeze(gruende) });
}

/** La réponse du lecteur V2 avec le résultat du contrôle ; clé AUS, autre intention ou réponse non mesurée → LA MÊME réponse (même objet). */
export function mitAnwendung(antwort, absicht, typ, kontext = {}, an = anwendungAn) {
  if (!antwort || antwort.gemessen !== true || absicht !== "anwendung") return antwort;
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein) return antwort;
  const r = pruefen(typ, lageAusWelt(kontext));
  const ergebnis = r.erlaubt ? "freigegeben" : "nicht freigegeben";
  const kopfAlt = String(antwort.kopf || "");
  const satz = ` Ausführen kann ich das nicht. Prüfung wie im Fachbildschirm: ${ergebnis}. Ausführen kann nur eine Person im Wochenplan.`;
  const kopf = kopfAlt.endsWith(ALTER_SATZ) ? `${kopfAlt.slice(0, -ALTER_SATZ.length)}${satz}` : `${kopfAlt}${satz}`;
  const ziel = antwort.ziel;
  const zeilen = [
    { text: `Prüfung wie im Fachbildschirm: ${ergebnis}`, ziel },
    ...r.gruende.map((g) => ({ text: `Grund: ${g}` })),
    { text: r.erlaubt ? "Freigegeben heißt nicht ausgeführt: du startest den Schritt im Wochenplan selbst." : "Nichts wird umgangen: im Wochenplan entscheidet eine Person.", ziel },
  ];
  return { ...antwort, kopf, zeilen: [...(Array.isArray(antwort.zeilen) ? antwort.zeilen : []), ...zeilen], anwendung: r };
}
