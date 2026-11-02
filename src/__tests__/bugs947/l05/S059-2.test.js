//  S059-2 (MEDIUM) — « A12 » se lisait dans « A123 ».
//
//  La clause 19 cherche l'A-Nummer du Kasten sur la piece par
//  `quelle.includes(anr)` — une sous-chaine. Une A-Nummer courte se cachait
//  donc dans une plus longue, et des que les jours se recoupaient aussi, la
//  piece recevait une proposition de rattachement vers un Kasten qui n'etait
//  pas le sien. Le meme travers que S056-6 dans la recherche.
import { describe, it, expect } from "vitest";
import { vorschlaegeFuer } from "../../../lib/dokument/vorschlaege.js";

const kasten = (key, anr) => ({ key, anr, tage: { 3: "2026-10-01", 4: "2026-10-02" } });
const piece = (wurzel, name, tage) => ({
  wurzel, name, kategorie: "ln", zeiger: [], anzeige: {},
  leistung: { tage, von: tage[0], bis: tage[tage.length - 1] },
});

const klausel = (pieces, kaesten) => vorschlaegeFuer(pieces, { kaesten })
  .flatMap((v) => v.indizien.filter((i) => i.art === "klausel19").map(() => v.ziel.id));

describe("S059-2 — une A-Nummer se lit par ses bords", () => {
  it("une piece qui porte « A-MUSTER-123 » ne propose pas le Kasten « A-MUSTER-12 »", () => {
    //  C'est le sens du defaut : l'A-Nummer COURTE du Kasten se trouvait dans
    //  l'A-Nummer LONGUE de la piece.
    const ziele = klausel(
      [piece("p1", "LN A-MUSTER-123.pdf", ["2026-10-01"])],
      [kasten("k-12", "A-MUSTER-12")],
    );
    expect(ziele).toEqual([]);
  });

  it("et le Kasten dont c'est vraiment l'A-Nummer est propose", () => {
    const ziele = klausel(
      [piece("p1", "LN A-MUSTER-123.pdf", ["2026-10-01"])],
      [kasten("k-123", "A-MUSTER-123")],
    );
    expect(ziele).toEqual(["k-123"]);
  });

  it("entre les deux, seul le juste sort", () => {
    const ziele = klausel(
      [piece("p1", "LN A-MUSTER-123.pdf", ["2026-10-01"])],
      [kasten("k-12", "A-MUSTER-12"), kasten("k-123", "A-MUSTER-123")],
    );
    expect(ziele).toEqual(["k-123"]);
  });

  it("une A-Nummer collee a une lettre n'est pas la bonne non plus", () => {
    expect(klausel([piece("p1", "XA-MUSTER-12.pdf", ["2026-10-01"])], [kasten("k-12", "A-MUSTER-12")]))
      .toEqual([]);
  });

  it("mais une ponctuation autour reste une frontiere", () => {
    expect(klausel([piece("p1", "LN (A-MUSTER-12) KW40.pdf", ["2026-10-01"])], [kasten("k-12", "A-MUSTER-12")]))
      .toEqual(["k-12"]);
  });
});
