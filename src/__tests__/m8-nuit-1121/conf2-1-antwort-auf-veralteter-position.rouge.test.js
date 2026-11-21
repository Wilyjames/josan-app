// ============================================================
//  M8.planung · nuit 21.11.2026 · CONF2-1 — UNE RÉPONSE DONNÉE SUR UNE POSITION
//  PÉRIMÉE SE PERD, OU SE POSE SUR UNE AUTRE SCHICHT.
//
//  `state:conf2` nomme une Schicht par sa POSITION (`b<bi>:t<d>:p<pi>`). Deux
//  gestes de la Disposition renumérotent : la rangée effacée (`zeileEntfernt`)
//  et le Kasten dupliqué au milieu (`bloeckeVerschieben`). Les réponses DÉJÀ
//  écrites suivent. Une réponse calculée AVANT le geste et écrite APRÈS
//  (écran du Mitarbeiter pas encore relu, ou réponse donnée hors ligne et
//  rejouée par la file) porte l'ancienne clé : personne ne la renumérote.
//
//  DÉCISION M6 (21.11, 6fl6) : remède (2), sans toucher aux clés — la porte de
//  la RÉPONSE relit la semaine DU MAGASIN, retrouve l'Einsatz par personne +
//  empreinte complète, écrit sous la clé du moment ; introuvable ou ambigu :
//  refus, rien d'écrit. Le banc écrit donc le plan AU MAGASIN, comme la
//  Disposition le fait (`planDerDispo`) : c'est lui que la porte relit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, packWeek } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, alleSchichtenVon, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { planTorSetzen } from "../../modules/bestaetigung/planTorSchalter.js";

const A = "Erfunden, Anton", B = "Erfunden, Berta";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
function kasten(titel, d, uhrzeit, namen) {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" };
  for (const n of namen) b.pers.push(zeile(n, d));
  return b;
}
const woche = (blocks) => ({ tag: "23.11-29.11.26", monday: new Date(2026, 10, 23).toISOString(), blocks });
/** La Disposition enregistre la semaine : le plan du magasin, celui que tout le monde relit. */
const planDerDispo = (w) => sSet("plan:week:" + w.tag, packWeek(w));
const antwortVon = (w, name) => {
  const e = weekEinsaetze(w).find((x) => x.name === name);
  return { tag: w.tag, name, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, name), status: "bestaetigt", quelle: "app" };
};
const statusVon = async (w, name, bi) => {
  const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
  const e = weekEinsaetze(w).find((x) => x.name === name && x.block === bi);
  return (wochenStatus(w, conf, conf2).get(e.id) || {}).st;
};

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null);  planTorSetzen(true); });   // interrupteur bestaetigung:plan_tor_1121 EIN

describe("CONF2-1 — la réponse arrive après la renumérotation", () => {
  it("rangée effacée au-dessus : la confirmation de Berta doit rester sur SA Schicht", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const geste = antwortVon(vorher, B);                       // Berta touche « Bestätigen » (clé b0:t2:p1)
    await bestaetigungRepository.zeileEntfernt(vorher.tag, 0, 0, "Anton fällt aus");   // la Dispo efface la rangée d'Anton
    const nachher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]);
    await planDerDispo(nachher);
    await bestaetigungRepository.antwort(geste);               // la réponse de Berta arrive ensuite
    expect(await statusVon(nachher, B, 0)).toBe("bestaetigt");
  });

  it("Kasten dupliqué devant : la confirmation ne doit pas se poser sur la Schicht voisine", async () => {
    // Berta travaille deux fois le même jour sur la même Baustelle (deux Kästen, deux horaires).
    const frueh = () => kasten("ERFUNDEN-NORD", 2, "06:00-14:00", [B]);
    const spaet = () => kasten("ERFUNDEN-NORD", 2, "14:00-22:00", [B]);
    const vorn = () => kasten("ERFUNDEN-SUED", 2, "07:00-15:00", [A]);
    const vorher = woche([vorn(), frueh(), spaet()]);
    await planDerDispo(vorher);
    const eSpaet = weekEinsaetze(vorher).find((x) => x.name === B && x.block === 2);
    const geste = { ...antwortVon(vorher, B), schichtKey: sKey(eSpaet), snap: schnappschuss(eSpaet, vorher.monday) };   // elle confirme la Spätschicht (b2)
    await bestaetigungRepository.bloeckeVerschieben(vorher.tag, 1);   // la Dispo duplique le Kasten 0 : tout avance d'un rang
    const nachher = woche([vorn(), vorn(), frueh(), spaet()]);
    await planDerDispo(nachher);
    await bestaetigungRepository.antwort(geste);
    const st = { spaet: await statusVon(nachher, B, 3), frueh: await statusVon(nachher, B, 2) };
    // la Spätschicht, qu'elle a confirmée, est verte ; la Frühschicht, jamais confirmée, ne l'est pas
    expect(st).toEqual({ spaet: "bestaetigt", frueh: "offen" });
  });

  it("ambiguë : deux Schichten jumelles, aucune à l'ancienne clé — refus clair, rien d'écrit", async () => {
    // Berta est posée deux fois sur le même Kasten-jumeau (même jour, même Baustelle, même horaire, même fonction).
    const zwilling = () => kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B]);
    const vorn = () => kasten("ERFUNDEN-SUED", 2, "07:00-15:00", [A]);
    const vorher = woche([vorn(), vorn(), vorn(), zwilling()]);
    await planDerDispo(vorher);
    const geste = antwortVon(vorher, B);                       // clé b3:t2:p0
    // la Dispo retire deux Kästen devant et double celui de Berta : b3 n'existe plus, b1 et b2 se valent
    const nachher = woche([vorn(), zwilling(), zwilling()]);
    await planDerDispo(nachher);
    const davor = JSON.stringify(await sGet("state:conf2", {}));
    await expect(bestaetigungRepository.antwort(geste)).rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    expect(JSON.stringify(await sGet("state:conf2", {}))).toBe(davor);
    expect({ a: await statusVon(nachher, B, 1), b: await statusVon(nachher, B, 2) }).toEqual({ a: "offen", b: "offen" });
  });

  it("introuvable : la Schicht a changé d'horaire entre l'écran et la réponse — refus, rien d'écrit", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const geste = antwortVon(vorher, B);
    const nachher = woche([kasten("ERFUNDEN-NORD", 2, "19:00-03:00", [A, B])]);
    await planDerDispo(nachher);
    await expect(bestaetigungRepository.antwort(geste)).rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    expect(await statusVon(nachher, B, 0)).toBe("offen");
  });

  it("témoin : sans geste de la Dispo entre les deux, la confirmation tient", async () => {
    const w = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(w);
    await bestaetigungRepository.antwort(antwortVon(w, B));
    expect(await statusVon(w, B, 0)).toBe("bestaetigt");
  });
});
