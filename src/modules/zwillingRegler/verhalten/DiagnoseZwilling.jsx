// ============================================================
//  Z1 · F5b (13.12.2026) — DIAGNOSE à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : diagnoseZwilling.js. Aucune lecture : les contrôles, le journal, le canal et le serveur arrivent de l'écran.
//  Tour 2 (13.12.2026) — « VORHERSAGE GEGEN IST » (vorhersageZwilling.js) : allumé, le panneau lit le plan (−8 à +1
//  semaines, les portes du Wochenplan) et les Vorhersagen figées (state:zwilling-vorhersage) ; le bouton
//  « Vorhersage festhalten » les fige par vorhersageRepository (droit, trace) — un clic, ou le Zwilling une fois par jour (leitstand/tagesLauf1225.js, 25.12.).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { modulVerhaltenAn } from "./schalter.js";
import { diagnoseBefund } from "./diagnoseZwilling.js";
import { vorhersageIstBefund, montagVon, tagPlus } from "./vorhersageZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { berlinTag } from "../../../lib/dates.js"; import { restAn } from "../../../lib/hotfixRest1215.js"; import { jetonKasse, periodeStand, periodeWert } from "../../../lib/hotfixPeriode1215.js";   /* REPRISE 15.12 hotfix:rest_1215 (R28, comme la correction 14) : AUS, rien */

/** Les portes réelles (chargées seulement panneau allumé). */
export const VORHERSAGE_TUEREN = Object.freeze({
  async planLesen(heute) {
    const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js");
    const { montageZwischen, tagFuerMontag } = await import("../stundenKetteLaden.js");
    const { dayDate, isoDay } = await import("../../../lib/dates.js");
    const mo = montagVon(heute), von = tagPlus(mo, -56), bis = tagPlus(mo, 7);
    const idx = await planungRepository.listWeeks();
    if (!Array.isArray(idx)) return null;
    const gesucht = new Set(montageZwischen(von, bis).map(tagFuerMontag).filter(Boolean));
    const treffer = idx.filter((t) => gesucht.has(t));
    if (!treffer.length) return [];
    const alle = (await wochenLesen(treffer)).filter(Boolean);
    return alle.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= von && iso <= bis; });
  },
  async vorhersagenLesen() { return (await import("./vorhersageRepository.js")).vorhersageRepository.liste(); },
  async festhalten(eintraege, von = null) {
    const a = verlaufAkteur() || {};
    return (await import("./vorhersageRepository.js")).vorhersageRepository.festhalten({ eintraege, wer: von || a.name || null, rolle: a.drole || null });
  },
});

/** Le second panneau : la Vorhersage figée contre l'Ist. `quellen` / `tueren` : scènes et bancs. */
export function VorhersageIstPanel({ heute = undefined, quellen = null, tueren = VORHERSAGE_TUEREN, onStand = null }) {
  const tag = heute || berlinTag(new Date());
  const [q, setQ] = useState(quellen); const rest = restAn(); const [kasse] = useState(jetonKasse);   // hotfix:rest_1215 : le jeton de requête, par jour lu (AUS : jamais tiré)
  const [runde, setRunde] = useState(0);
  const [meldung, setMeldung] = useState("");
  useEffect(() => {
    if (quellen) return undefined;
    let aus = false; const j = rest ? kasse.ziehen(tag) : null;   // hotfix:rest_1215 : la lecture de CE jour
    Promise.all([tueren.vorhersagenLesen().catch(() => null), tueren.planLesen(tag).catch(() => null)])
      .then(([vorhersagen, weeks]) => { if (!aus && (!j || kasse.gilt(j, tag))) setQ(j ? periodeStand(j, { vorhersagen, weeks }) : { vorhersagen, weeks }); });   // R28 : une réponse d'un autre jour ou dépassée est ignorée ; AUS : la ligne d'hier
    return () => { aus = true; };
  }, [quellen, tueren, tag, runde, rest, kasse]); const qa = rest ? periodeWert(q, tag) : q;   // R28 : la valeur d'un autre jour n'est jamais montrée sous celui-ci — pendant la lecture, rien, comme à l'ouverture (AUS : q tel quel)
  const daten = useMemo(() => (qa ? {
    vorhersagen: qa.vorhersagen, weeks: qa.weeks, heute: tag,
    festhalten: async (eintraege) => {
      const r = await tueren.festhalten(eintraege);
      setMeldung(r && r.refus ? r.refus.text : "");
      if (!(r && r.refus)) setRunde((n) => n + 1);
    },
  } : null), [qa, tag, tueren]);
  const stand = useMemo(() => { try { return daten ? vorhersageIstBefund(daten) : null; } catch { return null; } }, [daten]);
  useEffect(() => { if (typeof onStand === "function") onStand(stand); }, [stand, onStand]);
  if (!daten) return null;
  const rechne = (d) => { const b = vorhersageIstBefund(d); return meldung ? { ...b, sub: `${meldung} ${b.sub}` } : b; };
  return <ZwillingBefund an rechne={rechne} daten={daten} ueber="Zwilling · Vorhersage gegen Ist" anker="zwilling.diagnose-vorhersage" />;
}

export default function DiagnoseZwillingPanel({ pruefung, fehler, sync, serverSpeicher, an = undefined, jetzt = undefined, vorhersage = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => Date.now());   // l'instant de l'ouverture : le rendu reste pur
  const [stand, setStand] = useState(null);
  const vh = stand && stand.verglichen != null ? { verglichen: stand.verglichen, mittel: stand.zahlen && stand.zahlen[1] ? stand.zahlen[1].n : "—" } : null;
  const daten = useMemo(() => (ein ? { pruefung, fehler, sync, serverSpeicher, jetzt: jetzt ?? offen, vorhersage: vh } : null), [ein, pruefung, fehler, sync && sync.kanalStatus, serverSpeicher && serverSpeicher.status, jetzt, offen, vh && vh.verglichen, vh && vh.mittel]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!daten) return null;
  return (
    <>
      <ZwillingBefund an rechne={diagnoseBefund} daten={daten} ueber="Zwilling · Gesundheit" anker="zwilling.diagnose" />
      <VorhersageIstPanel onStand={setStand} {...(vorhersage || {})} />
    </>
  );
}
