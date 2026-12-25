// ============================================================
//  EINSTELLUNGEN NACH THEMEN — LIRE ET ÉCRIRE. Aucune porte à elle : le catalogue de la ville (plan1222/regler), la même réserve
//  (einfach1222/lage.js), le même droit relu au serveur avant d'écrire (planspielFassung/regeln/vorbereiten.js#mitRecht).
//  Les cinq prix et quantités standard : la table que lit aussi « Einstellungen: was fehlt » (standardwerte/repository.js).
//  Les autres valeurs de l'entreprise se lisent ici (le même bauer que la ville) et se changent à leur place : un seul endroit chacune.
//  Après chaque enregistrement, l'événement EINGESTELLT part : la ville et les autres écrans relisent.
// ============================================================
import * as REGLER from "../../planspiel1215/host/plan1222/regler/index.js";
import { portenBauen } from "../../planspiel1215/host/einstellen/einfach1222/anschluss.js";
import { gleich, lageBauen } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { stundeAnlegen, stundeAbbauen } from "../../planspiel1215/host/plan1222/stunde/anschluss.js";
import { mitRecht } from "../../planspielFassung/regeln/vorbereiten.js";
import { darfPlanspiel, istTief, NUR_ADMIN } from "../../planspielFassung/rechte/planspielRechte.js";
import { berlin, kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { STANDARDWERTE } from "../../standardwerte/katalog.js";
import { wertText as standardWort } from "../../standardwerte/wasFehltRein.js";
import { themaVomHaus } from "./themen1225.js";

export const EINGESTELLT = "josan:einstellung-gespeichert";
const melden = (id) => { try { window.dispatchEvent(new CustomEvent(EINGESTELLT, { detail: { id } })); } catch { /* sans fenêtre */ } };

// ---------- les cinq valeurs standard, à la forme d'un réglage du catalogue ----------
const WERT_HAUS = { nacht: "unterkunft", kilometer: "fuhrpark", fahrzeug: "fuhrpark", material: "material", mindest: "material" };
const WERT_SCHRITT = { nacht: 1, kilometer: 0.05, fahrzeug: 5, material: 1, mindest: 1 };
/** `stand` : l'état de useStandardwerte() ; null (clé éteinte) : aucune ligne. */
export function wertRegler(stand) {
  if (!stand) return [];
  return STANDARDWERTE.map((d) => {
    const s = stand.satz[d.key], n = stand.fehler || !stand.gelesen;
    const warum = n ? "Der heutige Wert ist gerade nicht lesbar." : stand.darf ? "" : "Das stellen nur die Geschäftsführung und der Administrator ein.";
    return { id: `wert.${d.key}`, art: "wert", form: "zahl", name: d.name, satz: `${d.wirkung}.`, thema: themaVomHaus(WERT_HAUS[d.key]), ganz: d.key === "mindest", quelle: d.quelle,
      grenzen: { min: d.key === "mindest" ? 1 : 0.01, max: d.max, schritt: WERT_SCHRITT[d.key], einheit: d.einheit, einheitText: d.einheit, optionen: null },
      heute: { wert: n ? null : s.wert, text: n ? "nicht gelesen" : standardWort(d, s.wert), herkunft: { key: s.eigen ? "leitung" : "standard", text: "" }, ...(n ? { nichtGelesen: true } : {}) },
      standard: { wert: d.wert, text: standardWort(d, d.wert) }, darf: { ja: !warum, warum }, empfohlen: null, wirktAuf: [], orte: [], zurueck: { moeglich: true, text: "" }, grundNoetig: false };
  });
}

// ---------- les autres valeurs de l'entreprise : lues, avec leur place ----------
const FELD = [[/^uk\./, "unterkunft", "Unterkunft"], [/^kr\.(verbrauch|preis|wegToleranz|fuelBudget)/, "fuel", "Kraftstoff"], [/^geld\./, "finanzen", "Finanzen"], [/^zeit\.dokumentRegel/, "stamm", "Stammdaten"], [/^bew\.regeln/, "notation", "Bewertung"], [/^lohn\./, "loehne", "Lohn"]];
/** Deux lignes de la répétition disent « fehlt » : l'app a ces valeurs depuis (« Preis einer Nacht je Person », « Ersatzfahrzeug je Tag »). */
const DOPPELT = new Set(["probe.bett", "probe.wechsel"]);
/** Les lignes du bauer (betr.js) → { id, name, haus, wert, standard, hinweis, eigen, leer, ziel: { view, name } | null }. */
export function betriebZeilen(b) {
  return ((b && b.w) || []).filter((w) => !DOPPELT.has(w[0])).map(([id, g, name, wert, std, zust, folge]) => {
    const f = FELD.find(([re]) => re.test(id));
    return { id: `betrieb.${id}`, name, haus: b.gr[g][2], wert: String(wert), hinweis: folge || "", eigen: [1, 3, 4].includes(zust), leer: zust === 2, auffaellig: zust === 3 || zust === 4,
      standard: zust === 7 ? "nicht gelesen" : zust === 5 ? "" : zust === 6 ? "Annahme des Digitalen Zwillings" : zust === 0 ? "Standard" : zust === 2 ? "In der App leer" : std ? `Von der Leitung · Standard: ${std}` : "Von der Leitung", ziel: f ? { view: f[1], name: f[2] } : null };
  });
}
export const BETRIEB_PORTEN = Object.freeze({
  async lesen({ profil }) {
    const [{ supabase }, { teil }] = await Promise.all([import("../../../supabase.js"), import("../../planspielFassung/direkt/bauer/betr.js")]);
    return (await teil.rechne(kontextNeu({ sb: supabase, profil }))).Z_betr;
  },
});

/**
 * La source de l'écran. `R`, `recht`, `standard`, `betrieb` : les portes des bancs.
 * → { fehler } | { lage, app, betrieb(): lignes | null, neu(): relire, ab() }
 */
export async function quelleBauen({ profil, jetzt = Date.now(), R = REGLER, recht, standard = null, betrieb = BETRIEB_PORTEN, darf = (was) => darfPlanspiel(was, profil), geaendert = () => {} }) {
  const heute = berlin(jetzt).tag, q = await R.reglerLesen({ profil, heute });
  if (!q || !q.regler) return { fehler: true };
  const app = { _q: q, _heute: heute, _profil: profil }; let lebt = true, betr = null, betrFehlt = false;
  try { stundeAnlegen(app, { lebt: () => lebt, malen: () => { if (lebt) geaendert(); } }); } catch (e) { console.warn("[einstellungen]", e && e.message); }   // sans les heures de la semaine, l'effet dit « nicht berechenbar »
  const kern = mitRecht(portenBauen(app, R, { geaendert }), recht), wertVon = (id) => (String(id).startsWith("wert.") ? wertRegler(standard && standard.stand()).find((r) => r.id === id) || null : null);
  const verschlossen = (r) => (r && r.darf.ja && !r.fest && istTief(r.id) && !darf("tief") ? { ...r, darf: { ja: false, warum: NUR_ADMIN } } : r);
  let kat = null, katVon = null;
  const porten = { ...kern,
    katalog: () => { const k = kern.katalog(); if (k !== katVon) { katVon = k; kat = { ...k, regler: k.regler.map(verschlossen) }; } return kat; },
    nach: (id) => wertVon(id) || verschlossen(kern.nach(id)),
    wirkung: async (r, w) => (r.art === "wert" ? { berechenbar: true, satz: `Ab dann rechnet die App hier mit ${standardWort(STANDARDWERTE.find((d) => `wert.${d.key}` === r.id), w)}.`, saetze: [], andere: [], stunden: null } : kern.wirkung(r, w)),
    async uebernehmen(r, w, o) {
      if (r.art === "wert") {
        const alt = r.heute.herkunft.key === "leitung" ? r.heute.wert : null;
        try { await standard.speichern(r.id.slice(5), gleich(w, r.standard.wert) ? null : w); } catch (e) { return { ok: false, text: e && e.code === "42501" ? "Das darf nur die Geschäftsführung oder der Administrator ändern." : "Nicht gespeichert. Bitte noch einmal versuchen." }; }
        melden(r.id); return { ok: true, beleg: { id: r.id, art: "wert", vorher: alt } };
      }
      const e = await kern.uebernehmen(r, w, o); if (e && e.ok) melden(r.id); return e;
    },
    async zurueck(b) {
      if (b && b.art === "wert") { try { await standard.speichern(b.id.slice(5), b.vorher); } catch { return { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." }; } melden(b.id); return { ok: true }; }
      const e = await kern.zurueck(b); if (e && e.ok) melden(b.id); return e;
    },
  };
  const lage = lageBauen(porten);
  const betriebLesen = () => Promise.resolve().then(() => betrieb.lesen({ profil })).then((b) => { betr = betriebZeilen(b); betrFehlt = false; }, () => { betrFehlt = !betr; }).then(() => { if (lebt) geaendert(); });
  betriebLesen();
  return { lage, app, betrieb: () => betr, betriebFehlt: () => betrFehlt,
    async neu() { const n = await R.reglerLesen({ profil, heute: berlin(Date.now()).tag }).catch(() => null); if (!lebt || !n || !n.regler || lage.stand().laeuft) return false; app._q = n; lage.gelesen(); betriebLesen(); return true; },
    ab() { lebt = false; try { stundeAbbauen(app); } catch { /* rien */ } } };
}
