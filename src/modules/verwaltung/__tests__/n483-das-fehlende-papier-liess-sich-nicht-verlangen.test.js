// ============================================================
//  n°483 — LA VERWALTUNG VOYAIT LE TROU ET NE POUVAIT PAS RÉCLAMER LA PIÈCE.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°12, jugé « partiel » : « le geste existe au Datencenter, pas sur le radar
//  ni l'Unterlagenkasten de la Verwaltung »).
//
//  CE QUI SE PASSAIT. Le geste vivait au Datencenter
//  (`datencenterRepository.unterlageAnfordern`) et nulle part ailleurs. Or les
//  deux écrans où la Verwaltung VOIT le trou sont ses radars (« Bahnarzt
//  (fehlt) », « läuft demnächst ab ») et l'Unterlagenkasten : elle lisait le
//  manque et devait changer d'écran pour y répondre. Et quand la pièce
//  n'existe pas encore — le cas du radar, précisément — la porte du centre
//  REFUSE : `if (!dokId || !maId) return null`. Il n'y avait donc aucun chemin.
//
//  POURQUOI UNE PORTE ICI ET PAS UN APPEL À CELLE DU CENTRE : celle-là exige
//  un document du centre (`herkunft.view === "stamm"`). Sur le radar, c'est un
//  TYPE qu'on réclame. Fabriquer à la main un document de la forme d'un autre
//  module pour appeler sa porte tiendrait jusqu'au premier changement de forme.
//
//  ET UN MANQUE QUI LE RENDAIT IMPOSSIBLE, trouvé en le faisant : un motif de
//  blocage ne portait que le LIBELLÉ du type (`typName`), jamais son id. Rien
//  ne pouvait donc agir dessus. `typId` entre dans le motif — une donnée, pas
//  une phrase, et c'est ce que le banc des six langues garde.
//
//  ART. 9 DSGVO : la cloche ne nomme PAS le type, comme celle de
//  `dokumentPruefen` (« un Attest nommé dans une cloche que d'autres relisent
//  rouvrirait la fuite du n°403 »). Elle dit qu'une pièce est attendue, et
//  l'écran de l'homme montre laquelle. La note de la Verwaltung, elle, voyage
//  telle quelle : c'est elle qui l'écrit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { maPlanbar, laeuftAbListe } from "../logic.js";
import { tt, setActiveLang } from "../../../i18n.js";

const SCHIRM = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const MA = "m01";

/** Un type exigé pour une fonction, et rien de déposé : le cas du radar. */
const typLegen = async (name = "Bahnarzt-Untersuchung n483", pflicht = true) => {
  const t = await V.dokumentTypSpeichern({ name, kategorie: "medizinisch", pflicht });
  const S = await sGet(VERWALTUNG_KEY, {});
  return (t && t.id) || (S.dokumentTypen || []).find((x) => x.name === name).id;
};

describe("n°483 · la pièce qui manque se réclame, depuis là où on voit qu'elle manque", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); });

  it("① LE MANQUE QUI RENDAIT LE GESTE IMPOSSIBLE : un motif nomme désormais son type", () => {
    const typ = { id: "t-n483", name: "Bahnarzt", pflicht: true };
    const dok = [{ id: "d-n483", mitarbeiterId: MA, typId: "t-n483", ablaufAm: "2020-01-01",
      createdAt: "2019-01-01T00:00:00.000Z", deletedAt: null }];
    const g = maPlanbar(dok, [typ], [], new Date("2026-12-02T08:00:00.000Z")).gruende[0];
    expect(g.typId, "l'id du type, pour pouvoir agir dessus").toBe("t-n483");
    expect(g.typName, "et son libellé, pour pouvoir le lire").toBe("Bahnarzt");
    expect(g.dokumentId).toBe("d-n483");
    // Un type JAMAIS déposé (le cas du radar) nomme son type et aucun document.
    const fehlt = maPlanbar([], [typ], [], new Date("2026-12-02T08:00:00.000Z"),
      { dokumentRegel: "auch_fehlend" }).gruende[0];
    expect(fehlt.typId).toBe("t-n483");
    expect(fehlt.dokumentId, "rien n'est déposé : il n'y a pas de pièce à nommer").toBe(null);
    expect(fehlt.fehlt).toBe(true);
  });

  it("② la porte réclame un TYPE, même quand aucune pièce n'existe", async () => {
    setVerlaufAkteur({ name: "Wilfrid", rolle: "verwaltung" });
    const typId = await typLegen();
    const r = await V.dokumentAnfordern({ mitarbeiterId: MA, typId, akteur: "Wilfrid" });
    expect(r.angefordert).toBe(true);
    expect(r.an).toBe(MA);
    const m = (await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || [];
    expect(m.length, "une cloche part").toBe(1);
    expect(m[0].an).toBe("ma:" + MA);
    expect(m[0].titel).toBe("Dokument angefordert");
    expect(m[0].text, "sans note, la maison dit la sienne").toMatch(/Personalakte hochladen/);
    // Art. 9 : la cloche ne nomme pas le type.
    expect(m[0].text, "le type n'est pas dans la cloche").not.toMatch(/Bahnarzt/);
    expect(m[0].titel).not.toMatch(/Bahnarzt/);
    // Le journal, lui, nomme la pièce — c'est son métier.
    const e = (await verlaufListe()).find((x) => x.aktion === "dokument_angefordert");
    expect(e, "la demande est tracée").toBeTruthy();
    expect(e.details.typId).toBe(typId);
    expect(e.details.typName).toMatch(/Bahnarzt/);
    expect(e.vorher, "aucune pièce déposée").toBe("fehlt");
    expect(e.nachher).toBe("angefordert");
  });

  it("③ la note de la Verwaltung voyage telle quelle, et la pièce existante est nommée au journal", async () => {
    const typId = await typLegen("Führerschein n483", false);
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA, typId, ausgestelltAm: "2020-01-02" });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId, dokumentId: d.id,
      akteur: "Wilfrid", notiz: "Verlängerung angefordert" });
    const m = (await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || [];
    expect(m[0].text, "sa phrase, mot pour mot").toBe("Verlängerung angefordert");
    const e = (await verlaufListe()).find((x) => x.aktion === "dokument_angefordert");
    expect(e.details.dokumentId).toBe(d.id);
    expect(e.vorher, "la pièce est là, c'est un renouvellement").toBe("vorhanden");
    expect(e.grund).toBe("Verlängerung angefordert");
  });

  it("④ la même demande deux fois ne se raconte pas deux fois", async () => {
    const typId = await typLegen();
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId, akteur: "Wilfrid", notiz: "bitte" });
    const nach1 = (await verlaufListe()).filter((x) => x.aktion === "dokument_angefordert").length;
    const r2 = await V.dokumentAnfordern({ mitarbeiterId: MA, typId, akteur: "Wilfrid", notiz: "bitte" });
    expect(r2.unveraendert, "l'homme n'a rien reçu de neuf").toBe(true);
    expect((await verlaufListe()).filter((x) => x.aktion === "dokument_angefordert").length,
      "et le dossier ne dit pas « redemandé »").toBe(nach1);
    // Une AUTRE note est une autre demande : elle part, et elle se trace.
    const r3 = await V.dokumentAnfordern({ mitarbeiterId: MA, typId, akteur: "Wilfrid", notiz: "dritte Mahnung" });
    expect(r3.unveraendert).toBeUndefined();
    expect((await verlaufListe()).filter((x) => x.aktion === "dokument_angefordert").length).toBe(nach1 + 1);
  });

  it("⑤ elle refuse ce qu'elle ne peut pas réclamer, plutôt que de sonner dans le vide", async () => {
    const typId = await typLegen();
    await expect(V.dokumentAnfordern({ typId }), "sans porteur").rejects.toThrow(/Mitarbeiter/);
    await expect(V.dokumentAnfordern({ mitarbeiterId: MA }), "sans type").rejects.toThrow(/Dokumenttyp/);
    await expect(V.dokumentAnfordern({ mitarbeiterId: MA, typId: "t-inventé" }),
      "un type que le catalogue ne connaît pas").rejects.toThrow(/gibt es nicht mehr/);
    expect(((await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || []).length,
      "aucune cloche n'est partie").toBe(0);
    // Un type retiré du catalogue ne se réclame plus non plus.
    await V.dokumentTypLoeschen(typId, "Wilfrid", "Banc n483");
    await expect(V.dokumentAnfordern({ mitarbeiterId: MA, typId })).rejects.toThrow(/gibt es nicht mehr/);
  });

  it("⑥ les TROIS écrans emploient le même bouton, écrit une seule fois", () => {
    expect(SCHIRM.split("function AnfordernKnopf(").length - 1, "un seul bouton").toBe(1);
    expect(SCHIRM.split("<AnfordernKnopf ").length - 1, "trois emplois : deux radars et le Kasten").toBe(3);
    expect(SCHIRM).toContain('data-anker="verwaltung.dokument-anfordern"');
    // Les radars sont des conteneurs cliquables : le clic du bouton ne doit
    // pas ouvrir le dossier derrière lui.
    const i = SCHIRM.indexOf("function AnfordernKnopf(");
    const bloc = SCHIRM.slice(i, SCHIRM.indexOf('{tt("Dokument anfordern")}</button>', i));
    expect(bloc).toContain("e.stopPropagation();");
    // Sans porteur ou sans type, pas de bouton : il ne promet rien qu'il ne tienne.
    expect(bloc).toContain("if (!maId || !typId) return null;");
    // Un Mitarbeiter disparu ne reçoit rien : le radar des échéances le sait.
    expect(SCHIRM).toContain("{!d.maFehlt &&");
  });

  it("⑦ les deux phrases de la cloche existent dans les six langues", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      for (const cle of ["Dokument angefordert",
        "Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen.",
        "Diese Anforderung liegt bereits vor — unverändert."]) {
        const mot = tt(cle);
        expect(mot, `${cle} en ${langue}`).toBeTruthy();
        if (langue !== "de") expect(mot, `${cle} en ${langue}`).not.toBe(cle);
      }
    }
    setActiveLang("de");
  });

  it("⑧ le radar des échéances porte bien le type que le bouton réclame", async () => {
    const typId = await typLegen("G25 n483", false);
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA, typId,
      ausgestelltAm: "2024-01-02", ablaufAm: "2026-12-05" });
    const S = await sGet(VERWALTUNG_KEY, {});
    const liste = laeuftAbListe(S.maDokumente, S.dokumentTypen, [{ id: MA, name: "M01" }],
      new Date("2026-12-02T08:00:00.000Z"));
    const zeile = liste.find((x) => x.id === d.id);
    expect(zeile, "la ligne est au radar").toBeTruthy();
    expect(zeile.typId, "et elle porte l'id du type").toBe(typId);
    expect(zeile.mitarbeiterId).toBe(MA);
  });
});
