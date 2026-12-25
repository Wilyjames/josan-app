// ZWILLING-LOHN 1223 (Z4) — CE QUE LA CHAÎNE DU MOIS LIT : les mêmes magasins, la mêmes fonctions du mois (monatSchritte1223.js) et les mêmes contrôles que l'écran
//  Lohn-Monat. LECTURE SEULE. Droits d'aujourd'hui : sans l'écran Lohn dans son menu, rien n'est demandé au serveur (`darf: false`) ; les montants par
//  personne seulement pour qui les lit déjà (siehtLohnJePerson). Une source tombée rend null ici, et « nicht gelesen » dans kette.js — jamais 0.
import { sGet } from "../../../lib/storage.js";
import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { siehtLohnJePerson } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";
import { planUngeleseneKw, planZeitraumUngelesen } from "../../../lib/planUngelesen.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfLohnKette } from "../../../lib/lohnRecht1223.js"; import { kontoProfile } from "../../../lib/lohnKontoProfile.js";
import { monatDran, naechsterMonat, vorigerMonat } from "./kette.js";
import { ohneBetraege } from "./ohneBetraege.js";

export { darfLohnKette };
import { gefallenesNeuLesen } from "../../../lib/assistent/selbstLesen1224.js";

/** Une valeur, ou null si une de ses clés n'a pas pu être lue. */
const sicher = (keys, wert) => (leseFehlerFuer(keys) ? null : wert);
const MEDIZIN_WARTEN_MS = 12000;   // plus long : « nicht geprüft », et la réponse qui arrive fait relire (lohnSicht.js)
const atem = () => new Promise((r) => setTimeout(r, 0));   // entre deux calculs : l'écran reste vivant
// les semaines du plan : planUngelesen.js (une semaine, nommée), jamais l'échec d'une de ses copies
const RECHNEN = ["app:stammdaten", "state:lohnsaetze", "state:lohnkonfig", "state:ist", "state:antraege", "state:conf", "state:conf2", "state:anwesen", "state:durchfuehrung", "state:zeitbefunde", "state:azkeinstellungen", "state:nachweis", "state:azkkorrektur", "state:monatsabschluss", "state:lohnsonderfall", "state:verwaltung", "plan:index"];

/** Comme lohnRepository.konditionen, sans sa file (Z4, 25.12.2026) : là, une simple lecture du mois faisait attendre la Freigabe qu'on vient de toucher ; et lue DANS cette file (sammelfreigabe.js, `laden`), elle s'attendrait elle-même. */
async function konditionenLesen() { const [l, { konditionenAnwenden }] = await Promise.all([sGet("state:lohnkonditionen", null), import("../konditionen.js")]), liste = Array.isArray(l) ? l : []; try { konditionenAnwenden(liste); } catch { /* hors app */ } return liste; }

const TAGS_MERK = "josan:lohn:wochen_zuletzt";
/** Nur die Namen der Wochen vom letzten Lauf (auch vom letzten Besuch auf diesem Gerät) : sie sagen, was schon mit dem Index zusammen gelesen werden kann, nie, was gilt. */
let TAGS_ZULETZT = null;
const tagsZuletzt = () => { if (!TAGS_ZULETZT) { try { const l = JSON.parse(localStorage.getItem(TAGS_MERK) || "[]"); TAGS_ZULETZT = Array.isArray(l) ? l.filter((t) => typeof t === "string") : []; } catch { TAGS_ZULETZT = []; } } return TAGS_ZULETZT; };
const tagsMerken = (tags) => { if (tags.join() === tagsZuletzt().join()) return; TAGS_ZULETZT = [...tags]; try { localStorage.setItem(TAGS_MERK, JSON.stringify(tags)); } catch { /* nur ein Gang mehr beim nächsten Mal */ } };
/** Alle Wochen des Plans, frisch gelesen. Kennt die Kette ihre Namen vom letzten Lauf, gehen Index und Wochen zusammen hinaus ; es gilt der Index von jetzt : was fehlt, wird nachgelesen, was er nicht mehr nennt, fällt weg. */
export async function wochenFrisch(quelle = null) {
  const { planungRepository, wochenLesen } = quelle || (await import("../../../data/repositories/planung.js")), jeWoche = new Map();
  const lies = async (tags) => { for (let i = 0; i < tags.length; i += 60) { const teil = tags.slice(i, i + 60), w = (await wochenLesen(teil)) || []; teil.forEach((t, j) => jeWoche.set(t, w[j])); } };
  const bekannt = tagsZuletzt(), vorab = bekannt.length ? lies(bekannt).catch(() => jeWoche.clear()) : null;
  const tags = (await planungRepository.listWeeks()) || []; await vorab;
  await lies(tags.filter((t) => !jeWoche.has(t)));
  tagsMerken(tags); return tags.map((t) => jeWoche.get(t)).filter(Boolean);
}

/** Les semaines et les Stammdaten avec les Sätze — ou celles que l'app tient déjà (`welt`). */
async function planUndStamm(welt) {
  // die Wochen warten nicht auf die Stammdaten (Z4, 25.12.2026) : langsames Netz, ein Gang weniger
  const wochen = welt && Array.isArray(welt.weeks) ? welt.weeks : wochenFrisch();
  const [weeks, { normSd }, sd, saetze] = await Promise.all([wochen, import("../../../lib/lohn.js"), welt && welt.stammdaten ? welt.stammdaten : sGet("app:stammdaten", null), sGet("state:lohnsaetze", null)]);
  return { weeks, sd: normSd({ ...(sd || {}), ...(saetze || {}) }) };
}

/**
 * LIRE LE MOIS.
 * @param o { monat (absent : le mois dont il s'agit), profil, heute, welt: { weeks, stammdaten } si l'app les tient déjà }
 * @returns { darf: false } | { darf: true, jePerson, monat, sd, res, zeilen, anomalien, blocker, pruefung, offen, klaerungen, antraege, vorschussBeantragt,
 *   vorschuesseOffen, kraftstoffOffen, fuhrparkOffen, azk, planFehlt, planFrueher (les semaines du plan pas lues, "" = aucune), freigaben, abschluss, abweichung, exporte, abrechnungen, konditionen, vormonatBrutto }
 */
async function einmalLesen({ monat = null, profil = null, heute = berlinTag(new Date()), welt = null, jetztMs = Date.now() } = {}) {
  if (!darfLohnKette(profil)) return { darf: false };
  const [L, rezept, quelle, istGilt, woche, dates, pruef, abLogik, offenM, klaer, LN, sperren, medizin] = await Promise.all([import("../logic.js"), import("../lohnMonatRezept.js"), import("../lohnMonatQuelle.js"), import("../istGilt.js"), import("../../../lib/woche.js"), import("../../../lib/dates.js"),
    import("../pruefassistent.js"), import("../../abschluss/logic.js"), import("../../abschluss/offen.js"), import("../klaerung.js"), import("../../ln/repository.js"), import("../lohnSperren1223.js"), import("../../verwaltung/medizinUrteil.js")]);
  const [{ verwaltungRepository }, { sonstigeAntraegeRepository }, { sonderfallRepository }, { kraftstoffRepository }, { fuhrparkAbzugRepository }, { lohnExportRepository }, azkM, schritte, { monatPlatz }, { inSchritten }, { befundKarte }, { schluesselKarteNormalisieren }] = await Promise.all([import("../../verwaltung/repository.js"), import("../../antraege/repository.js"), import("../sonderfall.js"),
    import("../../kraftstoff/repository.js"), import("../fuhrparkAbzug.js"), import("../../dateien/lohnexport.js"), import("../azkAuszahlungMonat.js"), import("../monatSchritte1223.js"), import("../lohnGeteilt1223.js"), import("../../../lib/inSchritten1223.js"), import("../../zeitbefund/leser.js"), import("../../../lib/format.js")]);
  const oder = (p) => Promise.resolve().then(p).catch((e) => { console.warn("[lohn-kette]", String((e && e.message) || e).slice(0, 160)); return null; });
  const M = rezept.LOHN_MONAT_LAGER, pfaendLauf = oder(() => import("../pfaendung.js").then((p) => p.pfaendungRepository.stand().then((x) => x || { aus: true })));
  const [{ weeks, sd }, konfigRoh, ist, antraege, conf, conf2, anwesen, durchfuehrung, zeitbefunde, azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle, verwaltung, sonstigeU, kraftstoffAlle, fuhrpark, exporte, freigaben, klaerRoh, lnState, abrechnungen, konditionen, auszahlungen] = await Promise.all([
    planUndStamm(welt), sGet("state:lohnkonfig", {}), sGet(M.ist, {}), sGet(M.antraege, []), sGet("state:conf", {}), sGet(M.conf2, {}), sGet(M.anwesen, {}), sGet(M.durchfuehrung, {}), sGet(M.zeitbefunde, null), sGet(M.azkEinstellungen, []), sGet(M.merk, {}), sGet(M.azkKorrekturen, []), sGet(M.abschluesse, {}),
    oder(() => sonderfallRepository.alle()), oder(() => verwaltungRepository.uebersicht()), oder(() => sonstigeAntraegeRepository.uebersicht()), oder(() => kraftstoffRepository.lohnabzuege(null)), oder(() => fuhrparkAbzugRepository.uebersicht()), oder(() => lohnExportRepository.liste()), oder(() => sGet("state:lohnfreigabe", {}).then((x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {}))),
    oder(() => sGet(klaer.LOHN_KLAERUNG_KEY, [])), sGet(LN.LN_KEY, {}), sGet("state:lohn", []), oder(konditionenLesen), import("../auszahlung1224.js").then((x) => (x.darfAuszahlungLesen(profil) ? x.auszahlungenLesen() : undefined))]);
  const abschluss = sicher("state:monatsabschluss", abschluesse || {}), m = monat || monatDran(abschluss, heute, { exporte: leseFehlerFuer("state:lohnexporte") ? null : exporte, abrechnungen: sicher("state:lohn", abrechnungen || []), auszahlungen, freigaben: leseFehlerFuer("state:lohnfreigabe") ? null : freigaben, wiederOffen: schalterAn("lohn:wieder_offen_zeigen_1224") === true });
  const antr = sicher("state:antraege", antraege || []), sonst = sonstigeU && !leseFehlerFuer("state:sonstige_antraege") ? sonstigeU.antraege || [] : null;
  const kraft = kraftstoffAlle && !leseFehlerFuer("state:fuelreq") ? kraftstoffAlle.filter(Boolean) : null;   // un Abzug d'un mois passé, jamais décidé, attend encore (l'écran Abzüge le montre) ; mitAbzuegen ne retient que ceux du mois
  const fuhr = fuhrpark && !leseFehlerFuer(["state:fuhrpark", "state:lohnabzug_fuhrpark"]) ? fuhrpark : null;
  const D = { darf: true, jePerson: !!siehtLohnJePerson(profil), monat: m, sd, abschluss, antraege: antr, freigaben: freigaben && !leseFehlerFuer("state:lohnfreigabe") ? freigaben : null,
    exporte: exporte && !leseFehlerFuer("state:lohnexporte") ? exporte : null, abrechnungen: sicher("state:lohn", abrechnungen || []), konditionen: konditionen || null, ...(auszahlungen !== undefined ? { auszahlungen } : {}),
    klaerungen: klaerRoh && !leseFehlerFuer(klaer.LOHN_KLAERUNG_KEY) ? klaer.offeneFaelleImMonat(klaer.nummeriert(klaerRoh), m) : null,
    vorschussBeantragt: sonst && sonst.filter((a) => a && a.typ === "vorschuss" && !a.deletedAt && ["beantragt", "pruefung"].includes(a.status)), vorschuesseOffen: sonst && sonst.filter((a) => a && a.typ === "vorschuss" && a.status === "genehmigt"),
    kraftstoffOffen: kraft && kraft.filter((l) => l.status === "vorgeschlagen" && (!l.monat || l.monat <= m)), fuhrparkOffen: fuhr && (fuhr.offen || []).filter((x) => !x.monat || x.monat <= m),
    sperren: null, ungeprueft: null, res: null, zeilen: null, anomalien: null, blocker: null, planFehlt: "", planFrueher: "", pruefung: null, offen: null, azk: null, abweichung: null, vormonatBrutto: null };
  // une semaine du plan pas lue (planUngelesen.js, la même question que l'écran Lohn) : dans le mois, il serait trop petit → rien n'est calculé ; avant, l'AZK et l'Ausgleich peuvent être faux → rien n'est « prêt »
  const ab = new Date(`${m}-01T12:00:00`), bis = new Date(+new Date(`${naechsterMonat(m)}-01T12:00:00`) - 864e5), davor = new Date(+ab - 864e5), anfang = new Date(2000, 0, 1, 12);
  D.planFehlt = planZeitraumUngelesen(weeks, ab, bis) ? planUngeleseneKw(weeks, ab, bis) || "eine Woche des Plans" : "";
  D.planFrueher = planZeitraumUngelesen(weeks, anfang, davor) ? planUngeleseneKw(weeks, anfang, davor) || "eine frühere Woche des Plans" : "";
  if (D.planFehlt || leseFehlerFuer(RECHNEN) || !verwaltung) return ohneBetraege(D);   // une source du calcul manque : aucun montant à moitié
  await atem();
  const konfig = quelle.lohnMonatKonfig(konfigRoh || {}, heute, jetztMs);
  const inRuhe = (gen) => inSchritten(gen, { ms: 12 });
  const { statusMapOhneAbwesende } = await import("../abwesendSofort1224.js"), weg = { antraege, freigaben: verwaltung.urlaubFreigaben, abschluesse: abschluss, durchfuehrung, ist };
  // une semaine après l'autre : la même carte que d'un seul coup (les clés portent la semaine)
  const map = await inRuhe((function* () { const alle = new Map(); for (const w of weeks) { for (const [k, v] of statusMapOhneAbwesende(L.statusMapAlle({ weeks: [w] }, conf || {}, conf2 || {}), { weeks: [w] }, weg)) alle.set(k, v); yield; } return alle; })());
  const statusMap = konfig.nurBestaetigt ? istGilt.statusMapMitAbrechnung(istGilt.statusMapMitIst(map, ist || {}), zeitbefunde || {}, { weeks }) : null;
  // une semaine à la fois ; `wi` est son rang dans le plan
  const roheE = await inRuhe((function* () { const l = []; for (let i = 0; i < weeks.length; i += 1) { l.push(...quelle.lohnEinsaetzeAus({ weeks: [weeks[i]], stammdaten: sd }).map((e) => ({ ...e, wi: i }))); yield; } return l; })());
  await atem();
  const einsaetze = quelle.lohnZaehltMarkiert(roheE, konfig, statusMap);
  await atem();
  // les fonctions du mois de l'écran, une étape à la fois (monatSchritte1223.js) : le mois, et celui d'avant pour la comparaison
  const befund = befundKarte({ anwesen: anwesen ?? null, ist: ist || {}, antraege: antraege || [], conf: conf2 || {}, zusatz: zeitbefunde ?? null, durchfuehrung: durchfuehrung == null ? null : schluesselKarteNormalisieren(durchfuehrung) });
  const kategorienJeMaFuer = quelle.kategorienJeMaBauer({ antraege: antraege || [], verwaltung, sd, einsaetze, ist: ist || {}, befund });
  const azkAuszahlungFuer = azkM.azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist: ist || {}, befund, azkEinstellungen: azkEinstellungen || [], merk: merk || {}, azkKorrekturen: azkKorrekturen || [] });
  const q = { abschluesse: abschluesse || {}, antraege: antraege || [], verwaltung, einsaetze, sd, konfig, ist: ist || {}, statusMap, kategorienJeMaFuer, befund, sonderfaelle: sonderfaelle || undefined, azkAuszahlungFuer }, vor = vorigerMonat(m);
  await inRuhe(schritte.monatSchritte({ monate: D.jePerson ? [m, vor] : [m], ...q }));
  const ausgleichFuer = schritte.monatAusgleich(q), rechne = (monat) => monatPlatz([monat, einsaetze, sd, konfig, q.ist, statusMap, kategorienJeMaFuer, befund, q.sonderfaelle, azkAuszahlungFuer, ausgleichFuer],
    () => L.berechneLohnMonat(quelle.lohnMonatArgumente({ einsaetze, sd, konfig, ist: q.ist, monat, statusMap, kategorienJeMaFuer, befund, sonderfaelle: q.sonderfaelle, azkAuszahlungFuer, ausgleichFuer })));
  const roh = rechne(m);
  await atem();
  const pfaend = await pfaendLauf, pfOk = !!pfaend && !leseFehlerFuer("state:lohnpfaendung"); D.res = sonst && kraft && fuhr && pfOk ? (await import("../pfaendungRegel.js")).pfaendungNeutral(L.mitAbzuegen(roh, L.abzuegeJeMitarbeiter({ antraege: sonst, kraftstoff: kraft.filter((l) => l.monat === m), monat: m, fuhrpark: (fuhr.entscheidungen || []).filter((d) => d && d.status === "bestaetigt"), sd, pfaendungen: pfaend.aus ? null : pfaend })), kontoProfile(profil).includes("lohn")) : null;
  // qui est gesperrt : le jugement même de l'écran Lohn-Monat. Un profil sans le droit médical a sa réponse du serveur : on pose les questions, on l'attend, puis on juge (comme la porte).
  const urteil = () => sperren.lohnSperrenImMonat({ verwaltung, sd, res: roh, jetzt: new Date(jetztMs) });
  D.sperren = urteil();
  if (medizin.medizinVerdeckt()) { await Promise.race([medizin.medizinAbwarten(), new Promise((r) => setTimeout(r, MEDIZIN_WARTEN_MS))]); D.sperren = urteil(); }
  D.ungeprueft = new Set([...D.sperren].filter(([, x]) => sperren.nurUngeprueft(x)).map(([id]) => id));
  await atem();
  D.azkStand = (await import("../azkStandVergleich1224.js")).azkStandVergleich({ monat: m, sd, einsaetze, kategorienJeMaFuer, ist: q.ist, befund, azkEinstellungen: azkEinstellungen || [], azkKorrekturen: azkKorrekturen || [], merk: merk || {} });   // A5 24.12 : der eingetragene AZK-Stand gegen den gerechneten
  if (D.vorschuesseOffen && D.kraftstoffOffen) {
    D.zeilen = pruef.lohnZeilenAus({ res: roh, vorschuesse: D.vorschuesseOffen, kraftstoff: D.kraftstoffOffen, statusMap, sd, azkStand: D.azkStand });
    D.anomalien = pruef.lohnAnomalien(D.zeilen, null, heute); D.blocker = pruef.lohnBlocker(roh, D.anomalien);
  }
  await atem();
  D.offen = offenM.offenImMonat({ einsaetze, monat: m, statusMap: statusMap || map, ist: ist || {}, befund: befund, jetztMs });
  await atem();
  if (D.blocker && D.klaerungen && !leseFehlerFuer(LN.LN_KEY)) {
    const nachweisTage = weeks.flatMap((w) => woche.blockDays(w).filter((x) => String(x.status || "").trim() !== "Storniert").map((x) => ({ key: `${w.tag}|${x.block}|${x.tag}`, date: dates.dayDate(w.monday, x.tag) })).filter((x) => x.date));
    const { lnVorbereitetNurAufWunsch } = await import("../../../lib/lnPapier.js");
    // Z2 24.12 : les Tankbelege manquants du mois, comme l'écran Lohn-Monat (même interrupteur) ; pas lus : pas comptés, l'étape Kraftstoff le dit
    const { planenSmartAn } = await import("../../planenSmart/schalter.js"), tank = planenSmartAn() && !leseFehlerFuer("state:fuelreq") ? await oder(() => kraftstoffRepository.leitstand()) : null, { belegeFehlenBis, belegeImMonat } = await import("../../planenSmart/pruefung/quellen1224.js");
    D.pruefung = abLogik.abschlussPruefung({ einsaetze, statusMap, monat: m, offeneIstZeiten: (D.offen.istOffen || []).length, lnState: lnState || {}, lohnBlocker: D.blocker.gesamt, offeneKlaerungen: D.klaerungen.length, offeneBelege: belegeImMonat(belegeFehlenBis({ anfragen: tank && tank.anfragen, monat: m, jetzt: new Date(jetztMs) })), nachweisTage, nurBestaetigt: !!konfig.nurBestaetigt,
      wochen: lnVorbereitetNurAufWunsch() ? weeks : null, offeneKonstate: L.konstatOffenImMonat({ einsaetze, konfig, ist, befund: befund, monat: m, statusMap }), konstatPflicht: schalterAn(abLogik.KONSTAT_PFLICHT_SCHALTER) === true });
  }
  await atem();
  D.azk = await inRuhe(azkM.azkEntscheidImLauf({ monat: m, sd, einsaetze, kategorienJeMaFuer, ist: q.ist, befund, azkEinstellungen: azkEinstellungen || [], azkKorrekturen: azkKorrekturen || [], merk: merk || {} }));
  const satz = abschluss && abschluss[m];
  if (satz && satz.schnappschuss && D.res) D.abweichung = abLogik.abweichungZumSchnappschuss(satz.schnappschuss, D.res);
  if (D.jePerson) { const v = rechne(vor); D.vormonatBrutto = v && v.summe ? v.summe.brutto ?? null : null; }
  // 25.12.2026 (A6) : « was wäre, wenn » für eine Rückfrage. Dieselbe Rechnung des Monats, einmal mit und einmal ohne den neuen Satz oder die neue Regel ; nur wer Beträge je Person sieht. → { vorher: rows, nachher: rows }
  if (D.jePerson) D.probe = async ({ monat, konditionen: neu = null, regel = null, konfig: kNeu = null, azk: azkNeu = null }) => {
    const { konditionenProbe } = await import("../konditionen.js"), liste = konditionen || [];
    const { setPausenregel } = await import("../../../lib/lohn.js"), k2 = kNeu ? { ...konfig, ...kNeu } : konfig, karte2 = kNeu ? (k2.nurBestaetigt ? istGilt.statusMapMitAbrechnung(istGilt.statusMapMitIst(map, ist || {}), zeitbefunde || {}, { weeks }) : null) : statusMap;
    const einsaetzeMit = (s) => quelle.lohnZaehltMarkiert(weeks.flatMap((w, wi) => quelle.lohnEinsaetzeAus({ weeks: [w], stammdaten: s }).map((e) => ({ ...e, wi }))), k2, karte2), mitPausen = (p, fn) => { if (!p) return fn(); setPausenregel(p); try { return fn(); } finally { setPausenregel(sd.pausenregel); } };
    const rows = (l, s, neuGelesen = false) => konditionenProbe(l, () => { const einsaetzeP = neuGelesen ? einsaetzeMit(s) : einsaetze, karte = neuGelesen ? karte2 : statusMap, kf = neuGelesen ? k2 : konfig, kat = quelle.kategorienJeMaBauer({ antraege: antraege || [], verwaltung, sd: s, einsaetze: einsaetzeP, ist: ist || {}, befund }), azk = azkM.azkAuszahlungBauer({ sd: s, einsaetze: einsaetzeP, kategorienJeMaFuer: kat, ist: ist || {}, befund, azkEinstellungen: [...(azkEinstellungen || []), ...(neuGelesen && azkNeu ? [azkNeu] : [])], merk: merk || {}, azkKorrekturen: azkKorrekturen || [] });
      return L.berechneLohnMonat(quelle.lohnMonatArgumente({ einsaetze: einsaetzeP, sd: s, konfig: kf, ist: q.ist, monat, statusMap: karte, kategorienJeMaFuer: kat, befund, sonderfaelle: q.sonderfaelle, azkAuszahlungFuer: azk, ausgleichFuer })).rows || []; });
    await atem(); const vorher = rows(liste, { ...sd }); await atem(); return { vorher, nachher: mitPausen(regel && regel.pausenregel, () => rows(neu || liste, { ...sd, ...(regel || {}) }, true)) };
  };
  // les Schichten avec d'autres heures que le plan, de tous les mois : calculées seulement si la feuille les demande (stunden1224). Un magasin pas lu est déjà sorti plus haut (RECHNEN) : ici, absent veut dire « encore aucun décompte »
  const magazine = { anwesen: anwesen ?? null, ist, durchfuehrung, antraege, conf: conf2, zusatz: zeitbefunde || {} };
  D.stunden = async () => { const { stundenFaelle } = await import("../stunden1224/faelle.js"); return inRuhe(stundenFaelle({ weeks, magazine, einsaetze, befund, sd, abschluss, mitSatz: D.jePerson })); };
  D.ungesehen = async (rolle) => { const { ungeseheneGruppen } = await import("../stunden1224/faelle.js"); return inRuhe(ungeseheneGruppen({ weeks, magazine, rolle })); };
  return ohneBetraege(D);   // sans « Beträge je Person », aucun montant ne sort d'ici
}

// N6 24.12 (Auftrag des Chefs : lesen statt « nicht gelesen ») : ist eine Quelle gefallen, holt die Kette sie einmal selbst nach. Ein verweigertes Recht wird nicht noch einmal gefragt.
const QUELLEN = [...RECHNEN, "state:lohnfreigabe", "state:lohnexporte", "state:lohn", "state:sonstige_antraege", "state:fuelreq", "state:fuhrpark", "state:lohnabzug_fuhrpark", "state:lohnpfaendung"];
const gefallen = () => QUELLEN.some((k) => { const f = leseFehlerFuer(k); return !!f && f.abgelehnt !== true && f.status !== 403; });
export async function lohnKetteLesen(o = {}, { nachholen = gefallenesNeuLesen } = {}) {
  const D = await einmalLesen(o); if (!D.darf || !(gefallen() || D.planFehlt || D.planFrueher)) return D;
  await nachholen(); return einmalLesen(o);
}
