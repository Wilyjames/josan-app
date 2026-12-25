// ============================================================
//  ZIEL → PLAN · LES LITS DU MÊME « JA » (ZWILLING-SMART-4, T4, 24.12.2026 ; décision de COORD).
//  Avant le oui : qui a besoin d'un lit, par LA règle de la maison Unterkunft (unterkunft/ukBedarf.js, sur une copie de la semaine qui
//  porte déjà le Kasten du plan), et quelle maison proche a de la place (haeuserInDerNaehe). Rien n'est recalculé, rien n'est écrit ici.
//  Après le oui : la porte existante `unterkunftBelegen`, en silence (`still`) ; la personne l'apprend avec « Plan senden ».
//  Ce qui manque se dit : maison pas lue, pas de droit, adresse absente, aucune place à proximité. Jamais une maison « loin / inconnue ».
// ============================================================
import { ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js";
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);
const wort = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const datum = (iso) => { const [, m, t] = txt(iso).split("-"); return `${t}.${m}.`; };
const NAH = 3;   // naehe 4 = « weiter weg / unbekannt » (ukBedarf.js) : jamais proposé tout seul

const hausQuellen = async () => {
  const [{ UK_LESEN }, R] = await Promise.all([import("../assistent/voll1224/haus-unterkunft.js"), import("../unterkunft/repository.js")]);
  const [unterkuenfte, regeln, zuordnungen] = await Promise.all([UK_LESEN.unterkuenfte(), R.unterkunftRegelnRepository.lesen(), R.unterkunftZuordnungRepository.liste()]);
  return { unterkuenfte, regeln, zuordnungen };
};
const hausDarf = async (drole, schreibRechte) => (await import("../../lib/roles.js")).darfSchreiben("unterkunft", drole, schreibRechte) === true;

/** Les personnes placées maison par maison, la plus proche d'abord ; une période par maison (du premier au dernier jour de ses personnes). PUR. */
export function verteilen(personen, haeuser) {
  const rest = [...personen], aus = [];
  for (const h of haeuser) {
    if (!rest.length) break;
    const hier = rest.splice(0, Math.max(0, h.freiMin)); if (!hier.length) continue;
    aus.push({ haus: h, leute: hier.map((p) => ({ maId: p.maId, name: p.name })), zeit: { von: hier.map((p) => p.von).sort()[0], bis: hier.map((p) => p.bis).sort().at(-1) } });
  }
  return { aus, rest };
}

/**
 * L'ordre de `auftragAus` → le même, avec les lits (args.betten), une ligne pour la carte et ce qui reste ouvert.
 * @param a    ce que `auftragAus` a rendu    @param stand  l'état de l'app (semaines, noms, adresses)
 * @param mit  { drole, schreibRechte, quellen, darf, ruf } — quellen et darf injectables (essais)
 */
export async function mitBetten(a, stand, { drole = "", schreibRechte = null, quellen = hausQuellen, darf = hausDarf, ruf = null } = {}) {
  if (!a || !a.ok) return a;
  const bericht = (stand, ...s) => ({ ...a.nachJa, unterkunft: { stand, text: s.filter(Boolean).join(" ") } });   // la ligne « Unterkunft » de « Was passiert nach dem Ja? » (nachJa.js)
  const mitOffen = (...s) => ({ ...a, nachJa: s.some(Boolean) ? bericht("offen", ...s) : bericht("nichts", "Niemand braucht ein Bett"), offen: [...s.filter(Boolean), ...a.offen] });
  let q = null; try { q = await quellen(); } catch { q = null; }
  if (!q || !Array.isArray(q.unterkuenfte)) return mitOffen("Die Unterkünfte sind nicht gelesen: kein Bett wird reserviert.");
  const [{ ukBedarf, haeuserInDerNaehe }, { kastenAus }, { wocheEntpacken }, { bild }, L2, { kwVon }] = await Promise.all([import("../unterkunft/ukBedarf.js"), import("./uebernehmenTuer.js"), import("../v2/ziel/lesen/wocheEntpacken.js"),
    import("../assistent/voll1224/haus-unterkunft.js"), import("../unterkunft/logic.js"), import("../gemeinsam/modulNavigation.js")]);
  const w = wocheEntpacken(L(stand && stand.weeks).find((x) => x && x.tag === a.args.weekTag)); if (!w) return a;
  const sd = (stand && stand.sd) || {}, ids = new Map();
  for (const z of a.args.zeilen) for (const x of Object.values(z.perDay)) if (x.maId) ids.set(x.name, (ids.get(x.name) || new Set()).add(x.maId));
  const lage = ukBedarf({ kw: kwVon(new Date(w.monday)), weeks: [{ ...w, blocks: [kastenAus(a.args)] }], unterkuenfte: q.unterkuenfte, mitarbeiter: L(sd.mitarbeiter), baustellenAdr: sd.baustellenAdr || {}, regeln: q.regeln });
  const mitId = lage.personen.map((p) => ({ ...p, ids: ids.get(p.name) || new Set() })), offen = mitId.filter((p) => p.status === "offen" && p.ids.size === 1).map((p) => ({ ...p, maId: [...p.ids][0] }));
  const pruefen = mitId.filter((p) => p.status === "pruefen"), gleich = mitId.filter((p) => p.status === "offen" && p.ids.size !== 1);
  const satzPruefen = pruefen.length ? `Ob ${wort(pruefen.length, "Person", "Personen")} ein Bett ${pruefen.length === 1 ? "braucht" : "brauchen"}, ist offen: ${[...new Set(pruefen.flatMap((p) => p.fehlt))].join(", ") || "Adresse"} fehlt.` : "";
  const satzGleich = gleich.length ? "Zwei Personen tragen denselben Namen: ihr Bett trägst du bitte von Hand ein." : "";
  if (!offen.length) return mitOffen(satzPruefen, satzGleich);
  if (!(await darf(drole, schreibRechte).catch(() => false))) return mitOffen(`${wort(offen.length, "Person braucht", "Personen brauchen")} ein Bett. Dein Profil darf keine Unterkunft eintragen.`, satzPruefen);
  const tage = [...new Set(offen.flatMap((p) => p.tage))].sort(), nah = haeuserInDerNaehe({ baustelle: a.args.baustelle, adresse: offen[0].baustellenAdresse, tage, unterkuenfte: q.unterkuenfte.filter((u) => u && txt(u.name) && !u.deletedAt && !u.archiviert), zuordnungen: L(q.zuordnungen) }).filter((h) => h.naehe <= NAH && h.freiMin > 0);
  const { aus, rest } = verteilen(offen, nah), marke = ruf || `zp-${a.args.weekTag}-${Date.now().toString(36)}`;
  const betten = aus.map(({ haus, leute, zeit }, i) => ({ unterkunftId: haus.id, haus: haus.name, leute, zeit, bett: "", ruf: `${marke}-${i}`, still: true, bild: bild(q.unterkuenfte, haus.id, leute, zeit, L2), profil: drole, schreibRechte }));
  const satzRest = rest.length ? `Für ${wort(rest.length, "Person", "Personen")} ist in der Nähe kein freies Bett eingetragen.` : "";
  const ohneBett = (s) => (betten.length ? s.replace("Unterkunft, Fahrzeug und Fahrt", "Fahrzeug und Fahrt") : s);
  const satzBetten = aus.map((x) => `${x.haus.name} (${wort(x.leute.length, "Person", "Personen")}, ${datum(x.zeit.von)} bis ${datum(x.zeit.bis)})`).join(", "), rests = [satzRest, satzPruefen, satzGleich].filter(Boolean);
  return { ...a, args: betten.length ? { ...a.args, betten } : a.args,
    nachJa: bericht(!betten.length ? "offen" : rests.length ? "teil" : "macht", betten.length && rests.length ? `${satzBetten}.` : satzBetten, ...rests),
    zeilen: betten.length ? [...a.zeilen, ["Unterkunft", satzBetten]] : a.zeilen,
    offen: [satzRest, satzPruefen, satzGleich, ...a.offen.map(ohneBett)].filter(Boolean) };
}

/** Tout ce que la carte prépare avant le oui, dans l'ordre où la porte l'écrira : les lits, puis les trajets (un lit change le départ), puis le message au Team (nachJa.js). */
export const vorbereiten = async (a, stand, o = {}) => { const [{ mitFahrten }, { mitSenden }] = await Promise.all([import("./fahrten.js"), import("./nachJa.js")]); return mitSenden(await mitFahrten(await mitBetten(a, stand, o), stand, o), stand, o); };

/** Les portes de la maison, chargées au premier oui. */
export const hausBetten = async () => { const [{ ukTueren, UK_LESEN, bild }, L2] = await Promise.all([import("../assistent/voll1224/haus-unterkunft.js"), import("../unterkunft/logic.js")]);
  return { tueren: ukTueren(), sehen: async (b) => { const q = await UK_LESEN.unterkuenfte(); return q ? bild(q, b.unterkunftId, b.leute, b.zeit, L2) : null; } }; };

/** Reprendre des lits réservés, du dernier au premier. → { ok } ou { ok: false, text, bleiben } ; un lit déjà parti ne compte pas comme un échec. */
export async function bettenZurueck(ergebnisse, { tueren, von }) {
  const bleiben = [...L(ergebnisse)]; let text = "";
  while (bleiben.length) {
    const e = bleiben.at(-1); if (!L(e && e.neu).length) { bleiben.pop(); continue; }
    let r; try { r = await tueren.unterkunftBelegenZurueck({ ergebnis: e, von }); } catch (x) { r = { ok: false, refus: { text: txt(x && x.message) } }; }
    if (!(r && (r.ok || (r.refus && r.refus.code === "weg")))) { text = (r && r.refus && r.refus.text) || "Die Antwort des Servers fehlt."; break; }
    bleiben.pop();
  }
  return bleiben.length ? { ok: false, text, bleiben } : { ok: true };
}

/** Réserver toutes les maisons du plan. Tout ou rien : un refus reprend ce qui était déjà réservé. → { ok, betten } | { ok: false, text, bleiben } */
export async function bettenReservieren(betten, { tueren, sehen, von }) {
  for (const b of betten) if ((await sehen(b).catch(() => null)) !== b.bild) return { ok: false, text: "In der Unterkunft hat sich inzwischen etwas geändert.", bleiben: [] };
  const da = [];
  for (const b of betten) {
    //  la maison vient d'être relue avant le premier lit ; ce qui a bougé depuis est à nous
    let r; try { r = await tueren.unterkunftBelegen({ ...b, bild: await sehen(b), von }); } catch (x) { r = { ok: false, refus: { code: ANTWORT_FEHLT.code, text: txt(x && x.message) } }; }
    if (r && r.ok) { da.push(r); continue; }
    if (r && L(r.neu).length) da.push(r);
    const z = await bettenZurueck(da, { tueren, von });
    return { ok: false, text: (r && r.refus && r.refus.text) || "Die Antwort des Servers fehlt.", bleiben: z.ok ? [] : z.bleiben, unklar: !r || !r.refus || r.refus.code === ANTWORT_FEHLT.code };
  }
  return { ok: true, betten: da };
}
