// ============================================================
//  JUMEAU-3 (25.12.2026) — SECHS SCHRITTE IM MATERIAL BEKOMMEN IHREN RÜCKWEG.
//  Verbrauch zurücknehmen, « nicht erhalten » zurücknehmen, nachträglichen Verlust stornieren, Verlustmeldung entscheiden, Baustellen-QR erzeugen und entziehen :
//  ces portes marquent une ligne (elles n'effacent rien) mais rien ne savait enlever la marque. Ici, une porte par geste.
//  `am` : l'heure exacte de la marque posée par CE pas. Une autre heure = quelqu'un d'autre a agi depuis : rien n'est écrit.
//  Même magasin, même file sérielle, même garde que repository.js (cité par numéro de ligne, donc fichier à part). Sans clé : rien
//  ne l'appelle hors « Rückgängig ».
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { clean, uid } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { bsQrSchluessel } from "./baustellenQrLogik.js";

const KV = "state:material";   // = repository.js#MATERIAL_KEY
const arr = (x) => (Array.isArray(x) ? x : []), zahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
export const GEAENDERT = "Inzwischen geändert: nichts zurückgenommen.";
const ohne = (o, felder) => Object.fromEntries(Object.entries(o).filter(([k]) => !felder.includes(k)));
const monatVon = (t) => { const s = String(t || ""); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(0, 7); const [, mm, jj] = String(berlinDatum(t)).split("."); return `${jj}-${mm}`; };
async function monatOffen(t) { const m = monatVon(t); if (/^\d{4}-\d{2}$/.test(m) && await abschlussRepository.istGeschlossen(m)) throw zuFehler(`Monat ${m} ist geschlossen — Rückgängig nicht mehr möglich. Erst den Monatsabschluss öffnen.`); }
/** Les cloches parties avec le geste s'en vont ; le geste n'attend pas. */
const glockeWeg = (...ids) => { for (const id of ids) void Promise.resolve().then(() => notificationsRepository.zurueckziehen(id)).catch(() => {}); };

/** Écrit la ligne, l'audit et le Verlauf dans le même geste. Le nom est celui des autres portes : le balayage du Verlauf le lit. */
async function spure({ S, felder, aktion, zeile, akteur, grund, vorher, nachher, artikel }) {
  await sSet(KV, { ...S, ...felder, audit: [...arr(S.audit), { id: uid(), aktion, zielId: zeile.id, artikelId: zeile.artikelId || null, artikel,
    menge: zeile.menge, wer: clean(akteur) || null, grund: clean(grund), ts: new Date().toISOString(), vorher, nachher }] });
  await logEreignis({ domaene: "material", aktion, akteur: clean(akteur) || "Material", grund: clean(grund), ref: zeile.id,
    vorher: vorher.status, nachher: nachher.status, details: { artikelId: zeile.artikelId || null, artikel, menge: zeile.menge } });
  try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
  return { id: zeile.id };
}
const lesen = async ({ grund }) => { if (!clean(grund)) throw new Error("Grund ist Pflicht"); return (await sGet(KV, null)) || {}; };

export const materialRueckweg = seriellesRepository(KV, {
  async verbrauchWiederGueltig({ id, am, grund, akteur = "" } = {}) {
    const S = await lesen({ grund }), alt = arr(S.verbrauch).find((v) => v && v.id === id);
    if (!alt || !alt.storniert || alt.stornoTs !== am) throw new Error(GEAENDERT);
    await monatOffen(alt.schicht && alt.schicht.tag);
    const neu = ohne(alt, ["storniert", "stornoGrund", "stornoVon", "stornoTs"]);
    const r = await spure({ S, felder: { verbrauch: S.verbrauch.map((v) => (v && v.id === id ? neu : v)) },
        aktion: "material_verbrauch_wieder_gueltig", zeile: alt, akteur, grund, vorher: { status: "zurückgenommen" }, nachher: { status: "gültig" }, artikel: alt.name });
    glockeWeg(`mat-verbrauch-zurueck:${id}`); return r;
  },
  async nichtErhaltenWiederOffen({ id, am, grund, akteur = "" } = {}) {
    const S = await lesen({ grund }), l = arr(S.nichtErhalten), alt = l.find((m) => m && m.id === id);
    if (!alt || alt.zurueckgezogen !== true || alt.zurueckAm !== am) throw new Error(GEAENDERT);
    if (l.some((m) => m && m.id !== id && m.schluessel && m.schluessel === alt.schluessel && m.zurueckgezogen !== true)) throw new Error("Inzwischen gibt es dafür eine neue Meldung: nichts zurückgenommen.");
    const neu = { ...ohne(alt, ["zurueckGrund", "zurueckAm", "zurueckVon"]), zurueckgezogen: false };
    const r = await spure({ S, felder: { nichtErhalten: l.map((m) => (m && m.id === id ? neu : m)) },
        aktion: "material_nicht_erhalten_wieder_offen", zeile: alt, akteur, grund, vorher: { status: "zurückgezogen" }, nachher: { status: "offen" }, artikel: alt.artikel });
    glockeWeg(`mat-nicht-erhalten-zurueck:${alt.schluessel}`); return r;
  },
  async verlustWiederGueltig({ id, am, grund, akteur = "" } = {}) {
    const S = await lesen({ grund }), alt = arr(S.verlusteNachtraeglich).find((v) => v && v.id === id);
    if (!alt || !alt.storniert || alt.storniertTs !== am) throw new Error(GEAENDERT);
    await monatOffen(alt.ts);
    const a = arr(S.inventar).find((x) => x && x.id === alt.artikelId), rest = Math.round((zahl(a && a.bestand) - zahl(alt.menge)) * 100) / 100;
    if (!a) throw new Error("Diesen Artikel gibt es nicht mehr: nichts zurückgenommen.");
    if (rest < 0) throw new Error("Der Bestand reicht dafür nicht mehr: nichts zurückgenommen.");
    const neu = ohne(alt, ["storniert", "storniertGrund", "storniertVon", "storniertTs"]);
    return spure({ S, felder: { inventar: S.inventar.map((x) => (x && x.id === a.id ? { ...x, bestand: rest } : x)), verlusteNachtraeglich: S.verlusteNachtraeglich.map((v) => (v && v.id === id ? neu : v)) },
        aktion: "material_verlust_wieder_gueltig", zeile: alt, akteur, grund, vorher: { status: "storniert", bestand: zahl(a.bestand) }, nachher: { status: "verloren", bestand: rest }, artikel: alt.artikel });
  },
  async verlustEntscheidZurueck({ id, am, grund, akteur = "" } = {}) {
    const S = await lesen({ grund }), alle = arr(S.verlustMeldungenMaEntscheid), e = alle.find((x) => x && x.meldungId === id && x.ts === am), m = arr(S.verlustMeldungenMa).find((x) => x && x.id === id);
    if (!e || !m || alle.some((x) => x && x !== e && x.meldungId === id)) throw new Error(GEAENDERT);
    if (e.verlustId) throw new Error("Der Verlust ist schon gebucht: erst dort stornieren.");
    const r = await spure({ S, felder: { verlustMeldungenMaEntscheid: alle.filter((x) => x !== e) },
        aktion: "material_verlust_ma_wieder_offen", zeile: m, akteur, grund, vorher: { status: e.entscheid }, nachher: { status: "offen" }, artikel: m.artikel });
    glockeWeg(`mat-verlust-ma-entscheid:${id}`); return r;
  },
  /** Le QR d'Ausgabe d'une Baustelle : un retrait rend le code d'avant, un remplacement aussi (le nouveau rejoint les codes refusés). */
  async baustellenQrZurueck({ baustelle, am, art, grund, akteur = "" } = {}) {
    const S = await lesen({ grund }), alle = S.baustellenQr || {}, key = bsQrSchluessel(clean(baustelle)), j = alle[key], alt = [...arr(j && j.alt)];
    if (!j || !am || (art === "entzogen" ? j.token || j.entzogenAm !== am : !j.token || j.erzeugtAm !== am) || !alt.length) throw new Error(GEAENDERT);
    const token = alt.pop(), zeile = { id: `bsqr-${key}` };
    const neu = { ...ohne(j, ["entzogenAm", "entzogenVon"]), token, alt: art === "entzogen" ? alt : [...alt, j.token] };
    return spure({ S, felder: { baustellenQr: { ...alle, [key]: neu } }, aktion: "material_baustellen_qr_wieder_gueltig", zeile, akteur, grund, vorher: { status: art === "entzogen" ? "entzogen" : "ersetzt" }, nachher: { status: "gültig" }, artikel: `Ausgabe-QR ${j.baustelle || clean(baustelle)}` });
  },
  async baustellenQrStand(baustelle) { const j = (((await sGet(KV, null)) || {}).baustellenQr || {})[bsQrSchluessel(clean(baustelle))]; return !!(j && j.token); },
}, { nurLesen: ["baustellenQrStand"], wache: torWache("material") });
