// QCM des flash tests (5 questions, 3 choix). « ok » = indice de la bonne réponse dans « r ».
var QCM = {
  "relais": { nom: "Relais", q: [
    { t: "Où le témoin doit-il être passé ?", r: ["Avant la zone", "Dans la zone de transmission", "N'importe où sur la piste"], ok: 1 },
    { t: "Le receveur peut-il partir avant d'avoir le témoin ?", r: ["Non, jamais", "Oui, dans la zone d'élan", "Oui, dès que le coureur a démarré"], ok: 1 },
    { t: "Le témoin tombe. Qui le ramasse ?", r: ["Le receveur", "Un arbitre", "Celui qui l'a lâché"], ok: 2 },
    { t: "Peut-on lancer le témoin à son partenaire ?", r: ["Oui, si c'est proche", "Non, il doit être passé de main à main", "Oui, dans la zone seulement"], ok: 1 },
    { t: "Un coureur de ton équipe sort de son couloir. Que se passe-t-il ?", r: ["Rien, si personne ne le gêne", "L'équipe est disqualifiée", "On recommence la course"], ok: 1 }
  ]},
  "basket": { nom: "Basket-ball", q: [
    { t: "Un joueur marche avec le ballon sans dribbler. Quelle faute ?", r: ["Reprise de dribble", "Marcher", "Contact"], ok: 1 },
    { t: "Combien de pas peut-on faire après avoir arrêté son dribble ?", r: ["Aucun", "Deux", "Autant qu'on veut"], ok: 1 },
    { t: "Quand a-t-on le droit de se déplacer avec le ballon ?", r: ["Quand on ne dribble pas", "Seulement en dribblant", "Quand on a fait deux pas"], ok: 1 },
    { t: "Un défenseur touche le bras de l'adversaire qui tire. Quelle est la décision ?", r: ["Rien, c'est du jeu normal", "Faute du défenseur", "Balle à l'attaquant, sans sanction"], ok: 1 },
    { t: "Combien de joueurs par équipe sont sur le terrain en même temps ?", r: ["4", "5", "6"], ok: 1 }
  ]},
  "football": { nom: "Football", q: [
    { t: "Pour qu'un but soit marqué, le ballon doit :", r: ["Toucher la barre transversale", "Entièrement franchir la ligne entre les poteaux", "Juste toucher le filet"], ok: 1 },
    { t: "Un joueur de champ touche volontairement le ballon de la main. Quelle décision ?", r: ["Rien, le jeu continue", "Coup franc pour l'adversaire", "Corner"], ok: 1 },
    { t: "Comment remet-on le ballon en jeu quand il sort sur le côté ?", r: ["Avec les mains, au-dessus de la tête", "Avec le pied", "Avec une seule main"], ok: 0 },
    { t: "Un défenseur fait une faute dans sa propre surface de réparation. Quelle décision ?", r: ["Coup franc à l'endroit de la faute", "Corner", "Penalty"], ok: 2 },
    { t: "Que signifie un carton rouge ?", r: ["Un avertissement, le joueur peut continuer", "Le joueur est exclu du match", "Le joueur est remplacé"], ok: 1 }
  ]},
  "badminton": { nom: "Badminton", q: [
    { t: "Comment doit-on servir ?", r: ["Au-dessus de la tête, tout droit", "Par en dessous, en diagonale", "Par en dessous, tout droit"], ok: 1 },
    { t: "Le volant tombe sur la ligne. Il est :", r: ["Bon", "Faute", "À rejouer"], ok: 0 },
    { t: "Pour gagner le point, tu joues :", r: ["Sur l'adversaire, pour qu'il le renvoie facilement", "Loin de l'adversaire, dans l'espace libre", "Toujours au milieu du terrain"], ok: 1 },
    { t: "Tu arbitres et tu n'as pas bien vu si le volant était dehors. Tu :", r: ["Donnes le point à ton copain", "Fais rejouer le point", "Laisses les joueurs se débrouiller"], ok: 1 },
    { t: "Pendant l'échange, ta raquette touche le filet. C'est :", r: ["Pas grave, on continue", "Faute, le point est pour l'adversaire", "On rejoue le point"], ok: 1 }
  ]},
  "volley": { nom: "Volley-ball", q: [
    { t: "Combien de touches de balle maximum une équipe a-t-elle avant de renvoyer ?", r: ["2", "3", "Autant qu'elle veut"], ok: 1 },
    { t: "Un joueur touche le ballon deux fois de suite. C'est :", r: ["Autorisé", "Faute", "Autorisé seulement au service"], ok: 1 },
    { t: "Le ballon arrive bas, sous ta taille. Tu fais :", r: ["Une manchette", "Une passe haute (doigts)", "Un smash"], ok: 0 },
    { t: "Pourquoi faire 3 touches plutôt que renvoyer tout de suite ?", r: ["Pour perdre du temps", "Pour construire et renvoyer dans un espace libre", "Parce que c'est obligatoire"], ok: 1 },
    { t: "L'équipe A gagne le point. Qui sert ensuite ?", r: ["L'équipe A", "L'équipe B", "Chacun son tour, quoi qu'il arrive"], ok: 0 }
  ]},
  "course-longue": { nom: "Course longue", q: [
    { t: "Pour courir longtemps, il vaut mieux :", r: ["Partir très vite puis ralentir", "Garder une allure régulière", "Alterner sprint et marche"], ok: 1 },
    { t: "La VMA, c'est :", r: ["La vitesse maximale que tu tiens sur un effort long", "Ta vitesse sur un sprint de 30 m", "Ton nombre de tours de piste"], ok: 0 },
    { t: "Pendant une course longue, tu dois pouvoir :", r: ["Parler un peu en courant", "Ne plus respirer du tout", "Courir les yeux fermés"], ok: 0 },
    { t: "Avant une course longue, tu t'échauffes :", r: ["En sprintant à fond tout de suite", "En trottinant doucement, puis en accélérant petit à petit", "Pas besoin, la course suffit"], ok: 1 },
    { t: "Tu observes un camarade pendant sa course. Ton rôle est de :", r: ["Compter ses tours et noter ses passages", "Courir à côté de lui pour l'aider", "Lui crier de ralentir"], ok: 0 }
  ]},
  "sprint": { nom: "Sprint", q: [
    { t: "Pour bien partir, tu te places :", r: ["Pieds joints, bien droit", "Un pied devant l'autre, penché vers l'avant", "Dos à la ligne de départ"], ok: 1 },
    { t: "Pendant le sprint, tu regardes :", r: ["Tes pieds", "Droit devant, vers l'arrivée", "Tes adversaires sur le côté"], ok: 1 },
    { t: "Pendant la course, tes bras :", r: ["Restent le long du corps", "Font des allers-retours d'avant en arrière", "Se croisent devant toi"], ok: 1 },
    { t: "Pour avoir le meilleur temps, tu :", r: ["Ralentis juste avant la ligne", "Cours à fond jusqu'après la ligne", "Sautes par-dessus la ligne"], ok: 1 },
    { t: "Tu donnes le départ. Tu dis :", r: ["« À vos marques… prêts… partez ! »", "« Partez ! » directement", "Rien, les coureurs partent quand ils veulent"], ok: 0 }
  ]},
  "ultimate": { nom: "Ultimate", q: [
    { t: "Quand tu as le disque, tu peux :", r: ["Courir avec", "Pivoter sur un pied, sans avancer", "Le garder autant que tu veux"], ok: 1 },
    { t: "Pour marquer un point, il faut :", r: ["Lancer le disque dans la zone d'en-but", "Attraper le disque dans la zone d'en-but", "Toucher le défenseur avec le disque"], ok: 1 },
    { t: "Le disque tombe au sol pendant une passe. Il se passe quoi ?", r: ["L'équipe adverse récupère le disque", "On rejoue la passe", "La même équipe le ramasse et continue"], ok: 0 },
    { t: "En ultimate, le contact avec l'adversaire est :", r: ["Autorisé pour récupérer le disque", "Interdit", "Autorisé seulement en défense"], ok: 1 },
    { t: "En ultimate, qui arbitre le match ?", r: ["Un arbitre, comme au foot", "Les joueurs eux-mêmes", "Le capitaine de l'équipe qui mène"], ok: 1 }
  ]},
  "rugby": { nom: "Rugby", q: [
    { t: "Au rugby, la passe se fait :", r: ["Vers l'avant", "Vers l'arrière ou à plat", "Dans n'importe quelle direction"], ok: 1 },
    { t: "Pour marquer un essai, il faut :", r: ["Lancer le ballon dans l'en-but", "Aplatir le ballon dans l'en-but", "Passer la ligne avec le ballon dans les mains"], ok: 1 },
    { t: "Le ballon t'échappe des mains et tombe vers l'avant. C'est :", r: ["Un en-avant : le ballon va à l'adversaire", "Pas grave, tu le ramasses", "Un essai"], ok: 0 },
    { t: "Tu as le ballon et un défenseur arrive en face. Tu :", r: ["T'arrêtes et attends", "Avances vers un espace libre ou fais la passe à un partenaire", "Lances le ballon loin devant"], ok: 1 },
    { t: "Tu arbitres et tu vois un en-avant. Tu :", r: ["Siffles et donnes le ballon à l'autre équipe", "Laisses jouer", "Fais recommencer depuis le milieu"], ok: 0 }
  ]},
  "tennis-table": { nom: "Tennis de table", q: [
    { t: "Au service, la balle doit rebondir :", r: ["Une fois de ton côté, puis une fois chez l'adversaire", "Directement chez l'adversaire", "Deux fois de ton côté"], ok: 0 },
    { t: "Un set se gagne en :", r: ["11 points, avec 2 points d'écart", "21 points", "15 points, sans écart"], ok: 0 },
    { t: "On change de serveur :", r: ["Tous les 2 points", "À chaque point", "Quand le serveur perd"], ok: 0 },
    { t: "Pour gagner le point, tu envoies la balle :", r: ["Toujours au même endroit, au milieu", "Loin de l'adversaire, à gauche ou à droite", "Le plus haut possible"], ok: 1 },
    { t: "Au service, la balle touche le filet puis tombe dans la bonne zone. Tu :", r: ["Fais remettre le service", "Donnes le point au serveur", "Donnes le point à l'adversaire"], ok: 0 }
  ]},
  "acrosport": { nom: "Acrosport", q: [
    { t: "Celui qui porte ses camarades s'appelle :", r: ["Le voltigeur", "Le porteur", "Le pareur"], ok: 1 },
    { t: "Le rôle du pareur, c'est de :", r: ["Monter sur la figure", "Assurer la sécurité et aider à monter et descendre", "Regarder sans toucher"], ok: 1 },
    { t: "Le voltigeur pose ses pieds sur le porteur :", r: ["Au milieu du dos", "Sur les zones solides : épaules et bassin", "Sur la tête"], ok: 1 },
    { t: "Une figure est validée si elle est tenue :", r: ["3 secondes, immobile", "Une demi-seconde", "Le temps de prendre une photo"], ok: 0 },
    { t: "Tu juges une figure. Tu regardes :", r: ["Seulement si c'est joli", "La tenue, la sécurité et le montage/démontage", "Qui est ton ami dans le groupe"], ok: 1 }
  ]},
  "renfo": { nom: "Renforcement musculaire", q: [
    { t: "Pendant la planche (gainage), ton dos doit être :", r: ["Creusé", "Bien droit, aligné avec les jambes", "Arrondi vers le haut"], ok: 1 },
    { t: "Pendant l'effort, tu :", r: ["Bloques ta respiration", "Souffles pendant l'effort", "Respires très vite"], ok: 1 },
    { t: "Le squat fait surtout travailler :", r: ["Les bras", "Les cuisses et les fessiers", "Le cou"], ok: 1 },
    { t: "Il vaut mieux :", r: ["Faire beaucoup de répétitions, même mal", "Faire moins de répétitions, mais bien placé", "Aller le plus vite possible"], ok: 1 },
    { t: "Tu observes un camarade. Tu vérifies :", r: ["Sa posture et tu comptes ses répétitions", "Seulement s'il va vite", "Rien, tu attends ton tour"], ok: 0 }
  ]},
  "lutte": { nom: "Lutte", q: [
    { t: "En lutte, tu marques en :", r: ["Mettant l'adversaire dos au sol", "Le frappant", "Le faisant rire"], ok: 0 },
    { t: "Il est interdit de :", r: ["Saisir le tronc de l'adversaire", "Tirer les cheveux, toucher le visage ou tordre les articulations", "Pousser l'adversaire"], ok: 1 },
    { t: "Avant et après le combat, tu :", r: ["Pars sans rien dire", "Salues ton adversaire", "Cries pour l'impressionner"], ok: 1 },
    { t: "Ton adversaire tape deux fois au sol ou sur toi. Tu :", r: ["Lâches tout de suite", "Serres plus fort", "Attends que l'arbitre siffle"], ok: 0 },
    { t: "Tu arbitres et un lutteur fait une prise interdite. Tu :", r: ["Arrêtes le combat", "Laisses continuer", "Donnes le point à celui qui a fait la prise"], ok: 0 }
  ]},
  "ballon-prisonnier": { nom: "Ballon prisonnier", q: [
    { t: "Tu es prisonnier si :", r: ["Le ballon te touche sans que tu l'attrapes", "Tu attrapes le ballon", "Le ballon passe à côté de toi"], ok: 0 },
    { t: "Le ballon rebondit au sol, puis te touche. Tu es :", r: ["Prisonnier", "Pas prisonnier, tu continues", "Éliminé définitivement"], ok: 1 },
    { t: "Un prisonnier peut revenir dans le jeu en :", r: ["Touchant un adversaire avec le ballon", "Attendant la fin du match", "Courant dans son camp quand il veut"], ok: 0 },
    { t: "Pour toucher plus facilement, tu vises :", r: ["Le joueur le plus loin", "Les jambes, plus dures à protéger", "Le joueur qui a déjà le ballon"], ok: 1 },
    { t: "Tu as été touché, mais personne n'a vu. Tu :", r: ["Continues à jouer", "Sors et vas en prison", "Dis que ce n'est pas vrai"], ok: 1 }
  ]},
  "combine": { nom: "Combiné athlétique", q: [
    { t: "Pendant les 5 bonds, tu :", r: ["Sautes pieds joints, les deux pieds en même temps", "Alternes pied droit et pied gauche", "Sautes sur un seul pied"], ok: 0 },
    { t: "Pour lancer loin, ton bras part :", r: ["Tendu, de l'arrière vers l'avant, au-dessus de l'épaule", "Plié, devant la poitrine", "Par en dessous, comme une pétanque"], ok: 0 },
    { t: "Pour un sprint court, tu dois :", r: ["Démarrer vite et courir à fond jusqu'à la ligne", "Partir doucement pour garder des forces", "Ralentir avant l'arrivée"], ok: 0 },
    { t: "Tu mesures les bonds d'un camarade, de la ligne de départ jusqu'à :", r: ["La trace la plus proche de la ligne", "La trace la plus loin", "L'endroit où il s'arrête de marcher"], ok: 0 },
    { t: "Ton résultat au combiné, c'est :", r: ["Seulement ta meilleure épreuve", "Le total des 3 épreuves", "La note de ton camarade"], ok: 1 }
  ]}
};
QCM["demi-fond"] = { nom: "Demi-fond", q: QCM["course-longue"].q };

// Mélange fixe des réponses (même ordre sur toutes les copies et le corrigé), pour que la bonne réponse ne soit pas toujours B.
function qcmOrdre(sid, i, n) {
  var h = 0, s = sid + "#" + i;
  for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) >>> 0;
  var o = []; for (var j = 0; j < n; j++) o.push(j);
  for (var j = n - 1; j > 0; j--) { h = (h * 1103515245 + 12345) >>> 0; var x = h % (j + 1), t = o[j]; o[j] = o[x]; o[x] = t; }
  return o;
}
function qcmQuestions(sid) {
  var s = QCM[sid]; if (!s) return [];
  return s.q.map(function (q, i) {
    var o = qcmOrdre(sid, i, q.r.length);
    return { t: q.t, r: o.map(function (j) { return q.r[j]; }), ok: o.indexOf(q.ok) };
  });
}
