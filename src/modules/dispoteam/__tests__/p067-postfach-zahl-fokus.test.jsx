// ============================================================
//  11.11.2026 · P067-3 / P057-1 / P067-2 (FAUTE de A.u-app1) — côté module dispoteam.
//   P067-3 / P057-1 : komm/postfachZahl.js — usePostfachUngelesen(drole, lesId), le chiffre de la pastille
//     Team › Postfach (même requête, même clé, même règle que KommTeam) pour l'hôte (« Jetzt erledigen »).
//   P067-2 : TeamChat accepte fokusKonvId / onFokusVerbraucht (patron DispoChatFaeden.jsx:86) : il ouvre le fil visé,
//     puis rend la main à l'hôte.
//  ROUGE sur c074bf6fbd (postfachZahl.js absent, TeamChat sourd à fokusKonvId) ; VERT ici. Données ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import TeamChat from "../components/TeamChat.jsx";

const PZ = "src/modules/dispoteam/komm/postfachZahl.js";
const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const KONTO = { email: "eva.einsatz@example.test", id: "k-eva" };
const PROFILE = { eva: { email: KONTO.email, name: "Eva Einsatz", drole: "gf", id: "d-eva" } };
const faden = (konvId, ungelesen, extra = {}) => ({ konvId, abteilungId: "buero", abteilung: { label: "Büro" }, wer: "Max Muster", maId: "m1", ungelesen, archiviert: false, ...extra });
const POST = [faden("a_gf_m1", 2), faden("a_gf_m2", 0), faden("a_gf_m3", 1, { archiviert: true }), faden("a_gf_m4", 1)];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });

describe("P067-3 / P057-1 · postfachZahl.js — le chiffre du Postfach hors de Team", () => {
  it("le fichier existe et exporte usePostfachUngelesen(drole, lesId) et la règle pure postfachUngelesen", async () => {
    expect(existsSync(PZ)).toBe(true);
    const m = await import("../komm/postfachZahl.js");
    expect(typeof m.usePostfachUngelesen).toBe("function");
    expect(m.usePostfachUngelesen.length).toBe(2);
    expect(m.postfachUngelesen(POST)).toBe(2);   // non archivés ET au moins un non lu
    expect(m.postfachUngelesen(null)).toBe(0);
    expect(m.postfachUngelesen([null, faden("x", "3")])).toBe(1);
  });
  it("même requête et même clé que KommTeam : le cache (drole, lesId) de Team donne le chiffre", async () => {
    const { usePostfachUngelesen } = await import("../komm/postfachZahl.js");
    queryClient.setQueryData(["chat-abt-buero", "gf", "d-eva", 0], POST);
    const Zahl = ({ drole, lesId }) => <b>{usePostfachUngelesen(drole, lesId)}</b>;
    expect(mal(<Zahl drole="gf" lesId="d-eva" />)).toBe("<b>2</b>");
    expect(mal(<Zahl drole="gf" lesId="k-autre" />)).toBe("<b>0</b>");   // une autre clé de lecture : pas ce cache
    const KT = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(KT).toContain("useAbteilungPosteingang(ich.drole, lesId)");
    expect(KT).toContain("post: postfachUngelesen(postFaeden),");   // une seule règle pour les deux pastilles
  });
});

describe("P067-2 · TeamChat reçoit la cible de la cloche", () => {
  const rendu = (props) => mal(<TeamChat account={KONTO} drole="gf" dispoProfiles={PROFILE} dispoMsgs={[]} toast={() => {}} postIch={{ id: "d-eva", name: "Eva Einsatz" }} {...props} />);
  it("fokusKonvId d'un fil Postfach : Team s'ouvre sur ce fil", () => {
    queryClient.setQueryData(["chat-abt-buero", "gf", "d-eva", 0], POST);
    expect(rendu({}).includes('data-anker="team.postfach.faden"')).toBe(false);
    const h = rendu({ fokusKonvId: "a_gf_m1", onFokusVerbraucht: () => {} });
    expect(h).toContain('data-anker="team.postfach.faden"');
    expect(h).toContain('aria-label="Büro"');
  });
  it("un id inconnu n'ouvre rien ; la consigne se rend à l'hôte (effet, patron DispoChatFaeden)", () => {
    queryClient.setQueryData(["chat-abt-buero", "gf", "d-eva", 0], POST);
    expect(rendu({ fokusKonvId: "a_gf_inconnu" })).not.toContain('data-anker="team.postfach.faden"');
    const TC = readFileSync("src/modules/dispoteam/components/TeamChat.jsx", "utf8");
    expect(TC).toContain("fokusKonvId = null, onFokusVerbraucht = null, faden = \"\" }");
    expect(TC).toContain("fokusKonvId={fokusKonvId} onFokusVerbraucht={onFokusVerbraucht} faden={faden} />");
    const KT = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(KT).toContain('useEffect(() => { if (fokusKonvId && fokusFertig === fokusKonvId && typeof onFokusVerbraucht === "function") onFokusVerbraucht(); }, [fokusKonvId, fokusFertig, onFokusVerbraucht]);');
  });
});
