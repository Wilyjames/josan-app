// 25.12.2026 (A6) — was lohn.js über die Person wissen muss : der Lohn-Monat, wie ihn der Schirm rechnet (kette1223/lesen.js), 60 Sekunden gehalten. Nur lesen. Ohne « Beträge je Person » : null.
import { berlinTag } from "../../lib/dates.js";
const HALTEN = 60000; let gemerkt = null;
export async function lohnStand(profil, monat = null) {
  const k = `${profil}|${monat || ""}`; if (gemerkt && gemerkt.k === k && Date.now() - gemerkt.am < HALTEN) return gemerkt.p;
  const p = (async () => {
    const [{ lohnKetteLesen }, { istFreigegeben }, { lohnZeileFreigabeId }] = await Promise.all([import("../lohn/kette1223/lesen.js"), import("../lohn/repository.js"), import("../lohn/lohnGruppeMaId.js")]), D = await lohnKetteLesen({ profil, monat }); if (!D || D.darf === false || !D.jePerson || D.planFehlt) return null;
    return { ...D, heute: berlinTag(new Date()), istFrei: (A) => !!D.freigaben && istFreigegeben(D.freigaben, D.monat, lohnZeileFreigabeId(D.sd, A.name, A), A) };
  })();
  gemerkt = { k, am: Date.now(), p }; p.then((x) => { if (!x) gemerkt = null; }, () => { gemerkt = null; }); return p;
}
export const lohnStandVergessen = () => { gemerkt = null; };
const naechster = (m) => { const [j, x] = m.split("-").map(Number); return x === 12 ? `${j + 1}-01` : `${j}-${String(x + 1).padStart(2, "0")}`; };
/** Der neue Satz oder die neue Regel in echt gerechnet, vom Monat seines Tages an bis heute (höchstens vier ; ohne Tag : ab dem Lohn-Monat, an dem gerade gearbeitet wird). */
export async function satzLaeufe(D, { kondition = null, regel = null, konfig = null, azk = null, ab = "" }) {
  if (!D || !D.probe) return null; let m = /^\d{4}-\d{2}/.test(ab) ? ab.slice(0, 7) : D.monat; if (kondition) { const { konditionFehler } = await import("../lohn/konditionen.js"); if (konditionFehler(kondition)) return null; }
  const jetzt = berlinTag(new Date()).slice(0, 7), ende = D.monat > jetzt ? D.monat : jetzt, monate = [m]; while (m < ende && monate.length < 24) { m = naechster(m); monate.push(m); } const aus = [], neu = kondition ? [...(D.konditionen || []).filter((k) => !(k && !k.zurueckgenommen && k.mitarbeiterId === kondition.mitarbeiterId && k.art === kondition.art && k.schluessel === kondition.schluessel && k.gueltigAb === kondition.gueltigAb)), { ...kondition, id: "probe" }] : null;
  const zu = (x) => !!(D.abschluss && D.abschluss[x] && D.abschluss[x].status === "geschlossen"); for (const x of monate.filter((y) => !zu(y)).slice(-4)) aus.push({ monat: x, ...(await D.probe({ monat: x, konditionen: neu, regel, konfig, azk })) });
  return aus;
}
