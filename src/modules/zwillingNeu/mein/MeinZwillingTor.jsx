// ============================================================
//  ZWILLING NEU · Z1 — LE BRANCHEMENT de l'onglet « Mein Zwilling » (clé zwilling:nach_planspiel_1223).
//  AUS, posé dans la Lage (`eingebettet`), ou compte sans profil du bureau : l'écran d'hier, le même élément. AN : le nouvel écran remplace
//  toute la pile d'hier (l'écran ET ses enveloppes : une seule liste dit s'il y a quelque chose) ; elle reste sous « Alle Funktionen und Abläufe ».
//  Lit avec la session de la personne ; n'écrit que par ses gestes (Ja, Nein, Rückgängig : lib/vernetzung/ausfuehren.js). Les ordres échus partent
//  par laufTakt1221.js ; ouvrir cet écran n'exécute rien.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { zwillingNeuAn } from "../kern/schalter.js";
import { wasLiegtBei } from "../kern/liste.js";
import { berlinJetzt } from "../kern/zeit.js";
import { auftraegeGruppieren, getanHeute, LESE_GRENZE, OFFEN } from "./auftraege.js";
import MeinZwillingNeu from "./MeinZwillingNeu.jsx";

const sbHolen = () => import("../../../supabase.js").then((m) => m.supabase);
const PORTEN = {
  lesen: async (o) => { const [{ meinLesen }, sb] = await Promise.all([import("./lesen.js"), sbHolen()]); return meinLesen({ ...o, sb }); },
  horchen: async (wecken) => {
    const [{ horchen }, { TABELLEN }, { zwillingEchtzeit }] = await Promise.all([import("../../planspielFassung/host/horchen.js"), import("./lesen.js"), import("../../zwillingZustand/echtzeit.js")]);
    return horchen({ tabellen: TABELLEN, wecken, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }).stop;
  },
  auftraege: AUFTRAG_PORTEN, gestenLaden: wirkungLaden, oeffnen: (pfad) => gesteOeffnen({ pfad }, window), jetzt: () => Date.now(),
};
const GRUND = { nicht_offen: "Dieser Bildschirm ist für dein Profil nicht offen.", schon_da: "Du bist schon auf diesem Bildschirm." };

export function MeinZwillingLive({ profil, Alt, props = {}, porten = PORTEN }) {
  const [teile, setTeile] = useState(null), [auf, setAuf] = useState(undefined), [zeit, setZeit] = useState(() => porten.jetzt());
  const [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null), K = useRef(null), lauf = useRef(Promise.resolve());
  // une lecture à la fois ; un signal ne relit que les Teile touchés
  const lesen = useCallback((tabellen = null) => (lauf.current = lauf.current.then(async () => {
    try {
      const alles = !tabellen || tabellen.has("*"), r = await porten.lesen({ profil, alt: K.current, tabellen: alles || !K.current ? null : tabellen, jetzt: porten.jetzt(), gib: (t) => { if (t.FILES) setTeile((a) => ({ ...a, ...t })); } });
      K.current = r.K; setTeile(r.teile);
    } catch { setTeile((a) => a || {}); }
    setZeit(porten.jetzt());
  })), [profil, porten]);
  const auftraegeLesen = useCallback(async () => {
    try {
      await porten.gestenLaden();
      const [offen, getan] = await Promise.all([porten.auftraege.lesen({ p_status: [...OFFEN] }), porten.auftraege.lesen({ p_status: ["ausgefuehrt"] })]);
      setAuf({ offen: Array.isArray(offen) ? offen : null, getan: Array.isArray(getan) ? getan : null });
    } catch { setAuf({ offen: null, getan: null }); }
  }, [porten]);
  useEffect(() => {
    let da = true, halt = null;
    Promise.resolve().then(() => { if (da) { lesen(); auftraegeLesen(); } });
    Promise.resolve(porten.horchen((t) => { if (da) lesen(t); })).then((f) => { if (da) halt = f; else if (f) f(); }, () => {});
    return () => { da = false; if (halt) halt(); };
  }, [lesen, auftraegeLesen, porten]);
  // tant que la liste du profil (FILES) n'est ni lue ni tombée : « wird gelesen », jamais « nichts offen »
  const liste = useMemo(() => (teile ? wasLiegtBei({ profil, teile, jetzt: zeit }) : null), [teile, profil, zeit]);
  const vorschlaege = useMemo(() => (auf ? auftraegeGruppieren(auf.offen, gesteVon) : undefined), [auf]);
  const getan = useMemo(() => (auf ? getanHeute(auf.getan, berlinJetzt(zeit).tag, gesteVon) : undefined), [auf, zeit]);
  const tun = async (f, gut) => {
    setLaeuft(true);
    try { const r = await f(); setMeldung(r && r.lief ? { text: gut } : { fehler: true, text: (r && r.text) || "Nicht ausgeführt. Bitte noch einmal versuchen." }); await auftraegeLesen(); } finally { setLaeuft(false); }
  };
  const oeffnen = (ziel) => { const g = porten.oeffnen(ziel && ziel.pfad); setMeldung(g ? { fehler: true, text: GRUND[g] || "Der Bildschirm ließ sich nicht öffnen." } : null); };
  return <MeinZwillingNeu liste={liste} vorschlaege={vorschlaege} getan={getan} getanLuecke={!!(auf && auf.getan && auf.getan.length >= LESE_GRENZE)} laeuft={laeuft} meldung={meldung} onZiel={oeffnen}
    onJa={(a) => tun(() => jaSagen(a, {}, porten.auftraege), "Ausgeführt.")} onNein={(a) => tun(() => neinSagen(a, "", porten.auftraege), a.status === "einspruch_frist" ? "Einspruch eingelegt." : "Verworfen.")}
    onRueck={(a) => tun(() => rueckgaengigMachen(a, {}, porten.auftraege), "Rückgängig gemacht.")} weiteres={Alt ? () => <Alt {...props} /> : null} />;
}

const profilVon = (akteur) => { try { const a = akteur(); return (a && a.drole) || null; } catch { return null; } };
// eslint-disable-next-line react-refresh/only-export-components
export function mitZwillingNeu(Alt, { an = zwillingNeuAn, akteur = verlaufAkteur, porten = PORTEN } = {}) {
  return function MeinZwillingWahl(props) {
    if (!an() || (props && props.eingebettet)) return <Alt {...props} />;
    const profil = profilVon(akteur);
    if (!BUERO_PROFILE.includes(profil)) return <Alt {...props} />;
    return <MeinZwillingLive key={profil} profil={profil} Alt={Alt} props={props} porten={porten} />;
  };
}
