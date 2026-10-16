// ============================================================
//  BUGS-947 / L11 · ANNEXE PARTIE B, constat 004 (P2) —
//  « 98 verts DOUBLE CLICK/IDEMP contredits par le banc ; course
//  anschlaege.erstellen » (anschlaege/repository.js:76-109).
//
//  CE BANC MESURE LA PROMESSE, PAS LE CODE : une creation idempotente rend
//  L'ACTE DEJA POSE, elle ne cree pas un doublon. Il la mesure sur les quatre
//  formes sous lesquelles un doublon peut naitre, parce qu'un « double clic »
//  n'est pas une seule chose :
//    ① deux clics SEQUENTIELS avec la meme clef ;
//    ② deux departs CONCURRENTS avec la meme clef (la vraie course : les deux
//      lisent le magasin avant que l'un ecrive) ;
//    ③ deux publications DELIBEREES, qui doivent rester deux annonces ;
//    ④ un rejeu dont la clef a ete EVINCEE par la retention `.slice(-MAX)`.
//
//  Pourquoi ça compte au-dela du bruit : chaque annonce reclame sa
//  Lesebestaetigung a toute la maison (une signature de plus par personne,
//  pour rien), et chacune pousse la retention, qui EVINCE une annonce ancienne
//  avec ses quittances (R16 A10). Un doublon coute donc une annonce vraie a
//  l'autre bout de la liste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY } from "../../../modules/anschlaege/repository.js";

const VON = { von: "W. Nya", vonRolle: "chefin" };

const publier = (opt = {}) => anschlaegeRepository.erstellen({
  titel: "Sicherheitsschuhe Pflicht", text: "Ab Montag auf allen Baustellen.",
  zielgruppe: "alle", ...VON, ...opt });

const items = async () => ((await anschlaegeRepository.list()) || {}).items || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("BUGS-947 L11 · B-004 — une creation idempotente ne fait pas de doublon", () => {
  it("① deux clics SEQUENTIELS avec la meme clef : une seule annonce", async () => {
    const a = await publier({ clientRequestId: "r-un-seul-clic" });
    const b = await publier({ clientRequestId: "r-un-seul-clic" });
    expect(a.anschlag).toBeTruthy();
    expect(b.wiederholung, "le second depart se reconnait").toBe(true);
    expect(b.anschlag.id, "et il rend L'ACTE DEJA POSE").toBe(a.anschlag.id);
    expect(await items()).toHaveLength(1);
  });

  it("② deux departs CONCURRENTS avec la meme clef : une seule annonce", async () => {
    // LA COURSE que le constat nomme : les deux appels partent AVANT que l'un
    // ait ecrit. Sans serialisation, les deux lisent un magasin vide, aucun ne
    // voit la clef de l'autre, et deux annonces naissent.
    const [a, b] = await Promise.all([
      publier({ clientRequestId: "r-course" }),
      publier({ clientRequestId: "r-course" }),
    ]);
    const liste = await items();
    expect(liste, "deux departs concurrents ont fait deux annonces").toHaveLength(1);
    expect(a.anschlag.id).toBe(b.anschlag.id);
    expect([a.wiederholung, b.wiederholung].filter(Boolean),
      "exactement un des deux est la repetition").toHaveLength(1);
  });

  it("② bis — dix departs concurrents sur la meme clef restent UNE annonce", async () => {
    const r = await Promise.all(Array.from({ length: 10 },
      () => publier({ clientRequestId: "r-dix" })));
    expect(await items()).toHaveLength(1);
    expect(new Set(r.map((x) => x.anschlag.id)).size, "tous rendent le meme acte").toBe(1);
  });

  it("③ deux publications DELIBEREES restent deux annonces", async () => {
    await publier({ clientRequestId: "r-a" });
    await publier({ clientRequestId: "r-b", titel: "Zweiter Aushang" });
    expect(await items(), "l'idempotence ne doit pas manger une annonce voulue").toHaveLength(2);
  });

  it("③ bis — sans clef, la porte ne peut pas deviner : deux annonces", async () => {
    // Declare, pas cache : une porte sans clef n'a RIEN pour reconnaitre un
    // rejeu. C'est l'emetteur qui frappe la clef (SchwarzesBrett#neuRuf), et
    // ce banc dit ce qu'il en coute quand personne ne la frappe.
    await publier();
    await publier();
    expect(await items()).toHaveLength(2);
  });

  it("④ une clef EVINCEE par la retention ne protege plus — le trou est nomme", async () => {
    // `.slice(-MAX)` coupe la tete de la liste. La clef d'idempotence vit SUR
    // l'annonce ; evincee avec elle, un rejeu tres tardif du meme envoi
    // reecrit une annonce. On mesure le fait tel qu'il est, pour qu'il soit
    // connu : MAX est a 200 et une clef d'ecran retombe au succes, donc ce
    // rejeu-la demande 200 publications entre les deux departs du MEME clic.
    const a = await publier({ clientRequestId: "r-vieux" });
    expect(a.anschlag).toBeTruthy();
    const store = MEM[ANSCHLAEGE_KEY];
    const grenze = Array.isArray(store && store.items) ? store.items.length : 0;
    expect(grenze).toBe(1);
    // On ne publie pas 200 annonces dans un banc : on retire la ligne a la
    // main, ce que la retention ferait, et on mesure la consequence.
    MEM[ANSCHLAEGE_KEY] = { ...store, items: [] };
    const b = await publier({ clientRequestId: "r-vieux" });
    expect(b.wiederholung, "la clef evincee ne protege plus").toBeFalsy();
    expect(await items(), "et le rejeu reecrit une annonce").toHaveLength(1);
    expect(b.anschlag.id).not.toBe(a.anschlag.id);
  });

  it("la garde du vide passe APRES la clef : un rejeu ne devient pas un refus", async () => {
    const a = await publier({ clientRequestId: "r-leer" });
    const b = await anschlaegeRepository.erstellen({
      titel: "", text: "", zielgruppe: "alle", ...VON, clientRequestId: "r-leer" });
    expect(b.leer, "une repetition n'est pas une saisie vide").toBeFalsy();
    expect(b.anschlag.id).toBe(a.anschlag.id);
  });
});
