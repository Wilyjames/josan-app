// ============================================================
//  Z1 · CORRECTIF 13.12 — BANC « UN OBJECTIF N'EST PAS ERREICHT PAR UN FAIT QUE LE PROFIL NE REÇOIT PAS »
//  (clé zwilling:profil_regelkreis_1213, allumée ; étape 8 zwilling:alt_rueckbau_1213 allumée).
//   Profil par profil, les sept cas de l'audit B : le catalogue (inventé, aux destinataires de la prod) ne donne pas la
//   règle au profil ; un fait existe dans la file entière.
//   ① le fait n'est pas dans la file du profil (le catalogue seul distribue, aucune ligne du catalogue touchée)
//   ② l'objectif n'est JAMAIS « erreicht » : il se mesure sur la file entière (Abweichung, `gesamt`), et « Alles erledigt »
//      ne s'affiche ni dans la boucle ni dans la Lage
//   ③ sans fait, la source lue : « erreicht » mesuré sur la file entière ; la source non lue : « nicht gemessen »
//   ④ « Alles erledigt » n'est vrai que si TOUS les objectifs sont « erreicht » (un « noch nicht messbar » suffit à le taire)
//   ⑤ les droits : un fait de paie ou d'absence hors de l'écran du profil n'est jamais compté pour lui
//  Monde inventé, aucune personne réelle.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
}); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));   // DOSSIER (19.12, A61) : zwillingRegler lit le lecteur pur — la même carte que le mock

import { entscheidungenFuer, regelkreisLesen, C2_SCHALTER, KETTE_KOMPASS_SCHALTER } from "../../../lib/entscheidungen.js";
import { kompassFuerProfil } from "../../../lib/kompass.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import { verteilungStandSetzen, VERTEILUNG_SCHALTER } from "../stand.js";
import { REGEL_ANKER } from "../anker.js";
import { RUECKBAU_SCHALTER } from "../etape8/schalter.js";
import { profilRegelkreis, regelnDesProfils, regelkreisRuhig, REGELKREIS_SCHALTER } from "../etape4/profilRegelkreis.js";
import ProfilRegelkreis from "../etape4/ProfilRegelkreis.jsx";

/** Le catalogue inventé : chaque règle rattachée → `nur[regel]` (les destinataires de la prod pour les sept cas), sinon un
 *  bureau neutre. Aucun fichier du catalogue n'est lu ni écrit. */
const PROD = {
  lv_alarm: ["projektmanager"], aufgabe_ueberfaellig: ["teamleiter"], aufgabe_blockiert: ["teamleiter"], tausch_offen: ["einsatzleiter"],
  kette_schritt_wartet: ["master", "einsatzleiter"], pflicht_vor_einsatz: ["verwaltung"], dokument_auffaelligkeit: ["master"],
  anforderung_ueberfaellig_kraftstoff: ["einsatzleiter", "lohn"],
};
function stand() {
  const proId = {}; for (const [rg, a] of Object.entries(REGEL_ANKER)) if (PROD[rg]) proId[a.id] = PROD[rg];
  const ids = new Set(Object.values(REGEL_ANKER).map((a) => a.id));
  return { zeilen: [...ids].map((id) => ({ id, v: proId[id] || ["mitarbeiter"] })), vertreten: [], gelesenAm: "t" };
}
const SCHICHT = { sid: "s1-erfunden", baustelle: "Baustelle Erfunden", titel: "X1", tag: "2026-12-14", beginn: "2026-12-14T06:00:00.000Z" };
/** Une source lue et vide pour chaque règle des sept cas (+ ce qui rend la file des profils lue). */
const LEER = {
  jetzt: "2026-12-13T08:00:00.000Z",
  lvAlarm: [], todosUeberfaellig: 0, todosBlockiert: 0, tauschOffen: [], ketteSchritteWartend: [], pflichtVorEinsatz: [],
  dokumentAuffaelligkeiten: [], anforderungUeberfaelligKraftstoff: [],
  einweisungFehlt: [], abwesenheitOffen: [], lohnAbrechnungUngesehen: 0,   // les autres règles des mêmes objectifs, lues et vides
};
const FAKT = {
  lv_alarm: { lvAlarm: [{ id: "lv1", baustelle: "Baustelle Erfunden", name: "Hülle A" }] },
  aufgabe_ueberfaellig: { todosUeberfaellig: 2 },
  aufgabe_blockiert: { todosBlockiert: 1 },
  tausch_offen: { tauschOffen: [{ id: "t1", sid: "s2-erfunden", tag: "2026-12-15", name: "Tausch erfunden" }] },
  kette_schritt_wartet: { ketteSchritteWartend: [{ id: "k1", name: "Kette erfunden", fuer: ["master"] }] },
  pflicht_vor_einsatz: { pflichtVorEinsatz: [SCHICHT] },
  dokument_auffaelligkeit: { dokumentAuffaelligkeiten: [{ id: "d1", name: "Akte erfunden" }] },
  anforderung_ueberfaellig_kraftstoff: { anforderungUeberfaelligKraftstoff: [{ id: "f1", name: "Anfrage erfunden" }] },
};
/** Les sept cas de l'audit B : profil, objectif, règle(s) mesurée(s). */
const FAELLE = [
  ["chefin", "lv_takt", "lv_alarm"],
  ["chefin", "kreise_gruen", "aufgabe_ueberfaellig"],
  ["chefin", "entscheidung_2t", "tausch_offen"],
  ["teamleiter", "ablauf_frist", "kette_schritt_wartet"],
  ["einsatzleiter", "einweisung_nachweis", "pflicht_vor_einsatz"],
  ["verwaltung", "stammdaten", "dokument_auffaelligkeit"],
  ["kraftstoff", "anfrage", "anforderung_ueberfaellig_kraftstoff"],
];
const boucle = (p, welt) => profilRegelkreis(p, kompassFuerProfil(p, welt), regelkreisLesen(p, regelnDesProfils(p), welt));

beforeEach(() => {
  KARTE.an = new Set([VERTEILUNG_SCHALTER, RUECKBAU_SCHALTER, REGELKREIS_SCHALTER, KETTE_KOMPASS_SCHALTER,
    C2_SCHALTER.lv_alarm, C2_SCHALTER.tausch_offen, C2_SCHALTER.anforderung_ueberfaellig]);
  verteilungStandSetzen(stand());
});

describe("① ② profil par profil : un fait non adressé au profil", () => {
  for (const [p, ziel, regel] of FAELLE) {
    it(`${p} · ${ziel} (${regel}) : jamais « erreicht », mesuré sur la file entière`, () => {
      const welt = { ...LEER, ...FAKT[regel] };
      expect(entscheidungenFuer(p, welt).some((e) => e.regel === regel), "le catalogue ne donne pas la règle").toBe(false);
      const l = regelkreisLesen(p, [regel], welt)[regel];
      expect(l.gibt).toBe(false);
      const b = boucle(p, welt);
      const z = b.ziele.find((x) => x.id === ziel);
      expect(z.stand).not.toBe("erreicht");
      expect(z).toMatchObject({ stand: "abweichung", gesamt: true });
      expect(z.faelle).toBeGreaterThan(0);
      expect(b.alleWahr).toBe(false);
      expect(regelkreisRuhig(p, kompassFuerProfil(p, welt), regelkreisLesen(p, regelnDesProfils(p), welt))).toBe(false);
      const html = r(h(ProfilRegelkreis, { drole: p, kompass: kompassFuerProfil(p, welt), lesen: regelkreisLesen(p, regelnDesProfils(p), welt) }));
      expect(html).not.toContain("Alles erledigt");
      expect(html).toContain(`data-ziel="${ziel}" data-stand="abweichung" data-quelle="gesamt"`);
      expect(html).toContain("der Fall liegt bei einem anderen Profil");
      // la Lage (l'hôte) passe la mesure : ni « Alles erledigt » ni « Alles im grünen Bereich »
      const lage = lageFuer(p, welt, { jetzt: welt.jetzt, erlaubt: [] });
      expect(lage.regelkreisLesen[regel]).toMatchObject({ gibt: false, gemessen: true });
      expect(JSON.stringify(lage.regelkreisLesen)).not.toContain("erfunden");   // un compte, jamais un nom
    });
  }
});

describe("③ sans fait : source lue → erreicht (file entière) ; source non lue → nicht gemessen", () => {
  for (const [p, ziel, regel] of FAELLE) {
    it(`${p} · ${ziel}`, () => {
      const zl = boucle(p, LEER).ziele.find((x) => x.id === ziel);
      expect(zl).toMatchObject({ stand: "erreicht", faelle: 0 });
      const ohne = { ...LEER }; for (const k of Object.keys(FAKT[regel])) delete ohne[k];
      expect(boucle(p, ohne).ziele.find((x) => x.id === ziel).stand).toBe("nicht_gemessen");
    });
  }
});

describe("④ « Alles erledigt » : seulement si TOUS les objectifs sont erreicht", () => {
  it("un objectif « noch nicht messbar » suffit à taire « Alles erledigt »", () => {
    const st = profilRegelkreis("statistiker", { gelesen: true, aufgaben: [], stumm: [] });
    expect(st.ziele.every((z) => z.stand === "nicht_messbar")).toBe(true);
    expect(st.alleWahr).toBe(false);
    const tl = profilRegelkreis("teamleiter", { gelesen: true, aufgaben: [], stumm: [] });
    expect(tl.alleWahr).toBe(false);   // « Tages- und Wochenziele » n'a pas de règle
    expect(profilRegelkreis("lnb", { gelesen: true, aufgaben: [], stumm: [] }).alleWahr).toBe(true);
  });
  it("une règle absente de la mesure de l'hôte → nicht gemessen", () => {
    const b = profilRegelkreis("chefin", { gelesen: true, aufgaben: [], stumm: [] }, {});
    expect(b.ziele.filter((z) => z.regeln !== undefined)).toHaveLength(0);
    expect(b.ziele.every((z) => z.stand === "nicht_gemessen")).toBe(true);
    expect(b.alleWahr).toBe(false);
  });
});

describe("⑤ droits : paie et absence jamais comptées hors de l'écran du profil", () => {
  it("abwesenheit_offen (protégé) pour un profil qui n'atteint pas l'écran → nicht gemessen, aucun compte", () => {
    const welt = { ...LEER, abwesenheitOffen: [{ id: "a1", person: "Person (erfunden)", von: "2026-12-14", bis: "2026-12-15" }] };
    const l = regelkreisLesen("kraftstoff", ["abwesenheit_offen"], welt).abwesenheit_offen;
    expect(l).toMatchObject({ gibt: false, gemessen: false, faelle: null });
  });
});
