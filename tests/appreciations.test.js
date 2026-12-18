// Appréciations : élèves de la classe, genre automatique, EPS seulement, génération (classique et IA simulée).
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { demarrer, ANNEE } from "./outils.js";

let env;
before(async () => { env = await demarrer(); });
after(async () => { await env.arreter(); });

const STOCK = {
  ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Rayane"], "6e": ["Lina"], "3e": [] },
  ["genres-" + ANNEE]: { "5e": { Zitouni: "M", Rayane: "F" }, "6e": { Lina: "F" } },
};
const json = (obj, status = 200) => (route) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(obj) });

for (const f of ["appreciations.html", "appreciations-ia.html"]) {
  describe(f, () => {
    it("menu des élèves de la classe choisie + choix « Autre prénom »", async () => {
      const p = await env.page(f, { stockage: STOCK });
      await p.selectOption("#classe", "5e");
      const opts = await p.$$eval("#prenom-select option", (o) => o.map((x) => x.value));
      assert.deepEqual(opts, ["", "Zitouni", "Rayane", "__autre__"]);
      assert.equal(await p.isVisible("#prenom"), false);
      await p.selectOption("#prenom-select", "__autre__");
      assert.equal(await p.isVisible("#prenom"), true);
    });
    it("classe sans élèves : champ libre, pas de menu", async () => {
      const p = await env.page(f, { stockage: STOCK });
      await p.selectOption("#classe", "3e");
      assert.equal(await p.isVisible("#prenom-select"), false);
      assert.equal(await p.isVisible("#prenom"), true);
    });
    it("choisir l'élève règle le genre (Rayane = fille)", async () => {
      const p = await env.page(f, { stockage: STOCK });
      await p.selectOption("#classe", "5e");
      await p.selectOption("#prenom-select", "Rayane");
      assert.equal(await p.evaluate(() => genre), "F");
      await p.selectOption("#prenom-select", "Zitouni");
      assert.equal(await p.evaluate(() => genre), "M");
    });
    it("matière : EPS uniquement", async () => {
      const p = await env.page(f, { stockage: STOCK });
      for (const cl of ["6e", "5e", "4e", "3e"]) {
        await p.selectOption("#classe", cl);
        assert.deepEqual(await p.$$eval("#matiere option", (o) => o.map((x) => x.value)), ["EPS"]);
      }
    });
    it("mots-clés EPS ajoutés présents (positifs et à travailler)", async () => {
      const p = await env.page(f);
      const k = await p.evaluate(() => [MAT.EPS.pos.map((c) => c.k), MAT.EPS.neg.map((c) => c.k)]);
      assert.ok(k[0].includes("progres_e") && k[0].includes("coop_e"));
      assert.ok(k[1].includes("echauf_n") && k[1].includes("decour_e"));
    });
    it("chaque mot-clé EPS a une phrase (version classique)", async () => {
      const p = await env.page(f);
      const manque = await p.evaluate(() => [
        ...MAT.EPS.pos.filter((c) => !NOMS[c.k] && !ADJS[c.k]).map((c) => c.k),
        ...MAT.EPS.neg.filter((c) => !NEG_PHRS[c.k]).map((c) => c.k),
      ]);
      assert.deepEqual(manque, []);
    });
  });
}

describe("Génération classique", () => {
  it("phrase accordée au féminin, ≤ 255 caractères", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    await p.selectOption("#classe", "5e");
    await p.selectOption("#prenom-select", "Rayane");
    await p.evaluate(() => { sel.investi = "pos"; sel.serieux = "pos"; sel.bavard_e = "neg"; generer(); });
    const ph = await p.evaluate(() => phrase);
    assert.match(ph, /investie|sérieuse/);
    assert.ok(ph.length <= 255, ph.length + " caractères");
    assert.deepEqual(p.erreurs, []);
  });
});

describe("Génération IA (OpenRouter simulé, jamais appelé pour de vrai)", () => {
  const MODELES = json({ data: [{ id: "a/modele:free" }, { id: "b/gemma:free" }, { id: "c/deepseek-r1:free" }] });

  it("modèle en panne puis réponse vide : passe au suivant et rend une phrase propre", async () => {
    const appels = [];
    let n = 0;
    const p = await env.page("appreciations-ia.html", {
      stockage: STOCK,
      routes: {
        "/api/v1/models": MODELES,
        "/chat/completions": (route) => {
          appels.push(JSON.parse(route.request().postData()).model);
          n++;
          if (n === 1) return json({ error: { message: "Provider returned error" } }, 502)(route);
          if (n === 2) return json({ choices: [{ message: { content: "" } }] })(route);
          return json({ choices: [{ message: { content: "« Zitouni est investi — et sérieux ! »" } }] })(route);
        },
      },
    });
    const r = await p.evaluate(() => genererOpenRouter("sk-or-test", "x").then(humaniser));
    assert.equal(r, "Zitouni est investi, et sérieux.");
    assert.equal(appels.length, 3);
    assert.ok(!appels.some((m) => /r1/.test(m)), "un modèle à réflexion a été essayé : " + appels.join(", "));
  });
  it("tout en panne : message clair", async () => {
    const p = await env.page("appreciations-ia.html", {
      routes: { "/api/v1/models": MODELES, "/chat/completions": json({ error: { message: "Provider returned error" } }, 502) },
    });
    const msg = await p.evaluate(() => genererOpenRouter("sk-or-test", "x").then(() => "ok", (e) => e.message));
    assert.match(msg, /indisponibles pour le moment/);
  });
  it("humaniser : coupe proprement à 255 caractères", async () => {
    const p = await env.page("appreciations-ia.html");
    const r = await p.evaluate(() => humaniser("Phrase assez longue pour le test. ".repeat(15)));
    assert.ok(r.length <= 255 && r.endsWith("."));
  });
});

describe("Trimestre automatique d'après les sports cochés", () => {
  it("prend le trimestre du planning de la classe, le plus tardif si plusieurs sports", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      localStorage.setItem("eps-v2", JSON.stringify({ currentYear: "2026-27", plannings: { "2026-27": { P1: { "5e": [{ apsa: "Badminton" }] }, P3: { "5e": [{ apsa: "Demi-fond" }, { apsa: "Course longue durée" }] } } }, periodesData: { "2026-27": [{ id: "P1", trimestre: 1 }, { id: "P3", trimestre: 2 }] } }));
      document.getElementById("classe").value = "5e";
      const t = () => document.getElementById("trim_sel").value;
      tog("sp_badminton", "sport"); const a = t();
      tog("sp_demifond", "sport"); const b = t();
      tog("sp_demifond", "sport"); const c = t();
      tog("sp_badminton", "sport"); tog("sp_course_l", "sport"); const d = t();
      return [a, b, c, d];
    });
    assert.deepEqual(r, ["T1", "T2", "T1", "T2"]);
    assert.deepEqual(p.erreurs, []);
    await p.close();
  });
});

describe("Flèches de changement d'élève (Générer)", () => {
  it("suivant / précédent font défiler les prénoms de la classe en boucle", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    await p.selectOption("#classe", "5e");
    const noms = (await p.$$eval("#prenom-select option", (o) => o.map((x) => x.value))).filter((v) => v && v !== "__autre__");
    assert.ok(noms.length >= 2);
    assert.equal(await p.isVisible("#prenom-nav"), true);
    await p.click("#prenom-nav .eleve-pas >> nth=1");
    assert.equal(await p.inputValue("#prenom"), noms[0]);
    await p.click("#prenom-nav .eleve-pas >> nth=1");
    assert.equal(await p.inputValue("#prenom"), noms[1]);
    await p.click("#prenom-nav .eleve-pas >> nth=0");
    await p.click("#prenom-nav .eleve-pas >> nth=0");
    assert.equal(await p.inputValue("#prenom"), noms[noms.length - 1]);
    assert.deepEqual(p.erreurs, []);
    await p.close();
  });
});

describe("Appréciations condensées", () => {
  it("jamais plus de 250 caractères et jamais coupées avec « ... »", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      const cas = [{ investi: "pos", applique: "pos", particip: "pos", niveau_tech: "pos", acquis: "prog", attitude: "pos", leader: "pos" }, { investi: "pos", serieux: "pos", bavard_e: "neg", oublis: "neg" }, { bavard_e: "neg", perturb: "neg" }];
      const out = [];
      cas.forEach((k) => { sel = k; for (let ri = 0; ri < 6; ri++) out.push(genPhrase(Object.keys(sel), false, "Zitouni", "Zitouni", "EPS", ri)); });
      return out;
    });
    r.forEach((t) => { assert.ok(t.length <= 250, t.length + " : " + t); assert.ok(!/\.\.\./.test(t), t); });
    await p.close();
  });
});

describe("Après enregistrement", () => {
  it("les cases cochées repartent à zéro", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    await p.selectOption("#classe", "5e");
    await p.selectOption("#prenom-select", "Rayane");
    await p.evaluate(() => { sel.investi = "pos"; sel.serieux = "pos"; document.getElementById("moyenne").value = "14"; generer(); enregistrer(); });
    const r = await p.evaluate(() => ({ n: Object.keys(sel).length, moy: document.getElementById("moyenne").value, on: document.querySelectorAll(".chip.on").length }));
    assert.deepEqual(r, { n: 0, moy: "", on: 0 });
    assert.deepEqual(p.erreurs, []);
    await p.close();
  });
});

describe("Variété des appréciations positives", () => {
  it("beaucoup de phrases différentes, et la note change la conclusion", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      document.getElementById("trim_sel").value = "T1";
      const tirer = (moy, n) => { document.getElementById("moyenne").value = moy; const s = new Set(); for (let i = 0; i < n; i++) { sel = { investi: "pos", applique: "pos", particip: "pos", leader: "pos" }; s.add(genPhrase(Object.keys(sel), true, "Neyla", "Neyla", "EPS", 0)); } return s; };
      const a = tirer("13", 150), b = tirer("19", 150);
      const commun = [...a].filter((x) => b.has(x)).length;
      return { a: a.size, b: b.size, commun, max: Math.max(...[...a, ...b].map((x) => x.length)) };
    });
    assert.ok(r.a >= 40 && r.b >= 40, JSON.stringify(r));
    assert.equal(r.commun, 0);
    assert.ok(r.max <= 250);
    await p.close();
  });
});

describe("Bilan nuancé avec bonne moyenne", () => {
  it("points à travailler cochés : pas de conclusion « exemplaire » même avec 16", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      tone = "encourageant"; document.getElementById("trim_sel").value = "T1"; document.getElementById("moyenne").value = "16";
      const o = []; for (let i = 0; i < 40; i++) { sel = { invest_n: "neg", effort_n: "neg", applique: "pos" }; o.push(genPhrase(Object.keys(sel), false, "Kaïs", "Kaïs", "EPS", i)); }
      return o;
    });
    r.forEach((t) => assert.ok(!/exemplaire|pleinement|remarquable|brillant|veiller à ce que/.test(t), t));
    await p.close();
  });
});

describe("Cases « absent(e) sur un cycle » et « une seule note »", () => {
  it("donnent une vraie phrase, accordée, sans parenthèses", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => {
      document.getElementById("moyenne").value = "16";
      sel = { applique: "pos", absent_cycle: "neg" }; const a = genPhrase(Object.keys(sel), true, "Neyla", "Neyla", "EPS", 0);
      sel = { une_note: "neg" }; const b = genPhrase(Object.keys(sel), false, "Kaïs", "Kaïs", "EPS", 0);
      return [a, b];
    });
    assert.match(r[0], /Absente sur (un|l'un des) cycles?, (elle|Neyla) n'a pas pu être évaluée/);
    assert.match(r[1], /Une seule note ce trimestre/);
    r.forEach((t) => { assert.ok(t.length <= 250); assert.ok(!/\(/.test(t), t); });
    await p.close();
  });
});

describe("Mots libres", () => {
  it("jamais entre parenthèses, intégrés en phrase", async () => {
    const p = await env.page("appreciations.html", { stockage: STOCK });
    const r = await p.evaluate(() => ["une seule note", "dys", "blessé au genou", "très à l'aise en défense"].map((fr) => { document.getElementById("free").value = fr; sel = { invest_n: "neg", applique: "pos" }; return genPhrase(Object.keys(sel), false, "Kaïs", "Kaïs", "EPS", 0); }));
    r.forEach((x) => assert.ok(!/[()]/.test(x), x));
    assert.match(r[0], /Une seule note ce trimestre/);
    assert.match(r[1], /profil dys/);
    assert.match(r[2], /Blessé au genou, il a dû adapter sa pratique/);
    await p.close();
  });
});

describe("Propositions d'après les notes des barèmes", () => {
  const sto = {
    "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] }, P2: { "5e": [{ apsa: "Demi-fond" }, { apsa: "Basket-ball" }] }, P3: { "5e": [{ apsa: "Badminton" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }, { id: "P2", trimestre: 1 }, { id: "P3", trimestre: 2 }] } },
    ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs", "Hanae"] }, ["genres-" + ANNEE]: { "5e": { Zitouni: "M", Kaïs: "M", Hanae: "F" } },
    ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 15.5, max: 20 }, { prenom: "Kaïs", total: 6, max: 20 }] }, "demi-fond": { "5e": [{ prenom: "Zitouni", total: 17, max: 20 }, { prenom: "Kaïs", total: 9, max: 20 }] }, basket: { "5e": [{ prenom: "Zitouni", statut: "abs", scores: {} }] }, badminton: { "5e": [{ prenom: "Zitouni", total: 2, max: 20 }] } }
  };
  it("moyenne des sports du trimestre, liste de la classe, proposer pour tous puis enregistrer", async () => {
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    const lignes = await p.$$eval(".cl-row .cl-h", (e) => e.map((x) => x.textContent));
    assert.match(lignes[0], /Zitouni16\.5\/20 · absent/); // badminton (T2) ignoré
    assert.match(lignes[1], /Kaïs7\.5\/20/);
    assert.match(lignes[2], /aucune note/);
    await p.evaluate(() => { window.alert = () => {}; proposerTous(); });
    const t0 = await p.inputValue("#cl-t0"), t1 = await p.inputValue("#cl-t1");
    assert.match(t0, /investi/); assert.match(t0, /Absent sur (un|l'un des) cycles?/); assert.ok(t0.length <= 255);
    assert.doesNotMatch(t1, /investi et/); assert.equal(await p.inputValue("#cl-t2"), "");
    assert.equal(await p.evaluate(() => DB().length), 0); // rien d'enregistré sans clic
    await p.evaluate(() => enregistrerUn(0));
    const db = await p.evaluate(() => DB());
    assert.equal(db.length, 1); assert.equal(db[0].prenom, "Zitouni"); assert.equal(db[0].moyenne, 16.5); assert.equal(db[0].tri, "T1");
    assert.match(await p.textContent(".cl-row"), /enregistrée/);
    assert.equal(await p.getAttribute("#cl-t0", "readonly"), "");
  });
  it("choisir un élève remplit sa moyenne et ses cases", async () => {
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => { document.getElementById("prenom").value = "Kaïs"; onPrenomChoisi(); });
    assert.equal(await p.inputValue("#moyenne"), "7.5");
    assert.equal(await p.evaluate(() => sel.invest_n), "neg");
  });
});

describe("Copier depuis la liste de la classe", () => {
  it("chaque élève a un bouton Copier qui copie sa case", async () => {
    const p = await env.page("appreciations.html", { stockage: { ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs"] } } });
    await p.selectOption("#classe", "5e");
    await p.evaluate(() => { window.__copie = null; Object.defineProperty(navigator, "clipboard", { value: { writeText: (t) => { window.__copie = t; return Promise.resolve(); } }, configurable: true }); });
    assert.equal(await p.$$eval("[id^=cl-cp]", (e) => e.length), 2);
    await p.fill("#cl-t1", "Bon trimestre pour Kaïs.");
    await p.click("#cl-cp1");
    assert.equal(await p.evaluate(() => window.__copie), "Bon trimestre pour Kaïs.");
  });
});

describe("Ajuster un élève depuis la liste", () => {
  it("Ajuster ouvre l'élève dans le formulaire, Enregistrer remplace et verrouille sa ligne", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 15, max: 20 }] } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => { window.alert = () => {}; proposerTous(); });
    const avant = await p.inputValue("#cl-t0");
    await p.evaluate(() => ouvrirForm(0));
    assert.equal(await p.inputValue("#prenom"), "Zitouni");
    assert.equal(await p.inputValue("#rt"), avant);
    assert.equal(await p.inputValue("#moyenne"), "15");
    assert.equal(await p.evaluate(() => Object.keys(sel).length), 0);
    await p.fill("#rt", "Phrase retouchée pour Zitouni.");
    await p.evaluate(() => enregistrer());
    assert.equal(await p.inputValue("#cl-t0"), "Phrase retouchée pour Zitouni.");
    assert.equal(await p.getAttribute("#cl-t0", "readonly"), "");
    assert.equal(await p.evaluate(() => DB().filter((e) => e.prenom === "Zitouni").length), 1);
  });
});

describe("Propositions conservées", () => {
  it("enregistrer un élève ne vide pas les autres propositions de la liste", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs", "Lina"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 15, max: 20 }, { prenom: "Kaïs", total: 12, max: 20 }, { prenom: "Lina", total: 17, max: 20 }] } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => { window.alert = () => {}; proposerTous(); });
    const k = await p.inputValue("#cl-t1"), l = await p.inputValue("#cl-t2");
    assert.ok(k && l);
    await p.evaluate(() => enregistrerUn(0));
    assert.equal(await p.inputValue("#cl-t1"), k);
    assert.equal(await p.inputValue("#cl-t2"), l);
    await p.evaluate(() => { ouvrirForm(1); enregistrer(); });
    assert.equal(await p.inputValue("#cl-t2"), l);
  });
});

describe("Appréciation de la classe", () => {
  it("apparaît quand tous les élèves ont une appréciation, et s'enregistre", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 15, max: 20 }, { prenom: "Kaïs", total: 12, max: 20 }] } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    assert.equal(await p.isVisible("#cl-classe"), false);
    await p.evaluate(() => { window.alert = () => {}; proposerTous(); });
    assert.equal(await p.isVisible("#cl-classe"), true);
    assert.ok((await p.inputValue("#cl-cl-t")).length > 20);
    await p.fill("#cl-cl-t", "Classe sympa.");
    await p.evaluate(() => classeEnregistre());
    await p.evaluate(() => { renderClasse(); });
    assert.equal(await p.inputValue("#cl-cl-t"), "Classe sympa.");
  });
});

describe("Difficultés techniques ≠ manque d'investissement", () => {
  it("la phrase ne parle ni d'engagement ni de remobilisation", async () => {
    const p = await env.page("appreciations.html", {});
    const phrases = await p.evaluate(() => { const o = []; for (let r = 0; r < 6; r++) { sel = { diff_tech: "neg" }; o.push(genPhrase(["diff_tech"], false, "Il", "il", "EPS", r)); sel = { investi: "pos", diff_tech: "neg" }; o.push(genPhrase(["investi", "diff_tech"], true, "Elle", "elle", "EPS", r)); } return o; });
    for (const t of phrases) assert.doesNotMatch(t, /remobilis|engagement|implication|effort|volonté|investissement doit/i);
  });
});

describe("Appréciation de classe d'après les appréciations individuelles", () => {
  it("tient compte des points à améliorer et des garçons", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "6e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "6e": ["Adam", "Bilal", "Chaïma", "Dina", "Eli", "Farid"] }, ["genres-" + ANNEE]: { "6e": { Adam: "M", Bilal: "M", Chaïma: "F", Dina: "F", Eli: "M", Farid: "M" } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "6e"); await p.selectOption("#trim_sel", "T1");
    const txt = ["Il perturbe, le bavardage nuit à la concentration.", "Il doit s'impliquer, l'investissement doit progresser.", "Élève investie et sérieuse.", "Élève appliquée.", "Le bavardage freine la progression.", "La concentration doit être renforcée."];
    await p.evaluate((t) => { t.forEach((x, i) => { document.getElementById("cl-t" + i).value = x; clCompte(i); }); classePropose(); }, txt);
    const r = await p.inputValue("#cl-cl-t");
    assert.match(r, /garçons/);
    assert.match(r, /bavardage/);
    assert.doesNotMatch(r, /Très bon groupe|Poursuivez ainsi/);
  });
});

describe("Notes en plus : comportement et flash tests", () => {
  const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni", "Kaïs"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 16, max: 20 }, { prenom: "Kaïs", total: 16, max: 20 }] } } };
  it("−0,5 par mauvaise attitude (sur 10, minimum 2) et la moyenne bouge", async () => {
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    assert.equal(await p.evaluate(() => notesEleve("5e", "Kaïs", "T1").moy), 16);
    await p.evaluate(() => { xAtt(1, 1); xAtt(1, 1); }); // Kaïs : 2 mauvaises attitudes → 9/10 = 18/20
    const r = await p.evaluate(() => [notesEleve("5e", "Kaïs", "T1"), notesEleve("5e", "Zitouni", "T1")]);
    assert.equal(r[0].compo, 9);
    assert.equal(r[1].compo, 10); // le suivi est actif pour toute la classe
    assert.equal(r[0].moy, 17); // (16 + 18) / 2
    assert.equal(r[1].moy, 18); // (16 + 20) / 2
    await p.evaluate(() => { for (let i = 0; i < 30; i++) xAtt(1, 1); });
    assert.equal(await p.evaluate(() => notesEleve("5e", "Kaïs", "T1").compo), 2);
  });
  it("un flash test /5 est ramené sur 20 et compte coef 0,5", async () => {
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.fill("#cl-f0", "2.5"); await p.evaluate(() => xFlash(0)); // 2,5/5 = 10/20
    assert.equal(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").moy), 14); // (16 + 10 x 0,5) / 1,5
    await p.fill("#cl-f0", "8"); await p.evaluate(() => xFlash(0)); // refusé : au-dessus de 5
    assert.equal(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").flash.length), 1);
    await p.evaluate(() => xFlashSup(0, 0));
    assert.equal(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").moy), 16);
  });
  it("un exposé /20 (6e à 4e) compte coef 1, et les coefficients se règlent", async () => {
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.fill("#cl-e0", "10"); await p.evaluate(() => xExpo(0));
    assert.equal(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").moy), 13); // (16 + 10) / 2
    await p.evaluate(() => xCoefSet("expo", 3));
    assert.equal(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").moy), 11.5); // (16 + 30) / 4
  });
  it("les notes en plus partent dans le cloud", async () => {
    const p = await env.page("index.html", { stockage: {} });
    assert.equal(await p.evaluate((a) => isEpsKey("notes-extra-" + a), ANNEE), true);
  });
});

describe("Grille d'exposé", () => {
  it("la grille donne un total /20 qui part dans les notes d'exposé", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 16, max: 20 }] } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => xGrille(0));
    assert.equal(await p.locator("#gx-box button[onclick^=\"gxPick\"]").count() > 8, true);
    await p.evaluate(() => { GX_NIV.b.forEach((S, si) => S.c.forEach((r, ci) => gxPick(si + "_" + ci, r.m))); });
    assert.equal(await p.evaluate(() => xGrilleTot()), 20);
    await p.evaluate(() => xGrilleOk(0));
    assert.deepEqual(await p.evaluate(() => notesEleve("5e", "Zitouni", "T1").expo), [20]);
  });
  it("mots clés par sport, niveau, groupe et chrono", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni"] } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => xGrille(0));
    await p.selectOption("#gx-sp", "Tir à l'arc");
    assert.equal(await p.locator("#gx-mots input").count(), 5);
    assert.equal(await p.evaluate(() => Object.keys(EXPOSE_MOTS).length > 90), true);
    await p.evaluate(() => { gxMem.push("Kaïs"); xGrilleDraw(); });
    assert.match(await p.locator("#gx-box").innerText(), /Kaïs/);
    await p.evaluate(() => { gxNiv = "a"; xGrilleDraw(); });
    assert.match(await p.locator("#gx-box").innerText(), /au moins 3 informations/);
    await p.evaluate(() => { gxSec = 725; });
    assert.equal(await p.evaluate(() => gxFmt(725)), "12:05");
  });
});

describe("Fiche rendez-vous parents", () => {
  it("résume les notes, garde la note santé sur l'appareil seulement", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: { [ANNEE]: { P1: { "5e": [{ apsa: "Relais" }] } } }, periodesData: { [ANNEE]: [{ id: "P1", trimestre: 1 }] } }, ["eleves-" + ANNEE]: { "5e": ["Zitouni"] }, ["notes-" + ANNEE]: { relais: { "5e": [{ prenom: "Zitouni", total: 16, max: 20 }] } } };
    const p = await env.page("appreciations.html", { stockage: sto });
    await p.selectOption("#classe", "5e"); await p.selectOption("#trim_sel", "T1");
    await p.evaluate(() => xRdv(0));
    assert.match(await p.locator("#rdv-ov").innerText(), /Point fort/);
    await p.fill("#rdv-s", "mal au genou en course");
    await p.evaluate(() => rdvOk());
    const r = await p.evaluate((a) => [localStorage.getItem("rdv-sante-" + a), typeof isEpsKey === "function" ? null : "n/a"], ANNEE);
    assert.match(r[0], /genou/);
    await p.evaluate(() => xRdv(0));
    await p.fill("#rdv-v", "12/11 bavardages");
    await p.evaluate(() => rdvOk());
    assert.match(await p.evaluate((a) => localStorage.getItem("rdv-vie-" + a), ANNEE), /bavardages/);
    const idx = await env.page("index.html", { stockage: {} });
    assert.equal(await idx.evaluate((a) => isEpsKey("rdv-sante-" + a) || isEpsKey("rdv-vie-" + a), ANNEE), false);
  });
  it("la page Fiches élèves liste les 4 classes et ouvre la fiche au clic", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: {}, periodesData: {} }, ["eleves-" + ANNEE]: { "6e": ["Aya"], "5e": ["Zitouni", "Yanis"], "4e": [], "3e": ["Sami"] } };
    const p = await env.page("appreciations.html?vue=fiches", { stockage: sto });
    assert.equal(await p.locator("#fe-cl button").count(), 4);
    await p.evaluate(() => feClasse("5e"));
    assert.equal(await p.locator("#fe-l > div").count(), 2);
    await p.locator("#fe-l > div").first().click();
    assert.match(await p.locator("#rdv-ov").innerText(), /Zitouni/);
    await p.evaluate(() => feClasse("3e"));
    assert.match(await p.locator("#fe-l").innerText(), /Sami/);
  });
  it("la fiche ne fait pas défiler la page derrière quand on la fait glisser", async () => {
    const sto = { "eps-v2": { currentYear: ANNEE, plannings: {}, periodesData: {} }, ["eleves-" + ANNEE]: { "6e": ["Aya"] } };
    const p = await env.page("appreciations.html?vue=fiches", { stockage: sto });
    await p.locator("#fe-l > div").first().click();
    const c = await p.evaluate(() => [getComputedStyle(document.getElementById("rdv-ov")).overscrollBehaviorY, getComputedStyle(document.querySelector("#rdv-ov [style*='overflow']")).overscrollBehaviorY]);
    assert.deepEqual(c, ["contain", "contain"]);
  });
});
