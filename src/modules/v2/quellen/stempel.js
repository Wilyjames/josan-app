// ============================================================
//  V2 · QUELLEN · stempel.js (plan 1217, fenêtre QUELLEN, lots R3 + E4, LISTE-RESTE-V2-1218 §A/§B) — LE TAMPON PAR ÉLÉMENT.
//  Clé concept:v2_quellen_1218, livrée AUS. Le module est PUR (aucune horloge : `jetzt` est passé) ; seul l'écran
//  (QuellStempel.jsx) lit la clé. AUS : le composant ne rend rien, l'app est identique à l'octet.
//  Ce qui existait déjà et n'est PAS refait :
//   · les 6 états d'une source (concept ch. 13.3) : zeit/zeitachse.js `quelleBewerten` — réutilisé tel quel ;
//   · « Stand TT.MM. hh:mm », S−1 / S+1 du bandeau des sources : anschluss/quellenZeit.js (`uhrText`, `nachbarWochen`) ;
//   · « Neu lesen » du bandeau : anschluss/QuellenBand.jsx (le tampon ne relit rien lui-même : l'hôte passe son geste).
//  Ce que ce module AJOUTE : le même vocabulaire porté par CHAQUE élément (« Stand hh:mm · Quelle » + un des 6 états),
//  pour les écrans V2 et pour le Planspiel (état « gelesen / nicht gelesen / fehler » des intérieurs → 6 états).
//  Paie : une source de paie n'est JAMAIS ouverte ni lue ; son tampon dit toujours « nicht gelesen », sans heure.
//  Rien n'est inventé : sans heure → « Stand nicht gemessen » ; sans source → « Quelle nicht angegeben · nicht gelesen ».
// ============================================================
import { quelleBewerten } from "../zeit/zeitachse.js";
import { berlinTeile } from "../kern/index.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { nachbarWochen } from "../anschluss/quellenZeit.js";

export const V2_QUELLEN_SCHALTER = "concept:v2_quellen_1218";
export const v2QuellenAn = () => { try { return schalterAn(V2_QUELLEN_SCHALTER) === true; } catch { return false; } };

/** Les 6 états (ch. 13.3), du plus fiable au moins sûr pour une conclusion. */
export const ZUSTAENDE = Object.freeze(["gelesen", "teilweise", "veraltet", "nicht gelesen", "widerspruch", "nicht erlaubt"]);
const RANG = Object.freeze(Object.fromEntries(ZUSTAENDE.map((z, i) => [z, i])));
/** Les états où relire a un sens (le bouton « Neu lesen » n'est proposé que là). */
const NEU_LESEN = new Set(["nicht gelesen", "teilweise", "veraltet"]);

/** Une source de paie (nom) : jamais ouverte, jamais lue. */
const LOHN = /lohn|gehalt|verg(ue|ü)tung|stundensatz|zuschl(ae|ä)ge|lohnkosten|entgelt|abrechnung/i;
export const istLohnQuelle = (name) => LOHN.test(String(name == null ? "" : name));

const txt = (v) => (v == null ? "" : String(v).trim());
const zwei = (n) => String(n).padStart(2, "0");

/**
 * La date de lecture. Même jour (Berlin) que `jetzt` → « Stand hh:mm » ; autre jour ou `jetzt` inconnu →
 * « Stand TT.MM. hh:mm » ; aucune heure → « Stand nicht gemessen ».
 */
export function standText(um, jetzt = null) {
  if (!Number.isInteger(um)) return "Stand nicht gemessen";
  const t = berlinTeile(um);
  const uhr = `${zwei(t.stunde)}:${zwei(t.minute)}`;
  if (Number.isInteger(jetzt) && berlinTeile(jetzt).tag === t.tag) return `Stand ${uhr}`;
  const [, m, d] = t.tag.split("-");
  return `Stand ${d}.${m}. ${uhr}`;
}

/**
 * Le tampon d'UNE source.
 * @param q { quelle, gelesen, um?: minute de lecture, vollstaendig?, zeilen?, maxAlter?: minutes, widerspruch?, erlaubt? }
 * @param o { jetzt?: minute }
 * @returns { quelle, zustand, schluss, verhalten, um, text, neuLesen, lohn }
 */
export function quellStempel(q = {}, { jetzt = null } = {}) {
  const quelle = txt(q && q.quelle);
  if (!quelle) {
    return { quelle: "", zustand: "nicht gelesen", schluss: "Kein Schluss über den Rest möglich", verhalten: "Quelle angeben",
      um: null, text: "Stand nicht gemessen · Quelle nicht angegeben · nicht gelesen", neuLesen: false, lohn: false };
  }
  if (istLohnQuelle(quelle)) {
    return { quelle, zustand: "nicht gelesen", schluss: "Lohn wird nie geöffnet", verhalten: "nichts zeigen",
      um: null, text: `${quelle} · nicht gelesen`, neuLesen: false, lohn: true };
  }
  const um = Number.isInteger(q.um) ? q.um : null;
  const b = quelleBewerten({ name: quelle, erlaubt: q.erlaubt, gelesen: q.gelesen === true, vollstaendig: q.vollstaendig,
    zeilen: q.zeilen, stand: um, maxAlter: Number.isInteger(q.maxAlter) ? q.maxAlter : undefined, widerspruch: q.widerspruch === true },
  Number.isInteger(jetzt) ? jetzt : um);
  if (b.zustand === "nicht erlaubt") {
    return { quelle, zustand: b.zustand, schluss: b.schluss, verhalten: b.verhalten, um: null, text: `${quelle} · nicht erlaubt`, neuLesen: false, lohn: false };
  }
  const zusatz = b.zustand === "gelesen" ? "" : ` · ${b.zustand}`;
  return { quelle, zustand: b.zustand, schluss: b.schluss, verhalten: b.verhalten, um,
    text: `${standText(um, jetzt)} · ${quelle}${zusatz}`, neuLesen: NEU_LESEN.has(b.zustand), lohn: false };
}

/**
 * Le tampon d'un ÉLÉMENT qui dépend de plusieurs sources : l'état le moins sûr l'emporte (une conclusion ne vaut pas
 * mieux que sa source la plus faible), l'heure est la lecture la plus ANCIENNE parmi les sources datées.
 */
export function stempelVereinen(stempel = [], { jetzt = null } = {}) {
  const l = (Array.isArray(stempel) ? stempel : []).filter(Boolean);
  if (!l.length) return quellStempel({}, { jetzt });
  if (l.length === 1) return l[0];
  const schlimm = l.reduce((a, b) => (RANG[b.zustand] > RANG[a.zustand] ? b : a));
  const um = l.map((s) => s.um).filter(Number.isInteger);
  const t = um.length ? Math.min(...um) : null;
  const namen = l.map((s) => s.quelle || "Quelle nicht angegeben").join(" + ");
  const text = schlimm.zustand === "nicht erlaubt" ? `${namen} · nicht erlaubt`
    : `${standText(t, jetzt)} · ${namen}${schlimm.zustand === "gelesen" ? "" : ` · ${schlimm.zustand}`}`;
  return { quelle: namen, zustand: schlimm.zustand, schluss: schlimm.schluss, verhalten: schlimm.verhalten,
    um: schlimm.zustand === "nicht erlaubt" ? null : t, text, neuLesen: l.some((s) => s.neuLesen), lohn: l.some((s) => s.lohn) };
}

/**
 * Pose le tampon sur chaque élément (sans le modifier : copie). Un élément nomme sa source par `quelle` (texte) ou
 * `quellen` (liste). `lesungen` = { [quelle]: { gelesen, um, vollstaendig, zeilen, maxAlter, widerspruch, erlaubt } }.
 * Une source absente de `lesungen` est « nicht gelesen » (jamais supposée lue).
 */
export function elementeStempeln(elemente = [], lesungen = {}, { jetzt = null } = {}) {
  const lese = lesungen && typeof lesungen === "object" ? lesungen : {};
  return (Array.isArray(elemente) ? elemente : []).map((e) => {
    const namen = Array.isArray(e && e.quellen) ? e.quellen.map(txt).filter(Boolean) : txt(e && e.quelle) ? [txt(e.quelle)] : [];
    const s = namen.map((n) => quellStempel({ ...(lese[n] || { gelesen: false }), quelle: n }, { jetzt }));
    return { ...e, stempel: stempelVereinen(s, { jetzt }) };
  });
}

/**
 * Le Planspiel (intérieurs, `stand.quellen` de lesen/innen/_innen.js, NON importé ici) : chaque source y vaut
 * "gelesen" | "nicht gelesen" | "fehler" (+ "verweigert" / "nicht erlaubt" toléré). → les mêmes 6 états.
 * `zeiten` = { [quelle]: minute de lecture } (fourni par l'hôte) ; « fehler » = lecture tentée et échouée = « nicht gelesen ».
 * @returns { [quelle]: tampon }
 */
export function stempelAusInnen(stand, { zeiten = {}, jetzt = null, vollstaendig = {} } = {}) {
  const q = stand && stand.quellen && typeof stand.quellen === "object" ? stand.quellen : {};
  const r = {};
  for (const name of Object.keys(q).sort()) {
    const v = txt(q[name]);
    const erlaubt = !(v === "verweigert" || v === "nicht erlaubt");
    r[name] = quellStempel({ quelle: name, gelesen: v === "gelesen", erlaubt, um: Number.isInteger(zeiten[name]) ? zeiten[name] : null,
      vollstaendig: vollstaendig[name] === false ? false : undefined }, { jetzt });
  }
  return r;
}

/** S−1 / S+1 : la semaine d'avant et celle d'après la semaine `von` (lundi ISO), lues ou non (anschluss/quellenZeit.js). */
export function nachbarText(weeks, von) {
  const w = nachbarWochen(weeks, von);
  if (!w) return null;
  const kurz = (iso) => { const [, m, d] = iso.split("-"); return `${d}.${m}.`; };
  const eine = (x, wort) => `${wort} ${kurz(x.von)}–${kurz(x.bis)}: ${x.gelesen ? "gelesen" : "nicht gelesen"}`;
  return { ...w, text: `${eine(w.vorwoche, "S−1")} · ${eine(w.folgewoche, "S+1")}` };
}
