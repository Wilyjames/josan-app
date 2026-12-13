// ============================================================
//  Z1 HOTFIX 2 (13.12.2026) — L'ONGLET « TRÄGER » DE LA VERTEILUNG (clé fix:nur_hauptprofil_1213 ; AUS : jamais rendu).
//  Pour chaque profil du bureau : qui le porte (comptes), d'où (von der Inhaberin gewählt / Hauptprofil / über Zweitprofil),
//  et l'alerte « Ohne Hauptträger » quand personne ne le porte — ces profils viennent EN TÊTE, avec un bandeau qui les nomme.
//  La Geschäftsführung et l'Administrator choisissent les comptes (puces à bascule, jamais un <select>), Speichern ;
//  « Wahl aufheben » rend le profil à la règle du profil principal. Le serveur juge tout (zwilling_traeger_lesen /
//  zwilling_profil_traeger_setzen). Seulement les classes du panneau (zvr-*) et les jetons --tbd-*.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { refusText } from "../laden.js";
import { traegerLesen, traegerSetzen, traegerOrdnung, QUELLE } from "../traeger.js";
import { profilName } from "./VerteilungRegler.jsx";

const TON = Object.freeze({ inhaberin: { "data-herkunft": "inhaberin" }, haupt: { "data-art": "aktion" }, neben: { "data-art": "entscheidung" }, ohne: { "data-ton": "frei" } });

export default function TraegerTab({ lesen = traegerLesen, setzen = traegerSetzen, melden = () => {}, start = null } = {}) {
  const [daten, setDaten] = useState(start);
  const [offen, setOffen] = useState(null);
  const [wahl, setWahl] = useState(() => new Set());
  const [laeuft, setLaeuft] = useState(false);
  const laden = useCallback(async () => { const r = await lesen(); setDaten(r); return r; }, [lesen]);
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    lesen().then((r) => { if (lebt) setDaten(r); });
    return () => { lebt = false; };
  }, [lesen, start]);

  const ok = daten && !daten.fehler;
  const darf = ok && daten.darf_regeln === true;
  const namen = useMemo(() => new Map((ok ? daten.konten : []).map((k) => [k.id, k.name || tt("Konto")])), [ok, daten]);
  const profile = ok ? traegerOrdnung(daten.profile) : [];
  const ohne = profile.filter((p) => p.quelle === "ohne");
  const gewaehlt = profile.filter((p) => p.quelle === "inhaberin").length;

  if (!daten) return <p className="zvr-leer" role="status">{tt("Wird geladen …")}</p>;
  if (!ok) {
    return (
      <div className="zvr-leer">
        <p className="zvr-meldung" data-ton="fehler" role="alert">{tt("Die Träger konnten nicht gelesen werden.")}</p>
        <p><button type="button" className="zvr-knopf" onClick={laden}>{tt("Erneut laden")}</button></p>
      </div>
    );
  }

  const oeffnen = (p) => { setOffen(p.profil); setWahl(new Set(p.gewaehlt.map((g) => g.konto))); };
  const speichern = async (profil, konten) => {
    setLaeuft(true);
    try {
      const r = await setzen({ profil, konten });
      if (r && r.fehler) { melden({ fehler: true, text: tt(refusText(r)) }); return; }
      melden({ fehler: false, text: konten.length ? `${tt("Träger gespeichert")}: ${tt(profilName(profil))}` : `${tt("Wahl aufgehoben")}: ${tt(profilName(profil))}` });
      setOffen(null); await laden();
    } finally { setLaeuft(false); }
  };

  return (
    <>
      {ohne.length ? (
        <p className="zvr-meldung" data-ton="fehler" role="alert" data-anker="zwilling.traeger.ohne">
          <b>{ohne.length} {tt(ohne.length === 1 ? "Profil ohne Hauptträger" : "Profile ohne Hauptträger")}:</b> {ohne.map((p) => tt(profilName(p.profil))).join(", ")}.
          {" "}{tt("Ihre Aufgaben bleiben beim Profil, bis jemand gewählt ist.")}
        </p>
      ) : (
        <p className="zvr-meldung" data-ton="ok" role="status">{tt("Jedes Profil hat einen Träger.")}</p>
      )}
      <ul className="zvr-zahlen" aria-label={tt("Träger")}>
        <li><strong>{profile.length}</strong>{tt("Profile")}</li>
        <li><strong>{gewaehlt}</strong>{tt("von der Inhaberin gewählt")}</li>
        <li><strong>{ohne.length}</strong>{tt("ohne Hauptträger")}</li>
      </ul>
      <p className="zvr-mehr">{tt("Aufgaben gehen nur an das Hauptprofil eines Kontos. Hat ein Profil niemanden als Hauptprofil, tragen es die Konten mit diesem Zweitprofil — außer Geschäftsführung und Administrator. Eine Wahl der Inhaberin geht immer vor.")}</p>
      <ul className="zvr-vertretung" data-anker="zwilling.traeger">
        {profile.map((p) => (
          <li key={p.profil} className="zvr-v-karte" data-traeger-profil={p.profil} data-quelle={p.quelle}>
            <div className="zvr-v-kopf">
              <strong>{tt(profilName(p.profil))}</strong>
              <span className="zvr-v-stand"><span className="zvr-marke" {...TON[p.quelle]}>{tt(QUELLE[p.quelle] || p.quelle)}</span></span>
            </div>
            {p.konten.length ? (
              <ul className="zvr-profile" aria-label={tt("Träger")}>{p.konten.map((k) => <li key={k}>{namen.get(k) || tt("Konto")}</li>)}</ul>
            ) : (
              <p className="zvr-v-wahl">{tt("Niemand trägt dieses Profil.")}</p>
            )}
            <p className="zvr-mehr">{p.haupt} {tt("mit Hauptprofil")} · {p.neben} {tt("mit Zweitprofil")}</p>
            {darf ? (
              offen === p.profil ? (
                <div className="zvr-editor">
                  <ul className="zvr-chips" aria-label={tt("Träger wählen")}>
                    {daten.konten.map((k) => (
                      <li key={k.id}><button type="button" className="zvr-chip" aria-pressed={wahl.has(k.id)} disabled={laeuft}
                        onClick={() => { const n = new Set(wahl); if (n.has(k.id)) n.delete(k.id); else n.add(k.id); setWahl(n); }}>
                        {k.name || tt("Konto")} <small>{tt(profilName(k.drole))}</small></button></li>
                    ))}
                  </ul>
                  <div className="zvr-reihe">
                    <button type="button" className="zvr-knopf" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
                    {p.gewaehlt.length ? <button type="button" className="zvr-knopf" disabled={laeuft} data-geste="traeger-aufheben" onClick={() => speichern(p.profil, [])}>{tt("Wahl aufheben")}</button> : null}
                    <button type="button" className="zvr-knopf" data-haupt="" data-geste="traeger-speichern" disabled={laeuft || !wahl.size}
                      title={!wahl.size ? tt("Mindestens ein Konto wählen.") : undefined} onClick={() => speichern(p.profil, [...wahl])}>{tt(laeuft ? "Wird gespeichert …" : "Speichern")}</button>
                  </div>
                </div>
              ) : (
                <div className="zvr-reihe" style={{ justifyContent: "flex-start" }}>
                  <button type="button" className="zvr-knopf" {...(p.quelle === "ohne" ? { "data-haupt": "" } : {})} data-geste="traeger-waehlen" onClick={() => oeffnen(p)}>{tt("Träger wählen")}</button>
                </div>
              )
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
