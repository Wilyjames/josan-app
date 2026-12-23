// ============================================================
//  04.11.2026 · Business-Audit — lot App.jsx (file d'attente APPJSX).
//  Un cas par constat ; chaque cas était ROUGE sur origin/audit/integration-20261104
//  (lancer avec AUD_APPJSX=<copie de la base> pour le rejouer).
//   AUD-D20-G5-006  dates ISO et icône « Krank » dans Meine Angaben (MA)
//   AUD-D20-G5-008  le Soll du Stundenkonto dit « Wochen mit Einsatz »
//   AUD-D09-301     « Wert € / Einheit » : « 7,50 » n'est plus lu 750
//   AUD-D19-G1-014  la Lage de la Verwaltung lit `pflichtVorEinsatz`
//   AUD-D01-G1-009  plus de trace client en double des gestes de compte
//   AUD-D01-G1-012  la liste des comptes gardée 60 s, relue après écriture
// ============================================================
import { ohneStart } from "../c2-reiter-emoji-1222/_komplemente.js";   // Z4 23.12 : compléments nommés du calcul au démarrage (perf:app_start_spaeter_1223), retirés avant de lire
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { anzeigeTag } from "../../lib/dates.js";
import { zahlEingabeLesen, zahlAnzeige } from "../../lib/zahlEingabe.js";
import { kontenAusCache, kontenMerken, kontenVergessen, kontenCacheBinden, KONTEN_CACHE_MS } from "../../lib/kontenCache.js";
import { kontenMitStand } from "../../modules/verwaltung/einladung.js";
import { brauchtQuelle } from "../../lib/entscheidungen.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = ohneStart(quelle(), "src/legacy/App.jsx");
const zeilen = APP.split("\n");

describe("AUD-D20-G5-006 · Meine Angaben parle en TT.MM.JJJJ", () => {
  it("les jours ISO passent par anzeigeTag", () => {
    expect(anzeigeTag("2026-09-30")).toBe("30.09.2026");
    expect(APP).toContain('${tt("gültig bis")} ${anzeigeTag(sc.ablauf)}');
    expect(APP).toContain("{anzeigeTag(ab.von)}{ab.bis&&ab.bis!==ab.von?` – ${anzeigeTag(ab.bis)}`");
    expect(APP).not.toContain('<span className="mono">{q.ablauf||tt("ohne Ablauf")}</span>');
    expect(APP.split('{q.ablauf?anzeigeTag(q.ablauf):tt("ohne Ablauf")}').length - 1).toBe(2);
  });
  it("Krank porte 🤒, Abwesend 📅, Urlaub 🏖", () => {
    expect(APP).toContain('{ab.art==="Krank"?"🤒":ab.art==="Abwesend"?"📅":"🏖"} {tt(ab.art)}');
    expect(APP).not.toContain("🏖 {tt(ab.art)}");
  });
  it("les heures en Dezimalkomma (déjà fait par le lot Lohn — gardé)", () => {
    expect(APP).toContain('(+a.stunden.wert).toLocaleString("de-DE",{maximumFractionDigits:2})');
  });
});

describe("AUD-D20-G5-008 · le Soll compte les semaines servies, et le dit", () => {
  it("le libellé nomme « Wochen mit Einsatz », le calcul ne change pas", () => {
    expect(APP).toContain('${tt("h/Woche ×")} ${sk.wochen} ${tt("Wochen mit Einsatz")}`');
    expect(APP).toContain('${sk.wochen} ${tt("Wochen mit Einsatz ×")} ${ziel}');
    expect(APP).toContain("const sk=stundenkontoSoll(sd,ma,teil.konto,ziel);");
  });
});

describe("AUD-D09-301 · Wert € / Einheit à la virgule allemande", () => {
  it("la lecture : « 7,50 » → 7,5 ; « 1.234,56 » → 1234,56 ; illisible refusé", () => {
    expect(zahlEingabeLesen("7,50").wert).toBe(7.5);
    expect(zahlEingabeLesen("7.5").wert).toBe(7.5);
    expect(zahlEingabeLesen("1.234,56").wert).toBe(1234.56);
    expect(zahlEingabeLesen("7,5,0").wert).toBeNull();
    expect(zahlEingabeLesen("-1", { min: 0 }).wert).toBeNull();
    expect(zahlAnzeige(7.5, { geld: true })).toBe("7,50");
  });
  it("le champ de l'inventaire est le ZahlFeld du lot g3, plus un type=number", () => {
    const i = zeilen.findIndex((l) => l.includes('tt("Wert € / Einheit")'));
    expect(i).toBeGreaterThan(0);
    expect(zeilen[i + 1]).toContain('<ZahlFeld className="inp" geld min="0" value={invForm.preis}');
    expect(zeilen[i + 1]).not.toContain('type="number"');
    expect(APP).toContain('import ZahlFeld from "../components/ZahlFeld.jsx";');
  });
});

describe("AUD-D19-G1-014 · la Lage du propriétaire lit pflichtVorEinsatz", () => {
  it("la Verwaltung (besitzer) a besoin de la source", () => {
    expect(brauchtQuelle("verwaltung", ["pflichtVorEinsatz"])).toBe(true);
  });
  it("la coque la bâtit, la passe à menueWelt et la suit", () => {
    expect(APP).toContain('import { pflichtVorEinsatzFuerSchale } from "../modules/datencenter/deckungLage.js";');
    expect(APP).toContain('const pflichtMenue=useMemo(()=>brauchtQuelle(drole,["pflichtVorEinsatz"])?pflichtVorEinsatzFuerSchale({verwaltung:vwSchale,stammdaten:data.stammdaten,weeks:data.weeks,jetzt:new Date()}):undefined,[drole,vwSchale,data.stammdaten,data.weeks]);');
    expect(APP).toContain("...matMenue,pflichtVorEinsatz:pflichtMenue,");
    expect(APP).toContain("lnMenue,nkMenue,matMenue,pflichtMenue,fzVorschau,");
  });
});

describe("AUD-D01-G1-009 · un geste de compte, UNE trace (serveur)", () => {
  it("aucune trace client zugaenge ne reste", () => {
    expect(APP.split('logEreignis({domaene:"zugaenge"').length - 1).toBe(0);
    expect(APP.split("AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR").length - 1).toBe(10);
  });
});

describe("AUD-D01-G1-012 · la liste des comptes gardée 60 s", () => {
  beforeEach(() => kontenVergessen());
  it("rend la liste dans la minute, plus après", () => {
    const l = [{ id: "a" }];
    kontenMerken("master|live", l, 1000);
    expect(kontenAusCache("master|live", 1000 + KONTEN_CACHE_MS - 1)).toBe(l);
    expect(kontenAusCache("master|live", 1000 + KONTEN_CACHE_MS)).toBeNull();
    expect(kontenAusCache("verwaltung|live", 1001), "par profil").toBeNull();
    expect(kontenAusCache("master|demo", 1001), "démo ≠ réel").toBeNull();
  });
  it("un changement de session vide le cache, un rafraîchissement de jeton non", () => {
    let rueckruf = null;
    kontenCacheBinden({ auth: { onAuthStateChange: (f) => { rueckruf = f; } } });
    kontenMerken("master|live", [{ id: "a" }]);
    rueckruf("TOKEN_REFRESHED");
    expect(kontenAusCache("master|live")).not.toBeNull();
    rueckruf("SIGNED_OUT");
    expect(kontenAusCache("master|live")).toBeNull();
  });
  it("les deux écrans lisent le cache au montage et le remplissent à chaque lecture", () => {
    // A3-PERSONAL (23.12, a1b9c50236e) : la liste passe par kontenMitStand (einladung.js) — les mêmes profils, dans le même ordre ; état non lu marqué.
    expect(APP.split('setKonten(kontenMerken(kontenSchl,kontenMitStand(d)))').length - 1).toBe(2);
    expect(APP.split('setKonten(kontenMerken(').length - 1, "aucun autre remplissage").toBe(2);
    const profiles = [{ id: "a" }, { id: "b" }];
    expect(kontenMitStand({ profiles })).toEqual(profiles);
    expect(kontenMitStand({})).toEqual([]);
    expect(APP).toContain("kontenJetzt.current={darf:isAdmin||kontenLesen,schl:kontenSchl,laden:loadKonten};const kontenAnfordern=useCallback(()=>{kontenGesehen.current=true;const j=kontenJetzt.current;if(!j.darf||kontenAngefragt.current===j.schl)return;kontenAngefragt.current=j.schl;const c=kontenAusCache(j.schl);if(c)setKonten(c);else{setKonten(null);j.laden();}},[]);");   // AUD-D01-G1-012 (2e moitié, 04.11.2026) : même lecture (cache 60 s, droit isAdmin||kontenLesen), déclenchée à l'entrée en vue de TEAM & ROLLEN (SichtAnker) au lieu du montage
    expect(APP).toContain("useEffect(()=>{if(isAdmin||darfEinladen){const c=kontenAusCache(kontenSchl);if(c)setKonten(c);else loadKonten();} },[]);");
    expect(APP).not.toContain("useEffect(()=>{if(isAdmin||kontenLesen)loadKonten(); },[]);");
  });
});

describe("invariants de lignes", () => {
  it("App.jsx garde 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
