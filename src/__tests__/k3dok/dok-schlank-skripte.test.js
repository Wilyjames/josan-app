// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK — LES DEUX SCRIPTS DE DEPLOY, PESÉS
//  SANS BASE (#43 6533023223, Ergänzung 6533064417).
//
//  POURQUOI CE BANC. Ces deux scripts ne tournent QUE chez Deploy, contre
//  Staging puis Prod. Je ne les ai donc jamais fait tourner contre une base —
//  et c'est précisément pour cela qu'il faut peser ce qu'ils FABRIQUENT :
//  leur SQL, leurs gardes, et le texte qu'un humain lira avant de décider.
//  Un script qu'on ne peut pas essayer doit être lisible à froid.
//
//  CE QU'IL PÈSE :
//   ① la clé n'est JAMAIS un paramètre libre : deux valeurs, rien d'autre ;
//   ② le nom d'un passage est fermé par une expression (il entre dans le SQL) ;
//   ③ toute LECTURE part en `begin transaction read only` ;
//   ④ les nombres montrés à l'humain sont ceux de la vue d'avant, et le
//      `--erwartet` qu'il doit recopier est NOMMÉ dans la sortie ;
//   ⑤ le compteur d'orphelins regarde la clé ET l'archive — oublier l'archive
//      ferait passer pour mortes des pièces que la chaîne désigne encore ;
//   ⑥ les pointeurs se trouvent à n'importe quelle profondeur ;
//   ⑦ aucun des deux scripts ne porte de jeton, et le compteur n'a aucun
//      geste d'écriture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const A = await import("../../../scripts/daten/dokumente-vorversionen-auslagern.mjs");
const C = await import("../../../scripts/daten/dokumente-verwaiste-dateien-zaehlen.mjs");
const quelle = (f) => fs.readFileSync(path.join(process.cwd(), "scripts", "daten", f), "utf8");

describe("① ② la clé et le nom du passage ne sont pas des paramètres libres", () => {
  it("la clé est l'une des deux, et rien d'autre n'entre dans le SQL", () => {
    expect(A.keyFuer()).toBe("state:dokumente");
    expect(A.keyFuer({ demo: true })).toBe("demo:state:dokumente");
    // Une clé inventée ne peut pas voyager : le SQL ne prend que ces deux-là.
    for (const g of ["vorschau", "sicherung", "nachher"]) {
      const s = A.sqlFuer(g, { key: "state:dokumente'; drop table public.app_state; --" });
      expect(s).toContain("'state:dokumente'");
      expect(s).not.toContain("drop table");
    }
  });

  it("le nom d'un passage est fermé, et un nom tordu est refusé AVANT le SQL", () => {
    expect(A.laufPruefen("dok-schlank-2026-10-31")).toBe("dok-schlank-2026-10-31");
    for (const m of ["", "ab", "Lauf-Gross", "lauf'; drop table x; --", "lauf x", "l".repeat(65), null, undefined]) {
      expect(() => A.laufPruefen(m), `refus de ${JSON.stringify(m)}`).toThrow();
    }
    expect(() => A.sqlFuer("auslagern", { key: "state:dokumente", version: 7, erwartet: 5, lauf: "x'; --" })).toThrow();
  });

  it("`--erwartet` entre comme un ENTIER, pas comme du texte", () => {
    const s = A.sqlFuer("auslagern", { key: "state:dokumente", version: 11, erwartet: "880", lauf: "dok-schlank-1" });
    expect(s).toContain("880");
    expect(s).toContain("11");
    expect(A.sqlFuer("auslagern", { key: "state:dokumente", version: 11, erwartet: null, lauf: "dok-schlank-1" })).toContain("null");
  });
});

describe("③ ⑦ ce que les scripts ne peuvent pas faire", () => {
  it("toute lecture part en transaction READ ONLY, et le jeton vient de l'environnement", () => {
    for (const f of ["dokumente-vorversionen-auslagern.mjs", "dokumente-verwaiste-dateien-zaehlen.mjs"]) {
      const s = quelle(f);
      expect(s, f).toContain("begin transaction read only");
      expect(s, f).toContain("process.env.SUPABASE_ACCESS_TOKEN");
      // Le jeton n'est NI écrit NI imprimé.
      expect(s, f).not.toMatch(/SUPABASE_ACCESS_TOKEN\s*=\s*["'`]/);
      expect(s, f).not.toMatch(/console\.log\([^)]*ACCESS_TOKEN/);
      // Aucune référence de projet en dur ailleurs que les deux constantes.
      expect((s.match(/uvtruhrykxkvjutbzkup/g) || []).length, f).toBe(1);
    }
  });

  it("le passage n'existe pas sans `--ja`, et le compteur n'a AUCUN geste d'écriture", () => {
    const s = quelle("dokumente-vorversionen-auslagern.mjs");
    expect(s).toContain('hat("--ja")');
    expect(s).toContain("Es gibt absichtlich keinen Lauf ohne --ja.");
    const c = quelle("dokumente-verwaiste-dateien-zaehlen.mjs");
    // Il ne LIT pas `--ja` : le mot n'apparaît chez lui que dans la phrase qui
    // dit qu'il n'en a pas. Je pèse l'absence du geste, pas celle du mot —
    // une assertion sur le mot se casserait au premier commentaire.
    expect(c).not.toContain('hat("--ja")');
    expect(c).not.toContain('includes("--ja")');
    // Il ne sait faire qu'un `select` : pas de delete, pas d'update, pas de rpc écrivant.
    expect(C.sqlFuer("dateien").trim().startsWith("select")).toBe(true);
    expect(C.sqlFuer("zeiger").trim().startsWith("select")).toBe(true);
    for (const g of ["dateien", "zeiger"]) {
      expect(C.sqlFuer(g)).not.toMatch(/\b(delete|update|insert|drop|truncate)\b/i);
    }
    expect(() => C.sqlFuer("loeschen")).toThrow();
  });

  it("le RETOUR est nommé dans la sortie du passage : on ne cherche pas comment revenir après coup", () => {
    const s = quelle("dokumente-vorversionen-auslagern.mjs");
    expect(s).toContain("rollback --ref");
    expect(s).toContain("Kein Eintrag wurde gelöscht");
  });
});

describe("④ les nombres que l'humain lit avant de décider", () => {
  it("la vue d'avant montre les six nombres, les motifs, et le `--erwartet` à recopier", () => {
    const zeilen = A.vorschauZeilen({
      key: "state:dokumente", version: 11, gesamt: 1055, ketten: 171, geltend: 171,
      auslagerbar: 880, gehalten: 4, schon_archiviert: 0,
      haltegruende: { unterschrift: 2, "zustand:gesendet": 2 },
      bytes_vorher: 8.4 * 1024 * 1024, bytes_nachher: 1.1 * 1024 * 1024, bytes_archiv: 7.3 * 1024 * 1024,
    }).join("\n");
    for (const n of ["1055", "171", "880", "8.40 MB", "1.10 MB", "7.30 MB"]) {
      expect(zeilen, `le nombre ${n}`).toContain(n);
    }
    expect(zeilen).toContain("unterschrift: 2");
    expect(zeilen).toContain("zustand:gesendet: 2");
    expect(zeilen).toContain("--erwartet       880");
    // La version de la clé est dite : c'est elle qui fait le compare-and-swap.
    expect(zeilen).toContain("version 11");
  });

  it("une clé jamais écrite se lit sans mentir : pas de version, aucun nombre inventé", () => {
    const z = A.vorschauZeilen({ key: "state:dokumente", version: null, gesamt: 0, ketten: 0, geltend: 0,
      auslagerbar: 0, gehalten: 0, schon_archiviert: 0, haltegruende: {}, bytes_vorher: 2, bytes_nachher: 2, bytes_archiv: 0 }).join("\n");
    expect(z).toContain("version —");
    expect(z).toContain("--erwartet       0");
  });
});

describe("⑤ ⑥ le compteur d'orphelins", () => {
  it("il lit LES DEUX sources : la clé chaude ET l'archive", () => {
    const s = C.sqlFuer("zeiger");
    expect(s).toContain("state:dokumente");
    expect(s).toContain("dokumente_versionen");
    expect(s).toContain("union all");
  });

  it("une pièce que SEULE une version archivée désigne n'est PAS orpheline", () => {
    const dateien = [
      { id: "dokp-aaa", bytes: 10 }, { id: "dokp-bbb", bytes: 20 }, { id: "dokr-ccc", bytes: 30 },
    ];
    // dokp-aaa : désignée par la fiche vivante. dokr-ccc : par une version ARCHIVÉE.
    const kv = [{ id: "d1", ausgabe: { dateiId: "dokp-aaa" } }];
    const archiv = [{ id: "d0", rueckgabe: { dateiId: "dokr-ccc" } }];
    const zeiger = C.zeigerIn([kv, archiv]);
    expect([...zeiger].sort()).toEqual(["dokp-aaa", "dokr-ccc"]);
    expect(C.verwaist(dateien, zeiger).map((d) => d.id)).toEqual(["dokp-bbb"]);
    // SANS l'archive, dokr-ccc passerait pour morte — l'erreur à ne pas faire.
    expect(C.verwaist(dateien, C.zeigerIn(kv)).map((d) => d.id).sort()).toEqual(["dokp-bbb", "dokr-ccc"]);
  });

  it("les pointeurs se trouvent à n'importe quelle profondeur, et rien d'autre n'est pris pour un pointeur", () => {
    const z = C.zeigerIn({
      ausgabe: { dateiId: "dokp-1" },
      rueckgabe: { dateiId: "dokr-2" },
      rueckmeldung: { dateiId: "dokp-3" },
      unterschriften: [{ bild: "data:image/png;base64,AA", beweis: { datei: "dokr-4" } }],
      verlauf: [{ details: { tief: { tiefer: ["dokp-5"] } } }],
      felder: { a: { wert: "dokp" }, b: { wert: "dok-123" }, c: { wert: "dokx-9" }, d: { wert: "" } },
      zahl: 42, nichts: null, wahr: true,
    });
    expect([...z].sort()).toEqual(["dokp-1", "dokp-3", "dokp-5", "dokr-2", "dokr-4"]);
  });

  it("une liste vide ou illisible ne déclare personne orphelin par accident", () => {
    expect([...C.zeigerIn(null)]).toEqual([]);
    expect([...C.zeigerIn([])]).toEqual([]);
    expect(C.verwaist([], new Set())).toEqual([]);
    // Aucun pointeur trouvé ⇒ TOUT serait orphelin : c'est vrai, et c'est
    // pourquoi la sortie montre aussi le nombre de pointeurs vivants — un 0
    // là se voit, et personne ne supprime sur un 0 inexpliqué.
    expect(C.verwaist([{ id: "dokp-x", bytes: 1 }], new Set()).length).toBe(1);
    expect(quelle("dokumente-verwaiste-dateien-zaehlen.mjs")).toContain("lebende Zeiger");
  });
});
