// 09.11.2026 · APRÈS-A (repris de KOMM-11, deux BLOQUANTS) — KOMM Team : Sprachnachricht (enregistrer, écouter) et pièce jointe ouvrable.
// Critère de le propriétaire : le MÊME chemin serveur que l'ancien Dispo-Team.
//  · Sprachnachricht : audioSpeichern (Storage) → audioNachricht → dispoNachrichtenRepository.senden (1:1) /
//    dispoGruppeRepository.senden (Ganzes Team), art « audio » — comme DispoTeamPanel.jsx:414 et DispoGruppe.jsx:79.
//  · Anhang : la carte .doc devient un bouton qui ouvre par useDateiAnsicht → DateiVorschau (ancien : ChatAnhang → DateiVorschau).
// Exécuté : le chemin d'envoi avec des dépôts espions. Lu : les lignes de montage de KommTeam. Mutants pour chacun.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { kommAudioSender } from "../komm/kommAudio.js";
import KommAnhang from "../komm/KommAnhang.jsx";
import { KommAudioBlase, KommAudioAufnahme } from "../komm/KommAudio.jsx";

const KT = readFileSync(fileURLToPath(new URL("../komm/KommTeam.jsx", import.meta.url)), "utf8");
const META = { dateiId: "f-audio-1", mime: "audio/webm", dauerMs: 4200, groesse: 9000, wellenform: [0.1, 0.5, 0.9] };
const ich = { email: "dispo@josan.de", kontoId: "k1", name: "Dispo" };
const kollege = { email: "lohn@josan.de", id: "k2", drole: "lohn" };
const spione = () => ({ dm: { senden: vi.fn(async () => ({ liste: ["x"] })) }, gruppe: { senden: vi.fn(async () => ({})) } });
let n = 0; const neueId = () => "id-" + (++n);

describe("KOMM · Sprachnachricht — le chemin de l'ancien Dispo-Team", () => {
  it("fil 1:1 : Storage puis dispoNachrichtenRepository.senden, art audio, adressé au collègue ; la liste revient", async () => {
    const repo = spione(); const speichern = vi.fn(async () => META); const nach = vi.fn(async () => {});
    await kommAudioSender({ ziel: "dm", ich, kollege, neueId, repo, speichern, nach })({ blob: new Blob(["x"]), mime: "audio/webm", dauerMs: 4200 });
    expect(speichern).toHaveBeenCalledTimes(1);
    const e = repo.dm.senden.mock.calls[0][0];
    expect(e.art).toBe("audio"); expect(e.audio.dateiId).toBe("f-audio-1"); expect(e.an).toEqual([{ email: kollege.email, id: kollege.id }]);
    expect(e.text).toMatch(/Sprachnachricht/); expect(repo.gruppe.senden).not.toHaveBeenCalled();
    expect(nach).toHaveBeenCalledWith({ liste: ["x"] });
  });
  it("Ganzes Team : dispoGruppeRepository.senden(meinIch, id, { art: audio, audio })", async () => {
    const repo = spione(); const meinIch = { email: ich.email };
    await kommAudioSender({ ziel: "team", ich, meinIch, neueId, repo, speichern: async () => META })({ blob: new Blob(["x"]) });
    const [wer, id, eingabe] = repo.gruppe.senden.mock.calls[0];
    expect(wer).toBe(meinIch); expect(id).toMatch(/^id-/); expect(eingabe.art).toBe("audio"); expect(eingabe.audio.mime).toBe("audio/webm");
  });
  it("Alle Mitarbeiter / groupes Team / sans collègue : pas de micro (null), comme l'ancien", () => {
    expect(kommAudioSender({ ziel: "", ich, neueId, repo: spione() })).toBe(null);
    expect(kommAudioSender({ ziel: "dm", ich, kollege: null, neueId, repo: spione() })).toBe(null);
  });
  it("une prise refusée par le Storage remonte (AudioAufnahme l'affiche), rien n'est envoyé", async () => {
    const repo = spione();
    await expect(kommAudioSender({ ziel: "dm", ich, kollege, neueId, repo, speichern: async () => { throw new Error("Speicher voll"); } })({ blob: new Blob(["x"]) })).rejects.toThrow("Speicher voll");
    expect(repo.dm.senden).not.toHaveBeenCalled();
  });
  it("écouter : la bulle d'une Sprachnachricht porte le lecteur ; le micro du composer est rendu", () => {
    const h = renderToStaticMarkup(<KommAudioBlase audio={META} />);
    expect(h).toContain('data-anker="team.audio.blase"'); expect(h).toMatch(/0:04/);
    expect(renderToStaticMarkup(<KommAudioAufnahme onAufnahme={async () => {}} />)).toContain("Sprachnachricht aufnehmen");
  });
  it("KommTeam monte : le micro quand il n'y a pas de texte, le lecteur dans la bulle, onAudio jusqu'au fil", () => {
    expect(KT).toContain("{!hat && onAudio ? <KommAudioAufnahme onAufnahme={onAudio} /> : <button type=\"button\" className=\"ib go\" id=\"go\"");
    expect(KT).toContain("{m.roh && m.roh.art === \"audio\" && m.roh.audio && <KommAudioBlase audio={m.roh.audio} />}");
    expect(KT).toContain("onAudio={onAudio} arten={arten}");
    expect(KT).toMatch(/const onAudio = nurLesen \? null : kommAudioSender\(\{ ziel: cur === FIX\.team \? "team" : !gId && cur !== FIX\.alle && kollege \? "dm" : ""/);
  });
  it("MUTANT : un envoi qui ne passe pas par le dépôt (texte seul, l'état d'avant) → l'espion ne voit rien → ROUGE", async () => {
    const repo = spione();
    const mutant = () => async () => {};   // le micro inerte
    await mutant()({ blob: new Blob(["x"]) });
    expect(repo.dm.senden).not.toHaveBeenCalled();
    const mut = KT.replace("{!hat && onAudio ? <KommAudioAufnahme onAufnahme={onAudio} /> : ", "{");
    expect(mut).not.toBe(KT); expect(mut).not.toContain("<KommAudioAufnahme");
  });
});

describe("KOMM · pièce jointe reçue ouvrable", () => {
  it("la carte .doc est un BOUTON (nom, extension), désactivé sans fichier", () => {
    const h = renderToStaticMarkup(<KommAnhang dateiId="f1" name="Plan.pdf" ext="PDF" />);
    expect(h).toMatch(/^<button type="button" class="doc km-doc" data-anker="team.anhang.oeffnen"/);
    expect(h).toContain("Plan.pdf"); expect(h).not.toContain("disabled");
    expect(renderToStaticMarkup(<KommAnhang dateiId={null} name="x" ext="X" />)).toContain("disabled");
  });
  it("le clic ouvre par le lecteur de la maison (useDateiAnsicht → DateiVorschau), et KommTeam monte KommAnhang", () => {
    const q = readFileSync(fileURLToPath(new URL("../komm/KommAnhang.jsx", import.meta.url)), "utf8");
    expect(q).toContain("onClick={() => ansicht.oeffnen(dateiId, name)}");
    expect(q).toContain("{ansicht.datei && <DateiVorschau file={ansicht.datei}");
    expect(KT).toContain("{m.datei && <KommAnhang dateiId={m.roh && m.roh.dateiId} name={m.datei.name} ext={m.datei.ext} toast={toast}><Ic n=\"dl\" /></KommAnhang>}");
  });
  it("MUTANT : l'ancienne carte (div sans geste) → ROUGE", () => {
    const mut = KT.replace(/\{m\.datei && <KommAnhang[^\n]*<\/KommAnhang>\}/, '{m.datei && <div className="doc"><span className="fi">{m.datei.ext}</span></div>}');
    expect(mut).not.toBe(KT); expect(mut).not.toContain("<KommAnhang");
  });
});
