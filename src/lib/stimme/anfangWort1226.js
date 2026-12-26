// ============================================================
//  DAS FRAGEWORT, FALSCH GEHÖRT (FONCTIONS-2, 26.12.2026 ; Schlüssel `josan:ohr_leser_1226`, aus = alles wie heute).
//  Mit starkem Akzent hört der Server « Von kommt mein Lohn » statt « Wann kommt mein Lohn » : der Rest stimmt, nur das erste Wort nicht, und Wily macht daraus eine Nachricht ans Büro.
//  Hier werden nur die ersten zwei Wörter gegen ähnlich klingende Fragewörter getauscht, und nur, wenn (1) der Satz unsicher gehört wurde, (2) das Haus die übrigen Wörter meist kennt
//  und (3) der Leser von Wily den neuen Satz sicher versteht, sicherer als den alten. Der gerichtete Satz steht im Feld : die Person sieht ihn, bevor er abgeht. PUR.
// ============================================================
const KLINGT = {
  wann: "von van fan vom fun wand wahn wenn one ohne", wo: "vo fo vor", wer: "vor ver für fur wir fair wehr", wie: "wir vie fie fee vi wi", was: "vas fas", wem: "wim vem vom wen",
  welche: "velche welsche werche werchen filsche filschie", welches: "velches welle weldus", welchem: "velchem welben", habe: "aber haber habi abe", gibt: "kiebt gip gipt kibt", kann: "kan gan", muss: "mus moss",
  "wie lange": "willen", "mit wem": "mitwem mitwum mitwim mitvem",
};
const NACH = new Map(); for (const [gut, l] of Object.entries(KLINGT)) for (const x of l.split(" ")) NACH.set(x, [...(NACH.get(x) || []), gut]);
const rein = (t) => String(t || "").replace(/[.,!?…]+/gu, " ").replace(/\s+/gu, " ").trim(), gross = (t) => t.slice(0, 1).toUpperCase() + t.slice(1);
/** Echte deutsche Wörter tauscht Wily nur, wenn danach ein Verb steht : « Von kommt … » sagt niemand, « Für morgen … », « Wir haben … » und « Wenn es … » schon. */
const ECHT = /^(?:von|vom|vor|für|wir|wenn|ohne|aber|wand|wind|fair)$/iu, KEIN_VERB = /^(?:ich|du|er|sie|es|wir|ihr|man|mich|mir|uns|euch|der|die|das|dem|den|des|ein\p{L}*|kein\p{L}*|mein\p{L}*|unser\p{L}*|heute|morgen|gestern|jetzt|hier|dort|da|und|oder|nicht|nichts|zu|zum|zur|im|in|am|an|auf|bei|mit|jemand\p{L}*|alle\p{L}*|\d+)$/iu, VERB = /^(?:ist|sind|hat|habe|haben|muss|kann|soll|kommt|fährt|geht|steht|fehlt|läuft|bekomm\p{L}*|krieg\p{L}*|fahre|fahren|fängt|beginnt|war|wird|werde|arbeite\p{L}*|holt|brauch\p{L}*)$/iu;
const passtDahin = (w, i) => { if (!ECHT.test(w[i])) return true; const n = w[i + 1] || "", d = w[i + 2] || ""; if (/^wir$/iu.test(w[i])) return VERB.test(d) || (VERB.test(n) && !/en$|^sind$/iu.test(n)); return !KEIN_VERB.test(n) && VERB.test(n); };
/** Alle Sätze, in denen eines der ersten zwei Wörter anders gehört wurde. */
export function anfaenge(text) {
  const w = rein(text).split(" "), aus = new Set(); if (w.length < 3) return [];
  for (let i = 0; i < 2; i++) if (passtDahin(w, i)) for (const n of NACH.get(w[i].toLowerCase()) || []) { const v = [...w]; v[i] = n; aus.add(gross(v.join(" "))); }
  if (/^mit [vw][ei]m /iu.test(rein(text))) aus.add(gross(rein(text).replace(/^mit \S+/iu, "mit wem"))); aus.delete(gross(rein(text))); return [...aus];
}
export const ANFANG = Object.freeze({ SICHER: 0.7, VORSPRUNG: 0.15, BEKANNT: 0.5 });
/** liest : (satz) → { id, sicher } (die beste Lesart) ; gleich : zwei Lesarten, dieselbe Sache ; kennt : ein deutsches Wort ? → der gerichtete Satz oder null. */
export function anfangRichten(text, { liest, gleich = (a, b) => a === b, kennt = null }) {
  const alt = liest(String(text)); if (!alt) return null; let best = null;
  if (kennt) { const rest = rein(text).split(" ").slice(1); if (!rest.length || rest.filter((x) => kennt(x.toLowerCase())).length / rest.length < ANFANG.BEKANNT) return null; }
  for (const v of anfaenge(text)) { const n = liest(v); if (!n || n.id === "nix" || n.sicher < ANFANG.SICHER) continue; if (gleich(alt.id, n.id) ? n.sicher < alt.sicher - 0.05 : n.sicher < alt.sicher + ANFANG.VORSPRUNG) continue; if (!best || n.sicher > best.sicher) best = { satz: v, sicher: n.sicher }; }
  return best && best.satz;
}
/** Ab hier braucht es keine Rückfrage (gemessen, 26.12. : 114 Rückfragen, 30 so sicher, keine gute verloren). */
export const OHNE_FRAGE = 0.9;
const NEIN = /(?:^|[^\p{L}])(?:nicht|nich|nie|kein\p{L}*|ohne|doch)(?!\p{L})/iu;
/** « Meinst du … ? » fällt weg, wenn der Leser von Wily den gehörten Satz sehr sicher versteht. Nie bei einem Namen des Hauses, nie, wenn das Gerät etwas anderes oder ein Nein hörte.
 *  text : der Satz des Servers ; auswahl : was gefragt würde ; hier : was das Gerät hörte ; namen : die Namen dieses Schirms. PUR. */
export function ohneFrage(text, { liest, gleich = (a, b) => a === b, auswahl = [], hier = null, namen = [] }) {
  const n = liest(String(text || "")); if (!n || n.id === "nix" || n.sicher < OHNE_FRAGE) return false; if (NEIN.test(text) || auswahl.some((x) => NEIN.test(x))) return false;
  const teile = namen.flatMap((x) => String(x || "").toLowerCase().split(/\s+/u)).filter((x) => x.length > 2), nennt = (s) => { const w = String(s).toLowerCase().split(/[^\p{L}\d]+/u); return teile.some((x) => w.includes(x)); };
  if ([text, ...auswahl].some(nennt)) return false; if (!hier) return true; if (NEIN.test(hier)) return false; const g = liest(String(hier)); return !g || g.id === "nix" || g.sicher < 0.5 || gleich(g.id, n.id);
}
