// ============================================================
//  n°478 — LA CARTE D'UNE DEMANDE DE CARBURANT NE DISAIT PAS QU'ELLE ENVOYAIT,
//  ET SON STATUT MENTAIT PENDANT QUARANTE-SIX SECONDES.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°33 : « après une Freigabe acceptée, la carte ne se referme pas : toast
//  "Angenommen" et base à jour, mais formulaire ouvert et statut EINGEREICHT
//  pendant plus de 46 s »).
//
//  CE QUI SE PASSAIT. `tuAnnehmen` attend la porte entière avant de fermer le
//  formulaire. Et la porte ne rend la main qu'après avoir écrit l'argent PUIS
//  la surveillance, le journal et les cloches : sur un vrai réseau, cela fait
//  des dizaines de secondes. Pendant tout ce temps l'écran ne changeait que
//  d'une chose : ses boutons grisaient. Un écran qui n'a pas changé se relit
//  comme un écran qui n'a rien fait — et le décideur rouvre la carte pour
//  recommencer.
//
//  LE CORRECTIF ne touche à aucune règle d'argent et ne devance pas la porte :
//  il NOMME l'instant. Un jeton à côté du statut qu'il explique, et les trois
//  boutons de décision qui disent ce qu'ils sont en train de faire, avec le mot
//  que la maison emploie déjà partout ailleurs (« Wird gesendet … »).
//
//  CE QUI N'AVAIT PAS BESOIN D'ÊTRE AJOUTÉ, et le banc le mesure plutôt que de
//  le supposer : la double décision est déjà impossible, non pas parce que les
//  boutons grisent (une garde d'écran ne garde rien) mais parce que la PORTE
//  refuse une demande déjà traitée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository as K } from "../repository.js";
import { tt, setActiveLang } from "../../../i18n.js";

const SRC = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
const R = { rolle: "kraftstoff", schreibRechte: null };

describe("n°478 · la carte dit qu'elle envoie, et son statut cesse de mentir", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① le jeton de l'instant est à côté du statut qu'il explique", () => {
    const i = SRC.indexOf('<span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>');
    expect(i, "le statut est encore là").toBeGreaterThan(0);
    const apres = SRC.slice(i, SRC.indexOf("</div>", i) + 6);
    expect(apres).toContain('{busy && <span className="kf-chip blau" data-anker="kraftstoff.anfrage-in-arbeit">');
    expect(apres).toContain('⏳ {tt("Wird gesendet …")}');
  });

  it("② les trois boutons de décision disent ce qu'ils font pendant qu'ils le font", () => {
    for (const marque of ["onClick={tuAnnehmen}", "onClick={tuAblehnen}",
      'onClick={a.status === "abgelehnt" ? tuWiederOeffnen : tuKorrigieren}']) {
      const i = SRC.indexOf(marque);
      expect(i, marque).toBeGreaterThan(0);
      const bloc = SRC.slice(i, SRC.indexOf("</button>", i));
      expect(bloc, `${marque} ne dit pas qu'il envoie`).toContain('{busy ? <>⏳ {tt("Wird gesendet …")}</>');
    }
    // Les boutons restaient grisés sans un mot : l'ancien libellé nu est parti.
    expect(SRC).not.toContain('<button className="bst-nein solid" disabled={busy} onClick={tuAblehnen}>✕ {tt("Ablehnen")}</button>');
  });

  it("③ et ils restent fermés pendant ce temps — le mot ne remplace pas la garde", () => {
    for (const marque of ["onClick={tuAnnehmen}", "onClick={tuAblehnen}"]) {
      const i = SRC.lastIndexOf("<button", SRC.indexOf(marque));
      const bloc = SRC.slice(i, SRC.indexOf(">", SRC.indexOf(marque)));
      expect(bloc, marque).toMatch(/disabled=\{busy/);
    }
  });

  it("④ la double décision est impossible à la PORTE, pas seulement à l'écran", async () => {
    const a = await K.einreichen({ maId: "m01", name: "M01", betragVorschlag: 120 });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 120, notiz: "Tankkarte frei", bearbeiter: "Kraftstoff", ...R });
    // Le second clic, s'il passait, tomberait ici — et il tombe.
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 120, notiz: "nochmal", bearbeiter: "Kraftstoff", ...R }))
      .rejects.toThrow(/bereits bearbeitet/);
    await expect(K.ablehnen({ anfrageId: a.id, grund: "nein", bearbeiter: "Kraftstoff", ...R }))
      .rejects.toThrow(/bereits bearbeitet/);
    const u = await K.uebersicht("m01");
    expect(u.anfragen.filter((x) => x.id === a.id).length, "une seule demande, une seule décision").toBe(1);
  });

  it("⑤ le mot de l'attente n'est pas un mot neuf : six langues, et déjà employé ailleurs", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      const mot = tt("Wird gesendet …");
      expect(mot, langue).toBeTruthy();
      if (langue !== "de") expect(mot, langue).not.toBe("Wird gesendet …");
    }
    setActiveLang("de");
  });
});
