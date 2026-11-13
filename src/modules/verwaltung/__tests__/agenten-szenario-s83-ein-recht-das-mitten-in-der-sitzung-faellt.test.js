// ============================================================
//  05.09.2026 — BANC DE SCÉNARIO · S83 « Ein Recht, das mitten in der
//  Sitzung fällt » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md).
//
//  POURQUOI CE BANC EXISTE, ET POURQUOI LE ROUGE DU 04.09 EST PÉRIMÉ.
//
//  Le rendu du mesureur (SZENARIEN-100-LAUF/2026-09-04/83.json) est ROUGE,
//  et il dit lui-même que le MÉCANISME CENTRAL a été prouvé à l'écran :
//  deux onglets agissant comme deux sessions, droit retiré à 08:12 par un
//  clic réel, « nur lesen » lu dans la session VIVANTE de Silke SANS F5,
//  même état après F5, restitution à 08:30, aller-retour complet, Fuhrpark
//  inchangé. Ce qui restait rouge était UNE cellule : « le Lager reste
//  ouvert » — l'idée que le droit retiré serait « borné au plan ».
//
//  Or cette cellule suppose un droit « colonne Material du plan » DISTINCT
//  du droit Lager. Le mesureur avait nommé les deux lectures possibles sans
//  trancher ; sa lecture (a) était la bonne, et Proprietaire l'a tranchée le
//  05.09 — DÉCISION n° 17 (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md,
//  ligne 30) : « Non, un seul droit `material` ; le cahier se corrige. »
//  Retirer `material` ferme donc le Lager ET la colonne du plan. Le rouge
//  portait sur une prémisse que la maison a tranchée autrement : il est
//  PÉRIMÉ, et le cahier a été corrigé le même jour.
//
//  CE BANC NE DÉSARME RIEN — IL RESSERRE. Là où le rendu du 04.09 attendait
//  « le Lager reste ouvert », ce banc exige l'inverse, en CITANT la décision
//  qui le veut : les deux surfaces se ferment ensemble, et se rouvrent
//  ensemble. Tout se joue sur les PORTES RÉELLES — la matrice réglable
//  (`SCHREIB_BEREICHE`, `schreibRechteFehler`, `schreibRollen`), la lecture
//  de `schreibRechte` en session vivante, et les portes du magasin
//  (`materialRepository`) — sur le magasin en mémoire (MEM/DEMO de
//  lib/storage.js). Aucun réseau, aucune base d'exploitation, aucun écran.
//
//  LES QUATRE FAITS PROUVÉS ICI :
//   ① le droit retiré vaut IMMÉDIATEMENT pour la PORTE, pas seulement pour
//      l'écran — la porte du magasin refuse, avec un motif, au même tick ;
//   ② il vaut AUSSI après un rechargement — la règle vit dans le magasin
//      partagé (`app:stammdaten`), pas dans la session ;
//   ③ le retrait de `material` ferme le Lager ET la colonne Material du
//      plan (décision n° 17) — une seule autorité, deux surfaces ;
//   ④ l'aller-retour rend EXACTEMENT l'état de départ.
//  Plus la CONTRE-ÉPREUVE : le droit voisin `fuhrpark` n'est pas touché,
//  aucun autre domaine ne bouge d'un rôle, et la ligne d'Andrei ne bouge
//  pas d'un octet.
//
//  Le détail des cloches de ce geste est épinglé par
//  `agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung` (⑥) ; on ne le
//  redouble pas ici, on vérifie seulement que le geste n'est pas muet.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../material/repository.js";
import { _resetDemo as glockenZuruecksetzen } from "../../notifications/repository.js";
import {
  SCHREIB_BEREICHE, MATERIAL_SCHREIBT, DISPO_PLAN_SCHREIBT, FUHRPARK_SCHREIBT,
  schreibRollen, darfSchreiben, schreibRechteFehler,
  unentziehbar, darfFuhrparkSchreiben, BETRIEBSREGELN_ROLLEN } from "../../../lib/roles.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const MAT_TUER = readFileSync(new URL("../../material/repository.js", import.meta.url), "utf8");

const STAMM_KEY = "app:stammdaten";
const ART = "p-s83-atws-07";
const BAU = "P-S83-BAU-HANAU";
const SILKE = "Silke Weber";        // profil `material`
const ANDREI = "Andrei Popescu";    // Mitarbeiter, 5 h de route, sous la pluie
const KEIN_RECHT = "Nur die Materialverwaltung darf eine Buchung korrigieren";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  glockenZuruecksetzen();
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ART, name: "S83 Atemschutz", kategorie: "psa",
      einheit: "Stück", bestand: 12, mindest: 1, preis: 90 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

// ------------------------------------------------------------
//  LE TABLEAU DES SCHREIBRECHTE, tel que Tobias le manie à 08:12 et 08:30.
//  Modelé sur `rechtUmschalten` / `rechteSetzen` (App.jsx) : la liste
//  courante est relue, la case est décochée, le VALIDATEUR parle AVANT
//  d'enregistrer, et seule la clé du domaine touché entre dans les
//  Stammdaten partagées.
// ------------------------------------------------------------
const rechteLesen = async () => ((await sGet(STAMM_KEY, {})) || {}).schreibrechte || null;

async function rechtUmschalten(bereich, rolle, an) {
  const jetzt = schreibRollen(bereich, await rechteLesen());
  const liste = an ? [...jetzt, rolle] : jetzt.filter((r) => r !== rolle);
  const fehler = schreibRechteFehler(bereich, liste);
  if (fehler) return { gespeichert: false, fehler };
  const sd = (await sGet(STAMM_KEY, {})) || {};
  await sSet(STAMM_KEY, { ...sd, schreibrechte: { ...(sd.schreibrechte || {}), [bereich]: liste } });
  return { gespeichert: true, fehler: null };
}

// ------------------------------------------------------------
//  LA SESSION DE SILKE. `tempsReel` est la relecture d'`app:stammdaten` que
//  le cycle temps réel d'App.jsx déclenche à CHAQUE écriture partagée — la
//  session ne meurt pas, elle réapprend. `nachF5` est le rechargement : une
//  session neuve, construite du magasin, rien d'autre.
// ------------------------------------------------------------
const tempsReel = async (s) => { s.schreibRechte = await rechteLesen(); return s; };
const nachF5 = async (drole) => tempsReel({ drole, schreibRechte: null });

/** Surface ① — la colonne Material du Wochenplan (`kannMaterial`, App.jsx). */
const kannPlanMaterial = (s) => darfSchreiben("material", s.drole, s.schreibRechte);

/** Surface ② — le Lager, par la porte réelle du magasin. */
const lagerKorrektur = (s, id, menge) => materialRepository.bewegungMengeKorrigieren(
  id, menge, "S83 — Menge falsch getippt", SILKE,
  { rolle: s.drole, schreibRechte: s.schreibRechte });

const ausgabeBuchen = () => materialRepository.bewegungBuchen({
  artikelId: ART, typ: "ausgabe", baustelle: BAU, menge: 2, wer: SILKE,
  empfaenger: ANDREI, empfaengerId: "p-s83-ma-03" });

const bewegung = (id) => (MEM[MATERIAL_KEY].bewegungen || []).find((b) => b.id === id);

// ============================================================
//  ① 08:00 — LE SOL : UN SEUL DROIT OUVRE LES DEUX SURFACES
// ============================================================
describe("S83 ① 08:00 — le sol : Silke écrit le Lager ET la colonne Material par UN SEUL droit", () => {
  it("l'état de départ est le standard `MATERIAL_SCHREIBT`, à l'ordre et au caractère près", () => {
    expect(schreibRollen("material", null)).toEqual(MATERIAL_SCHREIBT);
    expect(darfSchreiben("material", "material", null)).toBe(true);
  });

  it("Silke n'a JAMAIS eu le domaine `plan` — son écriture au plan est la seule colonne Material", () => {
    // C'est le pivot de la décision n° 17 : `DISPO_PLAN_SCHREIBT` ne porte pas
    // `material`. « Retirer à material le droit d'écriture sur le Wochenplan »
    // ne peut donc désigner qu'une seule case du tableau : le domaine
    // `material` — celui-là même qui ouvre le Lager.
    expect(DISPO_PLAN_SCHREIBT).not.toContain("material");
    expect(darfSchreiben("plan", "material", null)).toBe(false);
  });

  it("il n'existe AUCUN domaine séparé pour la colonne Material du plan (décision n° 17)", () => {
    const bereiche = Object.keys(SCHREIB_BEREICHE);
    expect(bereiche).toContain("plan");
    expect(bereiche).toContain("material");
    expect(bereiche.filter((b) => b.includes("plan") && b.includes("material"))).toEqual([]);
    // Et la colonne du plan est bien gouvernée par le domaine `material` :
    expect(APP).toContain('const kannMaterial=darfSchreiben("material",drole,schreibRechte);');
  });

  it("les deux surfaces s'ouvrent : la colonne du plan, et la porte réelle du magasin", async () => {
    const silke = await nachF5("material");
    expect(kannPlanMaterial(silke)).toBe(true);
    const aus = await ausgabeBuchen();
    const neu = await lagerKorrektur(silke, aus.id, 5);
    expect(neu.menge).toBe(5);
    expect(bewegung(aus.id).menge).toBe(5);
  });
});

// ============================================================
//  ② 08:12–08:13 — LE RETRAIT VAUT POUR LA PORTE, PAS SEULEMENT POUR L'ÉCRAN
// ============================================================
describe("S83 ② 08:12 le retrait s'écrit · 08:13 la porte le sait, sans F5", () => {
  it("Tobias décoche `material` : la saisie passe le validateur et s'enregistre", async () => {
    const r = await rechtUmschalten("material", "material", false);
    expect(r).toEqual({ gespeichert: true, fehler: null });
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire » ; le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) et garde les deux VUES. Clause remplacee 1:1.
    expect((await rechteLesen()).material).toEqual(["master", "chefin", "einsatzleiter"]);
  });

  // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter ») — `unentziehbar` filtre `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
  it("il ne peut retirer la Geschäftsführung — la protection Q9 tient, resserree", () => {
    expect(unentziehbar("material")).toEqual(["master", "chefin"]);
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(unentziehbar("material").every((r) => BETRIEBSREGELN_ROLLEN.includes(r))).toBe(true);
    const fehler = schreibRechteFehler("material", ["einsatzleiter"]);
    expect(fehler).toMatch(/^Diese Profile behalten ihr Schreibrecht: /);
  });

  it("08:13 SANS RECHARGER : la session vivante relit la matrice et la colonne passe en lecture seule", async () => {
    const silke = await nachF5("material");
    expect(kannPlanMaterial(silke)).toBe(true);
    await rechtUmschalten("material", "material", false);   // l'autre navigateur écrit
    await tempsReel(silke);                                  // le cycle temps réel, pas un F5
    expect(kannPlanMaterial(silke)).toBe(false);
  });

  it("LA PORTE, PAS L'ÉCRAN : le magasin refuse au même instant, et le refus DIT pourquoi", async () => {
    const silke = await nachF5("material");
    const aus = await ausgabeBuchen();
    await rechtUmschalten("material", "material", false);
    await tempsReel(silke);
    // Un bouton grisé sans motif est une panne déguisée en règle (signature
    // d'échec du scénario) : la porte NOMME son refus.
    await expect(lagerKorrektur(silke, aus.id, 5)).rejects.toThrow(KEIN_RECHT);
    expect(bewegung(aus.id).menge).toBe(2);                  // et le magasin n'a pas bougé
  });

  it("la réponse ne dépend d'aucune constante capturée au démarrage : même tick, deux verdicts", () => {
    const avant = { material: [...MATERIAL_SCHREIBT] };
    const apres = { material: ["master", "chefin", "teamleiter", "einsatzleiter"] };
    expect(darfSchreiben("material", "material", avant)).toBe(true);
    expect(darfSchreiben("material", "material", apres)).toBe(false);
  });

  it("le mécanisme qui porte le retrait jusqu'à la session vivante est câblé dans App.jsx", () => {
    // La matrice est relue à chaque render depuis les Stammdaten partagées …
    expect(APP).toContain("const schreibRechte=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;");
    // … `app:stammdaten` fait partie du cycle de rafraîchissement …
    expect(APP).toContain('lade("app:stammdaten"');
    // … et ce cycle est réveillé À L'INSTANT par le temps réel, pas au F5.
    expect(APP).toMatch(/window\.storage\.subscribe\(planifie\)/);
  });
});

// ============================================================
//  ③ 08:14 — DÉCISION n° 17 : LE RETRAIT FERME LES DEUX SURFACES
// ============================================================
describe("S83 ③ 08:14 — retirer `material` ferme le Lager ET la colonne du plan (décision n° 17)", () => {
  // Le rendu du 04.09 attendait ici « le Lager reste ouvert ». Proprietaire a
  // tranché le 05.09 : un seul droit `material`. Le banc exige donc
  // l'inverse de l'ancien attendu, et il cite la décision qui le veut.
  it("les DEUX surfaces refusent sous une seule et même surcharge", async () => {
    const silke = await nachF5("material");
    const aus = await ausgabeBuchen();
    await rechtUmschalten("material", "material", false);
    await tempsReel(silke);
    expect(kannPlanMaterial(silke)).toBe(false);                       // la colonne du plan
    await expect(lagerKorrektur(silke, aus.id, 5)).rejects.toThrow(KEIN_RECHT); // le Lager
  });

  it("les quatre portes gardées du magasin refusent, toutes avec le même motif", async () => {
    await rechtUmschalten("material", "material", false);
    const ov = await rechteLesen();
    const opt = { rolle: "material", schreibRechte: ov };
    await expect(materialRepository.bewegungMengeKorrigieren("x", 3, "g", SILKE, opt))
      .rejects.toThrow(KEIN_RECHT);
    await expect(materialRepository.annahmeKorrigieren("x", { annahme: "voll", grund: "g" }, SILKE, opt))
      .rejects.toThrow(KEIN_RECHT);
    await expect(materialRepository.stornoAufheben("x", "g", SILKE, opt))
      .rejects.toThrow(KEIN_RECHT);
    await expect(materialRepository.verlustBuchen({ artikelId: ART, art: "verlust",
      baustelle: BAU, menge: 1, grund: "g", wer: SILKE, ...opt })).rejects.toThrow(KEIN_RECHT);
  });

  it("UNE SEULE AUTORITÉ, DEUX SURFACES : les deux lisent le même domaine `material`", () => {
    // Le magasin :
    expect(MAT_TUER).toContain('darfSchreiben("material", clean(rolle), schreibRechte)');
    // La colonne du plan : le calcul du droit, puis l'écriture qui s'y arrête,
    // puis les champs qui passent en lecture seule.
    expect(APP).toContain('const kannMaterial=darfSchreiben("material",drole,schreibRechte);');
    expect(APP).toContain("const mutMat=(fn,tagWert)=>{if(!kannMaterial)return;");
    expect(APP).toMatch(/readOnly=\{!kannMaterial\}/);
    expect(APP).toMatch(/disabled=\{!kannMaterial\}/);
  });

  it("la fermeture est BORNÉE : le plan lui-même ne bouge pas, ses planificateurs écrivent toujours", async () => {
    await rechtUmschalten("material", "material", false);
    const ov = await rechteLesen();
    expect(schreibRollen("plan", ov)).toEqual(DISPO_PLAN_SCHREIBT);
    expect(darfSchreiben("plan", "einsatzleiter", ov)).toBe(true);
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire » ; le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) et garde les deux VUES. Clause remplacee 1:1.
    expect(darfSchreiben("plan", "teamleiter", ov)).toBe(false);
  });
});

// ============================================================
//  ④ 08:16 — LE F5 NE CHANGE RIEN : LA RÈGLE VIT DANS LE MAGASIN PARTAGÉ
// ============================================================
describe("S83 ④ 08:16 — après rechargement, même verdict sur les deux surfaces", () => {
  it("la session neuve trouve la même règle, et les deux refus sont identiques", async () => {
    const vivante = await nachF5("material");
    const aus = await ausgabeBuchen();
    await rechtUmschalten("material", "material", false);
    await tempsReel(vivante);

    const neu = await nachF5("material");                    // F5
    expect(neu.schreibRechte).toEqual(vivante.schreibRechte);
    expect(kannPlanMaterial(neu)).toBe(kannPlanMaterial(vivante));
    expect(kannPlanMaterial(neu)).toBe(false);
    await expect(lagerKorrektur(neu, aus.id, 5)).rejects.toThrow(KEIN_RECHT);
    expect(bewegung(aus.id).menge).toBe(2);
  });

  it("le rechargement ne RESTITUE rien — la surcharge est dans les Stammdaten, pas dans l'onglet", async () => {
    await rechtUmschalten("material", "material", false);
    const gespeichert = (await sGet(STAMM_KEY, {})).schreibrechte;
    expect(gespeichert.material).toEqual(["master", "chefin", "einsatzleiter"]);
    const neu = await nachF5("material");
    expect(neu.schreibRechte.material).toEqual(gespeichert.material);
  });
});

// ============================================================
//  ⑤ 08:30–08:31 — L'ALLER-RETOUR REND EXACTEMENT L'ÉTAT DE DÉPART
// ============================================================
describe("S83 ⑤ 08:30 Tobias rend le droit · 08:31 les deux surfaces rouvrent ensemble", () => {
  it("la liste restituée est EXACTEMENT `MATERIAL_SCHREIBT`, à l'ordre près", async () => {
    await rechtUmschalten("material", "material", false);
    await rechtUmschalten("material", "material", true);
    expect((await rechteLesen()).material).toEqual(MATERIAL_SCHREIBT);
    expect(schreibRollen("material", await rechteLesen())).toEqual(schreibRollen("material", null));
  });

  it("l'aller-retour est la preuve : refusé au milieu, accepté aux deux bouts", async () => {
    const silke = await nachF5("material");
    const aus = await ausgabeBuchen();

    await rechtUmschalten("material", "material", false);            // 08:12
    await tempsReel(silke);
    expect(kannPlanMaterial(silke)).toBe(false);
    await expect(lagerKorrektur(silke, aus.id, 5)).rejects.toThrow(KEIN_RECHT);

    await rechtUmschalten("material", "material", true);             // 08:30
    await tempsReel(silke);
    expect(kannPlanMaterial(silke)).toBe(true);                      // 08:31, la colonne
    const neu = await lagerKorrektur(silke, aus.id, 5);              // 08:31, le Lager
    expect(neu.menge).toBe(5);
  });

  it("effacer la surcharge rend le standard — et la matrice entière retrouve son état de départ", async () => {
    const vorher = Object.fromEntries(
      Object.keys(SCHREIB_BEREICHE).map((b) => [b, schreibRollen(b, null)]));
    await rechtUmschalten("material", "material", false);
    await sSet(STAMM_KEY, { ...(await sGet(STAMM_KEY, {})), schreibrechte: {} });  // « Standard »
    const ov = await rechteLesen();
    for (const b of Object.keys(SCHREIB_BEREICHE))
      expect(schreibRollen(b, ov), `domaine ${b}`).toEqual(vorher[b]);
  });
});

// ============================================================
//  ⑥ LA CONTRE-ÉPREUVE — CE QUI NE DOIT PAS BOUGER, ET NE BOUGE PAS
// ============================================================
describe("S83 ⑥ contre-épreuve — le voisin `fuhrpark` n'est pas touché", () => {
  it("`fuhrpark` garde son standard entier, et sa porte dédiée répond comme avant", async () => {
    await rechtUmschalten("material", "material", false);
    const ov = await rechteLesen();
    expect(schreibRollen("fuhrpark", ov)).toEqual(FUHRPARK_SCHREIBT);
    expect(schreibRollen("fuhrpark", ov)).toEqual(schreibRollen("fuhrpark", null));
    expect(darfFuhrparkSchreiben("fuhrpark", ov)).toBe(true);
    expect(darfFuhrparkSchreiben("material", ov)).toBe(false);   // hier comme aujourd'hui
  });

  it("aucun autre domaine de la matrice ne perd ni ne gagne un seul rôle", async () => {
    await rechtUmschalten("material", "material", false);
    const ov = await rechteLesen();
    for (const b of Object.keys(SCHREIB_BEREICHE)) {
      if (b === "material") continue;
      expect(schreibRollen(b, ov), `domaine ${b}`).toEqual(schreibRollen(b, null));
    }
  });

  it("le retrait vise UN profil, pas le domaine : l'Einsatzleitung écrit encore le Material", async () => {
    await rechtUmschalten("material", "material", false);
    const ov = await rechteLesen();
    expect(darfSchreiben("material", "einsatzleiter", ov)).toBe(true);
    // 24.10.2026, ORDRE DE PROPRIETAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire » ; le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) et garde les deux VUES. Clause remplacee 1:1.
    expect(darfSchreiben("material", "teamleiter", ov)).toBe(false);
    expect(darfSchreiben("material", "material", ov)).toBe(false);
  });

  it("08:20 — la ligne d'Andrei ne bouge pas d'un octet pendant tout le ballet", async () => {
    const silke = await nachF5("material");
    const aus = await ausgabeBuchen();
    const seine = JSON.stringify(bewegung(aus.id));

    await rechtUmschalten("material", "material", false);
    await tempsReel(silke);
    await expect(lagerKorrektur(silke, aus.id, 5)).rejects.toThrow(KEIN_RECHT);
    await rechtUmschalten("material", "material", true);
    await tempsReel(silke);

    expect(JSON.stringify(bewegung(aus.id))).toBe(seine);
    expect(bewegung(aus.id).empfaenger).toBe(ANDREI);
  });
});

// ============================================================
//  ⑦ LE GESTE N'EST PAS MUET — la maison l'apprend deux fois (08:12, 08:30)
//  Le détail des cloches est épinglé par le banc S31 (⑥) ; ici on tient
//  seulement que la porte trace et sonne, et qu'elle ne dit jamais le rien.
// ============================================================
describe("S83 ⑦ Verlauf et cloche — un droit ne change jamais en silence", () => {
  it("le geste laisse sa ligne de Verlauf, et un non-changement n'en laisse aucune", () => {
    expect(APP).toContain('aktion:"schreibrechte_geaendert"');
    const i = APP.indexOf("const rechteSpur=(bereich,vorher,nachher)=>{");
    expect(i).toBeGreaterThan(-1);
    expect(koerperAb(APP, i)).toMatch(/if\(vorher===nachher\)return;/);
  });

  it("la cloche part chez ceux qui répondent de la maison, ET chez le profil touché", () => {
    expect(APP).toMatch(/\["master","chefin"\]\.forEach\(ziel=>\{/);
    expect(APP).toMatch(/an:"dispo:"\+rolle,typ:"recht_geaendert"/);
  });
});
