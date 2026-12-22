// ============================================================
//  EINSTELLEN EINFACH 1222 — LE BRANCHEMENT du catalogue réel (plan1222/regler/index.js) sur l'écran : app.reglerPorten.
//  LIRE : ce que la ville a déjà lu (app._q) ; les lectures de plus (Träger, objectifs de profil, Abläufe…) seulement quand la
//  personne ouvre un réglage (oeffnen). ÉCRIRE : reglerUebernehmen / reglerZurueck, donc les fonctions et les droits de l'app.
//  Ce que le catalogue ne sait pas calculer, il le dit (« Wirkung nicht berechenbar ») ; l'écran n'ajoute aucun chiffre.
//  L'historique vient des journaux de l'app (reglerVerlauf) ; pas lus : les gestes de cette visite, et la lacune est dite.
// ============================================================

export const EXTRA_MS = 5 * 60 * 1000;
export const HALTEN_MS = 2 * 60 * 1000;
const EXTRA = ["traeger", "profilziel", "stufe5", "pult", "dossier"];
const gelesen = (q) => Object.fromEntries(Object.entries(q || {}).filter(([, v]) => v != null));

/** `R` : le module du catalogue ; `neuLaden(quellen)` : la ville reprend ces lectures ; `geaendert()` : redessiner. */
export function portenBauen(app, R, { neuLaden = null, geaendert = () => {}, jetzt = () => Date.now() } = {}) {
  let extra = {}, extraAm = 0, laedt = null, kat = null, katQ = null, katE = null, katS = null, eigene = [], frisch = false, haende = [], gesehen = null, journale = new Set();
  const kontext = () => ({ profil: app._profil || app.profil || null, heute: app._heute || "" });
  const quellen = () => ({ ...extra, ...gelesen(app._q) });
  // Une lecture de la ville partie AVANT l'enregistrement peut finir APRÈS et remettre l'ancienne valeur à côté de « Übernommen » :
  // pendant deux minutes, si le réglage est revenu exactement à sa valeur d'avant, les lectures d'après l'enregistrement restent.
  const wertVon = (q, id) => { const r = R.reglerNach(R.reglerKatalog({ quellen: { bekannt: [], ...extra, ...gelesen(q) }, ...kontext(), stand: app.stunde || null }), id); return r && !r.heute.nichtGelesen ? JSON.stringify(r.heute.wert ?? null) : undefined; };
  const halten = () => {
    if (!haende.length || !app._q || gesehen === app._q) return;
    haende = haende.filter((h) => jetzt() <= h.bis); let neu = app._q;
    for (const h of haende) if (wertVon(neu, h.id) === h.alt) neu = { ...neu, ...h.werte };
    const veraltet = neu !== app._q; app._q = gesehen = neu;
    if (veraltet && neuLaden) Promise.resolve().then(() => neuLaden({ ...app._q })).catch(() => {});
  };
  const katalog = () => {
    halten();
    if (!app._q) return { regler: [], nichtGelesen: [] };
    const stand = app.stunde || null;
    if (!kat || katQ !== app._q || katE !== extra || katS !== stand) { kat = R.reglerKatalog({ quellen: { bekannt: [], ...quellen() }, ...kontext(), stand }); katQ = app._q; katE = extra; katS = stand; }
    return kat;
  };
  const basis = () => ({ ...kontext(), quellen: quellen(), stand: app.stunde || null });
  const merken = (r, id) => {   // les lectures d'après l'enregistrement : l'écran et la ville montrent la même valeur
    if (!r || !r.quellen) return r;
    const neu = Object.entries(gelesen(r.quellen)), stadt = app._q || {}, alt = r.ok ? wertVon(stadt, id) : undefined;
    extra = { ...extra, ...Object.fromEntries(neu.filter(([n]) => !(n in stadt))) }; app._q = { ...stadt, ...Object.fromEntries(neu.filter(([n]) => n in stadt)) }; frisch = true;
    haende = haende.filter((h) => h.id !== id); gesehen = app._q;
    if (alt !== undefined && alt !== wertVon(app._q, id)) haende.push({ id, alt, bis: jetzt() + HALTEN_MS, werte: Object.fromEntries(neu.filter(([n]) => n in stadt)) });
    return r;
  };
  return {
    katalog, stand: () => app.stunde || null,
    wirkung: (regler, wert) => (R.reglerProben || R.reglerWirkung)(regler, wert, basis()),
    nach: (id) => (app._q ? R.reglerNach(katalog(), id) : null),
    fuer: (ort, hoechstens) => (app._q ? R.reglerFuer(katalog(), ort, { hoechstens }) : { zuerst: [], mehr: [] }),
    /** La personne ouvre un réglage : lire ce que la ville ne lit pas ; au plus une fois par 5 minutes. */
    oeffnen() {
      if (laedt || !app._q || (extraAm && jetzt() - extraAm < EXTRA_MS)) return laedt || Promise.resolve();
      const da = gelesen(app._q);
      laedt = R.reglerLesen({ ...kontext(), quellen: { ...da }, nur: EXTRA })
        .then((q) => { extra = { ...extra, ...Object.fromEntries([...EXTRA, "bekannt", "stufe5An", "bedingungSollAn"].map((n) => [n, q[n]])) }; extraAm = jetzt(); }, () => { extraAm = jetzt(); })
        .finally(() => { laedt = null; geaendert(); });
      return laedt;
    },
    async uebernehmen(regler, wert, { grund } = {}) {
      const r = merken(await R.reglerUebernehmen(regler, wert, { ...basis(), grund }), regler.id);
      if (r && r.ok) { journale.add(regler.art === "vertretung" || regler.art === "verteilung" ? "katalog" : "dossier"); eigene = [{ id: regler.id, am: r.beleg && r.beleg.am, wer: "du", name: regler.name, vorherText: (r.beleg && r.beleg.vorherText) || regler.heute.text, nachherText: (r.beleg && r.beleg.nachherText) || "", wirkung: null, beleg: r.beleg && r.beleg.moeglich !== false ? r.beleg : null }, ...eigene]; }
      return r;
    },
    async zurueck(beleg) {
      const r = merken(await R.reglerZurueck(beleg, basis()), beleg && beleg.id);
      if (r && r.ok) { journale.add("dossier").add("katalog"); eigene = eigene.filter((x) => x.beleg !== beleg); }
      return r;
    },
    ziele: () => (app.stunde ? R.zieleListe({ stand: app.stunde }) : []),
    wege: (zielId) => R.wegeZumZiel(zielId, { ...basis(), katalog: katalog() }),
    /** Les décisions déjà prises ; si leur journal n'est pas lu, au moins celles de cette visite. */
    verlauf() {
      const l = R.reglerVerlauf({ quellen: quellen(), katalog: katalog() }), da = new Set(l.map((x) => x.id));
      return extra.dossier ? l : [...eigene.filter((x) => !da.has(x.id)), ...l];
    },
    verlaufLuecke: () => (extra.dossier ? "Wer zuständig ist und wie viel der Zwilling auf einmal macht: Diese Änderungen zeichnet die App hier nicht auf." : "Frühere Änderungen sind gerade nicht gelesen."),
    /** Après un geste : relire seulement les journaux touchés, puis la ville reprend le tout. */
    async neu() {
      const nur = [...journale], da = frisch; journale = new Set(); frisch = false;
      if (nur.length) {
        const q = await R.reglerLesen({ ...kontext(), quellen: gelesen(app._q), nur }).catch(() => null);
        if (q && q.dossier) extra = { ...extra, dossier: q.dossier };
        if (q && nur.includes("katalog") && q.katalog) app._q = { ...app._q, katalog: q.katalog };
      }
      if (neuLaden && da) await neuLaden({ ...app._q });
    },
  };
}
