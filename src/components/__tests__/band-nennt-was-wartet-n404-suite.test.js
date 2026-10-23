// ------------------------------------------------------------
//  n°404-suite et n°410-suite (parts déposées le 02.09 à la clôture de n404
//  et n410) — LE STORAGE RETIENT, L'ÉCRAN DOIT LE DIRE.
//
//  Depuis 979f97b0, ce qu'une session morte a refusé reste dans la file
//  (wartetAufBestaetigung) et ne repart qu'après ausstandBestaetigen(key).
//  Mais le bandeau comptait ces saisies parmi « N Änderungen warten — sie
//  werden automatisch gesendet » (faux : elles ne le seront pas), et le
//  formulaire Verwaltung disait « ✓ Dokument gespeichert » pendant un vrai
//  401 (K-0199), formulaire fermé.
//
//  Ce banc lit la source des deux écrans et le dictionnaire.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const LEISTE = readFileSync(new URL("../OfflineLeiste.jsx", import.meta.url), "utf8");
const VERW = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../../i18n.auto.js", import.meta.url), "utf8");

describe("n°404-suite — le bandeau nomme ce qui attend une confirmation", () => {
  it("① il compte à part ce qui attend un OK, et le dit", () => {
    expect(LEISTE).toContain("const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung); setWartend(w.length);");
    expect(LEISTE, "et il compte toujours des CLÉS, comme n°429 l exige").toContain("ausstehendeSchreibungen().length");
    expect(LEISTE).toContain('tt("warten auf dein OK")');
    // 14.10.2026 : la session morte ne retient plus ; le bandeau dit la cause RÉELLE (collision, refus) avec la phrase de la maison.
    expect(LEISTE).toContain("gruende.map((g) => haltGrundSatz(g)).join(\" \")");
  });

  it("② le geste existe : confirmer PUIS envoyer, jamais l'inverse", () => {
    const i = LEISTE.indexOf("const bestaetigen = async () => {");
    expect(i).toBeGreaterThan(0);
    const bloc = LEISTE.slice(i, i + 600);
    const k = bloc.indexOf("ausstandBestaetigen(x.key)");
    const s = bloc.indexOf("await ausstandSenden()");
    expect(k).toBeGreaterThan(0);
    expect(s, "on confirme d'abord, on envoie ensuite").toBeGreaterThan(k);
    expect(LEISTE).toContain('tt("Prüfen & senden")');
    expect(LEISTE, "le bouton d'envoi ordinaire reste (n°117)").toMatch(/ausstandSenden/);
    expect(LEISTE, "et le mot de la promesse P8 aussi (n°117)").toMatch(/gespeichert und später gesendet/);
  });
});

describe("n°410-suite — le formulaire ne dit plus « gespeichert » quand rien n'est parti", () => {
  // ============================================================
  //  06.09.2026 · S41 (KONF2) — CE ③ ÉPINGLAIT LA MAUVAISE LIGNE, ET IL EST
  //  DIT. Il exigeait mot pour mot `const zurueckgehalten = () =>
  //  ausstehendeSchreibungen().some(x => x.wartetAufBestaetigung && …)`, c'est
  //  à dire une question posée à l'ÉTAT DE LA FILE et non au geste : il tenait
  //  donc vert un ⛔ qui criait sur des enregistrements RÉUSSIS dès qu'une
  //  saisie « verweigert » traînait sur l'une des deux clefs — et ce ⛔, par
  //  son `return`, sautait `setForm(null)` et refabriquait le doublon du
  //  n°401. TROISIÈME fois dans cette maison qu'un banc garde vert une
  //  formulation au lieu d'un fait : n°339 ⑭ (le renvoi automatique que le
  //  n°404 a dû défaire), S41 ⑧ (le mot armé sur un compte), celui-ci.
  //  Ce qui est exigé désormais est le FAIT : l'écran compare la file à
  //  l'instantané pris AVANT son écriture, et il nomme la cause qu'il a lue.
  //  Le banc exécutable est `agenten-konf2-S41-das-wort-der-verwaltung`.
  // ============================================================
  it("③ après la sauvegarde ET après le contrôle, l'écran vérifie CE QU'IL VIENT DE FAIRE retenir", () => {
    expect(VERW, "l'instantané est pris avant l'écriture, pas déduit après")
      .toContain("const stempelNehmen = () => ausstandStempel(ausstehendeSchreibungen(), AUSSTAND_KEYS)");
    expect(VERW, "et la comparaison est la règle écrite une seule fois dans la maison")
      .toContain("neuZurueckgehalten(ausstehendeSchreibungen(), AUSSTAND_KEYS, vorher)");
    expect(VERW, "les deux clefs viennent du dépôt qui les définit (n°403)")
      .toContain("const AUSSTAND_KEYS = [VERWALTUNG_KEY, PERSONALAKTE_KEY]");
    expect(VERW, "la question posée à l'état de la file n'est plus posée")
      .not.toContain("const zurueckgehalten = () => ausstehendeSchreibungen()");
    // 16.10.2026 · BUGS-947 (lot L08, rouge de base route) — CE BANC EPINGLAIT
    // LA LISTE D'ARGUMENTS D'UN APPEL, PAS L'APPEL. Le 15.10, la campagne
    // D-IDEM a fait frapper sa clef d'idempotence a cet emetteur
    // (`0837d05ce`) : la ligne est devenue
    //     await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId, clientRequestId: dokRuf() });
    // et le litteral exact, point-virgule compris, ne trouvait plus rien —
    // `indexOf` rendait -1 et le cas ③ tombait. Le FAIT que ce banc garde,
    // lui, n'a pas bronche : les trois lignes exigees juste dessous
    // (instantane AVANT l'ecriture, comparaison apres, refus avant le mot de
    // succes) sont a leur place aux DEUX emetteurs — c'est ce que les
    // assertions de la boucle mesurent, et elles passent.
    // On ancre donc sur l'APPEL et son premier argument, qui nomment le site
    // sans ambiguite (l'autre `dokumentSpeichern` de ce fichier, l.2419, ne
    // porte pas `mitarbeiterId`), et la mesure survit a un argument de plus.
    const spe = VERW.indexOf("await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId");
    const pru = VERW.indexOf("await vw.dokumentPruefen({ id: d.id, status,");
    for (const i of [spe, pru]) {
      expect(i).toBeGreaterThan(0);
      const suite = VERW.slice(i, i + 400);
      const check = suite.indexOf("const wort = zurueckgehalten(vorher);");
      const ok = suite.indexOf('toast && toast("✓ "');
      expect(check, "la vérification précède le toast de succès").toBeGreaterThan(0);
      expect(check).toBeLessThan(ok);
      // L'instantané doit être pris AVANT l'appel, sinon il ne compare rien.
      expect(VERW.lastIndexOf("const vorher = stempelNehmen();", i),
        "l'instantané précède l'écriture").toBeGreaterThan(0);
    }
    expect(VERW, "K-0199 : le formulaire ne se ferme pas sur un refus")
      .toContain('if (wort) { toast && toast("⛔ " + wort, "err"); return; }');
    // S41 : la session morte garde SA phrase — c'est la seule qui nomme le
    // bandeau où le bouton attend ; les deux autres motifs prennent la leur.
    expect(VERW).toContain('return e.grund === "sitzung" ? tt(NICHT_GESENDET) : haltGrundSatz(e.grund);');
  });

  it("④ les cinq langues portent les mots neufs", () => {
    for (const k of ["wartet auf dein OK", "warten auf dein OK", "Prüfen & senden",
      "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus."]) {
      expect(I18N.split(JSON.stringify(k) + ": ").length - 1, k).toBe(5);
    }
  });
});
