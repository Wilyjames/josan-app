// ============================================================
//  JUMEAU-2 (26.12.2026) — DEUX ÉCRITURES DES ZUSAGEN, dans la même file que leur magasin (state:conf2) : le oui qui suit la
//  personne à sa place neuve (planung:zusage_folgt_1226, règle : ./zusageFolgt1226.js), et le retour d'une Zusage nachgetragen
//  dans le Lohn-Monat (lohn:konstat_monat_1226). Même droit que « répondre à la place de » (domaine `bestaetigung`).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, gleicherName } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { positionsUmbau } from "../../lib/umzug/d6Ziele.js";
import { CONF2_KEY, RUECK_KEY, FAELLE_KEY } from "./repository.js";
import { rueckPositionenNachziehen, faellePositionenNachziehen } from "./positionen.js";
import { zusagenUmhaengen } from "./zusageFolgt1226.js";

const spure = (e) => logEreignis({ domaene: "bestaetigung", ...e }).catch(() => {});

/** Wer die Zusagen gerade zeigt, liest neu : nach « Plan senden » blieb die Zeile sonst stehen. */
const frisch = () => { for (const k of ["bestaetigung", "unbestaetigt"]) queryClient.invalidateQueries({ queryKey: [k] }); };

const roh = {
  /** 26.12. (JUMEAU-2) — le retour d'une Zusage nachgetragen (Lohn-Monat) : remet la réponse d'avant, ou rien s'il n'y en avait
   *  pas. `posten` : [{ wk, sk, ts, alt }] ; une réponse arrivée depuis (autre `ts`) reste. Rend { anzahl, nicht }. */
  async antwortenZuruecksetzen(tag, posten, grund) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const neu = { ...(await sGet(CONF2_KEY, {})) }; let anzahl = 0, nicht = 0;
    for (const p of posten || []) {
      const w = neu[p.wk], e = w && w.schichten && w.schichten[p.sk];
      if (!e || e.ts !== p.ts) { nicht += 1; continue; }
      const schichten = { ...w.schichten }; if (p.alt) schichten[p.sk] = p.alt; else delete schichten[p.sk];
      const g = w.gedeckt; neu[p.wk] = { ...w, schichten, ...(g && Array.isArray(g.schluessel) && !p.alt ? { gedeckt: { ...g, schluessel: g.schluessel.filter((k) => k !== p.sk) } } : {}) }; anzahl += 1;
    }
    if (anzahl) { await sSet(CONF2_KEY, neu); await spure({ aktion: "bestaetigung_zurueckgenommen", vorher: "bestaetigt", nachher: "offen", grund: clean(grund), ref: { tag }, details: { tag, anzahl } }); }
    frisch(); return { anzahl, nicht };
  },

  /** 26.12. (planung:zusage_folgt_1226) — le oui suit la personne : même jour, même heure, même Baustelle, place neuve
   *  (zusageFolgt1226.js). Relit les réponses : ce qui a bougé entre-temps reste. Rend le nombre de Zusagen déplacées. */
  /** @rueckweg zusagenFolgen — les mêmes paires, `von` et `nach` échangés. */
  async zusagenFolgen(tag, folgt) {
    const liste = (folgt || []).filter((f) => f && String(f.wk || "").startsWith(`${tag}_`));
    if (!tag || !liste.length) return 0;
    const r = zusagenUmhaengen(await sGet(CONF2_KEY, {}), liste, new Date().toISOString());
    if (!r.zahl) return 0;
    await positionsUmbau(() => sSet(CONF2_KEY, r.conf2));
    const [rueck, faelle] = await Promise.all([sGet(RUECK_KEY, []), sGet(FAELLE_KEY, [])]);   // retours et cas de CETTE personne seulement : le voisin garde sa place
    const jeZeile = (l, fn) => { let n = 0; const neu = (Array.isArray(l) ? l : []).map((x) => { const ihre = x && x.tag === tag ? liste.filter((f) => gleicherName(f.name, x.name)) : []; if (!ihre.length) return x; const e = fn([x], tag, (sk) => (ihre.find((f) => f.von === sk) || { nach: sk }).nach); n += e.geaendert; return e.liste[0]; }); return { n, neu }; };
    const a = jeZeile(rueck, rueckPositionenNachziehen), b = jeZeile(faelle, faellePositionenNachziehen);
    if (a.n) await sSet(RUECK_KEY, a.neu); if (b.n) await sSet(FAELLE_KEY, b.neu);
    await spure({ aktion: "bestaetigungen_verschoben", ref: tag, vorher: liste.map((f) => f.von).join(", "), nachher: liste.map((f) => f.nach).join(", "),
      details: { tag, verschoben: r.zahl, gleicheSchicht: true, rueckmeldungen: a.n, faelle: b.n } });
    frisch(); return r.zahl;
  },
};
export const zusagenUmzug = seriellesRepository(CONF2_KEY, roh, { wache: torWache("bestaetigung") });
