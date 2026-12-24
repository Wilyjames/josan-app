// UN APPUI SUFFIT (josan:loesung_knopf_1224, 24.12.2026) — un rappel part sans deuxième « Ja » seulement s'il ne touche que des personnes que la réponse montrait. PUR.
// L'ordre relit tout lui-même (une autre semaine, une ligne de plus) : une nouvelle par personne se réduit à celles qui sont montrées ; sinon, quelqu'un de plus, et la carte se montre comme avant.
import { darin } from "./namenDarin1224.js";

/** @param sofort true (l'effet entier était dit) ou { nur: [les lignes montrées] } ; `befehl` : l'ordre préparé, avec ses destinataires */
export function nurGezeigt(sofort, befehl, welt) {
  if (sofort === true) return true; if (!sofort || !Array.isArray(sofort.nur)) return false;
  const leute = (((welt || {}).data || {}).stammdaten || {}).mitarbeiter || [], a = (befehl && befehl.auftrag) || {}, e = (befehl && befehl.entwurf) || {};
  const trifft = darin([JSON.stringify(a.schritte || []), JSON.stringify(e.zeilen || []), JSON.stringify(a.vorschau || [])].join(" "), leute, { ids: true }), gezeigt = darin(sofort.nur.join(" | "), leute);
  return trifft.size > 0 && [...trifft].every((n) => gezeigt.has(n));
}

const klein = (n) => String(n || "").replace(/\s+/g, " ").trim().toLowerCase();
/** Une nouvelle par personne (`sende`, handelnEmpfaenger.js) : seulement les personnes montrées, dans les envois, la note et le brouillon. `sofort.wer` : celles que le bouton annonce ; qui ne reçoit rien est nommé.
 *  L'ordre garde sa mesure (`nurGezeigt`) : la relecture avant l'envoi (handelnFrisch.js) le réduit de la même façon. Un autre ordre, ou personne en commun : lui-même. */
export function aufGezeigte(sofort, befehl, welt) {
  const a = befehl && befehl.auftrag, l = (a && a.schritte) || []; if (!sofort || sofort === true || !Array.isArray(sofort.nur) || !(befehl && befehl.gruppe) || !l.length || !l.every((s) => s.args && (s.porte === "sende" || Array.isArray(s.args.namen)))) return befehl;
  const leute = (((welt || {}).data || {}).stammdaten || {}).mitarbeiter || [], gezeigt = darin(sofort.nur.join(" | "), leute), drin = (n) => gezeigt.has(klein(n));
  const alle = l.filter((s) => s.porte === "sende"), an = alle.filter((s) => drin(s.args.anName)); if (!an.length) return befehl;
  const namen = an.map((s) => s.args.anName), n = namen.length, ohne = (sofort.wer || []).filter((w) => !namen.some((x) => klein(x) === klein(w)));
  const pruefungen = [...(befehl.pruefungen || []).map((p) => (p && p.art === "empfaenger" && p.stand === "ok" ? { ...p, text: n === 1 ? "Empfänger gefunden." : `Empfänger gefunden: ${n}` } : p)), ...(ohne.length ? [{ art: "nicht_erinnert", stand: "offen", text: `Keine Nachricht an ${ohne.join(", ")}: nichts mehr offen oder kein Konto in der App.` }] : [])];
  return { ...befehl, nurGezeigt: sofort, pruefungen,
    ...(befehl.entwurf ? { entwurf: { ...befehl.entwurf, zeilen: (befehl.entwurf.zeilen || []).map((z) => (/^An(?: \(\d+\))?$/.test(z[0]) ? [n === 1 ? "An" : `An (${n})`, namen.join(", ")] : z)) } } : {}),
    auftrag: { ...a, schritte: l.filter((s) => s.porte !== "sende" || an.includes(s)).map((s) => (s.porte === "sende" ? s : { ...s, args: { ...s.args, namen: s.args.namen.filter(drin) } })), vorschau: n === alle.length ? a.vorschau : [n === 1 ? `Eine Nachricht an ${namen[0]} senden` : `Je eine Nachricht an ${n} Personen senden`, ...(a.vorschau || []).slice(1)] } };
}
