// ============================================================
//  DER ZWILLING LÖST · IN WELCHEM STAND IST DER LEISTUNGSNACHWEIS ? (JUMEAU-3, 25.12.2026 ; Chef : « pareil pour les Leistungsnachweise »). PUR.
//  Der Satz der Zeile sagt es (« 2 Tage fehlen, 1 Tag eingereicht, noch nicht geprüft ») : eine Woche kann mehreres zugleich sein, und jeder Stand hat seine Knöpfe.
//  Eine einzige Stelle für u-erinnern.js, u-nachweise.js und u-aufgabe.js. Ohne Satz : er fehlt.
// ============================================================
const txt = (v) => String(v ?? "").trim();
const LIEGT = /nicht geprüft|wartet auf (?:die |eine )?Prüfung|zu prüfen/iu, ZURUECK = /\babgelehnt\b|zurückgegeben/iu, SIGN = /(?:wartet|warten) auf die Unterschrift|zur Unterschrift/iu, FEHLT = /\bfehl(?:t|en)\b/iu;
/** → { liegt, abgelehnt, unterschrift, fehlt } ; mindestens eins ist wahr. « Abgelehnt: Unterschrift fehlt » ist abgelehnt, der Rest ist der Grund. */
export function lnStand(d) {
  const g = txt(d && typeof d === "object" ? d.grund : d); if (/^ln:kl:/u.test(txt(d && d.id))) return { liegt: true, abgelehnt: false, unterschrift: false, fehlt: false };
  if (/^Abgelehnt\b/iu.test(g)) return { liegt: false, abgelehnt: true, unterschrift: false, fehlt: false };
  const liegt = LIEGT.test(g), abgelehnt = ZURUECK.test(g), unterschrift = SIGN.test(g); return { liegt, abgelehnt, unterschrift, fehlt: FEHLT.test(g) || !(liegt || abgelehnt || unterschrift) };
}
/** Der eine Stand, den alle diese Dinge haben ; sonst "". */
export function lnNur(dinge) { const s = new Set((Array.isArray(dinge) ? dinge : []).flatMap((d) => Object.entries(lnStand(d)).filter(([, v]) => v).map(([k]) => k))); return s.size === 1 ? [...s][0] : ""; }
