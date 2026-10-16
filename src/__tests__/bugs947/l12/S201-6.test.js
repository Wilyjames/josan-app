// ============================================================
//  BUGS-947 / L12 · S201-6 (MEDIUM) et S202-2 — « LA CLEF D'ENVOI
//  SURVIVAIT AU FORMULAIRE, ET LE DOCUMENT SUIVANT ETAIT AVALE ».
//
//  Depuis D-IDEM (14.10.2026), chaque envoi de cet ecran porte une clef
//  frappee par l'emetteur (`clientRequestId`) : la porte du magasin
//  reconnait une clef deja vue et rend L'ECRITURE DEJA FAITE, sans erreur
//  et sans second effet. C'est ce qui protege d'un double clic.
//
//  Mais la clef n'etait remise a `null` QU'APRES un succes. Le chemin qui
//  casse : l'ecriture est RETENUE (file hors ligne — elle partira plus
//  tard, avec la clef K), l'operateur fait « Abbrechen », puis ouvre un
//  document NEUF. Celui-ci part avec la MEME clef K. Si le premier envoi
//  a fini par atteindre le magasin, la garde d'idempotence reconnait K et
//  rend la piece D'AVANT : le document neuf est avale EN SILENCE — pas
//  d'erreur, pas de ligne au Verlauf, et l'ecran dit « gespeichert ».
//
//  Un formulaire qu'on OUVRE ou qu'on ABANDONNE est un envoi qui n'a pas
//  eu lieu : sa clef meurt avec lui. S202-2 est la meme panne sur le
//  formulaire des Schulungen (ou le cout d'une formation est en jeu).
//
//  CE QUE CE BANC TIENT. ① la garde du magasin, en vrai : deux envois a la
//  MEME clef ne posent qu'une piece — c'est ce qui rend la clef survivante
//  dangereuse ; ② la FORME de l'ecran, lue dans la source privee de ses
//  commentaires : chaque ouverture et chaque annulation des deux
//  formulaires passe par un poseur qui remet la clef a zero, et plus un
//  seul `setForm` nu n'ouvre ni n'annule.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const VB = ohneKommentar(readFileSync(
  new URL("../../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8"));

const leer = { maDokumente: [], dokumentTypen: [{ id: "t1", name: "BÜP", kategorie: "sonstiges" }],
  schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] };

describe("S201-6 · ① la clef deja vue rend l'ecriture d'avant — c'est le danger", () => {
  it("deux documents DIFFERENTS envoyes avec la MEME clef : le second est avale", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    const a = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2026-12-31", clientRequestId: "K" });
    const b = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m2", typId: "t1",
      ablaufAm: "2027-06-30", clientRequestId: "K" });
    expect(b.id, "la porte rend la piece d'avant").toBe(a.id);
    expect(b.mitarbeiterId, "…donc l'homme du document NEUF n'a rien recu").toBe("m1");
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.maDokumente).toHaveLength(1);
  });

  it("…avec DEUX clefs, les deux pieces entrent", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t1",
      ablaufAm: "2026-12-31", clientRequestId: "K1" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m2", typId: "t1",
      ablaufAm: "2027-06-30", clientRequestId: "K2" });
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.maDokumente).toHaveLength(2);
  });
});

describe("S201-6 / S202-2 · ② la clef meurt avec le formulaire", () => {
  it("les deux ecrans ont un poseur de formulaire qui remet la clef a zero", () => {
    expect(VB.split("const formSetzen = (f) => { dokRufRef.current = null; setForm(f); };").length - 1,
      "le formulaire Dokument").toBe(1);
    expect(VB.split("const formSetzen = (f) => { schulRufRef.current = null; setForm(f); };").length - 1,
      "le formulaire Schulung").toBe(1);
  });

  it("chaque ouverture et chaque annulation des deux formulaires passe par lui", () => {
    // Dokument : bouton « hinzufugen », crayon de la liste, la porte S38, Abbrechen.
    expect(VB).toContain('onClick={() => formSetzen({ typId: "", ausgestelltAm: "", ablaufAm: "", notiz: "" })}');
    expect(VB).toContain("onClick={() => formSetzen({ ...d })}>✎</button>");
    expect(VB).toContain("onNachweisAnlegen={(p) => formSetzen({");
    // Schulung : bouton « ＋ Schulung », crayon de la liste, Abbrechen.
    // L'ouverture du formulaire NEUF garde sa forme en clair (le banc n469
    // la cite) : la remise a zero est ecrite juste devant, au meme clic.
    expect(VB).toContain('onClick={() => { schulRufRef.current = null; setForm({ mitarbeiterId: "", thema: ""');
    expect(VB).toContain("onClick={() => formSetzen({ ...s, kosten: s.kosten })}");
    expect(VB.split('onClick={() => formSetzen(null)}>{tt("Abbrechen")}').length - 1,
      "les DEUX Abbrechen, pas un seul").toBe(2);
  });

  it("plus un seul `setForm` nu n'ouvre ni n'annule ces deux formulaires", () => {
    // Les `setForm({ ...form, champ })` d'un champ en cours de frappe RESTENT :
    // la clef doit survivre a la saisie, sinon un envoi rejoue en changerait
    // et poserait une seconde piece — exactement ce que D-IDEM evite.
    expect(VB.includes('onClick={() => setForm({ typId: ""')).toBe(false);
    expect(VB.includes("onClick={() => setForm({ ...d })}")).toBe(false);
    expect(VB.includes("onClick={() => setForm({ ...s, kosten: s.kosten })}")).toBe(false);
  });

  it("…et la remise a zero au SUCCES reste, elle : les deux portes la gardent", () => {
    expect(VB).toContain("dokRufRef.current = null;");
    expect(VB).toContain("schulRufRef.current = null;");
  });
});
