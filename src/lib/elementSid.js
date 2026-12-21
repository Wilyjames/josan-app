// ============================================================
//  LOT C (11.11.2026) — DIE STABILE KENNUNG EINES LISTEN-ELEMENTS : `sid`.
//
//  Viele Listen der App erkennen ein Element an seiner STELLE (Index) oder an
//  einer Kennung, die der Client ausrechnet (höchste + 1, Länge + 1,
//  Date.now()). Zwei Geräte, die gleichzeitig ein Element anlegen, rechnen
//  dieselbe Kennung aus : beim Zusammenführen (Warteschlange offline,
//  lib/storage.js `dreiWege` / `zeilenVereinigen`) gilt das als EIN Element,
//  und eines der beiden geht verloren.
//
//  `sid` wird EINMAL bei der Geburt gesetzt (uuid) und ändert sich nie.
//   · Zusammenführen, Ändern und logisches Entfernen gehen über `sid` ;
//   · ein Element OHNE `sid` (alles, was vor diesem Los gespeichert wurde, und
//     alles, was ein älterer Client schreibt) wird wie bisher über seine alte
//     Kennung (`id`) gefunden — gespeicherte Daten werden NICHT umgeschrieben ;
//   · das Präfix `e1-` trennt diese Kennung von der Schicht-Kennung
//     (`s1-` / `s0-`, lib/schichtId.js), die an vielen Elementen ebenfalls im
//     Feld `sid` steht (Material-Bewegungen, Zeitbefunde) : NUR ein `sid` mit
//     `e1-` ist die Kennung des Elements selbst.
//
//  Diese Datei importiert NICHTS : lib/storage.js liest sie.
// ============================================================

export const ELEMENT_SID_PRAEFIX = "e1-";

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

let lauf = 0;
function uuid() {
  try {
    if (typeof crypto !== "undefined" && crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch { /* kein WebCrypto : der Ersatz darunter */ }
  // Ersatz ohne WebCrypto (alte WebView, Bank ohne crypto) : Zeit + Zähler + Zufall
  lauf = (lauf + 1) % 0xffffff;
  const z = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  return `${Date.now().toString(36)}-${lauf.toString(36)}-${z()}${z()}`;
}

/** Eine NEUE Kennung, an nichts gebunden. Einmal bei der Geburt. */
export const neueElementSid = () => ELEMENT_SID_PRAEFIX + uuid();

/** Ist das die Kennung eines Elements (und nicht die einer Schicht) ? */
export const istElementSid = (s) => typeof s === "string" && s.startsWith(ELEMENT_SID_PRAEFIX) && s.length > ELEMENT_SID_PRAEFIX.length;

/** Die `sid` des Elements, oder "" (altes Element, Schicht-sid, kein Objekt). */
export const elementSidVon = (e) => (istObjekt(e) && istElementSid(e.sid) ? e.sid : "");

/** Das Element mit seiner `sid` : eine vorhandene bleibt (nie zweimal geboren). */
export function mitElementSid(e) {
  if (!istObjekt(e) || elementSidVon(e)) return e;
  return { ...e, sid: neueElementSid() };
}

/** Eine technische Kennung, die zwei Geräte nicht gleich ausrechnen können.
 *  `praefix` bleibt lesbar (« h », « admin-reset- ») ; der Zeitstempel hält die
 *  Reihenfolge der Geburt, wie die alten Kennungen. */
export function neueTechnischeId(praefix = "") {
  lauf = (lauf + 1) % 0xffffff;
  return String(praefix) + Date.now() + "-" + lauf.toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, "0");
}

// die alte Kennung, genau wie lib/storage.js sie vor diesem Los las
const alteKennung = (x) => (istObjekt(x) ? (x.id ?? x.sid ?? x.tag ?? null) : null);

/** Die Kennung EINES Elements, ohne Blick auf andere Listen : `sid`, sonst die alte. */
export const elementKennung = (e) => (istObjekt(e) ? (elementSidVon(e) || alteKennung(e)) : null);

/**
 * Die Kennungs-Funktion für das Zusammenführen MEHRERER Fassungen derselben
 * Liste (Basis, meine, Server).
 *  · Element mit `sid` → seine `sid` ;
 *  · Element ohne `sid` → seine alte Kennung (wie bisher) ;
 *  · RÜCKFALL : steht dieselbe `id` in EINER der Fassungen ohne `sid` (ein
 *    älterer Client hat das Element neu geschrieben und die `sid` verloren),
 *    dann gilt für diese `id` überall die alte Kennung — aber nur, wenn die
 *    Fassung nicht zwei `sid`-Elemente mit dieser `id` trägt (sonst fielen
 *    zwei verschiedene Elemente auf einen Schlüssel).
 */
export function elementSchluessel(...listen) {
  const nackt = new Set();
  for (const l of listen) {
    if (!Array.isArray(l)) continue;
    for (const e of l) if (istObjekt(e) && !elementSidVon(e) && e.id != null) nackt.add(String(e.id));
  }
  const fest = new WeakMap();
  if (nackt.size) {
    for (const l of listen) {
      if (!Array.isArray(l)) continue;
      const zahl = new Map();
      for (const e of l) if (elementSidVon(e) && e.id != null) zahl.set(String(e.id), (zahl.get(String(e.id)) || 0) + 1);
      for (const e of l) {
        if (!elementSidVon(e) || e.id == null) continue;
        const id = String(e.id);
        if (nackt.has(id) && zahl.get(id) === 1) fest.set(e, e.id);
      }
    }
  }
  return (e) => (istObjekt(e) ? (fest.has(e) ? fest.get(e) : elementKennung(e)) : null);
}

/** Meint `ref` dieses Element ? `ref` ist ein Element, eine `sid` oder eine alte
 *  Kennung. Tragen BEIDE eine `sid`, entscheidet sie allein (zwei Geburten mit
 *  derselben ausgerechneten `id` sind zwei Elemente) ; sonst die alte Kennung. */
export function gleichesElement(e, ref) {
  if (!istObjekt(e) || ref == null) return false;
  const eigene = elementSidVon(e);
  if (istObjekt(ref)) {
    const andere = elementSidVon(ref);
    if (eigene && andere) return eigene === andere;
    return e.id != null && ref.id != null && String(e.id) === String(ref.id);
  }
  if (istElementSid(ref)) return eigene === ref;
  return e.id != null && String(e.id) === String(ref);
}

/** Der Index des gemeinten Elements, oder -1. Eine `sid` wird ZUERST gesucht ;
 *  die alte Kennung nur, wenn kein Element die `sid` trägt (Rückfall). */
export function elementIndex(liste, ref) {
  if (!Array.isArray(liste) || ref == null) return -1;
  const sid = istObjekt(ref) ? elementSidVon(ref) : istElementSid(ref) ? ref : "";
  if (sid) {
    const i = liste.findIndex((e) => elementSidVon(e) === sid);
    if (i >= 0 || !istObjekt(ref)) return i;
  }
  const id = istObjekt(ref) ? ref.id : ref;
  if (id == null || istElementSid(id)) return -1;
  // ein Element, das SELBST eine andere `sid` trägt, ist nicht gemeint, wenn `ref` eine hat
  return liste.findIndex((e) => istObjekt(e) && e.id != null && String(e.id) === String(id) && !(sid && elementSidVon(e)));
}

export const elementFinden = (liste, ref) => { const i = elementIndex(liste, ref); return i >= 0 ? liste[i] : null; };

/** Eine neue Liste, in der das gemeinte Element ersetzt ist (`neu` : Element
 *  oder Funktion alt → neu). Die `sid` des Elements bleibt IMMER die alte. Kein
 *  Treffer : dieselbe Liste. */
export function elementErsetzen(liste, ref, neu) {
  const i = elementIndex(liste, ref);
  if (i < 0) return liste;
  const alt = liste[i];
  const n = typeof neu === "function" ? neu(alt) : neu;
  const sid = elementSidVon(alt);
  const kopie = liste.slice();
  kopie[i] = sid && istObjekt(n) && n.sid !== sid ? { ...n, sid } : n;
  return kopie;
}

/** Logisch entfernen : das Element BLEIBT in der Liste und trägt die Marke
 *  (`geloeschtAm`, `geloeschtVon`) — eine Entfernung, die ein anderes Gerät
 *  nicht gesehen hat, kommt so beim Zusammenführen nicht als Geburt zurück. */
export function elementLogischEntfernen(liste, ref, { am = null, von = null } = {}) {
  return elementErsetzen(liste, ref, (alt) => ({ ...alt, geloeschtAm: am || new Date().toISOString(), ...(von ? { geloeschtVon: von } : {}) }));
}

export const istLogischEntfernt = (e) => istObjekt(e) && !!e.geloeschtAm;

/**
 * Nach dem Zusammenführen : zwei VERSCHIEDENE Elemente (zwei `sid`) mit
 * DERSELBEN ausgerechneten `id`. Alles, was sonst in der App über `id` sucht,
 * braucht sie eindeutig. Das Element, das der Server noch NICHT trägt (die
 * wartende Geburt dieses Geräts), bekommt eine abgeleitete, feste `id`
 * (`<id>~<8 Zeichen seiner sid>`) ; was schon gespeichert ist, bleibt wie es
 * ist. Ohne `sid` (alte Elemente) wird nichts angefasst.
 * `aufServer(e)` : trägt der Server dieses Element schon ?
 */
export function idsEntkollidieren(liste, aufServer = () => false) {
  if (!Array.isArray(liste) || liste.length < 2) return liste;
  const gruppen = new Map();
  for (const e of liste) {
    if (!istObjekt(e) || e.id == null) continue;
    const id = String(e.id);
    if (!gruppen.has(id)) gruppen.set(id, []);
    gruppen.get(id).push(e);
  }
  let neu = null;
  const belegt = new Set(gruppen.keys());
  for (const [id, g] of gruppen) {
    if (g.length < 2) continue;
    // wer die `id` behält : das erste Element, das der Server trägt, sonst das erste überhaupt
    const bleibt = g.find((e) => aufServer(e)) || g[0];
    for (const e of g) {
      if (e === bleibt) continue;
      const sid = elementSidVon(e);
      if (!sid || aufServer(e)) continue;   // alt oder schon gespeichert : nicht anfassen
      const kern = sid.slice(ELEMENT_SID_PRAEFIX.length).replace(/-/g, "");
      let n = 8, frei = `${id}~${kern.slice(0, n)}`;
      while (belegt.has(frei) && n < kern.length) { n += 4; frei = `${id}~${kern.slice(0, n)}`; }
      belegt.add(frei);
      if (!neu) neu = new Map();
      neu.set(e, { ...e, id: frei });
    }
  }
  return neu ? liste.map((e) => (neu.has(e) ? neu.get(e) : e)) : liste;
}
