// ============================================================
//  19.08 · DÉFAUT n°269 — « MATERIAL GEPLANT » RELANÇAIT POUR UN PLAN VIDE.
//
//  3ᵉ OCCURRENCE DU MOTIF DU n°268, celle que son balayage avait laissée
//  EXPRÈS : la condition de clôture n'était pas lisible (« pflegen » ne dit
//  pas QUAND c'est fait), et inventer une règle métier en silence est interdit.
//  Elle est devenue lisible en la CHERCHANT dans le module au lieu de
//  l'inventer — `materialVorschlaege#ausgeben_geplant` la portait déjà.
//
//  MESURÉ EN PRODUCTION le 19.08 07:57→08:01 (chunk `index-rX2WSb4-.js`,
//  Version ID `abc1b79d-…`), profil Materialwirtschaft :
//
//    Cloche `ZU ERLEDIGEN 8`, groupe déplié `4× Material geplant` :
//      · « P-TEST17-STORNO: Material wurde vom Einsatzleiter geplant —
//          bitte Status & Bestand pflegen. »   (2 Tg.)
//      · TROIS FOIS, mot pour mot, la même phrase pour P-TEST13-BAU (8 Std.)
//    Material ▸ QR-Verfolgung ▸ 🤖 Vorschläge (onglet vérifié `className="on"`),
//    sur les DEUX semaines concernées :
//      · KW 34 · 17.08-23.08.26 → `VORSCHLÄGE DES RADARS (0)`
//      · KW 10 · 08.03-14.03.27 → `VORSCHLÄGE DES RADARS (0)`
//        « Keine offenen Vorschläge — alles im grünen Bereich. »
//    Material ▸ Woche (bearbeiten), KW 10 :
//      · `📦 0 Positionen`, et le Kasten `01 P-TEST13-BAU` (Mo 08.03.27 ·
//        Di 09.03.27 · Mi 10.03.27) affiche « Kein Material erfasst. »
//    Material ▸ KW 34, Kasten `02 P-TEST17-STORNO` : la seule ligne est
//      `P-TEST17-MATERIAL · Mi 19.08.26`, et ce jour-là est **Storniert**
//      (panneau `MATERIAL-AUSGANG ANNULLIERT (3)`).
//
//  L'avis ORDONNE un travail ; l'écran qu'il ouvre répond qu'il n'y en a pas.
//  Trois fois pour un chantier qui n'a plus AUCUN matériel planifié.
//
//  CAUSE, famille (iii) — LE DÉCLENCHEUR MANQUANT. `materialGeplantNotif` est
//  émis par le GESTE de planification (`App.jsx#meldeMaterial`), avec un id NON
//  déterministe, et personne ne repasse jamais devant lui : ni quand la ligne
//  de matériel est retirée, ni quand la quantité est sortie, ni quand le jour
//  est storniert, ni quand le chantier est fini. Et l'id aléatoire produit en
//  prime le doublon du Wortlaut §39 — trois avis pour un seul fait.
//
//  SOURCE DU SOLL — jamais l'implémentation mesurée :
//    · Konzept Optimierung §11.1 : la notification disparaît quand le problème
//      est RÉSOLU, pas quand elle a été LUE ;
//    · ANFORDERUNGEN-WORTLAUT §39 : pas de doublons ni de bruit, remplacement
//      des anciennes par les nouvelles quand elles portent sur le même objet ;
//    · la règle DÉJÀ ÉCRITE du module — `materialVorschlaege#ausgeben_geplant`
//      (l. 1093-1126) : « le PLAN prévoit du matériel pour une Baustelle, mais
//      il n'est pas (assez) sorti en QR ». Elle porte à elle seule les trois
//      lectures de « pflegen » : quantité sortie (`fehlt <= 0`), chantier fini
//      (`ende < now`), décision humaine (`entscheidungen`) ;
//    · la loi du n°260 : un jour storniert/Ausfall n'a AUCUN besoin actif ;
//    · le précédent appliqué dans la maison : n°266 puis n°268 — la sentinelle
//      qui repasse déjà porte la sortie, et l'émetteur SIGNE son id ;
//    · les valeurs lues à l'écran ci-dessus.
//
//  LA MOITIÉ OÙ LE RADAR SE TAIT EXPRÈS, et qu'on ne perd pas : `if (!art)
//  continue` — un article que le Lager ne connaît pas ne peut pas être proposé
//  à la sortie. L'écran l'affiche « nicht im Bestand », et c'est LITTÉRALEMENT
//  le « Bestand pflegen » de l'avis. Sortir l'avis là aussi, ce serait réparer
//  un défaut en en écrivant un autre — famille (ii). ⑤ et ⑯ le tiennent.
//
//  LA LOI DU BALAYAGE, tenue ici aussi : on ne juge QUE ce qu'on sait lire. Les
//  quatre avis mesurés ont un id aléatoire ; leur chantier n'est lisible que
//  dans le TEXTE, et juger sur du texte casse au premier changement de
//  formulation. Ils ne tombent donc que lorsque PLUS AUCUN chantier n'a de
//  besoin ouvert (⑩, ⑰).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { baustellenMitMaterialbedarf, materialVorschlaege, normName } from "../logic.js";
import { materialGeplantNotif, materialGeplantId, hinfaelligeMaterialGeplantIds,
  MATERIAL_GEPLANT_PRAEFIX } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

const TYP = "material_geplant";
const MATERIALWIRT = { art: "dispo", drole: "material" };

const BAU = "P-TEST13-BAU";          // celui qui portait TROIS avis
const BAU_STORNO = "P-TEST17-STORNO"; // celui dont le jour est storniert
const BAU_FREMD = "P-TEST69-UNBEKANNT"; // article inconnu du Lager
const BAU_ALT = "P-TEST69-BEENDET";   // chantier terminé

const A = "a-kabel";
const KABEL = { id: A, name: "P-N269-KABEL", bestand: 20, standort: "Lager", kategorie: "sonstiges" };
const INVENTAR = [KABEL];

/** « maintenant » du banc : entre le chantier terminé et ceux de mars 2027. */
const JETZT = new Date("2026-08-19T06:00:00Z");

const tage = (n) => Array.from({ length: 7 }, (_, i) => (i < n ? { uhrzeit: "08:00-16:00" } : {}));

/** Le plan tel qu'il était à l'écran, en un seul objet réglable. */
const weeksVon = ({ mat = [{ name: KABEL.name, menge: "5", tag: 0 }],
  stornoTag = false, fremd = false, beendet = false } = {}) => {
  const w = [
    { tag: "08.03-14.03", monday: "2027-03-08", blocks: [
      { titles: [BAU], days: tage(3), mat },
    ] },
    { tag: "17.08-23.08", monday: "2026-08-17", blocks: [
      { titles: [BAU_STORNO],
        days: tage(7).map((d, i) => (i === 2 && stornoTag ? { ...d, status: "Storniert" } : d)),
        mat: [{ name: "P-TEST17-MATERIAL", menge: "3", tag: 2 }] },
    ] },
  ];
  if (fremd) w[0].blocks.push({ titles: [BAU_FREMD], days: tage(3),
    mat: [{ name: "P-N269-UNBEKANNT", menge: "2", tag: 0 }] });
  // Un chantier dont le dernier jour est PASSÉ (juillet 2026), matériel prévu.
  if (beendet) w.push({ tag: "06.07-12.07", monday: "2026-07-06", blocks: [
    { titles: [BAU_ALT], days: tage(2), mat: [{ name: KABEL.name, menge: "4", tag: 0 }] }] });
  return w;
};

const soll = (weeks, { inventar = INVENTAR, bewegungen = [], entscheidungen = {} } = {}) =>
  baustellenMitMaterialbedarf(inventar, bewegungen, weeks, { now: JETZT, entscheidungen });

const sollIds = (...a) => soll(...a).map(materialGeplantId).filter(Boolean);

// ============================================================
//  UNIT — la clé de l'avis et sa condition de clôture, par la surface exportée
// ============================================================
describe("n269 UNIT — l'avis de planification sait enfin quand se taire", () => {
  it("① la clé est DÉTERMINISTE (le chantier) — replanifier REMPLACE (§39)", () => {
    const a = materialGeplantNotif(BAU, { wi: 0, tag: "08.03-14.03", bi: 0 });
    const b = materialGeplantNotif(BAU, { wi: 0, tag: "08.03-14.03", bi: 0 });
    expect(a.id, "la marque de l'émetteur").toMatch(new RegExp("^" + MATERIAL_GEPLANT_PRAEFIX));
    expect(b.id, "trois gestes sur le même chantier = UN avis, pas trois").toBe(a.id);
    expect(materialGeplantNotif(BAU_STORNO).id, "un autre chantier, un autre avis").not.toBe(a.id);
    expect(a.an, "et le destinataire ne change pas").toBe("dispo:material");
    expect(a.typ).toBe(TYP);
    expect(a.ziel.view, "l'avis ouvre l'écran du radar").toBe("material");
  });

  it("② sans nom de chantier, PAS de clé — et surtout pas `id: undefined`", () => {
    const n = materialGeplantNotif("");
    expect("id" in n, "un `id: undefined` écraserait l'id généré par `sende`").toBe(false);
    expect(materialGeplantId("—"), "le tiret du plan vide n'est pas un chantier").toBe(null);
    expect(materialGeplantId("  P-TEST13-BAU  "), "même clé, quelles que soient les marges")
      .toBe(materialGeplantId(BAU));
  });

  it("③ du matériel prévu et rien de sorti → le chantier est DÛ", () => {
    const s = soll(weeksVon());
    expect(s, "c'est exactement `ausgeben_geplant`").toContain(normName(BAU));
    expect(materialVorschlaege(INVENTAR, [], weeksVon(), { now: JETZT })
      .filter((v) => v.typ === "ausgeben_geplant").length, "et le radar le propose").toBe(1);
    expect(sollIds(weeksVon())).toContain(MATERIAL_GEPLANT_PRAEFIX + "p-test13-bau");
  });

  it("④ LE CAS MESURÉ — plus AUCUN matériel planifié → le chantier sort du soll", () => {
    // « Kein Material erfasst. · 📦 0 Positionen », lu à l'écran le 19.08.
    expect(soll(weeksVon({ mat: [] })), "et pourtant TROIS avis y survivaient")
      .not.toContain(normName(BAU));
  });

  it("⑤ un jour STORNIERT n'a aucun besoin — mais un article inconnu du Lager, si", () => {
    // Loi du n°260 : on ne sort jamais du matériel pour une prestation qui
    // n'a pas lieu. Le jour de P-TEST17-STORNO est storniert.
    expect(soll(weeksVon({ stornoTag: true })), "le second avis mesuré")
      .not.toContain(normName(BAU_STORNO));
    // Le même chantier, jour NON storniert : l'article est inconnu du Lager,
    // le radar se tait (`if (!art) continue`) — et c'est LITTÉRALEMENT le
    // « Bestand pflegen » de l'avis. Il reste dû.
    expect(materialVorschlaege(INVENTAR, [], weeksVon(), { now: JETZT })
      .filter((v) => normName(v.baustelle) === normName(BAU_STORNO)),
    "le radar n'a rien à en dire").toEqual([]);
    expect(soll(weeksVon()), "l'avis, lui, garde son objet").toContain(normName(BAU_STORNO));
  });

  it("⑥ la quantité prévue est SORTIE → « pflegen » est fait", () => {
    const aus = { id: "b-1", artikelId: A, typ: "ausgabe", menge: 5, baustelle: BAU,
      empfaenger: "T14-MA-B", empfaengerId: "3r9br6e", ts: "2027-03-08T07:00:00Z" };
    expect(soll(weeksVon(), { bewegungen: [aus] }), "5 prévus, 5 dehors : fehlt = 0")
      .not.toContain(normName(BAU));
    const teil = { ...aus, menge: 3 };
    expect(soll(weeksVon(), { bewegungen: [teil] }), "3 sur 5 : il en manque encore 2")
      .toContain(normName(BAU));
  });

  it("⑦ le chantier est TERMINÉ → plus rien à préparer, avec ou sans article connu", () => {
    const s = soll(weeksVon({ beendet: true, fremd: true }));
    expect(s, "dernier jour = 07.07.26, bien avant le 19.08").not.toContain(normName(BAU_ALT));
    expect(s, "celui-là court encore").toContain(normName(BAU_FREMD));
  });

  it("⑧ une DÉCISION HUMAINE sur le Vorschlag éteint l'avis", () => {
    const key = `ausgeben_geplant|${A}|${normName(BAU)}`;
    expect(soll(weeksVon(), { entscheidungen: { [key]: { status: "abgelehnt" } } }),
      "le Material-Manager a tranché : le radar se tait, l'avis aussi")
      .not.toContain(normName(BAU));
  });

  it("⑨ MARQUÉ — le soll décide, et lui seul", () => {
    const id = materialGeplantId(BAU);
    const posee = [{ id, an: "dispo:material", typ: TYP, text: BAU + ": …" }];
    expect(hinfaelligeMaterialGeplantIds(posee, sollIds(weeksVon())),
      "le fait dure : rien ne bouge").toEqual([]);
    expect(hinfaelligeMaterialGeplantIds(posee, sollIds(weeksVon({ mat: [] }))),
      "le plan est vide : l'avis n'a plus d'objet").toEqual([id]);
  });

  it("⑩ NON MARQUÉ — il ne tombe que si PLUS AUCUN chantier n'a de besoin", () => {
    const alt = [0, 1, 2].map((i) => ({ id: "nx-17871" + i + "-abcde", an: "dispo:material",
      typ: TYP, titel: "Material geplant",
      text: BAU + ": Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen." }));
    expect(hinfaelligeMaterialGeplantIds(alt, sollIds(weeksVon())),
      "un chantier a encore un besoin : on ne sait pas si l'avis parlait de lui").toEqual([]);
    expect(new Set(hinfaelligeMaterialGeplantIds(alt, [])),
      "plus aucun besoin nulle part : l'obligation est éteinte")
      .toEqual(new Set(alt.map((n) => n.id)));
  });

  it("⑪ on ne touche QUE cette famille — un autre typ n'est jamais emporté", () => {
    const fremd = [
      { id: materialGeplantId(BAU), an: "dispo:material", typ: "material_bestand_niedrig", text: "autre famille, même clé" },
      { id: "material-uebernommen:x:ma:y", an: "ma:y", typ: "material_ausgegeben", text: "le n°268" },
      { id: "nx-999-zz", an: "dispo:material", typ: "material_mitgenommen", text: "un fait, pas une obligation" },
    ];
    expect(hinfaelligeMaterialGeplantIds(fremd, []), "le typ fait barrage").toEqual([]);
  });

  it("⑫ SOURCE VIDE — un plan absent n'est pas un travail terminé", () => {
    expect(soll([]), "indiscernable de « plus rien à préparer »").toEqual([]);
    // La règle pure ne PEUT pas distinguer les deux : le garde est chez la
    // sentinelle, qui seule sait si sa source est chargée (KETTE ⑱).
    expect(hinfaelligeMaterialGeplantIds(
      [{ id: materialGeplantId(BAU), an: "dispo:material", typ: TYP }], []).length).toBe(1);
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens
//    AMONT : le geste de planification (`App.jsx#meldeMaterial` = melde ∘
//            materialGeplantNotif) écrit dans le VRAI magasin des
//            notifications, et la cloche Materialwirtschaft le rend
//    AVAL  : la règle du module material décide la sortie → la cloche se tait,
//            sans toucher au voisinage
// ============================================================
describe("n269 KETTE — le plan se vide, la cloche de la Materialwirtschaft se tait", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    resetNotifications();
    MEM[MATERIAL_KEY] = { inventar: [{ ...KABEL }], bewegungen: [], rueckgaben: [],
      vorschlagEntscheidungen: {}, audit: [] };
  });

  const flush = () => new Promise((f) => setTimeout(f, 10));

  /** LE GESTE RÉEL, à l'identique d'App.jsx l. 2812-2817 :
   *  `melde(materialGeplantNotif(baustelle, {wi, tag, bi}))`. */
  const planungsGeste = (baustelle, bi = 0) =>
    notificationsRepository.sende(materialGeplantNotif(baustelle, { wi: 0, tag: "08.03-14.03", bi }));

  /** Le geste de sortie de la sentinelle, par les portes réelles des DEUX
   *  modules — le banc ne réécrit aucune règle. */
  const waechterLauf = async (weeks) => {
    const u = await materialRepository.uebersicht();
    const s = (weeks || []).length
      ? baustellenMitMaterialbedarf(u.inventar, u.bewegungen, weeks,
        { now: JETZT, entscheidungen: u.vorschlagEntscheidungen, rueckgaben: u.rueckgaben })
        .map(materialGeplantId).filter(Boolean)
      : null;
    if (!s) return { entfernt: 0, garde: true };
    const posee = await notificationsRepository.meldungenVomTyp([TYP]);
    const weg = hinfaelligeMaterialGeplantIds(posee, s);
    const r = weg.length ? await notificationsRepository.zurueckziehenAlle(weg) : { entfernt: 0 };
    return { entfernt: r.entfernt || 0, garde: false };
  };

  const cloche = async (typ = TYP) => (await notificationsRepository.list(MATERIALWIRT))
    .filter((n) => n.typ === typ).map((n) => n.text);

  it("⑬ AMONT — TROIS gestes sur le même chantier ne font plus qu'UN avis", async () => {
    await planungsGeste(BAU); await planungsGeste(BAU); await planungsGeste(BAU);
    await flush();
    expect(await cloche(), "les trois lignes mesurées à l'écran fondent en une")
      .toEqual([BAU + ": Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen."]);
    await planungsGeste(BAU_STORNO);
    await flush();
    expect((await cloche()).length, "un autre chantier reste un autre avis").toBe(2);
  });

  it("⑭ L'AVIS SURVIT À SA NAISSANCE — le producteur et la sentinelle s'accordent", async () => {
    // Le contre-poison du correctif : une sortie qui effacerait l'avis à
    // l'instant même où le geste l'écrit ne corrigerait rien, elle
    // supprimerait la fonction.
    await planungsGeste(BAU);
    await flush();
    expect((await cloche()).length).toBe(1);
    expect((await waechterLauf(weeksVon())).entfernt, "le plan prévoit, rien n'est sorti").toBe(0);
    expect((await cloche()).length, "l'avis est toujours là après le balayage").toBe(1);
  });

  it("⑮ AVAL — le plan se vide, la sentinelle retire l'avis de la cloche", async () => {
    await planungsGeste(BAU);
    await flush();
    expect((await waechterLauf(weeksVon({ mat: [] }))).entfernt,
      "« Kein Material erfasst. » — l'avis n'a plus d'objet").toBe(1);
    expect(await cloche(), "la cloche ne réclame plus rien").toEqual([]);
    expect((await waechterLauf(weeksVon({ mat: [] }))).entfernt,
      "NO-REENTRY : le second passage n'a plus rien à faire").toBe(0);
  });

  it("⑯ AVAL — la SORTIE RÉELLE par la porte QR éteint l'avis, sans toucher au plan", async () => {
    await planungsGeste(BAU);
    await flush();
    expect((await waechterLauf(weeksVon())).entfernt, "5 prévus, 0 sortis").toBe(0);
    // La VRAIE porte du magasin material, pas une donnée fabriquée.
    await materialRepository.bewegungBuchen({ artikelId: A, typ: "ausgabe", baustelle: BAU,
      menge: 5, wer: "Kampagne", empfaenger: "T14-MA-B", empfaengerId: "3r9br6e",
      zustand: "einsatzbereit" });
    await flush();
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.length, "le registre du geste est écrit").toBe(1);
    expect((await waechterLauf(weeksVon())).entfernt, "fehlt = 0 : « Bestand gepflegt »").toBe(1);
    expect(await cloche()).toEqual([]);
    // Un chantier dont l'article est inconnu du Lager garde le sien : la
    // moitié où le radar se tait n'est pas perdue.
    await planungsGeste(BAU_FREMD);
    await flush();
    expect((await waechterLauf(weeksVon({ fremd: true }))).entfernt, "rien à retirer").toBe(0);
    expect(await cloche()).toEqual([BAU_FREMD
      + ": Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen."]);
  });

  it("⑰ LES QUATRE AVIS MESURÉS — non marqués, ils tombent, et le voisinage reste", async () => {
    // Ce que la production portait : quatre avis à id ALÉATOIRE (trois pour
    // P-TEST13-BAU, un pour P-TEST17-STORNO), écrits avant ce correctif.
    for (const b of [BAU_STORNO, BAU, BAU, BAU])
      await notificationsRepository.sende({ an: "dispo:material", typ: TYP,
        titel: "Material geplant", prioritaet: "wichtig",
        text: b + ": Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen." });
    // Deux témoins d'autres familles, dans la MÊME cloche.
    await notificationsRepository.sende({ id: "material-bestand:zeuge", an: "dispo:material",
      typ: "material_bestand_niedrig", titel: "Mindestbestand unterschritten",
      text: "P-n269 Zeuge einer anderen Familie" });
    await notificationsRepository.sende({ an: "dispo:material", typ: "material_mitgenommen",
      titel: "Material mitgenommen", text: "P-n269 zweiter Zeuge" });
    await flush();
    expect((await cloche()).length, "les quatre de l'écran").toBe(4);

    expect((await waechterLauf(weeksVon())).entfernt,
      "un chantier a encore un besoin : on ne juge que ce qu'on sait lire").toBe(0);
    expect((await waechterLauf(weeksVon({ mat: [], stornoTag: true }))).entfernt,
      "plus aucun besoin nulle part : les quatre tombent").toBe(4);
    expect(await cloche()).toEqual([]);
    // Le seed de recette porte DÉJÀ un avis de seuil, écrit par personne de
    // vivant : on juge donc sur le TEXTE de nos témoins, pas sur un compte.
    expect(await cloche("material_bestand_niedrig"), "le témoin du n°268 reste")
      .toContain("P-n269 Zeuge einer anderen Familie");
    expect(await cloche("material_mitgenommen"), "et l'autre aussi")
      .toContain("P-n269 zweiter Zeuge");
  });

  it("⑱ LE GARDE DE LA SENTINELLE — un plan pas encore chargé n'efface rien", async () => {
    await planungsGeste(BAU);
    await flush();
    const r = await waechterLauf([]);
    expect(r.garde, "`weeks` vide → on ne balaie pas").toBe(true);
    expect(r.entfernt).toBe(0);
    expect((await cloche()).length, "l'avis survit à un chargement incomplet").toBe(1);
  });
});
