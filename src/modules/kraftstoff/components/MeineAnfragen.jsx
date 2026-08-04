// ============================================================
//  MeineAnfragen — liste MA (P3, cahier §1/§15) : statuts colorés,
//  saldo + historique des bewegungen, upload du Tankbelegs depuis
//  la transaction (photo + montant saisi + OCR-Vorschlag lazy).
//  Les DEUX montants (Vorschlag / freigegeben) restent visibles.
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro, tsLabel, uid } from "../../../lib/format.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { statusInfo, belegFehlt, belegDifferenz, routenPunkte } from "../logic.js";
import { erkenneSumme } from "../ocr.js";
import { useKraftstoff } from "../hooks.js";
import TransaktionsChat from "./TransaktionsChat.jsx";

const BEWEGUNG_LABEL = {
  tankbeleg_differenz: "Tankbeleg-Differenz",
  aufrechnung: "Aufrechnung",
  lohnabzug: "Lohnabzug",
  korrektur: "Korrektur",
  auszahlung: "Auszahlung",
};

function BelegUpload({ anfrage, onEinreichen, toast }) {
  // Wortlaut 47.2 : PLUSIEURS tickets par demande (Multitank) — chaque
  // photo est lue par l'OCR, la somme fait le Vorschlag.
  const [fotos, setFotos] = useState([]);      // [{ name, type, data }]
  const [betrag, setBetrag] = useState("");
  const [ocr, setOcr] = useState(null);        // montant lu — SEULEMENT affiché
  const [ocrLaeuft, setOcrLaeuft] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  // Baustellen servies par cette Tankfüllung (Wortlaut 19.07) : proposées depuis
  // l'Anfrage (multi-Baustelle) ; le MA coche celles réellement servies + trajet réel.
  const belegOpt = (Array.isArray(anfrage.baustellen) && anfrage.baustellen.filter((b) => b.schichtId).length)
    ? anfrage.baustellen.filter((b) => b.schichtId)
    : (anfrage.schichtId ? [{ schichtId: anfrage.schichtId, baustelle: (anfrage.schichtInfo && anfrage.schichtInfo.baustelle) || tt("Schicht") }] : []);
  const [served, setServed] = useState(() => new Set(belegOpt.map((o) => o.schichtId)));
  const [trajekt, setTrajekt] = useState("");
  const [kmStand, setKmStand] = useState("");

  const fotoWaehlen = async (ev) => {
    const files = [...(ev.target.files || [])];
    ev.target.value = "";
    if (!files.length) return;
    try {
      const neue = [];
      for (const f of files) neue.push(await prepFile(f, 1600));
      const alle = [...fotos, ...neue];
      setFotos(alle); setOcr(null); setOcrLaeuft(true);
      // OCR en arrière-plan (tesseract.js lazy) — chaque ticket est lu, la
      // SOMME fait le Vorschlag ; silencieux en cas d'échec, le montant lu
      // n'est JAMAIS substitué à la saisie du MA.
      erkenneSumme(alle.map((x) => x.data)).then((r) => { setOcr(r.summe); setOcrLaeuft(false); });
    } catch (err) { toast && toast(err.message, "err"); }
  };

  const senden = async () => {
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; }
    setBusy(true);
    try {
      // Tous les tickets sont sauvés — le premier porte l'id historique,
      // les suivants voyagent dans dateiIds (multi-PDF du Bloc 4.2).
      const ids = [];
      for (const f of fotos) { const id = uid(); await saveFile(id, f); ids.push(id); }
      const r = await onEinreichen({
        transaktionId: anfrage.transaktion.id,
        dateiId: ids[0] || null, dateiIds: ids.slice(1),
        belegBetrag: b, ocrBetrag: ocr,
        baustellen: belegOpt.filter((o) => served.has(o.schichtId)),
        trajektReal: trajekt, kmStand,
      });
      const diff = r && r.differenz != null ? r.differenz : belegDifferenz(b, anfrage.transaktion.betrag);
      toast && toast(diff < 0
        ? `${tt("Beleg gesendet")} — ${tt("Differenz")} ${euro(diff)} ${tt("wird deinem Konto belastet")}`
        : tt("Beleg gesendet — danke!"));
    } catch (err) { toast && toast(err.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-beleg no-print">
      <div className="kf-beleg-h">🧾 <b>{tt("Tankbeleg fehlt")}</b> — {tt("bitte Foto + Betrag einreichen")}</div>
      <div className="kf-beleg-row">
        {fotos.map((f, i) => (
          <span key={i} className="kfs-upok">📷 {f.name}
            <button className="linkbtn del" onClick={() => {
              const rest = fotos.filter((_, j) => j !== i);
              setFotos(rest); setOcr(null);
              if (rest.length) { setOcrLaeuft(true);
                erkenneSumme(rest.map((x) => x.data)).then((r2) => { setOcr(r2.summe); setOcrLaeuft(false); }); }
            }}>✕</button></span>))}
        <button className="btn-ghost sm" onClick={() => ref.current && ref.current.click()}>
          📷 {fotos.length ? tt("weiteren Beleg hinzufügen") : tt("Beleg fotografieren")}</button>
        <input ref={ref} type="file" accept="image/*" capture="environment" multiple style={{ display: "none" }} onChange={fotoWaehlen} />
      </div>
      {belegOpt.length > 0 && (
        <div className="kf-beleg-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 4 }}>
          <label className="lbl" style={{ margin: 0 }}>{tt("Für welche Baustelle(n) war diese Tankfüllung?")}</label>
          {belegOpt.map((o) => (
            <label key={o.schichtId} className="chk" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="checkbox" checked={served.has(o.schichtId)}
                onChange={() => setServed((s) => { const n = new Set(s); if (n.has(o.schichtId)) n.delete(o.schichtId); else n.add(o.schichtId); return n; })} />
              {o.baustelle}
            </label>
          ))}
          <input className="inp" value={trajekt} onChange={(e) => setTrajekt(e.target.value)}
            placeholder={tt("Tatsächlicher Trajet / Bemerkung (optional)")} />
        </div>
      )}
      <div className="kf-beleg-row">
        <input className="inp" type="number" inputMode="numeric" value={kmStand} placeholder={tt("km-Stand (Tacho)")} onChange={(e) => setKmStand(e.target.value)} style={{ maxWidth: 160 }} />
      </div>
      <div className="kf-beleg-row">
        <input className="inp kf-betrag" type="number" step="0.01" min="0" inputMode="decimal"
          value={betrag} placeholder={tt("Betrag €")} onChange={(e) => setBetrag(e.target.value)} />
        {ocrLaeuft && <span className="kf-ocr laeuft">🔍 {tt("Beleg wird gelesen …")}</span>}
        {!ocrLaeuft && ocr != null && <span className="kf-ocr">🔍 {tt("Erkannt:")} {euro(ocr)}{fotos.length > 1 ? ` (${fotos.length} ${tt("Tickets")})` : ""}</span>}
        <button className="btn-prim kf-beleg-send" disabled={busy || !String(betrag).trim()} onClick={senden}>
          {busy ? tt("Wird gesendet …") : tt("Beleg senden")}
        </button>
      </div>
      <div className="hint">{tt("Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.")}</div>
    </div>
  );
}

export default function MeineAnfragen({ me, toast }) {
  const { laedt, anfragen, bewegungen, saldo, chats, lohnabzuege, belegEinreichen, chatSenden } = useKraftstoff(me);
  const [verlaufOffen, setVerlaufOffen] = useState(false);

  return (
    <div className="kf-liste">
      {/* ---- Mon saldo (dérivé des bewegungen, §2.3) ---- */}
      <div className={"kf-saldo" + (saldo < 0 ? " neg" : "")}>
        <div className="kf-saldo-l">
          <span className="lbl" style={{ margin: 0 }}>{tt("Mein Kraftstoff-Konto")}</span>
          <b className="kf-saldo-v">{euro(saldo)}</b>
          {saldo < 0 && <span className="kf-saldo-h">{tt("Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.")}</span>}
        </div>
        {bewegungen.length > 0 &&
          <button className="linkbtn" onClick={() => setVerlaufOffen((v) => !v)}>
            {verlaufOffen ? tt("Verlauf verbergen") : tt("Verlauf ansehen")} ({bewegungen.length})
          </button>}
      </div>
      {/* Wortlaut 25.07 (24) : la coupure sur salaire ne doit pas tomber sans
          prévenir. Elle s'annonce ici, puis se confirme ici. */}
      {(lohnabzuege || []).filter((l) => l.status !== "abgelehnt").map((l) => (
        <div key={l.id} className={"kf-abzug " + (l.status === "bestaetigt" ? "ok" : "warn")}>
          {l.status === "bestaetigt"
            ? <>✓ <b>{euro(l.betrag)}</b> {tt("wurden mit deinem Lohn verrechnet")} ({l.monat})
              {l.bestaetigtVon ? <span className="kf-bew-n"> — {tt("bestätigt von")} {l.bestaetigtVon}</span> : null}
              {l.bestaetigtAm ? <span className="kf-bew-d"> {tsLabel(l.bestaetigtAm)}</span> : null}</>
            : <>⏳ <b>{euro(l.betrag)}</b> {tt("sollen mit deinem Lohn verrechnet werden")} ({l.monat}) — {tt("die Lohnbuchhaltung prüft noch.")}
              {l.grund ? <span className="kf-bew-n"> {l.grund}</span> : null}</>}
        </div>
      ))}
      {verlaufOffen && bewegungen.map((b) => (
        <div key={b.id} className="kf-bew">
          <span className="kf-bew-g">{tt(BEWEGUNG_LABEL[b.grund] || b.grund)}</span>
          <span className="kf-bew-n">{b.notiz || ""}</span>
          <span className="kf-bew-d">{tsLabel(b.createdAt)}</span>
          <b className={"kf-bew-b" + (b.betrag < 0 ? " neg" : " pos")}>{b.betrag > 0 ? "+" : ""}{euro(b.betrag)}</b>
        </div>
      ))}

      {/* ---- Mes demandes ---- */}
      {laedt && <div className="hint">{tt("Wird geladen …")}</div>}
      {!laedt && !anfragen.length &&
        <div className="empty">{tt("Noch keine Kraftstoff-Anfrage — starte oben deine erste.")}</div>}
      {anfragen.map((a) => {
        const st = statusInfo(a.status);
        const fehlt = belegFehlt(a);
        return (
          <div key={a.id} className={"kf-item " + st.farbe}>
            <div className="kf-item-h">
              <b className="kf-item-t">
                {a.besonderheit
                  ? "⭐ " + tt("Besonderheit")
                  : "🛠 " + ((a.schichtInfo && a.schichtInfo.baustelle) || tt("Schicht"))}
              </b>
              <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
              {fehlt && <span className="kf-chip rot">🧾 {tt("Tankbeleg fehlt")}</span>}
              <span className="kf-item-d">{tsLabel(a.createdAt)}</span>
            </div>
            {a.besonderheit && a.besonderheitGrund && <div className="kf-item-g">„{a.besonderheitGrund}“</div>}
            {!a.besonderheit && a.schichtInfo &&
              <div className="kf-item-g">{tt(a.schichtInfo.tagLabel || "")} {a.schichtInfo.datum || ""} · {a.schichtInfo.uhrzeit || ""}</div>}
            <div className="kf-route sm">
              {routenPunkte(a).map((p, i) => (
                <div key={i} className={"kf-pt " + p.art}>
                  <i>{p.art === "start" ? "●" : p.art === "ziel" ? "◉" : "○"}</i>
                  <span>{p.adresse}{p.grund ? <em> — {p.grund}</em> : null}</span>
                </div>
              ))}
            </div>
            <div className="kf-item-z">
              {a.kmBerechnet != null && <span>≈ {String(a.kmBerechnet).replace(".", ",")} km{a.hinRueck ? " ⇄" : ""}</span>}
              {a.kmBerechnet == null && <span>{tt("Berechnung folgt (offline eingereicht)")}</span>}
              {a.betragVorschlag != null &&
                <span>{tt("Vorschlag")}: <b>{euro(a.betragVorschlag)}</b></span>}
              {a.betragFreigegeben != null &&
                <span className="kf-frei">✓ {tt("Freigegeben")}: <b>{euro(a.betragFreigegeben)}</b></span>}
              {a.transaktion && <span>{tt("Gesendet")}: <b>{euro(a.transaktion.betrag)}</b></span>}
            </div>
            {a.status === "abgelehnt" && a.ablehnungsgrund &&
              <div className="kf-abl">✕ {tt("Ablehnungsgrund")}: {a.ablehnungsgrund}</div>}
            {fehlt && <BelegUpload anfrage={a} onEinreichen={belegEinreichen} toast={toast} />}
            {/* Le fil du Tankbeleg — il n'existait que chez le gestionnaire.
                Il s'ouvre tout seul quand il y a un message non lu de sa part. */}
            {a.transaktion && (
              <TransaktionsChat transaktionId={a.transaktion.id} chats={chats}
                chatSenden={chatSenden} von="ma" name={(me && me.name) || ""} toast={toast}
                titel={tt("Nachrichten zum Tankbeleg")}
                offenStandard={(chats || []).some((c) => c.transaktionId === a.transaktion.id && c.von !== "ma")} />
            )}
            {a.beleg && a.beleg.status !== "fehlt" && (
              <div className="kf-belegok">
                🧾 {tt("Beleg")}: <b>{euro(a.beleg.belegBetrag)}</b>
                {a.beleg.ocrBetrag != null && <span className="kf-ocr"> · 🔍 {tt("Erkannt:")} {euro(a.beleg.ocrBetrag)}</span>}
                {belegDifferenz(a.beleg.belegBetrag, a.beleg.betragGesendet) < 0 &&
                  <span className="kf-bew-b neg"> · {tt("Differenz")} {euro(belegDifferenz(a.beleg.belegBetrag, a.beleg.betragGesendet))}</span>}
              </div>
            )}
          </div>
        );
      })}
      <div className="hint">
        {tt("Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.")}
      </div>
    </div>
  );
}
