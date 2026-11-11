// ============================================================
//  11.11.2026 · FAUTE TROUVÉE À LA REVUE DU MODULE (M1.c-material) —
//  UN PROFIL QUI NE VOIT PAS L'ARGENT EFFAÇAIT L'ARGENT, EN SILENCE.
//
//  LE CHEMIN. `MATERIAL_SCHREIBT` (roles.js) et `MIETE_GELD_ROLLEN`
//  (miete.js) ne sont pas le même ensemble DÈS QU'UN DROIT D'ÉCRITURE EST
//  ACCORDÉ À LA MAIN : un Teamleiter avec `schreibRechte: { material:
//  ["teamleiter"] }` peut écrire dans Material sans avoir `mieteGeldSicht`.
//  L'écran ne lui montre ni Preis ni Nebenkosten (`MaterialMiete.jsx`, tout
//  le bloc est derrière `geld`), mais « ✎ Bearbeiten » lui recopie la
//  location entière dans le brouillon (`entwurfAus`, mieteGesten.js:33) —
//  et `z(n.betrag)` rend "" pour un montant ABSENT de ce qu'il a lu.
//  `mieteNormieren` (miete.js:253) JETTE toute ligne de Nebenkosten dont le
//  montant est "" ou null. Conséquence : il change la Notiz, il enregistre,
//  et TOUTES les Nebenkosten de la location disparaissent — la Kaution avec.
//  `kautionStand` rend alors null (montant 0) : la location sort de la liste
//  « Kaution offen », c'est-à-dire exactement l'argent « que personne ne
//  voit » que la décision n°34 existe pour empêcher.
//
//  QUAND. Aujourd'hui, si un client rend une location sans les montants
//  (import, client ancien, écran futur). ET À COUP SÛR dès que
//  l'interrupteur de 20261111422000 (M2.s-flotte) est mis : cette règle
//  retire `nebenkosten[].betrag` aux profils sans `mieteGeldSicht`, donc ce
//  qu'ils LISENT n'a plus de montant du tout.
//
//  LA RÈGLE POSÉE : sur une MODIFICATION, un appelant sans `mieteGeldSicht`
//  ne change pas les champs d'argent — ils sont repris au magasin. Il garde
//  tout son droit d'écriture sur le reste (aucun droit retiré, aucun
//  élargi) ; la CRÉATION ne change pas (il crée sans prix, comme avant).
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { mieteGeldSicht, kaution, mietKosten } from "../miete.js";
import { entwurfAus } from "../mieteGesten.js";
import { kautionStand, kautionOffenListe } from "../mieteKaution.js";

const GELD = { rolle: "material", schreibRechte: null };
// Écrit dans Material, mais ne voit pas les montants.
const OHNE = { rolle: "teamleiter", schreibRechte: { material: ["teamleiter"] } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});

const anlegen = () => materialRepository.mieteSpeichern({ daten: { bezeichnung: "Rüttelplatte", menge: "1",
  vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20",
  preisArt: "tag", preis: "30", nebenkosten: [{ art: "kaution", betrag: "500" }, { art: "lieferung", betrag: "80" }] },
  wer: "Nadja Lager", ...GELD });
const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
/** Ce que le serveur de 422000 laisse voir à un profil sans `mieteGeldSicht`. */
const ohneBetraege = (m) => ({ ...m, nebenkosten: (m.nebenkosten || []).map(({ betrag, ...rest }) => { void betrag; return rest; }) });

describe("le Teamleiter avec droit d'écriture sur Material n'a pas la vue des montants", () => {
  it("c'est bien le cas de figure : il écrit, il ne voit pas l'argent", async () => {
    expect(mieteGeldSicht("teamleiter")).toBe(false);
    expect(mieteGeldSicht("material")).toBe(true);
    const a = await anlegen();
    // Il peut écrire : la porte ne le refuse pas.
    await expect(materialRepository.mieteSpeichern({ daten: { ...entwurfAus(await lesen(a.id)), notiz: "Schlüssel beim Wachmann" }, wer: "T. Leiter", ...OHNE }))
      .resolves.toMatchObject({ id: a.id });
  });
});

describe("une modification par un profil sans vue des montants n'efface pas l'argent", () => {
  it("le brouillon tiré d'une lecture SANS montants garde quand même les Nebenkosten et la Kaution", async () => {
    const a = await anlegen();
    expect(kaution(await lesen(a.id))).toBe(500);
    // Le brouillon de l'écran, tiré de ce qu'il a LU (montants retirés par 422000).
    const entwurf = entwurfAus(ohneBetraege(await lesen(a.id)));
    expect(entwurf.nebenkosten.map((n) => n.betrag)).toEqual(["", ""]);   // la cause
    await materialRepository.mieteSpeichern({ daten: { ...entwurf, notiz: "Schlüssel beim Wachmann" }, wer: "T. Leiter", ...OHNE });
    const m = await lesen(a.id);
    expect(m.notiz).toBe("Schlüssel beim Wachmann");                      // son geste a bien eu lieu
    expect(m.nebenkosten.map((n) => [n.art, n.betrag])).toEqual([["kaution", 500], ["lieferung", 80]]);
    expect(kaution(m)).toBe(500);
    expect(kautionStand(m)).toMatchObject({ betrag: 500, status: "offen" });
    expect(kautionOffenListe([m]).map((x) => x.id)).toEqual([a.id]);       // la Kaution ne sort pas de la liste
  });

  // `MaterialMiete.jsx:79` remplace un prix vide par « 0 » pour un profil sans
  // vue des montants (sinon la porte refuserait « Der Preis muss eine Zahl ab 0
  // sein »). C'est le chemin RÉEL de l'écran : sans la règle, le prix de la
  // location tombait donc à 0 — et avec lui tout le coût de la location.
  it("le prix ne tombe pas à 0 par le « 0 » que l'écran met à sa place", async () => {
    const a = await anlegen();
    const entwurf = entwurfAus(await lesen(a.id));
    await materialRepository.mieteSpeichern({ daten: { ...entwurf, preis: "0", preisArt: "pauschal", notiz: "x" }, wer: "T. Leiter", ...OHNE });
    const m = await lesen(a.id);
    expect(m.notiz).toBe("x");
    expect(m.preis).toBe(30);
    expect(m.preisArt).toBe("tag");
    expect(mietKosten(m, "2026-11-10").gesamt).toBeGreaterThan(0);
  });

  it("un prix VIDE reste refusé à voix haute (il n'est pas rangé en 0 en douce)", async () => {
    const a = await anlegen();
    const entwurf = entwurfAus(await lesen(a.id));
    await expect(materialRepository.mieteSpeichern({ daten: { ...entwurf, preis: "" }, wer: "T. Leiter", ...OHNE })).rejects.toThrow(/Preis/);
    expect((await lesen(a.id)).preis).toBe(30);
  });

  it("le même geste par un profil QUI voit les montants reste libre de les changer", async () => {
    const a = await anlegen();
    const entwurf = entwurfAus(await lesen(a.id));
    await materialRepository.mieteSpeichern({ daten: { ...entwurf, preis: "45", nebenkosten: [{ art: "kaution", betrag: "600" }] }, wer: "Nadja Lager", ...GELD });
    const m = await lesen(a.id);
    expect(m.preis).toBe(45);
    expect(kaution(m)).toBe(600);
    expect(m.nebenkosten).toHaveLength(1);
  });

  it("la CRÉATION par un profil sans vue des montants ne change pas (sans prix, sans Nebenkosten)", async () => {
    const neu = await materialRepository.mieteSpeichern({ daten: { bezeichnung: "Bauzaun", menge: "10",
      vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord", beginn: "2026-11-02", rueckgabeGeplant: "2026-11-30",
      preisArt: "tag", preis: "0", nebenkosten: [] }, wer: "T. Leiter", ...OHNE });
    expect(neu.preis).toBe(0);
    expect(neu.nebenkosten).toEqual([]);
    expect(kautionStand(neu)).toBe(null);
  });
});
