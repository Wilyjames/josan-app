// ============================================================
//  T3 · LA NUIT AU SERVEUR (24.12.2026, ZWILLING-SMART-3 ; mesure : prets/SRV2-NACHT-SERVEUR.md) — UN APPEL = UNE TRANCHE.
//  Le calcul est celui de l'app (zwillingNacht/probe.js), rien n'est recopié. Il n'écrit JAMAIS dans le plan, n'envoie rien : il garde, pour demain, l'état de
//  chaque panne et une empreinte courte (merken.js), dans la table que l'app lit déjà (20261224008800).
//  Appel 1 : lire l'état, le garder à part, compter les pannes. Appels suivants : des pannes, l'une après l'autre, tant qu'il reste du temps (SCHEIBE_MS),
//  au moins une. La base donne la tranche (`nehmen`), une seule à la fois, et la reprend (`speichern`).
//  Clé zwilling:nacht_server_1224 éteinte : seule la carte des clés est lue.
// ============================================================
import { probenVon, einePanne } from "../../../src/modules/zwillingNacht/probe.js";
import { kurz, planMarke } from "../../../src/modules/zwillingNacht/merken.js";
import { merkNeu } from "../../../src/modules/planspiel1215/host/plan1222/simkern/index.js";
import { eingangAusApp } from "../../../src/modules/planspiel1215/host/plan1222/simkern/eingang.js";
import { mitTuevLuecke } from "../../../src/modules/planspielFassung/direkt/faelle/tuevLuecke.js";
import { v2WerkzeugeSetzen } from "../../../src/modules/v2/anschluss/werkzeugTor.js";
import { schalterLeserSetzen } from "../../../src/lib/schalterKarte.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../src/modules/fuhrpark/logic.js";
import { sitzplaetze } from "../../../src/modules/fahrgemeinschaft/sitze.js";
import { artikelStand, materialVerlauf } from "../../../src/modules/material/logic.js";
import { suchLinks, suchFiche } from "../../../src/modules/unterkunft/entscheidung.js";

export const NACHT_SERVER_SCHALTER = "zwilling:nacht_server_1224";
export const FUNKTION_VERSION = "zwilling-nacht 2026-12-24.1";
/** Après ce temps de calcul, plus de panne neuve dans cet appel. Limite de la plateforme : 2 s de processeur, chargement et lecture compris. */
export const SCHEIBE_MS = 700;
const karteNorm = (k) => (k && typeof k === "object" && !Array.isArray(k) ? k : {});
const vorbereiten = (karte) => { schalterLeserSetzen(() => karte); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }); };

/** L'entrée de l'app (rechnen.js, eingangHolen), sans le catalogue des Abläufe : le calcul des pannes ne le lit pas (570 Ko). */
export const eingangBauen = ({ preise = null, ...stand }, jetzt) => eingangAusApp({ stand: mitTuevLuecke(stand, jetzt), katalog: null, jetzt, preise });

/** Les pannes à partir de `ab`, tant qu'il reste du temps ; au moins une. → { teile: [{ i, art, id, zustand, plan, verlust }], bis } ; sans nom, sans geste. */
export function scheibeRechnen(EIN, proben, tag, ab, { uhr = () => performance.now(), ms = SCHEIBE_MS } = {}) {
  const t0 = uhr(), merk = merkNeu(), teile = []; let i = ab;
  for (; i < proben.length && (i === ab || uhr() - t0 < ms); i += 1) {
    const { art, id } = proben[i], e = einePanne(EIN, { art, id }, tag, merk);
    teile.push({ i, art, id: kurz(id), ...(e.plan ? { zustand: e.plan.zustand, plan: planMarke(e.plan), verlust: e.plan.minutenVerlust } : { zustand: null }) });
  }
  return { teile, bis: i };
}

/** Un appel. nehmen() → null | { marke, tag, eingang (texte), proben, ab } ; speichern(marke, p) ; scheitern(marke, grund). */
export async function nachtLauf({ karteLesen, standHolen, nehmen, speichern, scheitern, jetzt = Date.now, uhr = () => performance.now() }) {
  let karte; try { karte = karteNorm(await karteLesen()); } catch { return { aus: true, grund: "read_from nicht lesbar" }; }
  if (karte[NACHT_SERVER_SCHALTER] !== "an") return { aus: true };
  const n = await nehmen(); if (!n || !n.marke) return { aus: false, grund: (n && n.grund) || "nichts_zu_tun" };
  const t0 = uhr(), ms = () => Math.round(uhr() - t0);
  try {
    vorbereiten(karte);
    if (!n.eingang) {
      const EIN = eingangBauen(await standHolen({ karte, heute: n.heute }), jetzt()), P = probenVon(EIN, n.tag, merkNeu());
      if (!P.gelesen) throw new Error("woche_nicht_gelesen");
      await speichern(n.marke, { eingang: JSON.stringify(EIN), proben: P.proben, ms: ms() });
      return { aus: false, schritt: "eingang", pannen: P.proben.length, ms: ms() };
    }
    const EIN = JSON.parse(n.eingang), s = scheibeRechnen(EIN, n.proben, n.tag, n.ab, { uhr });
    await speichern(n.marke, { teile: s.teile, ms: ms() });
    return { aus: false, schritt: "scheibe", ab: n.ab, bis: s.bis, von: n.proben.length, ms: ms() };
  } catch (e) {
    const grund = /nicht (gelesen|lesbar)|woche_nicht_gelesen/.test(String(e && e.message)) ? "quelle_fehlt" : "abbruch";
    try { await scheitern(n.marke, grund); } catch { /* la réservation finit seule, la base compte l'essai */ }
    throw e;
  }
}

/** MESURE À BLANC (clé service ou signature de la base, {"messen":true}) : lit et calcule UNE tranche, n'écrit rien, ne rend que des nombres. Vaut aussi clé éteinte. */
export async function nachtMessen({ karteLesen, standHolen, heute, tag, ab = 0, vergleich = false, jetzt = Date.now, uhr = () => performance.now() }) {
  const karte = karteNorm(await karteLesen()), t0 = uhr(); vorbereiten(karte);
  const stand = await standHolen({ karte, heute }), t1 = uhr(), EIN = eingangBauen(stand, jetzt()), P = probenVon(EIN, tag, merkNeu()), t2 = uhr();
  const text = JSON.stringify(EIN), t3 = uhr(), s = P.gelesen ? scheibeRechnen(JSON.parse(text), P.proben, tag, ab, { uhr }) : { teile: [], bis: ab }, t4 = uhr(), r = (x) => Math.round(x);
  const zahl = {}; for (const x of s.teile) zahl[x.zustand || "ohne_rechnung"] = (zahl[x.zustand || "ohne_rechnung"] || 0) + 1;
  return { messen: true, gelesen: P.gelesen, wochen: stand.weeks.length, personen: stand.sd.mitarbeiter.length, pannen: P.proben.length, scheibe: { ab, bis: s.bis }, zahl,
    kb: r(text.length / 1024), ms: { lesen: r(t1 - t0), pannen_finden: r(t2 - t1), scheibe: r(t4 - t3) },
    ...(vergleich ? { tag, plaene: s.teile.filter((x) => x.zustand).map(({ art, id, zustand, plan }) => ({ art, id, zustand, plan })) } : {}) };   // les empreintes que la page garde aussi (merken.js) : ni nom, ni geste
}
