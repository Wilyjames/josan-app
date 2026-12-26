// S1, 26.12.2026 — « ALLE AUSSER HANNO » IST NIE EINE KARTE FÜR HANNO. PUR.
// « Gib allen 50 Euro Vorschuss außer Hanno » nannte nur einen Namen, und jeder Leser, der eine Person sucht, nahm genau die Ausgenommene :
// Vorschuss, Überstunden, Lohn, Stundensatz, Abzug, Plan. Hier steht eine Wache vor allen Karten (kartenWache.js#gewacht), nicht eine Regel je Auftrag.
// Ein Auftrag, der die Ausnahme wirklich kann, zeigt sie in einer eigenen Zeile (« Nicht dabei ») und geht durch.
const txt = (x) => String(x == null ? "" : x).trim(), klein = (x) => txt(x).toLowerCase(), L = (x) => (Array.isArray(x) ? x : []);
const GRUPPE = /(?:^|[\s,])(?:all(?:e[nrms]?)?|olle[nr]?|sämtliche[nrms]?|jede[nrms]?|restliche[nrms]?|übrige[nrms]?)(?=[\s,])(?!\s+(?:(?:\d+|zwei|drei|vier|paar)\s+)?(?:tage?|wochen?|monate?|jahre?|stunden?\s+eine?|mal|\p{L}+tag)(?!\p{L}))/iu, INHALT = /:\s|[„“"]|(?:^|[\s,])(?:dass|das|ob|weil)\s/iu;
export const VORN = "(?:(?:au(?:ß|ss|s|sz)(?:er|a|r)|b[ie]s\\s+(?:auf|uff?|af)|(?:ohne|ohna|ohn))|mit\\s+ausnahme\\s+(?:von|vom)|ausgenommen|nur\\s+nicht|aber\\s+nicht|nicht\\s+aber|(?:nur|bloß|bloss|blos|aber)\\s+(?:nich|net|ned|nit)|(?:bloß|bloss|blos)\\s+nicht)";
const FUELL = "(?:dm|em|am|dn|n|de|der|die|das|den|dem|des|von|vom|für|bei|beim|mit|an|und|oder|herrn?|frau|sowie|\\s|,|&)";
/** Die Ausnahme eines Satzes über alle : { namen, mehrdeutig, wort, von, bis, rest } ; null : keine Gruppe, keine Ausnahme oder kein bekannter Name darin. */
export function ausserIm(satz, leute = []) {
  const s = txt(satz); if (!s || !GRUPPE.test(` ${s} `.split(INHALT)[0] + " ")) return null; const namen = L(leute).map((m) => txt(m && m.name)).filter(Boolean), teil = new Map();
  for (const n of namen) for (const w of new Set([klein(n), ...klein(n).split(/[\s-]+/u)])) if (w.length > 2) teil.set(w, [...(teil.get(w) || []), n]);
  const nimm = (ab) => {   // die Namen, die gleich nach dem Wort stehen ; das erste fremde Wort beendet die Ausnahme
    const wer = [], viele = [], woerter = []; let wort = "", i = ab, ende = ab; for (;;) { const f = new RegExp(`^${FUELL}(?=[\\s,&]|$)|^[\\s,&]+`, "iu").exec(s.slice(i)); if (f) { i += f[0].length; continue; } const w = /^[\p{L}-]+/u.exec(s.slice(i)); if (!w) break; const t = klein(w[0]), n = teil.get(t) || teil.get(t.replace(/s$/u, "")) || (t.includes("-") ? teil.get(t.split("-")[0]) : null); if (!n) break; wer.push(n); woerter.push(w[0]); i += w[0].length; ende = i; }
    if (!wer.length) return null; const erg = []; for (let k = 0; k < wer.length; k += 1) { const beide = wer[k + 1] && wer[k].filter((n) => wer[k + 1].includes(n)); if (beide && beide.length) { erg.push(...beide); k += 1; } else { if (wer[k].length > 1) { viele.push(...wer[k]); wort = woerter[k]; } erg.push(...wer[k]); } } return { namen: [...new Set(erg)], mehrdeutig: [...new Set(viele)], wort, bis: ende };
  };
  let m; const re = new RegExp(`(?:^|[\\s,(])${VORN}(?=\\s)`, "giu"); while ((m = re.exec(s))) { const n = nimm(m.index + m[0].length); if (n && !/:\s/u.test(s.slice(0, m.index))) return { ...n, von: m.index, rest: `${s.slice(0, m.index)} ${s.slice(n.bis)}`.replace(/\s+/gu, " ").replace(/\s+([,.!])/gu, "$1").replace(/,+/gu, ",").replace(/[,\s]+$/u, "").trim() }; }
  const nur = /(?:^|[\s,])(?:nur|bloß|bloss|blos|aber)(?=\s)/giu; while ((m = nur.exec(s))) { const n = nimm(m.index + m[0].length), d = n && /^\s*(?:nicht|nich|net|ned|nit|nüscht)(?!\p{L})/iu.exec(s.slice(n.bis)); if (d && !/:\s/u.test(s.slice(0, m.index))) return { ...n, bis: n.bis + d[0].length, von: m.index, rest: `${s.slice(0, m.index)} ${s.slice(n.bis + d[0].length)}`.replace(/\s+/gu, " ").replace(/[,\s]+$/u, "").trim() }; }
  return null;
}
const AUSNAHME_ZEILE = /nicht\s+dabei|ausgenommen|au(?:ß|ss)er|ausgelassen|^ohne/iu, NUR_AUF = (s) => !!s && (!s.porte || /^(?:geh|oeffn|öffn|zeig|navig)/iu.test(txt(s.porte)));
/** « alle außer X », und die Karte nennt X nicht als « Nicht dabei » : { kopf, mehr } an ihrer Stelle, sonst null. Eine angehaltene Karte sagt selbst, was fehlt, außer sie nennt X als Ziel. */
export function ausserVerkehrt(saetze, b, welt, maVon) {
  if (!b || (!b.buero && !b.auftrag) || b.antwort) return null; let a = null; for (const s of [saetze].flat().filter(Boolean)) if ((a = ausserIm(s, maVon(welt)))) break; if (!a) return null;
  const Z = L(b.entwurf && b.entwurf.zeilen).filter(Array.isArray), nennt = (t, n) => klein(t).includes(klein(n)), hat = (t) => a.namen.some((n) => nennt(t, n)); if (a.namen.every((n) => Z.some(([k, v]) => AUSNAHME_ZEILE.test(txt(k)) && nennt(v, n)))) return null;
  const S = L(b.auftrag && b.auftrag.schritte), ziel = Z.some(([k, v]) => !/^(?:text|grund)$/iu.test(txt(k)) && hat(v)) || S.some((x) => x && x.args && (hat(x.args.name) || hat(x.args.anName))) || (b.buero && hat(b.buero.satz) && !ausserIm(b.buero.satz, maVon(welt)));
  if (!ziel && (!S.length || S.every(NUR_AUF) || L(b.pruefungen).some((p) => p && (p.art === "halt" || p.stand === "verweigert" || p.laeuft)))) return null;
  const wer = a.namen.length > 1 ? `${a.namen.slice(0, -1).join(", ")} und ${a.namen.at(-1)}` : a.namen[0];
  return { kopf: "Da bin ich nicht sicher. Es ist nichts passiert", mehr: [`Du sagst „alle außer ${wer}“. ${a.namen.length > 1 ? "Sie sollen" : `${wer} soll`} also nicht dabei sein.`, "Nenn mir bitte die Personen, für die es gelten soll."] };
}
/** Diese Aufträge lesen « alle außer » selbst und zeigen « Nicht dabei ». Ihr Satz wird nicht umgeschrieben. */
const KANN = new Set(["zeiten-freigeben", "urlaub_entscheiden", "stundensatz"]);
export const ausserLiest = (satz, leute, karte) => { if (typeof karte !== "function" || !ausserIm(satz, leute)) return false; try { return KANN.has(karte(satz)); } catch { return false; } };
