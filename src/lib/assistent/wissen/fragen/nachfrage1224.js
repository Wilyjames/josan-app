// WILY FRAGT NACH (MA-1, 24.12.2026, ordre du Chef par COORD) : gelesen, aber leer ist nicht das Ende. Wer trägt es ein, und « Soll ich das Büro fragen? ».
// Nur in der App des Mitarbeiters, nur für seine eigenen Angaben. Was die Person selbst tut (Antrag, Tankgeld), bietet Wily gleich an. Ein freier Tag ist keine Lücke : keine Zeile hier.
// `frage` ist der Satz, den Wily nach dem Ja ausführt (voll1224/ma2.js, « Frag das Büro nach … »). `sofort` : das Ja ist damit gegeben, die Karte fragt nicht ein zweites Mal.
const buero = (wer, nach, dazu = "") => ({ wer, frage: "Soll ich das Büro fragen?", text: "Ja, Büro fragen", satz: `Frag das Büro nach ${nach}${dazu ? `: ${dazu}` : ""}`, sofort: true });
const selbst = (wer, frage, text, satz) => ({ wer, frage, text, satz });
const PLAN = "Den Plan macht die Einsatzleitung.";
const LUECKEN = Object.freeze([
  ["ma-f6", /Urlaubsanspruch ist noch nicht eingetragen/u, buero("Den Anspruch trägt die Verwaltung ein.", "meinem Urlaubsanspruch", "Er ist in der App noch nicht eingetragen")],
  ["ma-f13", /noch nicht da/u, buero("Die Abrechnung stellt die Lohnbuchhaltung bereit.", "meiner Lohnabrechnung", "Sie ist in der App noch nicht da")],
  ["ma-f14", /kein Führerschein hinterlegt/u, buero("Den Führerschein trägt der Fuhrpark ein.", "meinem Führerschein", "Er ist in der App nicht hinterlegt")],
  ["ma-f14", /kein Nachweis hinterlegt/u, buero("Nachweise legst du im Profil ab, oder die Verwaltung trägt sie ein.", "meinen Nachweisen", "In der App ist keiner hinterlegt")],
  ["ma-f23", /keine Schutzausrüstung eingetragen/u, buero("Die Ausgabe trägt die Verwaltung ein.", "meiner Schutzausrüstung", "In der App ist keine auf meinen Namen eingetragen")],
  ["ma-f28", /keine kommende Schulung/u, buero("Schulungen trägt die Verwaltung ein.", "meiner nächsten Schulung", "In der App ist keine eingetragen")],
  ["ma-f7", /keine Unterkunft zugeordnet/u, buero("Die Unterkunft teilt das Büro zu.", "meiner Unterkunft", "In der App ist keine zugeordnet")],
  ["ma-f2", /keine kommende Schicht/u, buero(PLAN, "meiner nächsten Schicht", "In meinem Plan steht keine")],
  [/^ma-f(?:1|11|17|20|22|2)$/u, /keine kommende Schicht|steht keine Schicht mehr/u, buero(PLAN, "meiner nächsten Schicht", "In meinem Plan steht keine")],
  ["ma-f2", /kein Treffpunkt eingetragen/u, buero("Den Treffpunkt trägt die Einsatzleitung ein.", "meinem Treffpunkt", "Er ist in der App noch nicht eingetragen")],
  ["ma-f22", /eine Nummer ist nicht eingetragen|steht gerade keine Nummer/u, buero("Die Nummer trägt die Einsatzleitung ein.", "der Nummer von meinem Ansprechpartner", "Sie ist in der App nicht eingetragen")],
  ["ma-f27", /keine Tankanfrage gestellt/u, selbst("Das beantragst du selbst im Bereich Tank.", "Willst du jetzt Tankgeld beantragen?", "Ja, Tankgeld", "Ich muss tanken")],
  ["ma-f16", /keinen Vorschuss beantragt/u, selbst("Das beantragst du selbst.", "Willst du jetzt einen Vorschuss beantragen?", "Ja, Vorschuss", "Ich brauche einen Vorschuss")],
  ["ma-f26", /keine Krankmeldung da/u, selbst("Die schickst du selbst.", "Willst du dich jetzt krank melden?", "Ja, krank melden", "Ich bin krank")],
  ["ma-f26", /kein Urlaubsantrag da|kein Antrag da/u, selbst("Anträge stellst du selbst.", "Willst du jetzt Urlaub beantragen?", "Ja, Urlaub", "Ich möchte Urlaub beantragen")],
]);
/** → { wer, frage, text, satz, sofort? } | null. PUR. */
export function nachfrageFuer(id, a) {
  if (!a || a.gemessen === false || a.recht || a.rueckfrage) return null; const alles = [a.kopf, ...(a.zeilen || []).map((z) => z && z.text)].filter(Boolean).join(" ");
  const t = LUECKEN.find(([w, re]) => (typeof w === "string" ? w === id : w.test(id)) && re.test(alles)); return t ? t[2] : null;
}
