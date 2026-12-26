// S5, 25.12.2026 — WER KEIN KONTO IN DER APP HAT, LIEST NICHTS. Eine Glocke an `ma:<id>` ohne aktives Konto leitet der Server an die Verwaltung um (glocke_senden, W2) ;
// Wily sagte trotzdem « Nachricht an X gesendet ». Jetzt steht es VOR dem Ja auf der Karte, und an diese Personen geht nichts los.
// Gefragt wird dieselbe Regel wie beim Senden (glocke_empfaenger), nur lesend : glocke_unveraendert_lesen nennt in `ohne_empfaenger`, wen niemand liest. Der Typ
// `dokument_ablauf` ist der einzige, den der Server nicht umleitet : so kommt die Antwort über die Person selbst, nicht über die Verwaltung.
const txt = (v) => String(v == null ? "" : v).trim();
const PROBE = "josan-konto-probe:";

/** Von diesen Mitarbeitern (ids) : wer hat kein Konto? Array ; `null` = nicht gelesen ; `undefined` = hier gibt es nichts zu fragen (Demo). */
export async function ohneKontoLesen(ids) {
  const l = [...new Set((ids || []).map(txt).filter(Boolean))]; if (!l.length) return [];
  try {
    const [{ supabase }, { DEMO }] = await Promise.all([import("../../../supabase.js"), import("../../../lib/storage.js")]); if (DEMO) return undefined;
    const { data, error } = await supabase.rpc("glocke_unveraendert_lesen", { p_liste: l.slice(0, 400).map((id) => ({ id: PROBE + id, an: `ma:${id}`, typ: "dokument_ablauf", titel: "-" })) });
    return error || !data || !Array.isArray(data.ohne_empfaenger) ? null : data.ohne_empfaenger.map((x) => txt(x).replace(PROBE, ""));
  } catch { return null; }
}

const NICHT_GELESEN = { art: "konto", stand: "offen", text: "Ob jede Person ein Konto in der App hat, ist nicht gelesen." };
const idVon = (s) => (s && s.porte === "sende" && /^ma:[^*]/.test(txt(s.args && s.args.an)) ? txt(s.args.an).slice(3) : "");
const telVon = (welt, id) => { const m = ((((welt || {}).data || {}).stammdaten || {}).mitarbeiter || []).find((x) => x && txt(x.id) === id); return m ? txt(m.tel || m.telefon) : ""; };

/** Die fertige Karte ohne die Schritte, die niemand läse. Bleibt niemand übrig : es wird nichts gesendet, und die Karte sagt, wie es weitergeht. */
export async function nurMitKonto(befehl, { welt = null, konto = ohneKontoLesen } = {}) {
  const a = befehl && befehl.auftrag, l = (a && a.schritte) || []; if (!befehl || befehl.blockiert || befehl.antwort) return befehl;
  const ids = [...new Set(l.map(idVon).filter(Boolean))]; if (!ids.length) return mitSatz(befehl, welt, konto);
  const ohne = await konto(ids); if (ohne === undefined) return befehl;
  const pruefungen = [...(befehl.pruefungen || [])]; if (!ohne) return { ...befehl, pruefungen: [...pruefungen, NICHT_GELESEN] };
  const weg = l.filter((s) => ohne.includes(idVon(s))); if (!weg.length) return befehl;
  const namen = [...new Set(weg.map((s) => txt(s.args.anName)))], bleibt = l.filter((s) => !weg.includes(s)), ziele = bleibt.filter((s) => idVon(s));
  if (!ziele.length) { const tel = weg.length === 1 ? telVon(welt, idVon(weg[0])) : "";
    return { ...befehl, blockiert: true, auftrag: { ...a, vorschau: [] }, pruefungen: [...pruefungen.filter((p) => p && p.art !== "empfaenger"), { art: "konto", stand: "verweigert", text: `${namen.join(", ")} ${namen.length === 1 ? "hat" : "haben"} kein aktives Konto in der App und ${namen.length === 1 ? "liest" : "lesen"} die Nachricht nicht. Es wird nichts gesendet. Bitte selbst anrufen${tel ? `: ${tel}` : "."}` }] }; }
  const schritte = bleibt.map((s) => (s.args && Array.isArray(s.args.namen) ? { ...s, args: { ...s.args, namen: s.args.namen.filter((n) => !namen.includes(n)) } } : s));
  const zeilen = ((befehl.entwurf || {}).zeilen || []).filter(([k]) => !namen.includes(k)).map((z) => (/^An(?: \(\d+\))?$/u.test(z[0]) ? [ziele.length === 1 ? "An" : `An (${ziele.length})`, ziele.map((s) => txt(s.args.anName)).join(", ")] : z));
  const text = ziele.length === 1 ? `Eine Nachricht an ${txt(ziele[0].args.anName)} senden` : `Je eine Nachricht an ${ziele.length} Personen senden`, war = new Set(weg.map((s) => s.text));
  return { ...befehl, entwurf: { ...(befehl.entwurf || {}), zeilen },
    pruefungen: [...pruefungen.map((p) => (p && p.art === "empfaenger" && p.stand === "ok" ? { ...p, text: ziele.length === 1 ? "Empfänger gefunden." : `Empfänger gefunden: ${ziele.length}` } : p)), { art: "konto", stand: "offen", text: `Ohne aktives Konto in der App, bekommt nichts. Bitte selbst anrufen: ${namen.join(", ")}` }],
    auftrag: { ...a, schritte, ...(Array.isArray(a.vorschau) ? { vorschau: a.vorschau.filter((v) => !war.has(v)).map((v) => (/^(?:Je eine Nachricht an \d+ Personen|Eine Nachricht an .+) senden$/u.test(v) ? text : v)) } : {}) } };
}

/** Für Karten, die Personen nur beim Namen kennen (Absage, Plan senden) : der Satz über alle ohne Konto, oder "". Zwei gleiche Namen : nicht gefragt. */
export async function ohneKontoSatz(namen, welt, konto = ohneKontoLesen) {
  const da = ((((welt || {}).data || {}).stammdaten || {}).mitarbeiter || []).filter((m) => m && txt(m.name)), id = new Map();
  for (const n of namen) { const t = da.filter((m) => txt(m.name).toLowerCase() === txt(n).toLowerCase()); if (t.length === 1) id.set(txt(t[0].id), txt(n)); }
  const ohne = id.size ? await konto([...id.keys()]) : []; const l = (ohne || []).map((x) => id.get(x)).filter(Boolean);
  return l.length ? `Kein aktives Konto in der App, bitte selbst anrufen: ${l.join(", ")}` : ohne === null ? NICHT_GELESEN.text : "";
}

/** Eine Karte, die verspricht « X bekommt eine Nachricht » (Antrag, Absage, Beleg, Bett …) : das Versprechen gilt nur mit Konto. Die Personen sind die, die auf der Karte oder im Schritt stehen ; wer nur « Gleichzeitig abwesend » ist, bekommt nichts und wird nicht angerufen (A1, 26.12.). */
const VERSPRICHT = /\bbekomm(?:t|en)\b[^.]*?\b(?:Nachricht|Mitteilung|Bescheid|Absage|Grund)\b/u;
/** S1 26.12 : wer ausgenommen ist, bekommt nichts ; eine Nachricht nur an die Leitung verspricht der Person nichts. Beide wurden zum Anrufen genannt. */
const UNBETEILIGT = /^Gleichzeitig abwesend$|^Nicht dabei$|, bleibt$|^Hat (?:dann|diesen Betrag) schon/u, NUR_LEITUNG = /^Geschäftsführung und Lohnbuchhaltung bekommen\b/u;
async function mitSatz(befehl, welt, konto) {
  const texte = [...(befehl.pruefungen || []).map((p) => txt(p && p.text)), ...((befehl.auftrag || {}).schritte || []).map((s) => txt(s && s.text))]; if (!texte.some((t) => VERSPRICHT.test(t) && !NUR_LEITUNG.test(t))) return befehl;
  const karte = [...texte, ...((befehl.entwurf || {}).zeilen || []).filter((z) => !UNBETEILIGT.test(txt((z || [])[0]))).map((z) => (z || []).map(txt).join(" "))].join(" \n "), ids = new Set(((befehl.auftrag || {}).schritte || []).map((s) => txt(s && s.args && s.args.maId)).filter(Boolean));
  const namen = ((((welt || {}).data || {}).stammdaten || {}).mitarbeiter || []).filter((m) => m && txt(m.name).includes(" ") && (ids.has(txt(m.id)) || karte.includes(txt(m.name)))).map((m) => m.name);
  const text = namen.length ? await ohneKontoSatz([...new Set(namen)], welt, konto) : ""; return text && text !== NICHT_GELESEN.text ? { ...befehl, pruefungen: [...(befehl.pruefungen || []), { art: "konto", stand: "offen", text }] } : befehl;
}
