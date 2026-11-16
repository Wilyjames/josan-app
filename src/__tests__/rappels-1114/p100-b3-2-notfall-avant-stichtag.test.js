// ============================================================
//  P3 P100 · part b3-2 · couloir RAPPELS, 14.11.2026 — UNE NOTFALL D'AVANT LE
//  01.11 N'AVAIT AUCUN GESTE, PAS MÊME L'ACCUSÉ OBLIGATOIRE.
//
//  LE CONSTAT D'ORIGINE (coord/preuves-anrufen, PREUVE-B3.md:46, 06.11,
//  « mineur b3-2 : une Notfall d'avant le stichtag (01.11) n'a pas de
//  bouton ») est JUSTE, et il est plus grave que « pas de bouton ».
//
//  MESURÉ ICI, SUR LE CODE DU GEL, avant d'écrire une ligne :
//    Notfall du 28.10 (ma_notfall, kritisch), lue par la même chaîne que la
//    cloche — alsGelesenVorStichtag puis aktionenFuer :
//      vorStichtag true · gelesen_am et bestaetigt_am posés au 01.11
//      istOffen false · actions : (AUCUNE)
//    La même Notfall du 05.11 :
//      istOffen true · actions : bestaetigen:ack, snooze:snooze
//  Le compteur du propriétaire (« repartir du 01.11.2026 ») pose
//  `bestaetigt_am` pour une kritisch — c'est ce qui la sort du badge et de
//  « Zu erledigen ». Mais `aktionenFuer` lit ce MÊME champ pour décider de
//  l'accusé §5 (« l'accusé de lecture obligatoire n'est jamais perdu ») : un
//  accusé que PERSONNE n'a donné fait donc disparaître le seul geste qu'une
//  Notfall doit toujours porter.
//
//  CE QUE JE CORRIGE, ET CE QUE JE NE TOUCHE PAS.
//   · La liste dit maintenant ce qu'elle a FABRIQUÉ : `stichtagAccuse: true`
//     marque un accusé posé par le compteur, pas par un lecteur. Le marquage
//     est écrit dans les DEUX états de l'interrupteur (c'est une information,
//     pas un comportement) ; seule l'offre du bouton est derrière la clé.
//   · Sous EIN, une kritisch dont l'accusé est celui du compteur reporte son
//     bouton « Zur Kenntnis genommen ». L'appuyer écrit un VRAI accusé.
//   · LE COMPTE NE BOUGE PAS : `istOffen` reste false, le badge et
//     « Zu erledigen » ne remontent pas d'une unité. La règle du propriétaire
//     tient ; c'est le GESTE qui revient, pas le chiffre.
//   · « Erinnerung » (snooze) ne revient PAS : une entrée d'avant le compteur
//     n'a pas besoin qu'on la rappelle. Élargir sans ordre serait inventer.
//   · Rien n'est écrit en base, aucune migration : le marquage ne vit que dans
//     la copie que la cloche lit, comme `vorStichtag` depuis le 03.11.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { alsGelesenVorStichtag, ZAEHL_STICHTAG, STICHTAG_ACCUSE_SCHALTER } from "../../modules/notifications/stichtag.js";
import { aktionenFuer, istOffen } from "../../modules/notifications/logic.js";

const NOW = new Date("2026-11-14T09:00:00Z");
const notfall = (iso) => ({ id: "b32:" + iso, typ: "ma_notfall", prioritaet: "kritisch",
  titel: "🚨 Notfall-Standort", created_at: iso, an: "dispo", gelesen_am: null, bestaetigt_am: null, von: "ma:7" });
const kinds = (n, an) => aktionenFuer(n, { now: NOW, stichtagAccuse: an }).map((a) => a.kind);

describe("b3-2 ① le témoin : une Notfall d'APRÈS le compteur n'a jamais rien perdu", () => {
  it("elle porte son accusé et sa remise, AUS comme EIN", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-11-05T09:00:00Z")]);
    expect(n.vorStichtag).toBeUndefined();
    expect(istOffen(n)).toBe(true);
    for (const an of [false, true]) expect(kinds(n, an), String(an)).toContain("bestaetigen");
  });
});

describe("b3-2 ② sous AUS, l'écran d'aujourd'hui — y compris son défaut", () => {
  it("la Notfall du 28.10 n'a aucun geste, exactement comme aujourd'hui", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    expect(kinds(n, false)).toEqual([]);
  });

  it("et le compteur l'a bien sortie du badge : rien de cela ne change", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    expect(n.vorStichtag).toBe(true);
    expect(n.gelesen_am).toBe(ZAEHL_STICHTAG);
    expect(n.bestaetigt_am).toBe(ZAEHL_STICHTAG);
    expect(istOffen(n)).toBe(false);
  });
});

describe("b3-2 ③ la liste dit ce qu'elle a FABRIQUÉ, dans les deux états", () => {
  it("un accusé posé par le compteur est marqué stichtagAccuse", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    expect(n.stichtagAccuse).toBe(true);
  });

  it("un accusé VRAI, déjà en base, n'est jamais marqué — et la ligne ne bouge pas", () => {
    const vrai = { ...notfall("2026-10-28T09:00:00Z"), gelesen_am: "2026-10-28T10:00:00Z", bestaetigt_am: "2026-10-28T10:05:00Z" };
    const [n] = alsGelesenVorStichtag([vrai]);
    expect(n).toBe(vrai);   // même objet : rien n'a été réécrit
    expect(n.stichtagAccuse).toBeUndefined();
  });

  it("une entrée d'avant le compteur qui n'est PAS kritisch n'a pas d'accusé fabriqué", () => {
    const info = { ...notfall("2026-10-28T09:00:00Z"), typ: "hinweis", prioritaet: "info" };
    const [n] = alsGelesenVorStichtag([info]);
    expect(n.vorStichtag).toBe(true);
    expect(n.gelesen_am).toBe(ZAEHL_STICHTAG);
    expect(n.bestaetigt_am).toBeNull();
    expect(n.stichtagAccuse).toBeUndefined();
  });
});

describe("b3-2 ④ sous EIN, l'accusé §5 revient — et le chiffre, non", () => {
  it("la Notfall du 28.10 reporte « Zur Kenntnis genommen »", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    const a = aktionenFuer(n, { now: NOW, stichtagAccuse: true });
    expect(a.map((x) => x.kind)).toContain("bestaetigen");
    expect(a.find((x) => x.kind === "bestaetigen").label).toBe("Zur Kenntnis genommen");
  });

  it("LE COMPTE NE BOUGE PAS : istOffen reste false, le badge ne remonte pas", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    expect(istOffen(n)).toBe(false);
  });

  it("« Erinnerung » ne revient PAS : on ne rappelle pas ce que le compteur a clos", () => {
    const [n] = alsGelesenVorStichtag([notfall("2026-10-28T09:00:00Z")]);
    expect(kinds(n, true)).not.toContain("snooze");
  });

  it("une entrée VRAIMENT accusée ne reçoit pas un second bouton", () => {
    const vrai = { ...notfall("2026-10-28T09:00:00Z"), gelesen_am: "2026-10-28T10:00:00Z", bestaetigt_am: "2026-10-28T10:05:00Z" };
    const [n] = alsGelesenVorStichtag([vrai]);
    expect(kinds(n, true)).not.toContain("bestaetigen");
  });

  it("et une info d'avant le compteur ne gagne pas d'accusé : elle n'en a jamais eu", () => {
    const info = { ...notfall("2026-10-28T09:00:00Z"), typ: "hinweis", prioritaet: "info" };
    const [n] = alsGelesenVorStichtag([info]);
    expect(kinds(n, true)).not.toContain("bestaetigen");
  });
});

describe("b3-2 ⑤ l'interrupteur : une clé, une fiche, aucune base touchée", () => {
  const ST = readFileSync(new URL("../../modules/notifications/stichtag.js", import.meta.url), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("la clé est nommée une fois et lue par schalterAn", () => {
    expect(STICHTAG_ACCUSE_SCHALTER).toBe("glocke:stichtag_accuse_knopf");
    expect((code(ST).match(/"glocke:stichtag_accuse_knopf"/g) || []).length).toBe(1);
    expect(code(ST)).toMatch(/schalterAn\(STICHTAG_ACCUSE_SCHALTER\)/);
  });

  it("stichtag.js n'écrit toujours rien : ni magasin, ni porte, ni migration", () => {
    expect(code(ST)).not.toMatch(/sSet|sGet|supabase|\.rpc\(|fetch\(/);
  });

  it("la fiche du docs/schalter existe et nomme la clé", () => {
    const f = readFileSync(new URL("../../../docs/schalter/glocke-stichtag-accuse-knopf.md", import.meta.url), "utf8");
    expect(f).toMatch(/glocke:stichtag_accuse_knopf/);
    expect(f).toMatch(/Zur Kenntnis genommen/);
  });
});
