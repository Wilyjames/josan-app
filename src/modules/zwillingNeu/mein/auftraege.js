// ZWILLING NACH PLANSPIEL 1223 · Z1-MEIN — les ordres du Zwilling : groupés par sujet, un geste par groupe, et ce qui a été fait aujourd'hui. PUR.
// Deux sources, une seule forme : la lecture unique de Z5 (server/schirm.js, « mein » : vrais nombres, profils, tous les ids) ; tant qu'elle n'est pas
// posée, zwilling_auftraege_lesen : 200 ordres au plus, sans profil ; à 200, le nombre est un minimum (« mindestens »), jamais un total.
export const LESE_GRENZE = 200;
export const OFFEN = Object.freeze(["vorschlag", "wartet_ja", "einspruch_frist"]);
const L = (x) => (Array.isArray(x) ? x : []);
const teile = (iso) => {
  const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return null;
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map((p) => [p.type, p.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, um: `${t.hour}:${t.minute}` };
};

/** Le geste commun d'un groupe. « ja » seulement si chaque ordre attend un Ja et si le geste sait se défaire ; sinon la liste s'ouvre, un par un. */
const sammelVon = (status, g) => (status === "vorschlag" ? "nein" : status === "einspruch_frist" ? "stopp" : status === "wartet_ja" && g && g.ausfuehren && g.rueckgaengig ? "ja" : null);
const gruppe = (geste, status, gesteVon) => { const g = gesteVon(geste); return { id: `${status}:${geste}`, geste, status, thema: (g && g.text) || "Vorschlag ohne Beschreibung", sammel: sammelVon(status, g), bis: null, meins: true }; };
// ce qui part seul d'abord (la fin du délai la plus proche), puis ce qui attend un Ja, puis les simples propositions ; le plus grand groupe avant
const RANG = { einspruch_frist: 0, wartet_ja: 1, faellig: 2, fehler: 3, vorschlag: 4 };
const reihen = (l) => l.sort((a, b) => RANG[a.status] - RANG[b.status] || String(a.bis || "").localeCompare(String(b.bis || "")) || b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de"));

/** Un groupe par sujet ET par état : un Ja ne vaut jamais pour un ordre qui n'en attend pas. → { gruppen, mindestens } | null : nicht gelesen */
export function auftraegeGruppieren(liste, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  const m = new Map();
  for (const a of liste) {
    if (!a || !OFFEN.includes(a.status)) continue;
    const k = `${a.status}:${a.geste}`; if (!m.has(k)) m.set(k, { ...gruppe(a.geste, a.status, gesteVon), auftraege: [] });
    m.get(k).auftraege.push(a);
  }
  const mindestens = liste.length >= LESE_GRENZE;
  return { mindestens, gruppen: reihen([...m.values()].map((g) => ({ ...g, anzahl: g.auftraege.length, ids: g.auftraege.map((a) => a.id), bis: g.status === "einspruch_frist" ? g.auftraege.map((a) => a.einspruch_bis).filter(Boolean).sort()[0] || null : null }))) };
}
/** La même forme depuis la lecture de Z5. `auftraege` null : la liste d'un groupe se lit quand on l'ouvre. `meins` : un des Abläufe du groupe est au métier de cette personne. */
export function gruppenAusServer(teil, gesteVon = () => null, { profil = null, leitung = false } = {}) {
  if (!teil || !Array.isArray(teil.gruppen)) return null;
  return { mindestens: false, gruppen: reihen(teil.gruppen.filter((g) => g && g.status in RANG).map((g) => ({ ...gruppe(g.geste, g.status, gesteVon), anzahl: g.anzahl, ids: L(g.ids), auftraege: null, bis: g.status === "einspruch_frist" ? g.einspruch_bis || null : null,
    meins: leitung || L(g.ablaeufe).some((a) => L(a && a.profile).includes(profil)) }))) };
}

/** Ce qui a été exécuté aujourd'hui (jour de Berlin), le plus récent d'abord. null : nicht gelesen. */
export function getanHeute(liste, heute, gesteVon = () => null) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((a) => a && a.status === "ausgefuehrt").map((a) => ({ a, t: teile(a.ausgefuehrt_am) })).filter((x) => x.t && x.t.tag === heute)
    .sort((x, y) => String(y.a.ausgefuehrt_am).localeCompare(String(x.a.ausgefuehrt_am)))
    .map(({ a, t }) => { const g = gesteVon(a.geste); return { id: a.id, um: t.um, was: (g && g.text) || "Schritt ohne Beschreibung", rueck: !!(g && g.rueckgaengig), auftrag: a }; });
}
/** Avec Z5 : ce qui touche cette personne, puis le reste du bureau, chacun avec son vrai nombre. → { zeilen, andere, mehr } ; mehr = faits aujourd'hui mais pas dans les 50 lus */
export function getanAusServer(teil, heute, gesteVon, { profil = null, leitung = false } = {}) {
  const alle = teil ? getanHeute(teil.zeilen, heute, gesteVon) : null; if (!alle) return null;
  const mein = (x) => leitung || (typeof x.auftrag.fuer_dich === "boolean" ? x.auftrag.fuer_dich : L(x.auftrag.profile).includes(profil));   // fuer_dich : le serveur (20261223207000) connaît tous ses profils
  return { zeilen: alle.filter(mein), andere: alle.filter((x) => !mein(x)), mehr: Math.max(0, (teil.anzahl || 0) - alle.length) };
}

/** Un geste pour plusieurs ordres : par petits paquets, s'arrête au premier échec et dit exactement où il en est. `weiter(fertig)` : l'avancement. */
export async function fuerAlle(liste, f, { gleichzeitig = 1, weiter = null } = {}) {
  const alle = L(liste); let fertig = 0;
  for (let i = 0; i < alle.length; i += gleichzeitig) {
    const r = await Promise.all(alle.slice(i, i + gleichzeitig).map(async (x) => { try { const y = await f(x); return !!(y && y.lief); } catch { return false; } }));
    fertig += r.filter(Boolean).length; if (weiter) weiter(fertig);
    if (r.includes(false)) return { fertig, offen: alle.length - fertig, gestoppt: true };
  }
  return { fertig, offen: 0, gestoppt: false };
}
