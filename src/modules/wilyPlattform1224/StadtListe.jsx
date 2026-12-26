// ============================================================
//  25.12.2026 · L'OREILLE DE LA LISTE (ZWILLING-SMART-1 ; clé zwilling:dossier_1225) : tant que la ville est ouverte, elle reçoit la liste de Smart, et de nouveau à chaque changement (daten/stadtListe1225.js : la forme).
//  Rien ne part tant que la page ne l'a pas demandée. Lecture seule : l'appui passe par planspielFassung/loesen/empfang.js.
//  D'abord les étapes avec les boutons déjà connus ; ce qui demande un calcul (« Hanno einsetzen », jusqu'à quand) arrive ensuite, un cas après l'autre, dans l'ordre de la liste.
// ============================================================
import { useDeferredValue, useEffect, useMemo, useReducer, useState } from "react";
import { tt } from "../../i18n.js";
import { erledigtAbonnieren } from "../../components/loesen/erledigt.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { KANAL, VERSION } from "../../lib/zwilling/loesen/vertrag.js";
import { vonDerSeite } from "../planspielFassung/geste/vertrag.js";
import { darfPlanspiel } from "../planspielFassung/rechte/planspielRechte.js";
import { loesenVon } from "../zwillingNeu/kern/loesen1225.js"; import { useWiederDa } from "../zwillingNeu/kern/wiederOben.js";
import { useGemeinsameListe } from "./daten/liste.js";
import { wocheFertig } from "./daten/smartDossier.js";
import { entscheidungKarte } from "./daten/smartKarten.js";
import { useHausSchritte } from "./daten/smartHaus.js";
import { useLohnSchritte } from "./daten/smartLohn.js";
import { LEBENDE } from "./daten/smartStand.js";
import { alleSchritte, dingeVon, LISTE_LESEN, stadtListe, wegSicht } from "./daten/stadtListe1225.js";
import { getanNachziehen } from "./dossierWeg.js";
import { dossierReihe, ergebnis, geprueft, sender, wennStadtSteht } from "./stadtPost1225.js";

/** Les Entscheidungen de cette personne : une étape de plus chez Smart, donc ici aussi (daten/smartStand.js, la même source). */
function useEntscheid(profil) {
  const [x, setX] = useState(() => (LEBENDE.some((y) => y.id === "entscheidungen" && y.an({ profil })) ? { stand: "laedt" } : null));
  useEffect(() => {
    const t = LEBENDE.find((y) => y.id === "entscheidungen"); if (!t || !t.an({ profil })) return undefined; let da = true, weg = null;
    Promise.resolve(t.folgen({ profil, melde: (y) => { if (da) setX(y); } })).then((f) => { if (da) weg = f; else if (f) f(); }, () => { if (da) setX({ stand: "nicht", wert: null }); });
    return () => { da = false; if (weg) weg(); };
  }, [profil]);
  return useMemo(() => (!x ? null : x.stand === "laedt" ? { stand: "laedt" } : entscheidungKarte(x.wert)), [x]);
}

/** Dreißig Fälle rechnen nacheinander : ihre Lösungen gehen gesammelt hinaus, nicht dreißigmal die ganze Liste. */
const SAMMELN_MS = 400;
/** Monté seulement une fois la liste demandée : la ville qui ne la demande pas ne coûte rien. */
export function Liste({ sag }) {
  const profil = werJetzt().drole, ctx = useMemo(() => ({ kontext: { drole: profil } }), [profil]), [n, neu] = useReducer((x) => x + 1, 0), [minute, setMinute] = useState(() => Math.floor(Date.now() / 6e4));
  useEffect(() => { const t = setInterval(() => setMinute(Math.floor(Date.now() / 6e4)), 20000); return () => clearInterval(t); }, []);
  useEffect(() => erledigtAbonnieren(neu), []);   // un appui dans la ville, son Rückgängig, sa preuve
  const liste = useGemeinsameListe(ctx), entscheidungen = useEntscheid(profil), lohn = useLohnSchritte(profil, !!liste), haus = useHausSchritte(profil, liste), wieder = useWiederDa(liste);
  /* Die Woche rechnet in einem eigenen Zug, nicht mitten im Zeichnen der ganzen App : zusammen stand der Film der Stadt am langsamen Telefon 0,19 s. */
  const q = useDeferredValue(useMemo(() => ({ liste, jetzt: minute * 6e4, entscheidungen, profil, lohn, haus, wieder }), [liste, minute, entscheidungen, profil, lohn, haus, wieder])), woche = useMemo(() => { const { liste: l, ...rest } = q; return wocheFertig(l, { ...rest, loesen: loesenVon }); }, [q]);
  const reihe = useMemo(() => { let t = null; return dossierReihe({ melden: () => { t ||= setTimeout(() => { t = null; neu(); }, SAMMELN_MS); } }); }, []); useEffect(() => () => reihe.halt(), [reihe]);
  useEffect(() => { const fertig = woche ? getanNachziehen(alleSchritte(woche)) : []; reihe.setzen(woche ? wegSicht(woche, { fertig }).zeig : []); sag(stadtListe(woche, { fertig, geprueft: new Set(fertig.filter(geprueft).flatMap(dingeVon)), ergebnis, dossierVon: reihe.von, tt })); }, [woche, n, reihe, sag]);
  return null;
}
const DARF = () => darfPlanspiel("lesen");
export default function StadtListe({ fenster = window, darf = DARF, Inhalt = Liste, steht = wennStadtSteht }) {
  const [an, setAn] = useState(null);   // la même oreille tant que la ville est ouverte : la page se recharge après un appui, la liste et ses calculs restent
  useEffect(() => {
    let post = null, letzte = null, ab = null; const sag = (x) => { letzte = x; post(x); };
    const hoeren = (e) => { const d = e.data; if (!d || d.kanal !== KANAL || d.art !== LISTE_LESEN || d.v !== VERSION || !vonDerSeite(e, fenster) || !darf()) return; post = sender(e.source, fenster.location.origin); if (letzte) return void post(letzte); post(stadtListe(null, { tt })); ab ||= steht(() => setAn(() => sag)); };   // la Tafel et Wily tout de suite (« Deine Liste wird gelesen … »), le calcul quand la ville est là
    fenster.addEventListener("message", hoeren); return () => { fenster.removeEventListener("message", hoeren); if (ab) ab(); };
  }, [fenster, darf, steht]);
  return an ? <Inhalt sag={an} /> : null;
}
