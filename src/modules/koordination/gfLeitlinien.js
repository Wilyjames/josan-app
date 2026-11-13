// ============================================================
//  gfLeitlinien — gf38 L5 (13.11.2026, M3.gf38). « Steuerung & Leitlinien ».
//
//  Ordre du propriétaire (13.11) : le Geschäftsführer doit avoir « tous les
//  instruments pour décider, piloter, contrôler, orienter, et pour changer ou
//  modifier la vision de l'entreprise ».
//
//  LA CLÉ : `state:gfleitlinien` (neuve). Elle s'écrit par le domaine
//  `leitlinien` (roles.js SCHREIB_BEREICHE, standard master + chefin) ; le
//  serveur porte la même règle (migration gf38_leitlinien_schreibmatrix :
//  app_state_schreibmatrix + schreiben.leitlinien). Option (B), accord M1.
//
//  CE QU'ELLE PORTE (un objet) :
//    · leitlinien    : [{ id, titel, text, prioritaet (1..3) }] — la vision ;
//    · schwerpunkte  : [rolle…] — les Abteilungen que la GF met en tête ;
//    · schwellen     : { [rolle]: n } — à partir de n alarmes de tuile, l'Ampel
//                      de l'Abteilung passe au rouge (sinon la règle de L1) ;
//    · verlauf       : [{ zeit, wer, was, vorher, nachher }] — chaque
//                      changement, dans la même clé (verdict M3 …5fvc).
//  Écran derrière read_from["gf:profil_v2"] (AUS) : sans l'interrupteur,
//  rien ne lit ni n'écrit cette clé.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";

export const GF_LEITLINIEN_KEY = "state:gfleitlinien";
export const VERLAUF_MAX = 200;

const liste = (x) => (Array.isArray(x) ? x : []);
const prio = (p) => (p === 1 || p === 2 || p === 3 ? p : 2);

/** La forme sûre d'une valeur lue (absente, cassée, ancienne). */
export function leitlinienLesen(v) {
  const o = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const schwellen = {};
  if (o.schwellen && typeof o.schwellen === "object") {
    for (const [r, n] of Object.entries(o.schwellen)) {
      const z = Math.floor(+n);
      if (clean(r) && Number.isFinite(z) && z > 0) schwellen[clean(r)] = z;
    }
  }
  return {
    leitlinien: liste(o.leitlinien)
      .filter((l) => l && clean(l.id) && clean(l.titel))
      .map((l) => ({ id: clean(l.id), titel: clean(l.titel), text: clean(l.text), prioritaet: prio(l.prioritaet) })),
    schwerpunkte: [...new Set(liste(o.schwerpunkte).map(clean).filter(Boolean))],
    schwellen,
    verlauf: liste(o.verlauf).filter((e) => e && e.zeit && e.was),
  };
}

/** Ce qui a changé entre deux états (pour le Verlauf) — null si rien. */
export function leitlinienAenderung(alt, neu) {
  const a = leitlinienLesen(alt), n = leitlinienLesen(neu);
  const teile = [];
  if (JSON.stringify(a.leitlinien) !== JSON.stringify(n.leitlinien)) teile.push("leitlinien");
  if (JSON.stringify(a.schwerpunkte) !== JSON.stringify(n.schwerpunkte)) teile.push("schwerpunkte");
  if (JSON.stringify(a.schwellen) !== JSON.stringify(n.schwellen)) teile.push("schwellen");
  if (!teile.length) return null;
  const nur = (x) => Object.fromEntries(teile.map((t) => [t, x[t]]));
  return { was: teile.join(","), vorher: nur(a), nachher: nur(n) };
}

/** Le nouvel état complet, Verlauf compris (pur ; `jetzt` et `wer` viennent de l'appelant). */
export function leitlinienNeu(alt, eingabe, { wer = "", jetzt = new Date().toISOString() } = {}) {
  const a = leitlinienLesen(alt);
  const n = leitlinienLesen({ ...a, ...eingabe, verlauf: a.verlauf });
  const d = leitlinienAenderung(a, n);
  if (!d) return { wert: a, geaendert: null };
  const eintrag = { zeit: jetzt, wer: clean(wer) || null, ...d };
  return { wert: { ...n, verlauf: [eintrag, ...a.verlauf].slice(0, VERLAUF_MAX) }, geaendert: eintrag };
}

const _roh = {
  async lesen() { return leitlinienLesen(await sGet(GF_LEITLINIEN_KEY, null)); },
  async speichern(eingabe, { wer = "", jetzt = null } = {}) {
    const alt = await sGet(GF_LEITLINIEN_KEY, null);
    const { wert, geaendert } = leitlinienNeu(alt, eingabe || {}, { wer, jetzt: jetzt || new Date().toISOString() });
    if (!geaendert) return { ok: true, unveraendert: true, wert };
    await sSet(GF_LEITLINIEN_KEY, wert);
    try {
      await ohneWarten(logEreignis({ domaene: "koordination", aktion: "gf_leitlinien_geaendert", akteur: geaendert.wer,
        details: { was: geaendert.was }, vorher: geaendert.vorher, nachher: geaendert.nachher }));
    } catch { /* le Verlauf de la clé fait foi ; le journal global est un double */ }
    return { ok: true, wert };
  },
};

export const gfLeitlinienRepository = seriellesRepository(GF_LEITLINIEN_KEY, _roh, {
  nurLesen: ["lesen"],
  // Le domaine en clair (balayage des portes, Gate Sweep).
  wache: torWache("leitlinien"),
  verweigert: (grund) => ({ ok: false, refus: "keine_berechtigung", grund }),
});
