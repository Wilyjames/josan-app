// ============================================================
//  LAUF 4 · lot D3 — « RIEN À DÉFAIRE » NE SONNE PAS, ET CE N'EST PAS LA
//  CONDITION QUI LE TAIT.
//
//  LA COORDINATION M'A ÉCRIT QUE CELUI-LÀ RESTE UN DÉFAUT D'APP CHEZ MOI :
//
//      « la cause 2026-11-30|gf|passage|verwaltungRepository.urlaubStornieren
//        #kontrolle reste un défaut d'app chez toi après le train 98 — elle
//        survit PARCE QUE son envoi est une CONDITION (`if (maId)`) et non une
//        boucle. Les quatre autres sont parties : leur envoi était une boucle,
//        et K2 a rempli le monde du banc. »
//
//  L'INFÉRENCE EST BONNE ET LE CAS LA DÉMENT. Mesuré sur l'arbre FUSIONNÉ
//  (socle `8a7c0a57e`), en rejouant la chaîne du 30.11 avec le banc de M4
//  lui-même (`m4-avis-les-six.test.js`, 674 gestes, 138 s) :
//
//      NOTIFICATION = PASS · avis [{ an: "ma:m15", typ: "urlaub_storniert",
//      titel: "Urlaub storniert" }] · rueckgabe { tage: 1 }
//
//  Le banc de M4 tombe donc en ROUGE, et **il tombe exactement là où M4 avait
//  écrit qu'il tomberait** : « le jour où l'une de ces portes se met à sonner,
//  c'est ICI que ça tombe — et c'est voulu : la file devra être relue. » Son
//  code de sortie 1 est le rouge qui prouve la guérison. **Je ne touche pas son
//  banc.**
//
//  POURQUOI L'AVIS MANQUAIT, ET CE N'ÉTAIT JAMAIS `if (maId)` : le geste porte
//  `maId: "m15"` — la condition était VRAIE depuis le début. Ce qui manquait,
//  c'était l'ANTRAG : sans entrée au registre `gebuchteAntraege` et sans
//  demande de libération ouverte, la porte sort par sa garde du Gate Sweep ⑦
//  (« le même storno deux fois ne rend pas les jours deux fois ») en rendant
//  `{ tage: 0, schon: true }` — AVANT tout `melde`. Un storno qui ne défait
//  rien ne sonne chez personne, et c'est juste. **La cause est donc la même que
//  pour les quatre autres : le monde du banc, pas la forme de l'envoi.**
//
//  CE BANC NE REJOUE PAS 674 GESTES POUR LE DIRE. Il prend les deux mondes et
//  les sépare : le même `maId`, le même `antragId`, le même motif — seul le
//  registre change. La clause ③ est le contre-témoin qui réfute l'inférence.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const RACINE = fileURLToPath(new URL("../../../", import.meta.url));
const MA = "m15";
const ANTRAG = "vt2609-urlaub-m15-2026-11-30";
const QUI = "Bettina Rau";
const GRUND = "Antrag storniert: Urlaub zurückgebucht";
const TYP = "urlaub_storniert";

const glocken = () => notificationsRepository.meldungenVomTyp([TYP]);

async function glockenLeeren() {
  const alle = await notificationsRepository.meldungenVomTyp([]);
  if (alle.length) await notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await verwaltungRepository.urlaubSpeichern(MA,
    { anspruch: 28, genommen: 6, uebertrag: 1, jahr: 2026 }, QUI);
  await glockenLeeren();
});

describe("D3 · le storno d'un congé : le monde décide si la cloche sonne, pas la condition", () => {
  it("① LE MONDE PLEIN : l'Antrag est au registre, le storno rend le jour ET sonne chez l'homme", async () => {
    const pose = await verwaltungRepository.urlaubVerbuchen(
      { maId: MA, antragId: ANTRAG, von: "2026-12-07", bis: "2026-12-07", akteur: QUI });
    expect(pose.tage, "un jour décompté : le monde est bien plein").toBe(1);
    await glockenLeeren();

    const r = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: QUI, grund: GRUND });
    expect(r.tage, "le jour est rendu").toBe(1);
    expect(r.schon, "ce n'est pas la sortie « rien à défaire »").toBeFalsy();

    const g = await glocken();
    expect(g, "une cloche, une seule").toHaveLength(1);
    expect(g[0].an).toBe("ma:" + MA);
    expect(g[0].typ).toBe(TYP);
    expect(g[0].id, "un id déterministe par Antrag — règle 19").toBe(`urlaub-storno:${ANTRAG}`);
  });

  it("② LE MONDE VIDE : rien au registre, aucune libération en attente — « schon », zéro jour, zéro cloche", async () => {
    const r = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: QUI, grund: GRUND });
    expect([r.tage, !!r.schon], "la garde du Gate Sweep ⑦ : rien à défaire").toEqual([0, true]);
    expect(await glocken(), "personne à prévenir : rien ne s'est défait").toHaveLength(0);
  });

  it("③ LE CONTRE-TÉMOIN : le `maId` est le MÊME et il est PRÉSENT dans les deux cas — la variable est le MONDE", async () => {
    // Le monde vide, avec maId : pas de cloche.
    const vide = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: QUI, grund: GRUND });
    const apresVide = (await glocken()).length;
    // Le monde plein, avec LE MÊME maId : cloche.
    await verwaltungRepository.urlaubVerbuchen(
      { maId: MA, antragId: ANTRAG, von: "2026-12-07", bis: "2026-12-07", akteur: QUI });
    await glockenLeeren();
    const plein = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: QUI, grund: GRUND });
    const apresPlein = (await glocken()).length;

    expect([!!vide.schon, apresVide], "monde vide, maId présent").toEqual([true, 0]);
    expect([plein.tage, apresPlein], "monde plein, LE MÊME maId présent").toEqual([1, 1]);
    // Donc : `if (maId)` est vrai des deux côtés. Il ne sépare rien.
    expect(Boolean(MA), "la condition de l'envoi, évaluée sur le geste du drehbuch").toBe(true);
  });

  it("⑤ la raison de la condition est ÉCRITE dans le fichier, et les deux chemins la portent à l'identique", () => {
    const src = readFileSync(join(RACINE, "src/modules/verwaltung/repository.js"), "utf8");
    expect(src).toContain("UN STORNO QUI NE DÉFAIT RIEN NE SONNE CHEZ PERSONNE");
    expect(src).toContain("La condition n'étouffe donc pas un avis");
    expect(src).toContain("refuse d'en fabriquer un qui n'arriverait nulle part");
    // Les deux envois de cette porte, à l'identique : même garde, même fabrique.
    const envois = src.match(/if \(maId\) await melde\(urlaubStorniertNotif\(/g) || [];
    expect(envois, "deux chemins, un seul mot").toHaveLength(2);
  });

  it("④ l'autre chemin sonne aussi : une libération ouverte sans décompte se ferme ET se dit", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern(
      { antragId: ANTRAG, maId: MA, maName: "Lena Scholz", von: "2026-12-06", bis: "2026-12-06", schichten: [] });
    await glockenLeeren();

    const r = await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: ANTRAG, akteur: QUI, grund: GRUND });
    expect([r.tage, !!r.schon], "aucun jour à rendre, mais une demande à fermer").toEqual([0, false]);
    const freigaben = await verwaltungRepository.einsatzFreigaben();
    expect(freigaben.find((f) => f.antragId === ANTRAG).status).toBe("hinfaellig");

    const g = await glocken();
    expect(g, "l'homme l'apprend sur CE chemin aussi").toHaveLength(1);
    expect([g[0].an, g[0].id]).toEqual(["ma:" + MA, `urlaub-storno:${ANTRAG}`]);
  });
});
