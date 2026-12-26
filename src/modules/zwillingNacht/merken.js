// ============================================================
//  24.12.2026 · T3 — CE QUE L'APPAREIL GARDE DE LA RÉPÉTITION : le jour, l'heure du calcul, les comptes, la phrase, et pour chaque panne
//  son état et une empreinte courte du plan. AUCUN nom, AUCUN geste : le plan lui-même est toujours rejoué avant d'être proposé
//  (probe.js, planPruefen). Une case par compte et par profil ; un autre compte sur le même appareil ne lit rien.
// ============================================================
const lager = (w) => { try { return (w || globalThis).localStorage || null; } catch { return null; } };

/** Empreinte courte d'un texte (FNV-1a, 32 bits) : assez pour dire « le même plan ». */
export function kurz(text) {
  let h = 0x811c9dc5; const s = String(text || "");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
const fest = (abdruck) => kurz(abdruck).padStart(7, "0");
/** L'empreinte courte d'un plan. Quand le prix a départagé deux plans égaux : quatorze signes, le plan avec les prix puis le plan sans (pour qui ne voit pas les montants). */
export const planMarke = (p) => (p.abdruckOhne !== undefined && p.abdruckOhne !== p.abdruck ? fest(p.abdruck) + fest(p.abdruckOhne) : kurz(p.abdruck));
/** Le plan de maintenant est-il celui de la nuit ? Chacun des deux plans gardés compte : l'un ou l'autre est le bon selon le droit de la personne. */
export const gleicherPlan = (gemerkt, p) => gemerkt === planMarke(p) || (String(gemerkt || "").length === 14 && [gemerkt.slice(0, 7), gemerkt.slice(7)].includes(fest(p.abdruck)));
const feld = (wer) => `josan.zwilling.nachtprobe.v1|${kurz(String(wer || ""))}`;

/** Ce qui est gardé d'une PROBE lue : sans nom, sans geste. */
export function merkAus(probe, gerechnetUm) {
  if (!probe || !probe.gelesen) return null;
  return { v: 1, heute: probe.heute, tag: probe.tag, um: gerechnetUm, zahl: probe.zahl, geprueft: probe.geprueft, satz: probe.satz,
    plaene: probe.plaene.map((p) => ({ art: p.art, id: kurz(p.id), zustand: p.zustand, plan: planMarke(p) })) };
}
export function merkSchreiben(wer, merk, w) {
  const l = lager(w); if (!l || !merk) return false;
  try { l.setItem(feld(wer), JSON.stringify(merk)); return true; } catch { return false; }
}
/** Le souvenir de ce compte, s'il vaut encore pour `tag` ; sinon null. */
export function merkLesen(wer, tag, w) {
  const l = lager(w); if (!l) return null;
  try { const m = JSON.parse(l.getItem(feld(wer)) || "null"); return m && m.v === 1 && m.tag === tag ? m : null; } catch { return null; }
}
/** L'heure du calcul, en mots : « heute um 06:12 Uhr », « gestern um 22:40 Uhr », sinon la date. */
export function umWort(um, jetzt) {
  const f = (ms, o) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...o }).format(new Date(ms));
  const tag = (ms) => f(ms, { year: "numeric", month: "2-digit", day: "2-digit" }), uhr = f(um, { hour: "2-digit", minute: "2-digit" });
  if (tag(um) === tag(jetzt)) return `heute um ${uhr} Uhr`;
  if (tag(um) === tag(jetzt - 86400000)) return `gestern um ${uhr} Uhr`;
  return `am ${f(um, { day: "2-digit", month: "2-digit" })} um ${uhr} Uhr`;
}
/** Demain, jour de Berlin (JJJJ-MM-TT). */
export const morgenVon = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms + 86400000));
