// ============================================================
//  H2-bis · 6 (06.11.2026) — DIAGNOSE « Warteschlange & Papierkorb ».
//  Ce que la file locale retient pour le compte connecté, lu sur le disque
//  de l'appareil, dans ses cinq dépôts :
//    ausstand:schreiben       la file (une entrée par clé)
//    ausstand:papierkorb      ce qui a été mis de côté (liste par clé)
//    ausstand:fremd           ce qui est garé pour un compte (case du compte connecté)
//    ausstand:ueberschrieben  ce qu'une fusion automatique a laissé de côté
//    ausstand:spur-offen      les traces de fusion pas encore écrites au Verlauf
//  Pour chaque clé : ts, motif, taille. JAMAIS la valeur — ni à l'écran ni
//  dans l'export. Le rejeu d'une entrée du Papierkorb passe par
//  ausstandWiederherstellen → ausstandSenden (le chemin de l'écran normal).
//  Lecture seule ; aucune écriture hors de ce rejeu.
//  Banc : src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js
// ============================================================

export const QUELLEN = ["ausstand:schreiben", "ausstand:papierkorb", "ausstand:fremd", "ausstand:ueberschrieben", "ausstand:spur-offen"];

function lies(lesen, leer) {   // `lesen` rend le texte d'une clé LITTÉRALE (le contrôle des clés calculées suit le code)
  try { const v = lesen(); const o = v ? JSON.parse(v) : leer; return o && typeof o === "object" ? o : leer; } catch { return leer; }
}
const zahl = (x) => (Number.isFinite(x) ? x : null);
const groesse = (json) => (typeof json === "string" ? json.length : null);
const meins = (e, konto) => !e || !e.konto || !konto || e.konto === konto;
const motiv = (...t) => t.filter((x) => typeof x === "string" && x).join(" / ") || null;
const liste = (x) => (Array.isArray(x) ? x : x ? [x] : []).filter((e) => e && typeof e === "object");

/** Les lignes du compte `konto` (null = aucun compte connu : tout ce qui ne porte pas de compte). */
export function warteschlangeBild(platte, konto) {
  const zeilen = [];
  const file = lies(() => platte.getItem("ausstand:schreiben"), {});
  for (const key of Object.keys(file)) {
    const e = file[key]; if (!e || typeof e !== "object" || !meins(e, konto)) continue;
    zeilen.push({ quelle: "ausstand:schreiben", key, ts: zahl(e.ts), grund: motiv(e.grund || "netz", e.geparkt && e.geparkt.ursache), groesse: groesse(e.json) });
  }
  const korb = lies(() => platte.getItem("ausstand:papierkorb"), {});
  for (const key of Object.keys(korb)) {
    const l = liste(korb[key]);
    l.forEach((e, i) => {
      if (!meins(e, konto)) return;
      // ausstandWiederherstellen(key) rétablit la DERNIÈRE entrée de la clé : le bouton n'est que sur elle
      zeilen.push({ quelle: "ausstand:papierkorb", key, ts: zahl(e.ts), am: zahl(e.verworfenAm), grund: motiv(e.verworfenGrund, !e.verworfenGrund && e.grund, e.geparkt && ("geparkt: " + (e.geparkt.ursache || "?"))), groesse: groesse(e.json), wiederherstellbar: i === l.length - 1 });
    });
  }
  const fremd = lies(() => platte.getItem("ausstand:fremd"), {});
  const fach = konto && fremd[konto] && typeof fremd[konto] === "object" ? fremd[konto] : {};
  for (const key of Object.keys(fach)) {
    const e = fach[key]; if (!e || typeof e !== "object") continue;
    zeilen.push({ quelle: "ausstand:fremd", key, ts: zahl(e.ts), grund: motiv(e.grund || "netz"), groesse: groesse(e.json) });
  }
  const ueb = lies(() => platte.getItem("ausstand:ueberschrieben"), {});
  for (const key of Object.keys(ueb)) for (const e of liste(ueb[key])) {
    zeilen.push({ quelle: "ausstand:ueberschrieben", key, ts: zahl(e.am), grund: motiv(e.seite, Array.isArray(e.pfade) ? "pfade=" + e.pfade.length : null), groesse: groesse(e.json) });
  }
  const spur = lies(() => platte.getItem("ausstand:spur-offen"), []);
  for (const z of Array.isArray(spur) ? spur : []) {
    if (!z || typeof z !== "object") continue;
    const e = z.eintrag || {}; if (!meins(e, konto)) continue;
    let g = null; try { g = JSON.stringify(z.details ?? null).length; } catch { /* illisible */ }
    zeilen.push({ quelle: "ausstand:spur-offen", key: z.key == null ? null : String(z.key), ts: zahl(e.ts), grund: motiv(z.aktion, e.grund), groesse: g });
  }
  const anzahl = {}; for (const q of QUELLEN) anzahl[q] = zeilen.filter((z) => z.quelle === q).length;
  return { konto: konto || null, zeilen, anzahl };
}

/** L'export vers un fichier : les mêmes lignes, sans valeur. */
export function warteschlangeExport(platte, konto, jetzt = Date.now) {
  const t = jetzt();
  const b = warteschlangeBild(platte, konto);
  const stempel = new Date(t).toISOString().replace(/[:.]/g, "-");
  return { dateiname: `warteschlange-${stempel}.json`, inhalt: JSON.stringify({ erstellt: t, ...b }, null, 2) };
}

/** Le rejeu d'une entrée du Papierkorb : rétablie dans la file, puis la file part.
 *  Relecture du coordinateur : une entrée GARÉE (marque `geparkt`, gardée par le Papierkorb) ne partait pas,
 *  et le rejeu rendait ok:true sans rien envoyer. Le rejeu depuis la Diagnose EST la décision : il passe par
 *  ausstandBestaetigen (la fusion tracée de H2). Ce qui reste en file après l'envoi est un REFUS nommé
 *  (phrases existantes de l'application), jamais un succès. */
export const REJEU_NICHT_GESENDET = "Änderungen noch nicht gesendet";
export const REJEU_BESTAETIGUNG = "wartet auf Bestätigung";
// H2-bis tour 6 · 2 : une entrée garée spur_zu_gross ne se confirme pas — la vraie suite, avec les phrases du bandeau.
export const REJEU_ZU_GROSS = "zu groß, um die Kollegen-Version zu sichern · Meine Version als Datei sichern · Version des Kollegen behalten";
const zuGross = (e) => !!(e && e.geparkt && e.geparkt.ursache === "spur_zu_gross");
export async function warteschlangeRejeu(storage, key, akteur) {
  const r = await storage.ausstandWiederherstellen(key, akteur);
  if (!r || !r.ok) return { ok: false, fehler: (r && r.fehler) || null };
  const wartet = () => (typeof storage.ausstehendeSchreibungen === "function" ? storage.ausstehendeSchreibungen() : []).find((x) => x && x.key === key);
  const e = wartet();
  if (zuGross(e)) return { ok: false, fehler: REJEU_ZU_GROSS };
  if (e && e.geparkt && !(typeof storage.ausstandBestaetigen === "function" && storage.ausstandBestaetigen(key)))
    return { ok: false, fehler: REJEU_BESTAETIGUNG };
  const s = await storage.ausstandSenden();
  const rest = wartet();
  if (rest) return { ok: false, fehler: zuGross(rest) ? REJEU_ZU_GROSS : rest.geparkt ? REJEU_BESTAETIGUNG : REJEU_NICHT_GESENDET, senden: s };
  return { ok: true, senden: s };
}
