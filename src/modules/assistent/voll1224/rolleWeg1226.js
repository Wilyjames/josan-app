// Z0, 26.12.2026 — GEBEN ODER NEHMEN ? « Nehmen Sie Dario die Rechte für den Fuhrpark wieder weg » hieß auf der Karte « Ändere die Rolle auf Fuhrpark » : das Gegenteil. Hier steht einmal, woran man das Nehmen erkennt. PUR.
const NEHMEN = /(?:^|[^\p{L}])(?:nimm|nimmt|nehm\p{L}*|weg|weggenommen|wegnehm\p{L}*|wegzunehmen|abnehm\p{L}*|abgenommen|zurücknehm\p{L}*|entzieh\p{L}*|entzog\p{L}*|entzug|entfern\p{L}*|streich\p{L}*|gestrichen|lösch\p{L}*|aberkenn\p{L}*|verlier\p{L}*|nimmer|raus|runter|los|ab)(?!\p{L})|(?:nicht|nich|net|ned|nit|kein\p{L}*|koa|koin\p{L}*)\s+(?:\S+\s+){0,3}(?:mehr|länger)(?!\p{L})/iu;
/** « nimm ihn als Teamleiter », « nimm ihn in den Fuhrpark auf » : das gibt. */
const GEBEN = /(?:^|[^\p{L}])(?:nimm|nehm\p{L}*)(?!\p{L}).*\s(?:als|auf|dazu|rein|hinein)(?!\p{L})|(?:^|[^\p{L}])ab\s+(?:jetzt|sofort|heute|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|nächste\p{L}*|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|dem|\d)/iu;
const NEU = /(?:^|[^\p{L}])(?:sondern|stattdessen|dafür)\s+(.+)$/iu;
export const rolleWeg = (s) => { const t = String(s || ""); if (NEU.test(t)) return false; return NEHMEN.test(GEBEN.test(t) ? t.replace(/(?:^|[^\p{L}])(?:nimm|nehm\p{L}*|ab)(?!\p{L})/giu, " ") : t); };
/** « nicht mehr Fuhrpark, sondern Teamleiter » : die Rolle nach « sondern » gilt. */
export const rolleNeu = (s) => { const m = NEU.exec(String(s || "")); return m ? m[1] : null; };
/** Der Satz für die Karte « Rolle ändern ». */
export const rollenSatz = (wer, rolle, s) => (rolleWeg(s) ? `Nimm ${wer} die Rolle${rolle && rolle !== "Mitarbeiter" ? ` ${rolle}` : ""}` : `Ändere die Rolle von ${wer}${rolle ? ` auf ${rolle}` : ""}`);
/** « fuhrparkrechte » : zwei Wörter, damit die Abteilung zu hören ist. */
export const rollenText = (s) => String(rolleNeu(s) || s || "").replace(/(\p{L}{4,})(rechte?n?|zugriff|rolle)(?!\p{L})/giu, "$1 $2");
