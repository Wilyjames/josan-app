// ============================================================
//  EXT Domänen E (29.10.2026, K3-DOMAENEN, #20 6492572997 Punkt 2) —
//  SCHREIBEN JE EINTRAG : aus dem Wert, den der Browser bei Version v
//  GELESEN hat, und dem, den er jetzt schreiben will, die Änderungen je
//  Eintrag für `kv_eintraege_setzen` (Migration 20261031070100).
//  Muster : docs/MUSTER-CAS-JE-EINTRAG.md (K3-D2).
//
//  Die Spezifikation ist dieselbe wie kv_eintrag_spec (Server) und
//  kvLeseQuellen.js (Lesen). `demo:` bleibt beim heutigen Weg.
//  Rückgabe null = nicht je Eintrag ausdrückbar → der heutige Weg (der
//  ganze Wert). Sonst { aenderungen, text } : `text` ist der Text, den der
//  Server daraus baut, wenn die Basis in kompakter Form vorlag (sonst null) ;
//  ist er nicht genau der gesendete Wert, liest der Browser danach neu.
// ============================================================

const SPEC = [
  { re: /^state:dossiers$/, domaene: "dossiers", teile: [{ teil: "", pfad: null, form: "liste" }] },
  { re: /^plan:praesenz:.+$/, domaene: "praesenz", teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { re: /^state:lohnsaetze$/, domaene: "lohnsaetze", teile: [
    { teil: "loehne", pfad: "loehne", form: "objekt" },
    { teil: "funktionsZusaetze", pfad: "funktionsZusaetze", form: "wert" },
    { teil: "zuschlaege", pfad: "zuschlaege", form: "wert" },
    { teil: "vma", pfad: "vma", form: "wert" },
  ] },
];
export const EINTRAEGE_MAX = 200;

export function eintragSpec(key) {
  const s = SPEC.find((x) => x.re.test(String(key || "")));
  return s ? { domaene: s.domaene, teile: s.teile } : null;
}

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const t = (x) => JSON.stringify(x);

// [[id, text]] einer Liste (id eindeutig) bzw. eines Objekts ; null = nicht ausdrückbar
// K1-UMZUG-U1 KERN v2b (D9 a) : l'id d'une entrée selon le champ du TEIL — `id` (défaut),
// un autre champ ("nummer"), ou plusieurs (["a","b"], joints par "|", comme kv_zeilen_eid).
const idWert = (x) => (typeof x === "string" ? x : typeof x === "number" && Number.isSafeInteger(x) ? String(x) : null);   // v2e (LOW) : 1e21, 1e-7, 1.5 → pas exprimable (le serveur écrirait le nombre autrement) → le chemin d'aujourd'hui
export function eintragIdNach(e, idFeld) {
  if (!istObjekt(e)) return "";
  if (Array.isArray(idFeld)) {
    const teile = idFeld.map((f) => idWert(e[f]));
    return teile.every((x) => x != null) ? teile.join("|") : "";
  }
  return idWert(e[idFeld || "id"]) || "";
}
function paareListe(l, idFeld) {
  if (!Array.isArray(l)) return null;
  const ids = new Set();
  const p = [];
  for (const e of l) {
    // K1-UMZUG-U1 KERN v2 (D5 f) : une id NOMBRE est une id (clé = son texte, l'entrée reste telle quelle)
    const id = eintragIdNach(e, idFeld);
    if (!id || ids.has(id)) return null;
    ids.add(id); p.push([id, e]);
  }
  return p;
}
const paareObjekt = (o) => (istObjekt(o) ? Object.keys(o).map((k) => [k, o[k]]) : null);

// die Änderungen eines Teils + der Text, den der Server baut (wie kv_eintrag_text)
function teilAendern(teil, form, b, n, aus, idFeld) {
  const pb = form === "liste" ? paareListe(b, idFeld) : paareObjekt(b);
  const pn = form === "liste" ? paareListe(n, idFeld) : paareObjekt(n);
  if (!pb || !pn) return null;
  const mb = new Map(pb), mn = new Map(pn);
  const texte = pb.map(([id, w]) => [id, t(w)]);
  for (const [id, w] of pb) if (!mn.has(id)) {
    aus.push({ teil, id, alt: w, neu: null });
    texte.splice(texte.findIndex(([k]) => k === id), 1);
  }
  for (const [id, w] of pn) {
    if (!mb.has(id)) { aus.push({ teil, id, alt: null, neu: t(w) }); texte.push([id, t(w)]); }
    else if (t(mb.get(id)) !== t(w)) { aus.push({ teil, id, alt: mb.get(id), neu: t(w) }); texte.find(([k]) => k === id)[1] = t(w); }
  }
  return form === "liste" ? "[" + texte.map(([, x]) => x).join(",") + "]"
    : "{" + texte.map(([k, x]) => t(k) + ":" + x).join(",") + "}";
}

export function eintragAenderungen(key, basisText, neuText) {
  return eintragAenderungenNachSpec(eintragSpec(key), basisText, neuText);
}

/** K1-UMZUG-U1 · KERN (31.10.2026) : dieselbe Rechnung für eine Spezifikation,
 *  die nicht in SPEC steht (Anmeldung einer Domäne bei lib/schreibZeile.js). */
export function eintragAenderungenNachSpec(spec, basisText, neuText) {
  if (!spec || typeof basisText !== "string" || typeof neuText !== "string") return null;
  let b, n;
  try { b = JSON.parse(basisText); n = JSON.parse(neuText); } catch { return null; }
  const aus = [];
  let text;
  const wurzel = spec.teile[0];
  if (wurzel.pfad === null) {
    text = teilAendern(wurzel.teil, wurzel.form, b, n, aus, wurzel.id);
    if (text === null) return null;
  } else {
    // Wurzel-Objekt mit Teilen : alles außerhalb der Teile muss gleich bleiben
    if (!istObjekt(b) || !istObjekt(n)) return null;
    const pfade = new Set(spec.teile.map((s) => s.pfad));
    const rest = (o) => t(Object.keys(o).filter((k) => !pfade.has(k)).map((k) => [k, o[k]]));
    if (rest(b) !== rest(n)) return null;
    const wurzelTexte = Object.keys(b).map((k) => [k, t(b[k])]);
    const setze = (k, x) => {
      const i = wurzelTexte.findIndex(([kk]) => kk === k);
      if (x === null) { if (i >= 0) wurzelTexte.splice(i, 1); } else if (i >= 0) wurzelTexte[i][1] = x; else wurzelTexte.push([k, x]);
    };
    for (const s of spec.teile) {
      const hatB = Object.prototype.hasOwnProperty.call(b, s.pfad), hatN = Object.prototype.hasOwnProperty.call(n, s.pfad);
      if (s.form === "wert") {
        if (hatB === hatN && (!hatB || t(b[s.pfad]) === t(n[s.pfad]))) continue;
        aus.push({ teil: s.teil, alt: hatB ? b[s.pfad] : null, neu: hatN ? t(n[s.pfad]) : null });
        setze(s.pfad, hatN ? t(n[s.pfad]) : null);
      } else {
        if (!hatN && hatB) return null;   // ein ganzer Objekt-Teil verschwindet : nicht je Eintrag
        if (!hatN) continue;
        const vorher = aus.length;
        const x = teilAendern(s.teil, s.form, hatB ? b[s.pfad] : s.form === "liste" ? [] : {}, n[s.pfad], aus, s.id);   // v2e (LOW) : un teil liste absent = liste vide
        if (x === null) return null;
        if (aus.length > vorher) setze(s.pfad, x);
      }
    }
    text = "{" + wurzelTexte.map(([k, x]) => t(k) + ":" + x).join(",") + "}";
  }
  if (!aus.length || aus.length > EINTRAEGE_MAX) return null;
  // der Server baut aus dem Text der Basis ; nur bei kompakter Basis ist `text` vorhersagbar
  return { aenderungen: aus, text: t(b) === basisText ? text : null };
}

// K1-UMZUG-U1 KERN v2e (Write-Skew) : le contenu d'UNE entrée (teil, id) dans un texte de base — pour une
// ligne de contrôle `pruefen` (CAS sans écriture). null = l'entrée n'existe pas ; undefined = pas exprimable.
export function eintragAltNachSpec(spec, basisText, teil, id) {
  if (!spec || typeof basisText !== "string") return undefined;
  let b;
  try { b = JSON.parse(basisText); } catch { return undefined; }
  const s = spec.teile.find((x) => (x.teil || "") === (teil || ""));
  if (!s) return undefined;
  const sub = s.pfad === null ? b : istObjekt(b) ? b[s.pfad] : undefined;
  if (s.form === "wert") return sub === undefined ? null : sub;
  const paare = s.form === "liste" ? paareListe(sub === undefined ? [] : sub, s.id) : paareObjekt(sub === undefined ? {} : sub);
  if (!paare) return undefined;
  const f = paare.find(([k]) => k === String(id));
  return f ? f[1] : null;
}

// K1-UMZUG-U1 KERN v2f (R13 B1 × U2 Befund 5) : LE CONTRAT `basis` D'UNE PORTE. Quand un déclencheur a
// réécrit, la base suivante est la base de la geste (`jText` : d'où elle est partie) où SEULES les lignes qu'elle a changées
// (`aenderungen`) prennent leur texte STOCKÉ (`kText`). Jamais les lignes étrangères du texte stocké
// (projection de champs, r32_feldprojektion_*) : elles ne viennent pas de la valeur de la geste, et la
// geste suivante du même état React les remettrait ou les effacerait en silence (P3). null = pas exprimable.
export function basisMitGespeichert(spec, jText, kText, aenderungen) {
  if (!spec || typeof jText !== "string" || typeof kText !== "string" || !Array.isArray(aenderungen)) return null;
  let j, k;
  try { j = JSON.parse(jText); k = JSON.parse(kText); } catch { return null; }
  const hat = (o, x) => istObjekt(o) && Object.prototype.hasOwnProperty.call(o, x);
  for (const a of aenderungen) {
    const s = spec.teile.find((x) => (x.teil || "") === (a.teil || ""));
    if (!s) return null;
    if (s.form === "wert") {
      if (s.pfad === null) { j = k; continue; }
      if (!istObjekt(j)) return null;
      if (hat(k, s.pfad)) j[s.pfad] = k[s.pfad]; else delete j[s.pfad];
      continue;
    }
    let jSub = s.pfad === null ? j : hat(j, s.pfad) ? j[s.pfad] : undefined;
    const kSub = s.pfad === null ? k : hat(k, s.pfad) ? k[s.pfad] : undefined;
    if (jSub === undefined) { if (!istObjekt(j)) return null; jSub = s.form === "liste" ? [] : {}; j[s.pfad] = jSub; }
    const id = String(a.id);
    if (s.form === "liste") {
      if (!Array.isArray(jSub)) return null;
      const kw = Array.isArray(kSub) ? kSub.find((e) => eintragIdNach(e, s.id) === id) : undefined;
      const i = jSub.findIndex((e) => eintragIdNach(e, s.id) === id);
      if (kw !== undefined) { if (i >= 0) jSub[i] = kw; else jSub.push(kw); } else if (i >= 0) jSub.splice(i, 1);
    } else {
      if (!istObjekt(jSub)) return null;
      if (hat(kSub, id)) jSub[id] = kSub[id]; else delete jSub[id];
    }
  }
  return JSON.stringify(j);
}
