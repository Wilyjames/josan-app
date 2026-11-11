// (ex-ROUGE, P002-1 corrigé par la revue bestaetigung 11.11) une Schicht confirmée (clé v1 `state:conf` à l'ancienne graphie du nom) compte au premier rendu, puis ne compte plus dès que `bestaetigungRepository.list` repose la porte avec les clés BRUTES — à verdir par la correction dans src/modules/bestaetigung/repository.js (l. 159, `setBestaetigungsTor({ conf, conf2 })`)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Stunden.
//
//  VU À L'ÉCRAN (build local, monde de banc) : au premier rendu du Plan, la
//  Schicht passée du lundi porte « ✓ Ist bestätigt » (donc `wirk.zaehlt`) ;
//  quelques millisecondes plus tard, `bestaetigungRepository.list` (appelé par
//  `useBestaetigung`) repose la porte de confirmation avec les cartes LUES
//  TELLES QUELLES. La clé `<tag>_<Nom Brut>` n'est plus trouvée par
//  `torBestaetigt` (qui cherche `<tag>_<namensSchluessel(nom)>`) : la même
//  Schicht devient « Nicht bestätigt ». Conséquences vues : l'onglet Stunden
//  ne la montre nulle part (ni Geleistet ni Geplant, « Ist-Zeit fehlt 0 »),
//  le Plan perd la pastille Ist et la section « Nach der Schicht » (Ist + LN)
//  après un aller-retour d'onglet, et toute paie calculée après ce moment la
//  perd aussi — selon le DERNIER qui a posé la porte.
//
//  L'App normalise les deux cartes au chargement (App.jsx l. 1136/1138 :
//  confGeladen / conf2Geladen → schluesselKarteNormalisieren, R3.4 du
//  27.10.2026 : « normalisées EN MÉMOIRE, plus de ré-écriture ») — le magasin
//  garde donc les clés anciennes. Le dépôt doit poser la porte avec la MÊME
//  normalisation.
//
//  Monde inventé (aucun nom réel). Mémoire seule (setDemo), aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { weekTagFor } from "../../lib/dates.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";

const NAME = "Parcours Zwei Person";          // inventé
const MONTAG = new Date(2026, 10, 2);           // lundi 02.11.2026 — après BESTAETIGUNG_PFLICHT_AB

function woche() {
  const b = emptyBlock();
  b.titles[0] = "P002-BAUSTELLE";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P002-KUNDE", status: "" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "", maId: "" };
  b.pers.push(row);
  return { tag: weekTagFor(MONTAG.toISOString()), monday: MONTAG.toISOString(), blocks: [b] };
}
const zaehltMontag = (w) => {
  const e = weekEinsaetze(w).find((x) => x.tag === 0);
  return !!(e && e.wirk && e.wirk.zaehlt);
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setBestaetigungsTor(null); });
afterEach(() => { setBestaetigungsTor(null); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("Parcours 002 · la porte de confirmation ne dépend pas de qui l'a posée en dernier", () => {
  it("une confirmation v1 à clé ancienne (« Nom Brut ») compte AVANT et APRÈS bestaetigungRepository.list", async () => {
    const w = woche();
    // Le magasin tel que la prod le garde : clé écrite avant le n°323 (ou par l'écran WhatsApp avec le nom de la cellule).
    const roh = { [`${w.tag}_${NAME}`]: "2026-11-01T08:00:00.000Z" };
    await sSet("state:conf", roh);
    await sSet("state:conf2", {});

    // 1) le chargement de l'App (confGeladen) : cartes normalisées → la Schicht compte.
    setBestaetigungsTor({ conf: schluesselKarteNormalisieren(roh), conf2: schluesselKarteNormalisieren({}) });
    expect(zaehltMontag(w), "après le chargement de l'App, la Schicht confirmée compte").toBe(true);

    // 2) `useBestaetigung` relit la semaine (Plan du Mitarbeiter, Wochenboard…) : la même Schicht doit compter encore.
    await bestaetigungRepository.list(w.tag);
    expect(zaehltMontag(w), "après bestaetigungRepository.list, la MÊME Schicht doit compter encore (sinon elle sort de Stunden et de la paie)").toBe(true);
  });

  it("même chose pour une entrée tri-état conf2 à clé ancienne", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.tag === 0);
    const snap = { d: "2026-11-02", u: "07:00-15:00", b: "P002-BAUSTELLE", t: "", f: "100 SI" };
    const roh2 = { [`${w.tag}_${NAME}`]: { schichten: { [`b${e.block}:t${e.tag}:p${e.pi}`]: { st: "bestaetigt", ts: "2026-11-01T08:00:00.000Z", quelle: "app", v: "2026-11-02|07:00-15:00|P002-BAUSTELLE||100 SI", snap } }, ts: "2026-11-01T08:00:00.000Z" } };
    await sSet("state:conf", {});
    await sSet("state:conf2", roh2);
    setBestaetigungsTor({ conf: {}, conf2: schluesselKarteNormalisieren(roh2) });
    expect(zaehltMontag(w), "après le chargement de l'App").toBe(true);
    await bestaetigungRepository.list(w.tag);
    expect(zaehltMontag(w), "après bestaetigungRepository.list").toBe(true);
  });
});
