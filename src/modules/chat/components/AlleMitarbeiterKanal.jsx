// ============================================================
//  07.11.2026 · LOT team-alle-offen (B.k2) — LE FIL « ALLE MITARBEITER ».
//  Les règles : `../alleKanal.js` (pur). Ici l'écran seul : lire, écrire une
//  ligne, retirer la sienne. Monté chez le Mitarbeiter ET à la Disposition ;
//  le même composant pour tous, parce que le serveur ne fait pas de
//  différence (`team_alle_mitglied`).
//
//  CE QU'IL NE FAIT PAS, exprès : aucune diffusion. Il n'appelle ni
//  `notificationsRepository`, ni `setMsgs`, ni rien qui écrive à chaque
//  salarié — le bouton « 📢 An ALLE » de la Disposition reste le seul geste
//  de diffusion, et il reste réservé à Master / GF / TL.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import MitgliedPastille from "./MitgliedPastille.jsx";
import { teamServer } from "../teamRechte.js";
import { alleKanalKopf, alleKanalZustand, alleKanalText, alleSendenSchritt, neueAlleId } from "../alleKanal.js";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";

export default function AlleMitarbeiterKanal({ server = teamServer, tt = (s) => s, nurLesen = false, toast = null,
  anfang = null }) {
  const [antwort, setAntwort] = useState(anfang);
  const [txt, setTxt] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const entwurfId = useRef(null);
  const z = alleKanalZustand(antwort, { nurLesen });

  // Lire, puis poser MON « gelesen » (jamais en Nur-Ansicht : lire pour un
  // autre ne marque rien en son nom). L'état se pose dans le rappel du
  // serveur, jamais dans le corps de l'effet.
  const uebernehmen = useCallback((r) => {
    setAntwort(r);
    const ungelesen = alleKanalZustand(r).nachrichten.filter((n) => !n.gelesen).map((n) => n.id);
    if (ungelesen.length && !nurLesen) server.alleGelesen(ungelesen);
  }, [server, nurLesen]);
  const laden = useCallback(() => server.alleLesen(null).then(uebernehmen), [server, uebernehmen]);
  useEffect(() => {
    let aus = false;
    server.alleLesen(null).then((r) => { if (!aus) uebernehmen(r); });
    return () => { aus = true; };
  }, [server, uebernehmen]);

  const senden = async () => {
    if (!z.darfSchreiben) { if (nurLesen && toast) toast(tt(MA_ANSICHT_SPERRWORT), "warn"); return; }
    const t = alleKanalText(txt);
    if (!t || laeuft) return;
    if (!entwurfId.current) entwurfId.current = neueAlleId();
    setLaeuft(true);
    try {
      const r = await alleSendenSchritt({ server, zustand: z, text: t, id: entwurfId.current });
      if (!r.gesendet) return;
      entwurfId.current = null;
      setTxt("");
      await laden();
    } catch (e) {
      console.warn("[alle] senden", e);
      if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
    } finally { setLaeuft(false); }
  };

  const zurueckziehen = async (id) => {
    if (!z.darfSchreiben) return;
    await server.alleZurueckziehen(id);
    await laden();
  };

  if (!z.mitglied) return null;   // pas membre (ou serveur muet) : l'écran ne devine pas
  return (
    <div className="alle-kanal" data-anker="alle-mitarbeiter">
      <div className="alle-kopf"><b>{tt("Alle Mitarbeiter")}</b>
        <span className="fns">{alleKanalKopf(z.zaehler, tt)}</span></div>
      <div className="bubbles">
        {z.nachrichten.map((n) => (
          <div key={n.id} className={"bub" + (n.mein ? " me" : "")} data-anker="alle-nachricht" data-id={n.id}>
            {!n.mein && <div className="bub-n"><MitgliedPastille name={n.wer} size={20} />{n.wer}</div>}
            <div className="bub-t">{n.zurueckgezogen ? <i>{tt("Nachricht zurückgezogen")}</i> : n.text}</div>
            <div className="bub-m">{n.wer}{n.seite === "dispo" ? " · " + tt("Dispo") : ""}
              {n.mein && !n.zurueckgezogen && z.darfSchreiben &&
                <button className="linkbtn del" data-anker="alle-zurueckziehen" onClick={() => zurueckziehen(n.id)}>{tt("zurückziehen")}</button>}
            </div>
          </div>))}
      </div>
      <div className="chat-input">
        <textarea className="inp chat-ta" rows={2} data-anker="alle-text" readOnly={!z.darfSchreiben} disabled={!z.darfSchreiben}
          placeholder={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : tt("Nachricht an alle Mitarbeiter …")} value={txt}
          onChange={(e) => setTxt(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} />
        <button className="btn-prim sendbtn" data-anker="alle-senden" disabled={!z.darfSchreiben || laeuft}
          title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={senden}>{tt("Senden")}</button>
      </div>
    </div>);
}
