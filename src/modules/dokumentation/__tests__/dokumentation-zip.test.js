// ============================================================
//  L'ARCHIVE D'UN POSTFACH, AU BANC.
//
//  Un ZIP n'est pas « du binaire qu'on espère » : c'est un format dont la
//  structure se relit octet par octet. Ce banc la relit — signature locale,
//  CRC, répertoire central, fin de répertoire — puis DÉCOMPRESSE l'archive
//  avec une autre bibliothèque que celle qui l'a écrite (`fflate`, présente
//  dans node_modules via `jspdf`). Deux écrivains, un lecteur : c'est le seul
//  moyen de savoir qu'un vrai outil l'ouvrira.
//
//  Le chemin de secours (`zipStore`, l'écrivain de la maison) est mesuré ici
//  ENTIÈREMENT, parce que c'est lui qui sert le jour où la dépendance
//  transitive disparaît — et ce jour-là personne ne relancera ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { zipStore, zipBauen, crc32, dosZeit, dataUrlBytes } from "../zip.js";

const texte = (s) => new TextEncoder().encode(s);
const lese32 = (b, i) => new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(i, true);
const lese16 = (b, i) => new DataView(b.buffer, b.byteOffset, b.byteLength).getUint16(i, true);

describe("ZIP — l'écrivain de la maison (sans dépendance)", () => {
  const DATEIEN = {
    "001_LN.txt": texte("Leistungsnachweis vom 11.09."),
    "002_Foto.bin": new Uint8Array([0xFF, 0xD8, 0xFF, 0x00, 0x10, 0x7F]),
  };

  it("l'archive commence par PK\\x03\\x04 et finit par la fin de répertoire", () => {
    const z = zipStore(DATEIEN, new Date(2026, 8, 11, 14, 30, 0));
    expect(lese32(z, 0)).toBe(0x04034B50);
    expect(lese32(z, z.length - 22)).toBe(0x06054B50);
    expect(lese16(z, z.length - 22 + 8)).toBe(2);   // 2 entrées ici
    expect(lese16(z, z.length - 22 + 10)).toBe(2);  // …et 2 dans le répertoire
  });

  it("chaque entrée porte son CRC et sa taille réelle", () => {
    const z = zipStore({ "a.txt": texte("hallo") });
    expect(lese32(z, 14)).toBe(crc32(texte("hallo")));
    expect(lese32(z, 18)).toBe(5);   // compressée = telle quelle (méthode 0)
    expect(lese32(z, 22)).toBe(5);
    expect(lese16(z, 8)).toBe(0);    // méthode 0 = stored
  });

  it("le nom est écrit en UTF-8, avec le drapeau de langue posé", () => {
    const z = zipStore({ "Übergabeprotokoll.pdf": texte("x") });
    expect(lese16(z, 6) & 0x0800, "bit 11 absent — mojibake sous Windows").toBe(0x0800);
    const nb = lese16(z, 26);
    expect(new TextDecoder().decode(z.slice(30, 30 + nb))).toBe("Übergabeprotokoll.pdf");
  });

  it("une archive VIDE reste un ZIP valable (22 octets, zéro entrée)", () => {
    const z = zipStore({});
    expect(z.length).toBe(22);
    expect(lese32(z, 0)).toBe(0x06054B50);
    expect(lese16(z, 8)).toBe(0);
  });

  it("le CRC-32 est celui de la norme (vecteurs connus)", () => {
    expect(crc32(texte(""))).toBe(0);
    expect(crc32(texte("a"))).toBe(0xE8B7BE43);
    expect(crc32(texte("123456789"))).toBe(0xCBF43926);
  });

  it("l'heure MS-DOS ne descend jamais sous 1980 (le format ne sait pas)", () => {
    expect(dosZeit(new Date(1970, 0, 1)).datum >>> 9).toBe(0);
    const d = dosZeit(new Date(2026, 8, 11, 14, 30, 0));
    expect((d.datum >>> 9) + 1980).toBe(2026);
    expect(d.zeit >>> 11).toBe(14);
  });

  it("une VRAIE bibliothèque relit ce que la maison a écrit", async () => {
    // `fflate` n'est pas l'écrivain ici : c'est le lecteur indépendant.
    const { unzipSync } = await import("fflate");
    const zurueck = unzipSync(zipStore(DATEIEN));
    expect(Object.keys(zurueck).sort()).toEqual(["001_LN.txt", "002_Foto.bin"]);
    expect(new TextDecoder().decode(zurueck["001_LN.txt"])).toBe("Leistungsnachweis vom 11.09.");
    expect([...zurueck["002_Foto.bin"]]).toEqual([...DATEIEN["002_Foto.bin"]]);
  });
});

describe("ZIP — la porte `zipBauen`", () => {
  it("prend la bibliothèque quand elle répond, et le résultat s'ouvre", async () => {
    const { daten, motor } = await zipBauen({ "x.txt": texte("Inhalt") });
    expect(["fflate", "store"]).toContain(motor);
    expect(lese32(daten, 0), "ce n'est pas une archive").toBe(0x04034B50);
    const { unzipSync } = await import("fflate");
    expect(new TextDecoder().decode(unzipSync(daten)["x.txt"])).toBe("Inhalt");
  });
});

describe("Les binaires de la maison sont des data:-URL", () => {
  it("une data-URL base64 se décode octet pour octet", () => {
    // « Hallo » en base64.
    expect([...dataUrlBytes("data:text/plain;base64,SGFsbG8=")])
      .toEqual([...texte("Hallo")]);
  });

  it("une data-URL en clair (les SVG de démonstration) se décode aussi", () => {
    expect(new TextDecoder().decode(dataUrlBytes("data:image/svg+xml;charset=utf-8,%3Csvg%3E")))
      .toBe("<svg>");
  });

  it("ce qui n'est pas une data-URL rend null — jamais un fichier VIDE", () => {
    // Un fichier vide dans l'archive ferait croire que la pièce est là.
    for (const faux of ["", null, "https://x/y.jpg", "pas une url"])
      expect(dataUrlBytes(faux), String(faux)).toBeNull();
  });

  it("une pièce rendue null est nommée par l'appelant, pas glissée dans l'archive", () => {
    // Garde de forme : `zipStore` refuse ce qui n'a pas de longueur.
    const z = zipStore({ "vide.bin": null, "gut.txt": texte("ok") });
    expect(lese16(z, z.length - 22 + 8), "la pièce absente est entrée quand même").toBe(1);
  });
});
