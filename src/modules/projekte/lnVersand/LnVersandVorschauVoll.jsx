// ============================================================
//  M3 (12.12.2026) — LA VORSCHAU = L'E-MAIL ENTIER (clé ln:versand_vorschau_voll_1212, AUS = absent de l'écran).
//  « dans la Vorschau on voit tout ? même les pièces jointes ? » (propriétaire, 12.12).
//  Von · An · CC · BCC · Betreff · Text · Anhänge (une carte par PDF, nom EXACT du fichier joint, « Öffnen » = le PDF
//  de la Freigabe que l'envoi joint, lu par le lecteur de la maison useDateiAnsicht → DateiVorschau, magasin file:<id>)
//  · LN de la période qui NE partent PAS, et pourquoi. La liste des pièces vient de l'edge (anhangListe, la MÊME
//  fonction que l'envoi) ; edge pas encore à jour : même fonction ici sur la réponse d'hier, « Öffnen » désactivé.
//  Rien ne part d'ici : c'est une lecture.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { ABSENDER_GRUND, QUELLE, tagText, groesseText, bytesAusDataUrl, grundText, vorschauTeile } from "./lnVersandVorschauVoll.js";

const CSS = `
.lnvv{container-type:inline-size;min-width:0;max-width:720px}
.lnvv-karte{border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);box-shadow:var(--sh-2);overflow:hidden;min-width:0}
.lnvv-band{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);padding:var(--sp-3) var(--sp-5);border-bottom:1px solid var(--linie-weich);background:var(--flaeche-tief)}
.lnvv-band-t{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:2px}
.lnvv-ueber{font-size:var(--t-mikro);font-weight:var(--fw-text);letter-spacing:.6px;text-transform:uppercase;color:var(--tx-muted)}
.lnvv-zeitraum{font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tinte);font-variant-numeric:tabular-nums}
.lnvv-status{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:0 12px;border-radius:var(--r-voll);font-size:var(--t-klein);font-weight:var(--fw-text);white-space:nowrap}
.lnvv-status::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;flex:0 0 auto}
.lnvv-st-ok{color:var(--st-ok);background:var(--st-ok-fl)}.lnvv-st-warn{color:var(--st-warn);background:var(--st-warn-fl)}
.lnvv-st-err{color:var(--st-gefahr);background:var(--st-gefahr-fl)}.lnvv-st-neutral{color:var(--st-neutral);background:var(--st-neutral-fl)}
.lnvv-kopf{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-4) var(--sp-5) var(--sp-3)}
.lnvv-betreff{margin:0;font-size:calc(var(--fs-md) + 4px);line-height:1.35;font-weight:var(--fw-text);letter-spacing:-.1px;color:var(--tinte);overflow-wrap:anywhere}
.lnvv-felder{display:grid;grid-template-columns:52px minmax(0,1fr);gap:var(--sp-2) var(--sp-3);align-items:baseline;margin:0}
.lnvv-felder>dt{font-size:var(--t-mikro);font-weight:var(--fw-text);letter-spacing:.5px;text-transform:uppercase;color:var(--tx-muted);padding-top:5px}
.lnvv-felder>dd{margin:0;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.lnvv-adr{display:inline-flex;align-items:center;max-width:100%;min-height:26px;padding:0 10px;border-radius:var(--r-voll);border:1px solid var(--linie-weich);background:var(--flaeche-tief);font-size:var(--t-klein);color:var(--tinte);overflow-wrap:anywhere;word-break:break-all;line-height:1.3}
.lnvv-von{font-weight:var(--fw-text)}
.lnvv-leise{font-size:var(--t-klein);color:var(--tx-muted)}
.lnvv-text{margin:0 var(--sp-5);padding:var(--sp-4) 0;border-top:1px solid var(--linie-weich);white-space:pre-wrap;overflow-wrap:anywhere;font-size:var(--fs-md);line-height:1.6;color:var(--tinte)}
.lnvv-teil{margin:0 var(--sp-5);padding:var(--sp-4) 0;border-top:1px solid var(--linie-weich);display:flex;flex-direction:column;gap:var(--sp-3)}
.lnvv-teil-h{display:flex;align-items:center;gap:var(--sp-2);font-size:var(--t-mikro);font-weight:var(--fw-text);letter-spacing:.6px;text-transform:uppercase;color:var(--tx-muted)}
.lnvv-teil-h>svg{width:15px;height:15px;flex:0 0 auto}
.lnvv-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:var(--r-voll);background:var(--flaeche-tief);color:var(--tinte);font-size:var(--t-mikro);font-variant-numeric:tabular-nums;letter-spacing:0}
.lnvv-anh{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:var(--sp-2)}
.lnvv-pdf{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:var(--sp-3);padding:var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche-hoch);transition:border-color .15s ease,box-shadow .15s ease,transform .15s ease}
.lnvv-pdf:hover{border-color:var(--linie);box-shadow:var(--sh-1)}
.lnvv-ikone{width:40px;height:48px;border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px;box-sizing:border-box;background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--fs-xxs);font-weight:var(--fw-text);letter-spacing:.6px;position:relative}
.lnvv-ikone::before{content:"";position:absolute;top:0;right:0;width:12px;height:12px;background:linear-gradient(225deg,var(--flaeche-hoch) 50%,transparent 50%);border-bottom-left-radius:4px}
.lnvv-pdf-t{min-width:0;display:flex;flex-direction:column;gap:3px}
.lnvv-name{font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tinte);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.lnvv-meta{font-size:var(--t-klein);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.lnvv-meta>span{white-space:nowrap}
.lnvv .lnvv-oeffnen{min-height:var(--tap);padding:0 var(--sp-3);border-radius:var(--r-voll);font-size:var(--t-klein);font-weight:var(--fw-text);white-space:nowrap}
.lnvv-nicht{display:flex;flex-direction:column;border:1px dashed var(--linie);border-radius:var(--r-m);overflow:hidden}
.lnvv-nz{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:var(--sp-1) var(--sp-3);padding:10px var(--sp-3);border-top:1px solid var(--linie-weich)}
.lnvv-nz:first-child{border-top:0}
.lnvv-nz-t{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px}
.lnvv-nz-nr{font-size:var(--fs-md);color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
.lnvv-grund{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:var(--r-voll);font-size:var(--t-mikro);font-weight:var(--fw-text);white-space:nowrap}
.lnvv-meldung{display:flex;gap:var(--sp-3);align-items:flex-start;margin:var(--sp-4) var(--sp-5) 0;padding:var(--sp-3) var(--sp-4);border-radius:var(--r-m);background:var(--st-gefahr-fl);color:var(--tinte);font-size:var(--fs-md);line-height:1.5}
.lnvv-meldung>b{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:var(--st-gefahr);color:var(--flaeche);font-size:var(--t-klein);font-weight:var(--fw-text)}
.lnvv-fuss{display:flex;align-items:center;gap:var(--sp-2);padding:var(--sp-3) var(--sp-5);border-top:1px solid var(--linie-weich);background:var(--flaeche-tief);font-size:var(--t-klein);color:var(--tx-muted)}
.lnvv-fuss>svg{width:14px;height:14px;flex:0 0 auto}
.lnvv-zeitraum>.lnvv-skel{display:inline-block;vertical-align:middle}
.lnvv-skel{display:block;height:12px;border-radius:6px;background:linear-gradient(90deg,var(--flaeche-tief) 0%,var(--linie-weich) 50%,var(--flaeche-tief) 100%);background-size:200% 100%;animation:lnvv-glanz 1.3s ease-in-out infinite}
@keyframes lnvv-glanz{from{background-position:100% 0}to{background-position:-100% 0}}
@media (prefers-reduced-motion:reduce){.lnvv-skel{animation:none}.lnvv-pdf{transition:none}}
@container (max-width:520px){
 .lnvv-band,.lnvv-kopf{padding-left:var(--sp-4);padding-right:var(--sp-4)}
 .lnvv-text,.lnvv-teil{margin-left:var(--sp-4);margin-right:var(--sp-4)}
 .lnvv-meldung{margin-left:var(--sp-4);margin-right:var(--sp-4)}
 .lnvv-fuss{padding-left:var(--sp-4);padding-right:var(--sp-4)}
 .lnvv-felder{grid-template-columns:minmax(0,1fr);gap:4px}
 .lnvv-felder>dt{padding-top:var(--sp-2)}
 .lnvv-pdf{grid-template-columns:40px minmax(0,1fr)}
 .lnvv-pdf>.lnvv-oeffnen{grid-column:1 / -1;width:100%}
 .lnvv-name{white-space:normal;overflow-wrap:anywhere}
}
`;

const Ikone = {
  klammer: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.4 11.1l-8.9 8.9a5.5 5.5 0 0 1-7.8-7.8l8.9-8.9a3.7 3.7 0 0 1 5.2 5.2l-8.9 8.9a1.8 1.8 0 0 1-2.6-2.6l8.2-8.2" /></svg>,
  aus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>,
  schild: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
};

function Adressen({ liste }) {
  const a = Array.isArray(liste) ? liste : [];
  if (!a.length) return <span className="lnvv-leise">{tt("—")}</span>;
  return a.map((x) => <span key={x} className="lnvv-adr">{x}</span>);
}

export default function LnVersandVorschauVoll({ vorschau, toast = null }) {
  const ansicht = useDateiAnsicht({ toast });
  const [groesse, setGroesse] = useState({});
  const teile = useMemo(() => vorschauTeile(vorschau), [vorschau]);
  const laedt = !!(vorschau && vorschau.laedt);
  const v = vorschau && !laedt ? vorschau.vorschau : null;
  const p = (vorschau && vorschau.periode) || null;
  const oeffnen = async (a) => {
    const s = await ansicht.oeffnen(a.datei_id, a.name);
    if (s && s.data) setGroesse((g) => ({ ...g, [a.datei_id]: bytesAusDataUrl(s.data) }));
  };
  const empf = v ? (v.empfaenger || {}) : {};
  const anzahlEmpf = v ? ["an", "cc", "bcc"].reduce((n, k) => n + (Array.isArray(empf[k]) ? empf[k].length : 0), 0) : 0;
  const status = laedt ? ["Wird vorbereitet …", "neutral"]
    : v ? (vorschau.eingerichtet === false ? ["Bereit · Versand nicht eingerichtet", "warn"] : ["Bereit zum Versand", "ok"])
      : ["Nichts würde gesendet", "err"];
  return (
    <div className="lnvv" data-anker="ln-versand.vorschau-voll" aria-busy={laedt || undefined}>
      <style>{CSS}</style>
      <article className="lnvv-karte" aria-label={tt("E-Mail-Vorschau")}>
        <header className="lnvv-band">
          <div className="lnvv-band-t">
            <span className="lnvv-ueber">{tt("E-Mail-Vorschau · echter Versand")}</span>
            <span className="lnvv-zeitraum">{p ? `${p.zeitraum || `${p.von} – ${p.bis}`}${p.kw ? ` · KW ${p.kw}` : ""}` : laedt ? <span className="lnvv-skel" style={{ width: 160 }} /> : tt("Zeitraum unbekannt")}</span>
          </div>
          <span className={`lnvv-status lnvv-st-${status[1]}`} data-anker="ln-versand.vorschau-status">{tt(status[0])}</span>
        </header>

        {laedt && <div className="lnvv-kopf" aria-hidden="true">
          <span className="lnvv-skel" style={{ height: 18, width: "72%" }} />
          <span className="lnvv-skel" style={{ width: "46%" }} /><span className="lnvv-skel" style={{ width: "58%" }} /><span className="lnvv-skel" style={{ width: "38%" }} />
          <span className="lnvv-skel" style={{ height: 64, marginTop: 8 }} />
        </div>}

        {!laedt && !v && <div className="lnvv-meldung" role="status" data-anker="ln-versand.vorschau-meldung">
          <b aria-hidden="true">!</b><span>{(vorschau && vorschau.meldung) || tt("Keine Vorschau möglich.")}</span></div>}

        {v && <>
          <div className="lnvv-kopf">
            <h4 className="lnvv-betreff" data-anker="ln-versand.vorschau-betreff">{v.betreff}</h4>
            <dl className="lnvv-felder">
              <dt>{tt("Von")}</dt>
              <dd data-anker="ln-versand.vorschau-von"><span className="lnvv-adr lnvv-von">{v.absender}</span>{v.absender_grund && ABSENDER_GRUND[v.absender_grund] ? <span className="lnvv-leise">{tt(ABSENDER_GRUND[v.absender_grund])}</span> : null}</dd>
              <dt>{tt("An")}</dt><dd data-anker="ln-versand.vorschau-an"><Adressen liste={empf.an} /></dd>
              <dt>{tt("CC")}</dt><dd data-anker="ln-versand.vorschau-cc"><Adressen liste={empf.cc} /></dd>
              <dt>{tt("BCC")}</dt><dd data-anker="ln-versand.vorschau-bcc"><Adressen liste={empf.bcc} />{Array.isArray(empf.bcc) && empf.bcc.length ? <span className="lnvv-leise">{tt("für die anderen unsichtbar")}</span> : null}</dd>
            </dl>
            {empf.quelle && QUELLE[empf.quelle] && <span className="lnvv-leise">{tt(QUELLE[empf.quelle])} · {anzahlEmpf} {tt(anzahlEmpf === 1 ? "Empfänger" : "Empfänger insgesamt")}</span>}
          </div>
          <div className="lnvv-text" data-anker="ln-versand.vorschau-text">{v.text}</div>
          <section className="lnvv-teil" aria-label={tt("Anhänge")} data-anker="ln-versand.vorschau-anhaenge">
            <div className="lnvv-teil-h">{Ikone.klammer}<span>{tt("Anhänge")}</span><span className="lnvv-zahl">{teile.anhaenge.length}</span></div>
            {teile.anhaenge.length === 0 && <span className="lnvv-leise">{tt("Keine Anhänge.")}</span>}
            <div className="lnvv-anh">
              {teile.anhaenge.map((a) => {
                const g = groesseText(groesse[a.datei_id]);
                const meta = [a.nummer ? `LN ${a.nummer}` : tt("LN ohne Nummer"), tagText(a.tag), g].filter(Boolean);
                const kann = !!a.datei_id;
                return (
                  <div className="lnvv-pdf" key={a.ln_id} data-anker="ln-versand.vorschau-anhang" data-datei={a.datei_id || ""}>
                    <span className="lnvv-ikone" aria-hidden="true">PDF</span>
                    <div className="lnvv-pdf-t"><span className="lnvv-name" title={a.name}>{a.name}</span><span className="lnvv-meta">{meta.map((t, i) => <span key={i}>{i ? ` · ${t}` : t}</span>)}</span></div>
                    <button type="button" className="btn-ghost sm lnvv-oeffnen" disabled={!kann || ansicht.laedt === a.datei_id}
                      title={kann ? `${tt("Öffnen")}: ${a.name}` : tt("Öffnen ist noch nicht möglich: Der Mailversand muss dafür erst aktualisiert werden.")}
                      onClick={() => oeffnen(a)}>{ansicht.laedt === a.datei_id ? tt("Lädt …") : tt("Öffnen")}</button>
                  </div>
                );
              })}
            </div>
          </section>
        </>}

        {!laedt && teile.nicht.length > 0 && <section className="lnvv-teil" aria-label={tt("Nicht in dieser E-Mail")} data-anker="ln-versand.vorschau-nicht">
          <div className="lnvv-teil-h">{Ikone.aus}<span>{tt("Nicht in dieser E-Mail")}</span><span className="lnvv-zahl">{teile.nicht.length}</span></div>
          <div className="lnvv-nicht">
            {teile.nicht.map((n) => {
              const [text, ton] = grundText(n);
              return (
                <div className="lnvv-nz" key={`${n.grund}:${n.id}`} data-anker="ln-versand.vorschau-nicht-ln" data-grund={n.grund}>
                  <div className="lnvv-nz-t"><span className="lnvv-nz-nr">{n.nummer ? `LN ${n.nummer}` : tt("LN ohne Nummer")}</span>{n.tag ? <span className="lnvv-leise">{tagText(n.tag)}</span> : null}</div>
                  <span className={`lnvv-grund lnvv-st-${ton}`}>{tt(text)}</span>
                </div>
              );
            })}
          </div>
        </section>}

        <footer className="lnvv-fuss">{Ikone.schild}<span>{tt("Nur eine Vorschau — es wird nichts gesendet. Es gehen nur freigegebene LN hinaus.")}</span></footer>
      </article>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}
