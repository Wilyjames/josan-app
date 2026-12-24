// ============================================================
//  07.11.2026 · TEAM-CHAT T2-a ÉTAPE 3 — le formulaire Antrag (v31), les 11
//  lignes du JETON A (base fa50f0de3) + l'import de la ligne 593 + la ligne 22041
//  (Krank → Verwaltung, jeton A relayé par B le 07.11 15:56Z).
//  La LOGIQUE ne change pas : mêmes champs, mêmes contrôles, même envoi.
//  ① « Kommt an » se lit dans einreichenAbteilung (table unique MJ-D1),
//     « Entscheidet » dans ENTSCHEID_RECHT (profils par défaut)
//  ② jours / jours ouvrés, jour de semaine
//  ③ un mot d'envoi précis par type, « Senden » pour l'inconnu
//  ④ App.jsx : 22520 lignes, chaque ligne accordée à sa place, rien d'autre
//  ⑤ la fonction ok() (contrôles + envoi) est octet pour octet celle d'avant
//  ⑥ testids, JosanWahl de la ligne 22020 et liste des Arten gardés
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { antragZiel, antragSpanne, antragWochentag, ANTRAG_SENDEN } from "../logic.js";
import { einreichenAbteilungLabel } from "../../chat/einreichenZiel.js";

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const APP = readFileSync(join(RACINE, "src/legacy/App.jsx"), "utf8").split("\n");
const ligne = (n) => APP[n - 1];
// MA-3 (23.12.2026) : UN effet ajouté sur la ligne 21935 — le message rouge « Bis-Datum liegt vor Von-Datum. » restait affiché après
// la correction de la date. Il ne touche ni les contrôles ni l'envoi. On retire exactement cet effet avant l'empreinte : elle reste celle du 41.
const MA3_FEHLER_WEG = 'useEffect(()=>{setFehler("");},[von,bis,detail,betrag]);';
// MA-3 (24.12.2026) : les dates de DÉPART viennent de Josan s'il en a compris une (assistent/antragVorgabe.js), sinon "" comme avant ; rien sur les contrôles ni l'envoi.
const MA3_VORGABE = ["useState(()=>vorgabeFuer(typ).von);const[bis,setBis]=useState(()=>vorgabeFuer(typ).bis);", 'useState("");const[bis,setBis]=useState("");'];
const hash = (a, b) => { const z0 = APP.slice(a - 1, b).join("\n"); expect(z0.split(MA3_VORGABE[0]).length - 1).toBe(1); const z = z0.replace(...MA3_VORGABE); expect(z.split(MA3_FEHLER_WEG).length - 1).toBe(b >= 21935 && a <= 21935 ? 1 : 0); return createHash("sha256").update(z.replace(MA3_FEHLER_WEG, "")).digest("hex").slice(0, 16); };
// fix-app4 1208 (6528f3dd26, app:fix_tranche4_1208 n°43) : l'envoi est enveloppé d'un try/catch qui, AUS (`!FIX4()`), relance
// l'erreur telle quelle — les contrôles et l'envoi sont ceux d'avant. On retire exactement cette paire avant l'empreinte.
const OHNE_FIX4 = [
  ["    try{await onSubmit(typ,{entwurfId:entwurfRef.current,erstellt,", "    await onSubmit(typ,{entwurfId:entwurfRef.current,erstellt,"],
  ["        :detail||M.label});}catch(err){if(!FIX4())throw err;sendetRef.current=false;setBusy(false);return setFehler(klartextBreit((err&&err.message)||String(err)));}   // app:fix_tranche4_1208 (n°43) : un rejet ne laisse plus le bouton bloqué", "        :detail||M.label});"],
];
const hashOhneFix4 = (a, b) => {
  let z = APP.slice(a - 1, b).join("\n");
  for (const [neu, alt] of OHNE_FIX4) { expect(z.split(neu).length - 1, neu).toBe(1); z = z.replace(neu, alt); }
  return createHash("sha256").update(z).digest("hex").slice(0, 16);
};

describe("T2-a étape 3 · le formulaire Antrag (v31) — montrer, sans rien décider", () => {
  it("① le destinataire vient de la table de routage, le décideur de ENTSCHEID_RECHT", () => {
    expect(antragZiel("urlaub").kommtAn).toBe("Verwaltung");
    // DÉCISION DE PROPRIETAIRE 09.11.2026 (audit fonctions ③) : Krank → Verwaltung + Lohn ; Gespräch → Verwaltung + GF + EL.
    expect(antragZiel("krank").kommtAn).toBe("Verwaltung & Lohnbuchhaltung");
    expect(antragZiel("gespraech").kommtAn).toBe("Verwaltung, Geschäftsführung & Einsatzleitung");
    expect(antragZiel("sonstige").kommtAn).toBe(einreichenAbteilungLabel("sonstiges"));
    expect(antragZiel("vorschuss").kommtAn).toBe(einreichenAbteilungLabel("vorschuss"));
    expect(antragZiel("tausch").kommtAn).toBe("Disposition");
    // audit 10.11 (lot « reste ») — verrou réécrit, aussi strict : le Teamleiter n'écrit plus les absences (24.10), il ne décide pas une Krankmeldung.
    expect(antragZiel("krank").entscheiden).toEqual(["einsatzleiter", "chefin", "master"]);
    expect(antragZiel("vorschuss").entscheiden).toEqual(["master", "chefin", "lohn"]);
    expect(antragZiel("x")).toEqual({ kommtAn: "", entscheiden: [] });
    // une copie : l'écran ne peut pas écrire dans la table des droits
    antragZiel("urlaub").entscheiden.push("niemand");
    expect(antragZiel("urlaub").entscheiden).not.toContain("niemand");
  });

  it("② jours civils, jours ouvrés (lun–ven), jour de semaine lundi = 0", () => {
    expect(antragSpanne("2026-11-02", "2026-11-08")).toEqual({ tage: 7, arbeitstage: 5 });
    expect(antragSpanne("2026-11-07", "")).toEqual({ tage: 1, arbeitstage: 0 });
    expect(antragSpanne("2026-10-30", "2026-11-02")).toEqual({ tage: 4, arbeitstage: 2 });
    expect(antragSpanne("2026-11-08", "2026-11-02")).toBe(null);
    expect(antragSpanne("", "")).toBe(null);
    expect(antragSpanne("20266-11-02", "")).toBe(null);
    expect(antragWochentag("2026-11-02")).toBe(0);
    expect(antragWochentag("2026-11-08")).toBe(6);
    expect(antragWochentag("")).toBe(-1);
  });

  it("③ le bouton dit ce qu'il envoie", () => {
    expect(ANTRAG_SENDEN).toEqual({ urlaub: "Urlaub beantragen", krank: "Krankmeldung senden", gespraech: "Gespräch anfragen",
      sonstige: "Antrag senden", vorschuss: "Vorschuss beantragen", tausch: "Tausch anfragen" });
    expect(ligne(22082)).toContain('{busy?tt("Wird gesendet …"):tt(ANTRAG_SENDEN[typ]||"Senden")}');
  });

  it("④ App.jsx garde ses 22520 lignes ; chaque ligne accordée porte son changement", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(ligne(21911)).toMatch(/^function AntragModal\(/);
    expect(ligne(593)).toContain("siehtAltAntrag, antragZiel, antragWochentag, antragSpanne, ANTRAG_SENDEN, antragDetailTeile }");
    expect(ligne(21987)).toContain('data-anker="antrag.ziel"');
    expect(ligne(21987)).toContain('{tt("Kommt an")}');
    expect(ligne(21987)).toContain('{tt("Entscheidet")}');
    expect(ligne(21987)).toContain("DROLE_LABEL[r]");
    expect(ligne(22021)).toContain('className="antrag-art"');
    expect(ligne(22021)).toContain("onClick={()=>setArt(a)}");
    for (const n of [22022, 22032]) expect(ligne(n), n).toContain('className="row2 antrag-spanne"');
    for (const n of [22022, 22023, 22032, 22033]) expect(ligne(n), n).toContain("antragWochentag(");
    for (const n of [22023, 22033]) expect(ligne(n), n).toContain('data-anker="antrag.tage"');
    for (const n of [22027, 22035, 22055]) {
      expect(ligne(n), n).toContain('className="btn-ghost filebtn full antrag-datei"');
      expect(ligne(n), n).toContain('{tt("PDF oder Foto")}');
    }
    expect(ligne(22035)).toContain("Pflicht");
    expect(ligne(22027)).toContain('"Optional"');
    expect(ligne(22062)).toContain('<span className="antrag-eur" aria-hidden="true">€</span>');
    // JETON A (B 15:56Z, décision B 3t74) : l'aide Krank dit le destinataire de la table de routage.
    // DÉCISION DE PROPRIETAIRE 09.11.2026 (③, jeton mnwf, une ligne remplacée) : elle le LIT dans la table (antragZiel), plus en dur.
    // J2 · 13.12 (décision Z1, couche Z1ANTRAGMODAL) : pour la Krankmeldung, elle nomme les profils que la CLOCHE atteint
    // (krankEmpfaengerText, la source de la tuile du MA) — plus large que le fil ; toujours lue, jamais en dur.
    expect(ligne(22041)).toContain('{tt("Geht direkt an")+" "+tt(krankEmpfaengerText())+". "+tt("Nach Bestätigung wirst du im Plan automatisch als abwesend geführt. Die AU kannst du auch später nachreichen.")}');
    expect(ligne(21987)).toContain("(antragZielMitGlocke(typ))");
    expect(antragZiel("krank").kommtAn).toBe("Verwaltung & Lohnbuchhaltung");
    expect(ligne(22062)).toContain("value={betrag} onChange={e=>setBetrag(e.target.value)}");
  });

  it("⑤ ok() — contrôles et envoi — est octet pour octet celui de fa50f0de3", () => {
    expect(ligne(21936)).toBe("  const ok=async()=>{");
    expect(hashOhneFix4(21936, 21983)).toBe("65d49cb2a877af16"); // T44-I1 16.11 : la ligne 21965 enveloppe setFehler(err.message) dans klartextBreit (AUS = identité) — l'empreinte d'avant était 236ca5f40acad580 // audit 10.11 Urlaub m2 : la ligne 21946 pose frage() pour un Urlaub qui commence dans le passé (remplacée, pas insérée) — l'ancienne empreinte était 4538fbff0a1a61f2
    // A 08.11 : seule la ligne 21935 a changé depuis fa50f0de3 — 2c (d1a68e6253, recette APRÈS-A) y ajoute
    // la fermeture de la feuille par Échap (un useEffect keydown → onClose), rien sur les contrôles ni l'envoi.
    // L'empreinte suit cette ligne, toujours exacte ; ok() (21936-21983) reste celle de fa50f0de3.
    expect(ligne(21935)).toContain('if(e.key==="Escape"||e.key==="Esc")onClose&&onClose();');
    // LOT C 11.11 (P005-01) : la ligne 21911 — la signature — reçoit `sd=null` (les fériés de la maison pour le
    // compteur de jours), remplacée, pas insérée ; rien sur les contrôles ni l'envoi. L'ancienne empreinte était de87e90f11d7d449.
    expect(ligne(21911)).toBe('function AntragModal({typ,maName="",onClose,onSubmit,shifts,sd=null}){   // P005-01 : `sd` = les Stammdaten, pour les fériés de la maison dans le compteur de jours');
    // TRAIN 41, 14.11.2026 (P3 P57 A, posé par d9c0e7cda9 depuis le fichier de lignes T41/P57-A.txt) :
    // UNE SEULE ligne de l'intervalle a changé, la 21920 — repère « 04-9 : Änderung melden ouvre le
    // sonstiger Antrag déjà rempli » : `const[detail,setDetail]=useState("")` devient
    // `useState(()=>typ==="sonstige"?antragVorlageNehmen():"")`. C'est l'état d'ouverture du formulaire,
    // remplacée et non insérée ; rien sur les contrôles ni sur l'envoi, qui restent ceux de fa50f0de3
    // (l'empreinte de ok(), 21936–21983, est intacte ci-dessus). Les deux empreintes suivent cette ligne.
    // Anciennes empreintes, avant le 41 : cbafba75a16a6b7e et 3781478ee724589d.
    // 24.12.2026 (MA-3) : la ligne 21919 seule, `von` et `bis` s'ouvrent avec le jour que Josan a compris (vorgabeFuer, vide sinon) ; rien sur les contrôles ni l'envoi. Avant : aeb592c9e23040a6.
    expect(hash(21912, 21935)).toBe("e135c7243850dfc7");   // les lignes 21912–21935 : à l'octet celles du 41
    expect(hash(21911, 21935)).toBe("40abc1cfa1e012db");
    // la 21920 est bien la SEULE qui bouge : les deux bornes de l'intervalle sont épinglées en clair.
    expect(ligne(21912)).toBe("  const M=ANTRAG_META[typ];");
  });

  it("⑥ testids, JosanWahl et liste des Arten : gardés", () => {
    expect(ligne(22020)).toBe('        <JosanWahl className="inp" value={art} onChange={e=>setArt(e.target.value)}>');
    expect(ligne(22052).trim()).toBe('data-testid="sonstige-text"');
    expect(ligne(22021).match(/\{\["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"\]\.map/g)).toHaveLength(2);
    for (const n of [22028, 22036, 22056]) expect(ligne(n), n).toContain('<input ref={fRef} type="file" accept="image/*,application/pdf"');
  });
});
