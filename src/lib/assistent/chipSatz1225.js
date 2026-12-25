// ============================================================
//  JOSAN · DER VORSCHLAG TRÄGT, WAS SCHON VERSTANDEN IST (S1, 25.12.2026 ; COORD, Punkt 3). PUR.
//  « wer schafft morgn » bot an : « Wer arbeitet an einem bestimmten Tag? ». Morgen war gesagt. Hier heißt es « Wer arbeitet morgen? »,
//  und « Mit wem arbeitet eine Person? » heißt « Mit wem arbeitet Max Muster? », wenn Max genannt ist. Nichts wird erfunden : ohne Tag gilt heute.
// ============================================================
const TAG = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag", MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const gross = (w) => w.replace(/^./u, (c) => c.toUpperCase());
/** Von genau nach weit ; das erste, das passt, gilt. */
const ZEIT = [
  [/ (übermorgen|vorgestern|gestern) /u, (m) => m[1]], [/ (heute|heut) (nacht|abend|früh) /u, (m) => `heute ${m[2]}`.replace("nacht", "Nacht").replace("abend", "Abend")], [/ heute? /u, () => "heute"],
  [new RegExp(` (\\d{1,2}\\.) ?(${MONAT})(?: (\\d{4}))? `, "u"), (m) => `am ${m[1]} ${gross(m[2])}${m[3] ? ` ${m[3]}` : ""}`], [/ (\d{1,2}\.\d{1,2}\.(?:\d{2,4})?) /u, (m) => `am ${m[1]}`],
  [new RegExp(` (nächsten|letzten|kommenden|diesen) (${TAG}) `, "u"), (m) => `${m[1]} ${gross(m[2])}`], [new RegExp(` (${TAG}) `, "u"), (m) => `am ${gross(m[1])}`],
  [/ (diese|dieser|nächste|nächster|letzte|letzter|kommende|kommender) woche /u, (m) => `${m[1].replace(/r$/, "")} Woche`], [/ kw ?(\d{1,2}) /u, (m) => `in KW ${m[1]}`],
  [/ (diesen|nächsten|letzten|kommenden) monat /u, (m) => `${m[1]} Monat`], [new RegExp(` (${MONAT})(?: (\\d{4}))? `, "u"), (m) => `im ${gross(m[1])}${m[2] ? ` ${m[2]}` : ""}`], [/ (dieses|letztes|nächstes) jahr /u, (m) => `${m[1]} Jahr`],
  [/ (?!guten |schönen )\S+ morgen /u, () => "morgen"], [/^ morgen /u, () => "morgen"],
];
/** Die Zeit, wie die Person sie gesagt hat, in sauberer Form ; "" : keine. */
export function zeitWort(text) { const t = ` ${String(text == null ? "" : text).toLowerCase().replace(/[?!,;:]+|\.(?=\s|$)(?!\s*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))/gu, (m, i, s) => (m === "." && /\d$/.test(s.slice(0, i)) ? "." : " ")).replace(/\s+/g, " ").trim()} `; for (const [re, wie] of ZEIT) { const m = re.exec(t); if (m) return wie(m); } return ""; }

/** @param n { P, B, K, F, J, H, M } : die genannten Dinge, mit ihrem ganzen Namen */
export function chipFuellen(satz, text, n = {}) {
  const zeit = zeitWort(text); let s = String(satz || "");
  const T = (re, mit) => { s = s.replace(re, mit); };
  T(/ an einem (?:bestimmten )?Tag\b/u, ` ${zeit || "heute"}`); T(/ (?:für|in) einer? Woche\b/u, zeit ? ` ${zeit}` : " diese Woche"); T(/ in einem Monat\b/u, zeit ? ` ${zeit}` : " diesen Monat"); T(/ in einem Zeitraum\b/u, zeit ? ` ${zeit}` : " diese Woche");
  if (zeit && !s.includes(zeit)) T(/ (?:heute|morgen|gestern|(?:in )?diese[rn]? (?:Woche|Monat)|in diesem Monat|(?:in )?dieses(?:m)? Jahr)(?=[ ?])/u, ` ${zeit}`);
  if (n.P) { T(/\bfehlt einer Person\b/u, `fehlt ${n.P}`); T(/\beiner Person\b/u, `von ${n.P}`); T(/\beine Person\b/u, n.P); }
  if (n.B) { T(/\b(auf|zu|in) einer Baustelle\b/u, `$1 ${n.B}`); T(/\bfür eine Baustelle\b/u, `für ${n.B}`); T(/\beiner Baustelle\b/u, `von ${n.B}`); T(/\beine Baustelle\b/u, n.B); }
  if (n.K) T(/\beinem Kunden\b/u, n.K); if (n.F) { T(/\beinem Fahrzeug\b/u, n.F); T(/\bein Fahrzeug\b/u, n.F); } if (n.J) { T(/\beinem Projekt\b/u, n.J); T(/\bein Projekt\b/u, n.J); } if (n.H) T(/\beine Unterkunft\b/u, n.H); if (n.M) { T(/\beinem Artikel\b/u, n.M); T(/\bein bestimmte[rs] (?:Artikel|Gerät)\b/u, n.M); }
  return s;
}
