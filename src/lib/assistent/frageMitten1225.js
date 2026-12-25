// S2, 25.12.2026 — Eine Frage, deren Fragewort mitten im Satz steht : « bus 5 wann kommt der endlich », « is das immer noch der parkplatz oder wurd das geändert ». Daraus wird nie ein Auftrag.
const MITTEN = /\bbis\s+wann\s+(?:muss|müssen|kann|soll|darf|ist|is|läuft|geht|hat|haben)\b|(?:^|\s)(?:wann|wieso|warum|weshalb)\s+(?:is|ist|sind|kommt|kommen|geht|muss|müssen|kann|darf|soll|wird|war|hat|läuft|endet)(?!\p{L})|\b(?:is|ist)\s+(?:das|der|die|dat|des)\s+(?:immer\s+)?noch\b|\boder\s+(?:wurde?|is|ist|hat)\s+(?:das|der|die|dat|des|es)\b/iu;
// « frag ihn, wann er kommt », « sag allen: wann ist Schluss » : die Frage gehört in die Nachricht.
const WEITERGEBEN = /^(?:bitte\s+)?(?:sag|frag|schreib|schick|gib|teil|klär|find|erinner|notier|weise?|leg|trag)\p{L}*\s|:\s/iu;
export const frageMitten = (s) => MITTEN.test(String(s || "")) && !WEITERGEBEN.test(String(s || "").trim());
