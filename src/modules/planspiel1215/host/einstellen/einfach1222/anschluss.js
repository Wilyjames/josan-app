// ============================================================
//  EINSTELLEN EINFACH 1222 — LE BRANCHEMENT du catalogue réel (plan1222/regler/index.js) sur l'écran : app.reglerPorten.
//  LIRE : ce que la ville a déjà lu (app._q) ; les lectures de plus (Träger, objectifs de profil, Abläufe…) seulement quand la
//  personne ouvre un réglage (oeffnen). ÉCRIRE : reglerUebernehmen / reglerZurueck, donc les fonctions et les droits de l'app.
//  Ce que le catalogue ne sait pas encore calculer est dit (« Wirkung nicht berechenbar »), jamais inventé : `R` est interrogé
//  par nom (reglerWirkung, zieleListe, wegeZumZiel, reglerVerlauf) ; dès qu'il les exporte, l'écran s'en sert, sans autre geste.
// ============================================================
import { GLIED, BED_ZIEL } from "../../plan1222/regler/namen.js";
import { gleich } from "./lage.js";

export const EXTRA_MS = 5 * 60 * 1000;
const EXTRA = ["traeger", "profilziel", "stufe5", "pult"];
const OHNE = Object.freeze({ berechenbar: false, satz: "Wirkung nicht berechenbar", grund: "die Rechnung dafür ist noch nicht angeschlossen", saetze: [], faelle: null, stunden: null, andere: [] });
const gelesen = (q) => Object.fromEntries(Object.entries(q || {}).filter(([, v]) => v != null));

/** Les buts depuis l'état commun de l'heure ; un écart pas lu reste « nicht gelesen ». Le Lohn (g6) n'est jamais un but réglable ici. */
export function zieleAus(stand) {
  if (!stand) return [];
  const eins = (ort, satz, m) => ({ id: `ziel.${ort}`, ort, satz, abstandStunden: m ? m.abstandStunden : null, ...(m && m.nichtGelesen ? { nichtGelesen: m.nichtGelesen } : {}) });
  return [...(stand.glieder || []).filter((g) => g.nr > 1 && g.nr !== 6).map((g) => eins(`g${g.nr}`, GLIED[g.nr].ziel, g.messung)),
    ...(stand.bedingungen || []).filter((b) => BED_ZIEL[b.key]).map((b) => eins(`bed.${b.key}`, BED_ZIEL[b.key], b.messung))];
}

/** `R` : le module du catalogue ; `neuLaden(quellen)` : la ville reprend ces lectures ; `geaendert()` : redessiner. */
export function portenBauen(app, R, { neuLaden = null, geaendert = () => {}, jetzt = () => Date.now() } = {}) {
  let extra = {}, extraAm = 0, laedt = null, kat = null, katQ = null, katE = null, eigene = [], frisch = false;
  const kontext = () => ({ profil: app._profil || app.profil || null, heute: app._heute || "" });
  const quellen = () => ({ ...extra, ...gelesen(app._q) });
  const katalog = () => {
    if (!app._q) return { regler: [], nichtGelesen: [] };
    if (!kat || katQ !== app._q || katE !== extra) { kat = R.reglerKatalog({ quellen: { bekannt: [], ...quellen() }, profil: kontext().profil, stand: app.stunde || null }); katQ = app._q; katE = extra; }
    return kat;
  };
  const basis = () => ({ ...kontext(), quellen: quellen(), stand: app.stunde || null });
  const merken = (r) => {   // les lectures d'après l'enregistrement : l'écran et la ville montrent la même valeur
    if (!r || !r.quellen) return r;
    const neu = Object.entries(gelesen(r.quellen)), stadt = app._q || {};
    extra = { ...extra, ...Object.fromEntries(neu.filter(([n]) => !(n in stadt))) }; app._q = { ...stadt, ...Object.fromEntries(neu.filter(([n]) => n in stadt)) }; frisch = true;
    return r;
  };
  const wirkung = async (regler, wert) => (typeof R.reglerWirkung === "function" ? (await R.reglerWirkung(regler, wert, basis())) || OHNE : OHNE);
  return {
    katalog, stand: () => app.stunde || null, wirkung,
    nach: (id) => (app._q ? R.reglerNach(katalog(), id) : null),
    fuer: (ort, hoechstens) => (app._q ? R.reglerFuer(katalog(), ort, { hoechstens }) : { zuerst: [], mehr: [] }),
    /** La personne ouvre un réglage : lire ce que la ville ne lit pas ; au plus une fois par 5 minutes. */
    oeffnen() {
      if (laedt || !app._q || (extraAm && jetzt() - extraAm < EXTRA_MS)) return laedt || Promise.resolve();
      const da = gelesen(app._q);
      laedt = R.reglerLesen({ ...kontext(), quellen: { ...da }, nur: EXTRA })
        .then((q) => { extra = { ...extra, ...Object.fromEntries([...EXTRA, "bekannt", "stufe5An"].map((n) => [n, q[n]])) }; extraAm = jetzt(); }, () => { extraAm = jetzt(); })
        .finally(() => { laedt = null; geaendert(); });
      return laedt;
    },
    async uebernehmen(regler, wert, { grund } = {}) {
      const r = merken(await R.reglerUebernehmen(regler, wert, { ...basis(), grund }));
      if (r && r.ok) eigene = [{ am: r.beleg && r.beleg.am, wer: "du", name: regler.name, vorherText: (r.beleg && r.beleg.vorherText) || regler.heute.text, nachherText: (r.beleg && r.beleg.nachherText) || "", wirkung: null, beleg: r.beleg && r.beleg.moeglich !== false ? r.beleg : null }, ...eigene];
      return r;
    },
    async zurueck(beleg) {
      const r = merken(await R.reglerZurueck(beleg, basis()));
      if (r && r.ok) eigene = eigene.filter((x) => x.beleg !== beleg);
      return r;
    },
    ziele: () => (typeof R.zieleListe === "function" ? R.zieleListe({ stand: app.stunde || null, quellen: quellen() }) : zieleAus(app.stunde || null)),
    async wege(zielId) {
      const k = katalog();
      if (typeof R.wegeZumZiel === "function") return R.wegeZumZiel(zielId, { ...basis(), katalog: k });
      const ort = String(zielId).replace(/^ziel\./, ""), ziel = zieleAus(app.stunde || null).find((z) => z.id === zielId) || null;
      const l = k.regler.filter((r) => (r.wirktAuf.includes(ort) || r.orte.includes(ort)) && !r.fest && r.empfohlen && !gleich(r.empfohlen.wert, r.heute.wert)).sort((a, b) => a.rang - b.rang).slice(0, 6);
      const wege = await Promise.all(l.map(async (r) => { const w = await wirkung(r, r.empfohlen.wert); return { regler: r, wert: r.empfohlen.wert, wirkung: w, stunden: w.stunden ? w.stunden.differenz : null }; }));
      return { ziel, wege, beste: null };
    },
    verlauf: () => (typeof R.reglerVerlauf === "function" ? R.reglerVerlauf({ quellen: quellen(), katalog: katalog() }) : eigene),
    verlaufLuecke: () => (typeof R.reglerVerlauf === "function" ? "" : "Frühere Änderungen sind hier noch nicht gelesen."),
    async neu() { const q = frisch; frisch = false; if (neuLaden && q) await neuLaden({ ...app._q }); },
  };
}
