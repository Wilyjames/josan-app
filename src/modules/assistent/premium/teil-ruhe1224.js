// 24.12.2026 (ordre du Chef, 17:15 : « fais attention au CSS ») — L'ÉCRAN DE WILY, CALME. En dernier dans Stil.jsx, donc sous la même clé
// (josan:assistent_premium_1213). Trois parties : BEIDE (toutes les largeurs) et TELEFON (≤ 640 px) par MA-TELEFON, BÜRO (≥ 641 px) par CSS-BUERO.
// Une seule idée : la réponse d'abord. Un fait = un mot gris et sa valeur nette ; un seul bouton plein, celui de la question posée ; un seul cadre.
// Jetons de l'app seulement ; cibles du doigt ≥ --tap ; aucun px hors des traits de 1px.
const P = 'body[data-ap="1213"] .shell .content .ja.ja-gross';
const KI = '[data-anker="assistent.ki-schalter"]';
const R = '.ja-reiter[data-anker="assistent.reiter"][data-anker]';

/* BEIDE */
/** Die Antwort, in jeder Breite (`P` : wo der Assistent steht, Büro oder Mitarbeiter-App). */
export const antwort = (P) => `
${P} .ja-antwort .ja-satz{padding:var(--sp-2) 0;font-weight:500;line-height:1.45;color:var(--tinte)}
${P} .ja-antwort .ja-satz+.ja-satz{border-top:1px solid var(--linie-weich)}
${P} .ja-antwort .ja-satz .ja-satz-w{font-weight:400;color:var(--tx-muted)}
${P} .ja-antwort .ja-satz-tun{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);padding:0}
${P} .ja-antwort .ja-satz-tun>span{flex:1 1 auto;min-width:0;padding:var(--sp-2) 0}
${P} .ja-antwort .ja-satz-tun>.ja-tun{flex:0 0 auto;min-height:var(--tap);padding:0 0 0 var(--sp-2);border:0;background:none;box-shadow:none;color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:650;white-space:nowrap;text-decoration:underline;text-decoration-color:var(--linie);text-underline-offset:.25em;cursor:pointer}
${P} .ja-antwort .ja-satz-tun>.ja-tun:hover{text-decoration-color:currentColor}
${P} .ja-antwort .ja-satz-tun>.ja-tun:focus-visible{text-decoration-color:currentColor}
${P} .ja-antwort .ja-block:has(>.ja-satz){gap:0}
${P} .ja-antwort .ja-block>.ja-satz~.ja-quelle{margin-top:var(--sp-2)}
${P} .ja-antwort .ja-block-t,${P} .ja-antwort .ja-hinweise-t,${P} .ja-briefing{font-size:var(--fs-sm);letter-spacing:0;text-transform:none}
${P} .ja-antwort .ja-pille{letter-spacing:0;text-transform:none}
${P} .ja-antwort .ja-rueck .ja-chips>.ja-chip:first-child{border-color:var(--rfa-nacht,var(--tinte));background:var(--rfa-nacht,var(--tinte));color:var(--rfa-nacht-tx,var(--flaeche))}
${P} .ja-frage .ja-ic:not(.ja-ic-an){background:transparent;opacity:.7}
`;

/** Die Antwort am Telefon, ohne @media. */
export const antwortTelefon = (P) => `${P} .ja-antwort{gap:var(--sp-3);padding:var(--sp-4);box-shadow:var(--sh-1)}
${P} .ja-antwort-kopf{min-height:0;padding-bottom:0;border-bottom:0}
${P} .ja-antwort .ja-verstanden{flex-wrap:nowrap;align-items:baseline;gap:var(--sp-2);margin:0;padding:0;border:0}
${P} .ja-antwort .ja-verstanden .ja-chips{gap:0 var(--sp-3)}
${P} .ja-antwort .ja-verstanden .ja-vst-chip{min-height:calc(var(--tap) * .6);padding:0;border:0;border-radius:0;background:none;box-shadow:none;font-size:var(--fs-sm);font-weight:600;text-decoration:underline;text-decoration-color:var(--linie);text-underline-offset:.25em}
${P} .ja-antwort .ja-karten{gap:0}
${P} .ja-antwort .ja-karte{padding:var(--sp-2) 0;border:0;border-radius:0;background:none}
${P} .ja-antwort .ja-karte+.ja-karte{border-top:1px solid var(--linie-weich)}
${P} .ja-antwort .ja-nam{padding:0;border:0;background:none;font-weight:500}
${P} .ja-antwort .ja-namen{gap:var(--sp-1) 0}
${P} .ja-antwort .ja-nam:not(:last-child)::after{content:",\\00a0"}
${P} .ja-antwort .ja-hinweise{padding:var(--sp-3)}
${P} .ja-antwort .ja-woher{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-4)}
${P} .ja-antwort .ja-woher .ja-chip{min-height:var(--tap);padding:0;border:0;background:none;box-shadow:none;font-size:var(--fs-sm);font-weight:600;text-decoration:underline;text-underline-offset:.2em}
${P} .ja-antwort .ja-rueck .ja-chips,${P} .ja-antwort .ja-gesten{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-2)}
${P} .ja-antwort .ja-rueck .ja-chips>.ja-chip,${P} .ja-antwort .ja-gesten>.ja-btn{width:100%;min-height:calc(var(--tap) + var(--sp-1));justify-content:center;border-radius:var(--r-m);font-size:var(--fs-md);font-weight:650;text-align:center}
${P} .ja-frage{max-width:88%;padding:var(--sp-2) var(--sp-1) var(--sp-2) var(--sp-4);box-shadow:none}
${P} .jar{padding:0}
${P} .jar-btn{border-radius:var(--r-m)}
${P} .ja-beispiele{display:flex;flex-direction:column;gap:0;margin:0;padding:0;border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche);overflow:hidden}
${P} .ja-beispiele>.ja-chip{width:100%;max-width:none;min-height:calc(var(--tap) + var(--sp-1));padding:var(--sp-2) var(--sp-4);border:0;border-radius:0;background:none;box-shadow:none;font-size:var(--fs-md);font-weight:500;line-height:1.35;text-align:left;justify-content:flex-start}
${P} .ja-beispiele>.ja-chip+.ja-chip{border-top:1px solid var(--linie-weich)}`;

/* TELEFON */
const TELEFON = `
@media (max-width:40rem){
${P}{padding-inline:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible}
${P}>:not(.ja-eingabe):not(${KI}):not(.ja-zustimmung):not(.ja-hinweis){margin-inline:0;padding-inline:0}
${P}>.ja-zustimmung,${P}>.ja-hinweis{margin:var(--sp-2) 0;padding:var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche)}
${P}>.ja-zustimmung .ja-gesten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
${P}>.ja-eingabe{margin-inline:0;padding:var(--sp-3) 0;border-top:0;background:var(--grund);box-shadow:0 0 0 var(--sp-5) var(--grund);clip-path:inset(0 calc(var(--sp-5) * -1))}
${P}>.ja-eingabe .ja-inp{padding-inline:var(--sp-3)}
${P} .jah>[data-anker="assistent.heute.morgen"]{padding:0;border:0;border-radius:0;background:none;box-shadow:none}
${P} .jah>[data-anker="assistent.heute.morgen"]>.zn.zn{padding:0;border:0;background:none;box-shadow:none}
${P}::before,${P} .ja-buehne::before{content:none}
${P} .ja-buehne{padding:var(--sp-3) 0;border:0;border-radius:0;background:none;overflow:visible}
${P}:has(>${KI}) .ja-buehne{padding-right:calc(var(--tap) + var(--sp-4))}
${P} .ja-buehne .ja-titel{font-size:var(--fs-xl)}
${P}>${KI}{position:absolute;top:var(--sp-3);right:0;margin:0;padding:0}
${P} [data-anker="assistent.ki-schalter-knopf"]{width:calc(var(--tap) + var(--sp-3));height:var(--tap);min-height:var(--tap);padding:0;flex-wrap:wrap;align-content:flex-start;justify-content:center;gap:0 var(--sp-1);overflow:hidden;box-shadow:none}
${P} [data-anker="assistent.ki-schalter-knopf"]::before{order:-2}
${P} [data-anker="assistent.ki-schalter-knopf"]::after{content:"KI";order:-1;line-height:calc(var(--tap) - .125rem)}
${P} ${R}{display:flex;flex-wrap:nowrap;justify-content:space-between;align-self:stretch;gap:0;margin:0;padding:0;border:0;border-bottom:1px solid var(--linie);border-radius:0;background:none;overflow:visible}
${P} ${R}>.ja-reit{flex:0 1 auto;min-width:0;min-height:var(--tap);margin:0 0 -1px;padding:0 var(--sp-1);border:0;border-bottom:.125rem solid transparent;border-radius:0;background:none;box-shadow:none;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:600;letter-spacing:-.01em;white-space:nowrap}
${P} ${R}>.ja-reit.ja-reit-an{border-bottom-color:var(--akzent);background:none;box-shadow:none;color:var(--tinte);font-weight:700}
${P} .ja-faden{gap:var(--sp-5);padding:var(--sp-3) 0 var(--sp-4)}
${P} .ja-briefing{padding:0}
${P} .ja-briefing::before,${P} .ja-briefing::after{content:none}
${antwortTelefon(P)}
${P} .ja-fuss{padding:var(--sp-3) 0;background:none}
}
`;

/** Mitarbeiter-App (AssistentFrage ohne `gross`, nie data-ap) : dieselbe Antwort, gesetzt von JosanHoert.jsx, sobald der Assistent da ist. */
const M = ".maapp .macontent .ja.ja.ja";
export const RUHE_MA = `${antwort(M)}${antwortTelefon(M)}
${M} .ja-antwort{border:1px solid var(--linie-weich);border-radius:var(--r-m)}
${M} .ja-antwort .ja-kopf{font-size:var(--fs-lg);line-height:1.35}
${M} .ja-antwort-kopf .ja-wer{letter-spacing:0;text-transform:none}
${M} .ja-antwort .ja-vst-wort{letter-spacing:0;text-transform:none}
${M} .ja-antwort .ja-hinweise{padding:var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--grund)}
${M} .jar em{font-style:normal}
`;

export default antwort(P) + TELEFON;
