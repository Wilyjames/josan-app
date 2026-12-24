// ============================================================
//  24.12.2026 — VOM TEXT ZU DEN NUMMERN DER LAUTE (die Stimme von Wily).
//  Rein : kein Browser, kein Worker. espeak-ng (ein eigenes Programm, eigener
//  Worker) macht aus einem Satzteil die Laute (IPA) ; hier wird der Text
//  vorher in Sätze und Satzteile geschnitten und werden die Laute nachher zu
//  den Nummern, die die Stimme « Thorsten » erwartet — so, wie Piper es tut :
//  Anfang « ^ », nach JEDEM Zeichen die Lücke « _ », Ende « $ », die Zeichen
//  in ihre Teile zerlegt (NFD) ; ein Zeichen, das die Stimme nicht kennt,
//  fällt weg.
// ============================================================

/** Was gesprochen wird, ist nicht immer, was geschrieben steht. */
export function fuerDieStimme(text) {
  return String(text == null ? "" : text)
    .replace(/(\d{1,2}):(\d{2})(\s*Uhr)?/g, (_, h, m) => `${Number(h)} Uhr${m === "00" ? "" : " " + Number(m)}`)   // « 6:30 Uhr » → « 6 Uhr 30 », « 14:00 » → « 14 Uhr »
    .replace(/(\d{1,2})\.(\d{1,2})\.(\d{4})/g, (_, tag, m, j) => `${Number(tag)}. ${Number(m)}. ${j}`)             // « 22.12.2026 » : der Tag, der Monat, das Jahr
    .replace(/\bKW\s*(\d+)/g, "Kalenderwoche $1").replace(/[–—]/g, ", ").replace(/[•·|/]/g, ", ").replace(/["„“”«»()[\]]/g, " ")
    .replace(/\bHbf\b/g, "Hauptbahnhof").replace(/\bGbf\b/g, "Güterbahnhof").replace(/\bRbf\b/g, "Rangierbahnhof").replace(/\bBf\b/g, "Bahnhof")   // die Kürzel der Bahn, ausgesprochen
    .replace(/\bWily(s?)\b/g, "Willi$1")   // geschrieben « Wily », gesprochen mit kurzem i (Befehl des Chefs, 24.12.)
    .replace(/\s+/g, " ").trim();
}

const MONAT = /^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/;

/** Der Text in Sätzen, jeder Satz in Satzteilen `{ text, ende }` ; `ende` ist « , » im Satz und « . », « ? » oder « ! » am Schluss.
 *  Ein Punkt, ein Komma oder ein Doppelpunkt ZWISCHEN Ziffern trennt nicht (« 38,5 », « 22. 12. »). */
export function saetzeVon(text) {
  const t = fuerDieStimme(text), saetze = []; let satz = [], akt = "";
  const zu = (ende) => { const s = akt.trim(); akt = ""; if (s && /[\p{L}\p{N}]/u.test(s)) satz.push({ text: s, ende }); if (ende !== "," && satz.length) { satz[satz.length - 1].ende = ende; saetze.push(satz); satz = []; } };
  for (let i = 0; i < t.length; i++) {
    const c = t[i], davor = t[i - 1] || "", danach = t[i + 1] || "";
    if (/[.,;:!?]/.test(c)) {
      const zwischenZiffern = /\d/.test(davor) && /\d/.test(danach);
      const ordnung = c === "." && /\d/.test(davor) && danach === " " && (/[\p{Ll}\d]/u.test(t[i + 2] || "") || MONAT.test(t.slice(i + 2)));   // « am 4. Januar », « 22. 12. 2026 »
      if (zwischenZiffern || ordnung) { akt += c; continue; }
      zu(c === "." || c === "?" || c === "!" ? c : ",");
    } else akt += c;
  }
  zu(".");
  if (satz.length) { satz[satz.length - 1].ende = "."; saetze.push(satz); }
  return saetze;
}

/** Lange Sätze in Stücken zu höchstens `laenge` Zeichen, an den Kommas geschnitten : das ERSTE Stück ist kurz und schnell gerechnet,
 *  die Person hört das erste Wort, während der Rest noch rechnet. `satzEnde` : nach diesem Stück eine Pause. */
export function stueckeVon(text, laenge = 70, erstes = 45) {
  const aus = [];
  for (const satz of saetzeVon(text)) {
    let akt = [], n = 0;
    for (let k of satz) {
      //  Das ALLERERSTE Stück : hat es bis `erstes` Zeichen kein Komma, wird es an einem Wort geschnitten (ohne Pause, ohne Satzzeichen).
      if (!aus.length && !akt.length && k.text.length > erstes) {
        const ort = k.text.lastIndexOf(" ", erstes);
        if (ort > 12) { aus.push({ teile: [{ text: k.text.slice(0, ort), ende: "" }], satzEnde: false }); k = { ...k, text: k.text.slice(ort + 1) }; }
      }
      if (akt.length && n + k.text.length > (aus.length ? laenge : erstes)) { aus.push({ teile: akt, satzEnde: false }); akt = []; n = 0; }
      akt.push(k); n += k.text.length;
    }
    if (akt.length) aus.push({ teile: akt, satzEnde: true });
  }
  return aus;
}

/** Die Laute eines Satzes (je Satzteil ein IPA-Text von espeak-ng) als ein Text, mit den Satzzeichen, die die Stimme zum Betonen braucht. */
export const satzLaute = (satz, laute) => satz.map((k, i) => String(laute[i] || "").trim() + k.ende).join(" ");

/** IPA-Text → Nummern, wie Piper : ^ _ l _ a _ u _ t _ $ . Die Stimme kennt einige Doppellaute als EINEN Laut (« aɪ », « aʊ » …) : zwei Zeichen gehen vor einem. */
export function lautNummern(ipa, karte) {
  const luecke = karte._ || [0], aus = [...(karte["^"] || [1]), ...luecke], z = [...String(ipa || "").normalize("NFD")];
  for (let i = 0; i < z.length; i++) {
    const zwei = i + 1 < z.length ? karte[z[i] + z[i + 1]] : null, n = zwei || karte[z[i]];
    if (zwei) i++;
    if (n) aus.push(...n, ...luecke);
  }
  aus.push(...(karte.$ || [2]));
  return aus;
}
