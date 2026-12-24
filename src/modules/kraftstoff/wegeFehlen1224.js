// ============================================================
//  N6 · 24.12.2026 (Z3) — DER GEPLANTE WEG EINER OFFENEN ANFRAGE WIRD GEMESSEN, WENN ER FEHLT.
//  Vorher : « kein Betrag aus dem Plan », obwohl beide Adressen in der App stehen ; gemessen wurde nur auf Knopfdruck im Wochenplan.
//  Jetzt : dieselbe Tür (strecke-holen.js + geoTakt), eine Strecke pro Sekunde, nur für offene Anfragen. Das Ergebnis gilt sofort
//  auf diesem Schirm ; in die Matrix schreibt nur, wer den Wochenplan schon schreiben darf. Antwortet die Karte nicht, bleibt alles offen.
//  Schalter : zwilling:wege_messen_1224 (derselbe wie die Stadt). AUS : nichts wird gefragt.
// ============================================================
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { schalterAn } from "../../data/backendFlag.js";
import { fahrtDerAnfrage, fahrtenAus } from "../zwillingRegler/verhalten/kraftstoffZwilling.js"; import { SCHAETZ_WORT } from "./verbrauchSchaetzung.js";

const HOECHSTENS = 25, SCHON = new Set();   // je Sitzung : eine Strecke wird einmal gefragt
const an = () => { try { return schalterAn("zwilling:wege_messen_1224") === true; } catch { return false; } };

/** Die Strecken, die den offenen Anfragen fehlen : { von, nach }, jede einmal. Rein. */
export function fehlendeWege(anfragen, wochen) {
  const fahrten = fahrtenAus(wochen), aus = new Map();
  for (const a of Array.isArray(anfragen) ? anfragen : []) {
    if (!a || a.geloescht || a.status !== "eingereicht") continue;
    const f = fahrtDerAnfrage(a, fahrten);
    if (f && f.km == null && f.grund === SCHAETZ_WORT.nichtBerechnet && f.von && f.nach) aus.set(`${f.von}|${f.nach}`, { von: f.von, nach: f.nach });
  }
  return [...aus.values()].slice(0, HOECHSTENS);
}

/** Misst die Strecken nacheinander. `T` : die Türen der App (im Test ersetzt). Rendet die gemessenen Paare ; wirft nie. */
export async function wegeMessen(strecken, { T, weiter = () => true, merken = () => {} }) {
  const paare = [];
  for (let i = 0; i < strecken.length && weiter(); i++) {
    if (i) await T.warten();
    const s = { art: T.art, ...strecken[i] }; s.schluessel = T.schluessel(s);
    if (!s.schluessel) continue;
    const r = await T.takt({ matrix: {}, strecken: [s], versuche: {}, holen: T.holen, weiter, letzterAufruf: 0, jetzt: Date.now(), pauseMs: 0 });
    const e = r && r.matrix && r.matrix[s.schluessel];
    if (e && (e.km != null || e.endgueltig === true)) { const p = { kriterien: { art: s.art, von: s.von, nach: s.nach }, eintrag: e }; paare.push(p); merken(p); }
  }
  return paare;
}

export function useFehlendeWege({ anfragen, wochen }) {
  const qc = useQueryClient();
  const offen = an() && wochen ? fehlendeWege(anfragen, wochen).filter((s) => !SCHON.has(`${s.von}|${s.nach}`)) : [], kennung = offen.map((s) => `${s.von}|${s.nach}`).join("\n");
  useEffect(() => {
    if (!kennung) return undefined;
    let lebt = true; const liste = kennung.split("\n").map((k) => { const [von, nach] = k.split("|"); return { von, nach }; });
    (async () => {
      const [L, R, H, B] = await Promise.all([import("../einsatzsteuerung/logic.js"), import("../einsatzsteuerung/repository.js"), import("../einsatzsteuerung/strecke-holen.js"), import("../../lib/roles.js")]);
      const { verlaufAkteur } = await import("../../lib/verlauf.js"), { akteurRollen } = await import("../../lib/kvLeseRecht.js");
      const T = { art: L.MATRIX_ART.MA_BAU, schluessel: L.distanzSchluessel, takt: L.geoTakt, holen: H.holenMitQuelle, warten: () => new Promise((ok) => setTimeout(ok, L.GEO_PAUSE_MS)) };
      const paare = await wegeMessen(liste, { T, weiter: () => lebt, merken: (p) => { SCHON.add(`${p.kriterien.von}|${p.kriterien.nach}`); qc.setQueryData(R.DISTANZ_QK, (m) => L.matrixSchreiben(m || {}, p.kriterien, p.eintrag)); } });
      if (paare.length && akteurRollen(verlaufAkteur()).some((r) => B.darfSchreiben("plan", r, B.schreibRechteAktuell()))) await R.distanzRepository.setzenViele(paare, "geo");
    })().catch((e) => console.warn("[kraftstoff] Wege", String((e && e.message) || e).slice(0, 120)));
    return () => { lebt = false; };
  }, [kennung, qc]);
}
