// ============================================================
//  PLANSPIEL · EINSTELLEN EINFACH 1222 — LA RÉSERVE COMMUNE (pur : ni React, ni réseau, ni horloge). Clé planspiel:plan_konzept_1222.
//  Un seul brouillon pour toute la ville : un réglage changé sur une fiche reste là quand la fiche se redessine ou qu'on en ouvre
//  une autre. Rien n'est écrit avant « Übernehmen ». Tout passe par les portes du catalogue (plan1222/regler/_vertrag.js) :
//    porten = { katalog(): { regler, nichtGelesen }, wirkung(regler, wert), uebernehmen(regler, wert, { grund }), zurueck(beleg),
//               ziele(): Ziel[], wege(zielId): Promise<Wege>, verlauf(): Eintrag[], stand(): état commun | null,
//               neu?(), nach?(id), fuer?(ort, n), oeffnen?(), verlaufLuecke?() }
//  Un effet arrivé trop tard (la valeur a changé entre-temps) est jeté. Un enregistrement refusé garde le brouillon et dit pourquoi.
// ============================================================
export const GRUND_MIN = 3, GRUND_MAX = 300;
export const TEXT = Object.freeze({ nicht: "Nicht gespeichert. Bitte noch einmal versuchen.", grund: `Bitte einen Grund angeben (${GRUND_MIN} bis ${GRUND_MAX} Zeichen).` });

export const gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const UNGERECHNET = Object.freeze({ berechenbar: false, satz: "Wirkung nicht berechenbar", grund: "", saetze: [], faelle: null, stunden: null, andere: [] });

/** Un pas « − » ou « + » dans les bornes du réglage ; sans valeur lue : on part du conseil, sinon de la borne basse. */
export function schritt(regler, wert, richtung) {
  const g = regler.grenzen || {}, st = g.schritt || 1;
  const von = typeof wert === "number" ? wert : regler.empfohlen && typeof regler.empfohlen.wert === "number" ? regler.empfohlen.wert - richtung * st : (g.min ?? 0) - richtung * st;
  let v = Math.round((von + richtung * st) * 100) / 100;
  if (g.min != null && v < g.min) v = g.min;
  if (g.max != null && v > g.max) v = g.max;
  return v;
}

/** « niemand » : le catalogue l'écrit "keine" ; une valeur vide aussi. */
export const niemand = (w) => w == null || w === "" || w === "keine";
const EINZAHL = { Tage: "Tag", Werktage: "Werktag", Stunden: "Stunde", Handgriffe: "Handgriff", Meldungen: "Meldung", "offene Fälle": "offener Fall" };

/** Une valeur en mots (jamais une clé brute, jamais un faux 0). */
export function wertText(regler, wert) {
  if (regler.heute && gleich(wert, regler.heute.wert)) return regler.heute.text;
  if (regler.empfohlen && gleich(wert, regler.empfohlen.wert)) return regler.empfohlen.text;
  const g = regler.grenzen || {};
  if (regler.art === "traeger" && Array.isArray(wert)) {   // vide = la règle de l'app reprend la main ; choisir la personne déjà en place change quand même quelque chose
    if (!wert.length) return "automatisch, nach dem Hauptprofil";
    const n = wert.map((w) => (g.optionen || []).find((o) => gleich(o.wert, w))?.text).filter(Boolean).join(", ") || "Unbekanntes Konto";
    return regler.heute && n === regler.heute.text ? `${n}, fest gewählt` : n;
  }
  if (g.optionen) { const o = g.optionen.find((x) => gleich(x.wert, wert)); if (o) return o.text; }
  const e = g.einheitText || g.einheit || "";
  if (Array.isArray(wert)) return wert.map((w) => (g.optionen || []).find((o) => gleich(o.wert, w))?.text).filter(Boolean).join(", ") || "niemand";
  if (wert && typeof wert === "object" && wert.min != null) return `von ${wert.min} bis ${wert.max} ${e}`.trim();
  if (typeof wert !== "number") return "nicht gelesen";
  const wort = wert === 1 ? EINZAHL[e] || e : e;
  return `${String(wert).replace(".", ",")}${wort ? ` ${wort}` : ""}`;
}
export const stundenText = (h) => (h == null ? null : `${String(Math.round(h * 10) / 10).replace(".", ",")} Std.`);

export function lageBauen(porten) {
  let Z = { nr: 0, entwurf: {}, wirkung: {}, grund: {}, laeuft: false, letzte: null, fehler: {}, meldung: null };
  const hoerer = new Set();
  const setzen = (teil) => { Z = { ...Z, ...teil, nr: Z.nr + 1 }; for (const f of [...hoerer]) f(); };
  const ohne = (o, id) => { const k = { ...o }; delete k[id]; return k; };
  const katalog = () => porten.katalog() || { regler: [], nichtGelesen: [] };
  const nach = (id) => (porten.nach ? porten.nach(id) : katalog().regler.find((r) => r.id === id)) || null;

  async function rechnen(regler, wert) {
    let w; try { w = await porten.wirkung(regler, wert); } catch { w = null; }
    if (!Object.prototype.hasOwnProperty.call(Z.entwurf, regler.id) || !gleich(Z.entwurf[regler.id], wert)) return;   // la main est déjà ailleurs
    setzen({ wirkung: { ...Z.wirkung, [regler.id]: w || UNGERECHNET } });
  }
  return {
    porten, katalog, nach,
    stand: () => Z,
    abonnieren: (f) => { hoerer.add(f); return () => hoerer.delete(f); },
    /** La ville a relu : on redessine, et un brouillon égal à la nouvelle valeur disparaît. */
    gelesen() {
      const e = {}; for (const [id, w] of Object.entries(Z.entwurf)) { const r = nach(id); if (!r || !gleich(r.heute.wert, w)) e[id] = w; }
      setzen({ entwurf: e });
    },
    waehlen(regler, wert, wirkung = null) {
      if (Z.laeuft || !regler.darf.ja || regler.fest) return;
      const fehler = ohne(Z.fehler, regler.id);
      if (gleich(wert, regler.heute.wert)) { setzen({ entwurf: ohne(Z.entwurf, regler.id), wirkung: ohne(Z.wirkung, regler.id), fehler, meldung: null }); return; }
      setzen({ entwurf: { ...Z.entwurf, [regler.id]: wert }, wirkung: wirkung ? { ...Z.wirkung, [regler.id]: wirkung } : ohne(Z.wirkung, regler.id), fehler, letzte: null, meldung: null });
      if (!wirkung || !wirkung.proben) rechnen(regler, wert);   // déjà rempli par le Zwilling : l'essai complet (maintenant, quatre semaines) arrive juste après
    },
    grundSetzen(id, text) { setzen({ grund: { ...Z.grund, [id]: String(text).slice(0, GRUND_MAX) }, fehler: ohne(Z.fehler, id) }); },
    verwerfen(ids = null) {
      if (Z.laeuft) return;
      const weg = ids || Object.keys(Z.entwurf); let e = Z.entwurf, w = Z.wirkung, f = Z.fehler;
      for (const id of weg) { e = ohne(e, id); w = ohne(w, id); f = ohne(f, id); }
      setzen({ entwurf: e, wirkung: w, fehler: f });
    },
    /** Un réglage après l'autre, dans l'ordre ; un refus n'arrête pas les autres et reste au brouillon avec sa raison. */
    async uebernehmen(ids = null) {
      if (Z.laeuft) return null;
      const liste = (ids || Object.keys(Z.entwurf)).filter((id) => Object.prototype.hasOwnProperty.call(Z.entwurf, id)).map((id) => ({ id, regler: nach(id), wert: Z.entwurf[id] })).filter((x) => x.regler);
      if (!liste.length) return null;
      const grundVon = (r) => (Z.grund[r.id] ?? r.grundVorschlag ?? "").trim();
      const ohneGrund = liste.filter((x) => x.regler.grundNoetig && grundVon(x.regler).length < GRUND_MIN);
      if (ohneGrund.length) { setzen({ fehler: { ...Z.fehler, ...Object.fromEntries(ohneGrund.map((x) => [x.id, TEXT.grund])) } }); return null; }
      setzen({ laeuft: true, fehler: {}, letzte: null, meldung: null });
      const getan = [], fehler = {};
      for (const { id, regler, wert } of liste) {
        let r; try { r = await porten.uebernehmen(regler, wert, { grund: regler.grundNoetig ? grundVon(regler) : undefined }); } catch { r = null; }
        if (r && r.ok) getan.push({ id, name: regler.name, vorher: regler.heute.text, nachher: wertText(regler, wert), beleg: r.beleg || null, zurueck: regler.zurueck });
        else fehler[id] = (r && r.text) || TEXT.nicht;
      }
      let e = Z.entwurf, w = Z.wirkung; for (const g of getan) { e = ohne(e, g.id); w = ohne(w, g.id); }
      setzen({ laeuft: false, entwurf: e, wirkung: w, fehler, letzte: getan.length ? getan : null });
      if (getan.length && porten.neu) { try { await porten.neu(); } catch { /* le geste est fait ; la ville relira */ } }
      return { getan, fehler };
    },
    /** « Rückgängig » : le dernier d'abord. Ce qui ne revient pas reste affiché avec sa raison. */
    async zurueck(belege) {
      if (Z.laeuft) return null;
      setzen({ laeuft: true, meldung: null });
      const rest = []; let text = "";
      for (const x of [...belege].reverse()) {
        let r; try { r = await porten.zurueck(x.beleg); } catch { r = null; }
        if (!r || !r.ok) { rest.unshift(x); text = (r && r.text) || TEXT.nicht; }
      }
      const ganz = !rest.length;
      setzen({ laeuft: false, letzte: ganz ? null : rest, meldung: { ok: ganz, text: ganz ? (belege.length === 1 ? "Rückgängig gemacht. Es gilt wieder der Wert von vorher." : "Rückgängig gemacht. Es gelten wieder die Werte von vorher.") : text } });
      if (rest.length < belege.length && porten.neu) { try { await porten.neu(); } catch { /* idem */ } }
      return ganz;
    },
  };
}
