// ============================================================
//  APP DER LEUTE, AUS DER PRÜFUNG VON Z0 (MA-3, 25.12.2026, Pass 1 und 2). PUR. Gerufen von maMeint1225.js, zuerst.
//  Eine Karte beantragte Urlaub statt Überstunden abzubauen, ein kaputtes eigenes Auto wurde ein Schaden am Firmenwagen, neue Schuhe gingen ohne Größe ans Büro. Fehlt eine Angabe, fragt Wily.
// ============================================================
const gross = (s) => `${s.slice(0, 1).toUpperCase()}${s.slice(1)}`, PSA = "(?:sicherheits|arbeits|warn|regen)?(?:schuhe?|stiefel|hose|jacke|weste|handschuhe?)";
/** Ein Vorschuss mit seinem Grund ist eine einzige Bitte : « brauche vorschuss zweihundert euro, auto kaputt ». Nur wenn das zweite Stück kein Firmenwagen und keine eigene Bitte ist. */
export const VORSCHUSS_GRUND = /^(?!.*\b(?:kastenwagen|kombi|transporter|sprinter|firmenwagen|kleinwagen|bus\s*\d|melde?|schreib|sag)\b)(.*\bvorschuss\b[^,;.]*?)\s*[,;.]\s*(?:weil\s+|denn\s+|wegen\s+)?((?:mein\p{L}*\s+|das\s+|die\s+|der\s+)?(?:privat\p{L}*\s+)?(?:auto|wagen|waschmaschine|kühlschrank|miete|heizung|handy|zahn|kind|familie|strom)\b.*)$/iu;
/** « schick mir plan für nächste woche und wo ich penn » : der Plan und das Bett, zwei Fragen. */
export const PLAN_BETT = /^((?:schick|zeig|gib)\p{L}*\s+(?:mir\s+)?(?:den\s+|mein\p{L}*\s+)?(?:einsatz)?plan(?!\p{L}).*?)\s+und\s+wo\s+(?:ich\s+)?(?:penn|schlaf|wohn|übernacht)\p{L}*(?:\s+ich)?$/iu;
/** → null · { satz } · { kopf, mehr, frage, chips } */
export function maPass(roh) {
  const t = String(roh || "").trim().replace(/[\s.!?]+$/u, ""); let m; if (!t || t.length > 200 || /:\s/u.test(t)) return null;
  if ((m = VORSCHUSS_GRUND.exec(t)) && !/\?/u.test(roh)) return { satz: `${gross(m[1].trim())} weil ${m[2].trim().replace(/^(auto|wagen|handy)\b/iu, (w) => `mein ${gross(w.toLowerCase())}`)}` };
  //  Überstunden abbauen ist kein Urlaub
  if (/\b(?:frei|freie?n?|abbau\p{L}*|abfeier\p{L}*|abbummel\p{L}*|freizeitausgleich)\b/iu.test(t) && /(?:\b|\B(?=[äöüÄÖÜ]))(?:überstunden|stundenkonto|zeitkonto|plusstunden|freizeitausgleich)\b/iu.test(t) && !/^(?:wie|wer|was|hab|wann|kann\s+man)/iu.test(t) && /\b(?:will|möchte|nehm\p{L}*|brauch\p{L}*|tage?|abbau\p{L}*|abfeier\p{L}*|abbummel\p{L}*)\b/iu.test(t)) return { satz: `Mein Anliegen: Ich möchte Überstunden abbauen: ${gross(t)}` };
  if (/\burlaub\b/iu.test(t) && /\b(?:chef|büro|er|sie|jemand)\b.*\b(?:ja\s+gesagt|zugesagt|genehmigt|entschieden|erlaubt)\b/iu.test(t) && /\b(?:oder|schon|noch\s+(?:nix|nichts|nicht))\b/iu.test(t)) return { satz: "Wie steht es um meine Anträge?" };
  if ((m = new RegExp(`(${PSA})(?![\\p{L}])`, "iu").exec(t)) && /\b(?:kaputt|loch|löcher|zerrissen|durch|undicht|hin)\b/iu.test(t) && /\bbrauch\p{L}*\b/iu.test(t) && !/\d|größe|gr\.|\b(?:zwei|drei|vier|fünf|sechs)und/iu.test(t)) { const w = gross(m[1].toLowerCase()); return { kopf: "Für neue Schutzkleidung braucht das Büro deine Größe.", mehr: [`Schreib zum Beispiel: Ich brauche neue ${w}, Größe ${/schuh(?!.*hand)|stiefel/iu.test(m[1]) && !/hand/iu.test(m[1]) ? "43" : "L"}`], frage: "Welche Größe hast du?", chips: [{ text: "Ohne Größe senden", frage: `Mein Anliegen: ${gross(t)}, bitte nach meiner Größe fragen` }] }; }
  return null;
}
