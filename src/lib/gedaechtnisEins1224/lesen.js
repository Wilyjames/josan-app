// ============================================================
//  EIN GEDÄCHTNIS · LA LECTURE ET LA CORRECTION (ZWILLING-SMART-4, T6 lot 5, 24.12.2026).
//  Une seule lecture par compte et par profil, gardée une minute : Wily, Smart et la ville reçoivent le MÊME objet, donc le même nombre.
//  Chaque source est lue par SA porte, avec SON droit ; rien n'est lu à côté, rien n'est écrit ici sauf par les portes de correction qui existent déjà :
//    · une Lehre se clôt ou se rouvre avec un motif (lehrenRepository, droit « erfahrung ») ;
//    · un « weniger davon » de Wily se remet à zéro (josan_rueckmeldung_zuruecksetzen, pour soi seulement).
//  Clé éteinte : aucune lecture, `null`.
// ============================================================
import { stadtLesung, stadtOffen } from "./stadtTor.js";
import { einGedaechtnisAn, gedaechtnisEins } from "./eins.js";

export const FRISCH_MS = 60000;

/** Die Büro-Profile, die eine Lehre bestätigen dürfen, nach den Rechten von heute. */
const fragtWen = async () => { const R = await import("../roles.js"), r = R.schreibRechteAktuell(), l = Object.keys(R.ROLLEN_DEF).filter((d) => R.darfSchreiben("erfahrung", d, r)), o = l.filter((d) => d !== "chefin"); return o.length ? o : l; };
const PORTEN = {
  wer: () => { try { return window.storage.kontoId() || null; } catch { return null; } },
  jetzt: () => Date.now(),
  lehren: () => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.liste()),
  /** La ville, par la lecture de Wily (mêmes Teile, même filtre) ; qui n'ouvre pas la ville n'est pas demandé. */
  async stadt(profil, drole) {
    if (!stadtOffen(drole)) return undefined;
    STADT = STADT || await stadtLesung(drole);
    return STADT.holen(profil);
  },
  wily: (profil) => import("../../modules/assistent/lernenRepository.js").then((m) => m.lernenLesen(profil)),
  /** V9 : l'ordre des solutions appris de cette personne ; clé zwilling:dossier_1225 éteinte : pas demandé. */
  async knoepfe(drole) { const [G, W] = await KNOEPFE(); return G.gelerntesLesen({ ...W.werJetzt(), drole }); },
  async knoepfeWeg(id, drole) { const [G, W] = await KNOEPFE(); return G.gelerntesWeg(id, { ...W.werJetzt(), drole }); },
  /** Lot 6, prévu → réel : la trace des plans pris par « Ja » (Verlauf), comparée aux semaines relues. Aucune table. */
  async plan() {
    const [I, V, G, R] = await Promise.all([import("../../modules/zielPlan1224/planIst.js"), import("../verlaufTabelle.js"), import("../verlaufGanzAus.js"), import("../../data/repositories/planung.js")]);
    if (G.verlaufGanzAus()) return null;
    const jetzt = Date.now(), r = await V.tabelleGezielt({ aktionen: [...I.PLAN_IST_AKTIONEN], von: new Date(jetzt - I.PLAN_IST_WOCHEN * 7 * 864e5).toISOString() });
    const plaene = I.zielPlaeneAus(r.eintraege) || [], wochen = new Map();
    await Promise.all([...new Set(plaene.filter((p) => !p.zurueck).map((p) => p.woche))].map(async (tag) => { try { wochen.set(tag, await R.planungRepository.readWeek(tag, { basis: false })); } catch { wochen.set(tag, null); } }));
    return I.planIstAus(r.eintraege, wochen, { heute: new Date(jetzt).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) });
  },
  async darfKorrigieren(drole) { const R = await import("../roles.js"); return R.darfSchreiben("erfahrung", drole, R.schreibRechteAktuell()); },
  lehreSchliessen: (a) => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.lehreSchliessen(a)),
  lehreOeffnen: (a) => import("../erfahrung/repository.js").then((m) => m.lehrenRepository.lehreWiederoeffnen(a)),
  /** Die Lehren, die nach zwölf Wochen zu prüfen sind ; ihre Glocke geht einmal, und geht weg, wenn nichts mehr zu prüfen ist. */
  async faellig(lehren, darf) {
    const R = await import("../erfahrung/lehreRevision1225.js"), l = R.lehrenZuPruefen(lehren); if (!darf || !l.length) return l; const g = R.revisionGlocken(l, await fragtWen()).filter((x) => !GEMELDET.has(x.id)); if (!g.length) return l; for (const x of g) GEMELDET.add(x.id);
    import("../../modules/notifications/repository.js").then((m) => m.notificationsRepository.sendeAlle(g)).catch(() => { /* die Seite zeigt es trotzdem */ });
    return l;
  },
  async lehreStimmt({ id, zu, faellig = [] }) {
    const [{ lehrenRepository: r }, R] = await Promise.all([import("../erfahrung/repository.js"), import("../erfahrung/lehreRevision1225.js")]), e = await (zu ? r.lehreBestaetigungZurueck({ id, zu }) : r.lehreBestaetigen({ id }));
    if (e && !e.refus && !zu && faellig.length === 1) Promise.all([import("../../modules/notifications/repository.js"), fragtWen()]).then(([m, an]) => m.notificationsRepository.zurueckziehenAlle(R.revisionGlocken(faellig, an).map((g) => g.id))).catch(() => {});
    return e && !e.refus ? { ...e, naechste: R.revisionTag(e.lehre) } : e;
  },
  wilyZurueck: (a) => import("../../modules/assistent/lernenRepository.js").then((m) => m.lernenZuruecksetzen(a)),
};
let STADT = null; const GEMELDET = new Set();   // je Sitzung einmal
const KNOEPFE = () => Promise.all([import("../zwilling/loesen/gelernt-speicher.js"), import("../zwilling/loesen/ausfuehren.js")]);

const L0 = (x) => (Array.isArray(x) ? x : []), tagDe = (t) => String(t || "").split("-").reverse().join(".");
/** undefined reste undefined (pas demandé) ; un échec vaut null (pas lu). */
const lies = (f) => Promise.resolve().then(f).then((v) => v, () => null);

export function gedaechtnisLeserNeu(porten = PORTEN, { an = einGedaechtnisAn } = {}) {
  const P = { ...PORTEN, ...porten }; let letzte = null, laeuft = null, faelligJetzt = [];
  const schluessel = (profil) => `${P.wer() || ""}|${profil || ""}`;
  return {
    /** → la liste unique ({ eintraege, zahl, … , gelesenUm }) ou null (clé éteinte, pas de profil). */
    async holen({ profil, drole } = {}) {
      if (!an() || !profil) return null;
      const w = schluessel(profil);
      if (letzte && letzte.w === w && P.jetzt() - letzte.um < FRISCH_MS) return letzte.g;
      if (laeuft && laeuft.w === w) return laeuft.p;
      const p = (async () => {
        const [lehren, stadt, wily, plan, darf, knoepfe] = await Promise.all([lies(P.lehren), lies(() => P.stadt(profil, drole || profil)), lies(() => P.wily(profil)), lies(() => P.plan(profil)), lies(() => P.darfKorrigieren(drole || profil)), lies(() => P.knoepfe(drole || profil))]);
        const faellig = Array.isArray(lehren) ? await lies(() => P.faellig(lehren, darf === true)) : null; faelligJetzt = L0(faellig); const g = { ...gedaechtnisEins({ lehren, faellig, plan, wily, knoepfe, ged: stadt === undefined ? undefined : stadt ? stadt.ged || null : null, entschieden: stadt === undefined ? undefined : stadt ? stadt.entschieden || null : null, D1: stadt ? stadt.D1 : null }, { darfKorrigieren: darf === true }), gelesenUm: P.jetzt() };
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
        if (k.art === "knoepfe_vergessen") {
          if (!(await P.knoepfeWeg(k.id, profil))) return { ok: false, text: "Nicht geändert." };
          letzte = null; return { ok: true, text: "Vergessen. Die Lösungen stehen wieder wie am Anfang." };
        }
        if (k.art === "wily_zuruecksetzen") {
          const r = await P.wilyZurueck({ profil, familie: k.familie });
          if (r == null) return { ok: false, text: "Nicht geändert: die Rückmeldung ist gerade nicht erreichbar." };
          letzte = null; return { ok: true, text: "Zurückgesetzt. Wily zeigt diese Beispiele wieder." };
        }
      } catch (e) { return { ok: false, text: (e && e.message) || "Nicht geändert." }; }
      return { ok: false, text: "Diese Zeile lässt sich hier nicht ändern." };
    },
    /** « Stimmt noch » ; `zu` : der Zeitpunkt, den « Rückgängig » zurücknimmt. → { ok, text, zurueck: { eintrag, zu } | null } */
    async stimmt(eintrag, zu = null) {
      if (!an() || !eintrag || !eintrag.korrektur) return { ok: false, text: "Diese Zeile lässt sich hier nicht ändern." };
      try {
        const r = await P.lehreStimmt({ id: eintrag.korrektur.id, zu, faellig: faelligJetzt }); if (!r || r.refus) return { ok: false, text: (r && r.refus && r.refus.text) || "Nicht geändert." };
        letzte = null; return zu ? { ok: true, text: "Zurückgenommen. Die Lehre ist wieder zu prüfen.", zurueck: null } : { ok: true, text: `Bestätigt. Die Lehre gilt weiter${r.naechste ? `, gefragt wird wieder am ${tagDe(r.naechste)}` : ""}.`, zurueck: { eintrag, zu: r.am } };
      } catch (e) { return { ok: false, text: (e && e.message) || "Nicht geändert." }; }
    },
    vergessen() { letzte = null; laeuft = null; },
  };
}

let EINS = null;
/** LE lecteur de l'app : un seul, pour les trois endroits. */
export const gedaechtnisLeser = () => (EINS = EINS || gedaechtnisLeserNeu());
