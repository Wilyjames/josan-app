// ============================================================
//  VERNETZUNG V6.verw.2a (17.12.2026, B5) — DOMAINE verw : LE REGISTRE DU DATENCENTER (inscription, Zeiger, Pflichten, Paket).
//  Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  L'inscription et les propositions automatiques existaient déjà sans lire de niveau : sous la clé, registerNachfuehrung.js
//  lit maintenant le niveau réglé (lauf.js automatikStufe ; jamais réglé = comme avant) et, sous 4, laisse ici la pièce en
//  attente du Ja.
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen ») :
//    D4.datencenter.registerNachfuehrung  1 registerNachfuehren → dc.registerNachfuehren ≤ 3 : en attente (niveau réglé sous 4) ;
//                                                                 à 4 l'écouteur inscrit seul, comme avant ; aucun retour par pièce
//                                         2 vorschlaegeAuto     → dc.vorschlaegeAuto     ≤ 2 : gouverné dans l'écouteur (sous 2 : rien)
//    D4.datencenter.vorschlagKlaeren      1 vorschlagBestaetigen → dc.vorschlagBestaetigen ≤ 4 : deux indices indépendants au moins ;
//                                                                 Rückgängig = zeigerSchliessen avec motif
//    D4.datencenter.vorschlaegeSuchen     1 vorschlaegeSuchen   → dc.vorschlaegeSuchen   ≤ 1 (le Wochenplan n'est que dans la fenêtre)
//    D4.datencenter.zielZuordnen          1 zielZuordnen        → dc.zielZuordnen        ≤ 1 (les candidats : l'écran de rattachement)
//    D4.datencenter.zeigerWiederOeffnen   1 zeigerWiederOeffnen → dc.zeigerWiederOeffnen ≤ 1 (aucune contestation enregistrée)
//    D4.datencenter.pflichtDeckung        1 unterlageAnfordern  → dc.unterlageAnfordern  ≤ 1 (les vacations à 30 jours : le Wochenplan)
//                                         2 pruefungSpeichern   → dc.pruefungSpeichern   ≤ 4 : demande partie et Stand encore « neu » →
//                                                                 « in Bearbeitung » ; Rückgängig = retour à « neu »
//    D4.datencenter.nachweisPaket         1 nachweisPaketVorbereiten → dc.nachweisPaket  ≤ 1 (un paquet naît au téléchargement)
// ============================================================
import { nachfuehrungWartend, nachfuehrungNachholen } from "../../../modules/datencenter/registerNachfuehrung.js";
import { registerRepository } from "../../../modules/datencenter/registerRepository.js";
import { datencenterRepository } from "../../../modules/datencenter/repository.js";
import { dateienRepository } from "../../../modules/dateien/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
function pruefen(r) { if (!r || r.refus) throw new Error((r && r.refus && (r.refus.code || r.refus)) || "refus"); return r; }
const PRAEFIX = "unterlage-angefordert:";
const A = { nach: "D4.datencenter.registerNachfuehrung", klaeren: "D4.datencenter.vorschlagKlaeren", suchen: "D4.datencenter.vorschlaegeSuchen",
  ziel: "D4.datencenter.zielZuordnen", wieder: "D4.datencenter.zeigerWiederOeffnen", pflicht: "D4.datencenter.pflichtDeckung", paket: "D4.datencenter.nachweisPaket" };
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

export const VERW_REGISTER_GESTEN = Object.freeze([
  { id: "dc.registerNachfuehren", ablauf: A.nach, schritt: "datencenter.registerNachfuehren", text: "Neue Dokumente ins Register eintragen",
    entwurf: (c) => ({ domaene: c.domaene, neu: c.neu }),
    deckel: 3, deckelGrund: "Das Register spiegelt vorhandene Dokumente: beim nächsten Speichern stünden sie wieder darin, ein Rückgängig hätte keine Wirkung",
    ausfuehren: async (e) => { const r = await nachfuehrungNachholen(e.domaene); return { domaene: r.domaene, neu: r.neu }; } },
  { id: "dc.vorschlaegeAuto", ablauf: A.nach, schritt: "datencenter.vorschlaegeAuto", text: "Zuordnungsvorschläge für neue Dokumente setzen",
    entwurf: () => ({}), deckel: 2, deckelGrund: "Läuft im Eintrags-Wächter (registerNachfuehrung.js), der die Stufe selbst liest; die feste Zuordnung ist „Vorschlag bestätigen“" },
  { id: "dc.vorschlagBestaetigen", ablauf: A.klaeren, schritt: "datencenter.vorschlagBestaetigen", text: "Zuordnungsvorschlag bestätigen (zwei Hinweise stimmen überein)",
    entwurf: (c) => ({ zeiger: c.zeiger, hinweise: c.hinweise }),
    ausfuehren: async (e) => { pruefen(await registerRepository.vorschlagBestaetigen(e.zeiger)); return { zeiger: e.zeiger }; },
    rueckgaengig: async (e) => { pruefen(await registerRepository.zeigerSchliessen(e.zeiger, { grund: "Rückgängig: vom Zwilling bestätigter Vorschlag zurückgenommen" })); } },
  nur("dc.vorschlaegeSuchen", A.suchen, "datencenter.vorschlaegeSuchen", "Zuordnungsvorschläge suchen (täglich)", "Der Wochenplan liegt nur im offenen Fenster"),
  nur("dc.zielZuordnen", A.ziel, "datencenter.zielZuordnen", "Dokument dem einzigen passenden Ziel zuordnen", "Die Kandidaten liest nur die Zuordnungs-Ansicht"),
  nur("dc.zeigerWiederOeffnen", A.wieder, "datencenter.zeigerWiederOeffnen", "Automatisch geschlossenen Zeiger wieder öffnen", "Kein Einspruch gegen ein Schließen wird erfasst"),
  nur("dc.unterlageAnfordern", A.pflicht, "datencenter.unterlageAnfordern", "Ablaufende Unterlage beim Mitarbeiter anfordern", "Die Einsätze der nächsten 30 Tage liest nur der Wochenplan des Fensters"),
  { id: "dc.pruefungSpeichern", ablauf: A.pflicht, schritt: "datencenter.pruefungSpeichern", text: "Angeforderte Unterlage auf „In Bearbeitung“ setzen",
    entwurf: (c) => ({ dok: c.dok }),
    ausfuehren: async (e) => {
      const r = await datencenterRepository.bearbStatusSetzen(e.dok, "in_bearbeitung", "", "", "Unterlage angefordert (Vorschlag des Zwillings)");
      if (!r) throw new Error("keine_berechtigung");
      return { dok: e.dok };
    },
    rueckgaengig: async (e) => { const r = await dateienRepository.wiederherstellen(e.dok); if (!r) throw new Error("keine_berechtigung"); } },
  nur("dc.nachweisPaket", A.paket, "datencenter.nachweisPaketVorbereiten", "Nachweispaket vorbereiten", "Ein Paket entsteht erst beim Herunterladen"),
]);

export const VERW_REGISTER_AUSLOESER = Object.freeze([
  { id: "dc.registerNachfuehren", geste: "dc.registerNachfuehren", async finden() {
    return nachfuehrungWartend().filter((w) => txt(w.domaene) && w.neu > 0)
      .map((w) => ({ schluessel: `dc.registerNachfuehren:${w.domaene}:${w.neu}`, ctx: { domaene: w.domaene, neu: w.neu } }));
  } },
  { id: "dc.vorschlagBestaetigen", geste: "dc.vorschlagBestaetigen", async finden(cache) {
    const z = await einmal(cache, "dc:zeiger", () => registerRepository.zeiger());
    return liste(z).filter((x) => x && txt(x.id) && !x.geschlossenAm && x.bestaetigt === false && x.herkunft === "vorschlag")
      .map((x) => ({ x, arten: new Set(liste(x.indizien).map((i) => txt(i && i.art)).filter(Boolean)) }))
      .filter(({ arten }) => arten.size >= 2)
      .map(({ x, arten }) => ({ schluessel: `dc.vorschlagBestaetigen:${x.id}`, ctx: { zeiger: x.id, hinweise: arten.size } }));
  } },
  { id: "dc.pruefungSpeichern", geste: "dc.pruefungSpeichern", async finden(cache) {
    const m = await einmal(cache, "dc:angefordert", () => notificationsRepository.meldungenVomTyp(["unterlage_angefordert"]));
    if (!Array.isArray(m)) return [];
    const st = (await einmal(cache, "dateien:status", () => dateienRepository.statusList())) || {};
    const dok = [...new Set(m.map((x) => txt(x && x.id)).filter((id) => id.startsWith(PRAEFIX)).map((id) => id.slice(PRAEFIX.length)).filter(Boolean))];
    return dok.filter((id) => { const o = st[id]; return !o || !o.status || o.status === "neu"; })
      .map((id) => ({ schluessel: `dc.pruefungSpeichern:${id}`, ctx: { dok: id } }));
  } },
]);
