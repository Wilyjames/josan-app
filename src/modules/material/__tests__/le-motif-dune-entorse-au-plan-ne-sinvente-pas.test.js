// ============================================================
//  11.11.2026 · REVUE c-material §17.16 — LE MOTIF D'UNE ENTORSE AU PLAN
//  NE S'INVENTE PAS.
//
//  LA RÈGLE : un destinataire qui n'est pas prévu au plan sur la Baustelle
//  cible passe quand même, mais « ein Grund ist Pflicht » (`transferBuchen`,
//  `sammelAusgabePlan`). Ce motif est ce que l'audit garde pour dire POURQUOI
//  le plan n'a pas été suivi — c'est le seul endroit où cette raison existe.
//
//  CE QUI SE PASSAIT : la Sammel-Rückgabe de Material-QR remplaçait un champ
//  vide par une phrase de son cru — « Sammel-Rückgabe: Material direkt vor
//  Ort übergeben ». Personne ne l'avait dite ; elle AFFIRME un fait du monde
//  que l'app ne peut pas savoir, et la porte, voyant toujours un motif, ne
//  refusait jamais. Cinq autres chemins du module passent le texte de l'homme
//  tel quel ; ce sixième couvrait le trou.
//
//  CE QUE CE BANC TIENT : la lacune se NOMME avant d'écrire (et elle nomme
//  LAQUELLE des trois) ; la phrase du motif manquant est MOT POUR MOT celle
//  de la porte, donc aucune phrase neuve ; la phrase inventée a disparu de
//  tout `src/` ; AUCUN chemin du module ne remplit `abweichungGrund` d'un
//  défaut ; et la porte, laissée seule, refuse bien et n'écrit rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { sammelTransferFehlt } from "../baustellenSicht.js";
import { _resetDemo } from "../../notifications/repository.js";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const REPO = lies("src/modules/material/repository.js");
const SCHIRM = lies("src/modules/material/components/MaterialVerfolgung.jsx");

const PHRASE_PORTE = "Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht";
const PHRASE_LEER = "Für einen Transfer fehlen Ziel-Baustelle und Empfänger — das Material geht nicht zurück, es geht weiter.";
const ERFUNDEN = "Sammel-Rückgabe: Material direkt vor Ort übergeben";

const zeile = { id: "a1", artikelId: "a1", ausnahmen: [{ art: "transfer", menge: 2 }] };
const geplanteAuf = (bs) => (bs === "ZIEL-MIT-PLAN" ? ["Chris Plan"] : []);

describe("§17.16 ① la lacune du transfert se nomme, et elle dit LAQUELLE", () => {
  it("une ligne sans exception « transfer » n'a rien à dire", () => {
    expect(sammelTransferFehlt({ id: "a1", ausnahmen: [{ art: "defekt", menge: 1 }] }, {}, geplanteAuf)).toBe("");
    expect(sammelTransferFehlt(null, {}, geplanteAuf)).toBe("");
  });

  it("sans Ziel-Baustelle, ou sans Empfänger : la phrase que l'écran disait déjà", () => {
    expect(sammelTransferFehlt(zeile, {}, geplanteAuf)).toBe(PHRASE_LEER);
    expect(sammelTransferFehlt(zeile, { ziel: "ZIEL-OHNE-PLAN" }, geplanteAuf)).toBe(PHRASE_LEER);
    expect(sammelTransferFehlt(zeile, { empfaenger: "Chris Plan" }, geplanteAuf)).toBe(PHRASE_LEER);
  });

  it("destinataire HORS plan et motif vide : la phrase de la PORTE, mot pour mot", () => {
    expect(sammelTransferFehlt(zeile, { ziel: "ZIEL-OHNE-PLAN", empfaenger: "Dora Extra" }, geplanteAuf))
      .toBe(PHRASE_PORTE);
    // mot pour mot : aucune phrase allemande neuve n'entre par ce correctif
    expect(REPO).toContain(`throw new Error("${PHRASE_PORTE}")`);
  });

  it("le motif donné lève la lacune ; un destinataire DU PLAN n'en demande aucun", () => {
    expect(sammelTransferFehlt(zeile, { ziel: "ZIEL-OHNE-PLAN", empfaenger: "Dora Extra", abwGrund: "Dora springt für Chris ein" },
      geplanteAuf)).toBe("");
    expect(sammelTransferFehlt(zeile, { ziel: "ZIEL-MIT-PLAN", empfaenger: "Chris Plan" }, geplanteAuf)).toBe("");
    // un motif qui n'est que des blancs ne compte pas pour un motif
    expect(sammelTransferFehlt(zeile, { ziel: "ZIEL-OHNE-PLAN", empfaenger: "Dora Extra", abwGrund: "   " }, geplanteAuf))
      .toBe(PHRASE_PORTE);
  });
});

describe("§17.16 ② la phrase inventée a disparu, et personne ne la remplace", () => {
  it("elle n'est plus un MOTIF nulle part dans src/", () => {
    const trouve = [];
    const marche = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { marche(p); continue; }
        if (!/\.(js|jsx)$/.test(e.name)) continue;
        if (p.endsWith(path.basename(import.meta.url))) continue;
        // le CODE seulement : la phrase reste citée dans le commentaire qui
        // raconte l'histoire (baustellenSicht.js), et une histoire n'écrit rien.
        const code = fs.readFileSync(p, "utf8").split("\n")
          .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
        if (code.includes(ERFUNDEN)) trouve.push(path.relative(RACINE, p));
      }
    };
    marche(path.join(RACINE, "src"));
    expect(trouve, "une phrase que personne n'a dite ne doit pas servir de motif").toEqual([]);
  });

  it("③ AUCUN chemin du module ne remplit `abweichungGrund` d'un défaut", () => {
    const dir = path.join(RACINE, "src/modules/material");
    const fautes = [];
    const marche = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__") marche(p); continue; }
        if (!/\.(js|jsx)$/.test(e.name)) continue;
        const src = fs.readFileSync(p, "utf8").split("\n");
        src.forEach((l, i) => {
          if (!/abweichungGrund\s*:/.test(l)) return;
          // la valeur peut être une variable, un clean(…), ou un ternaire sur
          // « est-il au plan » ; ce qu'on refuse, c'est un TEXTE de repli.
          // la valeur peut courir sur deux lignes (c'est ainsi que le repli
          // inventé se cachait) : on lit la fenêtre, pas la seule ligne.
          const valeur = (l.slice(l.indexOf("abweichungGrund")) + " " + (src[i + 1] || "")).replace(/\s+/g, " ");
          if (/\|\|\s*(tt\(|")/.test(valeur) && !/\|\|\s*""\s*[,)]/.test(valeur))
            fautes.push(`${path.relative(RACINE, p)}:${i + 1}`);
        });
      }
    };
    marche(dir);
    expect(fautes, "un motif obligatoire ne se remplit pas tout seul").toEqual([]);
  });

  it("④ le hint rouge, le title du bouton et le toast lisent UNE source", () => {
    expect(SCHIRM.match(/transferUnvollstaendig\[0\]\.fehlt/g) || [], "trois lecteurs, une phrase")
      .toHaveLength(3);
    // la phrase n'est plus écrite en dur dans l'écran : elle vient du juge
    expect(SCHIRM).not.toContain(PHRASE_LEER);
  });
});

const VON = "ENTORSE-QUELLE";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

describe("§17.16 ⑤ la porte, laissée seule, refuse — et n'écrit rien", () => {
  const poser = async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "ENTORSE-Kegel",
      kategorie: "signalmittel", einheit: "Stück", bestand: 10, mindest: 0, preis: 12 });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 6,
      baustelle: VON, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    return art;
  };
  const transfer = (art, abweichungGrund) => materialRepository.transferBuchen({ artikelId: art.id,
    vonBaustelle: VON, nachBaustelle: "ENTORSE-ZIEL", menge: 2, wer: "Nadja Lager",
    grund: "Sammel-Rückgabe: Material bleibt im Einsatz", empfaenger: "Dora Extra",
    empfaengerId: "p-dora", empfaengerGeplant: false, abweichungGrund });

  it("motif vide → refus nommé, et le dépôt n'a pas une écriture de plus", async () => {
    const art = await poser();
    const vorher = (await materialRepository.uebersicht()).bewegungen.length;
    await expect(transfer(art, "")).rejects.toThrow(PHRASE_PORTE);
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen).toHaveLength(vorher);
    expect(u.audit.some((a) => a.aktion === "material_transfer")).toBe(false);
  });

  it("témoin : avec le motif de l'homme, le transfert passe et l'audit GARDE ce motif", async () => {
    const art = await poser();
    await transfer(art, "Dora springt für Chris ein");
    const u = await materialRepository.uebersicht();
    const a = u.audit.find((x) => x.aktion === "material_transfer");
    expect(a.abweichungGrund).toBe("Dora springt für Chris ein");
    expect(a.empfaengerGeplant).toBe(false);
    // et c'est bien le texte de l'homme, pas une phrase de la maison
    expect(a.abweichungGrund).not.toBe(ERFUNDEN);
  });
});
