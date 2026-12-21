// ============================================================
//  T44 · P1 P54 (d2) · (c) — LES CASES « ARBEITSTAGE », DANS BÜRO-PERSONAL.
//
//  M6 a tranché (rv0j) : ici, à côté de « Urlaub/J. ». Ni Stammdaten (bloqué
//  par la preuve d'identité T36), ni App.jsx.
//
//  CE QUE CE BANC TIENT, et c'est la partie dangereuse du lot : la clé commande
//  aussi LE CHAMP. Éteinte, `arbeitstage` n'entre dans aucune des deux portes
//  d'écriture — ni la création, ni la correction — et les cases ne s'affichent
//  pas. Allumée, la valeur fait l'aller-retour jusqu'à `arbeitstageWirksam`,
//  celle que le décompte des congés lit vraiment.
//
//  Données FICTIVES (« MA-Test »). Aucun nom de personne, aucune donnée de paie.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { URLAUB_REGEL_SCHALTER } from "../../../lib/urlaubRegel.js";
import { URLAUB_REGEL_TAGE_SCHALTER, arbeitstageWirksam, ARBEITSTAGE_STANDARD, arbeitstageAm, istArbeitstag, istArbeitstagRoh } from "../../../lib/arbeitstage.js";
import { eintragNeuZaehlen } from "../../verwaltung/urlaubEinheit.js";
import { abwesenheitsTage } from "../stundenkontoGutschrift.js";
import { ARBEITSTAGE_WAHL, ARBEITSTAGE_KURZ, ARBEITSTAGE_FELD, ficheFelderMitTagen,
  arbeitstageUmschalten, arbeitstageText, arbeitstagAn, arbeitstageGleich, arbeitstageAb } from "../arbeitstageFeld.js";
import ArbeitstageKaesten from "../components/ArbeitstageKaesten.jsx";
import { bueroFicheAendern, bueroFicheFelder, FICHE_FELDER } from "../bueroPersonal.js";

const LES_DEUX = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));
const MA = { id: "ma-test", name: "MA-Test", vertrag: "teilzeit_80", eintritt: "2026-01-01" };
const SCHIRM = readFileSync(new URL("../components/BueroPersonal.jsx", import.meta.url), "utf8");

let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const fiche = () => (sd.mitarbeiter || [])[0];
const aendern = (felder, drole = "chefin") => bueroFicheAendern({ sd, maId: MA.id, felder, mutiere, drole });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Lohn-Test", drole: "lohn" });
  sd = { mitarbeiter: [{ ...MA }] };
});
afterEach(() => { schalterLeserSetzen(null); setVerlaufAkteur(null); });

describe("P1 P54 (d2) (c) · ① ÉTEINT : le champ n'existe pas", () => {
  it("la liste des champs de la fiche ne gagne rien", () => {
    expect(ficheFelderMitTagen(FICHE_FELDER)).toEqual([...FICHE_FELDER]);
    expect(ficheFelderMitTagen(FICHE_FELDER)).not.toContain(ARBEITSTAGE_FELD);
  });
  it("la porte de correction REFUSE d'écrire les jours — même si on les lui donne", async () => {
    const r = await aendern({ arbeitstage: [2, 6] });
    expect(r.ok, "l'enregistrement ne casse pas").toBe(true);
    expect(r.nichts, "mais il n'écrit rien").toBe(true);
    expect(fiche().arbeitstage, "la fiche reste vierge").toBeUndefined();
  });
  it("et la normalisation ne laisse pas passer le champ non plus", () => {
    expect(bueroFicheFelder({ arbeitstage: [2, 6] })).toEqual({});
  });
  it("le décompte reste lun–ven", () => {
    expect(arbeitstageWirksam({ ...MA, arbeitstage: [2, 6] })).toEqual(ARBEITSTAGE_STANDARD);
  });
});

describe("P1 P54 (d2) (c) · ② ALLUMÉ : l'aller-retour jusqu'au décompte", () => {
  beforeEach(() => { LES_DEUX(); });
  it("la liste des champs gagne les jours", () => {
    expect(ficheFelderMitTagen(FICHE_FELDER)).toContain(ARBEITSTAGE_FELD);
    expect(FICHE_FELDER, "et la constante d'origine n'est pas touchée").not.toContain(ARBEITSTAGE_FELD);
  });
  it("mardi + samedi : écrits, relus, et c'est CE que le décompte lit", async () => {
    const r = await aendern({ arbeitstage: [6, 2, 2] });
    expect(r.ok).toBe(true);
    expect(fiche().arbeitstage, "triés, sans doublon").toEqual([2, 6]);
    expect(arbeitstageWirksam(fiche()), "la fonction que lit le décompte des congés").toEqual([2, 6]);
  });
  it("l'écriture est TRACÉE au Verlauf, avec l'avant et l'après", async () => {
    await aendern({ arbeitstage: [2, 6] });
    const s = (await verlaufListe("stammdaten")).filter((e) => (e.details || {}).feld === ARBEITSTAGE_FELD);
    expect(s, "une ligne").toHaveLength(1);
    expect(s[0].vorher).toBe("—");
    expect(s[0].nachher).toBe("2,6");
  });
  it("ré-enregistrer les MÊMES jours n'écrit pas une seconde fois", async () => {
    await aendern({ arbeitstage: [2, 6] });
    const r = await aendern({ arbeitstage: [6, 2] });
    expect(r.nichts, "deux tableaux égaux ne sont jamais ===, et la porte le sait").toBe(true);
    expect((await verlaufListe("stammdaten")).filter((e) => (e.details || {}).feld === ARBEITSTAGE_FELD)).toHaveLength(1);
  });
  it("une saisie illisible retombe sur lun–ven, jamais sur « aucun jour »", async () => {
    //  Fiche vierge : « rien de lisible » veut dire lun–ven, et la fiche le dit
    //  déjà en ne portant rien. Donc AUCUNE écriture — pas un `null` écrit
    //  par-dessus une absence, qui ferait une ligne de Verlauf pour rien.
    const r = await aendern({ arbeitstage: ["lundi", 0, 7, 99] });
    expect(r.nichts, "rien à écrire : la fiche disait déjà lun–ven").toBe(true);
    expect(arbeitstageWirksam(fiche())).toEqual(ARBEITSTAGE_STANDARD);
  });
  it("et sur une fiche qui portait des jours, l'illisible les EFFACE — retour à lun–ven", async () => {
    await aendern({ arbeitstage: [2, 6] });
    expect(fiche().arbeitstage).toEqual([2, 6]);
    const r = await aendern({ arbeitstage: ["lundi", 0, 7, 99] });
    expect(r.ok).toBe(true);
    expect(fiche().arbeitstage, "null = lun–ven, jamais « aucun jour »").toBe(null);
    expect(arbeitstageWirksam(fiche())).toEqual(ARBEITSTAGE_STANDARD);
  });
  it("sans le droit de toucher la fiche, rien n'est écrit", async () => {
    const r = await aendern({ arbeitstage: [2, 6] }, "mitarbeiter");
    expect(r.ok).toBe(false);
    expect(fiche().arbeitstage).toBeUndefined();
  });
});

describe("P1 P54 (d2) (c) · ③ les cases elles-mêmes", () => {
  const kaesten = (props) => {
    const el = ArbeitstageKaesten(props);
    const out = [];
    const lauf = (n) => {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(lauf); return; }
      if (n.type === "input") out.push(n);
      lauf(n.props && n.props.children);
    };
    lauf(el);
    return out;
  };

  it("six cases, Mo…Sa — LE DIMANCHE N'EST PAS OFFERT", () => {
    const k = kaesten({ wert: null });
    expect(k).toHaveLength(6);
    expect(k.map((x) => x.props["data-tag"])).toEqual(ARBEITSTAGE_WAHL);
    expect(ARBEITSTAGE_WAHL).not.toContain(0);
    expect(ARBEITSTAGE_WAHL).not.toContain(7);
    expect(Object.values(ARBEITSTAGE_KURZ)).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa"]);
  });
  it("sans fiche, lun–ven sont cochés et le samedi ne l'est pas", () => {
    const k = kaesten({ wert: null });
    expect(k.map((x) => x.props.checked)).toEqual([true, true, true, true, true, false]);
  });
  it("chaque case porte un nom pour qui n'y voit pas", () => {
    expect(kaesten({ wert: null }).every((x) => String(x.props["aria-label"] || "").length > 2)).toBe(true);
  });
  it("cocher le samedi rend la liste des SIX jours", () => {
    let recu;
    kaesten({ wert: null, onChange: (v) => { recu = v; } })[5].props.onChange();
    expect(recu).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("revenir à lun–ven n'écrit PAS une donnée pour dire l'état d'aujourd'hui", () => {
    expect(arbeitstageUmschalten([1, 2, 3, 4, 5, 6], 6), "la case samedi décochée").toBe(null);
    expect(arbeitstageUmschalten([2], 2), "la dernière case décochée ne laisse pas une fiche sans aucun jour").toBe(null);
  });
  it("les cases sont verrouillées quand la fiche l'est", () => {
    expect(kaesten({ wert: null, disabled: true }).every((x) => x.props.disabled === true)).toBe(true);
  });
  it("la colonne dit les jours, et grise le standard", () => {
    expect(arbeitstageText(null)).toMatchObject({ text: "Mo–Fr", standard: true });
    expect(arbeitstageText([2, 6])).toMatchObject({ text: "Di·Sa", standard: false });
    expect(arbeitstagAn([2, 6], 6)).toBe(true);
    expect(arbeitstagAn([2, 6], 1)).toBe(false);
    expect(arbeitstageGleich([6, 2], [2, 6])).toBe(true);
    expect(arbeitstageGleich(null, [1, 2, 3, 4, 5]), "lun–ven écrit ≠ rien écrit, et c'est voulu").toBe(false);
  });
});

describe("P1 P54 (d2) (c) · ④ l'écran, et AUCUN droit neuf", () => {
  it("les cases ET la colonne sont derrière la clé, dans la source de l'écran", () => {
    expect(SCHIRM).toContain("{urlaubRegelTageAn() && <ArbeitstageKaesten");
    expect(SCHIRM).toContain('{urlaubRegelTageAn() && <th>{tt("Arbeitstage")}</th>}');
    expect(SCHIRM.includes("ficheFelderMitTagen(FICHE)"), "les deux boucles passent par la porte à clé").toBe(true);
    expect(SCHIRM.split("ficheFelderMitTagen(FICHE)").length - 1).toBe(2);
    expect(SCHIRM).not.toContain("FICHE.push");
  });
  it("le champ suit le droit de la fiche — aucune clé de droit neuve", async () => {
    const { darfFicheAendern } = await import("../bueroPersonal.js");
    expect(darfFicheAendern("chefin", MA), "qui tient déjà la fiche").toBe(true);
    expect(darfFicheAendern("mitarbeiter", MA), "et personne d'autre").toBe(false);
    const roles = readFileSync(new URL("../../../lib/roles.js", import.meta.url), "utf8");
    expect(roles).not.toContain("arbeitstage");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

// ------------------------------------------------------------
//  ⑤ LES CASES S'ÉCRIVENT DATÉES, JAMAIS À PLAT (M5, jxcx — BLOQUANT).
//
//  Une case cochée aujourd'hui ne doit pas changer un mois passé : ni le
//  crédit AZK de t45, ni le férié lu à sa date, ni la mesure d'une demande
//  ancienne. `bueroFicheAendern` passe donc par `arbeitstageWechsel` : les
//  anciens jours valent jusqu'à la VEILLE du 1er du mois en cours, dans
//  `arbeitstageVerlauf` — exactement comme `vertragVerlauf` (bug L-B4).
//
//  Première saisie sur une fiche qui n'avait rien : le Verlauf garde
//  **lun–ven** jusqu'à la veille. C'est ce que cette fiche décomptait jusque-là.
// ------------------------------------------------------------
describe("P1 P54 (d2) (c) · ⑤ les cases sont DATÉES", () => {
  const AB = "2026-11-01", VEILLE = "2026-10-31";
  const PASSE = "2026-10-05";   // un LUNDI d'octobre : un mois déjà passé
  //  L'HORLOGE EST TENUE (M5, tct0 b) : sans cela, « le 1er du mois en cours »
  //  vieillirait et ce fichier mentirait en décembre. On ne fausse QUE `Date` :
  //  les portes d'écriture passent par des promesses, et fausser les minuteries
  //  les ferait attendre une horloge qui n'avance plus.
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 17, 12)); LES_DEUX(); });
  afterEach(() => { vi.useRealTimers(); });

  it("première saisie : le Verlauf garde lun–ven jusqu'à la veille du 1er du mois", async () => {
    expect(arbeitstageAb(), "le 1er du mois en cours, comme le Land de T44").toBe(AB);
    await aendern({ arbeitstage: [2, 6] });
    expect(fiche().arbeitstage).toEqual([2, 6]);
    expect(fiche().arbeitstageVerlauf).toEqual([{ bis: VEILLE, arbeitstage: ARBEITSTAGE_STANDARD }]);
    expect(arbeitstageAm(fiche(), PASSE), "octobre n'a pas changé").toEqual(ARBEITSTAGE_STANDARD);
    expect(arbeitstageAm(fiche()), "et aujourd'hui, ce sont les nouveaux jours").toEqual([2, 6]);
  });

  it("(b) le FÉRIÉ lu à sa date : un lundi d'octobre reste un jour de travail", async () => {
    await aendern({ arbeitstage: [2, 6] });
    expect(istArbeitstagRoh(fiche(), PASSE), "la mesure, qui ne consulte pas les clés").toBe(true);
    expect(istArbeitstag(fiche(), PASSE), "et le lecteur sous clé").toBe(true);
    expect(istArbeitstag(fiche(), "2026-11-23"), "tandis qu'un lundi de ce mois-ci ne l'est plus").toBe(false);
  });

  it("(c) la MESURE d'une demande ancienne compte les jours de l'époque", async () => {
    await aendern({ arbeitstage: [2, 6] });
    const ancienne = { tageListe: ["2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09"] };
    expect(eintragNeuZaehlen(ancienne, fiche(), 2026), "cinq jours lun–ven, comme ils ont été réservés").toBe(5);
    const neuve = { tageListe: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"] };
    expect(eintragNeuZaehlen(neuve, fiche(), 2026), "et la semaine de ce mois-ci : le mardi seul").toBe(1);
  });

  it("(a) le crédit AZK de t45 ne bouge pas : il ne suit JAMAIS la personne", async () => {
    await aendern({ arbeitstage: [2, 6] });
    //  Le samedi 10.10 n'entre pas, et le lundi 05.10 entre — que la fiche
    //  porte [2,6] ou non. La paire « liste lun–ven + ÷ 5 » reste entière
    //  (bug 03-M1), et un mois passé ne bouge pas d'une minute.
    const tage = abwesenheitsTage({ ma: fiche(), feiertage: ["2026-10-05", "2026-10-10"] });
    expect(Object.keys(tage), "le lundi oui, le samedi non — cases ou pas").toEqual(["2026-10-05"]);
  });

  it("décocher jusqu'à lun–ven passe AUSSI par le Verlauf, pas par un effacement", async () => {
    await aendern({ arbeitstage: [2, 6] });
    const r = await aendern({ arbeitstage: null });
    expect(r.ok).toBe(true);
    expect(fiche().arbeitstage, "null = lun–ven à partir d'aujourd'hui").toBe(null);
    expect(fiche().arbeitstageVerlauf, "et le mois passé garde ce qu'il a vraiment connu").toEqual([{ bis: VEILLE, arbeitstage: ARBEITSTAGE_STANDARD }]);
  });

  it("deux changements le même mois : la borne du mois tient, elle n'est pas réécrite", async () => {
    await aendern({ arbeitstage: [2, 6] });
    await aendern({ arbeitstage: [1, 2, 3] });
    expect(fiche().arbeitstage).toEqual([1, 2, 3]);
    expect(fiche().arbeitstageVerlauf, "octobre a connu lun–ven, et pas [2,6] qui n'a duré qu'en novembre")
      .toEqual([{ bis: VEILLE, arbeitstage: ARBEITSTAGE_STANDARD }]);
    expect(arbeitstageAm(fiche(), PASSE)).toEqual(ARBEITSTAGE_STANDARD);
  });

  it("la trace du Verlauf dit « ab », et le Verlauf de la fiche n'y fait pas une seconde ligne", async () => {
    await aendern({ arbeitstage: [2, 6] });
    const toutes = await verlaufListe("stammdaten");
    const s = toutes.filter((e) => (e.details || {}).feld === ARBEITSTAGE_FELD);
    expect(s).toHaveLength(1);
    expect(s[0].details.ab).toBe(AB);
    expect(toutes.filter((e) => (e.details || {}).feld === "arbeitstageVerlauf"), "pas de ligne pour le Verlauf lui-même").toHaveLength(0);
  });

  it("l'écran ne propose AUCUNE date : le 1er du mois, ou rien", () => {
    expect(SCHIRM).not.toContain("arbeitstageAb");
    expect(SCHIRM.includes("DatumFeld") && SCHIRM.includes("ArbeitstageKaesten"), "les cases n'ont pas de champ de date à côté").toBe(true);
    expect(SCHIRM).not.toContain("arbeitstageVerlauf");
    expect(arbeitstageAb("2026-03-17"), "jamais rétroactif : le 1er du mois de la saisie").toBe("2026-03-01");
  });
});

// ------------------------------------------------------------
//  ⑥ « ab » SE LIT À L'HEURE LOCALE (M5, ioeq 5b).
//
//  `toISOString` donne l'heure UTC. Le 1er janvier à 00h30 à Berlin, l'UTC est
//  encore le 31 décembre : la borne du Verlauf aurait figé un mois de trop, et
//  un mois CLOS aurait changé. L'Allemagne est toujours en avance sur UTC —
//  +1 l'hiver, +2 l'été — donc le défaut vaut toute l'année.
// ------------------------------------------------------------
describe("P1 P54 (d2) (c) · ⑥ « ab » à l'heure locale", () => {
  afterEach(() => { vi.useRealTimers(); });
  //  LA LIGNE D'AVANT, gardée ici pour la comparaison — c'est elle qu'on accuse.
  const ancienneLigne = (d) => `${d.toISOString().slice(0, 7)}-01`;
  //  Construits en heure LOCALE : le cas attendu est alors vrai sur TOUTE
  //  machine, quel que soit le fuseau.
  const HIVER = () => new Date(2026, 0, 1, 0, 30);
  const ETE = () => new Date(2026, 6, 1, 0, 30);

  it("le 1er du mois à 00h30 : le mois EN COURS, hiver comme été", () => {
    expect(arbeitstageAb(HIVER())).toBe("2026-01-01");
    expect(arbeitstageAb(ETE())).toBe("2026-07-01");
  });

  it("et la preuve que `toISOString` mentait — par le calcul, sans dépendre du fuseau", () => {
    //  La maison lance ses bancs en heure de Berlin :
    //    env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY TZ=Europe/Berlin npx vitest run <fichiers>
    //  Là, le défaut se voit. Ailleurs (TZ=UTC, ou un fuseau en retard), les
    //  deux lignes disent la même chose — et ce cas le DIT, il ne se saute pas.
    for (const [d, vorherMonat] of [[HIVER(), "2025-12-01"], [ETE(), "2026-06-01"]]) {
      const avance = d.getTimezoneOffset() < 0;   // ce fuseau est-il en avance sur UTC, à CET instant-là ?
      if (avance) {
        expect(ancienneLigne(d), "en avance sur UTC : l'ancienne ligne figeait le mois PRÉCÉDENT").toBe(vorherMonat);
        expect(ancienneLigne(d)).not.toBe(arbeitstageAb(d));
      } else {
        expect(ancienneLigne(d), "à l'heure d'UTC ou en retard : les deux lignes disent la même chose").toBe(arbeitstageAb(d));
      }
    }
  });

  it("en plein mois, et sur une date écrite, rien ne change", () => {
    expect(arbeitstageAb(new Date(2026, 2, 17, 12))).toBe("2026-03-01");
    expect(arbeitstageAb("2026-03-17"), "une date écrite se lit telle quelle").toBe("2026-03-01");
  });

  it("sans rien : le 1er du mois en cours, quelle que soit la date du jour", () => {
    //  L'horloge est tenue : ce cas ne vieillit pas (M5, tct0 b).
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 17, 12));
    expect(arbeitstageAb()).toBe("2026-11-01");
    vi.setSystemTime(new Date(2027, 1, 3, 23, 45));
    expect(arbeitstageAb(), "février 2027, et toujours le 1er du mois en cours").toBe("2027-02-01");
  });
});
