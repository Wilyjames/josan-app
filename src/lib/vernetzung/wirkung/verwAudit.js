// ============================================================
//  VERNETZUNG V6.verw.1b (17.12.2026, B5) — DOMAINE verw : L'AUDIT-MAPPE ET LE NACHFASSEN DU QM.
//  Même clé que les Abweichungen (vernetzung:wirkung_verw_1217) ; enregistré par verw.js (registrieren), donc chargé
//  SEULEMENT sous la clé, dans le même morceau (aucun fichier de build de plus).
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen » ; « 4 = aucun » → ≤ 3) :
//    D4.audit.auditMappeVorbereiten
//      1 audit.mappeAnlegen               → audit.mappeAnlegen       ≤ 1 : kein Auditdatum im System (le déclencheur « N jours
//                                                                     avant l'échéance » attend une échéance d'audit, à créer)
//      2 audit.mappeUmfangSetzen          → audit.mappeUmfang        ≤ 1 : Zeitraum et Kunde ne sont écrits qu'avec le Umfang
//      3 audit.mappeBefundSetzen          → audit.mappeBefund        ≤ 1 : aucune source d'où reprendre un stand (stufe 4 = aucun)
//      4 audit.parcoursKorrekturZuweisen  → audit.korrekturZuweisen  ≤ 3 : la personne responsable n'est pas lue aux
//                                                                     Stammdaten (le brouillon dit « Bauleitung der Baustelle »,
//                                                                     jamais un nom) ; Rückgängig = massnahmeZurueckziehen
//      5 audit.parcoursKorrekturErledigt  → audit.korrekturErledigt  ≤ 4 : Rückgängig = korrekturMeldungZuruecknehmen (24.12)
//      6 audit.parcoursWirksamkeit        → audit.wirksamkeit        ≤ 2 : la preuve d'efficacité reste au QM
//      7 audit.mappeZurueckziehen         → audit.mappeZurueckziehen ≤ 3 : stufe 4 = aucun ; Rückgängig = wiederherstellen
//    D4.audit.qmNachfassen
//      1 audit.qmNachfassen               → qm.nachfassen            ≤ 4 : Rückgängig = nachfassenZuruecknehmen, la cloche
//                                                                     s'éteint (24.12) ; le niveau réglé reste la prudence
//  Lacunes : calculées sur ce que la Mappe PORTE (constats à la main, Gleis), sans recharger les sources de la semaine
//  (mappeQuellenLaden, trop lourd pour un passage) : un maillon « nicht gemessen » n'est jamais pris pour « fehlt ».
//  Nachfassen : la file des Tankanfragen (même lecture que la Bilanz, kraftstoffRepository.leitstand). Les Urlaubsanträge
//  restent hors de ce lot : leur file voisine la paie (AbwesenheitenView), elle vient avec V11.
// ============================================================
import { auditMappeRepository as mappen } from "../../../data/repositories/auditMappe.js";
import { nichtkonformitaetenRepository as register } from "../../audit/nichtkonformitaeten.js";
import { luecken, MAILLON_STAND } from "../../audit/auditMappe.js";
import { kettenFuerMappe, lueckeRef, korrekturFuer, korrekturZuweisen, korrekturStand, lebendeMassnahme, massnahmeVorschlag } from "../../../modules/audit/parcours.js";
import { nachfassenRepository, nachfassGlockeLaeuten } from "../../../modules/audit/nachfassenRepository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { antwortLage } from "../../antwortzeit.js";
import { berlinTag } from "../../dates.js";
import { nkRueckweg, nachfassenRueckweg } from "../../../modules/audit/rueckweg1224.js"; import { wer } from "../wer.js"; import { packen, auspacken, geschrieben } from "../../rueckweg.js";   // A1 24.12 : les retours

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function pruefen(r) { if (!r || r.refus) throw new Error((r && r.refus && (r.refus.code || r.refus)) || "refus"); return r; }

/** Les lectures d'un passage, une fois chacune (cache partagé avec verw.js : clé "nk" pour le registre). */
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const alleMappen = (cache) => einmal(cache, "mappen", async () => { const l = await mappen.liste(); return Array.isArray(l) ? l : null; });
const alleNk = (cache) => einmal(cache, "nk", async () => { const l = await register.liste(); return Array.isArray(l) ? l : null; });
const lebendeMappen = (l) => liste(l).filter((m) => m && txt(m.id) && !m.zurueckgezogen);
/** La chaîne d'une Mappe sur ce qu'elle porte : sans sources de semaine, sans liste de chantiers. */
const kettenOhneQuellen = (m, heute) => kettenFuerMappe({ mappe: m, baustellen: null, quellen: null, heute });
/** La Frist d'une correction assignée : cinq jours (D4, stufe 4). */
const FRIST_TAGE = 5;
const tagPlus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export const VERW_AUDIT_GESTEN = Object.freeze([
  { id: "audit.mappeAnlegen", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.mappeAnlegen", text: "Audit-Mappe anlegen",
    entwurf: () => ({}), deckel: 1, deckelGrund: "Kein Auditdatum im System" },
  { id: "audit.mappeUmfang", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.mappeUmfangSetzen", text: "Umfang der Audit-Mappe festlegen",
    entwurf: (c) => ({ mappe: c.mappe || null }), deckel: 1, deckelGrund: "Zeitraum und Kunde werden erst mit dem Umfang gespeichert" },
  { id: "audit.mappeBefund", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.mappeBefundSetzen", text: "Stand eines Glieds von Hand festhalten",
    entwurf: (c) => ({ mappe: c.mappe || null }), deckel: 1, deckelGrund: "Keine Quelle, aus der ein Stand übernommen werden kann" },
  { id: "audit.korrekturZuweisen", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.parcoursKorrekturZuweisen", text: "Korrektur für eine Lücke zuweisen",
    entwurf: (c) => ({ mappe: c.mappe, aNummer: c.aNummer, glied: c.glied, frist: c.frist }),
    deckel: 3, deckelGrund: "Die verantwortliche Person wird nicht aus den Stammdaten gelesen",
    ausfuehren: async (e) => {
      const m = liste(await mappen.liste()).find((x) => x && txt(x.id) === txt(e.mappe));
      if (!m || m.zurueckgezogen) throw new Error("mappe_weg");
      const l = luecken(kettenOhneQuellen(m)).find((x) => x.aNummer === e.aNummer && x.glied === e.glied && x.stand === MAILLON_STAND.FEHLT);
      if (!l) throw new Error("luecke_weg");
      const nks = await register.liste();
      const r = pruefen(await korrekturZuweisen({ register, mappe: m, luecke: l, nks: Array.isArray(nks) ? nks : null,
        text: massnahmeVorschlag(l), verantwortlich: `Bauleitung der Baustelle ${txt(l.aNummer)}`, frist: e.frist,
        ruf: `zwilling:audit.korrektur:${lueckeRef(m.id, l.aNummer, l.glied)}` }));
      if (r.unveraendert) return { nk: r.nichtkonformitaet && r.nichtkonformitaet.id, massnahmeId: null };
      return { nk: r.nichtkonformitaet ? r.nichtkonformitaet.id : null, massnahmeId: r.massnahme ? r.massnahme.id : null };
    },
    rueckgaengig: async (e, ctx, erg) => {
      if (!erg || !erg.nk || !erg.massnahmeId) throw new Error("ohne_massnahme");
      pruefen(await register.massnahmeZurueckziehen({ id: erg.nk, massnahmeId: erg.massnahmeId, grund: "Rückgängig: vom Zwilling zugewiesene Korrektur zurückgezogen" }));
    } },
  { id: "audit.korrekturErledigt", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.parcoursKorrekturErledigt", text: "Korrektur als erledigt melden (Nachweis in der Kette vorhanden)",
    entwurf: (c) => ({ nk: c.nk, massnahme: c.massnahme }),
    ausfuehren: async (e) => {
      const r = pruefen(await register.korrekturMelden({ id: e.nk, massnahmeId: e.massnahme, text: "Vom Zwilling gemeldet: Nachweis in der Kette vorhanden" }));
      const m = liste(r.nichtkonformitaet && r.nichtkonformitaet.massnahmen).find((x) => x && x.id === e.massnahme);
      return { nk: e.nk, am: (m && m.gemeldetAm) || null };
    },
    rueckgaengig: async (e, ctx, erg) => { await nkRueckweg.korrekturMeldungZuruecknehmen({ id: e.nk, massnahmeId: e.massnahme, am: geschrieben(erg, "am"), akteur: wer(ctx), grund: "Rückgängig: vom Zwilling gemeldete Korrektur ist wieder offen" }); } },
  { id: "audit.wirksamkeit", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.parcoursWirksamkeit", text: "Wirksamkeit der Korrektur festhalten",
    entwurf: (c) => ({ nk: c.nk }), deckel: 2, deckelGrund: "Der Nachweis der Wirksamkeit bleibt beim QM" },
  { id: "audit.mappeZurueckziehen", ablauf: "D4.audit.auditMappeVorbereiten", schritt: "audit.mappeZurueckziehen", text: "Audit-Mappe zurückziehen (Zeitraum vorbei, seither unverändert)",
    entwurf: (c) => ({ mappe: c.mappe, bis: c.bis }), deckel: 3, deckelGrund: "Zurückziehen geschieht nie allein",
    ausfuehren: async (e) => {
      pruefen(await mappen.zurueckziehen({ id: e.mappe, grund: `Zeitraum bis ${e.bis} vorbei, seither unverändert (Vorschlag des Zwillings)` }));
      return { mappe: e.mappe };
    },
    rueckgaengig: async (e) => { pruefen(await mappen.wiederherstellen({ id: e.mappe })); } },
  { id: "qm.nachfassen", ablauf: "D4.audit.qmNachfassen", schritt: "audit.qmNachfassen", text: "Bei einer überfälligen Tankanfrage nachfassen",
    entwurf: (c) => ({ art: "tankanfrage", refId: c.refId, werkstunden: c.werkstunden, stufe: c.stufe }),
    ausfuehren: async (e) => {
      const vor = txt(((await nachfassenRepository.regardJe(e.art)) || {})[e.refId]);
      const r = await nachfassenRepository.nachfassen({ art: e.art, refId: e.refId, werkstunden: e.werkstunden });
      const gelaeutet = await nachfassGlockeLaeuten(r);
      return { refId: e.refId, wiederholung: !!(r && r.wiederholung), gelaeutet: !!gelaeutet, am: r && !r.wiederholung ? txt(r.nachgefasstAm) || null : null,
        vorher: r && r.vorherNummer && vor ? packen({ ts: vor, nummer: r.vorherNummer }) : null };
    },
    rueckgaengig: async (e, ctx, erg) => { await nachfassenRueckweg.nachfassenZuruecknehmen({ art: e.art, refId: e.refId, am: geschrieben(erg, "am"), vorher: auspacken(erg.vorher), akteur: wer(ctx), grund: "Rückgängig: Nachfassen des Zwillings zurückgenommen" }); } },
]);

export const VERW_AUDIT_AUSLOESER = Object.freeze([
  { id: "audit.korrekturZuweisen", geste: "audit.korrekturZuweisen", async finden(cache, jetzt = new Date()) {
    const ml = await alleMappen(cache); const nks = await alleNk(cache); if (!ml || !nks) return [];
    const heute = berlinTag(jetzt); const out = [];
    for (const m of lebendeMappen(ml)) {
      for (const l of luecken(kettenOhneQuellen(m, heute))) {
        if (l.stand !== MAILLON_STAND.FEHLT) continue;
        const ref = lueckeRef(m.id, l.aNummer, l.glied);
        const nk = korrekturFuer(nks, ref);
        if (nk && (nk.abschluss || lebendeMassnahme(nk))) continue;
        out.push({ schluessel: `audit.korrekturZuweisen:${ref}`, ctx: { mappe: m.id, aNummer: l.aNummer, glied: l.glied, frist: tagPlus(heute, FRIST_TAGE) } });
      }
    }
    return out;
  } },
  { id: "audit.korrekturErledigt", geste: "audit.korrekturErledigt", async finden(cache, jetzt = new Date()) {
    const ml = await alleMappen(cache); const nks = await alleNk(cache); if (!ml || !nks) return [];
    const heute = berlinTag(jetzt); const out = [];
    for (const m of lebendeMappen(ml)) {
      for (const k of kettenOhneQuellen(m, heute)) {
        for (const g of liste(k && k.glieder)) {
          if (g.stand !== MAILLON_STAND.DA) continue;
          const nk = korrekturFuer(nks, lueckeRef(m.id, k.aNummer, g.code));
          if (!nk || korrekturStand(nk).code !== "offen") continue;
          const mm = lebendeMassnahme(nk); if (!mm || mm.gemeldetAm) continue;
          out.push({ schluessel: `audit.korrekturErledigt:${nk.id}:${mm.id}`, ctx: { nk: nk.id, massnahme: mm.id } });
        }
      }
    }
    return out;
  } },
  { id: "audit.wirksamkeit", geste: "audit.wirksamkeit", async finden(cache) {
    const nks = await alleNk(cache); if (!nks) return [];
    return nks.filter((n) => istAuditKorrektur(n) && korrekturStand(n).code === "erledigt")
      .map((n) => ({ schluessel: `audit.wirksamkeit:${n.id}`, ctx: { nk: n.id } }));
  } },
  { id: "audit.mappeZurueckziehen", geste: "audit.mappeZurueckziehen", async finden(cache, jetzt = new Date()) {
    const ml = await alleMappen(cache); if (!ml) return [];
    const heute = berlinTag(jetzt);
    return lebendeMappen(ml).map((m) => {
      const bis = txt(m.auswahl && m.auswahl.zeitraum && m.auswahl.zeitraum.bis).slice(0, 10);
      const zuletzt = liste(m.versionen).reduce((a, v) => (txt(v && v.am) > a ? txt(v.am) : a), "");
      return { m, bis, zuletzt };
    }).filter(({ bis, zuletzt }) => /^\d{4}-\d{2}-\d{2}$/.test(bis) && bis < heute && (!zuletzt || berlinTag(new Date(zuletzt)) <= bis))
      .map(({ m, bis }) => ({ schluessel: `audit.mappeZurueckziehen:${m.id}:${bis}`, ctx: { mappe: m.id, bis } }));
  } },
  { id: "qm.nachfassen", geste: "qm.nachfassen", async finden(cache, jetzt = new Date()) {
    const lt = await einmal(cache, "leitstand", () => kraftstoffRepository.leitstand());
    if (!lt || !Array.isArray(lt.anfragen)) return [];
    const regards = (await einmal(cache, "regard:tankanfrage", () => nachfassenRepository.regardJe("tankanfrage"))) || {};
    const out = [];
    for (const a of lt.anfragen) {
      if (!a || a.id == null) continue;
      const regard = regards[String(a.id)] || null;
      const lage = antwortLage({ art: "tankanfrage", status: a.status, ts: a.createdAt, nachgefasstAm: regard }, { jetzt });
      if (!lage.offen || lage.wartetAuf !== "haus" || !lage.ueberfaellig) continue;
      out.push({ schluessel: `qm.nachfassen:tankanfrage:${a.id}:${lage.stufe.werkstunden}:${txt(regard)}`,
        ctx: { refId: String(a.id), werkstunden: Math.round(lage.werkstunden), stufe: lage.stufe.werkstunden } });
    }
    return out;
  } },
]);

/** Une NK née d'une lacune d'Audit-Mappe (herkunft « audit ») : sa vérification d'efficacité passe par le parcours. */
export function istAuditKorrektur(n) { return !!(n && !n.abschluss && n.herkunft && n.herkunft.art === "audit"); }
