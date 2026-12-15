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

// Mélange fixe des réponses (même ordre sur toutes les copies et le corrigé) : la bonne réponse est répartie
// entre A, B et C (jamais plus de 2 fois la même lettre sur un QCM).
function qcmHash(s) { var h = 2166136261; for (var k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; } return h; }
function qcmMelange(a, h) { a = a.slice(); for (var j = a.length - 1; j > 0; j--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; var x = (h >>> 8) % (j + 1), t = a[j]; a[j] = a[x]; a[x] = t; } return a; }
function qcmQuestions(sid, niv) {
  var s = QCM[sid]; if (!s) return [];
  var L = niv === "6" ? (s.q6 || s.q) : niv === "3" ? (s.q3 || s.q) : s.q;
  var g = niv === "6" || niv === "3" ? sid + "/" + niv : sid, h = qcmHash(g);
  var pos = qcmMelange([0, 1, 2, h % 3, (h >>> 4) % 3 === h % 3 ? (h % 3 + 1) % 3 : (h >>> 4) % 3], h);
  return L.map(function (q, i) {
    var faux = qcmMelange(q.r.filter(function (_, j) { return j !== q.ok; }), qcmHash(g + "#" + i));
    var r = faux.slice(); r.splice(pos[i % 5], 0, q.r[q.ok]);
    return { t: q.t, r: r, ok: pos[i % 5] };
  });
}

// ── Niveaux : 6e (facile), 5e-4e (questions ci-dessus), 3e (difficile) ──
function Q(t, a, b, c, ok) { return { t: t, r: [a, b, c], ok: ok }; }
var QCM_NIV = {
  "relais": {
    6: [Q("Le relais se court :", "Seul", "En équipe", "À deux en même temps", 1),
        Q("Les coureurs se passent :", "Un ballon", "Un témoin", "Une raquette", 1),
        Q("Le témoin se passe :", "En le lançant", "De la main à la main", "En le posant par terre", 1),
        Q("Pendant la course, tu restes :", "Dans ton couloir", "Où tu veux", "Dans le couloir d'à côté", 0),
        Q("Le témoin tombe. Que se passe-t-il ?", "On arrête tout", "Celui qui l'a fait tomber le ramasse et repart", "L'équipe est éliminée", 1)],
    3: [Q("Le donneur crie « hop » ou « main ». C'est pour :", "Que le receveur tende la main", "Que le receveur parte", "Arrêter la course", 0),
        Q("Pour recevoir sans se retourner, le receveur tend la main :", "En arrière, bras tendu, paume ouverte", "Devant lui", "Sur le côté, poing fermé", 0),
        Q("Le témoin est transmis juste après la fin de la zone :", "Pas grave, c'est presque bon", "L'équipe est disqualifiée", "1 seconde de pénalité", 1),
        Q("Pour une transmission rapide, le receveur :", "S'arrête pour bien attraper", "Court vite au moment de recevoir", "Se retourne complètement", 1),
        Q("Après avoir passé le témoin, le donneur :", "Sort tout de suite sur le côté", "Reste dans son couloir jusqu'à ce que la piste soit libre", "Court avec son partenaire", 1)]
  },
  "basket": {
    6: [Q("Pour avancer avec le ballon, tu dois :", "Dribbler", "Courir le ballon dans les mains", "Le porter sous le bras", 0),
        Q("Un panier marqué pendant le jeu vaut :", "1 point", "2 points", "5 points", 1),
        Q("Pousser un adversaire, c'est :", "Autorisé", "Une faute", "Un panier", 1),
        Q("Le ballon sort du terrain. La remise en jeu est pour :", "L'équipe qui ne l'a pas touché en dernier", "L'équipe qui l'a touché en dernier", "Personne, on continue", 0),
        Q("Pour défendre, tu te places :", "Entre ton adversaire et ton panier", "Derrière ton adversaire", "Près du panier adverse", 0)],
    3: [Q("Après avoir fait une passe, tu :", "Coupes vers le panier ou te replaces dans un espace libre", "Restes immobile", "Redemandes le ballon au même endroit", 0),
        Q("Ton adversaire direct n'a pas le ballon. Tu te places :", "Entre lui et le panier, en voyant le ballon", "Collé à lui, dos au ballon", "Sous ton panier", 0),
        Q("Ton équipe récupère le ballon et les adversaires ne sont pas replacés. Vous :", "Attaquez vite vers le panier", "Ralentissez le jeu", "Faites des passes en arrière", 0),
        Q("Tu arbitres. Un défenseur pousse l'attaquant qui dribble. Tu :", "Siffles faute du défenseur, ballon à l'attaquant", "Laisses jouer", "Donnes le ballon au défenseur", 0),
        Q("Ton partenaire a le ballon et il est serré. Tu :", "Te démarques dans un espace libre", "Restes collé à lui", "Cours vers ton propre panier", 0)]
  },
  "football": {
    6: [Q("Le gardien peut prendre le ballon à la main :", "Partout sur le terrain", "Dans sa surface de réparation", "Jamais", 1),
        Q("Pour marquer, le ballon doit :", "Entrer dans le but", "Toucher le poteau", "Sortir sur le côté", 0),
        Q("Le ballon sort sur le côté du terrain. On fait :", "Une touche", "Un corner", "Un penalty", 0),
        Q("Pour jouer le ballon, tu utilises :", "Les pieds, la tête, le corps, mais pas les mains", "Les mains", "Seulement la tête", 0),
        Q("Tu arbitres. Un joueur fait un croche-pied à un adversaire. Tu :", "Siffles une faute", "Laisses jouer", "Donnes un corner", 0)],
    3: [Q("Un attaquant est hors-jeu si, au moment de la passe, il est dans le camp adverse et :", "Plus près du but adverse que le ballon et l'avant-dernier défenseur", "Derrière le ballon", "Dans son propre camp", 0),
        Q("Le ballon sort derrière la ligne de but, touché en dernier par un défenseur :", "Corner", "Sortie de but (6 m)", "Touche", 0),
        Q("Sur une remise en jeu en touche, peut-on être hors-jeu ?", "Non", "Oui", "Seulement près du but", 0),
        Q("Tu arbitres. Il y a faute, mais l'équipe qui l'a subie garde une belle occasion. Tu :", "Laisses jouer l'avantage", "Siffles quand même tout de suite", "Arrêtes le match", 0),
        Q("L'adversaire a le ballon. Ton équipe :", "Se replace entre le ballon et son but", "Monte toute en attaque", "Reste immobile", 0)]
  },
  "badminton": {
    6: [Q("Avec quoi frappe-t-on le volant ?", "La main", "La raquette", "Le pied", 1),
        Q("Le volant doit passer :", "Sous le filet", "Au-dessus du filet", "À côté du poteau", 1),
        Q("Le volant tombe par terre dans ton camp. Le point est pour :", "Toi", "L'adversaire", "Personne", 1),
        Q("Au service, tu frappes le volant :", "Par en dessous", "En sautant", "Au-dessus de la tête", 0),
        Q("Tu arbitres. Le volant tombe sur la ligne. Il est :", "Dedans, bon", "Dehors", "À rejouer", 0)],
    3: [Q("L'adversaire est au fond du terrain. Pour le mettre en difficulté, tu joues :", "Un amorti près du filet", "Un dégagé au fond", "Sur lui, au milieu", 0),
        Q("En double, pendant l'échange, le terrain va jusqu'aux :", "Lignes extérieures, couloirs compris", "Lignes intérieures, sans les couloirs", "Lignes du milieu", 0),
        Q("En simple, ton score est impair. Tu sers depuis :", "La droite", "La gauche", "Le côté que tu veux", 1),
        Q("Le smash se joue quand le volant est :", "Haut et court, devant toi", "Bas, près du filet", "Derrière toi, au fond", 0),
        Q("Tu arbitres. Le serveur frappe le volant au-dessus de sa taille. Tu :", "Laisses jouer", "Annonces une faute, point pour l'adversaire", "Fais rejouer le point", 1)]
  },
  "volley": {
    6: [Q("Le ballon doit passer :", "Au-dessus du filet", "Sous le filet", "À côté du poteau", 0),
        Q("Le ballon touche le sol dans ton camp. Le point est pour :", "L'adversaire", "Toi", "Personne, on rejoue", 0),
        Q("Au volley, le ballon doit être :", "Frappé, pas attrapé", "Attrapé puis relancé", "Porté", 0),
        Q("Le service se fait :", "Derrière la ligne du fond", "Près du filet", "Au milieu du terrain", 0),
        Q("Tu arbitres. Le ballon tombe sur la ligne. Il est :", "Bon", "Dehors", "À rejouer", 0)],
    3: [Q("Ton équipe récupère le service. Les joueurs :", "Tournent d'une place dans le sens des aiguilles d'une montre", "Restent à leur place", "Changent comme ils veulent", 0),
        Q("L'ordre idéal des 3 touches est :", "Réception, passe, attaque", "Attaque, passe, réception", "Passe, passe, passe", 0),
        Q("Au service, le ballon touche le filet et passe chez l'adversaire :", "Le jeu continue", "Faute", "On resert", 0),
        Q("Le contre au filet compte-t-il comme une des 3 touches ?", "Non", "Oui", "Seulement en défense", 0),
        Q("Pour marquer, tu renvoies le ballon :", "Dans une zone libre, loin des joueurs", "Sur le meilleur joueur adverse", "Toujours au même endroit", 0)]
  },
  "course-longue": {
    6: [Q("En course longue, le but est de :", "Courir longtemps sans s'arrêter", "Sprinter le plus vite possible", "Sauter loin", 0),
        Q("Au départ, tu pars :", "Doucement, à ton rythme", "À fond", "En marchant", 0),
        Q("Tu es très essoufflé. Tu :", "Ralentis un peu sans t'arrêter", "Accélères", "T'assois par terre", 0),
        Q("Avant de courir, il faut :", "S'échauffer", "Manger beaucoup", "Ne rien faire", 0),
        Q("Après la course, tu bois :", "De l'eau", "Un soda", "Rien", 0)],
    3: [Q("Ta VMA, c'est :", "La vitesse la plus rapide que tu tiens environ 6 minutes", "Ta vitesse en sprint", "La vitesse que tu tiens pendant 1 heure", 0),
        Q("Pour tenir ton projet, tu contrôles ton allure avec :", "Tes temps de passage à chaque tour", "Le coureur le plus rapide", "Rien, au hasard", 0),
        Q("Tu es en avance sur ton temps de passage. Tu :", "Ralentis un peu pour revenir à ton allure", "Accélères encore", "T'arrêtes", 0),
        Q("Partir beaucoup trop vite au début entraîne :", "Une grosse fatigue et un ralentissement à la fin", "Un meilleur temps à coup sûr", "Rien de spécial", 0),
        Q("Après l'effort, ta fréquence cardiaque :", "Redescend petit à petit", "Continue de monter longtemps", "Tombe tout de suite au repos", 0)]
  },
  "sprint": {
    6: [Q("Le sprint, c'est courir :", "Le plus vite possible sur une courte distance", "Longtemps, doucement", "En sautant", 0),
        Q("Pendant la course, tu restes :", "Dans ton couloir", "Où tu veux", "Dans le couloir du voisin", 0),
        Q("Tu pars :", "Au signal", "Quand tu veux", "Après les autres", 0),
        Q("Pour courir vite, tu cours :", "Sur l'avant du pied", "Sur les talons", "Pieds à plat", 0),
        Q("Le gagnant est celui qui :", "Passe la ligne en premier avec le buste", "Lève les bras en premier", "Part le plus vite", 0)],
    3: [Q("Un coureur part avant le signal du starter. C'est :", "Un faux départ", "Un bon départ", "Un départ rapide autorisé", 0),
        Q("Au départ, ton bras opposé à ta jambe avant est placé :", "Devant toi", "Derrière toi", "Le long du corps", 0),
        Q("Le chrono s'arrête quand le coureur passe la ligne avec :", "Le buste (torse)", "Le pied", "La main", 0),
        Q("Un coureur fait 50 m en 10 secondes. Sa vitesse est :", "5 m/s", "10 m/s", "50 m/s", 0),
        Q("Le chronométreur déclenche son chrono :", "Quand il voit le signal de départ", "Quand le coureur a fait 5 m", "Quand le coureur le dépasse", 0)]
  },
  "ultimate": {
    6: [Q("En ultimate, on joue avec :", "Un disque (frisbee)", "Un ballon", "Un volant", 0),
        Q("Quand tu attrapes le disque, tu :", "T'arrêtes", "Cours avec", "Le fais rebondir", 0),
        Q("Le contact avec l'adversaire est :", "Interdit", "Autorisé", "Obligatoire", 0),
        Q("Pour marquer, tu attrapes le disque :", "Dans la zone de but adverse", "Au milieu du terrain", "Dans ton camp", 0),
        Q("Il n'y a pas d'arbitre. En cas de faute :", "Les joueurs en parlent et décident ensemble", "Personne ne dit rien", "Le plus fort décide", 0)],
    3: [Q("Le défenseur compte jusqu'à 10. À 10, le disque n'est pas lancé :", "Le disque change d'équipe", "On recommence à compter", "Rien ne se passe", 0),
        Q("Le défenseur du porteur doit rester à au moins :", "Un diamètre de disque", "Collé à lui", "5 mètres", 0),
        Q("Le disque sort du terrain :", "L'équipe adverse reprend le disque", "On rejoue la passe", "L'équipe qui l'a lancé le garde", 0),
        Q("« L'esprit du jeu », c'est :", "Respecter les règles et l'adversaire, sans arbitre", "Gagner à tout prix", "Laisser le capitaine décider", 0),
        Q("Pour recevoir le disque, tu :", "Fais un appel puis changes de direction pour te démarquer", "Restes immobile", "Te colles au porteur", 0)]
  },
  "rugby": {
    6: [Q("Le ballon de rugby est :", "Ovale", "Rond", "Carré", 0),
        Q("Tu marques un essai en :", "Posant le ballon dans l'en-but adverse", "Le lançant entre les poteaux", "Le gardant dans les mains", 0),
        Q("Tu fais la passe :", "Vers l'arrière", "Vers l'avant", "Très haut en l'air", 0),
        Q("Tu as le ballon. Tu dois :", "Avancer vers l'en-but adverse", "Reculer", "Rester sur place", 0),
        Q("Faire un croche-pied à un adversaire, c'est :", "Interdit", "Autorisé", "Autorisé seulement en défense", 0)],
    3: [Q("Un joueur est devant son partenaire qui porte le ballon. Il est :", "Hors-jeu, il ne doit pas jouer", "Bien placé pour recevoir une passe", "Autorisé à plaquer", 0),
        Q("Après un en-avant, l'arbitre ordonne :", "Une mêlée pour l'adversaire", "Une touche", "Une pénalité", 0),
        Q("Un plaquage est autorisé :", "Sous les épaules, sur le porteur du ballon", "Au niveau du cou", "Sur un joueur sans ballon", 0),
        Q("Le ballon sort sur le côté du terrain. On fait :", "Une touche", "Une mêlée", "On continue", 0),
        Q("Ton partenaire est plaqué avec le ballon. Tu :", "Arrives en soutien pour protéger le ballon", "Attends loin derrière", "Te places devant lui", 0)]
  },
  "tennis-table": {
    6: [Q("Tu renvoies la balle :", "Après un rebond sur ta table", "Avant qu'elle rebondisse", "Après deux rebonds", 0),
        Q("La balle doit passer :", "Au-dessus du filet", "Sous le filet", "À côté du filet", 0),
        Q("Tu rates la balle. Le point est pour :", "L'adversaire", "Toi", "Personne", 0),
        Q("Tu tiens la raquette :", "Comme pour serrer la main", "À deux mains", "Par la partie en caoutchouc", 0),
        Q("Pendant l'échange, ta main libre peut-elle toucher la table ?", "Non", "Oui", "Seulement au service", 0)],
    3: [Q("À 10-10, on gagne le set :", "Avec 2 points d'écart", "Au point suivant", "À 15 points", 0),
        Q("À 10-10, le service change :", "À chaque point", "Tous les 2 points", "Il ne change plus", 0),
        Q("Au service, la balle est lancée :", "Main ouverte, à au moins 16 cm de haut", "Du poing fermé", "Sans être lancée", 0),
        Q("En double, le service se fait :", "En diagonale, de la moitié droite vers la moitié droite adverse", "Où on veut", "Tout droit", 0),
        Q("L'adversaire est collé à la table. Tu joues :", "Long, au fond de la table", "Court, juste derrière le filet", "Doucement au milieu", 0)]
  },
  "acrosport": {
    6: [Q("L'acrosport se pratique :", "En groupe", "Seul", "Avec un ballon", 0),
        Q("Le voltigeur, c'est celui qui :", "Monte sur les porteurs", "Porte les autres", "Juge les figures", 0),
        Q("Avant de monter, le voltigeur :", "Vérifie que le porteur est prêt", "Saute directement", "Prend de l'élan en courant", 0),
        Q("On monte et on descend d'une figure :", "Doucement, sans sauter", "En sautant", "En se laissant tomber", 0),
        Q("On pratique l'acrosport :", "Sur des tapis", "Sur le béton", "Sur une table", 0)],
    3: [Q("Un élément de liaison, c'est :", "Un mouvement qui relie deux figures", "Une figure tenue 3 secondes", "Le salut final", 0),
        Q("Pendant la figure, le porteur garde le dos :", "Droit et gainé", "Creusé", "Arrondi", 0),
        Q("Pour une meilleure note, l'enchaînement montre :", "Des figures variées, maîtrisées et bien reliées", "Beaucoup de figures, même ratées", "Toujours la même figure", 0),
        Q("Porteur à quatre pattes : il place :", "Les mains sous les épaules, les genoux sous les hanches", "Les mains loin devant la tête", "Les genoux très écartés", 0),
        Q("Le pareur se place :", "Près du voltigeur, prêt à le retenir", "Loin du groupe", "Sur le porteur", 0)]
  },
  "renfo": {
    6: [Q("Le renforcement musculaire rend plus forts :", "Les muscles", "Les cheveux", "Les dents", 0),
        Q("Avant les exercices, on :", "S'échauffe", "Commence directement à fond", "S'assoit", 0),
        Q("La planche est un exercice de :", "Gainage", "Course", "Saut", 0),
        Q("Pendant un exercice, tu as une douleur. Tu :", "T'arrêtes et préviens le prof", "Continues", "Accélères", 0),
        Q("Entre deux exercices, on :", "Récupère un peu", "Ne s'arrête jamais", "Rentre chez soi", 0)],
    3: [Q("3 séries de 10 répétitions, ça fait :", "30 répétitions", "13 répétitions", "10 répétitions", 0),
        Q("Le gainage fait surtout travailler :", "Les muscles du tronc (abdos, dos)", "Seulement les bras", "Les mollets", 0),
        Q("Pour progresser sans te blesser, tu augmentes la difficulté :", "Petit à petit", "D'un coup", "Jamais", 0),
        Q("Pendant une pompe, ton corps :", "Reste gainé, aligné de la tête aux pieds", "Fait une vague", "A les fesses en l'air", 0),
        Q("Entre deux séries, la récupération dure environ :", "30 secondes à 1 minute 30", "10 minutes", "Aucune récupération", 0)]
  },
  "lutte": {
    6: [Q("On lutte :", "Sur un tapis", "Sur le béton", "Dans l'herbe mouillée", 0),
        Q("Le but est de :", "Mettre l'adversaire sur le dos", "Le frapper", "Fuir", 0),
        Q("Avant le combat, on :", "Salue l'adversaire", "Crie fort", "Tourne le dos", 0),
        Q("Il est interdit de :", "Pousser", "Saisir le tronc", "Frapper", 2),
        Q("Ton adversaire dit « stop » ou tape. Tu :", "Lâches tout de suite", "Continues", "Serres plus fort", 0)],
    3: [Q("Faire sortir l'adversaire de la zone de combat rapporte :", "Un point", "Rien", "La victoire immédiate", 0),
        Q("Pour gagner par immobilisation, tu tiens l'adversaire épaules au sol pendant :", "Le temps que l'arbitre compte jusqu'à 3", "Une demi-seconde", "Une minute", 0),
        Q("Tu te retrouves sur le dos. Pour éviter l'immobilisation, tu :", "Fais un pont et tournes sur le ventre", "Restes à plat dos", "Lâches tout", 0),
        Q("Pour faire tomber l'adversaire, tu utilises surtout :", "Le déséquilibre, en tirant ou poussant au bon moment", "Ta force seule", "La course", 0),
        Q("Tu arbitres. Pour arrêter le combat, tu :", "Dis « stop » et sépares si besoin", "Ne dis rien", "Laisses finir", 0)]
  },
  "ballon-prisonnier": {
    6: [Q("Pour toucher un adversaire, tu :", "Lances le ballon sur lui", "Cours le toucher avec la main", "Lui fais un croche-pied", 0),
        Q("Tu attrapes le ballon sans le faire tomber :", "Tu n'es pas prisonnier", "Tu es prisonnier", "Tu es éliminé", 0),
        Q("Les prisonniers vont :", "Derrière le camp adverse", "Au vestiaire", "Dans leur camp", 0),
        Q("Pendant le jeu, tu restes :", "Dans ton camp", "Où tu veux", "Dans le camp adverse", 0),
        Q("Pour la sécurité, on ne vise jamais :", "La tête", "Les jambes", "Les pieds", 0)],
    3: [Q("Pour ne pas être touché, tu te places :", "Loin de la ligne du milieu, prêt à esquiver", "Collé à la ligne du milieu", "Dos au lanceur", 0),
        Q("Faire des passes rapides entre partenaires sert à :", "Déplacer les adversaires et trouver un joueur mal placé", "Perdre du temps", "Rien", 0),
        Q("Un joueur met le pied dans le camp adverse pour lancer :", "C'est une faute, le ballon va à l'adversaire", "C'est autorisé", "Il marque un point", 0),
        Q("Une équipe gagne quand :", "Tous les adversaires sont prisonniers", "Elle garde le ballon le plus longtemps", "Au bout de 2 minutes", 0),
        Q("Tu arbitres. Un joueur dit qu'il n'a pas été touché, mais tu l'as vu. Tu :", "Maintiens ta décision, il va en prison", "Le crois", "Arrêtes le jeu", 0)]
  },
  "combine": {
    6: [Q("Le combiné comporte combien d'épreuves ?", "3 : course, bonds, lancer", "1", "5", 0),
        Q("Pour les bonds, tu sautes :", "Pieds joints", "Sur un pied", "En courant", 0),
        Q("On mesure le lancer :", "De la ligne jusqu'au point de chute", "Jusqu'à l'endroit où le ballon s'arrête de rouler", "En comptant ses pas", 0),
        Q("Pendant la course, tu regardes :", "Droit devant", "Tes pieds", "Derrière toi", 0),
        Q("Avant de lancer, tu vérifies que :", "Personne n'est dans la zone de chute", "Le prof regarde", "Tes lacets sont défaits", 0)],
    3: [Q("Tu annonces ton total de points avant l'épreuve. C'est pour :", "Apprendre à connaître et prévoir tes capacités", "Gagner des points bonus", "Faire plaisir au prof", 0),
        Q("Pour sauter plus loin aux bonds pieds joints, tu :", "Fléchis les jambes et lances les bras vers l'avant", "Gardes les bras le long du corps", "Sautes jambes tendues", 0),
        Q("Pour lancer loin, tu lâches l'engin :", "Vers l'avant et vers le haut, en oblique", "Tout droit vers le ciel", "Vers le sol, devant toi", 0),
        Q("Tu dépasses la ligne en lançant :", "L'essai est nul", "On mesure quand même", "On enlève 1 m", 0),
        Q("Sur tes 2 essais, on garde :", "Le meilleur", "La moyenne", "Le dernier", 0)]
  }
};
Object.keys(QCM_NIV).forEach(function (k) { if (QCM[k]) { QCM[k].q6 = QCM_NIV[k][6]; QCM[k].q3 = QCM_NIV[k][3]; } });
QCM["demi-fond"].q6 = QCM["course-longue"].q6; QCM["demi-fond"].q3 = QCM["course-longue"].q3;

// Niveaux où le sport est pratiqué (absent = tous). Renfo : 3e seulement. Volley : pas en 6e.
QCM["renfo"].niveaux = ["3"]; QCM["volley"].niveaux = ["45", "3"];
function qcmPratique(sid, niv) { var n = (QCM[sid] || {}).niveaux; return !n || n.indexOf(niv) >= 0; }
// Niveau d'une classe : "6" (6e), "3" (3e), sinon "45" (5e-4e).
function qcmNiveau(cl) { cl = String(cl || ""); return /^6/.test(cl) ? "6" : /^3/.test(cl) ? "3" : "45"; }
var QCM_NIV_NOM = { "6": "6e", "45": "5e-4e", "3": "3e" };
