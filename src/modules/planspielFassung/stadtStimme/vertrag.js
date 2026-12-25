// ============================================================
//  PLANSPIEL-FASSUNG · WILY HÖRT UND SPRICHT IN DER STADT (FONCTIONS-2, 25.12.2026) — LE MESSAGE (page ↔ app). PUR.
//  La page hörte bisher mit dem Browser (Ton bei Google oder Microsoft) und schwieg. Hier hört der Motor auf dem Gerät und die Stimme von Wily antwortet.
//    page → app : { art: "stadt-ohr", nr, tun: "hoeren" | "fertig" | "still" }      nr : eine Aufnahme
//                 { art: "stadt-mund", nr, tun: "lesen" | "still", text? }          text : was im Fenster steht
//    app → page : { von: "josan-app", art: "stadt-ohr-stand", nr, stand: "laedt", anteil? } | { …, stand: "hoert" | "denkt" }
//                 { …, stand: "teil", text } | { …, stand: "text", text, wahl?: [Satz, Satz] } | { …, stand: "ende", grund: "" | "stumm" | "gesperrt" | "kein_mikrofon" | "geraet" }
//                 { von: "josan-app", art: "stadt-mund-stand", nr, stand: "spricht" | "ende" }
//  Die Seite weiß durch MARKE (sessionStorage, gleiche Adresse), daß die App zuhört ; ohne sie bleibt alles, wie es war.
// ============================================================
export const OHR = "stadt-ohr", OHR_STAND = "stadt-ohr-stand", MUND = "stadt-mund", MUND_STAND = "stadt-mund-stand", MARKE = "josan-stadt-stimme";

/** Le message de la page, relu champ par champ. null : ce n'en est pas un. */
export function botschaft(d) {
  if (!d || typeof d !== "object" || !Number.isFinite(d.nr)) return null;
  if (d.art === OHR && ["hoeren", "fertig", "still"].includes(d.tun)) return { art: OHR, nr: d.nr, tun: d.tun };
  if (d.art === MUND && d.tun === "still") return { art: MUND, nr: d.nr, tun: "still" };
  if (d.art === MUND && d.tun === "lesen" && typeof d.text === "string" && d.text.trim()) return { art: MUND, nr: d.nr, tun: "lesen", text: d.text.replace(/\s+/g, " ").trim() };
  return null;
}
/** Le motif d'une fin d'écoute, en un mot que la page sait dire. */
export const grundWort = (g) => { const s = String(g || ""); return s === "" || s === "ende" ? "" : /no-speech/.test(s) ? "stumm" : /not-allowed|service|nicht_erlaubt/.test(s) ? "gesperrt" : /audio-capture/.test(s) ? "kein_mikrofon" : "geraet"; };
/** Zwei Lesarten eines Satzes (« Meinst du …? ») oder zwei gleich klingende Namen : die ganzen Sätze zum Antippen. null : der Satz ist klar. */
export function wahlAus(text, gleich) {
  const g = gleich || {}, t = String(text || "");
  if (Array.isArray(g.meinst) && g.meinst.length > 1) return g.meinst.map(String);
  if (g.von && Array.isArray(g.namen) && g.namen.length > 1 && t.includes(g.von)) return g.namen.map((n) => t.replace(g.von, () => String(n)));
  return null;
}
