#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B2 — du brut au BRANCHÉ, pour le groupe (fil + fiche Info).
//  Lit brut/TeamGruppeInfoBrut.jsx (conversion de team.html#ma, NON retouchée) et écrit
//  TeamGruppe.jsx : le cadre, les classes et les icônes restent ceux du brut ; seules les
//  zones de données sont remplacées (en-tête, fil, saisie, fiche Info), repérées par leurs
//  balises d'ouverture — pas par des numéros de ligne. Relancer après chaque conversion.
//  Usage : node src/modules/maTeamB2/werkzeug/gruppe-branchen.cjs
// ============================================================
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "..");
const roh = fs.readFileSync(path.join(DIR, "brut/TeamGruppeInfoBrut.jsx"), "utf8").split("\n");

const idx = (re, ab = 0) => { const i = roh.findIndex((l, k) => k >= ab && re.test(l)); if (i < 0) throw new Error("repère absent : " + re); return i; };
const svgNach = (re) => { // l'icône (svg complet) qui suit la ligne repérée
  const i = idx(re); const a = idx(/<svg /, i); const e = idx(/<\/svg>/, a);
  return roh.slice(a, e + 1).map((l) => l.trim()).join("");
};

const iKopf = idx(/className="mx-team-ph-ch"/);
const iMsgs = idx(/id="wmsgs"/);
const iComp = idx(/className="mx-team-ph-comp/);
const iFile = idx(/id="wfile"/);
const iSheet = idx(/id="wsheet"/);
const iCap = idx(/className="mx-team-phcap"/);
const iCapEnde = idx(/<\/p>/, iCap);
if (roh[iComp - 1].trim() !== "</div>") throw new Error("fin du fil attendue avant la saisie");
// fin de la fiche : les deux fermetures (téléphone, appareil) précèdent la légende
const iSheetEnde = iCap - 3;
if (roh[iSheetEnde].trim() !== "</div>") throw new Error("fin de la fiche attendue");

const IC = {
  zurueck: svgNach(/data-a="w-back"/),
  gruppe: svgNach(/mx-team-av mx-team-grp mx-team-sm/),
  info: svgNach(/data-a="w-ginfo"/),
  schloss: svgNach(/className="mx-team-sys"/),
  karte: svgNach(/className="mx-team-th"/),
  haken: svgNach(/data-a="w-todo"/),
  emoji: svgNach(/data-a="w-emot"/),
  anhang: svgNach(/data-a="w-sheet" data-v="att"/),
  kamera: svgNach(/data-a="w-photo"/),
  mikro: svgNach(/data-a="w-go"/),
  schliessen: svgNach(/data-a="w-sheetx"/),
};

const kopf = `              <div className="mx-team-ph-ch">
                <button className="mx-team-ib" data-a="w-back" aria-label="Zurück" onClick={onZurueck}>${IC.zurueck}</button>
                <span className="mx-team-av mx-team-grp mx-team-sm" style={{ "--ab": "var(--mx-team-fest-121)" }}>${IC.gruppe}</span>
                <span style={{ minWidth: "0", flex: "1" }}>
                  <b className="mx-team-xs">{a.name}</b>
                  <small className="mx-team-xs">{a.untertitel}</small>
                </span>
                <button className="mx-team-ib" data-a="w-ginfo" data-v={a.id} aria-label="Info zur Gruppe" onClick={onInfo}>${IC.info}</button>
              </div>`;

const faden = `                {a.typ === "unterweisung" && (
                  <div className="mx-team-sys">${IC.schloss}{"Gruppe der Disposition. Alle Mitglieder sehen diese Nachrichten."}</div>
                )}
                {a.nachrichten.map((n, i) => (
                  <Fragment key={n.id}>
                    {n.tag && <div className="mx-team-daypill">{n.tag}</div>}
                    {i === 0 && a.beitritt && <div className="mx-team-sys">${IC.info}{a.beitritt}</div>}
                    <div className="mx-team-m">
                      <div className={n.unterweisung ? "mx-team-bub mx-team-hb" : "mx-team-bub"} data-mid={n.id}>
                        {n.zurueckgezogen ? (
                          <span className="mx-team-txt"><i>{"Nachricht zurückgezogen"}</i></span>
                        ) : n.unterweisung ? (
                          <div className="mx-team-tcard" style={{ "--c": "var(--mx-team-texte-115)" }}>
                            <div className="mx-team-th">${IC.karte}<b>{n.titel}</b></div>
                            {n.rest && <div>{n.rest}</div>}
                            <div>{a.name}</div>
                          </div>
                        ) : (
                          <>
                            <div className="mx-team-sender">{n.wer}</div>
                            <span className="mx-team-txt">{n.text}</span>
                          </>
                        )}
                        <span className="mx-team-meta">{n.zeit}</span>
                        {n.knopf && (
                          <div className="mx-team-ph-big">
                            <button className="mx-team-pri" data-a="w-todo" data-v={n.id} disabled={laeuft === n.id} onClick={() => onBestaetigen(n.id)}>${IC.haken}{"Gelesen & verstanden"}</button>
                          </div>
                        )}
                        {n.unterweisung && n.bestaetigt && (
                          <div className="mx-team-ph-big"><span className="mx-team-ok">${IC.haken}{"Gelesen & verstanden · bestätigt"}</span></div>
                        )}
                      </div>
                    </div>
                  </Fragment>
                ))}
                {hinweis && <div className="mx-team-sys" role="status">{hinweis}</div>}`;

const eingabe = `              <div className="mx-team-ph-comp mx-team-wa" aria-disabled={!a.schreiben}>
                <div className="mx-team-wa-pill" id="wpill">
                  <button className="mx-team-ib" data-a="w-emot" aria-label="Emoji" aria-pressed="false" disabled>${IC.emoji}</button>
                  <textarea id="wtext" rows="1" disabled title={a.schreiben ? undefined : SCHREIBEN_GRUND}
                    placeholder={a.schreiben ? "Nachricht" : "Nur lesen · Unterweisung"} aria-label="Nachricht" />
                  <button className="mx-team-ib" data-a="w-sheet" data-v="att" aria-label="Anhängen" disabled>${IC.anhang}</button>
                  <button className="mx-team-ib mx-team-wcam" data-a="w-photo" aria-label="Kamera öffnen" title="Foto aufnehmen" disabled>${IC.kamera}</button>
                </div>
                <button className="mx-team-sendc mx-team-big" id="wgo" data-a="w-go" aria-label="Sprachnachricht aufnehmen" disabled>${IC.mikro}</button>
              </div>`;

const fiche = `              {infoOffen && (
                <div id="wsheet" className="mx-team-ph-sheet">
                  <div className="mx-team-sh" role="dialog" aria-modal="true" aria-label="Info">
                    <div className="mx-team-sh-grab" />
                    <div className="mx-team-sh-h">
                      <b>{"Info"}</b>
                      <button className="mx-team-ib" data-a="w-sheetx" aria-label="Schließen" onClick={onInfoZu}>${IC.schliessen}</button>
                    </div>
                    <div className="mx-team-gi-sh">
                      <span className="mx-team-av mx-team-grp mx-team-lg" style={{ "--ab": "var(--mx-team-fest-121)" }}>${IC.gruppe}</span>
                      <b>{a.name}</b>
                      <small>{a.infoUntertitel}</small>
                    </div>
                    <div className="mx-team-sh-lbl">{a.mitgliederZahl}</div>
                    <div className="mx-team-gi-mem">
                      {a.mitglieder.map((m, i) => (
                        <div key={m.id || i}>
                          <span className="mx-team-av mx-team-sm" style={{ "--ab": AVATAR[i % AVATAR.length] }}>{m.kuerzel}</span>
                          <b>{m.name}</b>
                          <small>{m.rolle}</small>
                        </div>
                      ))}
                    </div>
                    <div className="mx-team-sh-act">
                      <button className="mx-team-sh-sec mx-team-danger" data-a="w-gleave" data-v={a.id}
                        aria-disabled={!a.verlassen.aktiv} title={a.verlassen.grund} onClick={onVerlassen}>{"Gruppe verlassen"}</button>
                    </div>
                    <div role="status">{verlassenHinweis && <div className="mx-team-sh-lbl">{verlassenHinweis}</div>}
                    </div>
                  </div>
                </div>
              )}`;

const kern = [
  ...roh.slice(6, iKopf), kopf, roh[iMsgs], faden, roh[iComp - 1], eingabe,
  ...roh.slice(iFile, iSheet), fiche, ...roh.slice(iSheetEnde + 1, iCap), ...roh.slice(iCapEnde + 1, roh.length - 3),
];

const kopfzeilen = `// BRANCHÉ — généré par werkzeug/gruppe-branchen.cjs depuis brut/TeamGruppeInfoBrut.jsx : NE PAS ÉDITER À LA MAIN.
// Groupe vu par le MA (CH-06, AU-05) : en-tête, fil, saisie, fiche Info. Cadre, classes et icônes : ceux du brut.
// Données : maGruppeAnsicht (useMaGruppe). G7 : en Unterweisung le MA lit et confirme, la saisie est inactive.
// « Gruppe verlassen » : inactif avec son mot (RPC serveur absente). La légende de démo du prototype est retirée.
import { Fragment } from "react";

export const SCHREIBEN_GRUND = "In einer Unterweisung schreibt nur die Disposition. Du liest und bestätigst.";
const AVATAR = ["var(--mx-team-b2-fest-3)", "var(--mx-team-texte-4)", "var(--mx-team-b2-fest-4)", "var(--mx-team-flaeche-95)", "var(--mx-team-b2-fest-5)", "var(--mx-team-b2-fest-6)"];

export default function TeamGruppe({ ansicht: a, infoOffen = false, laeuft = null, hinweis = null,
  onZurueck = undefined, onInfo = undefined, onInfoZu = undefined, onBestaetigen = () => {},
  verlassenHinweis = null, onVerlassen = undefined }) {
  if (!a) return null;
  return (
    <div className="mx-team mx-team-embed">`;

fs.writeFileSync(path.join(DIR, "TeamGruppe.jsx"), [kopfzeilen, ...kern, "  );", "}", ""].join("\n"));
console.log("TeamGruppe.jsx écrit (" + kern.length + " blocs)");
