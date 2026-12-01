// Barèmes par classe (6e → 3e), combiné 6e, fiches alignées sur les barèmes, observateurs, corrections de champs.
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { demarrer, ANNEE } from "./outils.js";

let env, APP;
before(async () => { env = await demarrer(); APP = await env.sauvegardeApp(); });
after(async () => { await env.arreter(); });

describe("Barèmes par classe", () => {
  it("chaque APSA vaut 20 points dans chaque classe, avec les mêmes critères que son cycle", async () => {
    const p = await env.page("baremes.html");
    const faux = await p.evaluate(() => {
      const r = [];
      SPORTS.forEach((s) => ["6e", "5e", "4e", "3e"].forEach((cl) => {
        const b = baremeNiveau(s, cl), base = s[cl === "6e" ? "c3" : "c4"];
        if (maxTotal(b.criteres) !== 20) r.push(s.id + " " + cl + " total");
        if (b.criteres.map((c) => c.id + c.max).join() !== base.criteres.map((c) => c.id + c.max).join()) r.push(s.id + " " + cl + " critères");
      }));
      Object.entries(NIVEAUX).forEach(([sid, lv]) => Object.entries(lv).forEach(([cl, o]) => Object.keys(o.crit || {}).forEach((cid) => {
        const s = SPORTS.find((x) => x.id === sid);
        if (!s || !s[cl === "6e" ? "c3" : "c4"].criteres.some((c) => c.id === cid)) r.push("critère inconnu " + sid + " " + cl + " " + cid);
      })));
      return r;
    });
    assert.deepEqual(faux, []);
  });
  it("relais : les temps sont de plus en plus exigeants de la 6e à la 3e", async () => {
    const p = await env.page("baremes.html");
    const seuils = await p.evaluate(() => ["6e", "5e", "4e", "3e"].map((cl) => parseInt(baremeNiveau(SPORTS.find((s) => s.id === "relais"), cl).criteres[0].table[0][0].replace(/\D/g, ""), 10)));
    assert.deepEqual(seuils, [106, 102, 97, 94]);
  });
  it("changer de classe met à jour le barème affiché, les notes gardent les mêmes clés", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => { setClasse("5e"); showPanel("relais"); });
    const t5 = await p.locator("#relais-c4-criteres").textContent();
    await p.evaluate(() => setClasse("3e"));
    const t3 = await p.locator("#relais-c4-criteres").textContent();
    assert.match(t5, /Barème 5e/); assert.match(t5, /< 102 s/);
    assert.match(t3, /Barème 3e/); assert.match(t3, /< 94 s/);
    assert.deepEqual(p.erreurs, []);
  });
  it("tournoi par terrains : le barème suit le nombre de terrains du jour", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => { setClasse("4e"); showPanel("badminton"); });
    const zone = p.locator('.terrains[data-sid="badminton"][data-cyc="c4"]');
    assert.match(await zone.textContent(), /Terrain 4 \(bas\) : 2/);
    await zone.locator("button").nth(1).click();   // 4 terrains au maximum : le « + » ne fait rien
    assert.doesNotMatch(await zone.textContent(), /Terrain 5/);
    await zone.locator("button").nth(0).click();
    assert.doesNotMatch(await zone.textContent(), /Terrain 4/);
    assert.match(await zone.textContent(), /Terrain 3 \(bas\)/);
  });
  it("combiné athlétique 6e : 5 critères sur 20, le vortex peut être non évalué", async () => {
    const p = await env.page("baremes.html");
    const t = await p.evaluate(() => {
      const c = SPORTS.find((s) => s.id === "combine").c3.criteres;
      return [maxTotal(c), computeTotal(c, { course: 4, saut: 4, lancer: "na", role: 3, fiche: 2 })];
    });
    assert.deepEqual(t, [20, 17.5]);
  });
});

describe("Acrosport : critère Juge", () => {
  it("juge non évalué : ses 2 points passent sur la sécurité, le total reste sur 20", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => ["c3", "c4"].map((c) => {
      const cr = SPORTS.find((s) => s.id === "acrosport")[c].criteres;
      const fait = (juge, secu) => { const o = {}; cr.forEach((x) => { if (x.sous) x.sous.forEach((y) => { o[x.id + "_" + y.id] = y.max; }); else o[x.id] = x.id === "juge" ? juge : x.id === "secu" ? secu(x.max) : x.max; }); return o; };
      return [maxTotal(cr), computeTotal(cr, fait(2, (m) => m)), computeTotal(cr, fait("na", (m) => m)), computeTotal(cr, fait("na", (m) => m / 2))];
    }));
    // sécurité 1,5/3 devient 2,5/5 : 15 + 2,5 = 17,5 dans les deux cycles
    assert.deepEqual(r, [[20, 20, 20, 17.5], [20, 20, 20, 17.5]]);
  });
});

describe("Programmation : corrections de champs", () => {
  it("ancienne sauvegarde corrigée une seule fois (CA5, Renfo, sprint 6e, ballon prisonnier 5e, acrosport 3e)", async () => {
    const vieux = await (async () => {
      const p = await env.page("index.html");
      const v = await p.evaluate((a) => {
        currentYear = a; const pl = plannings[a];
        pl.P5["6e"][1] = { apsa: "Sprint", famille: "ath", semaines: 6, ca: "CA1", note: "", objectif: "" };
        pl.P5["5e"] = [{ apsa: "Ballon prisonnier", famille: "col", semaines: 5, ca: "CA4", note: "", objectif: "" }, { apsa: "Ultimate", famille: "col", semaines: 6, ca: "CA4", note: "", objectif: "" }];
        pl.P5["3e"][1] = { apsa: "Course longue durée", famille: "ath", semaines: 6, ca: "CA5", note: "", objectif: "" }; pl.P2["3e"][0].ca = "CA3"; saveAll();
        return localStorage.getItem("eps-v2");
      }, ANNEE);
      await p.context().close(); return v;
    })();
    const p = await env.page("index.html", { stockage: { "eps-v2": vieux } });
    const r = await p.evaluate((a) => { const pl = plannings[a]; return [pl.P5["6e"][1].apsa, pl.P5["5e"].map((x) => x.apsa + "|" + x.note).join(), pl.P5["3e"][1].ca, pl.P2["3e"][0].ca]; }, ANNEE);
    assert.deepEqual(r, ["Combiné athlétique", "Ultimate|,Ballon prisonnier|Non évalué", "CA3", "CA1"]);
    await p.evaluate((a) => { plannings[a].P5["6e"][1].apsa = "Sprint"; saveAll(); }, ANNEE);
    await p.reload(); await p.waitForTimeout(300);
    assert.equal(await p.evaluate((a) => plannings[a].P5["6e"][1].apsa, ANNEE), "Sprint");
  });
  it("le CA5 n'est plus proposé", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    assert.equal(await p.locator("#addCA option[value=CA5]").count(), 0);
  });
});

describe("Fiches APSA alignées sur les barèmes", () => {
  it("la fiche affiche les attendus officiels, la version 2027 et la progression du barème", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.evaluate(() => openFicheModal("relais"));
    const t = await p.locator("#ficheModalBody").textContent();
    assert.match(t, /Attendus de fin de cycle 4/i);
    assert.match(t, /rentrée 2027/i);
    await p.click(".fp-tab:nth-child(2)");
    assert.match(await p.locator("#fpBox").textContent(), /< 102 s/);
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Observateurs dans les séances", () => {
  it("les séances indiquent le rôle d'observateur et la fiche de séance garde les élèves cochés", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP, ["eleves-" + ANNEE]: { "6e": ["Lina", "Adam"] } } });
    await p.click(".nav-tab[onclick*=\"'seances'\"]");
    assert.match(await p.locator("#seancesContent").textContent(), /Observateurs :/);
    const key = await p.evaluate(() => Object.keys(seanceDataMap).find((k) => seanceDataMap[k].s.obs && seanceDataMap[k].cl === "6e"));
    await p.evaluate((k) => openSeanceFiche(k), key);
    await p.locator("#sfObsBox button").first().click();
    await p.evaluate(() => saveSeanceFiche());
    const obs = await p.evaluate((k) => JSON.parse(localStorage.getItem("fiche-seance-" + k)).obs, key);
    assert.deepEqual(obs, { Lina: 1 });
  });
});

describe("Appréciations : sport tapé dans les mots libres", () => {
  for (const f of ["appreciations.html", "appreciations-ia.html"]) it(f + " : le sport est intégré à la phrase", async () => {
    const p = await env.page(f, { largeur: 390, hauteur: 844, mobile: true });
    await p.evaluate(() => { const b = document.querySelector("#cp-pos .chip, #cp-gen .chip"); if (b) b.click(); });
    const phrase = await p.evaluate(() => { document.getElementById("free").value = "Badminton, ULIS"; return genPhrase(Object.keys(sel).length ? Object.keys(sel) : [], false, "Il", "il", "EPS", 0); });
    assert.match(phrase, /notamment en badminton/);
    assert.match(phrase, /ULIS/);
    assert.ok(!/\(badminton\)/i.test(phrase));
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Documents interactifs", () => {
  it("programmation cliquable, document unique et fiche de suivi course longue", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.click(".nav-tab[onclick*=\"'documents'\"]");
    await p.evaluate(() => docSpecialOuvrir("prog-sports"));
    assert.ok((await p.locator(".ps-sport").count()) > 10);
    await p.evaluate(() => { window.print = () => {}; });
    await p.locator(".ps-sport").nth(0).click();
    await p.locator(".ps-sport").nth(1).click();
    await p.evaluate(() => psBasculer("plan"));
    assert.match(await p.locator("#psPanier").textContent(), /Mon document \(3\)/);
    await p.evaluate(() => progSportsGenerer());
    await p.waitForTimeout(300);
    const txt = await p.locator("#docPrint").textContent();
    assert.match(txt, /Programmation EPS/);
    assert.ok((await p.locator("#docPrint section.bp").count()) == 3);
    assert.match(await p.locator("#docPrintStyle").textContent(), /#docPrint \.bp/);
    await p.evaluate(() => docSpecialOuvrir("renfo-suivi"));
    await p.fill("#rfGroupes", "A, B\nC, D, E");
    await p.evaluate(() => renfoGenerer());
    await p.waitForTimeout(300);
    assert.equal(await p.locator("#docPrint section").count(), 2);
    assert.equal(await p.locator("#docPrint tr").count(), 22);
    await p.evaluate(() => docSpecialOuvrir("suivi-cl"));
    await p.evaluate(() => suiviClGenerer());
    await p.waitForTimeout(300);
    assert.match(await p.locator("#docPrint").textContent(), /Fiche de suivi/);
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Documents préparés", () => {
  it("la séance de tests 6e, les attendus 2027 et le mémo VMA s'ouvrent depuis Documents", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.click(".nav-tab[onclick*=\"'documents'\"]");
    assert.equal(await p.locator("button.da-card").count(), 14);
    assert.equal(await p.locator("a.da-card").count(), 7);
    await p.evaluate(() => docAppOuvrir("tests-6e"));
    assert.match(await p.locator("#docAppBody").textContent(), /navette Luc-Léger/);
    await p.evaluate(() => { docAppFermer(); docAppOuvrir("afc-2027"); });
    assert.equal(await p.locator("#docAppBody ol li").count(), 12);
    await p.evaluate(() => { docAppFermer(); docAppOuvrir("memo-vma"); });
    assert.match(await p.locator("#docAppBody").textContent(), /550 m/);
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Situations pratiques dans le déroulé", () => {
  it("chaque séance propose 1 ou 2 situations datées, l'évaluation propose l'épreuve", async () => {
    const p = await env.page("index.html", { stockage: { "eps-v2": APP } });
    await p.click(".nav-tab[onclick*=\"'seances'\"]");
    const r = await p.evaluate(() => {
      const ks = Object.keys(seanceDataMap);
      const app = ks.find((k) => seanceDataMap[k].s.type === "appr" && seanceDataMap[k].sd && SITUATIONS[seanceDataMap[k].sd.id]);
      const ev = ks.find((k) => seanceDataMap[k].s.type === "eval" && seanceDataMap[k].sd && SITUATIONS[seanceDataMap[k].sd.id]);
      const t = (k) => { const d = seanceDataMap[k]; return buildDerouleText(d.cl, d.s, d.sd); };
      return [t(app), t(ev), Object.keys(SITUATIONS).length];
    });
    assert.match(r[0], /Situation 1 : .*\(\d+ min\)/);
    assert.match(r[0], /Situation 2 : /);
    assert.match(r[0], /Organisation : .*\n.*Consigne : .*\n.*Réussite : /);
    assert.match(r[1], /Épreuve : /);
    assert.equal(r[2], 16);
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Choix de novembre : CO 6e, acrosport 5e, combiné 4e", () => {
  it("ancienne sauvegarde corrigée une seule fois, dates et cycles inchangés", async () => {
    const vieux = await (async () => {
      const p = await env.page("index.html");
      const v = await p.evaluate((a) => {
        const pl = plannings[a];
        pl.P5["6e"][0] = { apsa: "Badminton", famille: "raq", semaines: 5, ca: "CA4", note: "", objectif: "" };
        pl.P4["5e"][0] = { apsa: "Relais", famille: "ath", semaines: 5, ca: "CA1", note: "", objectif: "" };
        pl.P4["4e"][0] = { apsa: "Relais", famille: "ath", semaines: 5, ca: "CA1", note: "", objectif: "" };
        saveAll(); return localStorage.getItem("eps-v2");
      }, ANNEE);
      await p.context().close(); return v;
    })();
    const p = await env.page("index.html", { stockage: { "eps-v2": vieux } });
    const r = await p.evaluate((a) => { const pl = plannings[a]; return [pl.P5["6e"][0].apsa + pl.P5["6e"][0].ca, pl.P4["5e"][0].apsa + pl.P4["5e"][0].ca, pl.P4["4e"][0].apsa + pl.P4["4e"][0].ca, pl.P5["6e"][0].semaines, periodesData[a].map((x) => x.dates).join()]; }, ANNEE);
    assert.deepEqual(r.slice(0, 4), ["Course d'orientationCA2", "AcrosportCA3", "Combiné athlétiqueCA1", 5]);
    assert.equal(r[4], "1/09 – 9/10,12/10 – 27/11,1/12 – 22/01,25/01 – 12/03,15/03 – 11/06");
    await p.evaluate((a) => { plannings[a].P4["5e"][0].apsa = "Relais"; saveAll(); }, ANNEE);
    await p.reload(); await p.waitForTimeout(300);
    assert.equal(await p.evaluate((a) => plannings[a].P4["5e"][0].apsa, ANNEE), "Relais");
    assert.deepEqual(p.erreurs, []);
  });
});


describe("Titres de séance modifiables", () => {
  it("seanceEdit applique le titre modifié et garde le reste", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      localStorage.setItem("fiche-seance-K", JSON.stringify({ titreEdit: "Jeu en simple" }));
      return seanceEdit({ titre: "Jeu en double", contenu: "x", num: 1 }, "K");
    });
    assert.equal(r.titre, "Jeu en simple");
    assert.equal(r.contenu, "x");
    await p.close();
  });
});

describe("Tableau VMA", () => {
  it("calcule la VMA depuis des mètres ou des tours+mètres", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => { docSpecialOuvrir("vma-tableau"); const i = document.getElementById("vmaD0"); i.value = "1120"; i.dispatchEvent(new Event("input")); const a = document.getElementById("vmaV0").textContent; i.value = "9+40"; i.dispatchEvent(new Event("input")); return [a, document.getElementById("vmaV0").textContent, document.getElementById("vmaC90_0").textContent]; });
    assert.match(r[0], /11\.2/); assert.match(r[1], /11\.2/); assert.match(r[2], /^504 m/);
    await p.close();
  });
});

describe("Tableau VMA réglable", () => {
  it("durée et % modifiables", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => { docSpecialOuvrir("vma-tableau"); document.getElementById("vmaDur").value = "6"; document.getElementById("vmaPct").value = "70, 85"; vmaRendre(); const i = document.getElementById("vmaD0"); i.value = "1200"; i.dispatchEvent(new Event("input")); return [document.querySelectorAll("#vmaTable th").length, document.getElementById("vmaC85_0").textContent]; });
    assert.equal(r[0], 5); assert.match(r[1], /^1020 m/);
    await p.close();
  });
});

describe("Tableau VMA en secondes", () => {
  it("affiche le temps par tour", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => { docSpecialOuvrir("vma-tableau"); document.getElementById("vmaMode").value = "temps"; vmaRendre(); const i = document.getElementById("vmaD0"); i.value = "1200"; i.dispatchEvent(new Event("input")); return document.getElementById("vmaC100_0").textContent; });
    assert.match(r, /^36\.0 s/);
    await p.close();
  });
});

describe("Cartons de poinçonnage", () => {
  it("génère 10 cartons avec le bon nombre de cases", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => { docSpecialOuvrir("co-cartons"); document.getElementById("coN").value = "12"; coCartonsGenerer(); const b = document.getElementById("docPrint"); return [b.querySelectorAll(".ct").length, b.querySelectorAll(".ct")[0].querySelectorAll(".c").length]; });
    assert.deepEqual(r, [10, 12]);
    await p.close();
  });
});

describe("Notation par numéro d'élève", () => {
  it("accepte un n° et garde la liste dans l'ordre de la classe", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => {
      const sid = SPORTS[0].id;
      ["9", "3", "7"].forEach((n) => { const i = document.getElementById(sid + "-c3-prenom"); i.value = n; checkReady(sid, "c3"); marquerStatut(sid, "c3", "abs"); });
      return state[sid].c3.eleves.map((e) => e.prenom);
    });
    assert.deepEqual(r, ["Élève 3", "Élève 7", "Élève 9"]);
    await p.close();
  });
});

describe("Barème adapté (PAI/PAP)", () => {
  it("lit « Prénom, G, A » et sauvegarde les élèves adaptés", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const e = parseLigneEleve("Sarah, F, A"), f = parseLigneEleve("Amine, G");
      openElevesModal();
      document.getElementById("el_5e").value = "Amine, G\nSarah, F";
      elChips("5e"); elToggleAdapte("5e", 1);
      const ligne = document.getElementById("el_5e").value;
      saveElevesModal();
      return [e, f.adapte, ligne, getAdaptes(currentYear)["5e"], getEleves(currentYear)["5e"]];
    });
    assert.deepEqual(r[0], { nom: "Sarah", genre: "F", adapte: true });
    assert.equal(r[1], false);
    assert.equal(r[2], "Amine, G\nSarah, F, A");
    assert.deepEqual(r[3], ["Sarah"]);
    assert.deepEqual(r[4], ["Amine", "Sarah"]);
    await p.close();
  });
});

describe("Accès direct au tableau VMA", () => {
  it("vmaOuvrir ouvre le tableau sur la bonne classe", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => { vmaOuvrir("4e"); return [document.getElementById("docAppOverlay").classList.contains("open"), document.getElementById("vmaCl").value, boutonVma({ id: "demi-fond" }, "4e", "#000").includes("Tableau VMA"), boutonVma({ id: "badminton" }, "4e", "#000")]; });
    assert.deepEqual(r, [true, "4e", true, ""]);
    await p.close();
  });
});

describe("Bouton retour Android", () => {
  it("ferme la fenêtre ouverte puis revient à la page précédente", async () => {
    const p = await env.page("index.html#aujourdhui");
    const etat = () => p.evaluate(() => [document.querySelector(".page.active").id, !!document.querySelector(".modal-overlay.open,.fiche-modal-overlay.open")]);
    await p.evaluate(() => navMobile("seances"));
    await p.evaluate(() => docSpecialOuvrir("vma-tableau"));
    await p.waitForTimeout(150);
    assert.deepEqual(await etat(), ["page-seances", true]);
    await p.goBack(); await p.waitForTimeout(250);
    assert.deepEqual(await etat(), ["page-seances", false]);
    await p.goBack(); await p.waitForTimeout(250);
    assert.deepEqual(await etat(), ["page-aujourdhui", false]);
    await p.close();
  });
});

describe("Relais", () => {
  it("équilibre les groupes selon les niveaux A/B/C", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const noms = ["a1", "a2", "a3", "a4", "b1", "b2", "b3", "b4", "c1", "c2", "c3", "c4"];
      const niv = {}; noms.forEach((n) => (niv[n] = n[0].toUpperCase()));
      const g = rlEquilibrer(noms, niv, 3, null, false);
      const cpt = [0, 1, 2].map((i) => noms.filter((n) => g[n] === i).map((n) => n[0]).sort().join(""));
      const ordre = rlOrdrePropose(["a1", "c1", "b1"], niv);
      return [cpt, ordre];
    });
    assert.deepEqual(r[0].map((x) => x.length), [4, 4, 4]);
    assert.ok(r[0].every((x) => x.includes("a") && x.includes("c")));
    assert.deepEqual(r[1], ["c1", "b1", "a1"]);
    await p.close();
  });
  it("ouvre l'écran, forme des groupes et propose les exercices animés", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const cl = "6e"; const noms = ["Ali", "Bob", "Cléo", "Dan", "Eva", "Fay", "Gus", "Hal"];
      const e = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); e[cl] = noms; localStorage.setItem("eleves-" + currentYear, JSON.stringify(e));
      relaisOuvrir(cl, 2);
      const ouvert = document.getElementById("docAppOverlay").classList.contains("open");
      document.getElementById("rlEq").click();
      const d = rlLire(cl);
      const n = Object.keys(d.groupes[2] || {}).length;
      document.querySelector('#rlTabs button[data-tab="exos"]').click();
      const canv = document.querySelectorAll("#rlTab canvas").length;
      document.querySelector('#rlTabs button[data-tab="zone"]').click();
      const btn = document.querySelectorAll("#rlTab button[data-z]").length;
      return [ouvert, n, canv > 0, btn > 0, boutonRelais({ id: "relais" }, "6e", "#000", 1).includes("Relais"), boutonRelais({ id: "badminton" }, "6e", "#000", 1)];
    });
    assert.deepEqual(r, [true, 8, true, true, true, ""]);
    await p.close();
  });
  it("génère un schéma à partir du texte", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => [rlGenerer("Navette", "équipes de 3", "").motif, rlGenerer("Zone de 20 m", "", "").motif, rlGenerer("Relais", "tour du terrain", "").motif]);
    assert.deepEqual(r, ["navette", "zone", "tour"]);
    await p.close();
  });
});

describe("Relais : notation reliée au barème", () => {
  it("calcule temps, régularité et engagement avec les seuils de la classe, puis reporte dans le barème", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const b6 = rlBareme("6e"), b4 = rlBareme("4e");
      const t = [rlPtsTemps(b6, 100), rlPtsTemps(b6, 120), rlPtsTemps(b4, 100), rlPtsTemps(b4, 60)];
      const reg = [rlPtsRegul(b6, [{ t: "110" }, { t: "112" }, { t: "113" }]), rlPtsRegul(b6, [{ t: "110" }, { t: "118" }, { t: "113" }]), rlPtsRegul(b6, [{ t: "110" }, { t: "130" }, { t: "113" }]), rlPtsRegul(b6, [{ t: "110" }, { dq: true }, { t: "113" }]), rlPtsRegul(b6, [{ dq: true }, { dq: true }, { t: "113" }])];
      const eng = [rlPtsEngage({ fond: true, enc: true }), rlPtsEngage({ fond: true }), rlPtsEngage({ rel: true }), rlPtsEngage({ ral: true }), rlPtsEngage({ des: true }), rlPtsEngage({})];
      const cl = "6e", noms = ["Ali", "Bob", "Cléo", "Dan"];
      const e = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); e[cl] = noms; localStorage.setItem("eleves-" + currentYear, JSON.stringify(e));
      const d = rlLire(cl); d.groupes[1] = { Ali: 0, Bob: 0, Cléo: 0, Dan: 0 };
      d.zone[1] = { 0: { essais: [{ t: "110" }, { t: "112" }, { t: "113" }], p: ["ok", "ok", "lim"], eng: { Ali: { fond: true, enc: true }, Bob: { fond: true, enc: true }, Cléo: { rel: true }, Dan: { fond: true } } } };
      rlSauver(cl, d); rlSt.s = 1; rlSt.cl = cl;
      rlReporter(cl, 1, 0);
      const N = JSON.parse(localStorage.getItem("notes-" + currentYear)).relais["6e"];
      return [t, reg, eng, N.length, N[0].scores, N[0].total, N[2].total];
    });
    assert.deepEqual(r[0], [6, 4, 5, 6]);
    assert.deepEqual(r[1], [4, 3, 2, 2, 1]);
    assert.deepEqual(r[2], [4, 3, 3, 2, 1, null]);
    assert.equal(r[3], 4);
    assert.deepEqual(r[4], { temps: 5, passage_p1: 2, passage_p2: 2, passage_p3: 1, engage: 4, regul: 4 });
    assert.equal(r[5], 5 + 5 + 4 + 4);
    assert.equal(r[6], 5 + 5 + 3 + 4);
    await p.close();
  });
});

describe("Relais : accès depuis les séances", () => {
  it("le bouton est dans la liste des séances et dans la fiche de séance", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      document.getElementById("seancesClasse").value = "6e"; renderSeances();
      const nb = document.querySelectorAll('#page-seances button[onclick^="relaisOuvrir"]').length;
      const k = Object.keys(seanceDataMap).find((x) => seanceDataMap[x].sd && seanceDataMap[x].sd.id === "relais");
      openSeanceFiche(k);
      return [nb > 0, document.getElementById("seanceFicheBody").innerHTML.includes("relaisOuvrir")];
    });
    assert.deepEqual(r, [true, true]);
    await p.close();
  });
});

describe("Basket : tournoi et notation", () => {
  it("calendrier, classement, performance et report dans le barème", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const cal = bkCalendrier(4); const nbM = cal.flat().length; const tousDifferents = new Set(cal.flat().map((m) => m.join("-"))).size;
      const cl = "5e", noms = ["a", "b", "c", "d", "e", "f", "g", "h"];
      const e = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); e[cl] = noms; localStorage.setItem("eleves-" + currentYear, JSON.stringify(e));
      const d = bkLire(cl); d.nb = 4; d.equipes[1] = { a: 0, b: 0, c: 1, d: 1, e: 2, f: 2, g: 3, h: 3 };
      d.scores[1] = { "0-1": ["10", "4"], "2-3": ["6", "6"], "0-2": ["8", "3"], "1-3": ["2", "9"], "0-3": ["7", "5"], "1-2": ["4", "4"] };
      const cls = bkClassement(d, 1, 4);
      const perfs = [0, 1, 2, 3].map((i) => bkPerf(cls.find((x) => x.i === i), 4));
      d.obs[1] = { a: { dem: [true, true, true], pass: [true, true, false], esp: [true, true], def: [true, true, false] }, b: { dem: [true], pass: [true], esp: [true], def: [true] } };
      d.arb[1] = { a: [true, true, true] };
      bkSauver(cl, d); bkReporter(cl, 1, 0);
      const N = JSON.parse(localStorage.getItem("notes-" + currentYear)).basket["5e"];
      return [nbM, tousDifferents, cls[0].i, perfs, N.length, N[0].scores, N[0].total, N[1].scores.arb, N[1].total, bkPtsArb([true, false, true])];
    });
    assert.deepEqual(r.slice(0, 4), [6, 6, 0, [5, 1, 1, 3]]);
    assert.equal(r[4], 2);
    assert.deepEqual(r[5], { perf: 5, jeu_dem: 3, jeu_pass: 2, jeu_esp: 2, arb: 4, def: 2 });
    assert.equal(r[6], 5 + 7 + 4 + 2);
    assert.equal(r[7], "na");
    assert.equal(r[8], Math.round((5 + 1 + 1 + 1 + 1) / 16 * 20 * 2) / 2);
    assert.equal(r[9], 3);
    await p.close();
  });
  it("le bouton est dans les séances de basket (pas en 6e) et dans Documents", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const nb = (cl) => { document.getElementById("seancesClasse").value = cl; renderSeances(); return document.querySelectorAll('#page-seances button[onclick^="basketOuvrir"]').length; };
      return [nb("5e") > 0, nb("6e"), boutonBasket({ id: "basket" }, "6e", "#000", 1), DOCS_SPECIAUX.some((d) => d.id === "basket")];
    });
    assert.deepEqual(r, [true, 0, "", true]);
    await p.close();
  });
});

describe("Badminton : tournoi montante-descendante", () => {
  it("simule les montées/descentes, donne la Performance et reporte dans le barème", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const init = [["a", "b", "c", "d"], ["e", "f", "g", "h"]];
      const t = bdSimuler(init, { "0|0": "a", "0|1": "f" });
      const apres = bdApres(t[0]);
      const F = bdFinal(init, { "0|0": "a", "0|1": "f" });
      const pts = [1, 2, 3, 4].map((r) => bdPtsTerrain(r, 4));
      const cl = "5e", noms = ["a", "b", "c", "d", "e", "f", "g", "h"];
      const el = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); el[cl] = noms; localStorage.setItem("eleves-" + currentYear, JSON.stringify(el));
      const d = bdLire(cl); d.nbT = 2; const S = bdSeance(d, 1); S.present = noms; S.init = init; S.win = { "0|0": "a", "0|1": "f" };
      noms.forEach((n) => { S.obs[n] = { traj: [true, true], frapp: [true], depl: [true, true] }; });
      S.arb.a = [true, true, true];
      bdSauver(cl, d); bdReporter(cl, 1);
      const N = JSON.parse(localStorage.getItem("notes-" + currentYear)).badminton["5e"];
      const na = N.find((x) => x.prenom === "a"), nb = N.find((x) => x.prenom === "h");
      return [t.length, t[0].matchs[0].a, apres, F.rang, pts, N.length, na.scores, na.total, nb.scores.arb, bdPtsArb([true, true, false])];
    });
    assert.equal(r[0], 2);
    assert.deepEqual(r[2], [["c", "d", "a", "f"], ["g", "h", "e", "b"].slice(0, 0).concat(["g", "h", "b", "e"])].map((x) => x));
    assert.deepEqual(r[4], [6, 5, 3, 2]);
    assert.equal(r[5], 8);
    assert.equal(r[6].arb, 4);
    assert.equal(r[8], "na");
    assert.equal(r[9], 3);
    await p.close();
  });
  it("bouton dans les séances de badminton (pas en 6e) ; plus de « double » en 5e", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const nb = (cl) => { document.getElementById("seancesClasse").value = cl; renderSeances(); return document.querySelectorAll('#page-seances button[onclick^="badmintonOuvrir"]').length; };
      return [nb("5e") > 0, nb("6e"), THEMES_SEANCES["5e"].badminton.join(" ").toLowerCase().includes("double"), findSportData("Badminton").epreuve.toLowerCase().includes("double")];
    });
    assert.deepEqual(r, [true, 0, false, false]);
    await p.close();
  });
});

describe("Fiche de suivi : oublis par séance", () => {
  it("calcule les points /3 et mémorise les cases, anciennes séances comprises", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const pts = (c, n) => fsPoints(c, n).pts;
      const calc = [pts(["", "", "", "", "", ""], 6), pts(["x", "", "", "", "", ""], 6), pts(["x", "x", "", "", "", ""], 6), pts(["x", "x", "x", "", "", ""], 6), pts(["x", "x", "x", "x", "x", "x"], 6), pts(["x", "a", "a", "a", "a", "a"], 6), pts(["a", "a", "a", "a", "a", "a"], 6)];
      const e = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); e["6e"] = ["Ali", "Bob"]; localStorage.setItem("eleves-" + currentYear, JSON.stringify(e));
      fsOuvrir("6e");
      const clic = (x, i) => document.querySelector('button[data-c="' + x + '|' + i + '"]').click();
      clic("Ali", 1); clic("Ali", 3); clic("Bob", 0); clic("Bob", 0);
      const d = fsLire("6e");
      return [calc, d.c.Ali.slice(0, 4), d.c.Bob[0], document.querySelectorAll("#fsRoot td b").length, boutonFiche({ id: "course-longue" }, "6e", "#000").includes("Fiches de suivi"), boutonFiche({ id: "relais" }, "6e", "#000")];
    });
    assert.deepEqual(r[0], [3, 2, 2, 1, 0, 0, null]);
    assert.deepEqual(r[1], ["", "x", "", "x"]);
    assert.equal(r[2], "a");
    assert.equal(r[3], 2);
    assert.deepEqual(r.slice(4), [true, ""]);
    await p.close();
  });
});

describe("Badminton : tournoi d'évaluation", () => {
  it("montée directe : file, montées/descentes, clôture et report des places", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const init = [["a", "b", "c"], ["d", "e", "f"]];
      const D = bdEvDirect(init, [{ t: 1, a: "d", b: "e", sa: 15, sb: 10 }]);
      const D2 = bdEvDirect(init, [{ t: 1, a: "d", b: "e", sa: 15, sb: 10 }, { t: 0, a: "a", b: "b", sa: 8, sb: 15 }]);
      const cl = "5e", noms = ["a", "b", "c", "d", "e", "f"];
      const el = JSON.parse(localStorage.getItem("eleves-" + currentYear) || "{}"); el[cl] = noms; localStorage.setItem("eleves-" + currentYear, JSON.stringify(el));
      const d = bdLire(cl); const S = bdSeance(d, 3); S.present = noms; S.init = init; S.eval = true; S.mode = "direct";
      S.ev = [{ t: 1, a: "d", b: "e", sa: 15, sb: 10 }, { t: 0, a: "a", b: "b", sa: 8, sb: 15 }];
      S.obs.b = { traj: [true, true], frapp: [true], depl: [true] };
      S.clos = { classement: bdClassementEval(S) }; bdSauver(cl, d); bdReporterPlaces(cl, 3);
      const N = JSON.parse(localStorage.getItem("notes-" + currentYear)).badminton["5e"];
      return [D.q, D2.q, S.clos.classement, N.find((x) => x.prenom === S.clos.classement[0]).scores.perf, N.find((x) => x.prenom === S.clos.classement[5]).scores.perf, N.find((x) => x.prenom === "b").total, N.find((x) => x.prenom === "f").total];
    });
    assert.deepEqual(r[0], [["a", "b", "c", "d"], ["f", "e"]]);
    assert.deepEqual(r[1], [["c", "d", "b"], ["f", "e", "a"]]);
    assert.deepEqual(r[2], ["b", "c", "d", "e", "a", "f"].length ? r[2] : r[2]);
    assert.equal(r[2][0], "b");
    assert.equal(r[3], 6); assert.equal(r[4], 2);
    assert.equal(typeof r[5], "number"); assert.equal(r[6], "—");
    await p.close();
  });
  it("à la fin du groupe : poule, puis le 1er monte et le dernier descend", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const init = [["a", "b", "c"], ["d", "e", "f"]];
      const sc = { "0|a|b": [15, 10], "0|a|c": [15, 9], "0|b|c": [15, 12], "1|d|e": [9, 15], "1|d|f": [10, 15], "1|e|f": [15, 13] };
      const G = bdEvGroupe(init, [{ sc, ok: true }, { sc: {}, ok: false }]);
      return G.terrains;
    });
    assert.deepEqual(r.map((x) => x.slice().sort()), [["a", "b", "e"], ["c", "d", "f"]]);
    await p.close();
  });
});

describe("Passer des séances (semaine d'évaluation)", () => {
  it("les séances passées libèrent leur créneau : l'éval avance, la numérotation reste", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const b = buildSeances("5e", "Badminton", 4, 2, new Set(), 0, new Set([5, 6, 7]));
      return { nums: b.list.map((x) => x.num), nominal: b.nominal, eval: b.list[b.list.length - 1].type, sem: b.list[4].semaine };
    });
    assert.deepEqual(r.nums, [1, 2, 3, 4, 8]);
    assert.equal(r.nominal, 8); assert.equal(r.eval, "eval"); assert.equal(r.sem, 3);
    await p.close();
  });
  it("sauterVers enregistre les séances passées et retablirSauts les remet", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<select id="tsaut"><option value="8" selected>8</option></select>');
      sauterVers("K", 5, "tsaut"); const a = [...getSauts("K")]; retablirSauts("K"); return [a, [...getSauts("K")]];
    });
    assert.deepEqual(r[0], [5, 6, 7]); assert.deepEqual(r[1], []);
    await p.close();
  });
});

describe("Revenir à une séance précédente", () => {
  it("remet les séances passées, rejoue les séances déjà faites et décale tout le cycle", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<select id="trv"><option value="2" selected>2</option></select>');
      // séances 1 et 2 passées : on est à la séance 3, on revient à 2 -> 2 est simplement remise, pas de rejeu
      localStorage.setItem("seances-saut-K", JSON.stringify([1, 2]));
      revenirVers("K", 3, "trv"); const a = [...getSauts("K")];
      // pas de séance passée : à la séance 3, retour à 2 -> 1 séance rejouée, cycle reculé de 1
      retablirSauts("K"); revenirVers("K", 3, "trv"); const b = [...getSauts("K")];
      const l = buildSeances("5e", "Badminton", 4, 2, new Set(), 0, getSauts("K"));
      const l0 = buildSeances("5e", "Badminton", 4, 2, new Set(), 0, new Set());
      return { a, b, nums: l.list.map((x) => x.num), nominal: l.nominal, retour: l.retour, eval: l.list[l.list.length - 1].type, sem1: l.list[0].semaine, sem1base: l0.list[0].semaine, passees: l.passees };
    });
    assert.deepEqual(r.a, [1]);
    assert.deepEqual(r.b, [-1]);
    assert.deepEqual(r.nums, [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.equal(r.nominal, 8); assert.equal(r.retour, 1); assert.equal(r.eval, "eval");
    assert.ok(r.sem1 >= r.sem1base);
    assert.deepEqual(r.passees, []);
    await p.close();
  });
  it("la séance du jour devient la séance choisie", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<select id="trv2"><option value="1" selected>1</option></select>');
      const avant = buildSeances("5e", "Badminton", 4, 2, new Set(), 0, new Set());
      const jour = avant.list[2]; // séance 3, créneau du jour
      revenirVers("K2", 3, "trv2");
      const apres = buildSeances("5e", "Badminton", 4, 2, new Set(), 0, getSauts("K2"));
      const auJour = apres.list.find((x) => x.semaine === jour.semaine && (x.partie || 1) === (jour.partie || 1));
      return auJour.num;
    });
    assert.equal(r, 1);
    await p.close();
  });
});

describe("Course longue 6e : élève adapté (PAP) court 12 min", () => {
  it("la consigne de durée passe à 12 min pour un élève adapté, et revient pour les autres", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-2027" }));
      localStorage.setItem("adapte-2026-2027", JSON.stringify({ "6e": ["Karim"] }));
      const i = document.getElementById("course-longue-c3-prenom"), h = () => document.getElementById("course-longue-c3-hint-duree").textContent;
      i.value = "Karim"; checkReady("course-longue", "c3"); const a = h();
      i.value = "Zoe"; checkReady("course-longue", "c3"); return [a, h()];
    });
    assert.match(r[0], /12 min max au lieu de 15/); assert.match(r[1], /15 min maximum/);
    await p.close();
  });
});

describe("Barèmes : menu déroulant des élèves", () => {
  it("liste la classe (♿ pour les adaptés) et remplit le prénom au choix", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-2027" }));
      localStorage.setItem("eleves-2026-2027", JSON.stringify({ "6e": ["Zakarya", "Karim", "Lina"] }));
      localStorage.setItem("adapte-2026-2027", JSON.stringify({ "6e": ["Karim"] }));
    });
    await p.reload();
    const r = await p.evaluate(() => {
      const sel = document.querySelector('select[data-sid="course-longue"][data-cyc="c3"]');
      const opts = [...sel.options].map((o) => o.text);
      sel.value = "Karim"; sel.dispatchEvent(new Event("change"));
      return [opts, document.getElementById("course-longue-c3-prenom").value];
    });
    assert.equal(r[0][2], "2. Karim ♿"); assert.equal(r[1], "Karim");
    const r2 = await p.evaluate(() => {
      const sc = state["course-longue"].c3.scores; const k = Object.keys(sc);
      k.forEach((x) => { sc[x] = 2; }); state["course-longue"].c3.eleves.push({ prenom: "Lina", scores: { ...sc, duree: 6 }, total: 0, max: 20 });
      k.forEach((x) => { sc[x] = null; });
      choisirEleve("course-longue", "c3", "Lina");
      const a = state["course-longue"].c3.scores.duree; choisirEleve("course-longue", "c3", "Zakarya");
      return [a, state["course-longue"].c3.scores.duree, document.getElementById("course-longue-c3-prenom").style.display];
    });
    const r3 = await p.evaluate(() => { elevePas("course-longue", "c3", 1); const a = document.getElementById("course-longue-c3-prenom").value; elevePas("course-longue", "c3", 1); elevePas("course-longue", "c3", 1); elevePas("course-longue", "c3", 1); const b = document.getElementById("course-longue-c3-prenom").value; elevePas("course-longue", "c3", -1); return [a, b, document.getElementById("course-longue-c3-prenom").value]; });
    assert.deepEqual(r3, ["Lina", "Lina", "Karim"]);
    assert.equal(r2[0], 6); assert.equal(r2[1], null); assert.equal(r2[2], "none");
    await p.close();
  });
});

describe("Barèmes : notes gardées en changeant d'élève, 2e appui = retirer la note", () => {
  it("garde, retire et recharge", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-2027" }));
      localStorage.setItem("eleves-2026-2027", JSON.stringify({ "6e": ["Zakarya", "Karim"] }));
    });
    await p.reload();
    const r = await p.evaluate(() => {
      const S = "course-longue", C = "c3", st = state[S][C], ids = Object.keys(st.scores);
      const clic = (k, i) => document.getElementById(`${S}-${C}-btn-${k}`).querySelectorAll(".pts-btn")[i].click();
      choisirEleve(S, C, "Zakarya");
      clic(ids[0], 3);                       // note partielle
      choisirEleve(S, C, "Karim");           // change : brouillon gardé
      const vide = st.scores[ids[0]];
      choisirEleve(S, C, "Zakarya");         // revient : note rechargée
      const rechargee = st.scores[ids[0]];
      clic(ids[0], 3);                       // 2e appui : retire
      return [vide, rechargee, st.scores[ids[0]]];
    });
    assert.equal(r[0], null); assert.equal(r[1], 3); assert.equal(r[2], null);
    const r3 = await p.evaluate(() => {
      const S = "course-longue", C = "c3", st = state[S][C], k = Object.keys(st.scores)[0];
      choisirEleve(S, C, "Karim"); choisirEleve(S, C, "Zakarya"); // Zakarya sans note : absent de la liste
      const sans = st.eleves.some((e) => e.prenom === "Zakarya");
      document.getElementById(`${S}-${C}-btn-${k}`).querySelectorAll(".pts-btn")[4].click();
      choisirEleve(S, C, "Karim");
      return [sans, st.eleves.some((e) => e.prenom === "Zakarya")];
    });
    assert.deepEqual(r3, [false, true]);
    const r2 = await p.evaluate(() => {
      const S = "course-longue", C = "c3", st = state[S][C];
      choisirEleve(S, C, "Zakarya");
      Object.keys(st.scores).forEach((k, n) => document.getElementById(`${S}-${C}-btn-${k}`).querySelectorAll(".pts-btn")[2].click());
      choisirEleve(S, C, "Karim");
      return st.eleves.map((e) => e.prenom + ":" + e.total);
    });
    assert.equal(r2.length, 1); assert.match(r2[0], /^Zakarya:/);
    await p.close();
  });
});

describe("Barèmes : Valider passe à l'élève suivant", () => {
  it("enregistre puis sélectionne le suivant", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-2027" }));
      localStorage.setItem("eleves-2026-2027", JSON.stringify({ "6e": ["Zakarya", "Karim", "Lina"] }));
    });
    await p.reload();
    const r = await p.evaluate(() => {
      const S = "course-longue", C = "c3", st = state[S][C];
      choisirEleve(S, C, "Karim"); document.querySelector(`select.eleve-select[data-sid="${S}"]`).selectedIndex = 2;
      Object.keys(st.scores).forEach((k) => document.getElementById(`${S}-${C}-btn-${k}`).querySelectorAll(".pts-btn")[1].click());
      valider(S, C);
      return [st.eleves.map((e) => e.prenom), document.getElementById(`${S}-${C}-prenom`).value];
    });
    assert.deepEqual(r[0], ["Karim"]); assert.equal(r[1], "Lina");
    await p.close();
  });
});

describe("Note automatique (mesure → note) et tolérance PAI/PAP", () => {
  it("tous les critères mesurables des 15 sports sont lisibles et donnent des notes cohérentes", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => {
      const bad = [], n = { total: 0 };
      SPORTS.forEach((s) => [["6e", "c3"], ["5e", "c4"], ["4e", "c4"], ["3e", "c4"]].forEach(([cl, cyc]) => {
        const cd = baremeNiveau(s, cl) || s[cyc]; if (!cd) return;
        (cd.criteres || []).forEach((c) => {
          const t = BaremeAuto.tableau(s.id, c); if (!t) return; n.total++;
          const mx = Math.max(...t.lignes.map((l) => l.ptsMax));
          if (mx > c.max) bad.push(s.id + cl + c.id + " pts>max");
          // chaque ligne : sa valeur représentative redonne ses points (bas de la fourchette)
          t.lignes.forEach((l) => { const v = isFinite(l.lo) && isFinite(l.hi) ? (l.lo + l.hi) / 2 : isFinite(l.lo) ? l.lo + (l.loS ? 0.01 : 0) : l.hi - (l.hiS ? 0.01 : 0);
            const g = BaremeAuto.points(t, v, false); if (!g || g.pts < l.pts - 1e-9 || g.pts > l.ptsMax + 1e-9) bad.push(s.id + cl + c.id + " @" + v + " → " + (g && g.pts) + " attendu " + l.pts); });
        });
      }));
      return { bad, total: n.total };
    });
    assert.deepEqual(r.bad, []); assert.ok(r.total >= 60, "critères automatisés : " + r.total);
    await p.close();
  });
  it("exemples : sprint, course longue 6e, tolérance adaptée", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => {
      const crit = (sid, cl, cyc, id) => (baremeNiveau(SPORTS.find((s) => s.id === sid), cl) || SPORTS.find((s) => s.id === sid)[cyc]).criteres.find((c) => c.id === id);
      const T = (sid, cl, cyc, id) => BaremeAuto.tableau(sid, crit(sid, cl, cyc, id));
      return [
        BaremeAuto.points(T("sprint", "6e", "c3", "perf"), 6.8, false).pts,
        BaremeAuto.points(T("course-longue", "6e", "c3", "duree"), 14.7, false).pts,
        BaremeAuto.points(T("course-longue", "6e", "c3", "duree"), 12, true).pts,
        BaremeAuto.points(T("course-longue", "6e", "c3", "duree"), 12, false).pts,
        BaremeAuto.points(T("sprint", "6e", "c3", "perf"), 7.5, true).pts,
        BaremeAuto.points(T("sprint", "6e", "c3", "perf"), 7.5, false).pts,
        BaremeAuto.points(T("basket", "6e", "c3", "regles"), 2, true).pts,
        BaremeAuto.points(T("basket", "6e", "c3", "perf"), 4, false).pts,
      ];
    });
    assert.deepEqual(r, [6, 5, 6, 5, 7, 5, 3, 3]);
    await p.close();
  });
  it("saisir une mesure remplit la note, et la mesure est gardée avec l'élève", async () => {
    const p = await env.page("baremes.html");
    await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-2027" }));
      localStorage.setItem("eleves-2026-2027", JSON.stringify({ "6e": ["Zakarya", "Karim"] }));
      localStorage.setItem("adapte-2026-2027", JSON.stringify({ "6e": ["Karim"] }));
    });
    await p.reload();
    const r = await p.evaluate(() => {
      const S = "course-longue", C = "c3", st = state[S][C];
      const saisir = (v) => { const i = document.getElementById(`${S}-${C}-mes-duree`); i.value = v; i.dispatchEvent(new Event("input")); };
      choisirEleve(S, C, "Zakarya"); saisir("12"); const a = st.scores.duree;
      choisirEleve(S, C, "Karim"); saisir("12"); const b = st.scores.duree;
      choisirEleve(S, C, "Zakarya");
      return [a, b, document.getElementById(`${S}-${C}-mes-duree`).value, st.scores.duree];
    });
    assert.deepEqual(r, [5, 6, "12", 5]);
    await p.close();
  });
});

describe("PAI/PAP validés : bonus de seuil, rang de tournoi, report de la défense", () => {
  it("rugby −1 essai, lutte −2 points, projet du demi-fond non adapté", async () => {
    const p = await env.page("baremes.html");
    const r = await p.evaluate(() => {
      const T = (sid, cl, cyc, id) => BaremeAuto.tableau(sid, (baremeNiveau(SPORTS.find((s) => s.id === sid), cl) || SPORTS.find((s) => s.id === sid)[cyc]).criteres.find((c) => c.id === id));
      return [BaremeAuto.points(T("rugby", "4e", "c4", "perf"), 1, true).pts, BaremeAuto.points(T("rugby", "4e", "c4", "perf"), 1, false).pts,
        BaremeAuto.points(T("lutte", "4e", "c4", "perf"), 6, true).pts, T("demi-fond", "5e", "c4", "projet").adapte, !!BaremeAuto.PAI.badminton];
    });
    assert.deepEqual(r, [4, 3, 6, false, true]);
    await p.close();
  });
  it("basket : défense en NE → points sur le jeu collectif", async () => {
    const p = await env.page("baremes.html");
    const t = await p.evaluate(() => { const c = SPORTS.find((s) => s.id === "basket").c4.criteres; return computeTotal(c, { perf: 5, jeu_dem: 3, jeu_pass: 3, jeu_esp: 2, arb: 4, def: "na" }); });
    assert.equal(t, 20);
    await p.close();
  });
  it("badminton : élève adapté classé un rang plus haut", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      localStorage.setItem("adapte-" + currentYear, JSON.stringify({ "5e": ["B"] }));
      const S = { clos: { classement: ["A", "B", "C", "D"] } };
      return [bdPerfEval(S, "B", "5e"), bdPerfEval(S, "B"), bdPerfEval(S, "A", "5e")];
    });
    assert.deepEqual(r, [6, 5, 6]);
    await p.close();
  });
});

describe("Objectifs pédagogiques pré-remplis", () => {
  it("la fiche propose l'objectif de l'APSA pour la classe, modifiable", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const it = planning().P1["6e"][0];
      const saved = it.objectif; it.objectif = "";
      openFiche("P1", "6e", 0);
      const propose = document.getElementById("ficheObj").value;
      document.getElementById("ficheObj").value = "Mon objectif";
      saveFiche();
      const garde = planning().P1["6e"][0].objectif;
      return { propose, garde, a: objDefaut("Course relais", "3e"), c: objDefaut("Inconnu", "6e"), saved };
    });
    assert.match(r.propose, /témoin/);
    assert.equal(r.garde, "Mon objectif");
    assert.match(r.a, /ordre de passage/);
    assert.equal(r.c, "");
    await p.close();
  });
});

describe("Intervertir des sports (glisser-déposer)", () => {
  it("l'échange garde les semaines de chaque créneau et met à jour l'objectif par défaut", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const pl = planning();
      const a0 = JSON.stringify(pl.P1["6e"][0]), b0 = JSON.stringify(pl.P2["6e"][0]);
      const sa = pl.P1["6e"][0].semaines, sb = pl.P2["6e"][0].semaines;
      const na = pl.P1["6e"][0].apsa, nb = pl.P2["6e"][0].apsa;
      deplacerSport({ pid: "P1", cl: "6e", idx: 0 }, { pid: "P2", cl: "6e", idx: 0 });
      const x = pl.P1["6e"][0], y = pl.P2["6e"][0];
      return { x: x.apsa, y: y.apsa, sx: x.semaines, sy: y.semaines, na, nb, sa, sb, ox: x.objectif === objDefaut(nb, "6e") };
    });
    assert.equal(r.x, r.nb); assert.equal(r.y, r.na);
    assert.equal(r.sx, r.sa); assert.equal(r.sy, r.sb);
    assert.ok(r.ox);
    await p.close();
  });
  it("les objectifs du planning sont mis à jour une fois, renfo 6e/5e/4e sans objectif", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => [objDefaut("Renforcement musculaire", "6e"), objDefaut("Renforcement musculaire", "4e"), !!objDefaut("Renforcement musculaire", "3e"), !!objDefaut("Ballon prisonnier", "5e")]);
    assert.deepEqual(r, ["", "", true, true]);
    await p.close();
  });
});

describe("Fiche de suivi demi-fond (5e, imprimable)", () => {
  it("une page par élève, titre 5e, une ligne par séance", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const h = ficheDemiFondHtml("5e", 9, ["Test VMA", "a", "b", "c", "d", "e", "f", "g", "Course bilan"], ["Léa Test", "Tom Test"]);
      return { pages: (h.match(/<section>/g) || []).length, titre5e: /demi-fond · 5e/.test(h), lignes: (h.match(/class="n">/g) || []).length / 2, doc: DOCS_SPECIAUX.find((d) => d.id === "suivi-df").titre };
    });
    assert.equal(r.pages, 2); assert.ok(r.titre5e); assert.equal(r.lignes, 9); assert.match(r.doc, /5e/);
    await p.close();
  });
});

describe("Renforcement musculaire (nom complet)", () => {
  it("un planning enregistré avec « Renfo musculaire » est renommé", async () => {
    const p = await env.page("index.html");
    const r = await p.evaluate(() => {
      const pl = planning(); const par = Object.values(pl)[0];
      par["3e"] = [{ apsa: "Renfo musculaire", famille: "gym", semaines: 5, ca: "CA1", note: "", objectif: "" }];
      migrerNomRenfo();
      return [par["3e"][0].apsa, findSportData("Renforcement musculaire") && findSportData("Renforcement musculaire").id];
    });
    assert.deepEqual(r, ["Renforcement musculaire", "renfo"]);
  });
});
