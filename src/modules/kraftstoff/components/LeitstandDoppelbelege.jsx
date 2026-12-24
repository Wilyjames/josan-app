// ============================================================
//  LeitstandDoppelbelege — 27.10.2026, ORDRE DU INHABER (R3.2) : « on ne
//  doit pas envoyer un même Tankbeleg deux fois ».
//
//  La porte du magasin refuse un Beleg CERTAINEMENT déjà envoyé (même
//  fichier, même ticket, même achat, même compteur) et garde la trace du
//  refus (`doppelVersuche`). Le Kraftstoff-Manager la lit ici et tranche :
//   · « Zweitbeleg freigeben » — c'est un vrai second Beleg ; motif
//     obligatoire, le prochain envoi de la même clef passe UNE fois ;
//   · « Verwerfen » — c'était bien le même ; le refus reste.
//  Le droit est nommé (`kraftstoff.doppelbeleg_freigeben`) ; sans lui les
//  boutons ne s'offrent pas, et la porte refuserait de toute façon.
// ============================================================
import { useState } from "react"; import { kfStand } from "../kfStand.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // repris de fix/luecken-fehlertexte-k1b
import { darfDoppelbelegFreigeben } from "../logic.js";

const DOPPELVERSUCHE_QK = ["kraftstoff", "doppelversuche"];

const WEG = { app: "App des Mitarbeiters", postfach: "Baustellen-Postfach", nachreichen: "Nachreichen" };

export default function LeitstandDoppelbelege({ wer = "", drole, schreibRechte = null, toast }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: DOPPELVERSUCHE_QK, queryFn: () => kraftstoffRepository.doppelVersuche() });
  const [busy, setBusy] = useState(null);
  const liste = Array.isArray(q.data) ? q.data : [];
  if (!liste.length) return <LeseFehlerHinweis quelle={FUELREQ_KEY} fehler={q.isError} onErneut={() => q.refetch()} className="hint" text={tt("Die doppelten Tankbelege konnten nicht geladen werden.")} />;   // rien si la lecture a réussi
  const darf = darfDoppelbelegFreigeben(drole, schreibRechte);
  const fertig = () => {
    qc.invalidateQueries({ queryKey: DOPPELVERSUCHE_QK });
    qc.invalidateQueries({ queryKey: ["kraftstoff"] });
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };
  const freigeben = async (v) => {
    if (busy) return;
    setBusy(v.id);
    try {
      const a = await frage({ titel: tt("Zweiten Tankbeleg freigeben?"), text: v.text,
        details: tt("Nur wenn es ein zweiter, echter Beleg ist. Der nächste Versuch mit diesem Beleg geht einmal durch."),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Zweitbeleg freigeben") });
      if (!a || !a.ok) return;
      await kraftstoffRepository.doppelbelegFreigeben({ versuchId: v.id, grund: (a.text || "").trim(),
        bearbeiter: wer, rolle: drole, schreibRechte });
      toast && toast(...kfStand(tt("Zweitbeleg freigegeben — der Absender kann erneut senden")));
      fertig();
    } catch (e) { toast && toast(e.message, "err"); fertig(); }
    finally { setBusy((b) => (b === v.id ? null : b)); }
  };
  const verwerfen = async (v) => {
    if (busy) return;
    setBusy(v.id);
    try {
      const a = await frage({ titel: v.wartet ? tt("Freigabe zurücknehmen?") : tt("Doppelten Beleg verwerfen?"), text: v.text,
        details: v.wartet ? tt("Der zweite Beleg ist noch nicht eingegangen: die Freigabe wird zurückgenommen, die Sperre gilt wieder.")
          : tt("Es ist derselbe Beleg: die Sperre bleibt, der Absender wird benachrichtigt."),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Verwerfen") });
      if (!a || !a.ok) return;
      await kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: v.id, grund: (a.text || "").trim(),
        bearbeiter: wer, rolle: drole, schreibRechte });
      toast && toast(...kfStand(tt("Doppelter Beleg verworfen")));
      fertig();
    } catch (e) { toast && toast(e.message, "err"); fertig(); }
    finally { setBusy((b) => (b === v.id ? null : b)); }
  };
  return (
    <div className="warn-gross" role="alert" data-anker="kraftstoff.doppelbelege">
      🧾 {liste.length} {tt("Tankbeleg(e) als doppelt abgewiesen")}{liste.some((v) => v.wartet) ? ` · ${liste.filter((v) => v.wartet).length} ${tt("freigegeben, zweiter Beleg ausstehend")}` : ""}
      <ul>
        {liste.map((v) => (
          <li key={v.id}>
            <span>{v.text}</span>{" "}
            <small>· {tt(WEG[v.weg] || "Einreichung")}{v.belegBetrag != null ? ` · ${euro(v.belegBetrag)}` : ""}{v.akteur ? ` · ${v.akteur}` : ""}</small>
            {darf && !v.wartet && <>
              {" "}<button className="linkbtn" disabled={!!busy} onClick={() => freigeben(v)}>{tt("Zweitbeleg freigeben")}</button>
              {" "}<button className="linkbtn del" disabled={!!busy} onClick={() => verwerfen(v)}>{tt("Verwerfen")}</button>
            </>}
            {v.wartet && <small> · {tt("freigegeben — wartet auf den zweiten Beleg")}</small>}
            {darf && v.wartet && <>{" "}<button className="linkbtn del" disabled={!!busy} onClick={() => verwerfen(v)}>{tt("Freigabe zurücknehmen")}</button></>}
          </li>))}
      </ul>
    </div>);
}
