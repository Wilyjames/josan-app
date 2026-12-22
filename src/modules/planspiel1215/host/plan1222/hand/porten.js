// ============================================================
//  PLAN 1222 · HAND — LES PORTES RÉELLES : chaque entrée est le geste EXISTANT de l'app, chargé à la demande.
//  Rien n'est écrit ici ; les bancs remplacent cet objet par des portes factices (jamais la vraie base).
// ============================================================
import { handFenster } from "./fenster.js";
import { verlaufAkteur, akteurPerson, logEreignis } from "../../../../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell, SCHREIB_BEREICHE, DROLE_LABEL } from "../../../../../lib/roles.js";
import { wartetInSchlange } from "../../../../../lib/ehrlicheRueckmeldung.js";
import { artText, prioritaetText } from "../../../../projekte/vertragsdaten.js";   // I.15c : des mots purs
import { LOS_TEXT } from "../../pupitre/losStandLesen1222.js";

export function echtePorten() {
  return {
    fenster: handFenster,
    wer() { const a = verlaufAkteur() || {}; return { name: akteurPerson(a.name) || a.name || DROLE_LABEL[a.drole] || "", drole: a.drole || "", maId: a.maId || null }; },
    rechte: schreibRechteAktuell,
    darf: (bereich, drole) => darfSchreiben(bereich, drole, schreibRechteAktuell()) === true,
    bereichName: (b) => (SCHREIB_BEREICHE[b] || {}).label || b,
    profilName: (p) => DROLE_LABEL[p] || p,
    wartet: wartetInSchlange,
    jetzt: () => new Date(),
    warten: (ms) => new Promise((r) => { setTimeout(r, ms); }),
    verlauf: logEreignis,
    neuLesen: async (qk) => { const { queryClient } = await import("../../../../../data/queryClient.js"); await Promise.all(qk.map((queryKey) => queryClient.invalidateQueries({ queryKey }))); },
    woche: async (tag) => (await import("../../../../../data/repositories/planung.js")).planungRepository.readWeek(tag, { basis: false }),
    plan: async () => { const [m, k, c, x] = await Promise.all([import("../../../../../lib/ketten/planErsatz.js"), import("../../../../../lib/ketten/repository.js"), import("../../../../../lib/schichtKern.js"), import("../../../../../lib/ketten/kontext.js")]);
      return { lage: m.planLage, einsetzen: m.ersatzEinsetzen, zurueck: m.ersatzZurueck, zelle: (w, o) => { const z = m.zelleVon(w, o) || {}; return String((z.abgerechnet ? z.abMaId : z.maId) || ""); }, uebernehmen: m.ersatzZelleUebernehmen, kontext: x.ersatzKontext, ketten: k.kettenRepository, einsaetze: c.weekEinsaetzeOhnePaie }; },
    einplanen: () => import("./planPorten.js"),
    ablauf: () => import("./ablaufPorten.js"),
    tagebuch: async () => (await import("./tagebuchLesen.js")).tagebuchLesen(),
    senden: async () => { const [s, q, z] = await Promise.all([import("../../../../einsatzsteuerung/planSenden.js"), import("../../../../zwillingRegler/q3/mitgezogenStand.js"), import("../../../../zwillingZustand/planAenderung.js")]);
      return { lage: s.planSendenLage, senden: s.planAnAlleSenden, melden(week, lage) { q.sendungMelden(week, lage.einsaetze); z.planGesendetMelden(week, lage.zuSenden); } }; },
    bestaetigung: async () => { const [b, r, a, l, w] = await Promise.all([import("../../../../bestaetigung/befehle.js"), import("../../../../bestaetigung/repository.js"), import("../../../../abschluss/repository.js"), import("../../../../bestaetigung/logic.js"), import("../../../../../lib/woche.js")]);
      return { bestaetigen: b.schichtBestaetigen, repo: r.bestaetigungRepository, monatZu: (m) => a.abschlussRepository.istGeschlossen(m), einsaetze: w.weekEinsaetze, status: l.wochenStatus, alleSchichten: l.alleSchichtenVon, sKey: l.sKey }; },
    fuhrpark: async () => (await import("../../../../fuhrpark/repository.js")).fuhrparkRepository,
    fahrten: async () => { const m = await import("../../../../fahrgemeinschaft/repository.js"); return { fahrten: m.fahrgemeinschaftRepository, gemeinschaften: m.fahrgemeinschaftenRepository }; },
    unterkunft: async () => { const [m, b, e] = await Promise.all([import("../../../../unterkunft/repository.js"), import("../../../../../lib/befehle.metier.js"), import("../../../../unterkunft/aufenthaltEntfernen.js")]); return { repo: m.unterkunftRepository, zuordnen: b.unterkunftZuordnen, kuenftig: e.aufenthaltKuenftig, entfernen: (...a) => e.aufenthaltRepository.aufenthaltEntfernen(...a) }; },
    projekte: async () => { const [m, b, n] = await Promise.all([import("../../../../projekte/repository.js"), import("../../../../../lib/befehle.metier.js"), import("../../../../projekte/nachtrag.js")]); return { repo: m.projekteRepository, bewegen: b.nachtragEinreichen, wort: n.NACHTRAG_STATUS_WORT, naechste: n.nachtragNaechste }; },
    antraege: async () => { const [m, l] = await Promise.all([import("../../../../antraege/repository.js"), import("../../../../antraege/logic.js")]); return { repo: m.sonstigeAntraegeRepository, darf: l.kannBearbeiten }; },
    ln: async () => { const [a, m] = await Promise.all([import("../../../../ln/anfrageRepository.js"), import("../../../../ln/management.js")]); return { repo: a.lnAnfrageRepository, verantwortliche: m.verantwortlicheDerBox, boxen: m.lnBaustellenboxen }; },
    material: async () => { const [m, b, w, l] = await Promise.all([import("../../../../material/repository.js"), import("../../../../../lib/befehle.metier.js"), import("../../../../../lib/woche.js"), import("../../../../material/logic.js")]); return { repo: m.materialRepository, ausgeben: b.materialAusgeben, baustellen: w.aktiveBaustellenNamen, geplant: l.geplanteNamenAuf, stand: l.artikelStand }; },
    koordination: async () => (await import("../../../../koordination/repository.js")).koordinationRepository,
    regler: () => import("./reglerPorten.js"),
    vertrag: async () => { const m = await import("../../../../projekte/vertragsdaten.js"); return { an: m.auftragDatenAn, darf: m.darfVertragsdaten, lesen: m.auftragLesen, schreiben: m.vertragsdatenSpeichern }; },
    vertragWort: (feld, w) => (feld === "prioritaet" ? prioritaetText(w ? Number(w) : null) : artText(w)),
    lose: async () => { const m = await import("../../../../v2/ansicht/pilot/losStand1222.jsx"), t = m.losTor();
      return { an: m.losStandAn, darf: (d) => d === "chefin" || d === "master", name: (los) => (m.LOSE.find(([l]) => l === los) || [])[1] || "", lesen: async () => (t ? m.losKarte(await t.lesen()) : null),
        setzen: t && t.setzen, loeschen: t && t.loeschen }; },
    losWort: (s) => LOS_TEXT[s] || "nicht hinterlegt",
  };
}
