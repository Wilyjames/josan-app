#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B2 — du brut au BRANCHÉ, pour le Schwarzes Brett.
//  Lit brut/TeamBrettBrut.jsx (NON retouché) et écrit TeamBrett.jsx : cadre, classes et
//  icônes du brut ; seules l'en-tête et le fil changent (repérés par leurs balises).
//  Le pied « Schwarzes Brett · nur lesen » reste celui du brut. Relancer après chaque conversion.
//  Usage : node src/modules/maTeamB2/werkzeug/brett-branchen.cjs
// ============================================================
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "..");
const roh = fs.readFileSync(path.join(DIR, "brut/TeamBrettBrut.jsx"), "utf8").split("\n");

const idx = (re, ab = 0) => { const i = roh.findIndex((l, k) => k >= ab && re.test(l)); if (i < 0) throw new Error("repère absent : " + re); return i; };
const svgNach = (re) => { const i = idx(re); const a = idx(/<svg /, i); const e = idx(/<\/svg>/, a); return roh.slice(a, e + 1).map((l) => l.trim()).join(""); };

const iKopf = idx(/className="mx-team-ph-ch"/);
const iMsgs = idx(/id="wmsgs"/);
const iRec = idx(/className="mx-team-ph-rec"/);
const iCap = idx(/className="mx-team-phcap"/);
const iCapEnde = idx(/<\/p>/, iCap);
if (roh[iRec - 1].trim() !== "</div>") throw new Error("fin du fil attendue avant le pied");

const IC = {
  zurueck: svgNach(/data-a="w-back"/), brett: svgNach(/mx-team-av mx-team-grp mx-team-sm/),
  schloss: svgNach(/className="mx-team-sys"/), karte: svgNach(/className="mx-team-th"/), haken: svgNach(/data-a="w-todo"/),
};

const kopf = `              <div className="mx-team-ph-ch">
                <button className="mx-team-ib" data-a="w-back" aria-label="Zurück" onClick={onZurueck}>${IC.zurueck}</button>
                <span className="mx-team-av mx-team-grp mx-team-sm" style={{ "--ab": "var(--mx-team-texte-115)" }}>${IC.brett}</span>
                <span style={{ minWidth: "0", flex: "1" }}>
                  <b className="mx-team-xs">{a.name}</b>
                  <small className="mx-team-xs">{a.untertitel}</small>
                </span>
              </div>`;

const faden = `                <div className="mx-team-sys">${IC.schloss}{a.hinweis}</div>
                {a.karten.map((k) => (
                  <Fragment key={k.id}>
                    {k.tag && <div className="mx-team-daypill">{k.tag}</div>}
                    <div className="mx-team-m mx-team-first">
                      <div className="mx-team-bub mx-team-hb" data-mid={k.id}>
                        <div className="mx-team-sender" style={{ color: k.farbe }}>{k.wer}{k.rolle && <small>{k.rolle}</small>}</div>
                        <div className="mx-team-tcard" style={{ "--c": "var(--mx-team-texte-115)" }}>
                          <div className="mx-team-th">${IC.karte}<b>{k.titel}</b></div>
                          {k.text && <div>{k.text}</div>}
                          {k.fuer && <div>{k.fuer}</div>}
                          {k.erneut && <div><b>{"Geändert · bitte erneut lesen"}</b></div>}
                        </div>
                        <span className="mx-team-meta">{k.zeit}</span>
                        {k.knopf && !nurLesen && (
                          <div className="mx-team-ph-big">
                            <button className="mx-team-pri" data-a="w-todo" data-v={k.id} disabled={laeuft === k.id} onClick={() => onBestaetigen(k.id)}>${IC.haken}{a.knopf}</button>
                          </div>
                        )}
                        {k.gelesen && (
                          <div className="mx-team-ph-big">
                            <span className="mx-team-ok">${IC.haken}{"Gelesen & verstanden · bestätigt"}</span>
                            {!nurLesen && <button data-a="w-undo" data-v={k.id} disabled={laeuft === k.id} onClick={() => onZuruecknehmen(k.id, k.titel)}>{"↩ Bestätigung zurücknehmen"}</button>}
                          </div>
                        )}
                      </div>
                    </div>
                  </Fragment>
                ))}
                {nurLesen && <div className="mx-team-sys" role="note">{NUR_LESEN_BRETT}</div>}
                {hinweis && <div className="mx-team-sys" role="status">{hinweis}</div>}`;

const kern = [
  ...roh.slice(6, iKopf), kopf, roh[iMsgs], faden, ...roh.slice(iRec - 1, iCap), ...roh.slice(iCapEnde + 1, roh.length - 3),
];

const kopfzeilen = `// BRANCHÉ — généré par werkzeug/brett-branchen.cjs depuis brut/TeamBrettBrut.jsx : NE PAS ÉDITER À LA MAIN.
// Schwarzes Brett vu par le MA (AU-01…04) : chaque Aushang en carte, « Gelesen & verstanden » tant que sa
// signature n'est pas valide, « bitte erneut lesen » après un changement de fond, retrait avec motif (AU-03).
// viewAs (nurLesen) : aucun bouton ne se monte (n°302, comme MaAnschlaege), la ligne dit pourquoi.
import { Fragment } from "react";

export const NUR_LESEN_BRETT = "Nur lesen: In dieser Ansicht wird nichts bestätigt.";

export default function TeamBrett({ ansicht: a, laeuft = null, hinweis = null, nurLesen = false,
  onBestaetigen = () => {}, onZuruecknehmen = () => {}, onZurueck = undefined }) {
  if (!a) return null;
  return (
    <div className="mx-team mx-team-embed">`;

fs.writeFileSync(path.join(DIR, "TeamBrett.jsx"), [kopfzeilen, ...kern, "  );", "}", ""].join("\n"));
console.log("TeamBrett.jsx écrit (" + kern.length + " blocs)");
