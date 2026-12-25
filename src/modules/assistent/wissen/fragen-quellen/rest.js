// JOSAN · sources des questions qui restaient sans réponse (S1-FRAGEN, 24.12.2026) : les portes que les écrans ouvrent déjà, mêmes droits, même clé. Lecture seule ; une lecture tombée rend null.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js";

const txt = (v) => String(v == null ? "" : v).trim();
const psa = (z) => ({ maId: z.mitarbeiterId, was: z.titel, tag: z.ausgegebenTag, offen: z.offen });

export const QUELLEN = {
  /** « Unterwegs / Vor Ort / Feierabend » du téléphone, par la porte de la Präsenz-Kontrolle (droit schreiben.plan ; sans lui, null). Depuis le jour dit (aujourd'hui sinon), sans nom : la référence se construit depuis le plan. */
  async checkin(ctx, f) {
    const { statusLesenFuer } = await import("../../../antraege/checkinStatus.js"), { checkinSeit } = await import("../../../../lib/assistent/wissen/fragen/index.js"), tag = checkinSeit(f && f.zeit), l = await statusLesenFuer(ctx.drole, tag || null);
    if (!Array.isArray(l)) return null; const A = await kv("state:anwesen", {}).catch(() => null);
    /* Z0 25.12 : die Anwesenheit auf dem Plan (Teamleiter, Einsatzleitung, ältere App) gehört dazu ; ohne sie hieß es « 0 von 13 vor Ort », obwohl 11 gemeldet waren. `platz` = Woche_Block_Tag_Platz. */
    const dazu = A && typeof A === "object" ? Object.entries(A).map(([platz, w]) => [platz, typeof w === "string" ? { st: w } : w]).filter(([, w]) => w && w.st && (!tag || !w.ts || String(w.ts).slice(0, 10) >= tag)).map(([platz, w]) => ({ ref: "", platz, name: txt(w.name), st: txt(w.st), am: txt(w.ts) })) : [];
    return [...l.filter((c) => c && c.ref).map((c) => ({ ref: String(c.ref), unterwegs: txt(c.unterwegsAm), vorOrt: txt(c.vorOrtAm), feierabend: txt(c.feierabendAm) })), ...dazu];
  },
  /** Les remises de PSA, sans celles qui sont annulées. Clé psa:ausgabe_signatur_1130 éteinte : l'écran ne les montre pas, Josan non plus. */
  async psaAusgaben() {
    const P = await import("../../../verwaltung/psaAusgabe.js"); if (!P.psaAusgabeAn()) return { an: false, liste: [] };
    const l = await P.ausgabenLesen({ limit: 1000 }); return Array.isArray(l) ? { an: true, voll: l.length < 1000, liste: l.filter((z) => z && !z.storniert_am).map((z) => psa(P.ausgabeZeile(z))) } : null;
  },
  /** Les envois de LN par e-mail (écran « LN-Versand ») : quand, combien, avec quel résultat. Ni adresse, ni texte. */
  async lnVersand() {
    const V = await import("../../../projekte/lnVersand/lnVersandDaten.js"); if (!V.lnMailAn()) return { an: false, liste: [] };
    const d = await V.lnMailLaden(); if (!d || !Array.isArray(d.versand)) return null;
    const je = new Map(); for (const v of d.versandLn || []) { if (!je.has(v.versand_id)) je.set(v.versand_id, []); je.get(v.versand_id).push(txt(v.nummer)); }
    return { an: true, liste: d.versand.map((v) => ({ status: txt(v.status), am: txt(v.gesendet_am || v.angelegt_am), von: txt(v.periode_von), bis: txt(v.periode_bis), nummern: (je.get(v.id) || []).filter(Boolean), ln: (je.get(v.id) || []).length })) };
  },
  /** Les bulletins déposés (écran Lohn) : à qui, quel mois, quand. Ni fichier, ni montant. */
  async lohnAbgelegt() {
    const l = await kv("state:lohn", []); if (!Array.isArray(l)) return null;
    return l.filter((a) => a && !a.deletedAt).map((a) => ({ maId: txt(a.maId), name: txt(a.name), monat: txt(a.monat), ts: txt(a.ts) }));
  },
  /** Le Rechnungsausgang, classé par la règle de la maison « Finanzen » (rechnungObjekt) : le même nombre que la ville. Nom, client, échéance et état ; date et période aussi.
   *  Le montant net (`netto`) ne sort que pour les profils qui voient déjà Marge et Umsatz (betraegeSicht), sinon null. Un Zahlungseingang daté au LN-Management vaut « bezahlt », comme au Rechnungskreis (rechnungKreis1213.js). */
  async rechnungen(ctx) {
    const [{ JE_FINANZEN_1220 }, { rechnungObjekt }, { isoTag }, { berlinTag }, { betraegeSicht }, { rechnungBezahltAn, bezahltNachNr, nrSchluessel }, { RECHNUNG_ZUORDNUNG_KEY }] = await Promise.all([import("../../../planspiel1215/host/innenFinanzenLesen1220.js"), import("../../../planspiel1215/lesen/innen/modell1222/domaenen/finanzen.js"), import("../../../planspiel1215/lesen/innen/modell1222/domaenen/_w3.js"), import("../../../../lib/dates.js"),
      import("../../../planspiel1215/host/wirtschaftGeld1222.js"), import("../../../ln/rechnungBezahlt.js"), import("../../../ln/rechnungRepository.js")]);
    const R = await JE_FINANZEN_1220.rechnreg(); if (!R || !Array.isArray(R.rows)) return null;
    const Z = rechnungBezahltAn() ? await kv(RECHNUNG_ZUORDNUNG_KEY, {}) : {}; if (!Z) return null;
    const k = { tag: berlinTag(new Date()), bau: () => null, geste: () => null }, gesehen = new Set(), aus = [], bezahlt = bezahltNachNr(Z), darf = betraegeSicht(ctx && ctx.drole).darf, betrag = (n) => (darf && n != null && txt(n) !== "" && Number.isFinite(Number(n)) ? Number(n) : null);
    for (const r of R.rows) {
      const nr = txt(r.nr); if (!nr || gesehen.has(nr)) continue; gesehen.add(nr); const o = rechnungObjekt(k, r), am = o.stufe === "abgeschlossen" ? "" : bezahlt.get(nrSchluessel(nr)) || "";
      aus.push({ nr, name: o.name, stufe: am ? "bezahlt" : o.stufe, kunde: txt(r.kunde), baustelle: txt(r.baustelle), faellig: isoTag(r.faellig) || "", unklar: !am && o.zustand === "ohne", gestellt: isoTag(r.datum) || "", von: isoTag(r.von) || "", bis: isoTag(r.bis) || isoTag(r.von) || "", bezahltAm: am, teil: !am && Number(r.eingB) > 0 && (o.stufe === "offen" || o.stufe === "ueberfaellig"), netto: betrag(r.netto) });
    }
    return aus;
  },
  /** « Noch bei mir » de son écran Material (material/logic.js) : ce qui est à SON nom, rien d'un autre. */
  async maMaterial(ctx) {
    const [{ materialRepository }, { meinMaterialOhneUnterwegs }] = await Promise.all([import("../../../material/repository.js"), import("../../../material/logic.js")]);
    const d = await materialRepository.uebersicht(), id = txt(ctx.person && ctx.person.maId), name = txt(ctx.person && ctx.person.name);
    if (!name || !d || !Array.isArray(d.inventar) || !Array.isArray(d.bewegungen) || leseFehlerFuer("state:material") || !frischGelesen("state:material")) return null;
    const frist = (m) => txt((([...d.bewegungen].reverse().find((b) => b.typ === "ausgabe" && b.artikelId === m.artikelId && (txt(b.baustelle) || "—") === m.baustelle && b.rueckgabeBis && txt(b.empfaenger).toLowerCase() === name.toLowerCase())) || {}).rueckgabeBis);
    return meinMaterialOhneUnterwegs(d.inventar, d.bewegungen, name, id).map((m) => ({ name: txt(m.name), menge: m.menge, einheit: txt(m.einheit), baustelle: m.baustelle === "—" ? "" : m.baustelle, frist: frist(m) }));
  },
  /** Les numéros que ses écrans composent : la Geschäftsführung (Notfall) et le Sakra d'une Schicht à lui. Le Verzeichnis lui-même ne sort pas : seulement une question par nom de Sakra. */
  async maNummern() {
    const [sd, { maByName }] = await Promise.all([kv("app:stammdaten", null), import("../../../../lib/lohn.js")]); if (!sd || typeof sd !== "object") return null;
    return { chef: txt(sd.chefTel), sakraTel: (name) => txt((maByName(sd, name) || {}).tel) };
  },
  async maPsa(ctx) {
    const P = await import("../../../verwaltung/psaAusgabe.js"), id = txt(ctx.person && ctx.person.maId); if (!id) return null; if (!P.psaAusgabeAn()) return { an: false, liste: [] };
    const l = await P.ausgabenLesen(); return Array.isArray(l) ? { an: true, liste: [...P.meineOffenenAusgaben(l, id), ...P.meineErledigtenAusgaben(l, id)].map(psa) } : null;
  },
};
