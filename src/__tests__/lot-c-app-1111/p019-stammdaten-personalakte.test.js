// Parcours 019 (Teamleiter, Stammdaten) — décision n° 10 : `schreiben.verwaltung` n'est PAS donné au
// Teamleiter ; l'écran s'aligne sur le serveur.
//  P019-F1  : le champ Name s'ouvrait avec `mitarbeiter.write` alors que le serveur exige `verwaltung` : nom
//             écrit dans la fiche, puis 403 et 25 refus « Einsatztabelle ». Attendu : champ verrouillé.
//  P019-F2  : « × » offert puis refusé après « LÖSCHEN ». Attendu : même juge, bouton inerte.
//  P019-F1b : en Verwaltung, la cascade du plan partait du CLIENT avant la réponse du serveur (25 refus) et le
//             succès se disait avant. Attendu : serveur d'abord ; cascade client seulement sans serveur.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, ausfuehren, jsxAusfuehren } from "./_app.js";
import { darfSchreiben, stammGruppeDarf } from "../../lib/roles.js";

const rechte = (drole) => { const z = zeile('maDarf=stammGruppeDarf("mitarbeiter",drole,schreibRechte),');
  const a = z.indexOf("const stammDarf=");
  return ausfuehren(`const schreibRechte=null;${z.slice(a, z.indexOf("/*", a))}\nreturn {maDarf, personalaktenDarf: typeof personalaktenDarf === "undefined" ? undefined : personalaktenDarf, emailDarf};`, { drole, stammGruppeDarf, darfSchreiben }); };

describe("LOT C · P019-F1 / P019-F2 — renommer et retirer un Mitarbeiter suivent le droit du serveur", () => {
  it("Teamleiter : il garde `mitarbeiter`, mais pas la Personalakte ; Verwaltung : les deux", () => {
    expect(rechte("teamleiter")).toMatchObject({ maDarf: stammGruppeDarf("mitarbeiter", "teamleiter", null), personalaktenDarf: false });
    expect(rechte("verwaltung").personalaktenDarf).toBe(true);
    expect(darfSchreiben("verwaltung", "teamleiter", null)).toBe(false);
  });
  const feld = async (r) => { const z = zeile('onSpeichern={v=>upd(m.id,"name",v)}'); const a = z.indexOf("<StammTextFeld ");
    return jsxAusfuehren(z.slice(a, z.indexOf("/>", a) + 2), { StammTextFeld: "F", m: { id: "m1", name: "Test Person" }, upd: () => {}, ...r }); };
  it("le champ Name est fermé sans la Personalakte, ouvert avec", async () => {
    expect((await feld({ maDarf: true, personalaktenDarf: false })).props.disabled).toBe(true);
    expect((await feld({ maDarf: true, personalaktenDarf: true })).props.disabled).toBe(false);
    expect((await feld({ maDarf: false, personalaktenDarf: true })).props.disabled).toBe(true);
  });
  it("le geste `upd` lui-même refuse le nom sans la Personalakte ; les autres champs restent ouverts", () => {
    const z = zeile("const upd=async(id,f,v)=>{if(!(");
    const tor = z.slice(z.indexOf("if(!("), z.indexOf("const aktuell=")) + z.slice(z.indexOf('if(f==="name"'), z.indexOf("return;", z.indexOf('if(f==="name"')) + 7);
    const geht = (f, r) => ausfuehren(`${tor}\nreturn true;`, { f, emailDarf: true, ...r }) === true;
    expect(geht("name", { maDarf: true, personalaktenDarf: false })).toBe(false);
    expect(geht("name", { maDarf: true, personalaktenDarf: true })).toBe(true);
    expect(geht("tel", { maDarf: true, personalaktenDarf: false })).toBe(true);
    expect(geht("email", { maDarf: false, personalaktenDarf: false })).toBe(true);
  });
  it("« × » : inerte sans la Personalakte, avec son motif", async () => {
    const z = zeile('data-anker="verwaltung-stamm-mitarbeiter-entfernen"'); const a = z.indexOf('<button className="edp-del"');
    const knopf = (r) => jsxAusfuehren(z.slice(a, z.indexOf("</button>", a) + 9), { tt: (x) => x, del: () => {}, i: 0, ...r });
    const zu = await knopf({ maDarf: true, personalaktenDarf: false });
    expect(zu.props.disabled).toBe(true);
    expect(zu.props.title).not.toBe("");
    expect((await knopf({ maDarf: true, personalaktenDarf: true })).props).toMatchObject({ disabled: false, title: "" });
  });
});

describe("LOT C · P019-F1b — renommer : le serveur d'abord", () => {
  const z = zeile("const mitarbeiterUmbenennen=(mid,alt,neu)=>{");
  const a = z.indexOf("const mitarbeiterUmbenennen=");
  const code = z.slice(a, a + "const mitarbeiterUmbenennen=(mid,alt,neu)=>".length) + klammerAb(z, a + "const mitarbeiterUmbenennen=(mid,alt,neu)=>".length) + ";";
  async function umbenennen(server) {
    const plan = []; const toasts = []; const klient = [];
    const fn = ausfuehren(`${code}\nreturn mitarbeiterUmbenennen;`, { data: { stammdaten: { mitarbeiter: [] }, weeks: [] }, conf: {}, waState: {}, durchfuehrung: {}, antraege: [],
      umbenennenPlan: () => ({ wochen: [{ tag: "KW46-26" }, { tag: "KW47-26" }], zahlen: { conf: 1, wa: 0, durchfuehrung: 0, antraege: 0, plan: 2 }, conf: { neu: 1 }, geteilt: true }),
      updateWeek: (tag) => plan.push(tag), wocheUmbenennen: () => {}, setConf: (c) => klient.push(c), setWaState: () => {}, setDurchfuehrung: () => {}, setDurchfuehrungState: () => {}, sSet: async () => {},
      setAntraege: () => {}, bestaetigungNamenRepository: { umhaengen: async () => {} }, zeitbefundNamenRepository: { umhaengen: async () => {} }, sonderfallNamenRepository: { umhaengen: async () => {} },
      maeClientAn: () => false, umbenennenAmServer: server, frischLesen: { current: () => {} }, toast: (t, k) => toasts.push([t, k]), console: { warn: () => {} } });
    const p = fn("m1", "Alt Name", "Neu Name");
    const fertig = await p.fertig;
    return { plan, toasts, klient, fertig };
  }
  it("le serveur a répondu : AUCUNE écriture du plan depuis le client (plus de 25 refus), succès permis", async () => {
    expect(await umbenennen(async () => ({ ok: true }))).toEqual({ plan: [], toasts: [], klient: [], fertig: true });
  });
  it("pas de serveur (démo, hors ligne) : la cascade du client, plan compris, comme avant", async () => {
    expect(await umbenennen(async () => null)).toEqual({ plan: ["KW46-26", "KW47-26"], toasts: [], klient: [{ neu: 1 }], fertig: true });
  });
  it("le serveur refuse : l'erreur seule, rien n'est écrit, pas de succès", async () => {
    expect(await umbenennen(async () => { throw new Error("Namen ändert, wer die Personalakte pflegt"); }))
      .toEqual({ plan: [], toasts: [["Namen ändert, wer die Personalakte pflegt", "err"]], klient: [], fertig: false });
  });
  it("« Name geändert — … mitgeführt » attend ce verdict", async () => {
    const zz = zeile('if(f==="name"&&mitarbeiterUmbenennen){const um=mitarbeiterUmbenennen(id,alt,wert);');
    const b = zz.indexOf('if(f==="name"&&mitarbeiterUmbenennen)');
    const stueck = zz.slice(b, b + 'if(f==="name"&&mitarbeiterUmbenennen)'.length) + klammerAb(zz, b + 'if(f==="name"&&mitarbeiterUmbenennen)'.length);
    const sagt = async (fertig) => { const toasts = [];
      ausfuehren(stueck, { f: "name", id: "m1", alt: "A", wert: "B", tt: (x) => x, toast: (t) => toasts.push(t), mitarbeiterUmbenennen: () => ({ zahlen: { plan: 2, antraege: 0, conf: 1, wa: 0, durchfuehrung: 0 }, fertig }) });
      const sofort = toasts.length; await new Promise((r) => setTimeout(r, 0)); return { sofort, toasts }; };
    expect(await sagt(Promise.resolve(false))).toEqual({ sofort: 0, toasts: [] });
    expect(await sagt(Promise.resolve(true))).toEqual({ sofort: 0, toasts: ["Name geändert — Planung und Einträge wurden mitgeführt (3)"] });
  });
});
