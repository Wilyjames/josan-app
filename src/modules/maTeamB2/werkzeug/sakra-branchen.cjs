#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B2 — du brut au BRANCHÉ, pour le Sakra-Kanal.
//  Lit brut/TeamSakraBrut.jsx (NON retouché) et écrit TeamSakra.jsx : cadre, classes et
//  icônes du brut ; seules les zones de données changent (en-tête + épinglé, fil, saisie),
//  repérées par leurs balises. Relancer après chaque conversion.
//  Usage : node src/modules/maTeamB2/werkzeug/sakra-branchen.cjs
// ============================================================
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "..");
const roh = fs.readFileSync(path.join(DIR, "brut/TeamSakraBrut.jsx"), "utf8").split("\n");

const idx = (re, ab = 0) => { const i = roh.findIndex((l, k) => k >= ab && re.test(l)); if (i < 0) throw new Error("repère absent : " + re); return i; };
const svgNach = (re) => { const i = idx(re); const a = idx(/<svg /, i); const e = idx(/<\/svg>/, a); return roh.slice(a, e + 1).map((l) => l.trim()).join(""); };

const iKopf = idx(/className="mx-team-ph-ch"/);
const iMsgs = idx(/id="wmsgs"/);
const iComp = idx(/className="mx-team-ph-comp/);
const iFile = idx(/id="wfile"/);
const iCap = idx(/className="mx-team-phcap"/);
const iCapEnde = idx(/<\/p>/, iCap);
if (roh[iComp - 1].trim() !== "</div>") throw new Error("fin du fil attendue avant la saisie");

const IC = {
  zurueck: svgNach(/data-a="w-back"/), kanal: svgNach(/mx-team-av mx-team-grp mx-team-sm/),
  pin: svgNach(/className="mx-team-ph-pin"/), schloss: svgNach(/className="mx-team-sys"/),
  ort: svgNach(/className="mx-team-subl"/), emoji: svgNach(/data-a="w-emot"/),
  anhang: svgNach(/data-a="w-sheet" data-v="att"/), kamera: svgNach(/data-a="w-photo"/), mikro: svgNach(/data-a="w-go"/),
};
// l'icône « send » de la maquette (team.html, const IC.send), à la forme des icônes du brut
const SENDEN = '<svg className="mx-team-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 23 12 2 3v7l15 2-15 2v7Z" /></svg>';

const kopf = `              <div className="mx-team-ph-ch">
                <button className="mx-team-ib" data-a="w-back" aria-label="Zurück" onClick={onZurueck}>${IC.zurueck}</button>
                <span className="mx-team-av mx-team-grp mx-team-sm" style={{ "--ab": "var(--mx-team-texte-115)" }}>${IC.kanal}</span>
                <span style={{ minWidth: "0", flex: "1" }}>
                  <b className="mx-team-xs">{a.name}</b>
                  <small className="mx-team-xs">{a.untertitel}</small>
                </span>
              </div>
              {a.pin && (
                <div className="mx-team-ph-pin">${IC.pin}
                  <span className="mx-team-xs mx-team-ovf"><b>{"Angeheftet"}</b>{a.pin}</span>
                </div>
              )}`;

const faden = `                <div className="mx-team-sys">${IC.schloss}{a.hinweis}</div>
                {a.nachrichten.map((n) => (
                  <Fragment key={n.id}>
                    {n.tag && <div className="mx-team-daypill">{n.tag}</div>}
                    <div className={"mx-team-m" + (n.mein ? " mx-team-me" : "") + (n.erste ? " mx-team-first" : "")}>
                      <div className="mx-team-bub" data-mid={n.id}>
                        {!n.mein && n.erste && (
                          <div className="mx-team-sender" style={{ color: n.farbe }}>{n.wer}{n.rolle && <small>{n.rolle}</small>}</div>
                        )}
                        <span className="mx-team-txt">{n.text}</span>
                        {n.bezug && <div className="mx-team-subl"><span>${IC.ort}{n.bezug}</span></div>}
                        <span className="mx-team-meta">{n.zeit}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
                {hinweis && <div className="mx-team-sys" role="status">{hinweis}</div>}`;

const eingabe = `              <form className="mx-team-ph-comp mx-team-wa" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !nurLesen) onSenden(text); }}>
                <div className="mx-team-wa-pill" id="wpill">
                  <button type="button" className="mx-team-ib" data-a="w-emot" aria-label="Emoji" aria-pressed="false" disabled>${IC.emoji}</button>
                  <textarea id="wtext" rows="1" value={text} onChange={(e) => onText(e.target.value)} disabled={nurLesen || laeuft}
                    title={nurLesen ? NUR_LESEN_SENDEN : undefined} placeholder={nurLesen ? "Nur lesen" : "Nachricht"} aria-label="Nachricht" />
                  <button type="button" className="mx-team-ib" data-a="w-sheet" data-v="att" aria-label="Anhängen" disabled>${IC.anhang}</button>
                  <button type="button" className="mx-team-ib mx-team-wcam" data-a="w-photo" aria-label="Kamera öffnen" title="Foto aufnehmen" disabled>${IC.kamera}</button>
                </div>
                {text.trim()
                  ? <button type="submit" className="mx-team-sendc mx-team-big" id="wgo" data-a="w-go" aria-label="Senden" disabled={nurLesen || laeuft}>${SENDEN}</button>
                  : <button type="button" className="mx-team-sendc mx-team-big" id="wgo" data-a="w-go" aria-label="Sprachnachricht aufnehmen" disabled>${IC.mikro}</button>}
              </form>`;

const kern = [
  ...roh.slice(6, iKopf), kopf, roh[iMsgs], faden, roh[iComp - 1], eingabe,
  ...roh.slice(iFile, iCap), ...roh.slice(iCapEnde + 1, roh.length - 3),
];

const kopfzeilen = `// BRANCHÉ — généré par werkzeug/sakra-branchen.cjs depuis brut/TeamSakraBrut.jsx : NE PAS ÉDITER À LA MAIN.
// Sakra-Kanal vu par le MA (CH-05, LN-01) : en-tête, épinglé, fil, saisie. Cadre, classes et icônes : ceux du brut.
// Données : maSakraAnsicht (kanalSichtFuerLeser). Le Sakra écrit au canal ; en viewAs (nurLesen) rien ne part.
// Réactions, pièces jointes, photo et message vocal : inactifs (non branchés ici). La légende de démo est retirée.
import { Fragment } from "react";

export const NUR_LESEN_SENDEN = "Nur lesen: Aus dieser Ansicht wird nichts gesendet.";

export default function TeamSakra({ ansicht: a, text = "", laeuft = false, hinweis = null, nurLesen = false,
  onText = () => {}, onSenden = () => {}, onZurueck = undefined }) {
  if (!a) return null;
  return (
    <div className="mx-team mx-team-embed">`;

fs.writeFileSync(path.join(DIR, "TeamSakra.jsx"), [kopfzeilen, ...kern, "  );", "}", ""].join("\n"));
console.log("TeamSakra.jsx écrit (" + kern.length + " blocs)");
