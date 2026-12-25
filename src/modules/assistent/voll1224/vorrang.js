// MA-3 (24.12.2026) — Le fil (unterwegs.js) demande si un ordre du Mitarbeiter passe avant la réécriture d'une question, sans importer ma.js, qui lit lui-même unterwegs.js : pas de boucle au chargement.
let pruefer = null, kurz = null, netz = null, erzaehlt = null;
export const vorrangSetzen = (fn, k, n, e) => { pruefer = fn; kurz = k; netz = n; erzaehlt = e; };
/** Sind die Karten der Leute geladen? Ohne sie wäre ein umgeschriebener Satz ein Satz für niemanden. */
export const maKartenDa = () => !!pruefer;
export const maErzaehlt = (satz) => (erzaehlt && erzaehlt(satz)) || null;
export const maMeldung = (satz) => (netz && netz(satz)) || null;
export const maKurz = (satz, M = null) => (kurz && kurz(satz, M)) || null;
export const maVorrang = (satz, M = null) => /^Wie viel Feiertagszuschlag bekomme ich\b/u.test(satz) || !!(pruefer && pruefer(satz, M));
/** « wieder da », « hat sich erledigt », « doch nicht » : wirklich nichts zu melden. */
export const maErledigt = (satz) => /\b(?:erledigt|repariert|gefunden|geklärt|doch\s+nicht|nicht\s+mehr|kein\S*\s+(?:problem|unfall|schaden|panne)|alles\s+(?:gut|ok|okay|klar|in\s+ordnung)|wieder\s+(?:gut|ok|okay|ganz|heil|da|gesund)|nichts|niemand|genug)(?![\p{L}])/iu.test(satz);
const DEUTSCH = /\b(?:ist|sind|der|die|das|den|kein\S*|nicht|fehlt|fehlen|brauch\S*|kaputt|hab\S*|leer|für|noch|alles?|weg|auf|aus|bitte|verloren|gebrochen|durch\S*)(?![\p{L}])/iu;
/** Eine Sache fehlt oder ist kaputt : die Worte der Person, als Karte ; in einer anderen Sprache steht der deutsche Satz davor, das Büro muss ihn lesen können. « ? » oder ein Fragewort : eine Frage. */
export const maSache = (satz, deutsch) => { const s = String(satz || "").replace(/[\s.!]+$/u, "").trim(); return s.length < 4 || /\?|\b(?:wo|wer|wem|wen|wie|was|wann|warum|welche\S*|when|where|who|what|how)\b/iu.test(s) ? null : `Schreib der Disposition: ${DEUTSCH.test(s) ? `${s[0].toUpperCase()}${s.slice(1)}` : `${deutsch}. Gesagt: ${s}`}`; };
