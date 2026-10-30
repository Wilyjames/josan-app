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
  // K3-KOLL-REST (30.10.2026, #20 6521834160 Punkt 4) : dieselbe Tür, Migration 20261031099650
  { re: /^state:material$/, domaene: "material", teile: [
    ...["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "audit"].map((p) => ({ teil: p, pfad: p, form: "liste" })),
    ...["vorschlagEntscheidungen", "qrEinzelKategorien", "geloeschteStammdaten"].map((p) => ({ teil: p, pfad: p, form: "wert" })),
  ] },
  { re: /^state:fuelreq$/, domaene: "kraftstoff", teile: [
    ...["anfragen", "transaktionen", "belege", "bewegungen"].map((p) => ({ teil: p, pfad: p, form: "liste" })),
    { teil: "konten", pfad: "konten", form: "objekt" },
    ...["chats", "rueckzahlungen", "lohnabzuege", "belegverluste"].map((p) => ({ teil: p, pfad: p, form: "liste" })),
    ...["verbrauchRegeln", "doppelFreigaben", "doppelVersuche"].map((p) => ({ teil: p, pfad: p, form: "wert" })),
  ] },
  { re: /^state:unterkunft$/, domaene: "unterkunft", teile: [{ teil: "unterkuenfte", pfad: "unterkuenfte", form: "liste" }] },
  { re: /^state:unterkunft_vertraege$/, domaene: "unterkunft", teile: [{ teil: "vertraege", pfad: "vertraege", form: "liste" }] },
  { re: /^state:unterkunft_zahlungen$/, domaene: "unterkunft", teile: [{ teil: "zahlungen", pfad: "zahlungen", form: "liste" }] },
  { re: /^state:unterkunft_zuordnungen$/, domaene: "unterkunft", teile: [{ teil: "zuordnungen", pfad: "zuordnungen", form: "liste" }] },
  { re: /^state:conf2$/, domaene: "bestaetigung", teile: [{ teil: "", pfad: null, form: "objekt" }] },
  { re: /^state:ln$/, domaene: "ln", teile: [{ teil: "", pfad: null, form: "objekt" }] },
];
export const EINTRAEGE_MAX = 200;

export function eintragSpec(key) {
  const s = SPEC.find((x) => x.re.test(String(key || "")));
  return s ? { domaene: s.domaene, teile: s.teile } : null;
}

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const t = (x) => JSON.stringify(x);

// [[id, text]] einer Liste (id eindeutig) bzw. eines Objekts ; null = nicht ausdrückbar
function paareListe(l) {
  if (!Array.isArray(l)) return null;
  const ids = new Set();
  const p = [];
  for (const e of l) {
    if (!istObjekt(e) || typeof e.id !== "string" || !e.id || ids.has(e.id)) return null;
    ids.add(e.id); p.push([e.id, e]);
  }
  return p;
}
const paareObjekt = (o) => (istObjekt(o) ? Object.keys(o).map((k) => [k, o[k]]) : null);

// die Änderungen eines Teils + der Text, den der Server baut (wie kv_eintrag_text)
function teilAendern(teil, form, b, n, aus) {
  const pb = form === "liste" ? paareListe(b) : paareObjekt(b);
  const pn = form === "liste" ? paareListe(n) : paareObjekt(n);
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
  const spec = eintragSpec(key);
  if (!spec || typeof basisText !== "string" || typeof neuText !== "string") return null;
  let b, n;
  try { b = JSON.parse(basisText); n = JSON.parse(neuText); } catch { return null; }
  const aus = [];
  let text;
  const wurzel = spec.teile[0];
  if (wurzel.pfad === null) {
    text = teilAendern(wurzel.teil, wurzel.form, b, n, aus);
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
        const x = teilAendern(s.teil, s.form, hatB ? b[s.pfad] : {}, n[s.pfad], aus);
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
