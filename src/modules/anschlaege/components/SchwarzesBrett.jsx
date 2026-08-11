// ============================================================
//  SchwarzesBrett — annonces (Anschläge) : création (direction) + liste avec
//  accusés de lecture. Wortlaut §7-P6 (« le centre des messages doit être
//  refondé »). Zielgruppe = tous / rôles ; validité (gueltigBis) ; pièce jointe.
//
//  `darfVerwalten` : la personne peut créer/supprimer (direction) ; sinon vue
//  lecture + accusé « gelesen ».
// ============================================================
import { useRef, useState } from "react";
import { tt, activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { prepFile, saveFile, getFile } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { uid } from "../../../lib/format.js";
import { useAnschlaege } from "../hooks.js";
import { ZIELGRUPPEN, anschlagEmpfaenger } from "../logic.js";

function zielgruppeLabel(z) {
  if (!z || z === "alle") return tt("Alle");
  const liste = Array.isArray(z) ? z : [z];
  return liste.map((id) => { const o = ZIELGRUPPEN.find((x) => x.id === id); return tt(o ? o.label : id); }).join(", ");
}
function revDatum(iso) {
  const [y, m, d] = String(iso || "").split("-");
  return d && m ? `${d}.${m}.${y}` : iso;
}

export default function SchwarzesBrett({ leser = {}, darfVerwalten = false, gesamtMitarbeiter = 0, toast,
  empfaengerQuellen = null }) {
  // n°52 : l'écran qui publie fournit QUI existe (Mitarbeiter, profils de
  // bureau) — la règle du « qui est visé » reste, elle, dans la logique pure.
  const an = useAnschlaege(leser, { verwalten: darfVerwalten, empfaengerQuellen });
  const [titel, setTitel] = useState("");
  const [text, setText] = useState("");
  const [zielgruppe, setZielgruppe] = useState("alle");
  const [gueltigBis, setGueltigBis] = useState("");
  const [dateiName, setDateiName] = useState("");
  const dateiRef = useRef(null);
  const dateiIdRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null);

  const dateiWaehlen = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    try {
      const pf = await prepFile(f, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      dateiIdRef.current = fid;
      setDateiName(pf.name);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const erstellen = async () => {
    if (!titel.trim() && !text.trim()) { toast && toast(tt("Bitte Titel oder Text eingeben"), "warn"); return; }
    setBusy(true);
    await an.erstellen({
      titel, text, zielgruppe,
      gueltigBis: gueltigBis || null,
      dateiName: dateiName || null, dateiId: dateiIdRef.current || null,
    });
    setBusy(false);
    setTitel(""); setText(""); setZielgruppe("alle"); setGueltigBis("");
    setDateiName(""); dateiIdRef.current = null;
    toast && toast(tt("Anschlag am Schwarzen Brett veröffentlicht"));
  };

  const oeffnenDatei = async (a) => {
    if (!a.dateiId) return;
    const f = await getFile(a.dateiId);
    if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
    setVorschau({ ...f, name: f.name || a.dateiName || "Anhang" });
  };

  const loeschen = async (a) => {
    if (!await frage({ titel: tt("Diesen Anschlag löschen?"), text: a && a.titel })) return;
    await an.loeschen(a.id);
    toast && toast(tt("Anschlag gelöscht"));
  };

  return (
    <section className="sec anschlaege">
      {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      <div className="sec-h"><span className="sec-n">📌</span><span className="sec-t">{tt("SCHWARZES BRETT")}</span>
        {an.ungelesen > 0 && <span className="sec-act"><span className="wchip red">{an.ungelesen} {tt("neu")}</span></span>}</div>
      <div className="sec-sub">{tt("Aushänge & Ankündigungen für alle oder gezielte Gruppen — mit Lesebestätigung.")}</div>
      <div className="sec-b">

        {darfVerwalten && (
          <div className="an-form no-print">
            <input className="inp" placeholder={tt("Titel des Anschlags")} value={titel} onChange={(e) => setTitel(e.target.value)} />
            <textarea className="inp" rows={3} placeholder={tt("Text der Ankündigung …")} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="an-form-row">
              <label className="an-lbl">{tt("Zielgruppe")}
                <select className="inp" value={Array.isArray(zielgruppe) ? zielgruppe[0] : zielgruppe} onChange={(e) => setZielgruppe(e.target.value)}>
                  {ZIELGRUPPEN.map((z) => <option key={z.id} value={z.id}>{tt(z.label)}</option>)}
                </select>
              </label>
              <label className="an-lbl">{tt("Gültig bis")}
                <input className="inp" type="date" value={gueltigBis} onChange={(e) => setGueltigBis(e.target.value)} />
              </label>
              <button className="btn-ghost sm" onClick={() => dateiRef.current && dateiRef.current.click()}>
                📎 {dateiName ? dateiName : tt("Datei anhängen")}
              </button>
              <input ref={dateiRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={dateiWaehlen} />
              <span className="grow" />
              <button className="btn-prim" disabled={busy} onClick={erstellen}>{tt("Veröffentlichen")}</button>
            </div>
          </div>
        )}

        <div className="an-liste">
          {an.liste.length === 0
            ? <div className="empty">{tt("Noch keine Anschläge.")}</div>
            : an.liste.map((a) => {
                const gelesen = an.hatGelesen(a.id);
                // Test final 11.08 · DÉFAUT n°61 — L'ACCUSÉ DE LECTURE NE
                // POUVAIT PAS DIRE « SUR COMBIEN ».
                //
                // Wilfrid : « le Lesebestätigung est obsolète ». Il l'était.
                // L'ancien calcul lisait `zielgruppe.includes("mitarbeiter")`
                // — un test de TABLEAU — alors que le sélecteur produit une
                // CHAÎNE. « Alle Mitarbeiter », le cas le plus courant,
                // tombait donc sur `0`, comme « Sakras » et « Disposition ».
                // Et « Alle » ne comptait que les ouvriers, en oubliant les
                // quatorze profils de bureau.
                //
                // L'affichage étant `{gelesen}{gesamt ? "/"+gesamt : ""}`, un
                // dénominateur nul le fait DISPARAÎTRE : « 3 gelesen », sans
                // jamais dire sur combien. Un accusé qui ne se rapporte à rien
                // ne prouve rien.
                //
                // Le dénominateur, c'est la liste des DESTINATAIRES — la même
                // que celle qui fait sonner la cloche (n°52). Une seule règle
                // pour « qui doit lire » et « qui a été prévenu » : elles ne
                // peuvent plus diverger.
                //
                // Et il respecte la séparation du n°54 : `b.gelesen` ne compte
                // que les Mitarbeiter, donc son total ne compte que les
                // Mitarbeiter VISÉS. Les profils de bureau ont le leur, à part.
                const cibles = empfaengerQuellen ? anschlagEmpfaenger(a, empfaengerQuellen) : null;
                const gesamt = cibles
                  ? cibles.filter((x) => x.startsWith("ma:")).length
                  : gesamtMitarbeiter;
                const gesamtDispo = cibles
                  ? cibles.filter((x) => x.startsWith("dispo:")).length
                  : 0;
                const b = an.bilanz(a.id, gesamt);
                return (
                  <div key={a.id} className={"an-item" + (gelesen ? "" : " ungelesen")}>
                    <div className="an-item-h">
                      <span className="an-item-titel">📌 {a.titel}</span>
                      <span className="wchip" title={tt("Zielgruppe")}>{zielgruppeLabel(a.zielgruppe)}</span>
                      {a.gueltigBis && <span className="fns">{tt("bis")} {revDatum(a.gueltigBis)}</span>}
                      <span className="grow" />
                      {darfVerwalten && <button className="edp-del" title={tt("Löschen")} onClick={() => loeschen(a)}>{tt("×")}</button>}
                    </div>
                    <div className="an-item-text">{a.text}</div>
                    {a.dateiName && (
                      <button className="linkbtn" onClick={() => oeffnenDatei(a)}>📎 {a.dateiName}</button>
                    )}
                    <div className="an-item-f">
                      <span className="fns">{a.von}{a.ts ? " · " + new Date(a.ts).toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit" }) : ""}</span>
                      <span className="grow" />
                      {/* n°54 : le ratio ne compte QUE les Mitarbeiter, comme
                          son total. Les lectures de la Disposition existent
                          toujours — elles s'affichent à part au lieu de
                          gonfler un rapport qui ne les mesurait pas. */}
                      {darfVerwalten
                        ? <span className="fns">
                            {/* Suite du n°61, vue à la mesure : « 0 gelesen »
                                s'affichait sur un avis qui ne vise AUCUN
                                ouvrier. Un compteur qui ne se rapporte à
                                personne est du bruit — chaque public ne paraît
                                que s'il est visé. Un avis sans destinataire du
                                tout le dit en clair, au lieu d'un « 0 » muet. */}
                            {gesamt ? `${b.gelesen}/${gesamt} ${tt("gelesen")}` : ""}
                            {gesamtDispo ? `${gesamt ? " · " : ""}${b.dispo}/${gesamtDispo} ${tt("Disposition")}` : ""}
                            {!gesamt && !gesamtDispo ? tt("Niemand angesprochen") : ""}</span>
                        : (gelesen
                            ? <span className="wchip" style={{ background: "var(--c-greenSoft,#EAF2EB)", color: "var(--c-green,#3E7A4C)" }}>{tt("gelesen ✓")}</span>
                            : <button className="linkbtn" onClick={() => an.alsGelesen(a.id)}>{tt("gelesen & verstanden ✓")}</button>)}
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
