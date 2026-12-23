// A2-TERRAIN · 23.12.2026 — « Bei … nachfassen » pour un cas de la liste du QM : une question, un Ja. Même porte, même droit et même Verlauf que le Nachfassen d'aujourd'hui (nachfassenRepository.js) : on rappelle, on ne décide rien.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";
import { ZnBlatt } from "../../zwillingNeu/kern/Karten.jsx";
import { NACHFASS_FALL } from "../nachfassen.js";
import { nachfassenRepository, nachfassGlockeLaeuten } from "../nachfassenRepository.js";
import { nachfassBlatt, nachfassVon } from "../qmTafel.js";

export default function QmNachfassen({ fall = null, ...rest }) { return fall ? <Frage key={fall.id} fall={fall} {...rest} /> : null; }
function Frage({ fall, onZu, onSatz }) {
  const [zuletzt, setZuletzt] = useState(null);
  useEffect(() => { let da = true; nachfassenRepository.letzterRegard(NACHFASS_FALL, fall.id).then((t) => { if (da) setZuletzt(t); }, () => {}); return () => { da = false; }; }, [fall.id]);
  const los = async () => {
    try {
      const r = await nachfassenRepository.nachfassen(nachfassVon(fall));
      if (r && r.wiederholung) { onSatz({ ok: true, text: "Schon erinnert, nichts Neues geschickt." }); return; }
      onSatz((await nachfassGlockeLaeuten(r)) ? { ok: true, text: `${DROLE_LABEL[fall.wer]} ist erinnert.` } : { ok: false, text: "Die Erinnerung ist festgehalten, aber nicht zugestellt." });
    } catch (e) { onSatz({ ok: false, text: klartextBreit((e && e.message) || "Nachfassen fehlgeschlagen") }); }
  };
  return <ZnBlatt eintrag={{ ...nachfassBlatt(fall, zuletzt), was: tt(nachfassBlatt(fall, zuletzt).was) }} tun={los} onZu={onZu} />;
}
