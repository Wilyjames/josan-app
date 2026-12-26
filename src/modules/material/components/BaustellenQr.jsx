// ============================================================
//  K4 · Meldung 11 — « Der Ausgabe-QR-Code für Material gilt je Baustelle,
//  nicht je Material. » Deux écrans :
//   · BaustellenQrVerwaltung (Lager, QR-Verfolgung) : un QR d'Ausgabe par
//     Baustelle active — erzeugen, neu erzeugen (l'ancien devient caduc),
//     drucken. Le bouton n'apparaît qu'à qui peut écrire le Material ; la
//     porte rejuge le droit.
//   · BaustellenAusgabeSheet (Mein Material, après le scan) : la liste des
//     articles du Lager, une quantité par ligne, puis UNE Ausgabe par ligne
//     sur la Baustelle du QR (`bewegungBuchen`, inchangée).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { QrCode, druckeQrEtiketten } from "../../../components/QrCode.jsx";
import { artikelStand, matKategorieIcon } from "../logic.js"; import { einheitZusatz } from "../materialName.js";   // §17.23 : « im Lager: 50 » dit de quoi
import { bsQrLink, bsQrSchluessel, bsQrFehlend } from "../baustellenQrLogik.js";
import { useBaustellenQr, baustellenAusgabeBuchen, ohneGebuchteZeilen, bsQrAutoVersuch } from "../baustellenQr.js"; import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { MATERIAL_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »

export function BaustellenQrVerwaltung({ baustellen = [], drole = "material", wer = null, toast = null }) {
  const { baustellenQr, erzeugen, entziehen, geladen, ergaenzen } = useBaustellenQr();
  const darf = darfSchreiben("material", drole);
  // HOTFIX material-ux (Inhaber 01.11.) — der QR ist für ALLE Baustellen da, ohne
  // Klick : fehlt einer Baustelle der Eintrag, legt der SERVER das Token an
  // (idempotent). Höchstens EIN Aufruf je Baustelle und Sitzung (bsQrAutoVersuch),
  // nur für wer Material schreibt, erst wenn der Stand gelesen ist.
  const fehlendSchluessel = bsQrFehlend(baustellen, baustellenQr).map(bsQrSchluessel).join("|");
  useEffect(() => {
    if (!geladen || !darf || !fehlendSchluessel) return;
    const neu = bsQrAutoVersuch(bsQrFehlend(baustellen, baustellenQr));
    if (!neu.length) return;
    ergaenzen(neu).catch(() => { /* ohne Tür (Demo, alte Datenbank) bleibt « QR-Code erzeugen » */ });
  }, [geladen, darf, fehlendSchluessel]); // eslint-disable-line react-hooks/exhaustive-deps -- nur eine neue Lücke löst den (einmaligen) Aufruf aus
  const [frage, setFrage] = useState(null);   // clé de la Baustelle dont le renouvellement est demandé
  const [busy, setBusy] = useState(null);
  const los = async (b) => {
    const key = bsQrSchluessel(b);
    if (busy) return;
    setBusy(key);
    try {
      const e = baustellenQr[key];
      await erzeugen({ baustelle: b, erwartet: (e && e.token) || "", wer, rolle: drole, gueltigeBaustellen: baustellen });
      toast && toast("✓ " + tt(e && e.token ? "Neuer Ausgabe-QR-Code erzeugt — der alte gilt nicht mehr" : "Ausgabe-QR-Code erzeugt") + " · " + b);
      setFrage(null);
    } catch (err) { toast && toast(tt(String((err && err.message) || "Fehler")), "err"); }
    setBusy(null);
  };
  const sperren = async (b) => {
    const key = bsQrSchluessel(b);
    if (busy) return;
    setBusy(key);
    try {
      const e = baustellenQr[key];
      await entziehen({ baustelle: b, erwartet: (e && e.token) || "", wer, rolle: drole });
      toast && toast("✓ " + tt("Ausgabe-QR-Code gesperrt — er gilt nicht mehr") + " · " + b);
      setFrage(null);
    } catch (err) { toast && toast(tt(String((err && err.message) || "Fehler")), "err"); }
    setBusy(null);
  };
  const drucken = (b, e) => {
    const f = druckeQrEtiketten([{ value: bsQrLink(e.token), name: b, sub: tt("Material-Ausgabe für diese Baustelle"), badge: "🏗" }],
      { titel: `Ausgabe-QR · ${b}` });
    if (f) toast && toast(tt(f), "warn");
  };
  if (!baustellen.length) return (
    <section className="sec no-print" data-anker="material.baustellen-qr">
      <div className="sec-h"><span className="sec-n">{secIkone("🏗")}</span><span className="sec-t">{tt("Ausgabe-QR je Baustelle")}</span></div>
      <div className="sec-b"><div className="empty"><span className="empty-ic">🏗</span>{tt(leerSatz("Keine aktive Baustelle — noch kein Ausgabe-QR-Code nötig.", QUELLE.material))}</div></div>
    </section>
  );
  return (
    <section className="sec no-print" data-anker="material.baustellen-qr">
      <div className="sec-h"><span className="sec-n">{secIkone("🏗")}</span><span className="sec-t">{tt("Ausgabe-QR je Baustelle")} ({baustellen.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Ein QR-Code je Baustelle: scannen, Materialien und Mengen wählen, Ausgabe buchen. Der Artikel-QR dient nur noch zur Identifikation.")}</div>
        <div className="mat-qr-grid">
          {baustellen.map((b) => {
            const key = bsQrSchluessel(b);
            const e = baustellenQr[key];
            return (
              <div key={key} className="kf-item mat-qr-karte">
                {e && e.token ? <QrCode value={bsQrLink(e.token)} size={96} badge="🏗" /> : <div className="empty"><span className="empty-ic">🏗</span>{tt("Noch kein Ausgabe-QR-Code")}</div>}
                <div>
                  <b>{b}</b>
                  {e && e.erzeugtAm && <div className="fns">{tt("Erzeugt")}: {new Date(e.erzeugtAm).toLocaleDateString("de-DE")}{e.erzeugtVon ? ` · ${e.erzeugtVon}` : ""}</div>}
                  {e && e.token && <button className="linkbtn" style={{ marginTop: 4 }} onClick={() => drucken(b, e)}>🖨 {tt("Drucken")}</button>}
                  {darf && (!e || !e.token
                    ? <button className="btn-ghost sm" style={{ marginTop: 4 }} disabled={!!busy} data-anker="material.baustellen-qr-erzeugen" onClick={() => los(b)}>{tt("QR-Code erzeugen")}</button>
                    : frage !== key
                      ? <button className="linkbtn" style={{ marginTop: 4 }} data-anker="material.baustellen-qr-neu" onClick={() => setFrage(key)}>↻ {tt("Neuen QR-Code erzeugen")}</button>
                      : <div className="kf-chip orange" role="group">{tt("Der alte QR-Code wird ungültig. Neuen QR-Code erzeugen?")}{" "}
                          <button className="btn-ghost sm" disabled={!!busy} onClick={() => los(b)}>{tt("Ja, neu erzeugen")}</button>{" "}
                          <button className="linkbtn" disabled={!!busy} data-anker="material.baustellen-qr-sperren" onClick={() => sperren(b)}>{tt("Nur sperren")}</button>{" "}
                          <button className="linkbtn" disabled={!!busy} onClick={() => setFrage(null)}>{tt("Abbrechen")}</button></div>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function BaustellenAusgabeSheet({ baustelle, inventar = [], bewegungen = [], mat, maName, maId = null,
  gueltigeBaustellen, toast = null, onClose, nurLesen = false }) {
  const [mengen, setMengen] = useState({});
  const [suche, setSuche] = useState("");
  const [busy, setBusy] = useState(false);
  const fondGeste = useRef(false); const sperre = useRef(false); const ruf = useRef(null);   // M1C-01/02 : garde synchrone du double clic ; une clef par envoi, gardée jusqu'au succès
  const liste = useMemo(() => inventar
    .map((a) => ({ a, frei: artikelStand(a, bewegungen).imLager }))
    .filter(({ a, frei }) => frei > 0 && (!clean(suche) || clean(a.name).toLowerCase().includes(clean(suche).toLowerCase())))
    .sort((x, y) => String(x.a.name).localeCompare(String(y.a.name))), [inventar, bewegungen, suche]);
  const gewaehlt = Object.entries(mengen).filter(([, m]) => Number(String(m).replace(",", ".")) > 0);
  const buchen = async () => {
    if (nurLesen || sperre.current) return; sperre.current = true;
    setBusy(true); if (!ruf.current) ruf.current = `bsaus-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await baustellenAusgabeBuchen({ buchen: mat.bewegungBuchen, inventar, ruf: ruf.current,
        zeilen: gewaehlt.map(([artikelId, menge]) => ({ artikelId, menge })),
        baustelle, wer: maName, empfaenger: maName, empfaengerId: maId, gueltigeBaustellen });
      toast && toast("✓ " + tt("Ausgegeben an") + " " + baustelle + " · " + gewaehlt.length + " " + tt("Positionen")); ruf.current = null;
      onClose && onClose();
    } catch (e) {
      const n = (e && e.gebucht && e.gebucht.length) || 0;
      if (n) setMengen((m) => ohneGebuchteZeilen(m, e && e.gebucht));   // PR-verw-c-02 : la feuille ne garde que le reste à sortir
      toast && toast((n ? `${n} ${tt("Positionen gebucht")} · ` : "") + tt(String((e && e.message) || "Fehler")), "err");
    }
    finally { sperre.current = false; setBusy(false); }
  };
  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose && onClose(); }}>
      <div className="modal ma-mat-sheet" role="dialog" aria-modal="true" data-anker="material.baustellen-ausgabe" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{zeichen("🏗")} {baustelle}</b><button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          <div className="hint">{tt("Materialien und Mengen wählen — die Ausgabe wird auf diese Baustelle gebucht.")}</div>
          <label className="lbl">{tt("Material suchen")}
            <input className="inp" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={tt("Name")} /></label>
          {!liste.length && <LeerOderFehlerSchalter quelle={MATERIAL_KEY}><div className="empty"><span className="empty-ic">📦</span>{tt(leerSatz("Kein Material im Lager verfügbar.", QUELLE.material))}</div></LeerOderFehlerSchalter>}
          {liste.map(({ a, frei }) => (
            <label key={a.id} className="lbl" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
              <span>{matKategorieIcon(a.kategorie)} {a.name} <small className="fns">({tt("im Lager")}: {frei}{einheitZusatz(a)})</small></span>
              <ZahlFeld className="inp" style={{ width: "6.5em" }} min="0" max={frei} aria-label={`${tt("Menge")} ${a.name}`}
                value={mengen[a.id] ?? ""} placeholder="0"
                onChange={(e) => setMengen((m) => ({ ...m, [a.id]: e.target.value }))} />
            </label>
          ))}
          <button className="btn-prim" style={{ marginTop: 10 }} disabled={busy || nurLesen || !gewaehlt.length} title={nurLesen ? tt("Nur lesen — die Ausgabe braucht das Schreibrecht für Material.") : !gewaehlt.length ? tt("Erst eine Menge eintragen.") : ""}
            data-anker="material.baustellen-ausgabe-buchen" onClick={buchen}>
            ✓ {tt("Ausgabe buchen")}{gewaehlt.length ? ` (${gewaehlt.length})` : ""}</button>
        </div>
      </div>
    </div>
  );
}

export default BaustellenQrVerwaltung;
