// « WARUM STEHT DAS DA? » auf Heute (MA-1, 24.12.2026) : Wily erklärt, was dort offen ist, aus derselben Liste (maHeute/offenMerken1224.js). PUR ; hier wird nichts gelesen und nichts geschrieben.
import { offenLesen } from "../maHeute/offenMerken1224.js";
import { txt } from "./handelnBueroHilfe.js";

// Der Grund und wann die Zeile geht. Der Schlüssel ist der Anfang der id, die Heute vergibt.
const GRUND = Object.freeze([
  [/^psa/u, "Vor jeder Schicht bestätigst du deine Schutzausrüstung. Nach deiner Bestätigung geht die Zeile weg."],
  [/^praesenz/u, "Du bist Sakra und meldest, wer von deinem Team da ist. Sind alle gemeldet, geht die Zeile weg."],
  [/^einweisung/u, "Für diese Schicht ist eine Einweisung Pflicht. Mit dem Nachweis geht die Zeile weg."],
  [/^(?:faden-)?ln/u, "Zu diesen Schichten fehlt noch der Leistungsnachweis. Ist er hochgeladen, geht die Zeile weg."],
  [/^(?:faden-)?(?:bestaetigen|schicht)/u, "Der Plan ist da und wartet auf deine Antwort. Nach deiner Bestätigung geht die Zeile weg."],
  [/^(?:faden-)?unterschreiben/u, "Ein Dokument wartet auf deine Unterschrift. Danach geht die Zeile weg."],
  [/^unterweisung/u, "Diese Unterweisung musst du lesen und bestätigen. Danach geht die Zeile weg."],
  [/^fg/u, "Dein Fahrer muss wissen, ob du mitfährst. Nach deiner Antwort geht die Zeile weg."],
  [/^(?:faden-)?tankbeleg/u, "Du hast Tankgeld bekommen und der Beleg fehlt noch. Ist er hochgeladen, geht die Zeile weg."],
  [/^verfuegbarkeit/u, "Das Büro plant die nächsten drei Wochen und braucht deine freien Tage. Sind sie eingetragen, geht die Zeile weg."],
  [/^(?:glied-|weg-)?(?:fahrt|fahrzeug)/u, "Mit diesem Auto oder dieser Fahrt stimmt etwas nicht. Ist es geklärt, geht die Zeile weg."],
  [/^(?:faden-|zeit)/u, "Hier fehlt noch etwas von dir. Ist es erledigt, geht die Zeile weg."],
]);
const sauber = (s) => txt(s).replaceAll(" · ", ", ").replace(/\s*—\s*/gu, ": ");
const name = (z) => sauber(z.verb);
export const WARUM_DA = /^(?:warum|wieso|weshalb)\s+(?:steht|seh\S*|kommt|ist)\s+(?:ich\s+)?(?:das|dies\S*|es)(?:\s+(?:da|hier|dort|bei\s+mir|auf\s+heute|so))*\s*[?.!]*$/iu;
const EINE = /^warum\s+steht\s+„([^“]+)“\s+auf\s+heute\??$/iu;
/** → die Antwort (Form von F), oder null : ein anderer Satz. */
export function warumDa(q, { maId, F, heute }) {
  const eine = EINE.exec(q); if (!eine && !WARUM_DA.test(q)) return null; const l = offenLesen(maId);
  if (!l) return F("Deine Liste auf Heute ist gerade nicht gelesen.", { mehr: ["Frag mich gleich noch einmal."], gesten: [heute] });
  if (!l.length) return F("Auf Heute ist gerade nichts offen.", { mehr: ["Meinst du etwas anderes? Sag mir, was dort steht."] });
  const z = eine ? l.find((x) => name(x) === eine[1]) : l.length === 1 ? l[0] : null; if (eine && !z) return F("Das steht nicht mehr auf Heute.", { gesten: [heute] });
  if (z) return F(`${name(z)}${z.sub ? `: ${sauber(z.sub)}` : ""}.`, { mehr: [(GRUND.find(([re]) => re.test(z.id)) || GRUND.at(-1))[1]], gesten: [heute] });
  return F("Auf Heute stehen mehrere Sachen.", { frage: "Welche meinst du?", chips: l.slice(0, 6).map((x) => ({ text: name(x), frage: `Warum steht „${name(x)}“ auf Heute?` })) });
}
