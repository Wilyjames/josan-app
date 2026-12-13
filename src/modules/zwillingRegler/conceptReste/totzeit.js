// ============================================================
//  Z1 · C16 (13.12.2026) — LE TEMPS MORT, MESURÉ (concept ch. 2 règle 3 : « le délai entre un événement et sa mesure
//  (Schicht, LN, Rücklauf) est connu pour chaque boucle. Plus il est long, plus la boucle s'appuie sur l'observateur » ;
//  ch. 12 colonne « Temps mort » ; clé zwilling:concept_reste_1213).
//
//  Trois boucles, trois délais, mesurés sur les Schichten réelles (jamais saisis) :
//   · durchfuehrung : fin de la Schicht → constat « durchgeführt » (heure du constat, state:durchfuehrung) ;
//   · ln            : fin de la Schicht → LN reçu (heure du dépôt, state:ln) ;
//   · ruecklauf     : LN reçu → LN contrôlé (pruefTs).
//  Pour chacune : la médiane et le 90e centile en heures, le nombre de mesures, et les cas encore EN ATTENTE (événement
//  passé, mesure absente) avec l'âge du plus vieux — un temps mort qui court encore n'est pas un temps mort nul.
//  Une boucle sans aucune mesure dit « nicht gemessen ». Au-delà du seuil de la vitesse (ch. 12), la boucle « s'appuie
//  sur l'observateur » (marque `beobachter`). Pur : ni React, ni réseau, aucune donnée de paie.
// ============================================================
const ms = (x) => { const t = Date.parse(String(x || "")); return Number.isFinite(t) ? t : null; };
const R1 = (x) => Math.round(x * 10) / 10;

/** Les trois boucles et le seuil (heures) au-delà duquel elles s'appuient sur l'observateur. */
export const TOTZEIT_SCHLEIFEN = Object.freeze([
  { key: "durchfuehrung", label: "Schicht → Durchführung festgestellt", profil: "einsatzleiter", glied: 4, grenzeH: 24 },
  { key: "ln", label: "Schicht → Leistungsnachweis eingegangen", profil: "lnb", glied: 5, grenzeH: 72 },
  { key: "ruecklauf", label: "Leistungsnachweis → geprüft", profil: "lnb", glied: 5, grenzeH: 48 },
].map(Object.freeze));

export function quantil(werte, q) {
  const w = (werte || []).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!w.length) return null;
  const pos = (w.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return R1(w[lo] + (w[hi] - w[lo]) * (pos - lo));
}

/**
 * @param schichten  planSchichten(...)
 * @param jetzt      maintenant
 * @param gelesen    { durch: bool, ln: bool } — une source non lue rend sa boucle « nicht gemessen », jamais 0
 * @returns [{ key, label, profil, glied, grenzeH, gemessen, n, medianH, p90H, wartend, aeltesteWartendH, beobachter }]
 */
export function totzeitMessen(schichten = [], { jetzt = new Date(), gelesen = { durch: true, ln: true } } = {}) {
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const daten = { durchfuehrung: [], ln: [], ruecklauf: [] };
  const warten = { durchfuehrung: [], ln: [], ruecklauf: [] };
  const seenLn = new Set();
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || !s.geplant || !s.bestaetigt) continue;
    const ende = ms(s.ende);
    if (ende == null || j == null || ende > j) continue;   // pas encore échue : rien n'est dû
    if (gelesen.durch) {
      const d = ms(s.durchTs);
      if (d != null) daten.durchfuehrung.push(Math.max(0, (d - ende) / 3600000));
      else warten.durchfuehrung.push((j - ende) / 3600000);
    }
    if (gelesen.ln) {
      const k = `${s.weekTag}|${s.block}|${s.tag}`;   // un LN par case : compté une fois, pas une fois par personne
      if (seenLn.has(k)) continue;
      seenLn.add(k);
      const l = s.ln && ms(s.ln.ts);
      if (l != null) {
        daten.ln.push(Math.max(0, (l - ende) / 3600000));
        const p = ms(s.ln.pruefTs);
        if (p != null) daten.ruecklauf.push(Math.max(0, (p - l) / 3600000));
        else if (s.ln.st !== "geprueft" && s.ln.st !== "abgelehnt") warten.ruecklauf.push((j - l) / 3600000);
      } else warten.ln.push((j - ende) / 3600000);
    }
  }
  return TOTZEIT_SCHLEIFEN.map((b) => {
    const quelleDa = b.key === "durchfuehrung" ? gelesen.durch : gelesen.ln;
    const w = daten[b.key];
    const offen = warten[b.key];
    const medianH = quelleDa ? quantil(w, 0.5) : null;
    const p90H = quelleDa ? quantil(w, 0.9) : null;
    const aeltesteWartendH = quelleDa && offen.length ? R1(Math.max(...offen)) : null;
    const massgebend = Math.max(medianH ?? 0, aeltesteWartendH ?? 0);
    return { key: b.key, label: b.label, profil: b.profil, glied: b.glied, grenzeH: b.grenzeH, gemessen: quelleDa && w.length > 0,
      n: quelleDa ? w.length : 0, medianH, p90H, wartend: quelleDa ? offen.length : null, aeltesteWartendH,
      beobachter: quelleDa && (w.length > 0 || offen.length > 0) ? massgebend > b.grenzeH : false };
  });
}

/** « 26 Std. » / « 3,5 Tage » — un délai en allemand simple. */
export function dauerText(h) {
  if (h == null || !Number.isFinite(h)) return "—";
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} Min.`;
  if (h < 48) return `${String(R1(h)).replace(".", ",")} Std.`;
  return `${String(R1(h / 24)).replace(".", ",")} Tage`;
}
