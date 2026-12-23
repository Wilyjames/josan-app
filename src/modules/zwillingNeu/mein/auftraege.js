// ZWILLING NACH PLANSPIEL 1223 · Z1-MEIN — les ordres du Zwilling : groupés par sujet, et ce qui a été fait aujourd'hui. PUR.
// Le serveur (zwilling_auftraege_lesen) rend au plus 200 ordres, les plus récents, pour TOUT le bureau : à 200, le nombre est un minimum
// (« mindestens »), jamais un total ; et rien ici ne dit qu'un ordre a été fait « pour » une personne : cela, seul le serveur peut le filtrer.
export const LESE_GRENZE = 200;
export const OFFEN = Object.freeze(["vorschlag", "wartet_ja", "einspruch_frist"]);
const L = (x) => (Array.isArray(x) ? x : []);
const teile = (iso) => {
  const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return null;
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map((p) => [p.type, p.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, um: `${t.hour}:${t.minute}` };
};

/**
 * Un groupe par sujet ET par état : un Ja ne vaut jamais pour un ordre qui n'en attend pas.
 * `sammel` : le geste commun est permis seulement si chaque ordre attend un Ja et si le geste sait se défaire ; sinon la liste s'ouvre.
 * @returns {{ gruppen, mindestens } | null} null : nicht gelesen
 */
export function auftraegeGruppieren(liste, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  const m = new Map();
  for (const a of liste) {
    if (!a || !OFFEN.includes(a.status)) continue;
    const k = `${a.status}:${a.geste}`, g = gesteVon(a.geste);
    if (!m.has(k)) m.set(k, { id: k, status: a.status, thema: (g && g.text) || "Vorschlag ohne Beschreibung", sammel: a.status === "wartet_ja" && !!(g && g.ausfuehren && g.rueckgaengig), auftraege: [] });
    m.get(k).auftraege.push(a);
  }
  // ce qui part seul d'abord (la fin du délai la plus proche), puis ce qui attend un Ja, puis les simples propositions ; le plus grand groupe avant
  const rang = { einspruch_frist: 0, wartet_ja: 1, vorschlag: 2 };
  const gruppen = [...m.values()].map((g) => ({ ...g, anzahl: g.auftraege.length, bis: g.status === "einspruch_frist" ? g.auftraege.map((a) => a.einspruch_bis).filter(Boolean).sort()[0] || null : null }))
    .sort((a, b) => rang[a.status] - rang[b.status] || String(a.bis || "").localeCompare(String(b.bis || "")) || b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de"));
  return { gruppen, mindestens: liste.length >= LESE_GRENZE };
}

/** Ce qui a été exécuté aujourd'hui (jour de Berlin), le plus récent d'abord. null : nicht gelesen. */
export function getanHeute(liste, heute, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((a) => a && a.status === "ausgefuehrt").map((a) => ({ a, t: teile(a.ausgefuehrt_am) })).filter((x) => x.t && x.t.tag === heute)
    .sort((x, y) => String(y.a.ausgefuehrt_am).localeCompare(String(x.a.ausgefuehrt_am)))
    .map(({ a, t }) => { const g = gesteVon(a.geste); return { id: a.id, um: t.um, was: (g && g.text) || "Schritt ohne Beschreibung", wo: "", rueck: !!(g && g.rueckgaengig), auftrag: a }; });
}

/** Le geste commun, un ordre après l'autre ; s'arrête au premier échec et dit exactement où il en est. */
export async function gruppeAusfuehren(gruppe, ja) {
  const alle = L(gruppe && gruppe.auftraege); let fertig = 0;
  if (!gruppe || !gruppe.sammel) return { fertig, offen: alle.length, gestoppt: true };
  for (const a of alle) {
    let r; try { r = await ja(a); } catch { r = null; }
    if (!r || !r.lief) return { fertig, offen: alle.length - fertig, gestoppt: true };
    fertig += 1;
  }
  return { fertig, offen: 0, gestoppt: false };
}
