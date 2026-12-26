// ============================================================
//  M1.ba-01 · 12.11.2026 — T10 · sous un contrat : Kaution (versée / rendue / retenue),
//  clés (qui, depuis quand, retour, historique), protocole Einzug/Auszug avec photos.
//  Monté par UnterkunftVertraege.jsx seulement sous read_from["unterkunft:kaution_schluessel"] = "an".
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { euro, zahlAusDe } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { prepFile, saveFile, getFile, downloadDataUrl } from "../../../lib/files.js";
import { kautionSaldo, kautionBuchen, schluesselAusgegeben, schluesselAusgeben, schluesselZurueck, protokollAnlegen, KAUTION_ARTEN } from "../kautionSchluessel.js"; import { useKautionAntworten, kautionAntwortWort } from "../kautionAntwort1224.js";

const ART_WORT = { gezahlt: "Eingezahlt", zurueck: "Zurückerhalten", einbehalten: "Einbehalten" };
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const fotoId = () => "ukprot-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const leerK = () => ({ art: "gezahlt", betrag: "", datum: heuteIso(), grund: "", ma: "", lohn: false });
const leerS = () => ({ bezeichnung: "", inhaber: "", seit: heuteIso() });
const leerP = () => ({ art: "einzug", datum: heuteIso(), zustand: "", maengel: "", zaehler: "" });

export default function KautionSchluessel({ vertrag: vP = null, akteur = "", drole = "verwaltung", schreibRechte = null, toast, onGeaendert, mitarbeiter = [] }) {
  const v = vP && typeof vP === "object" ? vP : {};   // peint à vide sans contrat (banc audit-schirm-rendu)
  const darf = darfSchreiben("unterkunft", drole, schreibRechte);
  const rechte = { drole, schreibRechte };
  const [offen, setOffen] = useState(null);            // "kaution" | "schluessel" | "protokoll" | null
  const [k, setK] = useState(leerK);
  const [s, setS] = useState(leerS);
  const [p, setP] = useState(leerP);
  const [fotos, setFotos] = useState([]);
  const [historie, setHistorie] = useState(false);
  const saldo = kautionSaldo(v);
  const draussen = schluesselAusgegeben(v);
  const alleSchluessel = Array.isArray(v.schluessel) ? v.schluessel : [];
  const protokolle = Array.isArray(v.protokolle) ? v.protokolle : [];
  const buchungen = Array.isArray(v.kautionBuchungen) ? v.kautionBuchungen : []; const antworten = useKautionAntworten(buchungen, drole);

  // A6 24.12 : un geste à la fois. Un double clic enregistrait deux fois la Kaution. Après l'enregistrement, les champs sont vides :
  // le formulaire rouvert portait encore le montant et le motif d'avant.
  const laeuft = useRef(false);
  const tun = async (f, ok, leeren) => {
    if (laeuft.current) return;
    laeuft.current = true;
    try { await f(); toast && toast(tt(ok)); if (leeren) { leeren(); setOffen(null); } onGeaendert && onGeaendert(); }
    catch (e) { toast && toast(tt(e.message), "err"); }
    finally { laeuft.current = false; }
  };
  const kautionSenden = () => tun(async () => {
    const person = mitarbeiter.find((m) => m && String(m.id) === k.ma);   // A6 24.12 : une personne de la liste, plus un texte libre
    if (k.art === "einbehalten" && k.lohn && !person) throw new Error("Mitarbeiter für den Lohnabzug fehlt.");
    await kautionBuchen(v.id, { art: k.art, betrag: zahlAusDe(k.betrag), datum: k.datum, grund: k.grund,
    lohnabzug: k.art === "einbehalten" && k.lohn ? { maId: person.id, name: person.name } : null }, akteur, rechte);
  }, "Kaution gebucht ✓", () => setK(leerK()));
  const schluesselSenden = () => tun(() => schluesselAusgeben(v.id, s, akteur, rechte), "Schlüssel ausgegeben ✓", () => setS(leerS()));
  const protokollSenden = () => tun(async () => {
    if (!p.zustand.trim()) throw new Error("Zustand ist Pflicht.");   // avant les photos : elles partaient déjà au serveur
    const ids = [];
    for (const f of fotos) { const id = fotoId(); await saveFile(id, f); ids.push(id); }
    await protokollAnlegen(v.id, { ...p, fotoIds: ids }, akteur, rechte);
  }, "Protokoll gespeichert ✓", () => { setP(leerP()); setFotos([]); });
  const fotoOeffnen = async (id) => { try { const f = await getFile(id); if (f && f.data) downloadDataUrl(f.name || "protokoll.jpg", f.data); else toast && toast(tt("Foto nicht gefunden."), "warn"); } catch (e) { toast && toast(tt(e.message), "err"); } };

  return (
    <div data-anker="unterkunft.kaution-schluessel" data-vertrag={v.id} style={{ marginTop: 8 }}>
      <div className="uk-fakten" data-anker="unterkunft.kaution-saldo">
        <span>{zeichen("🔒")} {tt("Kaution")}: {euro(saldo.soll)}</span>
        <span className={"wchip " + (saldo.gezahlt >= saldo.soll && saldo.soll > 0 ? "green" : "amber")}>{tt("eingezahlt")} {euro(saldo.gezahlt)}</span>
        {saldo.zurueck > 0 && <span className="wchip blue">{tt("zurück")} {euro(saldo.zurueck)}</span>}
        {saldo.einbehalten > 0 && <span className="wchip red">{tt("einbehalten")} {euro(saldo.einbehalten)}</span>}
        <span>{tt("beim Vermieter")}: {euro(saldo.offen)}</span>
        <span>{zeichen("🔑")} {draussen.length} {tt("Schlüssel ausgegeben")}</span>
        <span>{zeichen("📋")} {protokolle.length} {tt("Protokolle")}</span>
      </div>
      {buchungen.map((b) => (
        <div key={b.id} className="drow dim" data-anker="unterkunft.kaution-buchung" data-art={b.art}>
          <span className="grow">{tt(ART_WORT[b.art] || b.art)} · {euro(b.betrag)} · {tagDe(b.datum)}{b.grund ? ` · ${b.grund}` : ""}
            {b.lohnabzugVorschlag && <span className="fns drow-sub">↳ {tt("Lohnabzug vorgeschlagen")} ({b.lohnabzugVorschlag.name || b.lohnabzugVorschlag.maId}) — {kautionAntwortWort(antworten, b.id)}</span>}</span>
        </div>))}
      {draussen.map((x) => (
        <div key={x.id} className="drow" data-anker="unterkunft.schluessel-draussen" data-id={x.id}>
          <span className="grow">{zeichen("🔑")} {x.bezeichnung} — {x.inhaber} <span className="fns drow-sub">{tt("seit")} {tagDe(x.seit)}</span></span>
          {darf && <button className="linkbtn no-print" data-anker="unterkunft.schluessel-zurueck" onClick={() => tun(() => schluesselZurueck(v.id, x.id, { datum: heuteIso() }, akteur, rechte), "Schlüssel zurück ✓")}>{zeichen("↩")} {tt("zurück")}</button>}
        </div>))}
      {alleSchluessel.length > draussen.length && <button className="linkbtn" data-anker="unterkunft.schluessel-historie" onClick={() => setHistorie((h) => !h)}>{historie ? tt("Verlauf ausblenden") : tt("Schlüssel-Verlauf")}</button>}
      {historie && alleSchluessel.map((x) => (
        <div key={x.id} className="drow dim" data-anker="unterkunft.schluessel-zeile"><span className="grow">{zeichen("🔑")} {x.bezeichnung} — {x.inhaber} · {tagDe(x.seit)} → {x.zurueckAm ? tagDe(x.zurueckAm) : tt("noch ausgegeben")}</span></div>))}
      {protokolle.map((x) => (
        <div key={x.id} className="drow dim" data-anker="unterkunft.protokoll" data-art={x.art}>
          <span className="grow">{zeichen("📋")} {tt(x.art === "einzug" ? "Einzug" : "Auszug")} · {tagDe(x.datum)} · {x.zustand}
            {(x.maengel || x.zaehler) && <span className="fns drow-sub">{x.maengel ? `${tt("Mängel")}: ${x.maengel}` : ""}{x.maengel && x.zaehler ? " · " : ""}{x.zaehler ? `${tt("Zähler")}: ${x.zaehler}` : ""}</span>}</span>
          {(x.fotoIds || []).map((id, i) => <button key={id} className="linkbtn no-print" onClick={() => fotoOeffnen(id)}>{zeichen("📷")} {i + 1}</button>)}
        </div>))}
      {darf && <div className="fakt no-print">
        <button className="linkbtn" data-anker="unterkunft.kaution-buchen" onClick={() => setOffen(offen === "kaution" ? null : "kaution")}>{zeichen("🔒")} {tt("Kaution buchen")}</button>
        <button className="linkbtn" data-anker="unterkunft.schluessel-ausgeben" onClick={() => setOffen(offen === "schluessel" ? null : "schluessel")}>{zeichen("🔑")} {tt("Schlüssel ausgeben")}</button>
        <button className="linkbtn" data-anker="unterkunft.protokoll-anlegen" onClick={() => setOffen(offen === "protokoll" ? null : "protokoll")}>{zeichen("📋")} {tt("Protokoll")}</button>
      </div>}
      {offen === "kaution" && <div className="fakt" data-anker="unterkunft.kaution-form">
        <JosanWahl className="inp" value={k.art} onChange={(e) => setK({ ...k, art: e.target.value })}>{KAUTION_ARTEN.map((a) => <option key={a} value={a}>{tt(ART_WORT[a])}</option>)}</JosanWahl>
        <input className="inp" inputMode="decimal" placeholder={tt("Betrag €")} value={k.betrag} onChange={(e) => setK({ ...k, betrag: e.target.value })} />
        <DatumFeld className="inp" value={k.datum} onChange={(e) => setK({ ...k, datum: e.target.value })} />
        {k.art === "einbehalten" && <>
          <input className="inp" placeholder={tt("Grund (Pflicht)")} value={k.grund} onChange={(e) => setK({ ...k, grund: e.target.value })} />
          <label><input type="checkbox" checked={k.lohn} onChange={(e) => setK({ ...k, lohn: e.target.checked })} /> {tt("Lohnabzug vorschlagen")}</label>
          {k.lohn && <JosanWahl className="inp" value={k.ma} aria-label={tt("Mitarbeiter")} data-anker="unterkunft.kaution-lohn-person" onChange={(e) => setK({ ...k, ma: e.target.value })}>
            <option value="">{tt("— Mitarbeiter wählen —")}</option>
            {mitarbeiter.filter((m) => m && m.id).map((m) => <option key={m.id} value={String(m.id)}>{m.name}</option>)}</JosanWahl>}
        </>}
        <button className="btn-prim" onClick={kautionSenden}>{tt("Buchen")}</button>
      </div>}
      {offen === "schluessel" && <div className="fakt" data-anker="unterkunft.schluessel-form">
        <input className="inp" placeholder={tt("Schlüssel (z. B. Haustür 1)")} value={s.bezeichnung} onChange={(e) => setS({ ...s, bezeichnung: e.target.value })} />
        <input className="inp" placeholder={tt("An wen")} value={s.inhaber} onChange={(e) => setS({ ...s, inhaber: e.target.value })} />
        <DatumFeld className="inp" value={s.seit} onChange={(e) => setS({ ...s, seit: e.target.value })} />
        <button className="btn-prim" onClick={schluesselSenden}>{tt("Ausgeben")}</button>
      </div>}
      {offen === "protokoll" && <div className="fakt" data-anker="unterkunft.protokoll-form">
        <JosanWahl className="inp" value={p.art} onChange={(e) => setP({ ...p, art: e.target.value })}><option value="einzug">{tt("Einzug")}</option><option value="auszug">{tt("Auszug")}</option></JosanWahl>
        <DatumFeld className="inp" value={p.datum} onChange={(e) => setP({ ...p, datum: e.target.value })} />
        <input className="inp" placeholder={tt("Zustand (Pflicht)")} value={p.zustand} onChange={(e) => setP({ ...p, zustand: e.target.value })} />
        <input className="inp" placeholder={tt("Mängel")} value={p.maengel} onChange={(e) => setP({ ...p, maengel: e.target.value })} />
        <input className="inp" placeholder={tt("Zählerstände")} value={p.zaehler} onChange={(e) => setP({ ...p, zaehler: e.target.value })} />
        <input type="file" accept="image/*" multiple onChange={async (e) => { const l = [...(e.target.files || [])]; e.target.value = ""; try { const out = []; for (const f of l) out.push(await prepFile(f)); setFotos((x) => [...x, ...out]); } catch (x) { toast && toast(tt(x.message), "err"); } }} />
        {fotos.length > 0 && <span className="fns">{zeichen("📷")} {fotos.length}</span>}
        <button className="btn-prim" onClick={protokollSenden}>{tt("Speichern")}</button>
      </div>}
    </div>
  );
}
