// ============================================================
//  EIN GEDÄCHTNIS · LA LECTURE ET LA CORRECTION (ZWILLING-SMART-4, T6 lot 5, 24.12.2026).
//  Une seule lecture par compte et par profil, gardée une minute : Wily, Smart et la ville reçoivent le MÊME objet, donc le même nombre.
//  Chaque source est lue par SA porte, avec SON droit ; rien n'est lu à côté, rien n'est écrit ici sauf par les portes de correction qui existent déjà :
//    · une Lehre se clôt ou se rouvre avec un motif (lehrenRepository, droit « erfahrung ») ;
//    · un « weniger davon » de Wily se remet à zéro (josan_rueckmeldung_zuruecksetzen, pour soi seulement).
//  Clé éteinte : aucune lecture, `null`.
// ============================================================
import { einGedaechtnisAn, gedaechtnisEins } from "./eins.js";

export const FRISCH_MS = 60000;
const nie = () => undefined;

const PORTEN = {
  wer: () => { try { return window.storage.kontoId() || null; } catch { return null; } },
  jetzt: () => Date.now(),
  lehren: () => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.liste()),
  /** La ville, par la lecture de Wily (mêmes Teile, même filtre) ; qui n'ouvre pas la ville n'est pas demandé. */
  async stadt(profil, drole) {
    const O = await import("../../modules/planspielFassung/josan/oeffnen.js");
    if (!O.stadtZeigen(drole)) return undefined;
    STADT = STADT || (await import("../../modules/planspielFassung/josan/lesung.js")).lesungNeu();
    return STADT.holen(profil);
  },
  wily: (profil) => import("../../modules/assistent/lernenRepository.js").then((m) => m.lernenLesen(profil)),
  plan: nie,   // lot 6 : prévu → réel
  async darfKorrigieren(drole) { const R = await import("../roles.js"); return R.darfSchreiben("erfahrung", drole, R.schreibRechteAktuell()); },
  lehreSchliessen: (a) => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.lehreSchliessen(a)),
  lehreOeffnen: (a) => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.lehreWiederoeffnen(a)),
  wilyZurueck: (a) => import("../../modules/assistent/lernenRepository.js").then((m) => m.lernenZuruecksetzen(a)),
};
let STADT = null;

/** undefined reste undefined (pas demandé) ; un échec vaut null (pas lu). */
const lies = (f) => Promise.resolve().then(f).then((v) => v, () => null);

export function gedaechtnisLeserNeu(porten = PORTEN, { an = einGedaechtnisAn } = {}) {
  const P = { ...PORTEN, ...porten }; let letzte = null, laeuft = null;
  const schluessel = (profil) => `${P.wer() || ""}|${profil || ""}`;
  return {
    /** → la liste unique ({ eintraege, zahl, … , gelesenUm }) ou null (clé éteinte, pas de profil). */
    async holen({ profil, drole } = {}) {
      if (!an() || !profil) return null;
      const w = schluessel(profil);
      if (letzte && letzte.w === w && P.jetzt() - letzte.um < FRISCH_MS) return letzte.g;
      if (laeuft && laeuft.w === w) return laeuft.p;
      const p = (async () => {
        const [lehren, stadt, wily, plan, darf] = await Promise.all([lies(P.lehren), lies(() => P.stadt(profil, drole || profil)), lies(() => P.wily(profil)), lies(() => P.plan(profil)), lies(() => P.darfKorrigieren(drole || profil))]);
        const g = { ...gedaechtnisEins({ lehren, plan, wily, ged: stadt === undefined ? undefined : stadt ? stadt.ged || null : null, entschieden: stadt === undefined ? undefined : stadt ? stadt.entschieden || null : null, D1: stadt ? stadt.D1 : null }, { darfKorrigieren: darf === true }), gelesenUm: P.jetzt() };
        if (schluessel(profil) === w) letzte = { w, um: g.gelesenUm, g };
        return g;
      })();
      laeuft = { w, p }; const fertig = () => { if (laeuft && laeuft.p === p) laeuft = null; }; p.then(fertig, fertig);
      return p;
    },
    /** La correction d'une ligne, par la porte de SA source. → { ok, text } ; la prochaine lecture est neuve. */
    async korrigieren(eintrag, { grund = "", profil } = {}) {
      const k = eintrag && eintrag.korrektur; if (!an() || !k) return { ok: false, text: "Diese Zeile lässt sich hier nicht ändern." };
      const g = String(grund || "").trim();
      try {
        if (k.art === "lehre_schliessen" || k.art === "lehre_oeffnen") {
          if (!g) return { ok: false, text: "Bitte einen Grund eintragen." };
          const r = await (k.art === "lehre_schliessen" ? P.lehreSchliessen : P.lehreOeffnen)({ id: k.id, grund: g });
          if (!r || r.refus) return { ok: false, text: (r && r.refus && r.refus.text) || "Nicht geändert." };
          letzte = null; return { ok: true, text: k.art === "lehre_schliessen" ? "Lehre geschlossen." : "Lehre wieder geöffnet." };
        }
        if (k.art === "wily_zuruecksetzen") {
          const r = await P.wilyZurueck({ profil, familie: k.familie });
          if (r == null) return { ok: false, text: "Nicht geändert: die Rückmeldung ist gerade nicht erreichbar." };
          letzte = null; return { ok: true, text: "Zurückgesetzt. Wily zeigt diese Beispiele wieder." };
        }
      } catch (e) { return { ok: false, text: (e && e.message) || "Nicht geändert." }; }
      return { ok: false, text: "Diese Zeile lässt sich hier nicht ändern." };
    },
    vergessen() { letzte = null; laeuft = null; },
  };
}

let EINS = null;
/** LE lecteur de l'app : un seul, pour les trois endroits. */
export const gedaechtnisLeser = () => (EINS = EINS || gedaechtnisLeserNeu());
