// ============================================================
//  WILY ANTWORTET IN DER STADT · DER SPIEGEL (S2, 25.12.2026, clé zwilling:wily_antwortet_1225). Liest den letzten Wechsel des echten Assistenten (AssistentFrage) ab : was er sagt, seine Karte, seine Knöpfe.
//  Die Stadt zeigt genau das. Ein Druck dort drückt genau diesen Knopf hier : dieselben Rechte, dasselbe « Ja, ausführen », dasselbe « Rückgängig ». Hier wird nichts entschieden und nichts erfunden.
// ============================================================
const BLOCK = new Set(["P", "LI", "DIV", "DL", "DT", "DD", "UL", "OL", "TABLE", "TBODY", "THEAD", "TR", "H1", "H2", "H3", "H4", "H5", "SECTION", "ARTICLE", "HEADER", "ASIDE", "FORM", "FIELDSET"]);
/** Worte, die in der App eine Reihe Knöpfe beschriften oder den Ablauf erklären ; in der Stadt stehen die Knöpfe selbst da. */
const FUELL = /^(?:Verfeinern|Fakten|Zu beachten|Das passiert nach deinem Ja:|Wily führt das erst nach deinem Ja aus\.|Empfänger gefunden\.)$/u;
/** Wie der Auftrag ausging, zuerst gesagt : « Erledigt. », nicht noch einmal der Name der Karte. Der letzte Stand gilt. */
const ENDE = [[/^Ausgeführt/u, "Erledigt."], [/^Zurückgenommen/u, "Zurückgenommen."], [/^Nicht vollständig ausgeführt/u, "Nicht vollständig ausgeführt."], [/^Nicht vollständig zurückgenommen/u, "Nicht vollständig zurückgenommen."], [/^Nicht ausgeführt/u, "Nicht ausgeführt."]];
/** Was die Stadt nicht zeigt : Werkzeuge des Gesprächs (vorlesen, merken, beurteilen), der Kopf mit Name und Uhrzeit, die Lesart. */
const WEG = ".ja-ic, .ja-antwort-kopf, [aria-hidden='true'], [data-anker='assistent.vorlesen'], [data-anker='assistent.stern'], [data-anker^='assistent.rueckmeldung'], [data-anker='assistent.verstanden'], [data-anker='assistent.frage'], [data-anker='assistent.woher'], [data-anker='assistent.lernt'], .ja-verstanden, .ja-block-t, .ja-hinweise-t, svg, style";
/** Der Text mit einem Abstand zwischen zwei Teilen : « 3 Personen », nicht « 3Personen ». */
const tief = (el) => (!el ? "" : [...el.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : n.nodeType === 1 && !/^(?:SVG|STYLE|BUTTON)$/iu.test(n.tagName) && n.getAttribute("aria-hidden") !== "true" ? ` ${stand(n)}${tief(n)} ` : "")).join(""));
/** « Die Aufgabe … geben · durchgeführt » : wie der Schritt ausging, steht hinter einem Punkt. */
const stand = (n) => (n.matches && n.matches(".jab-stand") ? "· " : "");
const satz = (s) => String(s || "").replace(/\s+/gu, " ").replace(/\s+([.,:;!?])/gu, "$1").trim();
const wort = (k) => satz([...k.childNodes].filter((n) => !(n.nodeType === 1 && n.getAttribute("aria-hidden") === "true")).map((n) => n.textContent).join(" "));
/** Ohne Satzzeichen : « Freitag: 3 fehlen » und « Freitag 3 fehlen » sind derselbe Satz. */
const nackt = (s) => satz(String(s).replace(/[.,:;!?]+(?=\s|$)/gu, " "));
const weg = (el, wurzel) => { const x = el.closest(WEG); return !!x && wurzel.contains(x); };

/** Die Zeilen eines Teils : ein Satz je Absatz, « Wort: Wert » je Paar, eine Tabellenzeile in einem Stück. Knöpfe und Felder sind keine Sätze. */
export function zeilenVon(el, wurzel = el) {
  const out = []; if (!el || weg(el, wurzel)) return out; let lauf = [];
  const ab = () => { const t = satz(lauf.join(" ")); lauf = []; if (t && out.at(-1) !== t) out.push(t); };
  for (const n of el.childNodes) {
    if (n.nodeType === 3) { lauf.push(n.textContent); continue; }
    if (n.nodeType !== 1 || /^(?:BUTTON|INPUT|TEXTAREA|SELECT|SVG|STYLE|SUMMARY)$/iu.test(n.tagName) || n.matches("li.ja-karte") || weg(n, wurzel)) continue;
    if (n.tagName === "TR") { ab(); lauf = [[...n.children].map((z) => satz(z.textContent)).filter(Boolean).join(" · ")]; ab(); continue; }
    const dt = n.querySelector(":scope > dt"), dd = n.querySelector(":scope > dd"); if (dt && dd) { ab(); const a = satz(dt.textContent), b = satz(dd.textContent); lauf = [b ? `${a}: ${b}` : a]; ab(); continue; }
    if (BLOCK.has(n.tagName) || [...n.children].some((k) => BLOCK.has(k.tagName))) { ab(); for (const t of zeilenVon(n, wurzel)) if (out.at(-1) !== t) out.push(t); } else lauf.push(`${stand(n)}${tief(n)}`);
  }
  ab(); return out;
}
export const letzter = (wurzel) => { const l = wurzel ? wurzel.querySelectorAll("[data-anker='assistent.faden'] .ja-wechsel") : []; return l[l.length - 1] || null; };
/** Die Knöpfe, die ein Mensch jetzt drücken könnte, in ihrer Reihenfolge ; dasselbe Wort steht einmal da. */
function knoepfeIn(w) {
  const m = new Map();
  for (const k of w.querySelectorAll("button")) { if (k.disabled || k.getAttribute("aria-disabled") === "true" || weg(k, w)) continue; const t = wort(k); if (t && t.length <= 200 && !m.has(t)) m.set(t, k); }
  return m;
}
const HAUPT = "[data-anker='assistent.befehl.ja'], .loes-ja, .ja-btn-stark, .jr-knopf.ja";

/** @returns null (noch keine Antwort) | ANTWORT (vertrag.js) ; `fragen` tragen die Knöpfe : ein Druck in der Stadt schickt ihr Wort zurück */
export function abbild(wurzel, jetzt = new Date()) {
  const w = letzter(wurzel); if (!w) return null;
  const karte = w.querySelector("[data-anker='assistent.befehl']"), K = knoepfeIn(w); let titel = "", karten = [];
  if (karte) {
    const kopf = karte.querySelector(".jab-t"), wort0 = satz(kopf && kopf.textContent), alle = zeilenVon(karte).filter((t) => t !== wort0), subs = [...karte.querySelectorAll(".jab-sub")].map((x) => satz(x.textContent)), sub = subs[0] || "", ende = subs.filter((t) => ENDE.some(([r]) => r.test(t))).at(-1);
    titel = karte.querySelector("[data-anker='assistent.befehl.verworfen']") ? "Nicht ausgeführt: du hast Nein gesagt." : ende ? ENDE.find(([r]) => r.test(ende))[1] : sub && sub !== "Dein Auftrag" ? `${wort0}. ${sub}` : wort0; karten = [{ name: wort0, zahl: "", zeilen: alle.filter((t) => t !== sub && !ENDE.some(([r]) => r.test(t)) && !FUELL.test(t)).slice(0, 40), offen: true }];
  }
  // Die Karten einer Antwort (eine Schicht, eine Person) bleiben Karten ; der Rest sind Sätze.
  const kk = [...w.querySelectorAll("li.ja-karte")].filter((x) => !weg(x, w)); if (kk.length) karten = [...karten, ...kk.slice(0, 12).map((x) => ({ name: satz(tief(x.querySelector(".ja-name"))) || "Dazu", zahl: satz(tief(x.querySelector(".ja-pille"))), zeilen: [...x.children].filter((z) => !z.matches(".ja-karte-kopf")).flatMap((z) => zeilenVon(z, w)).filter(Boolean) }))];
  const rest = [...w.children].filter((x) => x !== karte && !x.contains(karte) && x.tagName !== "BUTTON"), sagt = rest.flatMap((x) => zeilenVon(x, w)), hinweis = new Set([...w.querySelectorAll("p[data-anker='assistent.grenze']")].filter((x) => !x.matches(".ja-kopf")).map((x) => satz(tief(x))));
  if (!titel) { const k = w.querySelector(".ja-kopf, .jr-kopf, p[data-anker='assistent.satz']"); const t = k && k.querySelector(".jz-titel"), z = t ? [...k.querySelectorAll(".kpi")].map((x) => satz(tief(x))) : []; titel = (t && z.length ? `${satz(tief(t))}: ${z.join(", ")}` : k && zeilenVon(k, w).join(". ")) || sagt[0] || ""; } if (!titel) return null;
  const Q = /^Quelle:\s*/u, quelle = (sagt.find((t) => Q.test(t)) || "").replace(Q, "").replace(/\.$/u, ""), saetze = sagt.filter((t) => t !== titel && !nackt(titel).includes(nackt(t)) && !hinweis.has(t) && !Q.test(t) && !FUELL.test(t)), grenzen = [...hinweis].filter((t) => t && t !== titel);
  if (w.querySelector("form input, form textarea, form select")) grenzen.push("Hier fehlt noch eine Angabe. Sag sie im Satz dazu, oder mach in der App weiter.");
  const voll = [...w.querySelectorAll(HAUPT)].find((k) => K.get(wort(k)) === k);
  return { titel, saetze: saetze.slice(0, 40), karten, grenzen, knoepfe: [], fragen: [...K].slice(0, 12).map(([text, k]) => ({ text, frage: text, ...(k === voll ? { haupt: true } : {}) })), quelle: quelle || "Wily, dieselbe Antwort wie in der App", gelesen: jetzt.toISOString(), alt: false };
}
/** Der Knopf mit genau diesem Wort, wenn er gerade da ist ; ein Muster nur, wenn genau EIN Knopf passt. */
export function druecken(wurzel, text) {
  const w = letzter(wurzel); if (!w) return false; const K = knoepfeIn(w), l = text instanceof RegExp ? [...K].filter(([t]) => text.test(t)) : [], k = text instanceof RegExp ? (l.length === 1 ? l[0][1] : null) : K.get(satz(text));
  if (!k) return false; k.click(); return true;
}
