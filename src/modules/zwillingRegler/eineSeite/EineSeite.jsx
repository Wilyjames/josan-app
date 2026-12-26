// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 213 : « Profil einstellen » sous la matrice de l'Übersicht du Regler.
//  Un profil choisi (puces), puis sur la même page : Träger, Vertretung, Soll des objectifs, Stufen.
//  Clé zwilling:regler_eine_seite_1213 éteinte : jamais monté. La Leitung règle (daten.darf_regeln) ; les autres lisent.
//  Textes allemands, ni <select> ni date native, refus en allemand simple (refusText), jamais le message brut.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { profilName } from "../components/VerteilungRegler.jsx";
import { QUELLE } from "../traeger.js";
import { TORE, profilStand, traegerKonten, vertretungKandidaten, sollLesen, objektivVon } from "./eineSeite.js";
import { traegerKonten as traegerNurEigene, traegerWahlGesperrt, TRAEGER_LOHN_HINWEIS } from "../../../lib/fixTraegerProfil1217.js"; import { nurAnsehen, tiefDarf } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";   // FIX-PROFILS lot 3 (fix:traeger_profil_1217, serveur ; AUS : la liste d'hier)

const zahl = (x) => (x == null || !Number.isFinite(Number(x)) ? "–" : String(Math.round(Number(x) * 10) / 10).replace(".", ","));

const CSS = `
.zes-seite{display:flex;flex-direction:column;gap:var(--tbd-s4);margin-top:var(--tbd-s5);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zes-seite h3{margin:0;font-size:var(--tbd-t-lg);font-weight:700;color:var(--tbd-ink)}
.zes-text{margin:2px 0 0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);max-width:90ch}
.zes-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zes-chip{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;max-width:100%;overflow-wrap:anywhere;text-align:left}
.zes-chip[aria-pressed=true]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zes-chip:disabled{opacity:.5;cursor:default}
.zes-chip small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-warn)}
.zes-chip[aria-pressed=true] small{color:inherit}
.zes-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@media(min-width:1000px){.zes-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
.zes-teil{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-m,12px);background:var(--tbd-bg);min-width:0}
.zes-teil h4{margin:0;font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.zes-wert{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body);overflow-wrap:anywhere}
.zes-wert b{color:var(--tbd-ink)}
.zes-leise{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zes-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);min-width:0}
.zes-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap;max-width:100%}
@media(max-width:640px){.zes-knopf{white-space:normal;text-align:center;line-height:1.3;padding-block:6px}}
.zes-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zes-knopf:disabled{opacity:.5;cursor:default}
.zes-ziele{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zes-ziel{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px var(--tbd-s3);align-items:center;padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);min-width:0}
.zes-ziel:first-child{border-top:0}
.zes-ziel>span{font-size:var(--tbd-t-sm);color:var(--tbd-ink);overflow-wrap:anywhere;min-width:0}
.zes-ziel>span small{display:block;color:var(--tbd-muted);font-size:var(--tbd-t-xs)}
.zes-soll{display:flex;align-items:center;gap:6px}
.zes-eingabe{width:72px;min-height:36px;box-sizing:border-box;padding:0 10px;border:1px solid var(--tbd-line);border-radius:10px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-variant-numeric:tabular-nums}
.zes-chip:focus-visible,.zes-knopf:focus-visible,.zes-eingabe:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(max-width:520px){.zes-seite{padding:var(--tbd-s4)}.zes-ziel{grid-template-columns:minmax(0,1fr)}}
`;

/** Props : daten (lecture du Regler), P (portes du Regler), melden(r, texte), neu() (relire), zuTab(k).
 *  `traegerStart`, `tLesen`, `tSetzen`, `vSetzen` : bancs et scène. */
export default function EineSeite({ daten, P, melden = () => {}, neu = async () => {}, zuTab = () => {}, traegerStart = null,
  tLesen = TORE.tLesen, tSetzen = TORE.tSetzen, vSetzen = TORE.vSetzen } = {}) {
  const matrix = useMemo(() => (daten && Array.isArray(daten.matrix) ? daten.matrix : []), [daten]);
  const darf = !!daten && daten.darf_regeln === true, darfTief = tiefDarf(darf);   // RECHTE-1223 : Soll et Stufen à l'Administrator, Träger et Vertretung selon einstellen
  const [profil, setProfil] = useState(() => (matrix[0] ? matrix[0].profil : null));
  const [traeger, setTraeger] = useState(traegerStart);
  const [traegerWahl, setTraegerWahl] = useState(null);   // null : fermé ; sinon la liste des comptes cochés
  const [vWahl, setVWahl] = useState(undefined);          // undefined : fermé ; null : « keine » ; sinon un profil
  const [soll, setSoll] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const [alleZiele, setAlleZiele] = useState(false);
  const tHolen = useCallback(async () => { const r = await tLesen(); setTraeger(r); return r; }, [tLesen]); useTabellenRuf(/^zwilling_(profil_traeger|vertretung)$/, tHolen, !traegerStart);
  useEffect(() => {
    if (traegerStart) return undefined;
    let lebt = true;
    tLesen().then((r) => { if (lebt) setTraeger(r); });
    return () => { lebt = false; };
  }, [tLesen, traegerStart]);

  if (!matrix.length) return null;
  const s = profilStand(matrix, traeger, profil) || profilStand(matrix, traeger, matrix[0].profil);
  const konten = traegerKonten(traeger);
  const alle = Array.isArray(daten.ziele) ? daten.ziele : [];
  const aktiv = alle.filter((z) => (z.ist && z.ist.quote != null) || z.soll != null);   // gemessen, ou un Soll déjà posé
  const ruhig = alle.length - aktiv.length;
  const ziele = alleZiele || !aktiv.length ? alle : aktiv;
  const wechseln = (p) => { setProfil(p); setTraegerWahl(null); setVWahl(undefined); };
  const laufen = async (fn) => { setLaeuft(true); try { await fn(); } finally { setLaeuft(false); } };

  const traegerSpeichern = (liste) => laufen(async () => {
    const r = await tSetzen({ profil: s.profil, konten: liste });
    melden(r, liste.length ? `${tt("Träger gespeichert")}: ${tt(profilName(s.profil))}` : `${tt("Wahl aufgehoben")}: ${tt(profilName(s.profil))}`);
    if (!r || r.fehler) return;
    setTraegerWahl(null); await tHolen(); await neu();
  });
  const vertretungSpeichern = (v) => laufen(async () => {
    const r = await vSetzen({ profil: s.profil, vertretung: v });
    melden(r, v ? `${tt("Vertretung gespeichert")}: ${tt(profilName(s.profil))} → ${tt(profilName(v))}` : `${tt("Keine Vertretung mehr")}: ${tt(profilName(s.profil))}`);
    if (!r || r.fehler) return;
    setVWahl(undefined); await neu();
  });
  const sollSpeichern = (z) => laufen(async () => {
    const wert = sollLesen(soll[z.modell]);
    if (wert == null) return;
    const r = await P.sollSetzen({ objektiv: objektivVon(z.modell), wert });
    melden(r, `${tt("Soll gespeichert")}: ${z.name}`);
    if (!r || r.fehler) return;
    setSoll((x) => ({ ...x, [z.modell]: "" })); await neu();
  });

  const stufenText = Object.entries(s.stufen).map(([st, n]) => `${tt("Stufe")}\u00a0${st}:\u00a0${n}`).join(" · ");
  return (
    <section className="zes-seite" data-anker="zwilling.regler.eine-seite" data-profil={s.profil} aria-labelledby="zes-titel">
      <style>{CSS}</style>
      <div>
        <h3 id="zes-titel">{tt("Profil einstellen")}</h3>
        <p className="zes-text">{tt(darf
          ? "Alles für ein Profil auf dieser Seite: wer es trägt, wer es vertritt, das Soll seiner Ziele und seine Stufen. Gespeichert wird erst mit dem Knopf."
          : `Alles für ein Profil auf dieser Seite. ${nurAnsehen("Einstellen kann nur die Leitung — du siehst den Stand.")}`)}</p>
      </div>
      <ul className="zes-chips" aria-label={tt("Profil wählen")}>
        {matrix.map((m) => (
          <li key={m.profil}><button type="button" className="zes-chip" aria-pressed={m.profil === s.profil} data-es-profil={m.profil} onClick={() => wechseln(m.profil)}>
            {tt(profilName(m.profil))}{m.abwesend ? <small>{tt("abwesend")}</small> : null}</button></li>
        ))}
      </ul>
      <div className="zes-raster">
        <div className="zes-teil" data-es-teil="traeger">
          <h4>{tt("Träger")}</h4>
          {s.traegerLesbar ? (
            <>
              <p className="zes-wert">{s.traeger.length ? <b>{s.traeger.map((k) => k.name).join(", ")}</b> : tt("Niemand trägt dieses Profil.")}</p>
              {s.quelle ? <span className="zes-leise">{tt(QUELLE[s.quelle] || s.quelle)}</span> : null}
              {darf && traegerWahl == null && traegerWahlGesperrt(traeger, s.profil) ? <p className="zes-leise" data-anker="zwilling.traeger.lohn">{tt(TRAEGER_LOHN_HINWEIS)}</p> : null}
              {darf && traegerWahl == null && !traegerWahlGesperrt(traeger, s.profil) ? <div className="zes-reihe"><button type="button" className="zes-knopf" data-geste="es-traeger-waehlen" onClick={() => setTraegerWahl([...s.gewaehlt])}>{tt("Träger wählen")}</button></div> : null}
              {darf && traegerWahl != null ? (
                <>
                  <ul className="zes-chips" aria-label={tt("Konten")}>
                    {(traeger && traeger.nur_eigene === true ? traegerNurEigene({ ...traeger, konten }, s.profil) : konten).map((k) => (
                      <li key={k.id}><button type="button" className="zes-chip" aria-pressed={traegerWahl.includes(k.id)} data-es-konto={k.id} disabled={laeuft}
                        onClick={() => setTraegerWahl(traegerWahl.includes(k.id) ? traegerWahl.filter((x) => x !== k.id) : [...traegerWahl, k.id])}>{k.name || tt("Konto")}</button></li>
                    ))}
                  </ul>
                  <div className="zes-reihe">
                    <button type="button" className="zes-knopf" data-haupt="" data-geste="es-traeger-speichern" title={!laeuft && !traegerWahl.length ? tt("Zuerst mindestens einen Träger wählen.") : undefined} disabled={laeuft || !traegerWahl.length} onClick={() => traegerSpeichern(traegerWahl)}>{tt("Speichern")}</button>
                    {s.gewaehlt.length ? <button type="button" className="zes-knopf" data-geste="es-traeger-aufheben" disabled={laeuft} onClick={() => traegerSpeichern([])}>{tt("Wahl aufheben")}</button> : null}
                    <button type="button" className="zes-knopf" disabled={laeuft} onClick={() => setTraegerWahl(null)}>{tt("Abbrechen")}</button>
                  </div>
                </>
              ) : null}
            </>
          ) : (
            <p className="zes-wert">{s.konten} {tt(s.konten === 1 ? "Konto" : "Konten")}{traeger && traeger.fehler ? <span className="zes-leise"> · {tt("Die Träger konnten nicht gelesen werden.")}</span> : null}</p>
          )}
        </div>

        <div className="zes-teil" data-es-teil="vertretung">
          <h4>{tt("Vertretung")}</h4>
          <p className="zes-wert">{s.vertretung ? <b>{tt(profilName(s.vertretung))}</b> : tt("keine")}{s.abwesend && !s.vertretung ? <span className="zes-leise"> · {tt("heute abwesend, ohne Vertretung")}</span> : null}</p>
          {darf && vWahl === undefined ? <div className="zes-reihe"><button type="button" className="zes-knopf" data-geste="es-vertretung-waehlen" onClick={() => setVWahl(s.vertretung)}>{tt("Vertretung wählen")}</button></div> : null}
          {darf && vWahl !== undefined ? (
            <>
              <ul className="zes-chips" aria-label={tt("Vertretung wählen")}>
                <li><button type="button" className="zes-chip" aria-pressed={vWahl === null} data-es-vertretung="" disabled={laeuft} onClick={() => setVWahl(null)}>{tt("keine")}</button></li>
                {vertretungKandidaten(matrix, s.profil).map((p) => (
                  <li key={p}><button type="button" className="zes-chip" aria-pressed={vWahl === p} data-es-vertretung={p} disabled={laeuft} onClick={() => setVWahl(p)}>{tt(profilName(p))}</button></li>
                ))}
              </ul>
              <div className="zes-reihe">
                <button type="button" className="zes-knopf" data-haupt="" data-geste="es-vertretung-speichern" title={!laeuft && vWahl === (s.vertretung || null) ? tt("Die Vertretung ist unverändert.") : undefined} disabled={laeuft || vWahl === (s.vertretung || null)} onClick={() => vertretungSpeichern(vWahl)}>{tt("Speichern")}</button>
                <button type="button" className="zes-knopf" disabled={laeuft} onClick={() => setVWahl(undefined)}>{tt("Abbrechen")}</button>
              </div>
            </>
          ) : null}
        </div>

        <div className="zes-teil" data-es-teil="ziele">
          <h4>{tt("Ziele")}</h4>
          {ziele.length ? (
            <ul className="zes-ziele">
              {ziele.map((z) => {
                const ist = z.ist && z.ist.quote;
                const neuWert = sollLesen(soll[z.modell]);
                return (
                  <li key={z.modell} className="zes-ziel" data-es-ziel={z.modell}>
                    <span>{z.name}<small>{tt("Ist")} {ist == null ? tt("nicht gemessen") : `${zahl(ist)} %`} · {tt("Soll")} {z.soll != null ? `${zahl(z.soll)} %` : `${tt("abgeleitet")}`}</small></span>
                    {darfTief ? (
                      <span className="zes-soll">
                        <input className="zes-eingabe" type="text" inputMode="decimal" value={soll[z.modell] || ""} placeholder={z.soll != null ? zahl(z.soll) : "90"} aria-label={`${tt("Soll in Prozent")} · ${z.name}`}
                          onChange={(e) => { const v = e.target.value.replace(/[^\d,.]/g, ""); setSoll((x) => ({ ...x, [z.modell]: v })); }} />
                        <button type="button" className="zes-knopf" data-geste="es-soll-speichern" title={!laeuft && neuWert == null ? tt("Zuerst einen gültigen Wert eingeben.") : undefined} disabled={laeuft || neuWert == null} onClick={() => sollSpeichern(z)}>{tt("Speichern")}</button>
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : <p className="zes-wert">{tt("Noch kein Ablauf-Modell — sobald ein Ablauf läuft, erscheint hier sein Ziel.")}</p>}
          {ruhig && aktiv.length ? <div className="zes-reihe"><button type="button" className="zes-knopf" data-geste="es-ziele-alle" onClick={() => setAlleZiele(!alleZiele)}>{alleZiele ? tt("Nur Ziele mit Verlauf") : `${tt("Auch Ziele ohne Schritte in 4 Wochen")} (${ruhig})`}</button></div> : null}
          <span className="zes-leise">{tt("Das Soll gilt für das Ziel des Ablaufs, nicht nur für dieses Profil.")}</span>{darf ? <NurAnsehen darf={darfTief} klasse="zes-leise" /> : null}
        </div>

        <div className="zes-teil" data-es-teil="stufen">
          <h4>{tt("Stufen")}</h4>
          <p className="zes-wert"><b>{s.zeilen} {tt(s.zeilen === 1 ? "Zeile" : "Zeilen")}</b>{stufenText ? ` · ${stufenText}` : ""}</p>
          <div className="zes-reihe"><button type="button" className="zes-knopf" data-geste="es-stufen" onClick={() => zuTab("autonomie")}>{tt(darfTief ? "Stufen einstellen" : "Stufen ansehen")}</button></div>
        </div>
      </div>
    </section>
  );
}
