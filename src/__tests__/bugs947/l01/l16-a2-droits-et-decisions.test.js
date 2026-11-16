// ============================================================
//  BUGS-947 · L01 · ANNEXE A.2 DU RAPPORT L16 — quatre defauts de droits
//  et de decisions, plus le filtre « nur OK ».
//
//  A.2/LL4183-4186 (= S1) · A.2/L~3800-3810 · A.2/L~3990 (= S4)
//  A.2/LL3063 · A.2/L~3924
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { statusWirkung } from "../../../lib/lohn.js";
import { istAdmin, DROLE_ORDER } from "../../../lib/roles.js";
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("A.2/LL4183-4186 — une Ist refusee ne repasse plus en « bestätigt » toute seule", () => {
  const l = (APP.match(/^.*const vorherIst=ist\[e\.id\];.*$/m) || [""])[0];

  it("la declaration regarde la DECISION d'avant avant de se juger elle-meme", () => {
    expect(l).not.toBe("");
    expect(l).toContain("const entschieden=!!(vorherIst&&vorherIst.st&&vorherIst.st!==\"offen\");");
    expect(APP).not.toContain("const st=Math.abs(istN-e.net)<=tol?\"ok\":\"offen\";");
  });

  it("la regle, jouee sur les quatre cas qui comptent", () => {
    // La regle telle qu'elle est ecrite dans App.jsx.
    const regle = (vorherIst, von, bis, imToleranz) => {
      const neuerWert = !vorherIst || vorherIst.von !== von || vorherIst.bis !== bis;
      const entschieden = !!(vorherIst && vorherIst.st && vorherIst.st !== "offen");
      return (entschieden && neuerWert) ? "offen"
        : (entschieden ? vorherIst.st : (imToleranz ? "ok" : "offen"));
    };
    // ① rien d'avant : le jugement automatique joue, comme toujours.
    expect(regle(null, "08:00", "16:00", true)).toBe("ok");
    expect(regle(null, "08:00", "18:00", false)).toBe("offen");
    // ② une Ist REFUSEE, corrigee : elle repart en attente de decision —
    //    AVANT, elle revenait a « ok » et personne ne la revoyait.
    const refuse = { st: "abgelehnt", von: "08:00", bis: "18:00" };
    expect(regle(refuse, "08:00", "16:00", true)).toBe("offen");
    // ③ une Ist DEJA CONFIRMEE, changee : elle repart en attente aussi.
    const ok = { st: "ok", von: "08:00", bis: "16:00" };
    expect(regle(ok, "08:00", "17:00", false)).toBe("offen");
    // ④ le MEME enregistrement renvoye tel quel ne defait pas la decision.
    expect(regle(ok, "08:00", "16:00", true)).toBe("ok");
    expect(regle(refuse, "08:00", "18:00", false)).toBe("abgelehnt");
  });

  it("et le mot dit a l'homme suit le verdict, il ne le precede pas", () => {
    // 16.10.2026 — CE CAS BORNAIT SON EXTRAIT A 1600 CARACTERES, et la ligne
    // du verdict ayant grandi, le mot de la fin tombait hors de la fenetre.
    // Je m'applique ma propre regle : on borne par le NOM du geste suivant.
    const i = APP.indexOf("const vorherIst=ist[e.id];");
    const fin = APP.indexOf("const all=useMemo(()=>week?weekEinsaetze(week)", i);
    expect(i).toBeGreaterThan(0);
    expect(fin, "la fin de saveIst a disparu").toBeGreaterThan(i);
    const corps = APP.slice(i, fin);
    // Le fait garde : le mot dit a l'homme LIT le verdict `st` — il ne
    // recopie pas la comparaison de tolerance. Une Ist refusee puis corrigee
    // s'annonce donc « Einsatzleitung prüft » et non « bestätigt ».
    const iToast = corps.search(/toast\(st==="ok"\?/);
    expect(iToast, "le mot de la fin ne lit plus le verdict").toBeGreaterThan(-1);
    expect(iToast, "il parle avant que le verdict existe").toBeGreaterThan(corps.indexOf("const st="));
    // 04.11.2026 · AUD-D07-G2-005 (R3.3 · F5) : le salarié ne s'auto-confirme
    // plus sous la tolérance ; « ok » ne reste que sur une case déjà libérée
    // par la Dispo et non modifiée — le mot le dit, sans « automatisch ».
    expect(corps).not.toContain("automatisch bestätigt");
    expect(corps).toContain("bereits bestätigt");
    expect(corps).toContain("Einsatzleitung prüft");
    expect(corps).not.toMatch(/toast\(Math\.abs\(istN-e\.net\)/);
  });
});

describe("A.2/L~3800-3810 — on n'invite plus au-dessus de soi", () => {
  it("seul un master peut proposer le role master, AUX DEUX ENDROITS QUI DONNENT", () => {
    // On ne juge pas le FICHIER : on juge la SECTION qui distribue les
    // acces. « master » se nomme ailleurs pour de bonnes raisons (cas suivant).
    const i = APP.indexOf("{isAdmin&&<Sec n=\"🔐\" t=\"TEAM & ROLLEN\"");
    expect(i, "la section TEAM & ROLLEN a disparu").toBeGreaterThan(0);
    const sec = APP.slice(i, APP.indexOf("</Sec>", i));
    // ① le menu d'invitation (une Rolle pour un e-mail neuf) :
    expect(sec).toContain("{(drole===\"master\"?[\"master\",...DROLE_ORDER]:DROLE_ORDER).map(k=>");
    expect(sec, "la section des acces offre encore master a qui n'en est pas")
      .not.toContain("[\"master\",...DROLE_ORDER].map(k=>");
    // ② 16.10.2026 — CE BANC N'EN VOYAIT QU'UN, et il y en avait DEUX. La
    //    meme section « TEAM & ROLLEN » porte « ✎ Rollen », qui change les
    //    roles d'un acces DEJA LA : la chefin pouvait y cocher « master »,
    //    sur n'importe quel compte, le sien compris. Meme marche vers le
    //    haut, meme garde.
    expect(APP).toContain("const WAEHLBARE_DROLES=drole===\"master\"?[\"master\",...DROLE_ORDER]:DROLE_ORDER;");
    expect(APP).toContain("{WAEHLBARE_DROLES.map(d=>(<label key={d}");
    expect(APP, "la liste des cases a cocher s'appelait « TOUS » et ne l'est plus")
      .not.toContain("const ALLE_DROLES=");
  });

  it("decocher une case absente ne retire rien : la liste part du COMPTE, pas du rendu", () => {
    // Le point delicat de ② : si la case « master » n'est plus dessinee, la
    // chefin qui enregistre les roles d'un master ne doit pas le DEMASTERISER
    // au passage. La selection est initialisee depuis le compte
    // (`setRollenSel(droleListe(p))`), pas depuis la liste dessinee — donc un
    // role qu'elle ne voit pas, elle ne peut ni le donner ni le prendre.
    expect(APP).toContain("const openRollen=(p)=>{setRollenEdit(p);setRollenSel(droleListe(p));};");
    expect(APP).toContain("const toggleRolle=(d)=>setRollenSel(s=>s.includes(d)?s.filter(x=>x!==d):[...s,d]);");
    // La regle, jouee : la chefin ouvre le compte d'un master, coche « lohn »,
    // enregistre. Elle n'a jamais pu toucher a « master ».
    const sichtbar = (drole) => (drole === "master" ? ["master", ...DROLE_ORDER] : DROLE_ORDER);
    const liste = sichtbar("chefin");
    expect(liste).not.toContain("master");
    let sel = ["master", "teamleiter"];                   // openRollen : le COMPTE
    const toggle = (d) => { sel = sel.includes(d) ? sel.filter((x) => x !== d) : [...sel, d]; };
    for (const d of ["lohn"]) { expect(liste).toContain(d); toggle(d); }
    expect(sel).toEqual(["master", "teamleiter", "lohn"]);
    // et « master » ne peut pas etre decoche non plus : la case n'existe pas.
    expect(liste.includes("master")).toBe(false);
  });

  it("et les listes qui ne DONNENT pas de role gardent la leur", () => {
    // Trois enumerations nomment encore « master » et c'est voulu — aucune
    // n'accorde quoi que ce soit :
    //  · la porte de la DEMO (un PIN la garde ; l'oter fermerait la demo),
    expect(APP).toContain("{[\"master\",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</JosanWahl>");
    //  · le selecteur de role de la demo,
    expect(APP).toContain("const roles=[\"master\",...DROLE_ORDER];");
    //  · l'annuaire des destinataires d'un message.
    expect(APP).toContain("droles:[\"master\",...DROLE_ORDER],");
    // Et la grille des droits d'ECRITURE la garde aussi : « der Administrator
    // bleibt immer dabei » — la case y est dessinee mais inerte, c'est elle
    // qui DIT que l'admin est toujours dedans. L'oter mentirait.
    expect(APP).toContain("{[\"master\",...DROLE_ORDER].map(r=>(");
    expect(APP).toContain("disabled={unentziehbar(b).includes(r)}");
  });

  it("et la chefin, qui est pourtant admin, ne l'a plus dans sa liste", () => {
    // `istAdmin` englobe master ET chefin : c'est voulu pour les ecrans,
    // mais cela faisait de l'invitation une marche vers le haut.
    expect(istAdmin("chefin")).toBe(true);
    expect(istAdmin("master")).toBe(true);
    const liste = (drole) => (drole === "master" ? ["master", ...DROLE_ORDER] : DROLE_ORDER);
    expect(liste("master")).toContain("master");
    expect(liste("chefin")).not.toContain("master");
    expect(liste("chefin")).toContain("chefin");
  });
});

describe("A.2/L~3990 — un compte de la Disposition ne s'attache plus a un employe", () => {
  const l = (APP.match(/^.*const accOf=\(m\)=>.*$/m) || [""])[0];

  it("l'appariement par e-mail exige un compte de MITARBEITER, non deja lie", () => {
    expect(l).toContain("p.role===\"mitarbeiter\"&&!p.mitarbeiter_id&&");
  });

  it("le lien explicite, lui, passe toujours en premier", () => {
    expect(l.indexOf("p.mitarbeiter_id===m.id")).toBeLessThan(l.indexOf("p.role===\"mitarbeiter\""));
  });

  it("la regle, jouee sur le cas du rapport", () => {
    const accOf = (konten, m) => (konten || []).find((p) => p.mitarbeiter_id === m.id
      || (p.role === "mitarbeiter" && !p.mitarbeiter_id && p.email && m.email
        && p.email.toLowerCase() === (m.email || "").toLowerCase()));
    const m = { id: "ma1", email: "Chef@josan.de" };
    // Le compte de la Disposition partage l'adresse : il ne doit PAS etre
    // pris pour le compte de l'employe.
    const dispo = { role: "chefin", email: "chef@josan.de" };
    expect(accOf([dispo], m)).toBe(undefined);
    // Un vrai compte Mitarbeiter sur la meme adresse, lui, est le bon.
    const mitarbeiter = { role: "mitarbeiter", email: "chef@josan.de" };
    expect(accOf([dispo, mitarbeiter], m)).toBe(mitarbeiter);
    // Et le lien explicite gagne toujours.
    const lie = { role: "mitarbeiter", mitarbeiter_id: "ma1", email: "autre@josan.de" };
    expect(accOf([dispo, lie], m)).toBe(lie);
  });
});

describe("A.2/LL3063 — le filtre « nur OK » lit la REGLE, plus le texte brut", () => {
  it("le filtre appelle statusWirkung", () => {
    expect(APP).toContain("(!nurOk||statusWirkung(e.status).lohn)");
    expect(APP).not.toContain("e.status===\"Erfolgreich\"||e.status===\"Ausfallschicht bezahlt\"");
  });

  it("la regle garde le MEME ensemble, et en plus elle nettoie", () => {
    // Les deux statuts que le filtre nommait a la main :
    expect(statusWirkung("Erfolgreich").lohn).toBe(true);
    expect(statusWirkung("Ausfallschicht bezahlt").lohn).toBe(true);
    // Ceux qu'il excluait, et qui restent exclus :
    expect(statusWirkung("Storniert").lohn).toBe(false);
    expect(statusWirkung("Ausfallschicht unbezahlt").lohn).toBe(false);
    expect(statusWirkung("Ausfallschicht").lohn).toBe(false);
    // CE QU'IL NE VOYAIT PAS : une espace. `statusWirkung` nettoie.
    expect(statusWirkung(" Erfolgreich ").lohn).toBe(true);
    expect(" Erfolgreich " === "Erfolgreich").toBe(false);
  });
});

describe("A.2/L~3924 — l'effet « marquer lu » voit tout ce qu'il lit", () => {
  it("ses deps portent la boite ET l'identite du lecteur", () => {
    expect(APP).toContain("},[view,dispoMsgs,me]);");
  });
});
