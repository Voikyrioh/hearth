/**
 * Textes de l'interface : français, vouvoiement et impératif, pas de tiret cadratin.
 * Aucun texte en dur dans les composants : tout passe par `t()`.
 */
export const fr = {
  app: {
    name: "Hearth",
  },
  accounts: {
    colUsername: "Identifiant",
    colRole: "Rôle",
    colCreated: "Créé le",
    createdOn: "Créé le {date}",
    colLastLogin: "Dernière connexion",
    colSessions: "Sessions ouvertes",
    colActions: "Actions",
    // FIX:01M5A5VKBEZ7XCZ2P0CD2VXV9M
    you: "vous",
    neverLoggedIn: "Jamais",
    roleAdmin: "Administrateur",
    roleReadonly: "Lecture seule",
    roleUnknown: "Rôle inconnu de ce client",
    roleUnknownHint:
      "Ce client ne reconnaît pas le rôle de ce compte : il ne propose pas de le changer.",
    emptyTitle: "Aucun compte à afficher",
    empty: "Crée un compte avec le bouton « Ajouter un compte », en haut de la page.",
    loadFailed: "Impossible de lire la liste des comptes.",
    forbidden: "Tu n'as pas la permission pour accéder à la gestion des comptes",
    changeRole: "Changer le rôle",
    password: "Changer le mot de passe",
    closeSessions: "Fermer les sessions",
    closeSessionsMany: "Fermer les {n} sessions",
    noSessionToClose: "Ce compte n'a aucune session ouverte.",
    remove: "Supprimer",
    changeOwnPassword: "Changer mon mot de passe",
    removeOwn: "Supprimer mon compte",
    createTitle: "Créer un compte",
    create: "Créer",
    username: "Identifiant",
    usernamePlaceholder: "votre-identifiant",
    newUsernamePlaceholder: "ex. camille",
    newPassword: "Mot de passe du nouveau compte",
    newPasswordPlaceholder: "Celui que ce compte utilisera",
    confirmPassword: "Confirme le mot de passe du compte",
    confirmPasswordPlaceholder: "Confirme le mot de passe",
    role: "Rôle",
    setPasswordTitle: "Changer le mot de passe de {username}",
    ownPasswordTitle: "Changer mon mot de passe",
    changePassword: "Changer le mot de passe",
    currentPassword: "Ancien mot de passe",
    currentPasswordPlaceholder: "Ancien mot de passe",
    keepAddress: "Garder ce poste reconnu",
    keepAddressHelp:
      "Si la case est cochée, ce poste restera reconnu après le changement de mot de passe.",
    keepAddressOldAgent: "Disponible quand l'agent de ce serveur est à jour.",
    keepAddressAttackNoKey:
      "Le mode attaque est actif et ce poste n'a pas de clé enregistrée : si tu ne le gardes pas reconnu, ta session sera refusée tout de suite après le changement.",
    keepAddressAttackUnknownNoKey:
      "Ce client ne sait pas lire l'état du mode attaque de ce serveur, et ce poste n'a pas de clé enregistrée : si le mode attaque est actif et que tu ne gardes pas ce poste reconnu, ta session sera refusée tout de suite après le changement.",
    nextPassword: "Nouveau mot de passe",
    nextPasswordPlaceholder: "Nouveau mot de passe",
    confirmNextPassword: "Confirme le nouveau mot de passe",
    removeTitle: "Supprimer le compte ?",
    removeMessage:
      "Le compte {username} et ses sessions seront supprimés. Cette action est irréversible.",
    removeOwnTitle: "Supprimer ton compte ?",
    removeOwnHelp: "Retape ton identifiant pour confirmer",
    passwordRulesLabel: "Critères du mot de passe",
    met: "Respecté",
    unmet: "Non respecté",
    pending: "Pas encore saisi",
    created: "Compte {username} créé.",
    removed: "Compte {username} supprimé.",
    roleChanged: "{username} est maintenant {role}.",
    passwordChanged: "Mot de passe changé.",
    sessionsClosed: "Sessions de {username} fermées.",
    removedOwn: "Compte supprimé, déconnexion",
    unknownResult:
      "Le résultat de cette opération n'est pas connu. Elle n'a pas été rejouée automatiquement. À la reconnexion, la liste se mettra à jour.",
    lastAdmin: "Il doit toujours rester au moins un administrateur",
    holderNoDelete:
      "Ce compte peut gérer les services. Seul un compte qui le peut aussi, ou la commande sur le serveur, peut le supprimer.",
    lastAdminSelf: "Tu es le dernier administrateur, ce compte ne peut pas être supprimé",
    usernameTaken: "Cet identifiant est déjà utilisé",
    wrongPassword: "L'ancien mot de passe est incorrect",
    mismatch: "Les deux mots de passe ne correspondent pas",
    confirmationMismatch: "L'identifiant ne correspond pas, réessaye",
    notFound: "Ce compte n'existe pas",
    conflict: "Le mot de passe a été modifié entre-temps, réessaye",
    sessionEnded: "Session expirée",
    sessionRevoked: "Identifiants révoqués",
    busy: "Le serveur est occupé, réessaye dans un instant.",
    usernameEmpty: "L'identifiant est requis",
    usernameTooShort: "L'identifiant doit contenir au moins 3 caractères",
    usernameTooLong: "L'identifiant doit contenir au plus 32 caractères",
    usernameInvalidChars:
      "L'identifiant ne peut contenir que des lettres, des chiffres, des tirets et des tirets bas.",
    ruleRequired: "Le mot de passe est requis",
    ruleMinLength: "Le mot de passe doit contenir au moins 12 caractères",
    ruleDigit: "Le mot de passe doit contenir au moins un chiffre",
    ruleLowercase: "Le mot de passe doit contenir au moins une minuscule",
    ruleUppercase: "Le mot de passe doit contenir au moins une majuscule",
    ruleContainsUsername: "Le mot de passe ne doit pas contenir l'identifiant",
  },
  devices: {
    title: "Tes postes de confiance",
    counter: "{n} sur {max}",
    colName: "Nom du poste",
    colLast: "Dernière utilisation",
    thisPc: "Ce poste",
    never: "Jamais",
    remove: "Retirer",
    currentHint: "Tu ne peux pas retirer le poste que tu utilises.",
    notEnrolledHint: "Retirer un poste est possible une fois que ce poste est enregistré.",
    loading: "Chargement de tes postes…",
    emptyTitle: "Tu n'as pas encore de poste enregistré",
    emptyText: "Un poste est enregistré quand tu te connectes avec ton mot de passe.",
    limit:
      "Tu as atteint {max} postes sur {max}. Retire-en un pour pouvoir en enregistrer un nouveau.",
    limitHelp:
      "Aucun de ces postes n'est à ta portée ? Demande à un administrateur de changer ton mot de passe : tous tes postes sont alors oubliés, et ta prochaine connexion en enregistre un neuf. Sur le serveur, la commande « hearth-agent account passwd » fait la même chose.",
    notEnrolled:
      "Ce poste n'est pas encore enregistré. Reconnecte-toi avec ton mot de passe pour l'enregistrer.",
    loadFailed: "Impossible de charger la liste de tes postes.",
    unsupported: "Cette fonction n'existe pas encore sur ce serveur. Mets l'agent à jour.",
    removeTitle: "Retirer {name} ?",
    removeMessage:
      "Es-tu sûr de vouloir retirer ce poste ? Tu ne pourras plus te connecter depuis ce poste sans avoir un mot de passe valide.",
    // FIX:01M4ECZJVHHJA1MNQ2E4FSFJ0K (C34) : voir plus bas « security.attackNote* » ; garde `plainLanguage.test.ts`.
    removeAdviceTitle: "Si ce poste n'est plus à toi",
    removeAdvice:
      "Change aussi ton mot de passe si ce poste n'est plus à toi : un poste retiré depuis un autre PC peut se reconnaître à sa prochaine connexion par mot de passe.",
    password: "Votre mot de passe",
    passwordPlaceholder: "Mot de passe",
    removed: "Ce poste a été retiré de ta liste de postes de confiance.",
    wrongPassword: "Mot de passe incorrect.",
    proofRefused: "Le serveur n'a pas reconnu ce poste. Réessaie dans un instant.",
    notFound: "Ce poste n'existe plus.",
  },
  security: {
    loading: "Chargement de l'état de sécurité…",
    alertTitle: "Attaque probable détectée",
    alertOwn:
      "Une attaque probable vise ton identifiant. Clique pour plus d'infos et activer le mode attaque.",
    alertOwnAndOne: "Une attaque probable vise ton identifiant et 1 autre compte.",
    alertOwnAndMany: "Une attaque probable vise ton identifiant et {n} autres comptes.",
    alertOthersOne: "Une attaque probable vise 1 compte de ce serveur.",
    alertOthersMany: "Une attaque probable vise {n} comptes de ce serveur.",
    alertReadonly: "Tu vois l'alerte, mais seul un administrateur peut activer le mode attaque.",
    alertRoleUnknown:
      "Tu vois l'alerte, mais ce client ne reconnaît pas ton rôle sur ce serveur. Mets Hearth à jour sur ce PC.",
    alertReadonlyHint:
      "Tu vois l'alerte mais ne peux pas activer le mode attaque. Contacte un administrateur.",
    moreInfo: "Plus d'infos",
    activate: "Activer le mode attaque",
    deactivate: "Désactiver le mode attaque",
    modeActive: "Mode attaque actif",
    modeUnknownTitle: "État de protection illisible",
    modeSuspendedTitle: "Mode attaque suspendu",
    modeText: "Seuls les postes reconnus peuvent se connecter.",
    // FIX:01M4DJZAFYE77R5MKKA2NV6CE3 (C34) : éteint, la carte dit ce que le mode FERA ; actif, ce qui se passe.
    modeTextOff:
      "Le mode attaque permet de ne laisser se connecter que les postes reconnus, le temps d'une attaque. Un poste que le serveur ne connaît que par son adresse n'aurait droit qu'à un seul essai. Tu peux l'activer si une attaque est en cours.",
    modeTextOn: "Le mode attaque est actif : seuls les postes reconnus peuvent se connecter.",
    modeTextOnSince:
      "Le mode attaque est actif depuis {time} : seuls les postes reconnus peuvent se connecter.",
    howItWorks: "Comment ça marche",
    erasureTitle: "Effacement en attente",
    erasureText:
      "L'effacement des anciennes empreintes de requêtes n'a pas pu se terminer au dernier démarrage de l'agent. Rien à faire : il est repris tout seul au prochain démarrage de l'agent.",
    cardTitle: "Ce qui se passe",
    // « adresses inconnues » : définition de l'alerte côté agent (BR-CONN-018, docs/open-api/security.md :
    // plus de 10 échecs venus d'adresses inconnues). L'agent ne donne ni adresse ni nombre d'essais.
    cardOwn: "Ton identifiant est visé par des essais de connexion venus d'adresses inconnues.",
    cardOwnSince:
      "Ton identifiant est visé par des essais de connexion venus d'adresses inconnues, depuis le {time}.",
    cardOthersOne: "1 autre compte de ce serveur est visé (son nom n'est pas montré ici).",
    cardOthersMany:
      "{n} autres comptes de ce serveur sont visés (leurs noms ne sont pas montrés ici).",
    cardSeeJournal: "Voir le journal d'activité",
    cardTodoOff:
      "Si l'attaque continue, active le mode attaque (carte ci-dessous) : seuls les postes reconnus pourront alors se connecter.",
    cardTodoOn:
      "Le mode attaque est déjà actif. Il s'arrête tout seul quand l'attaque semble terminée.",
    bannerSuspended: "Le serveur a redémarré. Le mode attaque reprend dans {n} min.",
    bannerSuspendedSoon: "Le serveur a redémarré. Le mode attaque reprend dans moins d'une minute.",
    seePage: "Voir la page Sécurité",
    lastKnown: "Dernier état connu à {time}.",
    panelTitle: "Mode attaque",
    stateOff: "Inactif",
    stateOn: "Actif",
    stateSuspended: "Suspendu",
    stateUnknown: "Inconnu",
    modeTextUnknown:
      "Ce client ne sait pas lire l'état de protection de ce serveur. Mets Hearth à jour sur ce PC.",
    cardTodoUnknown:
      "Ce client ne sait pas lire l'état de protection de ce serveur. Mets Hearth à jour sur ce PC, puis regarde le journal d'activité.",
    suspendedText:
      "Le mode attaque est suspendu après le redémarrage du serveur. Il reprend dans {n} min.",
    suspendedSoon:
      "Le mode attaque est suspendu après le redémarrage du serveur. Il reprend dans moins d'une minute.",
    autoEndNote:
      "Le mode s'arrête tout seul après 30 minutes sans tentative refusée. Un poste légitime que le mode bloque et qui réessaie repousse cette fin autant que l'attaquant.",
    attackNoteAddress:
      "Un poste connu seulement par son adresse est bloqué dès qu'un essai raté a eu lieu depuis cette adresse, même si son titulaire tape le bon mot de passe au même moment.",
    attackNoteChallenge:
      "Si l'adresse d'un poste change entre le moment où il demande à être reconnu et sa connexion, sa preuve est ignorée.",
    confirmOnTitle: "Activer le mode attaque ?",
    confirmOnMessage:
      "Seuls les postes reconnus pourront se connecter, sur tous les comptes de ce serveur. Un poste que le serveur ne connaît que par son adresse n'aura droit qu'à un seul essai. Les autres seront refusés. Le mode s'arrête tout seul quand l'attaque semble terminée.",
    confirmOffTitle: "Désactiver le mode attaque ?",
    confirmOffMessage:
      "Les postes non reconnus pourront de nouveau essayer de se connecter. Si l'attaque continue, tu pourras le réactiver.",
    passwordHelp:
      "Pour changer le mode attaque, confirme ton mot de passe. La clé de ce poste est vérifiée en même temps.",
    password: "Votre mot de passe",
    passwordPlaceholder: "Mot de passe",
    enabled: "Mode attaque activé. Seuls les postes reconnus peuvent se connecter.",
    disabled: "Mode attaque désactivé.",
    autoStopped: "L'attaque semble terminée. Le mode attaque s'est arrêté automatiquement.",
    resumed: "Le mode attaque reprend après 30 minutes de suspension.",
    roleUnknown:
      "Ce client ne reconnaît pas ton rôle sur ce serveur : il ne propose pas le mode attaque. Mets Hearth à jour sur ce PC.",
    noPermission:
      "Tu n'as pas la permission d'activer le mode attaque. C'est réservé aux administrateurs.",
    agentTooOld:
      "L'agent de ce serveur est trop ancien pour avoir un mode attaque. Mets-le à jour, puis reviens ici.",
    notEnrolled:
      "Ce poste n'est pas encore enregistré, tu ne peux donc pas changer le mode attaque d'ici. Mets ton client à jour, puis reconnecte-toi avec ton mot de passe pour enregistrer ce poste. En attendant, tu peux utiliser la commande sur le serveur.",
    reconnect: "Se reconnecter",
    serverBusy: "Le serveur ne répond pas. Réessaie dans un instant.",
    wrongPassword: "Mot de passe incorrect.",
    unsupported: "Cette fonction n'existe pas encore sur ce serveur. Mets l'agent à jour.",
    loadFailed: "Impossible de lire l'état de sécurité de ce serveur.",
    markAttack: "mode attaque actif",
    markSuspended: "mode attaque suspendu",
    markAlert: "alerte de sécurité",
    tagAttack: "Mode attaque",
    tagSuspended: "Mode attaque suspendu",
    tagAlert: "Alerte de sécurité",
  },
  reauth: {
    password: "Votre mot de passe",
    passwordPlaceholder: "Le vôtre, pour confirmer",
    currentPassword: "Votre mot de passe actuel",
    help: "Pour confirmer, saisissez de nouveau votre mot de passe. La clé de ce poste est vérifiée en même temps.",
    elevated: "Mot de passe déjà confirmé. Il vous sera redemandé dans {time}.",
    elapsed:
      "Le délai est terminé. Saisissez de nouveau votre mot de passe pour continuer : ce que vous avez saisi est gardé.",
    nowRequired:
      "Le serveur demande maintenant votre mot de passe. Saisissez-le pour continuer : ce que vous avez saisi est gardé.",
    wrongPassword: "Mot de passe incorrect.",
    needPassword: "Saisissez votre mot de passe pour continuer.",
    waiting: "Trop d'essais. Attendez {n} s avant de réessayer.",
    busy: "Le serveur est occupé. Réessayez dans un instant.",
    loading: "Lecture de ce que le serveur attend de vous…",
    stateFailed: "Impossible de lire ce que le serveur attend de vous.",
    agentOldTitle: "Mise à jour requise",
    goSettings: "Aller aux réglages",
    noKeyTitle: "Poste non enregistré",
    noKey:
      "Pour faire cette action, ce poste doit être enregistré. Reconnectez-vous avec votre mot de passe pour l'enregistrer, puis recommencez.",
    reconnect: "Me reconnecter pour enregistrer ce poste",
    notEnrolled:
      "Le serveur ne reconnaît pas la clé de ce poste : il n'est pas enregistré. Reconnectez-vous avec votre mot de passe pour l'enregistrer. Si votre compte a déjà 8 postes, retirez-en un depuis un autre poste, ou demandez à l'administrateur du serveur la commande « hearth-agent account revoke » (voir le guide « Récupérer l'accès administrateur »).",
    passwordMissing: "Cette action demande votre mot de passe.",
    settingLabel: "Demander mon mot de passe",
    settingHelp:
      "Une saisie de votre mot de passe peut valoir 5 minutes pour les actions courantes. Les actions sensibles le redemandent toujours, et la clé de ce poste est vérifiée à chaque action.",
    settingEach: "À chaque action",
    settingUnknown:
      "Ce client ne sait pas lire ce réglage sur ce serveur. Mettez Hearth à jour sur ce PC.",
    settingWindow: "Toutes les 5 minutes",
    settingTitle: "Changer la fréquence du mot de passe",
    settingMessageEach: "Votre mot de passe vous sera demandé à chaque action d'administration.",
    settingMessageWindow:
      "Une saisie de votre mot de passe vaudra 5 minutes pour les actions courantes. Les actions sensibles le redemanderont toujours.",
    settingApply: "Changer",
    settingChangedEach: "Votre mot de passe vous sera demandé à chaque action.",
    settingChangedWindow: "Votre mot de passe vous sera demandé toutes les 5 minutes.",
    settingUnsupported: "Ce serveur ne propose pas encore ce réglage. Mettez l'agent à jour.",
    roleTitle: "Changer le rôle de {username} ?",
    roleMessage: "{username} deviendra {role}.",
    roleApply: "Changer le rôle",
    sessionsTitle: "Fermer les sessions de {username} ?",
    sessionsMessage: "{username} devra se reconnecter sur chacun de ses postes.",
    sessionsApply: "Fermer les sessions",
    sessionsHolderNote:
      "Ce compte peut gérer les services. Il devra se reconnecter ; ses postes de confiance sont gardés.",
  },
  sessionsClosed: {
    banner: "Tes sessions ont été fermées par {username} le {date}.",
    dismiss: "Fermer l'information",
  },
  common: {
    comingSoon: "Bientôt disponible",
    close: "Fermer",
    cancel: "Annuler",
    confirm: "Confirmer",
    retry: "Réessayer",
    loading: "Chargement",
    unreadableOne:
      "1 élément n'est pas lisible par cette version de Hearth. Mettez Hearth à jour sur ce PC.",
    unreadableMany:
      "{n} éléments ne sont pas lisibles par cette version de Hearth. Mettez Hearth à jour sur ce PC.",
  },
  rail: {
    skipToContent: "Aller au contenu",
    label: "Serveurs",
    home: "Accueil",
    addServer: "Relier un serveur",
    servers: "Mes serveurs",
    settings: "Réglages",
  },
  nav: {
    label: "Navigation du serveur",
    dashboard: "Tableau de bord",
    services: "Services",
    catalogue: "Catalogue",
    accounts: "Comptes",
    audit: "Journal d'activité",
    security: "Sécurité",
  },
  link: {
    connected: "Connecté",
    reconnecting: "Reconnexion…",
    offline: "Hors ligne",
    sessionExpired: "Session expirée",
    accessRevoked: "Accès révoqué",
    pillLabel: "État du lien avec le serveur",
    retryNow: "Réessayer maintenant",
    offlineBanner:
      "Serveur hors ligne. Dernier contact à {time}. Nouvelle tentative automatique en cours.",
    offlineBannerNoContact: "Serveur hors ligne. Nouvelle tentative automatique en cours.",
    reconnectFailed: "Reconnexion échouée {n} fois.",
    sessionExpiredNotice: "Ta session a expiré.",
    sessionEndedNotice: "Ta session s'est terminée.",
    askPassword: "Rentre ton mot de passe pour reprendre.",
    reconnectAction: "Me reconnecter",
    notLoadedYet: "Pas encore chargé, sera disponible quand le serveur reviendra.",
    notLoadedSession: "Pas encore chargé, sera disponible une fois ta session rétablie.",
    revokedTitle: "Accès révoqué sur {name}",
    revokedNotice:
      "Ton compte n'est plus accessible sur ce serveur : il a pu être supprimé ou désactivé, ou son mot de passe a changé.",
    revokedHint:
      "Demande à l'administrateur du serveur de rétablir ton compte, ou connecte-toi avec un autre compte.",
    useAnotherAccount: "Utiliser un autre compte",
    staleHelp: "Les données affichées proviennent de la dernière connexion et ne sont pas à jour.",
    seenSeconds: "Vu il y a {n} s",
    seenMinutes: "Vu il y a {n} min",
    seenHours: "Vu il y a {n} h",
    seenDays: "Vu il y a {n} j",
    neverSeen: "Jamais vu",
    fingerprintBanner:
      "L'identité de ce serveur a changé. La connexion est suspendue tant que tu n'as pas tranché.",
    seeAlert: "Voir l'alerte",
    agentTooOld:
      "Les versions du client et de l'agent ne sont pas compatibles. Mets à jour l'agent.",
    agentTooOldReadonly:
      "Les versions du client et de l'agent ne sont pas compatibles. Demande à un administrateur de mettre à jour l'agent.",
    agentTooOldRoleUnknown:
      "Les versions du client et de l'agent ne sont pas compatibles. Mets Hearth à jour sur ce PC, ou demande à un administrateur de mettre à jour l'agent.",
    clientTooOld:
      "Les versions du client et de l'agent ne sont pas compatibles. Mets à jour le client.",
    updateClient: "Mettre à jour le client",
    checkClient: "Chercher une mise à jour du client",
  },
  needs: {
    reconnecting: "Indisponible pendant la reconnexion au serveur.",
    offline: "Indisponible tant que le serveur est hors ligne.",
    sessionExpired: "Indisponible : ta session a expiré.",
    accessRevoked: "Indisponible : ton compte n'est plus accessible.",
    role: "Réservé aux administrateurs.",
    noServer: "Indisponible : aucun serveur sélectionné.",
  },
  operation: {
    done: "Fait pendant la coupure.",
    notExecuted: "Non exécuté. Tu peux relancer.",
    unknown: "Résultat inconnu. Vérifie l'état du serveur.",
    unknownNow: "Le résultat de cette action n'est pas connu.",
    unknownHint: "Vérifie l'état du serveur, puis relance l'action si besoin.",
    withServer: "{server} : {message}",
  },
  server: {
    avatarLabel: "{name}, {state}",
    avatarLabelMarked: "{name}, {state}, {mark}",
    roleReadonly: "Lecture seule",
    roleAdmin: "Administrateur",
  },
  toast: {
    region: "Notifications",
    close: "Fermer la notification",
    repeated: "{n} fois",
    uiError: "Un problème est survenu dans l'interface. Il a été noté dans le journal.",
  },
  field: {
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },
  errorBoundary: {
    title: "Cette page a rencontré un problème",
    text: "Le reste de l'application fonctionne toujours. Tu peux réessayer.",
    retry: "Réessayer",
  },
  pages: {
    dashboard: "Tableau de bord",
    services: "Services",
    addGameServer: "Ajouter un serveur de jeu",
    deployService: "Installer un programme de votre choix",
    catalogue: "Catalogue",
    ficheDetail: "Fiche d'un jeu",
    installFiche: "Installer un serveur de jeu",
    existingServerHelp: "J'ai déjà un serveur de jeu",
    accounts: "Comptes",
    audit: "Journal d'activité",
    security: "Sécurité",
    addAccount: "Ajouter un compte",
    export: "Exporter",
    soonTitle: "Bientôt disponible",
    soonText: "Cette partie de Hearth arrive bientôt.",
  },
  welcome: {
    title: "Bienvenue dans Hearth",
    text: "Ajoute ton premier serveur pour commencer.",
    addServer: "Relier un serveur",
  },
  bridge: {
    loadFailed: "Hearth n'arrive pas à lire la liste de tes serveurs.",
    subscribeFailed:
      "Hearth n'arrive pas à suivre l'état de tes serveurs. Nouvelle tentative en cours.",
    operationsLost:
      "{server} : le suivi de certaines actions a été perdu. Vérifie l'état du serveur avant de relancer.",
  },
  connect: {
    booksTitle: "Mes serveurs",
    empty: "Aucun serveur enregistré",
    emptyText: "Reliez un serveur pour le surveiller depuis ce PC.",
    add: "Relier un serveur",
    stepsLabel: "Étapes pour relier un serveur",
    stepAddress: "Où est le serveur",
    stepFingerprint: "Vérifier que c'est bien lui",
    stepLogin: "Se connecter",
    stepDone: "terminée",
    stepCurrent: "en cours",
    addTitle: "Relier un serveur à ce PC",
    intro:
      "Un serveur, c'est un ordinateur de chez vous sur lequel l'agent Hearth est installé. Indiquez où le trouver sur votre réseau : rien n'est enregistré avant que la connexion ait réussi.",
    name: "Comment voulez-vous l'appeler ?",
    nameHelp: "Ce nom ne sert qu'à vous, dans la barre de gauche.",
    // FIX:01M4EPX99456BPK54R5JHE4JPA : exemples neutres, rien de la machine de Voiky.
    namePlaceholder: "ex. salon",
    host: "Adresse du serveur sur votre réseau",
    hostHelp:
      "Elle s'affiche à la fin de l'installation de l'agent. Vous pouvez aussi la lire dans l'interface de votre box, dans la liste des appareils connectés.",
    hostPlaceholder: "ex. 192.168.1.10 ou serveur.local",
    port: "Port",
    portHelp: "Gardez 7341 sauf si vous l'avez changé.",
    portPlaceholder: "ex. 7341",
    color: "Couleur du serveur dans la barre de gauche",
    colorOption: "Couleur {n}",
    next: "Suivant",
    previous: "Précédent",
    cancel: "Annuler",
    checking: "Vérification en cours…",
    verifyTitle: "Vérifiez que c'est bien lui",
    fingerprintLabel: "Empreinte du serveur :",
    fingerprintHelp:
      "Comparez cette empreinte avec celle affichée à la fin de l'installation de l'agent.",
    fingerprintWhere:
      "Pour la relire plus tard, lancez « sudo hearth-agent fingerprint » sur le serveur.",
    fingerprintRefuseHelp:
      "Refuser annule l'ajout : rien n'est enregistré. « Précédent » vous ramène à l'adresse pour la corriger.",
    confirmFingerprint: "Confirmer",
    refuseFingerprint: "Refuser",
    loginTitle: "Connectez-vous",
    loginHelp: "Saisissez l'identifiant et le mot de passe créés sur le serveur.",
    username: "Identifiant",
    password: "Mot de passe",
    remember: "Se souvenir de moi sur ce PC",
    login: "Se connecter",
    connecting: "Connexion en cours…",
    connectedTo: "Connecté à {name}.",
    open: "Ouvrir",
    existing: "Ce serveur est déjà enregistré. Ouvrir l'entrée existante ?",
    openExisting: "Ouvrir",
    edit: "Modifier",
    remove: "Supprimer",
    disconnect: "Se déconnecter",
    forget: "Oublier mes identifiants",
    forgotten: "Identifiants oubliés pour {name}.",
    editTitle: "Modifier le serveur",
    save: "Enregistrer",
    moved: "Vous avez changé l'adresse : l'identité du serveur doit être vérifiée de nouveau.",
    removeTitle: "Supprimer {name} ?",
    removeText: "Ses identifiants mémorisés seront aussi supprimés.",
    removeConfirm: "Supprimer",
    removeCancel: "Annuler",
    rememberedBadge: "Identifiants mémorisés",
    reconnectTitle: "Connectez-vous à {name}",
    asideTitle: "Ce qui va suivre",
    asideSecond:
      "2. Vérifier que c'est bien lui. Hearth vous montrera l'empreinte du serveur, une suite de lettres et de chiffres. Comparez-la avec celle affichée à la fin de l'installation de l'agent. Si elles diffèrent, refusez : rien ne sera enregistré.",
    asideThird:
      "3. Se connecter. Avec l'identifiant et le mot de passe créés sur le serveur. Vous pourrez demander à ce PC de s'en souvenir.",
    installAsk: "Vous n'avez pas encore installé l'agent Hearth sur un ordinateur ?",
    installLink: "Voir comment l'installer",
    readonlyInfo:
      "Ce compte a accès en lecture seule. Les actions d'administration sont désactivées.",
  },
  validation: {
    nameRequired: "Indiquez un nom pour ce serveur.",
    nameTaken: "Un serveur porte déjà ce nom",
    hostRequired: "Indiquez l'adresse du serveur.",
    hostInvalid: "Cette adresse n'est pas valide",
    // FIX:01M4E48MY42041VB11FJFSG0XW ; ⁠ (liant de mots) : la plage ne se coupe pas en fin de ligne.
    portInvalid: "Port invalide. Plage admise : 1–⁠65535",
    usernameRequired: "Indiquez votre identifiant.",
    passwordRequired: "Saisissez votre mot de passe.",
  },
  failure: {
    unreachable: "Cette adresse n'est pas joignable. Vérifie l'adresse et essaie de nouveau.",
    notAgent: "Cette adresse ne répond pas comme un agent Hearth. Vérifie l'adresse.",
    invalidCredentials: "Identifiant ou mot de passe incorrect.",
    tooManyAttempts: "Trop de tentatives. Attends {n} s avant de réessayer.",
    agentTooOld:
      "Les versions du client et de l'agent ne sont pas compatibles. Mets à jour l'agent.",
    clientTooOld:
      "Les versions du client et de l'agent ne sont pas compatibles. Mets à jour le client.",
    storage: "Hearth n'a pas pu écrire sur ce PC. Réessaie.",
    vault: "Le coffre de Windows n'est pas accessible. Réessaie.",
    trackingUnavailable:
      "L'action n'a pas été lancée : Hearth n'a pas pu en garder la trace sur ce PC. Réessaie.",
    trackingSlow:
      "L'action n'a pas été lancée : le disque de ce PC est trop lent pour en garder la trace. Réessaie dans un instant.",
    notConnected: "Indisponible tant que le lien avec le serveur n'est pas établi.",
    unknownServer: "Ce serveur n'est plus dans ta liste.",
    forbidden: "Ton compte n'a pas le droit de faire cela.",
    deviceChallengeUnavailable:
      "Le serveur ne donne pas, pour l'instant, de quoi reconnaître ce PC. Rien n'a été envoyé. Réessaie dans un instant.",
    generic: "Une erreur est survenue. Réessaie.",
  },
  fingerprintAlert: {
    title: "Identité du serveur changée",
    text: "L'identité de ce serveur a changé. Cela peut signifier que l'agent a été réinstallé ou que la machine a changé. Compare avec l'empreinte du serveur et accepte le changement ou refuse la connexion.",
    stored: "Empreinte mémorisée",
    received: "Empreinte reçue",
    refuse: "Ne pas se connecter",
    accept: "Accepter la nouvelle empreinte",
  },
  dash: {
    unavailable: "Non disponible",
    notOnMachine: "Non disponible sur cette machine",
    noProbes:
      "Sondes non disponibles sur cette machine. Ce matériel n'expose pas sa température au système.",
    loading: "Chargement des mesures",
    loadingSlow: "Mesures en cours de chargement…",
    retryLoading: "Réessayer",
    noGpu:
      "Aucune carte graphique mesurable sur cette machine. Le matériel n'en expose pas, ou son pilote ne rend pas de mesure.",
    waitingTitle: "Aucune mesure pour l'instant",
    waitingText: "Le tableau de bord s'affichera dès que le serveur sera joignable.",
    readFailed: "Les mesures de ce serveur ne peuvent pas être lues pour le moment.",
    windowLabel: "Durée des courbes",
    window1m: "1 min",
    window5m: "5 min",
    window1h: "1 h",
    coveredSince: "Depuis {duration}",
    span1m: "Dernière minute",
    span5m: "5 dernières minutes",
    span1h: "Dernière heure",
    scaleTo: "0 à {max}",
    chartSummary: "Dernière valeur {last}, minimum {min}, maximum {max}, sur {span}",
    chartKeys: "Flèches pour parcourir les valeurs",
    chartSummaryNamed: "{name} : dernière valeur {last}, minimum {min}, maximum {max}",
    onSpan: "sur {span}",
    legendDisk: "Courbe : disque le plus plein (%)",
    legendTemp: "Courbe : sonde la plus chaude (°C)",
    levelAttention: "Attention",
    levelCritical: "Critique",
    machine: "Machine",
    name: "Nom",
    system: "Système",
    processor: "Processeur",
    memory: "Mémoire",
    disks: "Disques",
    cores: "{n} cœurs",
    coresLabel: "Charge par cœur",
    cpuGlobal: "Charge globale",
    core: "Cœur {n}",
    memoryUsage: "Utilisée / Totale",
    diskUsage: "Utilisé / Total",
    diskFree: "Libre : {size}",
    diskSystem: "Disque système",
    probeProcessor: "Processeur",
    probeSsd: "Disque SSD",
    gpu: "Carte graphique",
    gpuLoad: "Charge",
    gpuMemory: "Mémoire vidéo",
    gpuTemp: "Température",
    network: "Réseau",
    netUp: "Montant",
    netDown: "Descendant",
    temperatures: "Températures",
    uptime: "Durée de fonctionnement",
    chartCpu: "Charge du processeur",
    chartMemory: "Mémoire utilisée",
    chartDisk: "Occupation du disque le plus plein",
    chartGpu: "Charge de la carte graphique",
    chartNet: "Débit réseau",
    chartTemp: "Température la plus haute",
    gaugeLabel: "{name} : {value}",
    unitPercent: "{n} %",
    unitGb: "{n} Go",
    unitTb: "{n} To",
    usage: "{used} / {total}",
    rateGb: "{n} Go/s",
    rateMb: "{n} Mo/s",
    rateKb: "{n} Ko/s",
    rateB: "{n} o/s",
    unitCelsius: "{n} °C",
    unitGhz: "{n} GHz",
    unitMhz: "{n} MHz",
    uptimeDays: "{d} j {h} h {m} min",
    uptimeHours: "{h} h {m} min",
    uptimeMinutes: "{m} min",
    coveredSeconds: "{n} s",
    systemLine: "{name} {version}",
    coreFirst: "Cœur 1",
    coreLast: "Cœur {n}",
    coresSummary: "{label} : {values}",
    chartWithValue: "{label} : {value}",
  },
  audit: {
    tableLabel: "Journal d'activité",
    filtersTitle: "Filtres",
    search: "Rechercher",
    searchPlaceholder: "Adresse IP, compte, action…",
    account: "Compte",
    kind: "Type d'action",
    outcome: "Résultat",
    period: "Période",
    periodAll: "Tout l'historique",
    periodToday: "Aujourd'hui",
    periodWeek: "7 derniers jours",
    periodMonth: "30 derniers jours",
    periodCustom: "Personnalisée",
    from: "Du",
    to: "Au",
    anySelection: "Tous",
    selectionCount: "{n} choisis",
    clear: "Effacer les filtres",
    clearShort: "Effacer",
    colWhen: "Date et heure",
    colAccount: "Compte",
    colOrigin: "Origine",
    colAction: "Action",
    colTarget: "Cible",
    colOutcome: "Résultat",
    colReason: "Raison",
    emptyAll: "Aucune activité enregistrée pour l'instant",
    emptyFiltered: "Aucun événement ne correspond",
    retention: "Journal conservé pendant 90 jours ou 50 000 entrées",
    kindLoginOk: "Connexion réussie",
    kindLoginDenied: "Connexion refusée",
    kindAccounts: "Gestion des comptes",
    kindUpdate: "Mise à jour de l'agent",
    kindDenied: "Action refusée",
    kindServices: "Gestion des services",
    kindServicesRights: "Droits sur les services",
    outcomeOk: "Réussi",
    outcomeDenied: "Refusé",
    outcomeFailed: "Échoué",
    outcomeUnknown: "Inconnu",
    originCli: "ligne de commande du serveur",
    originAssistant: "assistant",
    countOne: "1 événement",
    count: "{n} événements",
    countMore: "{n} événements affichés, d'autres plus bas",
    loadFailed: "Impossible de charger le journal",
    moreFailed: "Impossible de charger les entrées plus anciennes",
    notApplied: "Ta recherche n'est pas appliquée. {reason}",
    newEntriesUnknown: "Nouvelles entrées",
    resetFailed: "Impossible de réinitialiser les filtres",
    exportFailed: "Impossible de générer l'export",
    exportDone: "Export terminé",
    exportTruncated:
      "Le fichier contient seulement les 10 000 entrées les plus récentes du résultat.",
    linkBack: "Lien rétabli, données à jour",
    periodReversed: "La fin de la période doit suivre le début",
    periodTooOld: "La date dépasse l'historique conservé (90 jours)",
    periodIncomplete: "Cette date n'est pas valide",
    newEntriesOne: "1 nouvelle entrée",
    newEntries: "{n} nouvelles entrées",
    newEntriesMore: "{n} nouvelles entrées ou plus",
    burst: "{n} tentatives refusées en {m} min",
    burstExpand: "Déployer : {summary}",
    burstCollapse: "Replier : {summary}",
    burstFrom: "depuis {addr}",
    details: "Détail de l'entrée",
    detailTechnical: "Détails techniques",
    detailSource: "Date source (UTC)",
    detailId: "Numéro",
    windowFull:
      "Seules les {n} entrées les plus récentes sont affichées. Affine les filtres ou exporte le résultat.",
    loading: "Chargement du journal",
    loadingMore: "Chargement des entrées plus anciennes",
    none: "aucun",
    revoked: "Accès révoqué",
  },
  updates: {
    available: "Nouvelle version disponible",
    availableVersion: "Nouvelle version disponible : {version}",
    banner: "Mise à jour de Hearth",
    notes: "Notes de version",
    notesVersion: "Version {version}",
    notesEmpty: "Aucune note pour cette version.",
    updateNow: "Mettre à jour maintenant",
    later: "Plus tard",
    downloading: "Téléchargement en cours…",
    downloadingPercent: "Téléchargement : {percent} %",
    installing: "Installation en cours… Redémarrage du client…",
    interrupted: "Téléchargement interrompu. La version en cours reste utilisable.",
    corrupted: "Mise à jour corrompue. Refusée. La version en cours reste utilisable.",
    failed: "La mise à jour n'a pas abouti. La version en cours reste utilisable.",
    sectionTitle: "Mises à jour",
    upToDate: "Hearth est à jour sur ce PC.",
    lastCheck: "Dernière vérification : {when}",
    neverChecked: "Aucune vérification réussie pour l'instant.",
    checkNow: "Vérifier maintenant",
    checking: "Vérification en cours…",
    checkHelp: "Hearth vérifie au lancement, puis une fois par jour au plus.",
    agoNow: "à l'instant",
    agoMinute: "il y a 1 minute",
    agoMinutes: "il y a {n} minutes",
    agoHour: "il y a 1 heure",
    agoHours: "il y a {n} heures",
    agoDay: "il y a 1 jour",
    agoDays: "il y a {n} jours",
  },
  agentUpdate: {
    cardTitle: "État du serveur : {name}",
    versions: "Version installée sur ce serveur : {agent}.",
    versionsAvailable:
      "Version installée sur ce serveur : {agent}. La version {available} est disponible.",
    tag: "Mise à jour disponible",
    runningLost: "Le serveur ne répond plus. L'état de la mise à jour sera relu à son retour.",
    upToDate: "Hearth est à jour sur ce serveur.",
    unavailable: "Indisponible tant que le serveur n'est pas connecté.",
    readFailed: "Impossible de lire l'état de la mise à jour de l'agent.",
    button: "Mettre à jour l'agent",
    readOnlyHint: "Seul un administrateur peut mettre à jour l'agent",
    roleUnknownHint:
      "Ce client ne reconnaît pas ton rôle sur ce serveur. Mets Hearth à jour sur ce PC.",
    confirmTitle: "Mettre à jour l'agent ?",
    confirmMessage: "Cette opération redémarrera l'agent brièvement.",
    confirmYes: "Oui, mettre à jour",
    managed:
      "Cette installation est gérée par le système : l'agent ne se met pas à jour à distance. Mets-le à jour par la configuration du système.",
    progress: "Mise à jour de l'agent en cours.",
    announce: "Mise à jour de l'agent en cours. Étape : {step}.",
    cutAnnounce: "Le lien avec le serveur sera coupé brièvement pendant le redémarrage.",
    stepsLabel: "Étapes de la mise à jour de l'agent",
    stepDownload: "Téléchargement…",
    stepDownloadPercent: "Téléchargement : {percent} %",
    stepVerify: "Vérification…",
    stepInstall: "Installation…",
    stepRestart: "Redémarrage…",
    stepCheck: "Contrôle…",
    stepDownloadDone: "Téléchargement",
    stepVerifyDone: "Vérification",
    stepInstallDone: "Installation",
    stepRestartDone: "Redémarrage",
    stepCheckDone: "Contrôle",
    stepDone: "faite",
    stepNow: "en cours",
    stepLater: "à venir",
    resultSucceeded: "Mise à jour de l'agent réussie. L'agent est en version {version}.",
    resultSucceededNoVersion: "Mise à jour de l'agent réussie.",
    resultNoAnswer:
      "Mise à jour de l'agent annulée. Le nouvel agent n'a pas répondu. Retour à la version précédente.",
    resultIdentityChanged:
      "Mise à jour de l'agent annulée. Le nouvel agent n'avait pas la même identité. Retour à la version précédente.",
    resultRolledBack: "Mise à jour de l'agent annulée. Retour à la version précédente.",
    resultUnreachable:
      "Le serveur n'a pas accès à Internet pour télécharger la mise à jour de l'agent.",
    resultDownloadFailed:
      "Le téléchargement de la mise à jour de l'agent a échoué. L'agent n'a pas changé.",
    resultBadChecksum:
      "Le fichier de mise à jour de l'agent est corrompu (somme incorrecte). Refusé : l'agent n'a pas changé.",
    resultBadSignature:
      "La signature de la mise à jour de l'agent est refusée. Rien n'a été modifié.",
    resultBadBinary:
      "Le fichier de mise à jour n'est pas un agent utilisable sur ce serveur. L'agent n'a pas changé.",
    resultNotInstalled:
      "La mise à jour de l'agent n'a pas pu être installée sur le serveur. L'agent n'a pas changé.",
    resultInterrupted:
      "La mise à jour de l'agent a été interrompue. Vérifie la version de l'agent.",
    resultRollbackFailed:
      "La mise à jour de l'agent n'a pas pu être menée à bout, et le retour à la version précédente n'est pas confirmé. Vérifie l'agent sur le serveur (guide « Mettre à jour l'agent »).",
    resultFailed: "La mise à jour de l'agent n'a pas abouti.",
    resultUnknown:
      "La mise à jour de l'agent s'est terminée, mais ce client ne sait pas dire comment. Vérifie la version de l'agent.",
    dismiss: "Compris",
    historySucceeded: "Dernière mise à jour de l'agent : réussie ({when}).",
    historyUnknown: "Dernière mise à jour de l'agent : issue inconnue de ce client ({when}).",
    historyRolledBack:
      "Dernière mise à jour de l'agent : annulée, retour à la version précédente ({when}).",
    historyFailed: "Dernière mise à jour de l'agent : échouée ({when}).",
    refusedInProgress: "Une mise à jour de l'agent est déjà en cours. Réessaye plus tard.",
    refusedBadSignature:
      "La signature de la mise à jour est refusée. Rien n'a été téléchargé ni modifié.",
    refusedInvalidTarget: "Le serveur a refusé cette mise à jour. L'agent n'a pas changé.",
    refusedNoTarget:
      "Aucune version de l'agent n'est connue. Vérifie les mises à jour dans les réglages.",
    refusedTargetChanged: "La version proposée a changé. Relis l'état, puis confirme de nouveau.",
    refusedNotNewer: "L'agent est déjà à jour.",
    refusedOther: "La mise à jour de l'agent a été refusée.",
    forbidden: "Seul un administrateur peut mettre à jour l'agent",
    unknownResult:
      "Le lien est tombé avant la réponse du serveur : on ne sait pas si la mise à jour a démarré. Rien n'est relancé.",
    toastDone: "{server} : {message}",
  },
  settings: {
    title: "Réglages",
    sectionGeneral: "Général",
    launchAtStartup: "Lancer Hearth au démarrage de Windows",
    launchAtStartupHelp: "Hearth s'ouvrira dans la zone de notification au démarrage de Windows.",
    toggleUnavailable: "Disponible dès que tes réglages sont lus.",
    sectionClient: "Client",
    sectionAccount: "Mon compte",
    agentExplain: "L'agent est le programme Hearth installé sur ton serveur.",
    connectedAs: "Connecté en tant que {username}",
    lastAccount: "Dernier compte utilisé : {username}",
    notifyOnLinkChange: "Notifier quand un serveur devient hors ligne ou revient",
    notifyOnLinkChangeHelp: "Une notification Windows au plus par minute et par serveur.",
    remoteGameImages: "Images des jeux depuis Steam",
    remoteGameImagesHelp:
      "Pour afficher l'image d'un jeu présent sur Steam, Hearth la demande au serveur d'images de Steam (Valve). Ce serveur voit l'adresse internet de ce PC et l'identifiant du jeu demandé, rien d'autre : ni compte, ni cookie, ni nom de serveur. Les images sont gardées sur ce PC pour ne pas être redemandées. Désactivez ce réglage pour ne plus jamais contacter Steam : un visuel neutre s'affiche à la place.",
    notifyOnSecurityAlert: "Alertes de sécurité",
    notifyOnSecurityAlertHelp:
      "Une notification Windows quand une attaque probable vise ton identifiant, et quand le mode attaque s'arrête tout seul.",
    logs: "Journaux",
    logsHelp: "Les journaux aident à comprendre un problème.",
    openLogs: "Ouvrir le dossier des journaux",
    version: "Version",
    versionUnavailable: "indisponible",
    loadError: "Impossible de lire tes réglages.",
    saveError: "Impossible de changer ce réglage. Réessaie.",
  },
  // Le moteur de conteneurs (HRT-62). Textes des specs `moteur-de-conteneurs`, mot pour mot. Les commandes
  // et textes de configuration d'aide sont du texte à recopier (BR-ENGINE-017) : aucun secret, aucune donnée
  // propre à un compte Hearth ; Hearth ne les exécute jamais.
  engine: {
    title: "Moteur de conteneurs",
    checking: "Vérification du moteur…",
    ready: "Prêt",
    nameVersion: "{name} {version}",
    announce: "Moteur de conteneurs : {state}",
    counters: {
      label: "Services par état",
      running: "{n} en marche",
      stopped: "{n} arrêtés",
      stoppedOne: "{n} arrêté",
      error: "{n} en erreur",
      transition: "{n} en transition",
      other: "{n} autres",
      otherOne: "{n} autre",
    },
    state: {
      ready: "Prêt",
      stopped: "Moteur arrêté",
      accessDenied: "Accès refusé à l'agent",
      unresponsive: "Ne répond pas",
      absent: "Aucun moteur de conteneurs détecté",
      unsupportedEngine: "Moteur non pris en charge pour l'instant",
      unsupportedVersion: "Version non prise en charge",
      disabled: "Pilotage des services désactivé sur ce serveur",
      unknown: "État non reconnu",
    },
    stoppedText:
      "Le moteur de conteneurs est installé mais arrêté. S'il vient de démarrer, attendez quelques secondes.",
    deniedText:
      "Le moteur tourne, mais l'agent Hearth n'a pas le droit de l'utiliser. L'agent tourne sous le compte « {account} » : ce compte doit être autorisé à se servir du moteur.",
    // Hors spec (HRT-74 S7) : le nom annoncé par l'agent n'est pas un nom de compte valide, il n'est jamais affiché.
    deniedTextUnnamed:
      "Le moteur tourne, mais l'agent Hearth n'a pas le droit de l'utiliser. L'agent tourne sous un compte que Hearth ne peut pas nommer : ce compte doit être autorisé à se servir du moteur.",
    deniedAdminTextUnnamed:
      "Le moteur tourne, mais l'agent Hearth n'a pas le droit de l'utiliser. L'agent tourne sous un compte qui a déjà tous les droits du serveur : ce refus vient d'un réglage de sécurité du serveur ou du moteur, que Hearth ne peut pas corriger. Vérifiez la configuration de sécurité du moteur sur le serveur.",
    deniedWarning:
      "Autoriser ce compte à se servir du moteur lui donne, en pratique, les mêmes pouvoirs que l'administrateur du serveur.",
    deniedAdminText:
      "Le moteur tourne, mais l'agent Hearth n'a pas le droit de l'utiliser. L'agent tourne sous le compte « {account} », qui a déjà tous les droits du serveur : ce refus vient d'un réglage de sécurité du serveur ou du moteur, que Hearth ne peut pas corriger. Vérifiez la configuration de sécurité du moteur sur le serveur.",
    unknownText:
      "Hearth ne reconnaît pas l'état du moteur annoncé par ce serveur. Vérifiez à nouveau. Si cela dure, l'agent du serveur est peut-être plus récent que Hearth sur votre poste.",
    unresponsiveText: "Le moteur de conteneurs ne répond pas.",
    lastKnown: "Dernier état connu : {state}, vu il y a {age}.",
    absentText:
      "Aucun moteur de conteneurs détecté. Ce serveur ne peut pas encore faire tourner de services.",
    distribution: "Distribution détectée : {distribution}",
    unknownDistribution:
      "Hearth ne reconnaît pas la distribution de ce serveur. Suivez la documentation officielle de Docker pour votre système.",
    declarative:
      "Ce serveur est configuré de façon déclarative : le moteur s'ajoute dans sa configuration, pas avec une commande. Ajoutez le texte ci-dessous à la configuration du serveur, puis appliquez-la.",
    unsupportedEngineText:
      "Moteur non pris en charge pour l'instant : {engine}. Hearth fonctionne avec Docker.",
    unsupportedVersionText:
      "La version {version} du moteur est trop ancienne. Hearth a besoin de la version {minimum} ou d'une version plus récente.",
    disabledText:
      "Le pilotage des services est désactivé sur ce serveur. Un administrateur du serveur peut le réactiver dans la configuration de l'agent Hearth.",
    oldAgent: "Ce serveur doit être mis à jour pour gérer les services (agent {version}).",
    oldAgentLink: "Voir la mise à jour de l'agent",
    readOnlyNote: "Demandez à un administrateur de ce serveur de régler cela.",
    docsLink: "Documentation officielle de Docker",
    recheck: "Vérifier à nouveau",
    rechecking: "Vérification du moteur…",
    helpInstall: "Installer le moteur sur votre serveur",
    helpStart: "Démarrer le moteur sur votre serveur",
    helpConfig: "Ajouter le moteur à la configuration de votre serveur",
    helpAccess: "Autoriser l'agent à utiliser le moteur",
    runHere: "À lancer sur le serveur, pas dans Hearth",
    addHere: "À ajouter sur le serveur, pas dans Hearth",
    commandLabel: "Commande à lancer sur le serveur",
    textLabel: "Texte à ajouter à la configuration du serveur",
    copyCommand: "Copier la commande",
    copyText: "Copier le texte",
    copied: "Copié",
    copyFailedCommand: "Impossible de copier. Sélectionnez la commande et copiez-la à la main.",
    copyFailedText: "Impossible de copier. Sélectionnez le texte et copiez-le à la main.",
    // Aide par famille de distribution, choisie d'après `host.os_id` et `host.os_like` (conception technique,
    // section 8). `{account}` : le compte sous lequel l'agent tourne.
    help: {
      debianInstall: "sudo apt-get install -y docker.io && sudo systemctl enable --now docker",
      fedoraInstall: "sudo dnf install -y moby-engine && sudo systemctl enable --now docker",
      archInstall: "sudo pacman -S docker && sudo systemctl enable --now docker.service",
      start: "sudo systemctl enable --now docker",
      access: "sudo usermod -aG docker {account}",
      nixosConfig: "virtualisation.docker.enable = true;",
      nixosAccess: 'users.users.{account}.extraGroups = [ "docker" ];',
      // Hors spec : le nom reçu n'est pas un nom de compte valide, la commande porte cet emplacement.
      accountPlaceholder: "<compte-de-l-agent>",
      accountPlaceholderNote:
        "Le nom du compte annoncé par le serveur n'est pas valide : remplace {placeholder} par le nom du compte de l'agent.",
    },
  },
  // La liste des services (HRT-62). Textes de la spec `voir-les-services`, mot pour mot.
  services: {
    title: "Services",
    listLabel: "Liste des services",
    colName: "Nom",
    colImage: "Image",
    colState: "État",
    colPorts: "Ports",
    external: "Créé hors de Hearth",
    managed: "Géré par le système ({unit})",
    compose: "Pile Compose {project}",
    noPort: "Aucun port",
    // Texte de la spec « voir-les-services » (détail), repris tel quel pour la cellule d'un service sur le réseau du serveur.
    hostNetwork: "Utilise directement le réseau du serveur : aucun port individuel.",
    portMore: "+{n}",
    portLabel: "{host} vers {container} ({protocol})",
    portLabelBare: "{host} vers {container}",
    unnamedImage: "image sans nom {id}",
    state: {
      running: "En marche",
      stopped: "Arrêté",
      starting: "Démarrage",
      stopping: "Arrêt en cours",
      error: "En erreur",
      restartLoop: "Redémarre en boucle",
      paused: "En pause",
      deploying: "Déploiement en cours",
      updating: "Modification en cours",
      unknown: "État non reconnu",
    },
    sinceRunning: "depuis {duration}",
    stoppedAgo: "Arrêté il y a {age}",
    neverStarted: "Jamais démarré",
    errorAgo: "il y a {age} · code {code}",
    errorAgoNoCode: "il y a {age}",
    loopCode: "code {code}",
    loopBand: "A redémarré {n} fois en 10 min. Dernier code de sortie : {code}",
    loopBandNoCode: "A redémarré {n} fois en 10 min.",
    agoSeconds: "{n} s",
    agoMinutes: "{n} min",
    agoHours: "{n} h",
    agoDays: "{n} j",
    empty: "Aucun service pour l'instant",
    loading: "Lecture des services…",
    readFailed: "Impossible de lire les services pour le moment.",
    staleList: "Liste du moteur d'il y a {age}",
    portsAlsoOmitted: "et {n} autres non listés",
    portsOnlyOmitted: "{n} non listés",
    // Hors spec : la fenêtre qui liste tous les ports d'un service (le détail du service n'existe pas encore).
    portsDialogTitle: "Ports de {name}",
    portsOpen: "+{n}, voir tous les ports",
    rowOnePort: "1 port",
    rowPorts: "{n} ports",
    // Textes écrits pour ce ticket, absents des specs : à valider avec Voiky.
    waitingTitle: "Aucune information pour l'instant",
    waitingText: "La liste des services s'affichera dès que le serveur sera joignable.",
    // Textes écrits pour HRT-63 / HRT-137, absents des specs : à valider avec Voiky.
    adopted: "Adopté",
    externalHelp: "Lancé en dehors de Hearth. Hearth le suit mais ne l'a pas créé.",
    otherHelp: "Services en pause, ou dans un état que Hearth ne sait pas nommer.",
    emptyText: "Hearth affiche ici les services qu'il a créés ou que vous lui avez confiés.",
    openRow: "Ouvrir le détail de {name}",
  },
  // Le détail d'un service (HRT-63, BR-SVC-007 à 009, 016, 023, 027, 028). Textes de la spec `voir-les-services` et du
  // design du lot 1, mot pour mot ; les autres sont marqués « hors spec ».
  // Les mods d'un serveur Minecraft installé (HRT-261 à HRT-264, BR-MOD-020 à 033).
  mods: {
    tab: "Mods",
    loaderUnknown: "Moteur inconnu",
    unreadableName: "Fichier au nom illisible n° {rank}",
    and: "et",
    heading: "{installed} mods installés, {enabled} activés",
    headingOne: "1 mod installé, {enabled} activé",
    headingNone: "Aucun mod installé",
    subheadingNone: "Ce serveur n'a aucun mod.",
    sub: {
      compatible: "{n} compatibles avec {loader} et Minecraft {minecraft}",
      compatibleOne: "1 compatible avec {loader} et Minecraft {minecraft}",
      incompatible: "{n} pas compatibles",
      incompatibleOne: "{n} pas compatible",
      disabled: "{n} désactivés",
      disabledOne: "{n} désactivé",
      toComplete: "{n} à compléter",
      toCompleteOne: "{n} à compléter",
      unverified: "{n} non vérifiés",
      unverifiedOne: "{n} non vérifié",
      restart: "Les changements demandent un redémarrage du serveur.",
    },
    engine: { java: "Minecraft Java", version: "version {minecraft}" },
    versionLine: "Version de Minecraft du serveur : {minecraft} ({source}).",
    versionLineBare: "Version de Minecraft du serveur : {minecraft}.",
    versionUnknown:
      "Hearth ne connaît pas encore la version de Minecraft de ce serveur : démarrez-le une fois.",
    versionSource: {
      setting: "choisie pour ce serveur",
      log: "lue dans le journal du serveur",
      modrinth: "lue dans le pack Modrinth",
    },
    note: {
      latest:
        "Ce serveur prend la dernière version de Minecraft à chaque démarrage : elle peut changer au prochain démarrage et rendre des mods incompatibles.",
      modrinth:
        "Les mods du pack Modrinth reviennent à chaque démarrage : Hearth ne les retire pas.",
    },
    origin: {
      serverPack: "Pack d'origine",
      hearth: "Ajouté avec Hearth",
      modrinthPack: "Pack Modrinth",
      manual: "Ajouté à la main",
      unknown: "Origine inconnue",
    },
    legend: {
      serverPack: "installé par le pack choisi à l'installation.",
      hearth: "déposé depuis cet onglet.",
      modrinthPack: "remis par le pack à chaque démarrage.",
      manual: "posé sur le serveur hors de Hearth.",
    },
    verdict: {
      compatible: "Compatible",
      unverified: "Non vérifié",
      toComplete: "À compléter",
      incompatible: "Pas compatible",
      duplicate: "Installé deux fois",
      unrecognized: "Non reconnu",
    },
    state: { retired: "Retiré", disabled: "Désactivé" },
    sentence: {
      unverified: "Hearth ne sait pas si ce mod va avec la version de Minecraft de ce serveur.",
      unverifiedServer:
        "Hearth ne connaît pas encore la version de Minecraft de ce serveur : démarrez-le une fois.",
      toCompleteOne: "Ce mod a besoin du mod {name}, qui n'est pas installé.",
      toComplete: "Ce mod a besoin des mods {names}, qui ne sont pas installés.",
      incompatibleLoader: "Ce mod n'est pas compatible avec {loader}.",
      incompatibleMinecraft: "Ce mod n'est pas compatible avec Minecraft {minecraft}.",
      duplicate: "Le mod {name} est installé deux fois : le jeu refuse de démarrer.",
      unrecognized: "Hearth ne lit pas la fiche d'identité de ce fichier.",
    },
    banner: {
      duplicate:
        "Le mod {name} est installé deux fois et le serveur ne peut pas démarrer. Retirez ou désactivez l'un des deux fichiers.",
      incompatibleLoader:
        "{name} ne peut pas démarrer ici. Il n'est pas compatible avec {loader}. Désactivez-le ou retirez-le.",
      incompatibleMinecraft:
        "{name} ne peut pas démarrer ici. Il n'est pas compatible avec Minecraft {minecraft}. Désactivez-le ou retirez-le.",
      toCompleteOne:
        "{name} ne peut pas démarrer ici. Il a besoin du mod {needed}, qui n'est pas installé. Installez {needed} ou désactivez {name}.",
      toComplete:
        "{name} ne peut pas démarrer ici. Il a besoin des mods {needed}, qui ne sont pas installés. Installez-les ou désactivez {name}.",
      blocking: "{name} empêche le serveur de démarrer. Désactivez-le ou retirez-le.",
      more: "Et {n} autres mods dans le même cas.",
    },
    plugins: {
      title: "Ce serveur utilise des plugins, pas des mods",
      text: "Ce moteur charge des plugins. Hearth ne les gère pas pour l'instant : vous pouvez les déposer vous-même dans le dossier du serveur.",
    },
    noMods: {
      title: "Ce serveur n'a pas de mods",
      text: "Le jeu officiel ne charge aucun mod, et le moteur d'un serveur ne change pas après son installation. Pour jouer avec des mods, ajoutez un nouveau serveur Minecraft avec Fabric, Forge, NeoForge ou Quilt.",
    },
    noWay: {
      title: "Hearth ne gère pas les mods de ce serveur",
      text: "Ce jeu n'offre pas de voie pour ajouter des mods depuis Hearth.",
    },
    addServer: "Ajouter un serveur de jeu",
    add: "Ajouter des mods",
    reading: "Lecture des mods en cours",
    readingText: "{n} mods ne sont pas encore lus. La liste se complète toute seule.",
    readingTextOne: "1 mod n'est pas encore lu. La liste se complète toute seule.",
    truncated: "Le dossier compte plus de 1 024 fichiers : les suivants ne sont pas listés.",
    failed: "Hearth n'a pas pu lire les mods de ce serveur.",
    retry: "Réessayer",
    gone: "Ce service n'existe plus ou n'est pas un serveur de jeu créé par Hearth.",
    folderBlocked:
      "Le dossier des mods est un lien ou n'est pas un dossier : Hearth ne le lit pas.",
    table: {
      label: "Mods du serveur",
      mod: "Mod",
      version: "Version",
      loader: "Moteur",
      target: "Minecraft visé",
      state: "État",
      origin: "Origine",
      enabled: "Activé",
      action: "Action",
      retired: "Mods retirés",
    },
    targetUnknown: "Non indiquée",
    targetOther: "Autre version",
    retire: "Retirer",
    restore: "Remettre",
    undo: "Annuler",
    switchLabel: "{name} activé",
    reason: {
      unreadableName: "Le nom de ce fichier contient des caractères que Hearth ne manipule pas.",
      modrinth: "Ce mod fait partie du pack Modrinth : le serveur le remet à chaque démarrage.",
      alreadyActive: "Ce mod est déjà actif dans une autre version : désactivez-la d'abord.",
    },
    pending: {
      disable: "Sera désactivé au prochain redémarrage",
      enable: "Sera réactivé au prochain redémarrage",
      retire: "Sera mis de côté au prochain redémarrage",
      restore: "Sera remis au prochain redémarrage",
      add: "Sera ajouté au prochain redémarrage",
      replace: "Remplacera {file} au prochain redémarrage",
      replacedBy: "Sera remplacé par la version {version} au prochain redémarrage",
    },
    dependents: {
      one: "Le mod {name} a besoin de celui-ci.",
      many: "Les mods {names} ont besoin de celui-ci.",
    },
    bar: {
      one: "1 changement prêt",
      many: "{n} changements prêts",
      text: " : rien n'est fait tant que vous n'avez pas appliqué.",
      textNamed: " : {sentence}. Rien n'est fait tant que vous n'avez pas appliqué.",
      will: {
        add: "{name} sera ajouté",
        replace: "{name} sera remplacé par la version {to}",
        retire: "{name} sera mis de côté",
        restore: "{name} sera remis",
        disable: "{name} sera désactivé",
        enable: "{name} sera réactivé",
      },
      cancelAll: "Tout annuler",
      apply: "Vérifier et appliquer",
      unread: "Attendez la fin de la lecture des mods avant d'appliquer.",
    },
    help: "Désactiver laisse le fichier à sa place : le jeu ne le charge plus, vous le réactivez quand vous voulez. Retirer le met de côté dans « Mods retirés ». Les deux s'appliquent avec le redémarrage, comme un ajout.",
    warning:
      "Un mod est un programme écrit par quelqu'un d'autre. Il tourne avec les droits du serveur de jeu. Hearth lit la fiche d'identité de chaque mod et ne le vérifie pas plus loin.",
    deposit: {
      back: "Retour à la liste des mods",
      title: "Ajouter des mods",
      lead: "Choisissez les fichiers de mods que vous avez téléchargés. Hearth les contrôle avant de toucher au serveur : rien n'est écrit tant que vous n'avez pas appliqué.",
      zone: "Glissez vos fichiers .jar ici",
      zoneOr: "ou",
      choose: "Choisir des fichiers",
      only: "Seuls les fichiers .jar sont acceptés. Vous pouvez en déposer 8 à la fois au plus.",
      count: "{n} fichiers déposés",
      countOne: "1 fichier déposé",
      remove: "Retirer de la liste",
      waiting: "En attente de votre confirmation",
      sending: "Envoi en cours",
      sendingPercent: "Envoi en cours, {percent} %",
      sent: "Envoyé",
      notJar: "{name} n'est pas un fichier .jar : il n'a pas été ajouté.",
      tooMany: "Un lot compte 8 fichiers au plus : {name} n'a pas été ajouté.",
      unreadable: "Hearth n'a pas pu lire {name} : il n'a pas été ajouté.",
      needsGesture:
        "L'envoi de {names} est interrompu ou a échoué : reprenez-le depuis la carte Transferts, ou retirez le fichier de la liste.",
      check: "Contrôler les fichiers",
      checkNote: "Le contrôle commence quand tous les envois sont terminés.",
      checkFailed: "Le contrôle n'a pas pu se faire. Réessayez dans un instant.",
      depositGone:
        "Un des fichiers n'est plus dans la zone d'attente du serveur. Retirez-le de la liste et déposez-le de nouveau.",
      rowGone:
        "N'est plus dans la zone d'attente. Retirez-le de la liste, puis déposez-le de nouveau.",
      depositGoneNamed:
        "{names} n'est plus dans la zone d'attente du serveur. Retirez-le de la liste et déposez-le de nouveau.",
      depositGoneNamedMany:
        "{names} ne sont plus dans la zone d'attente du serveur. Retirez-les de la liste et déposez-les de nouveau.",
      send: "Envoyer les fichiers",
      sendTitle: "Envoyer les fichiers",
      sendSubmit: "Envoyer",
      sendLater: "Plus tard",
      sendHelp:
        "Hearth envoie {n} fichier(s) dans la zone d'attente du serveur. Rien n'est écrit dans les mods avant que vous appliquiez.",
    },
    checkTitle: {
      lead: "Contrôle terminé : {parts}",
      ready: "{n} fichiers prêts",
      readyOne: "1 fichier prêt",
      review: "{n} fichiers à revoir",
      reviewOne: "1 fichier à revoir",
    },
    check: {
      lead: "Hearth a comparé chaque mod au moteur de votre serveur ({loader}) et à sa version de Minecraft ({minecraft}). Rien n'a encore été modifié.",
      replace: "Remplacer {old} {oldVersion} par la version {newVersion}",
      depositMissing: "Déposer le mod {names}",
      drop: "Retirer de la liste",
      more: "Déposer d'autres fichiers",
      continue: "Continuer avec {n} fichiers",
      continueOne: "Continuer avec 1 fichier",
      retiredVersion:
        "Une autre version de ce mod ({version}) est dans « Mods retirés ». Elle y reste : rien n'est remis.",
      retired:
        "Une autre version de ce mod est dans « Mods retirés ». Elle y reste : rien n'est remis.",
      room: "Le lot peut encore recevoir {n} ajouts : décochez des remplacements ou retirez des fichiers.",
    },
    checkSentence: {
      add: "Fait pour {loader} et Minecraft {minecraft}, comme votre serveur. Il sera ajouté.",
      replace:
        "Fait pour {loader} et Minecraft {minecraft}. Il existe déjà dans une autre version : cochez la case pour la remplacer, sinon ce fichier est laissé de côté.",
      unverified:
        "Hearth ne peut pas vérifier la version de Minecraft de ce mod. Il sera ajouté, et si le serveur ne démarre pas, Hearth remettra les mods d'avant.",
      unverifiedReplace:
        "Hearth ne peut pas vérifier la version de Minecraft de ce mod. Il existe déjà dans une autre version : cochez la case pour la remplacer, sinon ce fichier est laissé de côté.",
      toComplete:
        "Ce mod a besoin du mod {names}, qui n'est pas installé. Sans lui, le serveur risque de ne pas démarrer : dans ce cas, Hearth remettra les mods d'avant. Déposez aussi ce mod.",
    },
    refusal: {
      unrecognized:
        "Hearth ne lit pas la fiche d'identité de ce fichier : ce n'est pas un mod qu'il sait juger.",
      archive: "Ce fichier n'est pas une archive que Hearth accepte de lire.",
      tooLarge: "Ce fichier dépasse 256 Mo : Hearth ne le prend pas.",
      loader:
        "Ce fichier est fait pour {mod}. Votre serveur utilise {server}, qui ne sait pas le charger. Cherchez la version pour {server} de ce mod.",
      minecraft:
        "Ce mod n'est pas compatible avec Minecraft {minecraft}. Cherchez la version qui va avec votre serveur.",
      duplicate:
        "Deux fichiers de ce lot sont le même mod : aucun des deux n'est retenu. Gardez-en un seul.",
      nameTaken: "Un fichier de ce nom existe déjà dans le dossier des mods.",
      modrinth:
        "Ce mod fait partie du pack Modrinth : le serveur le remettrait à chaque démarrage.",
      sameVersion: "Ce mod est déjà installé dans cette version.",
      other: "Hearth refuse ce fichier.",
    },
    apply: {
      title: "Vérifiez avant d'appliquer",
      lead: "Minecraft ne charge pas un mod en cours de partie : le serveur doit redémarrer. Hearth s'en occupe et vous dit tout ce qui va se passer, dans l'ordre.",
      blockersTitle: "Ces mods empêcheront encore le serveur de démarrer",
      changes: "Ce qui va changer",
      order: "Dans cet ordre",
      stopped:
        "Le serveur est arrêté : il le reste. Hearth fait seulement la sauvegarde et la mise en place.",
      add: "Ajout de {name}",
      addDetail: "Nouveau mod.",
      replace: "{name} {from} devient {to}",
      replaceDetail: "L'ancien fichier est mis de côté, vous pourrez le remettre.",
      retire: "Retrait de {name}",
      retireDetail: "Le fichier est mis de côté dans le dossier « Mods retirés ».",
      restore: "Remise de {name}",
      restoreDetail: "Le fichier revient dans les mods du serveur.",
      disable: "Désactivation de {name}",
      disableDetail: "Le fichier reste en place, le jeu ne le charge plus.",
      enable: "Réactivation de {name}",
      enableDetail: "Le jeu charge de nouveau ce fichier.",
      step: {
        stop: "Arrêt du serveur",
        save: "Sauvegarde du monde",
        place: "Mise en place des mods",
        start: "Redémarrage",
      },
      stepText: {
        stop: "Hearth demande au serveur de s'arrêter, et le jeu enregistre son monde en s'arrêtant. Les joueurs connectés sont déconnectés.",
        stopUnknown:
          "Hearth demande au serveur de s'arrêter, et le jeu enregistre son monde en s'arrêtant. Les joueurs connectés seront déconnectés.",
        stopConsole:
          "Hearth fait d'abord enregistrer le monde par la console du jeu, puis demande au serveur de s'arrêter, et le jeu enregistre son monde en s'arrêtant. Sans confirmation de la console, l'arrêt continue. Les joueurs connectés sont déconnectés.",
        stopUnknownConsole:
          "Hearth fait d'abord enregistrer le monde par la console du jeu, puis demande au serveur de s'arrêter, et le jeu enregistre son monde en s'arrêtant. Sans confirmation de la console, l'arrêt continue. Les joueurs connectés seront déconnectés.",
        stopNoSave:
          "Hearth demande au serveur de s'arrêter. Ce jeu n'enregistre pas son monde en s'arrêtant : ce qui est arrivé depuis son dernier enregistrement automatique peut être perdu. Les joueurs connectés sont déconnectés.",
        stopNoSaveUnknown:
          "Hearth demande au serveur de s'arrêter. Ce jeu n'enregistre pas son monde en s'arrêtant : ce qui est arrivé depuis son dernier enregistrement automatique peut être perdu. Les joueurs connectés seront déconnectés.",
        stopNoSaveConsole:
          "Hearth fait d'abord enregistrer le monde par la console du jeu, puis demande au serveur de s'arrêter. Sans confirmation de la console, l'arrêt continue, et ce qui est arrivé depuis le dernier enregistrement automatique peut être perdu. Les joueurs connectés sont déconnectés.",
        stopNoSaveUnknownConsole:
          "Hearth fait d'abord enregistrer le monde par la console du jeu, puis demande au serveur de s'arrêter. Sans confirmation de la console, l'arrêt continue, et ce qui est arrivé depuis le dernier enregistrement automatique peut être perdu. Les joueurs connectés seront déconnectés.",
        stopPlain:
          "Hearth demande au serveur de s'arrêter. Les joueurs connectés sont déconnectés.",
        stopPlainUnknown:
          "Hearth demande au serveur de s'arrêter. Les joueurs connectés seront déconnectés.",
        save: "Une copie de tout le dossier du serveur, avant la moindre modification.",
        placeOne: "Le changement ci-dessus.",
        place: "Les {n} changements ci-dessus.",
        start: "Le premier démarrage avec de nouveaux mods peut durer plusieurs minutes.",
      },
      kick: "Ils seront déconnectés à l'étape 1.",
      kickConsole: "Ils seront déconnectés à l'étape 1. Prévenez-les depuis la console si besoin.",
      durationTitle: "Durée et retour en arrière",
      estimating: "Estimation de la sauvegarde",
      duration: "La durée dépend de la taille du monde : la sauvegarde copie environ {size}.",
      durationBare:
        "La durée dépend de la taille du monde : la sauvegarde copie tout le dossier du serveur.",
      revert:
        "Si le serveur ne démarre pas avec ces mods, Hearth remet tout seul les mods d'avant et relance le serveur. Votre monde, lui, est protégé par la sauvegarde.",
      noSpace:
        "Il manque {missing} d'espace pour la sauvegarde. Rien n'est arrêté ni modifié : libérez de la place, puis revenez ici.",
      confirm: "Confirmer",
      passwordHelp:
        "Le mot de passe est demandé à chaque fois : appliquer des mods change ce que le serveur exécute.",
      backToList: "Revenir à la liste",
      submit: "Appliquer et redémarrer",
      submitStopped: "Appliquer",
      unknown:
        "Le résultat n'est pas connu : le lien est tombé avant la réponse. Hearth ne renvoie jamais un lot tout seul. Regardez l'état du serveur et son journal d'activité avant de réessayer.",
      refused: {
        batch:
          "Le lot ne peut pas être appliqué : il compte 1 à 64 changements, dont 8 ajouts au plus, chaque fichier une seule fois.",
        refused: "Un des fichiers déposés n'est plus accepté. Reprenez le contrôle des fichiers.",
        fileMissing:
          "Un des fichiers du lot n'est plus dans le bon dossier. Relisez la liste, puis recommencez.",
        modrinth:
          "Un mod du pack Modrinth ne se retire, ne se remplace et ne se désactive pas : le serveur le remettrait au démarrage.",
        alreadyActive: "Un autre fichier actif porte déjà ce mod. Désactivez-le d'abord.",
        nameTaken: "Le nom d'arrivée d'un des fichiers est déjà pris dans le dossier des mods.",
        depositUnknown:
          "Un des fichiers déposés n'est plus dans la zone d'attente du serveur. Déposez-le de nouveau.",
        notApplicable: "Le moteur de ce serveur ne charge pas de mods.",
        busy: "Une opération est déjà en cours sur ce serveur.",
        other: "L'application du lot a été refusée.",
      },
    },
    summary: {
      add: "{n} ajouts",
      addOne: "1 ajout",
      replace: "{n} remplacements",
      replaceOne: "1 remplacement",
      retire: "{n} retraits",
      retireOne: "1 retrait",
      restore: "{n} remises",
      restoreOne: "1 remise",
      disable: "{n} désactivations",
      disableOne: "1 désactivation",
      enable: "{n} réactivations",
      enableOne: "1 réactivation",
      plain: "{text}.",
      withRetired: "{text}. Les fichiers retirés sont mis de côté.",
    },
    progress: {
      title: "Mise en place des mods",
      lead: "Étape {n} sur {total}. Vous pouvez quitter cette page : Hearth continue sur le serveur et le journal d'activité garde la trace.",
      meter: "Étape {n} sur {total}",
      state: { done: "Terminé", running: "En cours", waiting: "En attente" },
      cancel: "Annuler l'opération",
      cancelNote:
        "Annuler est possible jusqu'au début de la mise en place : les mods restent alors ceux d'avant.",
      cancelTitle: "Annuler la mise en place des mods ?",
      cancelSubmit: "Annuler l'opération",
      cancelKeep: "Continuer l'opération",
      cancelHelp:
        "Les mods ne changent pas. Le serveur est relancé s'il tournait, et la sauvegarde déjà faite reste disponible.",
    },
    end: {
      title: "Les mods sont en place",
      titleStopped: "Les mods sont en place",
      leadRunning: "Le serveur est reparti avec {n} mods activés.",
      leadStopped: "Le serveur est resté arrêté ({n} mods activés).",
      changed: "Ce qui a changé",
      backup: "Sauvegarde faite avant : {note}. Elle reste dans l'onglet Sauvegardes.",
      backupBare: "Une sauvegarde a été faite avant. Elle reste dans l'onglet Sauvegardes.",
      playersTitle: "Pensez à vos joueurs",
      playersText:
        "Pour se connecter, vos joueurs doivent avoir les mêmes mods que le serveur : le même moteur et la même version de Minecraft. Ce n'est pas le cas de tous les mods : certains ne servent que sur le serveur.",
      playersList: "Voir ce que vos joueurs doivent installer",
      close: "Fermer",
    },
    fail: {
      title: "Le serveur n'a pas démarré avec ces mods",
      titleFailed: "La mise en place des mods a échoué",
      revertedRunning: "Hearth a remis les mods d'avant : le serveur est reparti avec eux.",
      revertedStopped:
        "Hearth a remis les mods d'avant. Le serveur est arrêté : démarrez-le quand vous voulez.",
      failedRunning:
        "Hearth a défait ce qui avait été fait : les mods sont ceux d'avant, et le serveur est reparti avec eux.",
      failedStopped:
        "Hearth a défait ce qui avait été fait : les mods sont ceux d'avant. Le serveur est arrêté : démarrez-le quand vous voulez.",
      says: "Ce que dit le serveur",
      inClear: "En clair : {sentence}",
      backup: "Votre monde n'a pas été touché ; la sauvegarde « {note} » reste disponible.",
      backupBare: "Votre monde n'a pas été touché ; la sauvegarde faite avant reste disponible.",
      logs: "Voir le journal du serveur",
    },
    cancelled: {
      title: "L'opération a été annulée",
      text: "Les mods n'ont pas changé. Le serveur est relancé s'il tournait.",
    },
    attention: {
      title: "L'état des mods est à vérifier",
      text: "Hearth n'a pas pu finir la mise en place. Vérifiez le serveur sur la machine, puis répondez dans la carte de l'opération, en haut de cette page.",
    },
    players: {
      title: "Ce que vos joueurs doivent installer",
      lead: "Chacun doit lancer Minecraft {minecraft} avec {loader} et ces mods. Un mod « serveur seulement » n'est pas à installer chez eux.",
      copy: "Copier la liste",
      copiedButton: "Liste copiée",
      copied: "La liste des mods est copiée.",
      copyHint: "Vous l'envoyez à vos joueurs, avec l'adresse du serveur.",
      copyFailed:
        "Hearth n'a pas pu copier la liste : sélectionnez le tableau et copiez-le à la main.",
      address: "Adresse du serveur : {address}",
      copyAddress: "Adresse du serveur : {address}",
      copyLine: "{name} {version} ({loader}, Minecraft {minecraft})",
      where: "Chez les joueurs",
      why: "Pourquoi",
      both: "Aussi chez les joueurs",
      serverOnly: "Serveur seulement",
      reason: {
        server: "Le mod dit qu'il n'agit que sur le serveur.",
        both: "Le mod le dit : il se charge des deux côtés.",
        needed:
          "Un autre mod de la liste a besoin de celui-ci : installez-le aussi chez les joueurs.",
        client: "Le mod dit qu'il se charge chez le joueur.",
        unknown: "Le mod ne dit rien : en cas de doute, installez-le chez le joueur.",
      },
      unlisted:
        "Ces mods ne figurent pas dans la liste : le serveur ne peut pas les démarrer, vos joueurs ne pourraient pas se connecter avec eux. Désactivez-les ou retirez-les, ou rendez-les compatibles, pour qu'ils y figurent.",
      note: "Hearth lit l'indication « environnement » que chaque mod donne sur lui-même. Il ne peut pas savoir ce qui est vraiment obligatoire : en cas de doute, installez le mod chez le joueur.",
      soonTitle: "Un dossier prêt à copier chez le joueur",
      soon: "Hearth pourra bientôt préparer un seul fichier .zip avec les mods à installer chez eux. Cette version donne la liste.",
    },
    leave: {
      title: "Quitter sans appliquer ?",
      text: "Les changements préparés ne sont pas gardés : ils seront perdus si vous quittez ce serveur.",
      confirm: "Quitter sans appliquer",
      stay: "Rester ici",
    },
  },
  // La console d'un serveur de jeu (HRT-269, BR-CONSOLE-002 à 010).
  console: {
    tab: "Console",
    title: "Console du jeu",
    lead: "Ce que le serveur écrit, et les commandes que vous lui envoyez. Une commande part vers le jeu telle quelle : le jeu la comprend, Hearth ne la modifie pas.",
    unknown:
      "Le résultat n'est pas connu : le lien est tombé avant la réponse. La commande a peut-être été exécutée : regardez le journal avant de la renvoyer. Hearth ne renvoie jamais une commande tout seul.",
    field: {
      label: "Commande",
      send: "Envoyer",
      start: "Démarrer",
      follow: "Voir le suivi",
      hint: "Une seule ligne, {n} caractères au plus. La commande part telle que vous l'écrivez.",
      refused:
        "Hearth n'enverra pas cette commande : la phrase qui suivra dit quoi faire à la place.",
      sensitive:
        "« {verb} » demande votre mot de passe : Hearth vous le redemande à chaque commande de ce genre.",
    },
    issue: {
      empty: "Écrivez une commande.",
      tooLong: "{n} caractères au plus.",
      oneLine: "Une seule ligne à la fois.",
      control: "Ce caractère ne peut pas être envoyé.",
    },
    block: {
      stopped: "Le serveur est arrêté.",
      stoppedHelp: "Démarrez le serveur pour écrire dans sa console.",
      starting: "Le serveur démarre.",
      startingHelp:
        "La console répond quand le serveur est prêt. Un gros pack peut prendre plusieurs minutes.",
      busy: "Une opération est en cours sur ce serveur.",
      busyHelp: "La console revient à la fin de l'opération.",
      readonly: "La console est en lecture seule.",
      readonlyHelp:
        "Vous lisez la console. Écrire dedans demande le droit de gérer les services, donné par un administrateur.",
      rate: "Trop de commandes d'un coup.",
      rateHelp:
        "Vingt commandes en une minute, c'est la limite. Vous pourrez envoyer celle-ci dans {n} secondes.",
      unavailable: "La console n'est pas ouverte.",
      unavailableHelp: "Hearth ne parle pas à la console de ce serveur.",
    },
    refused: {
      stop: "Commande non envoyée. Pour arrêter le serveur, utilisez le bouton « Arrêter » : le jeu enregistre alors son monde, et le serveur ne repart pas tout seul.",
      stopSequence:
        "Commande non envoyée. Pour arrêter le serveur, utilisez le bouton « Arrêter » : Hearth demande alors au jeu d'enregistrer son monde, et le serveur ne repart pas tout seul.",
      stopAsk:
        "Commande non envoyée. Pour arrêter le serveur, utilisez le bouton « Arrêter » : ce jeu n'enregistre pas son monde en s'arrêtant et Hearth ne peut pas encore le lui demander, vous choisirez alors d'arrêter quand même ou d'annuler. Le serveur ne repart pas tout seul.",
      stopPlain:
        "Commande non envoyée. Pour arrêter le serveur, utilisez le bouton « Arrêter » de Hearth : le serveur ne repart pas tout seul.",
      restart:
        "Commande non envoyée. Pour redémarrer le serveur, utilisez le bouton « Redémarrer » de Hearth.",
      breaks:
        "Commande non envoyée. Cette commande recharge le serveur à chaud et peut le casser : redémarrez-le plutôt.",
      other: "Commande non envoyée : Hearth ne l'envoie pas à ce jeu.",
    },
    reply: {
      empty: "Commande envoyée. Le jeu n'a rien répondu.",
      noAnswer:
        "Le jeu n'a pas répondu en 10 secondes. La commande a peut-être été exécutée : regardez le journal avant de la renvoyer.",
      unknown:
        "Le résultat n'est pas connu : le lien est tombé avant la réponse. Regardez le journal avant de renvoyer la commande.",
      truncated: "Réponse coupée : la suite est dans le journal du serveur.",
      unreachable: "Hearth n'a pas pu joindre la console du jeu.",
    },
    refusal: {
      invalid: "Cette ligne n'est pas une commande que Hearth peut envoyer.",
      classMismatch:
        "Hearth n'est pas à jour pour juger cette commande : mettez le client à jour, puis réessayez.",
      gone: "Ce serveur n'a plus de console ouverte à Hearth.",
      other: "La commande a été refusée.",
    },
    backToReview: "Revenir à « Vérifiez avant d'appliquer »",
    quick: {
      title: "Commandes rapides",
      none: "Ce jeu ne propose pas de commande rapide. Écrivez votre commande dans le champ.",
      fill: "Une commande « à compléter » pose son début dans le champ : vous écrivez la suite, puis vous envoyez.",
    },
    watch: {
      title: "Ce que Hearth surveille",
      sensitive: "Les commandes {verbs} demandent votre mot de passe à chaque fois.",
      stop: "Arrêter ou relancer le serveur : par les boutons de Hearth, jamais par la console.",
      journal: "Chaque commande est inscrite au journal d'activité.",
    },
    confirm: {
      freeTitle: "Envoyer cette commande ?",
      send: "Envoyer la commande",
      cancel: "Annuler",
      eachTime: "Demandé à chaque commande de ce genre, même si vous venez de le taper.",
      modTitle: "Envoyer une commande d'un mod ?",
      modSentence:
        "Hearth ne sait pas ce que fait cette commande : elle vient d'un mod. Confirmez avec votre mot de passe pour l'envoyer au serveur.",
      trust:
        "Votre mot de passe est demandé pour cette commande, comme pour démarrer ou arrêter le serveur.",
    },
  },
  // Les joueurs connectés d'un serveur de jeu (HRT-291, BR-CONSOLE-011).
  players: {
    title: "Joueurs connectés",
    refresh: "Relire les joueurs connectés",
    reading: "Lecture des joueurs connectés",
    outOf: "sur {max} places",
    nobody: "Personne n'est connecté",
    places: "{max} places",
    more: "et {n} autres joueurs",
    hidden: "{n} pseudos ne sont pas affichés.",
    read: "Lu dans la console du jeu il y a {age}, relu toutes les 30 s tant que cette page est ouverte.",
    readShort: "Lu dans la console il y a {age}.",
    ageSeconds: "{n} s",
    ageMinutes: "{n} min",
    stopped: "Personne n'est connecté : le serveur est arrêté.",
    starting: "Le nombre de joueurs s'affiche quand le serveur est prêt.",
    unavailable: "Hearth n'a pas pu lire les joueurs connectés.",
    writeToPlayers: "Écrire aux joueurs dans la console",
    openConsole: "Ouvrir la console",
  },
  serviceOps: {
    // La bande « Opérations en cours » (BR-SVC-029) et la carte d'une opération (HRT-84).
    stripTitle: "Opérations en cours",
    // La console du jeu n'a pas confirmé l'enregistrement du monde : l'arrêt a continué (HRT-292, BR-CONSOLE-012).
    consoleSaveFailed: "Le monde n'a pas pu être enregistré avant l'arrêt. L'arrêt a continué.",
    stripRegion: "Opérations en cours",
    count: "{n} opérations en cours.",
    countOne: "1 opération en cours.",
    more: "+{n} autres",
    moreLabel: "Afficher les {n} autres opérations",
    less: "Réduire la liste",
    see: "Voir",
    seeLabel: "Voir {label}",
    by: "Lancée par {account}.",
    progress: "Progression de {label}",
    percent: "{n} %",
    bytes: "{done} sur {total}",
    items: "{n} éléments traités",
    itemsErased: "{n} éléments effacés",
    eta: "{time} restantes",
    // Le titre d'une opération, avec le nom du service.
    label: {
      start: "Démarrage de {name}",
      stop: "Arrêt de {name}",
      restart: "Redémarrage de {name}",
      deploy: "Déploiement de {name}",
      update: "Modification de {name}",
      delete: "Suppression de {name}",
      resources: "Réglage des ressources de {name}",
      backup: "Sauvegarde de {name}",
      restore: "Restauration de {name}",
      worldImport: "Reprise d'un monde dans {name}",
      mods: "Changement des mods de {name}",
      unknown: "Opération sur {name}",
    },
    // Le sujet d'une phrase d'issue, avec le nom du service (genre neutre : « a réussi », « a échoué »).
    subject: {
      start: "Le démarrage de {name}",
      stop: "L'arrêt de {name}",
      restart: "Le redémarrage de {name}",
      deploy: "Le déploiement de {name}",
      update: "La modification de {name}",
      delete: "La suppression de {name}",
      resources: "Le réglage des ressources de {name}",
      backup: "La sauvegarde de {name}",
      restore: "La restauration de {name}",
      worldImport: "La reprise du monde de {name}",
      mods: "Le changement des mods de {name}",
      unknown: "L'opération sur {name}",
    },
    // L'effacement des données d'un service : sans le droit de gérer les services, aucun chemin ni progression.
    eraseWithRight: "Effacement des données de {name}",
    eraseNoRight: "Effacement des données de {name} en cours.",
    // Le nom d'un service que ce poste ne connaît pas (supprimé, ou non listé).
    unknownService: "ce service",
    steps: {
      check: "Vérification",
      pull: "Récupération de l'image",
      world: "Copie du monde",
      create: "Création du service",
      watch: "Vérification du démarrage",
      stop: "Arrêt du service",
      stopOld: "Arrêt de l'ancien service",
      consoleSave: "Enregistrement du monde par la console",
      recreate: "Recréation",
      createNew: "Création du nouveau service",
      start: "Démarrage",
      verify: "Vérification du démarrage",
      rollback: "Retour à l'état d'avant",
      copy: "Copie",
      erase: "Effacement",
      removeContainer: "Suppression du service",
      forget: "Effacement de la configuration",
      place: "Mise en place des mods",
    },
    status: {
      accepted: "L'opération attend son départ.",
      running: "L'opération est en cours.",
      awaitingDecision: "Votre réponse est attendue.",
      needsAttention: "L'état de ce service est à vérifier.",
      cancelling: "L'annulation de l'opération est en cours.",
      rollingBack: "Le retour à l'état d'avant est en cours.",
      unknown: "L'état de cette opération est inconnu.",
    },
    // L'issue, annoncée une seule fois, même après une coupure (BR-RESIL-010).
    outcome: {
      succeeded: "{subject} a réussi.",
      failed: "{subject} a échoué.",
      cancelled: "{subject} : l'opération a été annulée.",
      rolledBack: "{subject} : le service a été remis comme avant.",
      interrupted: "{subject} : l'opération a été interrompue.",
    },
    // Répondre à une opération qui attend (BR-SVC-029).
    decide: "Répondre",
    verify: "Vérifier",
    decideLabel: "Répondre pour {label}",
    verifyLabel: "Vérifier l'état pour {label}",
    needsRight: "Il faut le droit de gérer les services pour répondre.",
    dialogTitle: "Répondre pour {name}",
    dialogAwaiting: "Cette opération attend votre réponse.",
    dialogAttention:
      "L'état de ce service est ambigu. Vérifiez-le sur le serveur, puis dites ce que vous voulez en faire.",
    deadline: "Sans réponse avant {time}, l'opération sera annulée.",
    noDeadline: "Cette opération attend votre réponse aussi longtemps qu'il le faut.",
    choicesLegend: "Votre réponse",
    submit: "Valider la réponse",
    cancel: "Annuler",
    choice: {
      continue: "Poursuivre l'opération",
      cancel: "Annuler l'opération",
      revert: "Revenir à l'état d'avant",
      keep: "Garder l'état actuel",
      verified: "J'ai vérifié l'état",
    },
    refused: {
      notFound: "Cette opération n'existe plus.",
      notWaiting: "Cette opération n'attend plus de réponse.",
      notOffered: "Ce choix n'est plus proposé pour cette opération.",
      notApplicable: "Ce choix ne s'applique plus à l'état de cette opération.",
      expired: "Le délai de réponse est dépassé : l'opération a été annulée.",
      tooLate: "Il est trop tard pour annuler : l'opération a passé le point de non-retour.",
      changed: "L'opération a changé pendant votre demande. Relisez son état, puis réessayez.",
      other: "Votre réponse n'a pas pu être prise en compte.",
    },
    unknownResult:
      "Le résultat de votre réponse n'est pas connu. L'état de l'opération se mettra à jour dès que le lien reviendra.",
    forbidden: "Votre réponse a été refusée par le serveur.",
    // Le verrou d'un service tenu par une action (BR-SVC-031).
    busy: "Une action est déjà en cours sur ce service.",
    busyBy: "Lancée par {account}.",
    // FIX:01M5A5VH5GR2M9PF9Y1SB04D65 : l'action lancée par le compte connecté se dit « par vous », sans « déjà ».
    busyOwn: "Une action est en cours sur ce service.",
    byYou: "Lancée par vous.",
  },
  // Démarrer, arrêter, redémarrer un service (HRT-65, BR-LIFE-003 à 022).
  // Supprimer un service (HRT-86, BR-DEL-*) : la carte du détail, la fenêtre de confirmation et celle de suivi.
  serviceDelete: {
    cardTitle: "Suppression",
    button: "Supprimer ce service",
    adoptedNote:
      "Hearth ne supprime pas les services créés hors de Hearth. Vous pouvez seulement ne plus le gérer ; pour le supprimer, passez par le serveur.",
    title: "Supprimer {name} ?",
    submit: "Supprimer le service",
    reading: "Lecture des dossiers du service…",
    readingHelp: "Hearth mesure la taille des dossiers : cela peut durer jusqu'à 10 secondes.",
    previewFailed: "La liste des dossiers de ce service n'a pas pu être lue.",
    previewRefused: "Le serveur n'a pas donné la liste des dossiers de ce service.",
    retry: "Réessayer",
    // Ce que la suppression fait, dit dans tous les cas (BR-DEL-004, 013).
    effect:
      "Le service {name} sera retiré du serveur. Sa configuration (variables, ports, commande) sera effacée avec lui. Ses journaux seront perdus. L'image {image} reste sur le serveur.",
    containerMissing:
      "Le conteneur de ce service n'existe plus sur le serveur : seule sa configuration sera effacée.",
    running:
      "Le service est en marche : il sera arrêté d'abord. Il recevra l'ordre de s'arrêter proprement ; s'il ne s'est pas arrêté au bout de {delay}, il sera coupé de force. Un programme coupé de force peut perdre ce qu'il n'a pas eu le temps d'enregistrer.",
    runningNoDelay:
      "Le service est en marche : il sera arrêté d'abord. Il recevra l'ordre de s'arrêter proprement ; s'il ne s'arrête pas dans son délai d'arrêt, il sera coupé de force. Un programme coupé de force peut perdre ce qu'il n'a pas eu le temps d'enregistrer.",
    // Le tableau des dossiers (BR-DEL-006 à 009).
    foldersLabel: "Dossiers du service",
    colFolder: "Dossier",
    colSize: "Taille",
    colItems: "Éléments",
    colFate: "Sort",
    noFolders: "Ce service n'a aucun dossier de données géré par Hearth.",
    notMeasured: "Non mesurée",
    moreThan: "plus de {size} (mesure interrompue)",
    moreThanItems: "plus de {n}",
    sizeNotMeasured: "Taille non mesurée pour {path} : plus grande que {size}.",
    notMeasuredShort: "taille non mesurée",
    moreThanShort: "plus de {size}",
    fate: {
      erased: "Effacé",
      kept: "Conservé",
      keptServer: "Conservé (appartient au serveur)",
      keptShared: "Conservé (partagé)",
    },
    noteShared: "Conservé : {path}, aussi utilisé par {services}.",
    noteUnverifiable:
      "Conservé : {path}. Hearth n'a pas pu vérifier qu'aucun autre conteneur ne l'utilise.",
    noteOutsideRoot: "Conservé : {path} ne se trouve pas dans le dossier de données de Hearth.",
    unmanagedContainer: "un conteneur créé hors de Hearth",
    nameList: "{all} et {last}",
    serverFolders: "Ces dossiers appartiennent au serveur : Hearth ne les efface jamais.",
    volumesOne:
      "Ce service utilise un espace de stockage géré par le moteur de conteneurs : Hearth ne l'efface jamais.",
    volumesMany:
      "Ce service utilise {n} espaces de stockage gérés par le moteur de conteneurs : Hearth ne les efface jamais.",
    // Les deux cases, décochées par défaut (BR-DEL-005).
    boxesLegend: "Ce que la suppression emporte en plus",
    dataBox: "Supprimer aussi les données",
    dataHelp: "Efface les dossiers de données gérés par Hearth. Définitif.",
    backupsBox: "Supprimer aussi les sauvegardes de ce service",
    keptNotice:
      "Les dossiers de données gérés par Hearth restent sur le serveur : {list}. Si vous créez plus tard un service nommé {name}, il les retrouvera.",
    erasedNotice:
      "Ces dossiers seront effacés avec tout ce qu'ils contiennent : {list}. Cette suppression est définitive : il n'y a pas de corbeille.",
    backupsNotice:
      "Les {n} sauvegardes de ce service seront supprimées avec lui. Cette suppression est définitive.",
    // Hearth ne propose pas encore de sauvegarde (HRT-97) : la phrase seule, sans lien.
    noBackup: "Vous n'avez aucune sauvegarde de ce service dans Hearth.",
    nameLabel: "Retapez le nom du service pour confirmer",
    nameError: "Le nom saisi ne correspond pas.",
    nameHelp: "Les majuscules et les minuscules comptent.",
    nameReason: "Retapez le nom du service pour continuer.",
    // Les refus de l'agent (BR-DEL-002, 003, 011, 018, 021, 022).
    refusedGone: "Ce service n'existe plus.",
    refusedAdopted:
      "Hearth ne supprime pas les services créés hors de Hearth. Vous pouvez seulement ne plus le gérer.",
    refusedEngine:
      "Le moteur de conteneurs n'est pas accessible ({state}). Le service n'a pas été supprimé.",
    refusedEngineNoState:
      "Le moteur de conteneurs n'est pas accessible. Le service n'a pas été supprimé.",
    refusedBackups:
      "Hearth ne gère pas encore les sauvegardes de ce service : décochez cette case.",
    refusedOther: "Le serveur a refusé la suppression. Le service n'a pas été supprimé.",
    unknownResult: "Le résultat de cette action n'est pas connu.",
    forbidden: "Le serveur a refusé cette action.",
    // Le suivi (BR-DEL-014, 030, 031).
    progressTitle: "Supprimer {name}",
    progressSteps: "Étapes de la suppression",
    steps: {
      stop: "Arrêt du service",
      remove: "Suppression du service",
      erase: "Effacement des données",
    },
    closeNote: "Vous pouvez fermer cette fenêtre : la suppression continue sur le serveur.",
    erasingNote:
      "L'effacement des données continue même si vous fermez cette fenêtre. Sa progression reste visible dans la bande « Opérations en cours », au-dessus de la liste des services.",
    cancel: "Annuler la suppression",
    cancelTitle: "Annuler la suppression de {name} ?",
    keep: "Poursuivre la suppression",
    cancelling: "L'annulation est en cours.",
    cancelNotFound: "Cette suppression n'existe plus.",
    cancelNotCancellable: "Cette suppression ne peut plus être annulée.",
    cancelChanged:
      "La suppression a changé pendant votre demande. Relisez son état, puis réessayez.",
    cancelOther: "L'annulation n'a pas pu être prise en compte.",
    tooLate: "Il est trop tard pour annuler : la suppression du service a commencé.",
    // Les issues (BR-DEL-013 à 016, 020, 023).
    unknownNow: "Le résultat de cette suppression n'est pas connu.",
    unknownAfter:
      "Rien n'est relancé. Quand le lien reviendra, Hearth dira si le service a été supprimé.",
    interrupted:
      "La suppression de {name} a été interrompue : le résultat n'est pas connu. Vérifiez dans la liste si le service existe encore.",
    successKept: "Le service {name} est supprimé. Ses données sont conservées dans {paths}.",
    successKeptAgain: "Si vous créez plus tard un service nommé {name}, il les retrouvera.",
    successBare: "Le service {name} est supprimé.",
    successErased: "Le service {name} et ses données sont supprimés.",
    partial:
      "Le service {name} est supprimé, mais certaines données n'ont pas pu être effacées. Des fichiers peuvent rester dans :",
    partialAfter:
      "Hearth ne relance pas l'effacement. Vérifiez ces dossiers depuis le serveur et supprimez ce qui reste.",
    forced: "Le service {name} ne s'est pas arrêté à temps : il a été coupé de force.",
    failed: "Le service {name} n'a pas été supprimé.",
    failedKept: "Il reste en place avec sa configuration et ses données.",
    failedHint:
      "Vous pouvez réessayer depuis la fiche du service. Si le refus se répète, regardez l'état du moteur de conteneurs sur le serveur.",
    cancelledStopped: "La suppression a été annulée. Le service {name} est arrêté.",
    cancelledKept: "La suppression a été annulée. Le service {name} est conservé.",
    cause: {
      engineUnavailable: "Le moteur de conteneurs n'est pas accessible.",
      engineRefused: "Le moteur de conteneurs a refusé de supprimer le service.",
      timeout: "Le moteur de conteneurs n'a pas répondu à temps.",
    },
    // L'issue annoncée par une notification quand aucune fenêtre ne la suit (BR-DEL-013, 015, 016).
    outcome: {
      done: "Le service {name} est supprimé.",
      partial: "Le service {name} est supprimé, mais certaines données n'ont pas pu être effacées.",
      forced:
        "Le service {name} est supprimé. Il ne s'est pas arrêté à temps : il a été coupé de force.",
      failed: "Le service {name} n'a pas été supprimé.",
      cancelled: "La suppression de {name} a été annulée.",
    },
  },

  // Le quotidien d'un serveur de jeu (HRT-104, BR-JEU-004, 010, 017 à 021, 027). Vouvoiement, phrases complètes.
  game: {
    address: {
      title: "Adresse pour vos joueurs",
      copy: "Copier",
      copied: "Copiée",
      copyLabel: "Copier l'adresse",
      toast: "Adresse copiée.",
      copyFailed: "Impossible de copier. Sélectionnez le texte et copiez-le à la main.",
      others: "Ce jeu utilise d'autres ports : ils sont listés dans la carte « Ports à ouvrir ».",
      lanTitle: "En réseau maison",
      lanLabel: "Adresse pour les joueurs du réseau maison",
      lanHelp: "Pour les joueurs qui sont chez vous, sur le même réseau que le serveur.",
      internetTitle: "Depuis internet",
      internetLabel: "Adresse pour les joueurs d'internet",
      internetHelp:
        "Pour vos amis : ouvrez ce port sur votre box (redirection de port) vers le serveur.",
      detectedNote:
        "Votre box a indiqué cette adresse. Elle peut changer : renseignez un nom de domaine pour la fixer.",
      localOnly:
        "Hearth ne connaît pas votre adresse d'internet : votre box ne l'a pas donnée. Renseignez-la avec « Modifier l'adresse d'internet » : un nom de domaine, ou l'adresse IP de votre box.",
      publicNote: "C'est l'adresse que vous avez renseignée pour vos amis.",
      edit: "Modifier l'adresse d'internet",
      editNeedsLink: "Le lien avec le serveur est coupé : l'adresse se modifie dès qu'il revient.",
      editNeedsRight:
        "Seul un compte qui a le droit de gérer les services de ce serveur peut modifier l'adresse d'internet.",
      editNeedsEngine:
        "Le moteur de conteneurs n'est pas prêt : l'adresse se modifie dès qu'il l'est.",
      editTitle: "Adresse pour vos joueurs",
      editSubmit: "Enregistrer l'adresse",
      editLabel: "Adresse à donner aux joueurs (facultatif)",
      editHelp:
        "Le nom de domaine ou l'adresse IP par lesquels vos joueurs vous joignent depuis internet. Hearth ne peut pas la deviner ni vérifier qu'elle est joignable. Laissez vide pour l'effacer.",
      editPlaceholder: "jeu.exemple.org",
      issue: {
        tooLong: "L'adresse fait 253 caractères au plus.",
        scheme: "Écrivez seulement le nom de domaine ou l'adresse IP, sans « https:// ».",
        port: "Écrivez l'adresse sans le port : le port du jeu est ajouté tout seul.",
        space: "L'adresse ne peut pas contenir d'espace.",
      },
      refused: {
        conflict:
          "Le service a changé entre-temps. Fermez cette fenêtre, relisez la carte et réessayez.",
        busy: "Une action est déjà en cours sur ce service. Réessayez à sa fin.",
        busyBy: "Une action est déjà en cours sur ce service. Lancée par {account}.",
        gone: "Ce service n'existe plus ou n'est pas géré par Hearth.",
        engine: "Le moteur de conteneurs n'est pas accessible. Rien n'a été modifié.",
        invalid: "Le serveur n'accepte pas cette adresse.",
        other: "Le serveur n'a pas enregistré l'adresse. Rien n'a été modifié.",
      },
      saved: "L'adresse de vos joueurs est enregistrée.",
      cleared: "L'adresse de vos joueurs est effacée.",
      unknown:
        "Le résultat n'est pas connu. Relisez la carte avant de réessayer : rien n'est relancé.",
      unverified: "Hearth ne peut pas vérifier que cette adresse est joignable.",
      stopped: "Le service est arrêté : personne ne peut se connecter.",
      noPort: "Ce service ne publie aucun port : il n'y a pas d'adresse à donner à vos joueurs.",
      label: "Adresse du serveur",
    },
    ports: {
      title: "Ports à ouvrir",
      table: "Ports à ouvrir sur votre box",
      colPort: "Port",
      colProtocol: "Protocole",
      colRole: "Rôle",
      copyList: "Copier la liste",
      listCopied: "Liste copiée.",
      listFailed: "Impossible de copier. Sélectionnez la liste et copiez-la à la main.",
      open: "Pour que des joueurs hors de votre réseau vous rejoignent, ouvrez ces ports sur votre box (redirection de ports vers l'adresse de ce serveur) et, si votre serveur a un pare-feu, sur ce pare-feu. Hearth ne les ouvre pas lui-même.",
      unverified: "Hearth ne peut pas vérifier que ces ports sont joignables depuis internet.",
      changed: "Les ports ont changé : mettez à jour votre box et votre pare-feu.",
      none: "Ce service ne publie aucun port.",
      role: {
        game: "Port du jeu",
        query: "Port de requêtes",
        voice: "Port vocal",
        webAdmin: "Port d'administration web",
        remoteConsole: "Port de console distante",
        other: "Autre port du jeu",
        unknown: "Port du service",
      },
    },
    password: {
      title: "Mot de passe du serveur",
      masked: "Le mot de passe est masqué.",
      maskedValue: "Mot de passe masqué",
      reveal: "Révéler le mot de passe",
      hide: "Masquer le mot de passe",
      reading: "Lecture en cours",
      visible: "Mot de passe visible",
      value: "Mot de passe du serveur",
      none: "Aucun mot de passe : toute personne qui peut joindre ce port peut rejoindre la partie.",
      reserved: "Réservé aux comptes qui peuvent gérer les services.",
      failed: "Impossible de lire les valeurs. Réessayez.",
      logs: "Certains jeux écrivent leurs réglages, mot de passe compris, dans leurs journaux : Hearth ne peut pas le filtrer.",
      offline: "Indisponible tant que le serveur est hors ligne.",
      engineNotReady: "Indisponible tant que le moteur de conteneurs n'est pas prêt.",
    },
    stopCard: {
      title: "Arrêt du jeu",
      asks: "Ce jeu n'enregistre pas son monde en s'arrêtant : Hearth lui demande de l'enregistrer avant.",
      cannotAsk:
        "Ce jeu n'enregistre pas son monde en s'arrêtant, et Hearth ne peut pas encore lui demander de l'enregistrer : chaque arrêt vous demandera de choisir.",
      saves: "Ce jeu enregistre son monde en s'arrêtant. Il lui faut jusqu'à {delay}.",
      outside:
        "Si le serveur ou le moteur arrête ce jeu sans passer par Hearth, le monde n'est enregistré que par l'enregistrement automatique du jeu.",
      grace: "Délai d'arrêt : {delay}",
    },
    // La fenêtre de confirmation d'un arrêt ou d'un redémarrage (BR-JEU-004, BR-JEU-007), à la place de la phrase générale.
    effect: {
      sequenceStop:
        "Hearth va d'abord demander à {game} d'enregistrer son monde et attendre qu'il l'ait fait, puis arrêter le service (au plus {delay} pour l'arrêt). Tout ce qui est arrivé jusqu'à cet enregistrement sera conservé.",
      sequenceRestart:
        "Hearth va d'abord demander à {game} d'enregistrer son monde et attendre qu'il l'ait fait, puis arrêter le service (au plus {delay} pour l'arrêt) et le relancer. Tout ce qui est arrivé jusqu'à cet enregistrement sera conservé. Le service sera indisponible pendant ce temps.",
      imageStop:
        "{game} enregistre son monde en s'arrêtant. Il lui faut jusqu'à {delay} ; passé ce délai, le service est coupé de force et ce qu'il n'a pas eu le temps d'enregistrer peut être perdu.",
      imageRestart:
        "{game} enregistre son monde en s'arrêtant. Il lui faut jusqu'à {delay} ; passé ce délai, le service est coupé de force et ce qu'il n'a pas eu le temps d'enregistrer peut être perdu. Le service sera ensuite relancé et indisponible pendant ce temps.",
      askStop:
        "Hearth ne peut pas demander à {game} d'enregistrer son monde. Si vous arrêtez maintenant, ce qui est arrivé depuis le dernier enregistrement automatique du jeu peut être perdu. À l'étape suivante, vous choisirez d'arrêter quand même ou d'annuler.",
      askRestart:
        "Hearth ne peut pas demander à {game} d'enregistrer son monde. Si vous redémarrez maintenant, ce qui est arrivé depuis le dernier enregistrement automatique du jeu peut être perdu. À l'étape suivante, vous choisirez de redémarrer quand même ou d'annuler.",
    },
    // La séquence (BR-JEU-003, 005, 008).
    sequence: {
      titleStop: "Arrêt de {name}",
      titleRestart: "Redémarrage de {name}",
      steps: "Étapes de l'arrêt",
      saveWorld: "Sauvegarde du monde",
      stop: "Arrêt",
      start: "Démarrage",
      saving: "Hearth attend que {game} confirme l'enregistrement de son monde.",
      savingFor:
        "Hearth attend que {game} confirme l'enregistrement de son monde depuis {elapsed}.",
      stopping:
        "Le service a reçu l'ordre de s'arrêter. Il lui reste {left} avant d'être coupé de force.",
      stoppingLate: "Le délai d'arrêt est dépassé : le service va être coupé de force.",
      starting: "Le service redémarre.",
      saved: "Le monde est enregistré.",
      closeNote: "Fermer cette fenêtre n'arrête rien : la séquence continue sur le serveur.",
      waiting: "Hearth attend votre choix : le service tourne toujours.",
      successStop: "Le service {name} est arrêté.",
      successStopSaved: "Le service {name} est arrêté. Le monde est enregistré.",
      successRestart: "Le service {name} a redémarré.",
      successRestartSaved:
        "Le service {name} a redémarré. Le monde a été enregistré avant l'arrêt.",
      unknown: "Le résultat de cette action n'est pas connu.",
      unknownAfter: "Rien n'est relancé : l'issue sera annoncée au retour du lien.",
    },
    // La décision quand la confirmation manque (BR-JEU-006, BR-JEU-007).
    decision: {
      notConfirmed:
        "Hearth n'a pas pu s'assurer que le monde est enregistré. Si vous arrêtez maintenant, ce qui est arrivé depuis le dernier enregistrement automatique du jeu peut être perdu.",
      cannotAsk: "Hearth ne peut pas demander à {game} d'enregistrer son monde.",
      cannotAskMore:
        "Si vous arrêtez maintenant, ce qui est arrivé depuis le dernier enregistrement automatique du jeu peut être perdu.",
      nothingYet: "Rien n'a été arrêté : le service tourne toujours.",
      deadline: "Sans réponse avant {time}, l'arrêt sera annulé.",
      legend: "Votre choix",
      cancel: "Annuler : le service reste en marche",
      continueStop: "Arrêter quand même",
      continueRestart: "Redémarrer quand même",
      submitCancel: "Annuler l'arrêt",
      submitStop: "Arrêter quand même",
      submitRestart: "Redémarrer quand même",
      later: "Décider plus tard",
    },
    outcome: {
      cancelled: "L'arrêt de {name} a été annulé. Le service tourne toujours.",
      expired:
        "La demande est restée sans réponse : l'arrêt a été annulé. Le service tourne toujours.",
      interrupted: "L'arrêt de {name} a été interrompu. Le service tourne toujours.",
    },
  },

  backups: {
    title: "Sauvegardes",
    region: "Sauvegardes de ce service",
    save: "Sauvegarder",
    ignoredButton: "Éléments ignorés",
    cancelRunning: "Annuler la sauvegarde",
    cancelTitle: "Annuler la sauvegarde de {name} ?",
    cancelKeep: "Poursuivre la sauvegarde",
    cancelText:
      "La copie déjà écrite sera supprimée : rien ne sera conservé de cette sauvegarde. Un service arrêté pour la copie sera relancé.",
    // Ce que la sauvegarde contient, dit à chaque fois (BR-BACKUP-002, 004).
    foreignNote:
      "Hearth ne liste, n'ouvre et ne supprime jamais les sauvegardes faites hors de Hearth : seules celles qu'il a créées apparaissent ici.",
    // Les états de l'onglet (BR-BACKUP-028, BR-SVC-029).
    loading: "Lecture des sauvegardes…",
    loadFailed: "La liste des sauvegardes n'a pas pu être lue.",
    retry: "Réessayer",
    empty: "Ce service n'a pas encore de sauvegarde.",
    emptyHelp:
      "Une sauvegarde est une copie des dossiers de données du service, rangée sur ce serveur.",
    nothingToSave: "Rien à sauvegarder : ce service n'a aucun dossier de données.",
    staleSince: "Liste affichée à titre indicatif : le lien avec le serveur est coupé.",
    engineNotReady:
      "Le moteur de conteneurs n'est pas accessible. Rien n'a été modifié. Vous pouvez encore consulter, vérifier et supprimer les sauvegardes.",
    busyBlock: "Une action est déjà en cours sur ce service.",
    notDrivable: "Hearth ne sauvegarde pas ce service dans son état actuel.",
    rightsLost: "Votre compte ne peut plus gérer les services de ce serveur.",
    // Les refus de lecture (BR-BACKUP-005, 028).
    readRefused: {
      serviceNotFound: "Ce service n'existe plus.",
      adopted:
        "Hearth ne prend pas encore en charge les sauvegardes d'un service créé hors de Hearth.",
      engine: "Le moteur de conteneurs n'est pas accessible. Rien n'a été modifié.",
      overlap: "Le dossier des sauvegardes chevauche un dossier de données du service.",
      path: "Le dossier des sauvegardes du serveur n'est pas utilisable.",
      other: "Le serveur n'a pas donné cette information.",
    },
    // La carte « Espace » (BR-BACKUP-005, 009, 012, 015).
    spaceTitle: "Espace",
    spaceLine: "{size} pour {count} sauvegardes",
    spaceLineOne: "{size} pour 1 sauvegarde",
    spaceFree: "{free} libres sur le disque des sauvegardes",
    spaceMeter: "Espace libre sur le disque des sauvegardes",
    sameDisk:
      "Les sauvegardes sont sur le même disque que les données du service : elles ne vous protègent pas de la perte de ce disque. Copiez-les ailleurs.",
    contentWarning:
      "Une sauvegarde contient tout ce que contiennent les dossiers du service, y compris d'éventuels mots de passe.",
    many: "Vous gardez {count} sauvegardes de ce service ({size}).",
    diskAlmostFull: "Il ne reste que {free} sur le disque des sauvegardes.",
    // La carte « Éléments ignorés » (BR-BACKUP-003).
    ignoredTitle: "Éléments ignorés",
    ignoredNone: "Aucun élément n'est ignoré par un compte pour ce service.",
    ignoredChosen: "Ignoré : {path} (ajouté par un compte).",
    ignoredDefaultHint:
      "Hearth ignore aussi, par défaut, ce qui ressemble à des sauvegardes faites hors de Hearth. Ouvrez « Éléments ignorés » pour les voir.",
    ignoredIncluded: "Inclus : {path} (retiré de la liste des éléments ignorés par défaut).",
    // La table (BR-BACKUP-012, 013).
    tableLabel: "Sauvegardes de ce service, de la plus récente à la plus ancienne",
    colDate: "Date",
    colNote: "Note",
    colSize: "Taille",
    colMode: "Mode",
    colState: "État",
    colMods: "Mods",
    mods: {
      active: "{n} actifs",
      activeOne: "{n} actif",
      disabled: "{n} désactivés",
      disabledOne: "{n} désactivé",
      notRecorded: "Mods non enregistrés",
      unreadable: "Mods illisibles",
      notInBackup: "Mods non sauvegardés",
      unknown: "Inconnue",
      reading: "Lecture des mods de la sauvegarde",
      failed: "Hearth n'a pas pu lire les mods de cette sauvegarde.",
      refused:
        "Les mods de cette sauvegarde ne sont pas lisibles : la sauvegarde n'existe plus pour ce serveur.",
      engine: "Au moment de la sauvegarde : {loader}, Minecraft {minecraft}.",
      unrecognized: "Non reconnu dans cette sauvegarde",
      title: "Mods de cette sauvegarde",
      retired: "Mods retirés : {n} ({names}, dans « Mods retirés »).",
      retiredBare: "Mods retirés : {n}.",
      copyNote:
        "« Copier la liste » copie les {n} mods activés, avec le moteur, la version de Minecraft et l'adresse du serveur.",
      copyNoteOne:
        "« Copier la liste » copie le mod activé, avec le moteur, la version de Minecraft et l'adresse du serveur.",
      legend: {
        notRecorded: "sauvegarde faite avant que Hearth enregistre les mods.",
        unreadable: "la sauvegarde a réussi, mais Hearth n'a pas pu lire ses mods.",
        notInBackup: "le dossier des mods est ignoré par les sauvegardes.",
      },
      copyTitle: "Mods de la sauvegarde du {date}",
      place: {
        active: "Activé",
        disabled: "Désactivé",
        retired: "Retiré",
        unknown: "État inconnu",
      },
      sentence: {
        partial:
          "Cette liste est partielle : des fichiers n'ont pas pu être lus à temps, ils sont montrés sans nom de mod.",
        unreadable:
          "Liste des mods illisible pour cette sauvegarde. La sauvegarde, elle, est bonne.",
        notInBackup: "Les mods ne sont pas dans cette sauvegarde : le dossier mods est ignoré.",
        notRecorded:
          "Liste des mods non enregistrée : cette sauvegarde a été faite avant que Hearth enregistre les mods.",
        unknown: "Hearth ne sait pas lire la liste des mods de cette sauvegarde.",
      },
      compare: {
        button: "Comparer avec les mods actuels",
        hide: "Masquer la comparaison",
        reading: "Comparaison en cours",
        same: "Les mods actuels sont les mêmes que dans cette sauvegarde.",
        partial: "Comparaison partielle : {n} mods ne sont pas encore lus.",
        partialOne: "Comparaison partielle : 1 mod n'est pas encore lu.",
        title: "Comparer avec les mods actuels",
        intro:
          "Depuis cette sauvegarde, {n} changements sur le serveur. Rien n'est modifié par cette comparaison.",
        introOne:
          "Depuis cette sauvegarde, 1 changement sur le serveur. Rien n'est modifié par cette comparaison.",
        prepared:
          "Les changements préparés dans l'onglet Mods et pas encore appliqués ne comptent pas : ils ne sont pas encore sur le serveur.",
        added: "Ajouté depuis",
        removed: "Retiré depuis",
        versionChanged: "Version changée",
        enabled: "Activé depuis",
        disabled: "Désactivé depuis",
        addedLine: "{mod}. Il n'était pas dans cette sauvegarde.",
        removedLine: "{mod} était dans cette sauvegarde, il n'est plus dans les mods actifs.",
        enabledLine: "{mod} était désactivé dans la sauvegarde, il est activé aujourd'hui.",
        disabledLine: "{mod} était activé dans la sauvegarde, il est désactivé aujourd'hui.",
        unknownLine: "{mod} a changé depuis cette sauvegarde.",
        versionLine: "{name} : {backup} dans la sauvegarde, {current} aujourd'hui.",
      },
    },
    colActions: "Actions",
    noNote: "Aucune note",
    sizeDetail: "{data} de données · {count} fichiers",
    sizeDetailOne: "{data} de données · 1 fichier",
    expand: "Détails de la sauvegarde du {date}",
    expandHide: "Masquer les détails de la sauvegarde du {date}",
    detailAccount: "Compte",
    detailImage: "Image et version du service",
    detailFiles: "Fichiers",
    detailData: "Données",
    detailSkipped: "Éléments non archivés (tubes, sockets, autre système de fichiers)",
    detailChanged: "Fichiers changés pendant la copie",
    unknownAccount: "Compte inconnu",
    noImage: "Non renseignées",
    rowLabel: "Sauvegarde du {date}, {size}, {mode}, {state}",
    rowLabelFlags: "Sauvegarde du {date}, {size}, {mode}, {state}, {flags}",
    mode: {
      stopped: "Service arrêté",
      hot: "Sans arrêter le service (copie à chaud)",
      stopCopyStart: "Arrêter, sauvegarder, relancer",
      unknown: "Mode inconnu",
    },
    flag: {
      hot: "À chaud",
      maybeInconsistent: "Peut être incohérente",
      forcedStop: "Arrêt forcé avant la copie",
      beforeRestore: "Avant restauration",
    },
    integrity: {
      verified: "Vérifiée le {date}",
      corrupt: "Corrompue",
      unchecked: "Jamais vérifiée",
      missing: "Disparue",
      unknown: "État inconnu",
    },
    verify: "Vérifier",
    verifyLabel: "Vérifier la sauvegarde du {date}",
    verifying: "Vérification en cours…",
    verifiedNow: "La sauvegarde est intacte ({count} fichiers relus).",
    verifiedNowOne: "La sauvegarde est intacte (1 fichier relu).",
    verifyCorrupt: "La sauvegarde est corrompue : elle peut être incomplète.",
    verifyMissing: "Le fichier de cette sauvegarde n'existe plus sur le serveur.",
    verifyInUse: "Cette sauvegarde est en cours d'utilisation. Attendez la fin de l'opération.",
    verifyFailed: "La vérification n'a pas pu être faite.",
    verifyUnknown: "Le résultat de cette vérification n'est pas connu.",
    remove: "Supprimer",
    removeLabel: "Supprimer la sauvegarde du {date}",
    // La fenêtre de création (BR-BACKUP-006 à 012, 033).
    createTitle: "Sauvegarder {name}",
    createSubmit: "Sauvegarder",
    createInfo:
      "Cette sauvegarde contient les fichiers des dossiers de données du service. Elle ne contient pas sa configuration (variables, ports, ressources).",
    reading: "Vérification de l'espace disponible…",
    readingHelp: "Hearth estime la taille des données : cela peut durer jusqu'à une minute.",
    previewFailed: "L'estimation de la taille n'a pas pu être faite.",
    previewRefused: "Le serveur n'a pas donné l'estimation de cette sauvegarde.",
    stoppedLine: "Service arrêté : la copie est faite directement.",
    modeLegend: "Comment sauvegarder",
    modeHot: "Sans arrêter le service (copie à chaud)",
    modeHotText:
      "Le service continue de tourner pendant la copie. Les données peuvent changer pendant qu'elles sont copiées, et le programme peut garder des données en mémoire. Hearth n'enregistre pas le monde avant une copie à chaud : si le jeu a une console, sa commande rapide « Enregistrer le monde » le fait à votre demande.",
    modeStop: "Arrêter, sauvegarder, relancer",
    modeStopText:
      "Le service sera arrêté puis relancé. Certains programmes n'enregistrent pas leur monde en s'arrêtant : ce qui n'est pas enregistré est perdu.",
    modeStopTextConsole:
      "Le service sera arrêté puis relancé. Hearth fait d'abord enregistrer le monde par la console du jeu ; sans confirmation de la console, l'arrêt continue. Certains programmes n'enregistrent pas leur monde en s'arrêtant : ce qui n'est pas enregistré est perdu.",
    modeStopGrace:
      "Le service recevra l'ordre de s'arrêter proprement ; s'il ne s'est pas arrêté au bout de {delay}, il sera coupé de force.",
    modeStopGraceNone:
      "Le service recevra l'ordre de s'arrêter proprement ; s'il ne s'arrête pas dans son délai d'arrêt, il sera coupé de force.",
    bigFile:
      "Le fichier {path} fait {size} et sera inclus. Vous pouvez l'ignorer pour cette sauvegarde.",
    bigFileBox: "Ignorer ce fichier pour cette sauvegarde",
    noteLabel: "Note (facultative)",
    notePlaceholder: "Par exemple : avant mise à jour",
    noteCount: "{n} sur 80",
    noteTooLong: "La note fait 80 caractères au plus.",
    noteHelp:
      "La note est lue par les comptes du serveur ; elle n'est pas écrite dans le journal d'activité.",
    estimate: "Estimation : {size} dans {count} fichiers, avant compression.",
    estimateMore:
      "Estimation : au moins {size} dans {count} fichiers, avant compression (mesure interrompue).",
    spaceAfter:
      "Espace libre sur le disque des sauvegardes : {free} (réserve de {reserve} comprise).",
    noSpace:
      "Il faut jusqu'à {needed} pour cette sauvegarde ; il reste {free} sur le disque des sauvegardes (réserve de {reserve} comprise).",
    noSpaceNoFree:
      "Il faut jusqu'à {needed} pour cette sauvegarde et le disque des sauvegardes est trop plein (réserve de {reserve} comprise).",
    noSpaceReason: "Il n'y a pas assez de place sur le disque des sauvegardes.",
    ignoredThisTime: "Ces éléments ne seront pas sauvegardés :",
    ignoredLine: "Ignoré : {path} (ressemble à des sauvegardes faites hors de Hearth).",
    ignoredLineChosen: "Ignoré : {path} (ajouté par un compte).",
    ignoredMore: "Et {n} autres éléments ignorés.",
    // Les refus de la création (BR-BACKUP-006, 009, 010, 028).
    refused: {
      gone: "Ce service n'existe plus.",
      adopted:
        "Hearth ne prend pas encore en charge les sauvegardes d'un service créé hors de Hearth.",
      engine: "Le moteur de conteneurs n'est pas accessible ({state}). Rien n'a été modifié.",
      engineNoState: "Le moteur de conteneurs n'est pas accessible. Rien n'a été modifié.",
      busy: "Une action est déjà en cours sur ce service.",
      busyBy: "Une action est déjà en cours sur ce service. Lancée par {account}.",
      heavy:
        "Une sauvegarde ou une restauration est déjà en cours sur ce serveur. Attendez sa fin.",
      notDrivable: "Hearth ne sauvegarde pas ce service dans son état actuel.",
      nothingToSave: "Rien à sauvegarder : ce service n'a aucun dossier de données.",
      note: "La note fait 80 caractères au plus.",
      items: "La liste d'éléments ignorés est trop longue.",
      mode: "Ce mode de sauvegarde n'est pas permis dans l'état actuel du service.",
      path: "Le dossier des sauvegardes du serveur n'est pas utilisable.",
      overlap: "Le dossier des sauvegardes chevauche un dossier de données du service.",
      notFound: "Cette sauvegarde n'existe plus.",
      inUse: "Cette sauvegarde est en cours d'utilisation. Attendez la fin de l'opération.",
      other: "Le serveur a refusé cette action. Rien n'a été modifié.",
    },
    unknownResult: "Le résultat de cette action n'est pas connu.",
    unknownAfter: "Rien n'est relancé. Relisez la liste des sauvegardes avant de réessayer.",
    // La suppression d'une sauvegarde (BR-BACKUP-027).
    deleteTitle: "Supprimer la sauvegarde du {date} ({size}) ?",
    deleteSubmit: "Supprimer la sauvegarde",
    deleteText: "Il n'y a pas de corbeille.",
    deleteOnlyVerified: "C'est la seule sauvegarde vérifiée de ce service.",
    deleteLineOnly:
      "Si le fichier de cette sauvegarde a été remplacé à la main, Hearth ne retire que sa ligne et ne touche pas au fichier.",
    deleted: "La sauvegarde du {date} est supprimée.",
    deletedRowOnly:
      "La sauvegarde du {date} n'était plus le fichier créé par Hearth : seule son inscription a été retirée, le fichier n'a pas été touché.",
    // Les éléments ignorés (BR-BACKUP-003, 033).
    ignoredDialogTitle: "Éléments ignorés",
    ignoredDialogSubmit: "Enregistrer",
    ignoredDialogReading: "Lecture des éléments ignorés par défaut…",
    ignoredDialogHelp:
      "Ces éléments ne sont ni lus ni archivés. Une restauration ne les remplace pas.",
    ignoredListLabel: "Éléments ignorés",
    ignoredEmpty: "Aucun élément n'est ignoré.",
    removeFromList: "Retirer de la liste",
    removeFromListLabel: "Retirer {path} de la liste",
    undoRemove: "Remettre dans la liste",
    includedLine: "Sera inclus : {path}.",
    includeTitle: "Inclure {path} dans les sauvegardes ?",
    includeMessage:
      "Cet élément sera inclus dans les sauvegardes et pourra être remplacé par une restauration.",
    includeConfirm: "Inclure",
    includeCancel: "Annuler",
    addLabel: "Élément à ignorer",
    addHelp: "Le chemin dans le service, par exemple /data/logs.",
    addButton: "Ajouter",
    addOutside: "Ce chemin n'est pas dans un dossier de données du service.",
    addTooMany: "La liste ne peut pas dépasser {n} éléments.",
    addAlready: "Cet élément est déjà dans la liste.",
    settingsSaved: "Les éléments ignorés sont enregistrés.",
    // L'issue d'une sauvegarde (BR-BACKUP-007, 009, 013).
    resultDone: "Sauvegarde du {date} créée ({size}, vérifiée).",
    resultDoneBare: "La sauvegarde de {name} est créée et vérifiée.",
    resultHotClean:
      "Aucun fichier n'a changé pendant la copie. La cohérence n'est pas garantie pour autant.",
    resultHotChanged:
      "{n} fichiers ont changé pendant la copie : cette sauvegarde peut être incohérente.",
    resultHotChangedOne:
      "1 fichier a changé pendant la copie : cette sauvegarde peut être incohérente.",
    resultSkipped:
      "{n} éléments n'ont pas été archivés (tubes, sockets, autre système de fichiers).",
    resultSkippedOne: "1 élément n'a pas été archivé (tube, socket ou autre système de fichiers).",
    resultNotRestarted:
      "La sauvegarde est faite, mais le service ne repart pas : il reste arrêté. Démarrez-le depuis l'onglet Détail.",
    resultCorrupt: "La sauvegarde n'a pas passé la vérification et a été supprimée. Réessayez.",
    resultNoSpace:
      "Sauvegarde arrêtée : il n'y a pas assez de place sur le disque des sauvegardes.",
    resultAlmostFull: "Sauvegarde arrêtée : le disque est presque plein.",
    resultCancelled: "La sauvegarde a été annulée. Rien n'a été conservé.",
    resultTimeout:
      "La sauvegarde a dépassé 6 heures : elle a été arrêtée et rien n'a été conservé.",
    resultInterrupted:
      "La sauvegarde de {name} a été interrompue. Le résultat n'est pas connu : vérifiez la liste et l'état du service.",
    resultFailed: "La sauvegarde de {name} a échoué. Rien n'a été conservé.",
    resultEngine:
      "La sauvegarde de {name} a échoué : le moteur de conteneurs n'est pas accessible.",
    dismiss: "Fermer",
    // L'issue annoncée par une notification quand l'onglet n'est pas ouvert (BR-BACKUP-007, 009, 013).
    outcome: {
      done: "La sauvegarde de {name} est créée et vérifiée.",
      notRestarted:
        "La sauvegarde de {name} est faite, mais le service ne repart pas : il reste arrêté.",
      corrupt: "La sauvegarde de {name} n'a pas passé la vérification et a été supprimée.",
      noSpace:
        "La sauvegarde de {name} a été arrêtée : il n'y a pas assez de place sur le disque des sauvegardes.",
      almostFull: "La sauvegarde de {name} a été arrêtée : le disque est presque plein.",
      cancelled: "La sauvegarde de {name} a été annulée. Rien n'a été conservé.",
      timeout: "La sauvegarde de {name} a dépassé 6 heures et a été arrêtée.",
      failed: "La sauvegarde de {name} a échoué. Rien n'a été conservé.",
    },
  },

  lifecycle: {
    start: "Démarrer",
    stop: "Arrêter",
    restart: "Redémarrer",
    groupLabel: "Actions sur le service",
    // Aucun geste dans cet état (BR-LIFE-003).
    noContainer:
      "Démarrer, Redémarrer et Arrêter ne sont pas proposés : il n'y a pas de conteneur à piloter.",
    notDrivable: "Hearth ne pilote pas ce service dans son état actuel.",
    // FIX:01M5A5VG2H1ESNN212NNMT2PP0 (BR-LIFE-024) : un service créé hors de Hearth et non adopté n'est pas pilotable, ni proposé, ni accepté.
    notAdopted:
      "Hearth ne pilote pas ce service : il a été créé hors de Hearth et ne lui a pas été confié. Vous pouvez le consulter, mais pas le démarrer, l'arrêter ni le redémarrer d'ici.",
    // Hors spec : le moteur ne peut pas recevoir l'ordre (BR-ENGINE-014).
    engineNotReady: "Indisponible tant que le moteur de conteneurs n'est pas prêt.",
    // Le menu de la ligne (design, écran A2).
    menuLabel: "Actions de {name}",
    menu: "Actions",
    // La fenêtre : titres et boutons de confirmation.
    titleStart: "Démarrer {name}",
    titleStop: "Arrêter {name} ?",
    titleRestart: "Redémarrer {name} ?",
    submitStart: "Démarrer",
    submitStop: "Arrêter le service",
    submitRestart: "Redémarrer le service",
    // L'effet, avec le délai d'arrêt réel du service (BR-LIFE-007, 009).
    effectStop:
      "Le service va recevoir l'ordre de s'arrêter proprement. S'il ne s'est pas arrêté au bout de {delay}, il sera coupé de force. Un programme coupé de force peut perdre ce qu'il n'a pas eu le temps d'enregistrer. Hearth ne peut pas encore envoyer d'ordre de sauvegarde au service.",
    effectStopNoDelay:
      "Le service va recevoir l'ordre de s'arrêter proprement. S'il ne s'arrête pas dans son délai d'arrêt, il sera coupé de force. Un programme coupé de force peut perdre ce qu'il n'a pas eu le temps d'enregistrer. Hearth ne peut pas encore envoyer d'ordre de sauvegarde au service.",
    effectRestart:
      "Le service va être arrêté (ordre propre, puis coupure forcée après {delay}), puis redémarré. Il sera indisponible pendant ce temps.",
    effectRestartNoDelay:
      "Le service va être arrêté (ordre propre, puis coupure forcée s'il ne s'arrête pas dans son délai d'arrêt), puis redémarré. Il sera indisponible pendant ce temps.",
    // Les avertissements propres au service (BR-LIFE-008).
    warnAdopted:
      "Ce service a été créé hors de Hearth : Hearth ne sait pas si ce programme enregistre ses données quand il s'arrête. S'il ne le fait pas, ce qu'il n'a pas enregistré sera perdu. En cas de doute, sauvegardez depuis le serveur avant d'arrêter.",
    warnAlways:
      "Ce service redémarre toujours tout seul : il peut repartir au prochain redémarrage du serveur.",
    warnUnit:
      "Ce service est géré par le système du serveur (unité {unit}) : il repartira au prochain redémarrage du serveur ou à la prochaine application de sa configuration.",
    warnUnitNoName:
      "Ce service est géré par le système du serveur : il repartira au prochain redémarrage du serveur ou à la prochaine application de sa configuration.",
    // Le service a changé sous la fenêtre (BR-LIFE-022).
    stateChanged: "Ce service vient de passer à l'état « {state} ».",
    // Les refus de l'agent (BR-LIFE-013 à 019).
    refusedEngine:
      "Le moteur de conteneurs n'est pas accessible ({state}). Le service n'a pas été modifié.",
    refusedEngineNoState:
      "Le moteur de conteneurs n'est pas accessible. Le service n'a pas été modifié.",
    refusedOther: "Le serveur a refusé l'action. Le service n'a pas été modifié.",
    alreadyRunning: "Le service {name} est déjà en marche.",
    alreadyStopped: "Le service {name} est déjà arrêté.",
    // Le droit retiré, le résultat inconnu (BR-LIFE-020, BR-RESIL-009).
    unknownResult: "Le résultat de cette action n'est pas connu.",
    forbidden: "Le serveur a refusé cette action.",
    // L'issue d'une action, annoncée une fois (BR-LIFE-004, 005, 009, 011, 012, 019, 021).
    outcome: {
      started: "Le service {name} est en marche.",
      stopped: "Le service {name} est arrêté.",
      restarted: "Le service {name} a redémarré.",
      forcedStop: "Le service {name} ne s'est pas arrêté à temps : il a été coupé de force.",
      restartedByHost:
        "Le service {name} est reparti tout seul après son arrêt : une règle de redémarrage du serveur le relance.",
      portInUse:
        "Le service {name} n'a pas pu démarrer : un port qu'il demande est déjà utilisé sur le serveur.",
      stoppedRightAfterStart:
        "Le service {name} s'est arrêté juste après son démarrage. Consultez ses journaux pour en savoir plus.",
      restartFailed: "Le service {name} a été arrêté mais n'a pas pu redémarrer.",
      engineRefused: "Le moteur a refusé l'action. Le service n'a pas été modifié.",
      engineUnavailable:
        "Le moteur de conteneurs n'est pas accessible. Le service n'a pas été modifié.",
      serviceNotFound: "Ce service n'existe plus.",
      timeout:
        "Le moteur n'a pas répondu à temps. Le résultat de l'action sur {name} n'est pas connu.",
      engineLost:
        "Le moteur a cessé de répondre. Le résultat de l'action sur {name} n'est pas connu.",
      agentRestarted: "L'action sur {name} a été interrompue par un redémarrage de l'agent.",
    },
  },
  // L'écart d'un service avec sa description et « Recréer le service » (HRT-307 à HRT-311, BR-EDIT-038 à BR-EDIT-045).
  drift: {
    modified: "Modifié hors de Hearth",
    missing: "Conteneur absent",
    rowLabel: "{name} : {label}",
    join: "{list} et {last}",
    more: "{list} et {n} autre(s)",
    noLimit: "sans limite",
    gigabytes: "{n} Go",
    megabytes: "{n} Mo",
    memoryValues: "mémoire ({observed} sur le serveur, {described} dans Hearth)",
    cpuValues: "processeur ({observed} sur le serveur, {described} dans Hearth)",
    field: {
      memory: "mémoire",
      cpu: "processeur",
      ports: "ports",
      image: "image ou version",
      mounts: "dossiers",
      restart: "redémarrage",
      identity: "identification Hearth",
    },
    recreate: "Recréer le service",
    banner: {
      region: "Écart avec la configuration de Hearth",
      modifiedTitle: "Ce service a été modifié hors de Hearth",
      modifiedText:
        "Le conteneur qui tourne ne correspond plus à la configuration que Hearth connaît. Recréer le service remet le conteneur comme Hearth l'a décrit.",
      differs: "Ce qui diffère",
      reserved: "Réservé aux comptes qui gèrent les services.",
      missingTitle: "Le conteneur de ce service n'existe plus",
      missingText:
        "Hearth connaît toujours le service et garde ses dossiers de données. Rien n'est recréé sans votre demande.",
    },
    dialog: {
      title: "Recréer {name} ?",
      loading: "Lecture de l'état du service…",
      password: "Mot de passe Hearth",
      introRunning:
        "Hearth arrête le service, le recrée tel qu'il est enregistré dans Hearth, puis le relance.",
      introStopped:
        "Hearth recrée le service tel qu'il est enregistré dans Hearth. Il est recréé mais pas démarré.",
      changes: "Ce qui change",
      kept: "Gardés : le nom du service, ses dossiers de données et leur contenu, ses sauvegardes.",
      lost: "Perdus : les journaux de l'exécution actuelle et tout ce qui avait été changé à la main sur le conteneur.",
      keptNoFolders: "Gardés : le nom du service et ses sauvegardes.",
      mountsWarning:
        "Les dossiers de données diffèrent : ce qui a été écrit à l'autre endroit reste sur le disque du serveur, mais le service ne le verra plus après la recréation.",
      imageWarning:
        "Recréer remet l'image enregistrée dans Hearth, souvent une version plus ancienne que celle qui tourne. Un monde déjà converti par une version plus récente peut devenir illisible.",
      imageBackup:
        "Faites une sauvegarde avant de recréer : cette fenêtre se ferme et vous ouvre l'onglet Sauvegardes.",
      imageBackupAction: "Faire une sauvegarde d'abord",
      playersSaved:
        "Les joueurs connectés seront déconnectés. Le monde est enregistré avant l'arrêt.",
      playersSavedNamed:
        "Les joueurs connectés seront déconnectés ({names}). Le monde est enregistré avant l'arrêt.",
      playersNoSaveNamed:
        "Les joueurs connectés seront déconnectés ({names}). Hearth ne peut pas envoyer d'ordre de sauvegarde à ce service : il est arrêté de force après {delay} secondes.",
      namesMoreOne: "{list} et 1 autre",
      namesMore: "{list} et {n} autres",
      playersNoSave:
        "Les joueurs connectés seront déconnectés. Hearth ne peut pas envoyer d'ordre de sauvegarde à ce service : il est arrêté de force après {delay} secondes.",
      noPlayers:
        "Le service sera arrêté (ordre propre, puis coupure forcée après {delay} secondes), puis relancé. Il sera indisponible pendant ce temps.",
      nothing: "Rien à recréer : le service correspond déjà à sa configuration.",
      changed:
        "L'état du service a changé depuis la dernière lecture. Vérifiez ce qui suit, puis confirmez de nouveau.",
      readFailed: "Hearth n'a pas pu lire l'état du service. Réessayez dans un instant.",
      retry: "Relire",
    },
    progress: {
      title: "Recréation de {name}",
      steps: "Étapes de la recréation",
      closeNote:
        "Fermer cette fenêtre n'arrête rien : la recréation continue sur le serveur et reste visible dans les opérations en cours.",
      successRunning:
        "Le service {name} a été recréé et tourne avec la configuration enregistrée dans Hearth.",
      successStopped:
        "Le service {name} a été recréé. Il est arrêté : démarrez-le quand vous voulez.",
      failed: "Le service {name} n'a pas pu être recréé. Il est revenu à son état d'avant.",
      interrupted:
        "La recréation de {name} a été interrompue : l'état du service est à vérifier. Rien n'est relancé tout seul.",
      unknownNow:
        "Le lien avec le serveur est tombé avant la réponse : Hearth ne sait pas si la recréation a eu lieu.",
      unknownAfter: "Rien n'est relancé tout seul. L'issue sera annoncée quand le lien reviendra.",
    },
    refusedChanged:
      "Le service ou sa configuration a changé depuis que vous avez ouvert cette fenêtre. Relisez, puis recommencez.",
    refusedEngine: "Le moteur de conteneurs n'est pas accessible. Le service n'a pas été recréé.",
    refusedGone: "Ce service n'existe plus ou n'est plus géré par Hearth.",
    refusedOther: "Hearth n'a pas pu recréer le service. Rien n'a été modifié.",
    change: {
      memory: "Mémoire : {observed} devient {described}.",
      memoryBare: "Mémoire : revient à la limite enregistrée dans Hearth.",
      cpu: "Processeur : {observed} devient {described}.",
      cpuBare: "Processeur : revient à la limite enregistrée dans Hearth.",
      ports: "Ports : reviennent à ceux enregistrés dans Hearth.",
      image: "Image ou version : revient à celle enregistrée dans Hearth.",
      mounts: "Dossiers : reviennent à ceux enregistrés dans Hearth.",
      restart: "Redémarrage : revient à la règle enregistrée dans Hearth.",
      identity: "Identification Hearth : Hearth remet ses marques sur le conteneur.",
    },
    settings: {
      title: "Vos réglages n'ont pas été enregistrés",
      modifiedBody:
        "Ce service a été modifié hors de Hearth ({list}). Recréez d'abord le service pour qu'il corresponde à sa configuration, puis enregistrez de nouveau. Votre saisie est conservée.",
      modifiedBareBody:
        "Ce service a été modifié hors de Hearth. Recréez d'abord le service pour qu'il corresponde à sa configuration, puis enregistrez de nouveau. Votre saisie est conservée.",
      missingBody:
        "Le conteneur de ce service n'existe plus. Recréez d'abord le service, puis enregistrez de nouveau. Votre saisie est conservée.",
      modified:
        "Vos réglages n'ont pas été enregistrés : ce service a été modifié hors de Hearth ({list}). Recréez d'abord le service pour qu'il corresponde à sa configuration, puis enregistrez de nouveau. Votre saisie est conservée.",
      modifiedBare:
        "Vos réglages n'ont pas été enregistrés : ce service a été modifié hors de Hearth. Recréez d'abord le service pour qu'il corresponde à sa configuration, puis enregistrez de nouveau. Votre saisie est conservée.",
      missing:
        "Vos réglages n'ont pas été enregistrés : le conteneur de ce service n'existe plus. Recréez d'abord le service, puis enregistrez de nouveau. Votre saisie est conservée.",
    },
  },
  serviceDetail: {
    operationRunning: "Opération en cours",
    back: "Retour à la liste",
    region: "Détail du service {name}",
    sections: "Sections du service",
    tabDetail: "Vue d'ensemble",
    tabLogs: "Journaux",
    tabSettings: "Réglages",
    tabBackups: "Sauvegardes",
    loading: "Lecture du service…",
    gone: "Ce service n'existe plus.",
    goneBack: "Retour à la liste",
    recreated: "Un service nommé « {name} » existe de nouveau.",
    openRecreated: "Ouvrir le service {name}",
    // Hors spec : le service ouvert par une adresse n'a jamais été vu par cet écran, son nom est inconnu.
    unnamed: "Service inconnu",
    // Hors spec : noms lus par un lecteur d'écran sur un texte du serveur qui défile dans sa zone.
    nameLabel: "Nom du service",
    general: "Général",
    state: "État",
    lastStop: "Dernier arrêt",
    recentRestarts: "Redémarrages récents",
    created: "Créé le",
    grace: "{n} secondes",
    graceOne: "{n} seconde",
    graceLabel: "Délai d'arrêt",
    exitCode: "Code {code} : {explanation}",
    exitCodeBare: "Code {code}",
    exit0: "terminé normalement",
    exit137: "coupé de force (arrêt forcé ou manque de mémoire)",
    exit143: "arrêt demandé",
    // Hors spec : mots courants à la place du vocabulaire de Docker (revue de la PR 93), l'ancien terme reste entre
    // parenthèses là où il aide à chercher de l'aide.
    imageSection: "Programme et commande",
    image: "Programme (image)",
    command: "Commande",
    commandOfImage: "Commande par défaut du programme",
    // Hors spec : la commande peut porter un secret ; réservée, par prudence, aux comptes qui peuvent gérer les
    // services (décision du propriétaire attendue), et pas lue tant que la liste vient du disque.
    rightUnknown:
      "Visible seulement pour les comptes qui peuvent gérer les services. Votre droit n'est pas connu pour l'instant.",
    commandNotRead: "Pas encore lue : elle se lira quand le lien avec le serveur sera revenu.",
    adoptedNote:
      "Ce service a été créé hors de Hearth : sa configuration reste celle de son créateur.",
    adoptedBy: "Adopté par {by} le {date}",
    // Hors spec : le compte de l'agent n'a pas un nom valide, ou la date manque.
    adoptedOn: "Adopté le {date}",
    adoptedByOnly: "Adopté par {by}",
    reserved: "Réservé aux comptes qui peuvent gérer les services.",
    ports: "Ports",
    noPorts: "Aucun port",
    reachAll: "Joignable depuis : Tout le réseau du serveur",
    reachLocal: "Joignable depuis : Ce serveur seulement",
    mounts: "Dossiers de données",
    noMounts: "Aucun dossier de données",
    serverFolder: "Dossier du serveur",
    inService: "Chemin dans le service",
    // Hors spec : « Volume » est le mot de Docker ; le mot courant est « stockage ».
    volume: "Stockage géré par le moteur",
    mountUnknown: "Emplacement d'un genre inconnu de ce client",
    readWrite: "Lecture et écriture",
    readOnly: "Lecture seule",
    restart: "Redémarrage",
    restartUnlessStopped: "Redémarre tout seul sauf si vous l'arrêtez",
    restartAlways: "Redémarre toujours",
    restartNone: "Ne redémarre pas tout seul",
    restartSupervisor: "Relancé par le système du serveur",
    // Hors spec : la spec ne nomme pas ce mode de redémarrage, ni le cas d'un mode inconnu de ce client.
    restartOnFailure: "Redémarre tout seul seulement s'il s'arrête en erreur",
    restartUnknown: "Hearth ne reconnaît pas la façon dont ce service redémarre.",
    env: {
      // Hors spec : le nom courant d'abord, le terme technique entre parenthèses.
      title: "Réglages (variables d'environnement)",
      reveal: "Révéler les valeurs",
      hide: "Masquer les valeurs",
      reading: "Lecture des valeurs…",
      masked: "Valeurs masquées",
      visible: "Valeurs visibles",
      none: "Aucune variable",
      empty: "(valeur vide)",
      maskedValue: "valeur masquée",
      failed: "Impossible de lire les valeurs. Réessayez.",
      // Hors spec : la section est indisponible tant que le moteur n'est pas prêt.
      engineNotReady: "Indisponible tant que le moteur de conteneurs n'est pas prêt.",
      // Texte du design du lot 1 : près du bouton quand le lien est coupé.
      offline: "Indisponible tant que le serveur est hors ligne.",
      // Hors spec : la liste relue du disque est écrite sans les noms de variables (ils peuvent porter des secrets).
      notRead: "Pas encore lus : ils se liront quand le lien avec le serveur sera revenu.",
      nameLabel: "Nom de la variable",
      valueLabel: "Valeur de la variable",
      // Hors spec : l'agent a coupé la liste au-delà de sa borne.
      omitted: "et {n} autres non listées",
    },
  },
  // Le droit de gérer les services (HRT-78, ADR-0041, BR-GRANT-*). Textes de la spécification
  // `2026-10-13-fonctionnelle-droit-de-gerer-les-services`, reprise mot pour mot. Lecture seule : aucun texte ne
  // laisse entendre que le droit se donne depuis l'application (BR-GRANT-005).
  // Journaux d'un service (HRT-67). Les textes marqués « Hors spec » n'ont pas de formulation validée : à faire valider.
  logs: {
    notice:
      "Les journaux affichent tout ce que le programme écrit, secrets compris. Ne les partagez pas sans les relire.",
    region: "Journaux de {name}",
    regionHint:
      "Flèches haut et bas : ligne précédente ou suivante. Début et Fin : première et dernière ligne.",
    reading: "Lecture des journaux…",
    live: "En direct",
    paused: "En pause",
    stopped: "Arrêté",
    seen: "Vu il y a {age}",
    // Hors spec : le socket de lecture est tombé alors que le lien est bon ; la lecture reprend seule.
    interrupted: "Lecture interrompue. Reprise en cours…",
    waitingOne: "1 nouvelle ligne",
    waitingMany: "{n} nouvelles lignes",
    pause: "Pause",
    resumeLive: "Reprendre le direct",
    backToLive: "Revenir au direct",
    backToLiveCount: "Revenir au direct · {n}",
    // Hors spec : la maquette n'a pas de recherche ni de copie ; posées dans la barre d'état, à valider.
    searchLabel: "Chercher dans les lignes chargées",
    searchPlaceholder: "Chercher",
    searchNone: "Aucun résultat",
    searchCount: "{current} sur {total}",
    searchCountMore: "{current} sur plus de {total}",
    searchPrevious: "Résultat précédent",
    searchNext: "Résultat suivant",
    searchClear: "Effacer la recherche",
    copy: "Copier la sélection",
    copied: "Sélection copiée.",
    copyNothing: "Sélectionne d'abord du texte dans les journaux.",
    copyFailed: "La copie n'a pas marché.",
    errorTag: "Erreur",
    errorTagLabel: "Sortie d'erreur",
    unknownTag: "Inconnue",
    unknownTagLabel: "Source de la ligne inconnue de ce client",
    mixed: "Ce service mélange ses sorties normale et d'erreur : elles ne sont pas distinguables.",
    restarted: "Le service a redémarré à {time}",
    restartedMany: "Le service a redémarré {n} fois depuis {time}",
    restartedUnknown: "Le service a redémarré",
    gapMissing: "Des lignes manquent ici : le moteur ne les a pas gardées.",
    gapUnknown: "Des lignes manquent ici.",
    gapMissingOne: "1 ligne manque ici",
    gapMissingMany: "{n} lignes manquent ici",
    // Hors spec : l'agent compte les lignes perdues quand l'écran lit trop lentement.
    gapSlowOne: "1 ligne manque ici : le service écrit plus vite que l'écran ne peut suivre.",
    gapSlowMany: "{n} lignes manquent ici : le service écrit plus vite que l'écran ne peut suivre.",
    gapSlow: "Des lignes manquent ici : le service écrit plus vite que l'écran ne peut suivre.",
    gapPauseOne: "1 ligne n'a pas été gardée pendant la pause.",
    gapPauseMany: "{n} lignes n'ont pas été gardées pendant la pause.",
    trimmed: "Les lignes plus anciennes ne sont plus affichées (les 5 000 dernières sont gardées).",
    cutSuffix: "… (ligne tronquée, {n} caractères au total)",
    // Hors spec : repli d'une ligne très longue.
    foldMore: "Afficher la suite ({n} caractères de plus)",
    foldLess: "Replier la ligne",
    foldedLine: "Début de la ligne, {n} caractères au total",
    timeUnknown: "Heure inconnue",
    activeLine: "Ligne du {time}",
    activeLineText: "Ligne du {time} : {text}",
    emptyTitle: "Ce service n'a encore rien écrit",
    emptyText: "Les lignes apparaîtront ici dès que le programme en écrira.",
    emptyQuiet: "Le serveur n'a encore rien écrit. Ses lignes et vos commandes apparaîtront ici.",
    stoppedBanner:
      "Ce service est arrêté. Aucune nouvelle ligne n'arrivera tant qu'il ne redémarre pas.",
    stoppedCode: "S'est arrêté avec le {code} il y a {age}.",
    stoppedCodeNoAge: "S'est arrêté avec le {code}.",
    codeWords: "code {code} ({explanation})",
    codeBare: "code {code}",
    waiting: "En attente du service",
    stateUnknown: "État du service inconnu",
    notKept:
      "Le moteur n'a pas gardé les journaux de ce service : son conteneur est supprimé à chaque arrêt.",
    gone: "Ce service n'existe plus. Les lignes affichées sont les dernières reçues.",
    deploying:
      "Ce service n'existe pas encore. Les journaux seront disponibles dès qu'il sera créé.",
    // Hors spec : le moteur n'est pas prêt (la maquette prévoit le panneau du moteur en ligne, pas réutilisé ici).
    engineNotReady:
      "Le moteur de conteneurs n'est pas prêt. Les journaux reviendront dès qu'il le sera.",
    engineStale: "Les lignes affichées sont celles d'avant la panne du moteur.",
    unreadable:
      "Le moteur ne permet pas de relire les journaux de ce service : il les envoie ailleurs que dans ses propres fichiers.",
    serverLimit:
      "Trop de journaux sont ouverts en même temps sur ce serveur (10). Ferme un autre onglet Journaux pour ouvrir celui-ci.",
    accountLimit:
      "Tu lis déjà les journaux de 3 services. Ferme un onglet Journaux pour en ouvrir un autre.",
    // Hors spec : le frein aux ouvertures en rafale (12 par minute) n'a pas de maquette.
    rateLimited:
      "Tu as ouvert beaucoup de journaux en peu de temps. Attends {n} s avant de réessayer.",
    rateLimitedOne:
      "Tu as ouvert beaucoup de journaux en peu de temps. Attends 1 s avant de réessayer.",
    rateLimitedDone: "Tu peux réessayer.",
    failed: "Impossible de lire les journaux pour le moment.",
    gaveUp:
      "La lecture a été coupée plusieurs fois de suite et ne reprend plus seule. Clique sur Réessayer quand le serveur répond.",
    readsFull:
      "Trois lectures de journaux sont déjà ouvertes depuis ce PC pour ce serveur. Une lecture oubliée se ferme seule en moins d'une minute : attends un peu, puis réessaie.",
    closedHidden:
      "La lecture a été arrêtée pendant que la fenêtre était fermée, et les lignes ont été effacées. Clique sur Reprendre pour relire.",
    closedIdle:
      "La lecture a été arrêtée parce que l'application ne répondait plus, et les lignes ont été effacées. Clique sur Reprendre pour relire.",
    closedServer:
      "La lecture a été arrêtée parce que le lien avec ce serveur a changé, et les lignes ont été effacées. Clique sur Reprendre pour relire.",
    resume: "Reprendre",
    // Hors spec : fins que la spec ne décrit pas.
    sessionEnded: "Ta session est terminée. Reconnecte-toi pour lire les journaux.",
    unsupported: "Cet agent est trop ancien pour envoyer les journaux. Mets-le à jour.",
    stopReading: "La lecture des journaux s'est arrêtée.",
    notConnected: "Le lien avec le serveur est coupé. Les journaux reviendront avec lui.",
    retry: "Réessayer",
    retrying: "Nouvelle tentative…",
  },
  // HRT-146 : curseurs de mémoire et de processeur à la création (BR-RES-004, BR-RES-037 à BR-RES-039).
  resources: {
    unitMb: "{n} Mo",
    unitGb: "{n} Go",
    unitCore: "{n} cœur",
    unitCores: "{n} cœurs",
    region: "Ressources du service",
    memory: "Mémoire",
    cpu: "Processeur",
    memorySlider: "Mémoire, curseur",
    cpuSlider: "Processeur, curseur",
    memoryField: "Valeur exacte",
    cpuField: "Valeur exacte",
    memoryUnit: "Unité de la mémoire",
    unitMoOption: "Mo",
    unitGoOption: "Go",
    unitCoresSuffix: "cœurs",
    memoryEmpty: "Indiquez la mémoire du service.",
    cpuEmpty: "Indiquez le processeur du service.",
    memoryRange: "La mémoire se règle entre {min} et {max}.",
    cpuRange: "Le processeur se règle entre 0,25 et {n} cœurs, par pas de 0,25.",
    recommended: "Recommandé : {value} ({proof}).",
    proofMeasured: "mesuré",
    proofPublisher: "chiffre de l'éditeur",
    proofMeasuredIdle: "mesuré au repos",
    proposed:
      "Hearth ne connaît pas cette application et propose {value}. Montez ce chiffre si elle en demande plus.",
    belowRecommended: "Sous la mémoire recommandée : le serveur peut ralentir ou s'arrêter.",
    noCapacity:
      "Hearth n'a pas pu lire les limites de ce serveur. Le service ne peut pas être envoyé sans elles.",
  },
  // Le Catalogue et l'installation d'un serveur de jeu depuis une fiche (HRT-102, BR-FICHE-*). Les libellés, bornes et
  // choix d'une fiche viennent de la fiche ; ici ne sont que les phrases autour.
  catalogue: {
    label: "Fiches de serveurs de jeu",
    deliveredWith: "Livrée avec Hearth {version}",
    deliveredWithBare: "Livrée avec Hearth",
    subtitle:
      "Choisissez un jeu. Hearth installe son serveur sur {server} et vous donne l'adresse à transmettre à vos joueurs.",
    searchLabel: "Chercher un jeu",
    filtersLabel: "Filtrer les jeux",
    filterAll: "Tous les jeux {n}",
    filterReady: "Prêts à installer {n}",
    filterSoon: "Bientôt {n}",
    haveServer: "J'ai déjà un serveur de jeu",
    readyTitle: "Prêts à installer",
    readyText:
      "Essayés par Hearth sur une vraie machine. Chaque fiche dit comment son jeu enregistre son monde avant l'arrêt.",
    soonTitle: "Bientôt dans Hearth",
    soonText:
      "Leur fiche existe, mais un point reste à régler avant de vous les proposer. Il est écrit sur chaque carte.",
    badgeReady: "Prêt à installer",
    badgeSoon: "Bientôt",
    noMatch: "Aucun jeu ne correspond à « {text} ». Essayez un autre nom.",
    noMatchHere: "« {text} » existe, mais le filtre choisi le cache.",
    showAll: "Afficher tous les jeux",
    emptyList: "Aucun jeu dans cette liste pour l'instant.",
    footer:
      "Fiches livrées avec Hearth {version}. Chaque fiche est écrite par la personne qui publie Hearth et installe une image publique sur votre serveur.",
    footerBare:
      "Fiches livrées avec Hearth. Chaque fiche est écrite par la personne qui publie Hearth et installe une image publique sur votre serveur.",
    imageAlt: "Image du jeu {name}",
    see: "Voir la fiche",
    seeLabel: "Voir la fiche de {name}",
    refused:
      "{n} fiche(s) écartée(s) : leur contenu n'est pas accepté. Mettez Hearth à jour ou réinstallez-le.",
    unreadable:
      "Fiches venues d'une version de Hearth plus récente que ce client, que celui-ci ne peut pas lire : {n}. Mettez le client à jour.",
    emptyTitle: "Aucune fiche n'est disponible sur ce serveur.",
    emptyText: "Ce serveur ne propose aucun serveur de jeu à installer pour le moment.",
    oldAgent: "Ce serveur doit être mis à jour pour proposer des fiches.",
    oldAgentLink: "Voir la mise à jour de l'agent",
    loading: "Lecture du catalogue en cours.",
    readFailed: "Impossible de lire le catalogue de ce serveur.",
    noServer: "Ce jeu n'a pas de serveur pour ce système.",
    waitingTitle: "En attente du serveur",
    waitingText: "Le catalogue s'affichera dès que ce serveur sera joignable.",
  },
  fiche: {
    // Les quatre faits clés du bandeau et « Ce qu'il faut pour ce jeu » (HRT-242, BR-FICHE-004).
    facts: {
      disk: "{n} d'espace disque",
      diskUnverified: "Espace disque non vérifié",
      portsNone: "Aucun port à ouvrir",
      portsOne: "Un seul port à ouvrir : {port}",
      portsMany: "{k} ports à ouvrir : {list}",
      start: "Premier démarrage : jusqu'à {d} minutes",
      startUnknown: "Premier démarrage : durée non précisée",
      proofMeasured: "Mesuré par Hearth.",
      proofIdle: "Mesuré sans joueur : il en faut plus avec des joueurs.",
      proofPublisher: "Selon l'éditeur, non mesuré par Hearth.",
      proofNone: "Non vérifié par Hearth.",
      sectionTitle: "Ce qu'il faut pour ce jeu",
      placeTitle: "Place sur votre serveur",
      lineMemory: "Mémoire : il faut {n}, {server} en a {m}. {proof}",
      lineMemoryBare: "Mémoire : il faut {n}. {proof}",
      // Deux chiffres qui diffèrent : chacun dit ce qu'il est (revue UX v2, N7).
      lineMemoryBoth: "Mémoire : {min} au minimum, {rec} conseillés, {server} en a {m}. {proof}",
      lineMemoryBothBare: "Mémoire : {min} au minimum, {rec} conseillés. {proof}",
      lineMemoryUnverified:
        "Mémoire : non vérifiée. Hearth ne peut pas dire combien ce jeu en demande.",
      lineDisk: "Espace disque : {n}. {proof}",
      lineDiskUnverified:
        "Espace disque : non vérifié. Hearth ne peut pas dire quelle place ce jeu prend.",
      lineCpu:
        "Processeur : non vérifié. Hearth ne peut pas dire combien ce jeu en demande ; {server} a {c} cœurs.",
      lineCpuBare: "Processeur : non vérifié. Hearth ne peut pas dire combien ce jeu en demande.",
      tableShow: "Voir le tableau des chiffres et leurs preuves",
      tableHide: "Masquer le tableau des chiffres",
      playersTitle: "Pour que vos joueurs se connectent",
      playersOne: "Un seul port sert au jeu : {port}. Vous pourrez le changer à l'installation.",
      playersMany: "Ces ports servent au jeu : {list}. Vous pourrez les changer à l'installation.",
      playersNone: "Aucun port n'est à ouvrir pour ce jeu.",
      playersHome:
        "Les joueurs de votre réseau maison se connectent directement. Pour vos amis d'internet, vous ouvrirez le port sur votre box, vers {server}. Hearth vous donnera l'adresse à leur envoyer.",
      playersHomeBare:
        "Les joueurs de votre réseau maison se connectent directement. Pour vos amis d'internet, vous ouvrirez le port sur votre box. Hearth vous donnera l'adresse à leur envoyer.",
      startStopTitle: "Premier démarrage et arrêt",
      settingsTitle: "Les réglages du jeu",
      settingsMore:
        "Voir les {n} autres réglages, modifiables après l'installation, dans l'onglet Réglages.",
      settingsCount:
        "{n} questions à l'installation, {m} réglages modifiables ensuite dans l'onglet Réglages du serveur de jeu.",
    },
    // La mémoire d'une fiche en une phrase avec sa preuve (HRT-237, HRT-241, BR-FICHE-064).
    memory: {
      advised: "{n} de mémoire conseillés",
      needs: "{n} de mémoire",
      idle: "{n} de mémoire mesurés sans joueur",
      publisher: "{n} de mémoire selon l'éditeur, non mesurés par Hearth",
      unverified: "Mémoire nécessaire non vérifiée par Hearth",
      serverHas: ", {server} en a {m}",
    },
    // Reprendre un monde existant (HRT-106, BR-MONDE-*). Vouvoiement, phrases complètes.
    // L'aide « J'ai déjà un serveur de jeu » (HRT-106, BR-MONDE-021) : aucun jeu ni dossier nommé.
    help: {
      intro:
        "Votre serveur de jeu tourne déjà, lancé par le système de votre serveur. Voici comment l'amener dans Hearth sans risquer votre partie.",
      stepsLabel: "Les trois temps",
      tryTitle: "1. Essayer",
      tryText:
        "Installez le même jeu depuis sa fiche, sur un autre port, en reprenant une copie de votre monde. Votre ancien serveur reste en place. Testez avec vos joueurs.",
      tryLink: "Ouvrir le Catalogue",
      switchTitle: "2. Basculer",
      switchText:
        "Quand le résultat vous convient, arrêtez l'ancien serveur, retirez-le de la configuration de votre serveur, puis donnez à votre nouveau service le port habituel.",
      adoptTitle: "3. Facultatif : adopter",
      adoptText:
        "Adoptez le service existant. Rien ne change pour lui : vous le voyez, vous pouvez l'arrêter, le relancer et lire ses journaux. Sa configuration reste celle de votre serveur.",
      adoptButton: "Adopter un service existant",
      advice:
        "Conseil : laissez Hearth piloter seul ce serveur. Deux outils qui lancent des conteneurs se partagent le processeur et la mémoire sans se voir. Adopter ne bloque rien.",
      stayTitle: "Si vous restez adopté",
      stayText:
        "Vous gardez votre configuration telle quelle. Vous ne pouvez pas régler ses ressources depuis Hearth, ni lui faire enregistrer son monde avant un arrêt, ni modifier ses réglages.",
      moveTitle: "Si vous basculez",
      moveText:
        "Vous gagnez les ressources au curseur, la modification, l'enregistrement du monde avant l'arrêt quand la fiche du jeu sait le demander, l'adresse des joueurs, le mot de passe et tous les réglages du jeu, modifiables dans l'onglet Réglages. Vous perdez les réglages que la fiche ne reprend pas, la déclaration dans la configuration de votre serveur et l'ancien emplacement des données.",
      neverTitle: "Ce qui ne change jamais.",
      neverText:
        "Votre monde d'origine et vos sauvegardes existantes ne sont ni lus, ni copiés, ni modifiés, ni effacés, hors le monde que vous choisissez de reprendre : celui-là est copié, jamais déplacé.",
      foldersTitle: "Conseil d'ouverture des dossiers.",
      foldersText:
        "Faites ouvrir aux services le dossier qui contient le monde, pas son dossier parent, et pas vos dossiers de sauvegardes.",
      foot: "Si votre jeu n'a pas de fiche dans le Catalogue, seule l'adoption est possible.",
      link: "J'ai déjà un serveur de jeu",
    },
    world: {
      title: "Monde",
      legend: "Monde du serveur",
      new: "Créer un nouveau monde",
      newHelp: "Le jeu crée un monde neuf au premier démarrage.",
      existing: "Reprendre un monde existant",
      existingHelp:
        "Hearth copie un monde déjà présent sur ce serveur. Le monde d'origine n'est pas modifié.",
      noFolder:
        "Aucun dossier du serveur n'est ouvert aux services. Un administrateur du serveur peut en ouvrir un dans la configuration de l'agent Hearth.",
      change: "Changer de monde",
      measuring: "Mesure du monde en cours…",
      copyOf: "Copie de {size} dans {files}.",
      inspectFailed: "Le monde n'a pas pu être mesuré. Choisissez-le de nouveau pour réessayer.",
      noRoom:
        "La copie demande {needed} et il ne reste que {free} sur le disque. Libérez de la place avant de continuer.",
      noRoomBare: "Le disque n'a pas assez de place pour copier ce monde.",
      noRoomReason: "Le disque n'a pas assez de place pour copier ce monde.",
      neverDeleted:
        "Hearth ne supprime jamais le monde d'origine. Vous pourrez le supprimer vous-même après avoir contrôlé le résultat.",
      coherence:
        "Si un jeu écrit dans ce monde pendant la copie, la copie peut être incohérente. Arrêtez d'abord le jeu qui s'en sert.",
      keepIfChanged: "Garder la copie si des fichiers changent pendant la copie",
      carried:
        "Le nom du monde et les réglages que le monde décide sont ceux du monde repris : cette page ne les demande pas.",
      otherPort: "Pour essayer avant de remplacer votre ancien serveur, gardez un autre port.",
      pick: "Choisissez un monde à reprendre",
      empty: "Aucun monde trouvé dans les dossiers ouverts aux services.",
      unusable: "Le nom de ce monde n'est pas accepté par ce jeu.",
      chooseLabel: "Choisir le monde {name}",
      choose: "Choisir",
      truncated: "La recherche s'est arrêtée à {n} éléments : des mondes peuvent manquer.",
      unreadable: "Un dossier ouvert aux services n'a pas pu être lu.",
      missing: "Choisissez un monde à reprendre.",
      sumTitle: "Monde repris",
      sumFolder: "Dossier : {folder}",
      unmeasured: "non mesuré",
      fileOne: "1 fichier",
      files: "{count} fichiers",
      atLeast: "au moins {size}",
      andMore: "{list} et {n} autres",
      notCopied: "Éléments non copiés ({count}) : {list}. Ils restent où ils sont.",
      skipped: "Liens et fichiers spéciaux non copiés ({count}) : {list}.",
      versionWarning:
        "Hearth ne peut pas savoir avec quelle version du jeu ce monde a été enregistré. Un monde enregistré par une version plus récente peut ne pas se charger.",
      cancelResume: "Annuler la reprise",
      copyFailed:
        "La copie du monde n'a pas abouti. Rien n'a été créé et le monde d'origine n'a pas été touché.",
      refusals: {
        unknownFolder: "Ce dossier n'est plus ouvert aux services.",
        badPath: "Ce chemin n'est pas valable.",
        notAWorld: "Ce n'est pas un monde que ce jeu reconnaît.",
        notFound: "Ce monde n'existe plus.",
        gone: "Ce monde n'existe plus. Rien n'a été créé.",
        tooBig: "Ce monde est trop gros pour être repris.",
        nameUnusable: "Le nom de ce monde n'est pas accepté par ce jeu.",
        unreadable: "Ce monde n'a pas pu être lu.",
        other: "Ce monde ne peut pas être repris.",
        unavailable: "Ce serveur ne sait pas reprendre un monde. Mettez l'agent à jour.",
        notSupported: "Ce type de monde ne se reprend pas encore.",
        versionNotUnderstood: "Confirmez que vous comprenez le risque lié à la version du jeu.",
        heavyIo:
          "Une reprise de monde, une sauvegarde ou une restauration est déjà en cours sur ce serveur. Attendez sa fin.",
      },
    },
    back: "Retour au catalogue",
    notFoundTitle: "Cette fiche n'est pas proposée par ce serveur.",
    notFoundText:
      "Elle a peut-être été retirée, ou ce serveur ne la propose pas. Revenez au catalogue.",
    readFailed: "Impossible de lire cette fiche.",
    unreadable:
      "Cette fiche contient des éléments que ce client ne sait pas lire : elle ne peut pas être installée d'ici. Mettez le client à jour.",
    notInstallable: "Ce jeu n'a pas de serveur pour ce système.",
    trust:
      "Cette fiche a été écrite par la personne qui publie Hearth. Elle fait tourner une image publique sur votre serveur, avec les droits d'un service ordinaire.",
    digest: "Empreinte de la fiche",
    goToQuestion: "Aller au champ",
    install: "Installer…",
    installHelp:
      "Le formulaire des réglages s'affiche : vous choisissez, puis vous vérifiez avant de lancer.",
    installProposed: "Installation rapide",
    installProposedHelp:
      "L'installation se fait avec les valeurs recommandées, sans remplir le formulaire. Vous vérifiez le récapitulatif avant de lancer.",
    sectionNeeds: "Ce qu'il faut pour ce jeu",
    sectionSettings: "Les réglages du jeu",
    technicalDetails: "Détails techniques",
    // Les cartes de la fiche
    cardImage: "Image",
    cardPorts: "Ports",
    cardFolders: "Dossiers",
    cardResources: "Ressources",
    cardDisk: "Espace disque",
    cardDownloads: "Téléchargements",
    cardStop: "Arrêt du jeu",
    cardQuestions: "Questions",
    cardImposed: "Ce que cette fiche impose",
    cardAgreements: "Contrat de licence",
    imageVersion: "Version : {version} (la seule proposée par cette fiche).",
    imageRegistry: "Registre : {registry}",
    imageRegistryDefault: "Registre : le registre public par défaut",
    imageDigest: "Empreinte de l'image :",
    imageNoDigest: "Empreinte de l'image : non relevée.",
    portsHead: "Ports de la fiche",
    colPort: "Port du jeu",
    colProtocol: "Protocole",
    colRole: "Rôle",
    colPublish: "Publication",
    portRole: {
      game: "Port du jeu",
      query: "Port de requêtes",
      voice: "Port vocal",
      web_admin: "Administration web",
      remote_console: "Console à distance",
      other: "Autre port",
    },
    portPublish: {
      always: "Toujours publié",
      optional: "Facultatif",
      never: "Jamais publié",
    },
    foldersNote:
      "Chaque dossier est géré par Hearth, sur ce serveur. Le chemin est celui du dossier dans le service.",
    folderRole: {
      world: "Le monde",
      game_files: "Les fichiers du jeu",
      config: "La configuration",
      logs: "Les journaux du jeu",
      mods: "Les mods",
      packs: "Les packs de mods (en lecture seule)",
      data: "Les données",
    },
    folderRoleOther: "Un dossier du jeu",
    folderBackup: "Inclus dans les sauvegardes",
    folderNoBackup: "Hors des sauvegardes",
    // Ressources
    resHead: "Besoins de la fiche et de ce serveur",
    resCpu: "Processeur",
    resMemory: "Mémoire",
    resDisk: "Espace disque",
    colMin: "Minimum",
    colRecommended: "Recommandé",
    colThisServer: "Ce serveur",
    notVerified: "Non vérifié",
    notApplicable: "Sans objet",
    colProof: "Preuve",
    thisServerUnread: "Pas encore lu",
    diskAtInstall: "Lu à l'installation",
    seeSource: "Voir la source",
    seeSourceLabel: "Voir la source du chiffre de l'éditeur ({resource})",
    proof: {
      measured: "Mesuré par Hearth",
      measured_idle: "Mesuré au repos",
      publisher: "Chiffre de l'éditeur",
      unmeasured: "Non vérifié",
    },
    tooSmallMemory:
      "Votre serveur est trop petit pour ce jeu : il faut au moins {needed} de mémoire et il en a {has}.",
    tooSmallCpu:
      "Votre serveur est trop petit pour ce jeu : il faut au moins {needed} de processeur et il en a {has}.",
    tooSmallMeasured: "Ce minimum a été mesuré par les essais de Hearth.",
    tooSmallIdle:
      "Ce minimum est la mémoire que le jeu prend au repos, mesurée par les essais de Hearth. Avec des joueurs, il en faut plus.",
    publisherAboveMemory:
      "L'éditeur du jeu annonce au moins {needed} de mémoire et votre serveur en a {has}. Hearth n'a pas mesuré ce chiffre.",
    publisherAboveCpu:
      "L'éditeur du jeu annonce au moins {needed} de processeur et votre serveur en a {has}. Hearth n'a pas mesuré ce chiffre.",
    unprovenMemory:
      "Mémoire nécessaire : non vérifiée. Hearth ne peut pas dire si votre serveur est assez grand.",
    unprovenCpu:
      "Processeur nécessaire : non vérifié. Hearth ne peut pas dire si votre serveur est assez grand.",
    coversMemory: "Votre serveur couvre la mémoire recommandée.",
    belowMemory: "Votre serveur couvre le minimum mais pas la mémoire recommandée.",
    coversCpu: "Votre serveur couvre le processeur recommandé.",
    belowCpu: "Votre serveur couvre le minimum mais pas le processeur recommandé.",
    diskNeeded: "{size} nécessaires pour installer ce jeu.",
    diskUnproven:
      "Espace nécessaire : non vérifié. Hearth ne peut pas dire de combien le jeu a besoin.",
    resNothingKnown:
      "Hearth ne connaît pas les besoins de ce jeu en processeur, en mémoire ni en espace disque.",
    resThisServerHas: "Votre serveur offre {cpu} et {memory} de mémoire.",
    // Téléchargements, premier démarrage
    downloadKnown:
      "Au premier démarrage, le jeu télécharge ce qui suit : {what} (environ {size}), depuis {source}. Cela peut prendre longtemps.",
    downloadUnknown:
      "Au premier démarrage, le jeu télécharge ce qui suit : {what}, depuis {source}. Hearth ne connaît pas la taille du téléchargement. Cela peut prendre longtemps.",
    downloadNone: "Cette fiche ne déclare aucun téléchargement au premier démarrage.",
    firstStartLong:
      "Le premier démarrage peut prendre longtemps : Hearth attend jusqu'à {duration}.",
    firstStartStages: "Étapes que Hearth reconnaît dans les journaux du jeu : {list}.",
    firstStartWorld: "Au premier démarrage, le jeu génère aussi son monde.",
    // Arrêt du jeu
    stopSequence:
      "Ce jeu n'enregistre pas son monde en s'arrêtant : Hearth lui demande de l'enregistrer avant.",
    stopUntested:
      "Ce jeu n'enregistre pas son monde en s'arrêtant, et Hearth ne peut pas encore lui demander de le faire. Seul l'enregistrement automatique du jeu protège votre monde.",
    stopSignal: "Ce jeu enregistre son monde en s'arrêtant. Il lui faut jusqu'à {delay}.",
    stopGrace: "Le délai d'arrêt est de {delay}.",
    stopUnknown: "Hearth ne sait pas comment ce jeu enregistre son monde à l'arrêt.",
    seconds: "{n} secondes",
    minutes: "{n} minutes",
    hours: "{n} heures",
    // Questions
    questionsCount: "{n} question(s) posée(s) à l'installation, huit au plus.",
    questionsNone: "Cette fiche ne pose aucune question à l'installation.",
    kind: {
      text: "Texte",
      secret: "Secret, jamais affiché",
      int: "Nombre entier",
      bool: "Oui ou non",
      choice: "Choix dans une liste",
      id_list: "Liste d'identifiants",
      opaque: "Texte libre",
      unknown: "Valeur",
    },
    proposedValue: "La valeur proposée est {value}.",
    noProposedValue: "La fiche ne propose aucune valeur.",
    bounds: "Le nombre est compris entre {min} et {max}.",
    boundsMin: "Le nombre est d'au moins {min}.",
    boundsMax: "Le nombre est d'au plus {max}.",
    choicesList: "Les choix sont : {list}.",
    frozen: "Ce réglage ne pourra plus être changé après la création du monde.",
    // Ce que la fiche impose
    imposedCount: "{n} réglage(s) posé(s) par la fiche à votre place.",
    imposedNone: "Cette fiche ne pose aucun réglage à votre place.",
    imposedSee: "Voir ce que la fiche impose",
    imposedTitle: "Ce que cette fiche impose",
    imposedColSetting: "Réglage",
    imposedColValue: "Valeur",
    imposedColWhy: "Pourquoi",
    imposedComputed: "Calculée par Hearth",
    secretMask: "••••••••",
    // Contrat
    agreementRead: "Lire le contrat",
    // L'installation
    installTitle: "Installer {name}",
    close: "Fermer",
    stepsLabel: "Étapes de l'installation",
    stepAnswers: "Réglages",
    stepResources: "Mémoire et processeur",
    stepVerify: "Vérifiez avant de lancer",
    loading: "Lecture de la fiche en cours.",
    next: "Continuer",
    previous: "Retour",
    cardVariant: "Variante",
    variantLabel: "Variante du serveur",
    variantFrozen: "Ne pourra plus être changée : il faudrait installer un autre serveur.",
    cardName: "Nom de votre serveur de jeu",
    nameHelp:
      "C'est le nom que vous verrez dans Hearth. Lettres, chiffres, tirets et points. Un même jeu peut être installé plusieurs fois sous des noms différents.",
    // L'encart de résumé de l'étape « Réglages » (HRT-244)
    aside: {
      heading: "{game} sur {server}",
      address: "Adresse prévue pour vos joueurs :",
      nothingCreated: "Rien n'est créé avant l'étape « Vérifiez avant de lancer ».",
    },
    fixField: "Corrigez le champ « {label} » pour continuer.",
    portFieldLabel: "Port du jeu",
    cardQuestionsAsk: "L'essentiel",
    cardAdvanced: "Réglages avancés",
    advancedList: "Réglages avancés : {list}",
    advancedMore: "Réglages avancés : {list}, et {k} autres",
    advancedHelp: "Les valeurs proposées conviennent à la plupart des parties.",
    backToFiche: "Retour à la fiche",
    cardPort: "Port du jeu",
    cardPorts2: "Ports du jeu",
    portHelp: "Le port que vos joueurs utiliseront pour se connecter.",
    portChanged: "Ce port est celui que vos joueurs devront utiliser.",
    portOptional: "Publier aussi ce port ({role})",
    portRequired: "Indiquez le port du serveur.",
    portNotNumber: "Le port doit être un nombre entier.",
    portRange: "Le port doit être compris entre 1024 et 65535.",
    portDuplicate: "Deux ports ne peuvent pas porter le même numéro.",
    portPlaceholder: "Numéro du port",
    portLabel: "{role}",
    versionFixed:
      "Hearth installe toujours la même image du programme serveur : elle ne se choisit pas.",
    noPassword:
      "Aucun mot de passe : toute personne qui peut joindre ce port peut rejoindre la partie.",
    tokenHelp:
      "Ce jeton est propre à ce serveur de jeu. Vous le créez sur le site de la plateforme. Il ne donne pas accès à votre compte, et vous pouvez le révoquer là-bas.",
    tokenOpen: "Ouvrir le site de la plateforme",
    tokenNeeded: "Ce jeu a besoin d'un jeton de serveur.",
    secretHint: "Il est masqué ici et n'est jamais écrit dans le journal d'activité.",
    charsetFileStem: "Lettres, chiffres, tirets et soulignés seulement.",
    charsetArgSafe:
      "Écrivez des lettres sans accent, des chiffres, des points, des tirets ou des tirets bas.",
    // Un caractère refusé dit en mots (`fiche/character.ts`) : une espace ne se voit pas.
    character: {
      accented: "la lettre accentuée « {character} »",
      other: "le caractère « {character} »",
      invisible: "le caractère invisible {code}",
      names: {
        space: "l'espace",
        tab: "la tabulation",
        nbsp: "l'espace insécable",
        exclamation: "le point d'exclamation",
        question: "le point d'interrogation",
        period: "le point",
        comma: "la virgule",
        semicolon: "le point-virgule",
        colon: "les deux-points",
        apostrophe: "l'apostrophe",
        quote: "le guillemet",
        guillemetOpen: "le guillemet ouvrant",
        guillemetClose: "le guillemet fermant",
        hyphen: "le tiret",
        underscore: "le souligné",
        slash: "la barre oblique",
        backslash: "la barre oblique inverse",
        pipe: "la barre verticale",
        parenOpen: "la parenthèse ouvrante",
        parenClose: "la parenthèse fermante",
        bracketOpen: "le crochet ouvrant",
        bracketClose: "le crochet fermant",
        braceOpen: "l'accolade ouvrante",
        braceClose: "l'accolade fermante",
        less: "le signe inférieur",
        greater: "le signe supérieur",
        at: "l'arobase",
        hash: "le dièse",
        ampersand: "l'esperluette",
        asterisk: "l'astérisque",
        plus: "le signe plus",
        equals: "le signe égal",
        percent: "le signe pourcentage",
        dollar: "le dollar",
        tilde: "le tilde",
        caret: "l'accent circonflexe",
        backtick: "l'accent grave",
      },
    },
    yes: "Oui",
    no: "Non",
    fixAnswers: "Corrigez les champs signalés pour continuer.",
    loadingReason: "La fiche est en cours de lecture.",
    tooSmallReason: "Votre serveur est trop petit pour ce jeu.",
    noSpaceReason: "Il n'y a pas assez de place pour installer ce jeu.",
    unreadableReason: "Cette fiche ne peut pas être installée d'ici.",
    unavailableReason: "Cette fiche ne peut pas être installée sur ce serveur.",
    answerIssue: {
      required: "Ce champ est requis.",
      tooShort: "Ce texte doit faire au moins {min} caractères.",
      tooLong: "Ce texte ne peut pas dépasser {max} caractères.",
      multiline: "Ce texte doit tenir sur une seule ligne.",
      charset: "Ce texte contient un caractère que ce jeu ne sait pas lire : {name}.",
      charsetSuggest: "Essayez « {suggestion} ».",
      charsetBare: "Ce texte contient un caractère que ce jeu ne sait pas lire.",
      notInteger: "Écrivez un nombre entier.",
      range: "Le nombre doit être compris entre {min} et {max}.",
      rangeMin: "Le nombre doit être au moins {min}.",
      rangeMax: "Le nombre doit être au plus {max}.",
      badChoice: "Choisissez une valeur de la liste.",
    },
    // Étape Ressources
    resourcesTitle: "Ressources du serveur de jeu",
    memoryUnproven:
      "Hearth n'a pas de chiffre vérifié pour ce jeu : il propose {value} par prudence. Montez ce chiffre si le jeu en demande plus.",
    proofUnmeasuredShort: "non vérifié",
    resourcesCpuUnknown: "Hearth ne sait pas combien de processeur ce jeu demande.",
    resourcesClamped: "Recommandé : {value}, ramené à la capacité de votre serveur.",
    resourcesMinimum: "Minimum de la fiche : {value} ({proof}).",
    resourcesCpuRecommended: "Processeur recommandé : {value} ({proof}).",
    remaining:
      "Il reste {available} de mémoire disponible sur votre serveur ({recommended} recommandés pour ce jeu).",
    remainingUnknown:
      "Il reste {available} de mémoire disponible sur votre serveur. Hearth ne sait pas combien ce jeu en demande.",
    overCommitted:
      "Cette limite dépasse la mémoire disponible : il en reste {available}. Vous devrez le confirmer à l'étape suivante.",
    belowMinimum:
      "Cette limite est sous le minimum de la fiche : le jeu risque de ne pas démarrer ou d'être coupé.",
    noSpaceMeasured:
      "Il faut au moins {needed} d'espace libre pour installer ce jeu et il en reste {free}. Libérez {missing} puis réessayez.",
    noSpacePublisher:
      "L'éditeur annonce environ {needed} d'espace pour installer ce jeu et il en reste {free}. Hearth n'a pas mesuré ce chiffre.",
    diskFree: "{size} libres sur le disque des images.",
    // La fenêtre « Vérifiez avant de lancer »
    summaryTitle: "Vérifiez avant de lancer",
    summarySubmit: "Installer le serveur de jeu",
    summaryBack: "Retour",
    // L'écran de fin d'une installation (HRT-247, BR-FICHE-066)
    done: {
      titleRunning: "Le serveur de jeu « {name} » est en marche.",
      titleStarting: "Le serveur de jeu « {name} » démarre.",
      startingText:
        "Le premier démarrage peut prendre jusqu'à {d} minutes. Vous pouvez déjà copier l'adresse : elle marchera dès que le jeu sera prêt.",
      next: "Il ne reste qu'à envoyer l'adresse à vos joueurs. Vous retrouvez tout ceci dans le détail du serveur de jeu.",
      nextWorld:
        "Le monde « {world} » est créé. Il ne reste qu'à envoyer l'adresse à vos joueurs. Vous retrouvez tout ceci dans le détail du serveur de jeu.",
      nextWorldStarting:
        "Le monde « {world} » sera créé au premier démarrage. Vous pouvez déjà envoyer l'adresse à vos joueurs. Vous retrouvez tout ceci dans le détail du serveur de jeu.",
      console: "La console à distance du jeu n'est pas publiée : rien d'autre à ouvrir.",
      readFailed: "Hearth n'a pas pu lire les adresses de ce serveur de jeu.",
      stepsTitle: "Les étapes de l'installation : {k} faites",
      open: "Ouvrir le serveur de jeu",
      close: "Fermer",
    },
    // La vérification en page, troisième étape (HRT-246, BR-FICHE-025)
    review: {
      intro:
        "Voici ce que Hearth va faire sur {server}. Relisez, puis lancez. Vous pourrez modifier les réglages du jeu plus tard.",
      introFrozen:
        "Voici ce que Hearth va faire sur {server}. Relisez, puis lancez. Vous pourrez modifier les réglages du jeu plus tard, sauf {frozen}.",
      blockServer: "Le serveur de jeu",
      blockWhat: "Ce qui va se passer",
      blockAddress: "L'adresse prévue pour vos joueurs",
      blockAttention: "Points d'attention",
      blockPassword: "Votre mot de passe Hearth",
      size: " (environ {size})",
      step1: "Hearth récupère le programme serveur de {game}{size}.",
      step2:
        "Il crée le serveur de jeu « {name} » sur {server}, avec {memory} de mémoire et {cpu} au plus.",
      step3World: " et génère le monde « {world} »",
      step3: "Le jeu démarre{world}. Cela peut prendre jusqu'à {d} minutes.",
      step3Unknown: "Le jeu démarre{world}. Cela peut prendre quelques minutes.",
      step4:
        "Hearth s'assure que le jeu répond, puis vous donne l'adresse à transmettre à vos joueurs.",
      noteCancel: "Vous pourrez annuler tant que le serveur n'est pas en cours de création.",
      lan: "En réseau maison : {address}. Pour les joueurs qui sont chez vous, sur le même réseau que {server}.",
      internet:
        "Depuis internet : il faudra ouvrir {ports} sur votre box, vers {server}. Hearth vous montrera la marche à suivre une fois le serveur en marche.",
      internetPort: "le port {port} ({protocol})",
      passwordHelp:
        "Installer un serveur de jeu est un acte d'administration : Hearth le redemande à chaque fois.",
      reasonBoth: "Cochez les points d'attention et saisissez votre mot de passe pour lancer.",
      reasonAttention: "Cochez les points d'attention pour lancer.",
      reasonPassword: "Saisissez votre mot de passe pour lancer.",
      back: "Retour",
      editSettings: "Modifier les réglages",
      proposedValue: "valeur proposée",
    },
    sumFiche: "Fiche",
    sumVariant: "Variante",
    sumImage: "Image",
    sumDownloads: "Téléchargements",
    sumPorts: "Ports",
    sumFolders: "Dossiers",
    sumAnswers: "Réponses",
    sumResources: "Ressources",
    sumRestart: "Redémarrage",
    sumStop: "Arrêt du jeu",
    sumImposed: "Ce que cette fiche impose",
    sumName: "Nom du service",
    sumProposedTag: "valeur proposée",
    sumChanged: "{n} réglage(s) différent(s) des valeurs proposées : {names}.",
    sumNoAnswers: "Cette fiche ne pose aucune question.",
    sumEmptyAnswer: "Laissé vide",
    sumResourcesText: "{memory} de mémoire, {cpu} de processeur.",
    sumMemoryProof: "Chiffre de mémoire recommandé : {proof}.",
    needAttention: "Validez les points d'attention pour continuer.",
    attention: {
      title: "Points d'attention",
      understand: "Je comprends",
      overCommitted:
        "Ce serveur de jeu peut prendre {chosen} de mémoire alors qu'il en reste {available} de disponible : les services risquent de ralentir ou de s'arrêter.",
      belowMinimum:
        "Cette limite ({chosen}) est sous le minimum de la fiche ({minimum}) : le jeu risque de ne pas démarrer ou d'être coupé.",
      frozenSettings:
        "Ces réglages sont gravés dans le monde à sa création et ne pourront plus être changés : {labels}. Il faudrait créer un autre monde.",
      cpuUnverified:
        "Hearth ne peut pas vérifier combien de processeur ce jeu demande : si le serveur ralentit, montez la limite plus tard.",
      noPassword:
        "Aucun mot de passe : toute personne qui peut joindre ce port peut rejoindre la partie.",
    },
    // Le contrat
    agreementLead: "Lisez le contrat avant de répondre.",
    agreementAccept: "J'accepte",
    agreementRefuse: "Je refuse",
    linkOpenFailed: "Hearth n'a pas pu ouvrir le navigateur. Réessayez.",
    // Refus de l'agent
    refusals: {
      ficheUnknown: "Cette fiche n'est plus proposée par ce serveur.",
      ficheChanged:
        "Cette fiche a changé depuis son affichage. Rouvrez-la pour lire la version actuelle avant d'installer.",
      agreementRequired:
        "Ce serveur ne peut pas être installé sans que le contrat de licence soit accepté.",
      answer: "La réponse « {label} » n'est pas valable.",
      answerUnknown: "Une réponse n'est pas valable.",
      bounds: "Le nombre est hors des bornes de la fiche.",
      choice: "Ce choix n'est pas proposé par la fiche.",
      length: "La longueur de ce texte n'est pas permise.",
      variant: "Cette réponse ne s'applique pas à la variante choisie.",
      other: "Cette réponse n'est pas valable pour ce jeu.",
    },
    // Progression
    progressTitle: "Installation de {name}",
    progressSteps: "Étapes de l'installation",
    cancelInstall: "Annuler l'installation",
    keepInstall: "Garder l'installation",
    cancelInstallTitle: "Annuler l'installation de {name} ?",
    installCancelled: "L'installation a été annulée et rien n'a été créé.",
    tooLateInstall: "Il est trop tard pour annuler : le serveur de jeu est en cours de création.",
    // Premier démarrage (BR-FICHE-056)
    firstStart: {
      headline: "Premier démarrage : le jeu prépare ses fichiers. Ce n'est pas une panne.",
      stage: "Étape en cours : {stage}.",
      written: "{size} de fichiers de jeu déjà écrits.",
      writtenOf: "{size} de fichiers de jeu déjà écrits, sur environ {total}.",
      unknown: "Hearth ne peut pas savoir si le jeu est prêt.",
      label: "Premier démarrage du jeu",
    },
  },
  // L'onglet « Réglages » d'un serveur de jeu et « Voir tous les réglages » de l'installation (HRT-109,
  // BR-FICHE-037, 040 à 049, 051 à 054). Textes de la spec `installer-serveur-de-jeu` et du design (sections 16 et 17), mis au
  // vouvoiement ; les libellés, aides, bornes et choix d'un réglage viennent de la fiche, jamais d'ici.
  // Le pack de mods d'un serveur de jeu (HRT-124, HRT-125, BR-MOD-006 à 009, 016) : vouvoiement, mots simples.
  pack: {
    card: "Mods",
    toggle: "Installer avec un pack de mods",
    help: "Téléchargez le pack serveur du modpack (un fichier .zip) ou un pack Modrinth (un fichier .mrpack), puis choisissez-le ici. Hearth le lit sans l'ouvrir.",
    choose: "Choisir un fichier",
    replace: "Choisir un autre fichier",
    reading: "Lecture du pack en cours…",
    send: "Envoyer le fichier au serveur",
    sendNote: "Le fichier part par un envoi qui reprend là où il s'est arrêté si le lien coupe.",
    sendTitle: "Envoyer le pack au serveur",
    sendHelp:
      "Hearth envoie « {name} » dans la zone d'attente du serveur. Rien n'est installé avant que vous lanciez l'installation.",
    sendSubmit: "Envoyer",
    sendLater: "Plus tard",
    sending: "Envoi du pack en cours : {progress}.",
    sendFailed: "L'envoi du pack s'est arrêté. Choisissez le fichier de nouveau.",
    issueUnsent: "Envoyez le fichier au serveur pour continuer.",
    issueSending: "Le fichier est encore en route vers le serveur : attendez la fin de l'envoi.",
    chosen: "Fichier choisi : {name}",
    genreLabel: "Genre du pack",
    genreServer: "Pack serveur",
    genreModrinth: "Pack Modrinth",
    genreUnknown: "Genre inconnu de cette version",
    readNote: "C'est Hearth qui a reconnu ce genre en lisant le contenu du fichier.",
    factMods: "{n} mods",
    factFiles: "{n} fichiers",
    factSize: "{size} dans le fichier, {unpacked} une fois ouvert par le jeu",
    factDirs: "Dossiers : {dirs}",
    factModrinth: "{name}, version {version}",
    factAnnounces: "Le pack annonce : {what}",
    engineNote:
      "Le moteur de serveur et la version de Minecraft ne sont pas écrits dans un pack serveur : regardez sur la page du pack, ils y sont. Choisissez-les dans les réponses ci-dessous.",
    engineModrinth: "Le moteur vient du pack : gardez le choix « Selon le pack Modrinth ».",
    memoryNote:
      "Un pack de plusieurs centaines de mods demande beaucoup de mémoire : lisez la page du pack et réglez la mémoire à l'étape suivante.",
    issueNoFile: "Choisissez le fichier du pack, ou décochez l'installation avec un pack.",
    issueUnread: "Hearth n'a pas encore lu ce pack.",
    readFailed: "Hearth n'a pas pu lire ce pack. Choisissez-le de nouveau.",
    issueRefused: "Ce pack n'est pas installable : choisissez un autre fichier.",
    issueGenre: "Ce serveur de jeu ne prend pas ce genre de pack.",
    issueEngine:
      "Ce pack ne s'installe pas avec le moteur choisi : changez de moteur dans les réponses.",
    checkModrinth:
      "Ce pack fait télécharger {n} fichiers par le programme du jeu, depuis {hosts}. Hearth ne les vérifie pas.",
    checkServer:
      "Ce pack contient {n} mods. Le programme du jeu copie son contenu dans son dossier. Hearth ne l'ouvre pas et ne le vérifie pas.",
    checkAlways:
      "Un mod est un programme écrit par quelqu'un d'autre. Il tourne avec les droits du serveur de jeu.",
    sumPack: "Pack de mods",
    refusedUnknown: "Ce fichier n'est plus sur le serveur. Choisissez-le de nouveau.",
    refusedArchive: "Ce fichier n'est pas une archive que Hearth peut lire en sécurité.",
    refusedPath: "Ce pack veut écrire hors du dossier du jeu.",
    refusedIndex:
      "La description de ce pack Modrinth est illisible, ou ce n'est pas celle d'un pack Minecraft.",
    refusedWrapped:
      "Ce pack range tout dans un dossier. Refaites l'archive avec son contenu à la racine : les dossiers « mods » et « config » doivent être au premier niveau.",
    refusedUnrecognized: "Hearth ne reconnaît pas ce pack.",
    versionField: "Version de Minecraft",
    refusedVersionUnreadable:
      "Hearth ne trouve pas, dans ce pack, pour quelle version de Minecraft il est fait. Écrivez cette version dans le champ « {field} » (la page du pack l'annonce, par exemple 1.20.1), puis continuez. Le pack reste sur le serveur : vous n'avez pas à le renvoyer, et rien n'est encore installé.",
    refusedVersionMismatchNamed:
      "Ce pack est fait pour Minecraft {pack}, mais vous avez choisi la version {chosen}. Écrivez {pack} dans le champ « {field} », ou laissez « LATEST » pour que Hearth prenne celle du pack. Le pack reste sur le serveur : vous n'avez pas à le renvoyer.",
    refusedVersionMismatch:
      "La version de Minecraft choisie n'est pas celle de ce pack. Corrigez-la avec celle de la page du pack, ou laissez « LATEST » : Hearth prendra celle que le pack annonce.",
    refusedLoaderMismatch:
      "Le type de serveur choisi n'est pas celui que ce pack demande. Choisissez le type que la page du pack annonce.",
    refusedHost:
      "Ce pack demande de télécharger depuis {host}, qui n'est pas permis par le format des packs Modrinth.",
    refusedHostUnknown:
      "Ce pack demande de télécharger depuis un hôte que le format des packs Modrinth ne permet pas.",
    refusedOther: "Hearth ne peut pas installer ce pack.",
    listWhat:
      "Ce fichier est la version du pack pour le lanceur de jeu : il ne contient pas les mods, seulement leur liste ({n} mods). Hearth ne peut pas les télécharger pour vous sur CurseForge.",
    listWhatNoCount:
      "Ce fichier est la version du pack pour le lanceur de jeu : il ne contient pas les mods, seulement leur liste. Hearth ne peut pas les télécharger pour vous sur CurseForge.",
    listInstead:
      "À la place, téléchargez le pack serveur de ce modpack. Sur la page du pack sur CurseForge, ouvrez l'onglet des fichiers, choisissez la version, puis cherchez « Server Pack » dans les fichiers supplémentaires. Choisissez ce fichier-là ici.",
    listModrinth:
      "Ce pack n'a pas de pack serveur ? Regardez s'il existe sur Modrinth : Hearth sait installer un pack Modrinth (.mrpack).",
    installRefused: "Hearth n'a pas pu installer le pack de mods.",
  },
  gameSettings: {
    loading: "Lecture des réglages en cours.",
    readFailed: "Impossible de lire les réglages de ce service.",
    absentTitle: "Ce service n'a pas de réglages de jeu.",
    absentText: "Seuls les services créés depuis une fiche ont un onglet de réglages.",
    ficheMissing:
      "La fiche de ce service n'est plus proposée par ce serveur : ses réglages ne peuvent pas être montrés.",
    noCatalogue:
      "Ce serveur ne sait pas encore décrire les réglages de cette fiche. Mettez Hearth à jour sur le serveur.",
    unreadable:
      "{n} réglage(s) viennent d'une version plus récente de Hearth et ne sont pas montrés. Mettez le client à jour.",
    // Recherche, filtres, vues
    search: "Chercher un réglage",
    found: "{n} réglage(s) trouvé(s).",
    none: "Aucun réglage ne correspond.",
    filterLabel: "Filtre",
    filterAll: "Tous",
    filterModified: "Modifiés",
    scopeLabel: "Réglages affichés",
    scopeCommon: "Courants",
    scopeAll: "Tout afficher",
    hiddenAdvanced:
      "{n} réglage(s) avancé(s) ne sont pas affichés. Choisissez « Tout afficher » pour les voir.",
    // Les cartes de thèmes
    themeCount: "{n} réglage(s) · modifiés : {m}",
    themeReset: "Remettre ce thème aux valeurs proposées",
    // Une ligne de réglage
    tagModified: "Modifié",
    tagFrozen: "Figé",
    tagImposed: "Imposé par la fiche",
    technicalName: "Nom technique : {key}",
    gameDefault: "Défaut du jeu : {value}",
    gameDefaultEmpty: "Défaut du jeu : vide",
    gameDefaultUnverified: "Défaut du jeu : non vérifié.",
    unverifiedHint: "Tant que vous ne réglez rien, Hearth n'écrit pas ce réglage.",
    proposed: "Valeur proposée : {value}",
    proposedEmpty: "Valeur proposée : vide",
    notWritten: "Non écrit : le jeu prend son défaut.",
    secretSet: "Défini. Saisissez une nouvelle valeur pour le changer.",
    secretNotSet: "Non défini.",
    secretRemove: "Retirer",
    resetOne: "Remettre la valeur proposée",
    resetOneAria: "Remettre {label} à la valeur proposée",
    resetNoProposal: "Remettre le réglage à son défaut",
    resetNoProposalAria: "Remettre {label} à son défaut",
    imposedWhy: "Imposé par la fiche : {why}",
    goneSentence: "Ce réglage n'existe plus dans la version {version} : le jeu l'ignore.",
    goneSentenceBare: "Ce réglage n'existe plus dans cette version du jeu : le jeu l'ignore.",
    // Les mentions d'effet : quatre, jamais d'autre (BR-FICHE-042)
    effect: {
      restart: "Prend effet au prochain démarrage",
      recreate:
        "Prend effet quand vous enregistrez : Hearth recrée le service, qui repart avec ce réglage.",
      frozen:
        "Figé : ne peut plus changer après la création du monde. Il faudrait créer un autre monde.",
      unknown: "Hearth ne sait pas si ce réglage existe dans cette version du jeu.",
    },
    // Une liste d'identifiants
    listCount: "{n} sur {max}",
    listNote: "Le jeu lit lui-même ces identifiants. Hearth ne les vérifie pas.",
    listHelp: "Un identifiant par ligne.",
    listIssue: {
      digits: "Un identifiant ne peut contenir que des chiffres : {item}",
      slug: "Un identifiant ne peut contenir que des lettres minuscules, des chiffres, le tiret et le souligné : {item}",
      other: "Cet identifiant n'est pas valable : {item}",
      tooMany: "La liste ne peut pas dépasser {max} identifiants.",
      tooLong: "Un identifiant est trop long.",
    },
    // Les bandeaux, un seul à la fois, par priorité (design 16.2)
    imposedBroken:
      "L'arrêt propre de ce jeu n'est plus garanti : un réglage dont Hearth a besoin a été changé.",
    imposedBrokenList: "Réglages concernés : {labels}.",
    imposedBrokenFix: "Remettre les réglages imposés",
    imposedBrokenSoon:
      "Cette remise arrive bientôt. D'ici là, rétablissez ces lignes dans le fichier du jeu.",
    fileChanged:
      "Le fichier a changé depuis la dernière fois que Hearth l'a écrit : {n} réglage(s) sont différents.",
    fileChangedNone:
      "Le fichier a changé depuis la dernière fois que Hearth l'a écrit. Aucun réglage connu n'est différent ; ses lignes inconnues sont gardées.",
    driftSetting: "Réglage",
    driftMine: "Valeur de Hearth",
    driftFile: "Valeur du fichier",
    driftNone: "Non écrit",
    driftKeepFile: "Garder la valeur du fichier",
    driftKeepMine: "Remettre la mienne",
    driftChoose: "Choix pour {label}",
    driftInvalid:
      "Le réglage n'accepte pas la valeur du fichier : seule « Remettre la mienne » est possible.",
    pendingRestart: "À appliquer au prochain démarrage",
    pendingRestartNow: "Redémarrer maintenant",
    versionUnknown: "Hearth ne connaît pas la version installée du jeu.",
    fileUnreadable:
      "Hearth n'arrive pas à lire le fichier de réglages de ce jeu. Rien n'y sera changé tant qu'il n'est pas lisible.",
    fileMissing:
      "Le fichier de réglages n'existe plus. Hearth le recréera au prochain démarrage lancé depuis Hearth.",
    // Le pied
    save: "Enregistrer",
    discard: "Annuler les changements",
    import: "Importer des réglages",
    resetAll: "Tout remettre aux valeurs proposées",
    raw: "Modifier le fichier brut",
    footerChanges: "{n} changement(s) à enregistrer.",
    footerClean: "Aucun changement à enregistrer.",
    footerFixIssues: "Corrigez les réglages signalés pour enregistrer.",
    noRaw:
      "Ce jeu réécrit son fichier de réglages à chaque démarrage d'après ses réglages : l'éditer à la main serait trompeur.",
    importBlocked: "Choisissez d'abord, réglage par réglage, quelle valeur garder.",
    // L'enregistrement
    saveTitle: "Enregistrer les réglages",
    saveSummary: "{n} réglage(s) à enregistrer.",
    saveListSecret: "{label} (mot de passe modifié)",
    saveListRemoved: "{label} (retiré du fichier)",
    saveOthers: "{n} réglage(s) inconnu(s) du jeu modifié(s) ou retiré(s).",
    saveRestartNow: "Redémarrer maintenant",
    saveRestartAfter: "Les changements s'appliqueront au prochain démarrage.",
    saveRecreateAfter:
      "Hearth recrée le service pour appliquer ces changements : il repart, les joueurs connectés sont déconnectés et le monde est enregistré avant l'arrêt.",
    saveStopped:
      "Ce service est arrêté : il prendra ces réglages à son prochain démarrage lancé depuis Hearth.",
    saveNoEngine:
      "Le moteur n'est pas prêt : les réglages s'enregistrent, mais le service ne peut pas être redémarré maintenant.",
    saved: "Réglages enregistrés.",
    savedNoChange: "Rien n'a changé dans le fichier : il n'a pas été touché.",
    savedAdopted: "{n} valeur(s) du fichier gardée(s).",
    unknownReread: "Hearth relit les réglages pour savoir ce qui s'est passé.",
    saveRefusals: {
      conflict:
        "Les réglages ont changé depuis que vous les avez lus. Ils ont été relus : vérifiez vos changements, puis recommencez.",
      conflictBy:
        "Les réglages ont changé depuis que vous les avez lus ({by} les a modifiés). Ils ont été relus : vérifiez vos changements, puis recommencez.",
      effect:
        "L'effet annoncé n'est plus celui de ces changements. Les réglages ont été relus : recommencez.",
      fileChanged:
        "Le fichier de réglages a changé depuis que vous l'avez lu. Il a été relu : choisissez, réglage par réglage, ce que vous gardez.",
      fileUnreadable: "Hearth n'arrive pas à lire ce fichier. Rien n'a été enregistré.",
      fileUnreadableLine:
        "Hearth n'arrive pas à lire ce fichier (ligne {line}). Rien n'a été enregistré.",
      recreate:
        "Hearth ne peut pas recréer ce service maintenant. Rien n'a été appliqué : réessayez quand le moteur est prêt et qu'aucune action n'est en cours.",
      busy: "Une action est en cours sur ce service. Réessayez quand elle sera finie.",
      notFound: "Ce service n'existe plus.",
      invalid: "Ces réglages ne sont pas valables. Rien n'a été enregistré.",
      other: "Hearth n'a pas pu enregistrer ces réglages.",
      setting: "Le réglage « {label} » n'est pas valable : {why}",
      settingUnknown: "Un réglage n'est pas valable : {why}",
    },
    refusedReason: {
      bounds: "le nombre est hors des bornes de la fiche.",
      choice: "ce choix n'est pas proposé par la fiche.",
      charset: "ce texte contient un caractère non permis.",
      charsetChar: "ce texte contient un caractère non permis : {name}.",
      length: "la longueur de ce texte n'est pas permise.",
      frozen: "ce réglage est figé dans le monde.",
      imposed: "ce réglage est imposé par la fiche.",
      retired: "ce réglage n'existe plus dans cette version du jeu.",
      unknown_id: "ce réglage n'est pas connu de la fiche.",
      variant: "ce réglage ne s'applique pas à la variante choisie.",
      version: "ce réglage n'existe pas dans cette version du jeu.",
      check: "la valeur ne passe pas la vérification du réglage.",
      secret: "cette valeur ne peut pas être posée ainsi.",
      carried_by_world: "ce réglage est porté par le monde repris.",
      other: "la valeur n'est pas acceptée.",
    },
    // Remises en bloc (BR-FICHE-044)
    resetThemeTitle: "Remettre ce thème aux valeurs proposées ?",
    resetAllTitle: "Tout remettre aux valeurs proposées ?",
    resetNote:
      "Les réglages figés, les réglages imposés et les mots de passe ne sont pas touchés. La remise ne prend effet qu'à l'enregistrement.",
    resetLine: "{label} : {current} devient {proposed}",
    resetLineRemoved: "{label} : {current} sera retiré du fichier",
    resetNoProposalWhy:
      "Ce réglage n'a pas de valeur proposée : la remise retire sa ligne du fichier et le jeu reprend sa valeur par défaut.",
    resetNothing: "Aucun réglage à remettre.",
    resetConfirm: "Remettre",
    valueEmpty: "vide",
    valueNotWritten: "non écrit",
    valueSecret: "mot de passe",
    // Les réglages que la fiche ne connaît pas (BR-FICHE-047)
    othersTitle: "Autres réglages",
    othersNote: "Hearth ne connaît pas ce réglage.",
    othersMasked: "Valeur masquée",
    othersMaskedHelp: "Son nom évoque un secret : Hearth n'en montre pas la valeur.",
    othersRemove: "Retirer",
    othersRemoveTitle: "Retirer ce réglage du fichier ?",
    othersRemoveText: "Le jeu reprendra sa valeur par défaut.",
    othersRemoved: "Sera retiré du fichier à l'enregistrement.",
    othersUndo: "Garder",
    othersValue: "Valeur de {key}",
    goneTitle: "Réglages que le jeu n'a plus",
    // Ce qui attend la console (BR-FICHE-051)
    consoleTitle: "Ce qui attend la console",
    consoleLead: "Cette fonction attend la console de Hearth, qui n'est pas encore livrée.",
    consoleSoon: "Bientôt",
    consoleServed:
      "Voir qui est connecté, écrire aux joueurs, bannir ou régler l'heure se font maintenant dans l'onglet Console.",
    consoleApply: "Appliquer un réglage sans redémarrer",
    consoleApplyWay: "Enregistrez le réglage, puis redémarrez le service.",
    consoleWho: "Voir qui est connecté",
    consoleWhoWay:
      "Hearth n'affiche pas les joueurs connectés. Demandez-leur, ou lisez les journaux du jeu.",
    consoleTell: "Envoyer un message à tous les joueurs",
    consoleTellWay: "Prévenez vos joueurs par votre propre canal avant d'arrêter le jeu.",
    // Le fichier brut (BR-FICHE-046)
    rawTitle: "Modifier le fichier brut",
    rawWarning:
      "Vous modifiez le fichier tel que le jeu le lit. Hearth ne vérifie pas ce que vous écrivez : une ligne fausse peut empêcher le jeu de démarrer. Hearth garde les valeurs voulues ; il retouche le fichier du jeu sans le réécrire.",
    rawUnderstand: "Je comprends",
    rawOpen: "Ouvrir le fichier",
    rawSoon:
      "L'éditeur de fichiers arrive avec l'onglet Fichiers. D'ici là, importez des réglages en les collant.",
    rawClose: "Fermer",
    // L'import par collage (BR-FICHE-052)
    importTitle: "Importer des réglages",
    importIntro:
      "Collez le contenu d'un ancien fichier de réglages. Rien n'est appliqué avant « Appliquer ces réglages ».",
    importLabel: "Texte à importer",
    importPrivacy:
      "Le texte collé est envoyé au serveur pour être lu. Il n'y est ni gardé ni écrit au journal.",
    importRead: "Lire ce texte",
    importReading: "Lecture du texte en cours.",
    importApply: "Appliquer ces réglages",
    importCancel: "Annuler",
    importSetting: "Réglage",
    importCurrent: "Valeur actuelle",
    importPasted: "Valeur collée",
    importState: "État",
    importStates: {
      take: "Reconnu",
      same: "Déjà la valeur actuelle",
      rejected: "Valeur que ce jeu ne connaît pas",
      imposed: "Imposé par la fiche : ignoré",
      frozen: "Figé : ignoré",
      unknown: "Inconnu : sera gardé",
    },
    importRejectedLine:
      "Valeur que ce jeu ne connaît pas : elle n'est pas dans la liste du réglage. Elle n'est pas appliquée : choisissez une valeur de la liste ou gardez l'ancienne.",
    importRejectedOther:
      "Cette valeur n'est pas acceptée par ce réglage. Elle n'est pas appliquée : l'ancienne valeur est gardée.",
    importKeepOld: "Garder l'ancienne",
    importPick: "Valeur pour {label}",
    importSecret: "mot de passe",
    importUnknown: "{n} ligne(s) inconnue(s) du jeu : elles seront gardées dans le fichier.",
    importDuplicates: "{n} réglage(s) apparaissent plusieurs fois dans le texte.",
    importUndone:
      "Ce texte retire ou change un réglage dont Hearth a besoin pour arrêter le jeu proprement : {labels}. Ce réglage ne sera pas appliqué.",
    importUnreadable:
      "Hearth n'arrive pas à lire ce texte avec le format de ce jeu. Rien n'a été changé.",
    importUnreadableLine:
      "Hearth n'arrive pas à lire ce texte avec le format de ce jeu (ligne {line}). Rien n'a été changé.",
    importNothing: "Ce texte n'apporte aucun changement.",
    importCount: "{n} réglage(s) seront appliqués.",
    // Dans l'installation (« Voir tous les réglages », BR-FICHE-040)
    installShow: "Voir tous les réglages",
    installHide: "Masquer les réglages",
    installIntro:
      "{n} réglages, dont {m} demandés plus haut. Les autres prennent la valeur proposée par la fiche.",
    installChanged: "{n} réglage(s) différent(s) des valeurs proposées.",
    installImport:
      "L'import de réglages se fait une fois le service installé, dans son onglet Réglages.",
    sheetCount:
      "{n} réglages, dont {m} demandés à l'installation. Les autres se règlent ensuite dans l'onglet Réglages.",
    sheetThemes: "Rangés par thèmes : {list}.",
  },
  // Déployer une image (HRT-69, BR-DEPLOY-001 à 009, 014 à 016, 020, 027 à 031, 033). Textes de la spec
  // `deployer-image` et du design du lot 1, mis au vouvoiement ; les autres sont marqués « hors spec ». Le moteur de
  // conteneurs, l'image, le registre : aucun nom interne n'est dit.
  // Envoyer un fichier dans la zone d'attente de l'agent (HRT-96, HRT-95, BR-FILES-013, BR-FILES-019, BR-MOD-015) : le
  // panneau « Transferts », ses états et les refus du serveur. Aucun texte ne vient de l'agent.
  transfers: {
    stripTitle: "Transferts",
    stripRegion: "Transferts de fichiers",
    rowLabel: "Envoi de {name}",
    progress: "{sent} sur {total}",
    progressLabel: "Progression de l'envoi de {name}",
    announceDone: "{name} est arrivé sur le serveur.",
    announceInterrupted: "L'envoi de {name} est interrompu.",
    announceNoSpace:
      "{name} n'a pas pu être envoyé : le serveur manque de place. Libérez de la place, puis réessayez.",
    units: { byte: "o", kib: "Ko", mib: "Mo", gib: "Go" },
    status: {
      sending: "Envoi en cours.",
      interrupted: "Envoi interrompu. Reprenez l'envoi quand le lien est revenu.",
      done: "Le fichier est arrivé sur le serveur, vérifié.",
      cancelled: "Envoi annulé. La partie reçue est supprimée du serveur.",
      failed: "L'envoi n'a pas pu aboutir.",
    },
    refusal: {
      noSpace:
        "Il manque {missing} sur le disque pour écrire ce fichier. Il resterait {remaining} de libre.",
      tooMany:
        "Trop de transferts sont en cours sur ce serveur. Attendez la fin d'un envoi, puis reprenez.",
      missingRight: "Vous n'avez plus le droit de gérer les services de ce serveur.",
      rejected: "Le serveur a refusé le fichier. Recommencez l'envoi.",
      sourceUnreadable: "Le fichier n'est plus lisible sur votre ordinateur.",
      sourceChanged: "Le fichier a changé pendant l'envoi. Recommencez l'envoi.",
      gone: "Le serveur n'a plus la partie reçue (24 heures sans reprise). Recommencez l'envoi.",
    },
    deposit: {
      wrongPassword: "Mot de passe incorrect.",
      passwordRequired: "Saisissez votre mot de passe pour envoyer ce fichier.",
      tooManyAttempts: "Trop de tentatives. Réessayez dans {seconds} secondes.",
      busy: "Le serveur est occupé. Réessayez dans un instant.",
      tooMany:
        "Trop de dépôts sont en attente sur ce serveur. Abandonnez-en un ou attendez qu'il expire.",
      nameInvalid: "Le nom de ce fichier n'est pas accepté par le serveur.",
      sourceUnreadable: "Ce fichier est vide ou illisible. Choisissez un fichier ordinaire.",
      other: "Le serveur a refusé l'envoi.",
      unknown:
        "Le lien est tombé avant la réponse du serveur : l'envoi n'est peut-être pas ouvert. Regardez la liste des transferts avant de recommencer.",
    },
    actions: {
      retry: "Réessayer",
      retryLabel: "Réessayer l'envoi de {name}",
      resume: "Reprendre l'envoi",
      resumeLabel: "Reprendre l'envoi de {name}",
      cancel: "Annuler",
      cancelLabel: "Annuler l'envoi de {name}",
      dismiss: "Retirer de la liste",
      dismissLabel: "Retirer {name} de la liste",
    },
  },
  // « Ajouter un serveur de jeu » : l'écran des trois chemins (HRT-243, BR-DEPLOY-039).
  addGame: {
    intro:
      "Trois chemins, selon votre situation. Dans les trois cas, rien n'est créé sur {server} avant que vous ayez vérifié et confirmé.",
    and: "et",
    pathCatalogTitle: "Choisir un jeu dans le Catalogue",
    pathCatalogTag: "Conseillé",
    pathCatalogNames: "{names} sont prêts à installer. D'autres arrivent bientôt.",
    pathCatalogNoNames: "Le Catalogue propose des jeux prêts à installer.",
    pathCatalogText:
      "Hearth connaît déjà ce qu'il faut à chaque jeu : la place, le port, la façon dont le jeu enregistre son monde avant un arrêt. Vous choisissez un nom, quelques réglages, et vous vérifiez avant de lancer.",
    pathCatalogNote: "Comptez dix minutes, le premier démarrage compris.",
    pathCatalogButton: "Ouvrir le Catalogue",
    pathFreeTitle: "Installer un programme de votre choix",
    pathFreeTag: "Pour les habitués",
    pathFreeText:
      "Pour un serveur de jeu ou un outil qui n'a pas encore de fiche. Vous indiquez le nom de son image publique, sa version et ses réglages. Hearth vérifie ce qu'il peut, mais il ne connaît pas ce programme : c'est vous qui savez ce qu'il lui faut.",
    pathFreeNote:
      "Si le jeu que vous voulez est dans le Catalogue, préférez sa fiche : elle dit comment le jeu enregistre son monde avant un arrêt.",
    pathFreeButton: "Continuer sans fiche",
    pathExistingTitle: "J'ai déjà un serveur de jeu sur {server}",
    pathExistingText:
      "Il tourne déjà, lancé sans Hearth. Deux possibilités : Hearth le suit tel quel (vous le voyez, l'arrêtez, le relancez, lisez ses journaux) ou vous le réinstallez depuis sa fiche en reprenant une copie de votre monde, pour essayer sans rien casser.",
    pathExistingNote: "Votre monde d'origine n'est jamais lu, déplacé ni effacé sans votre choix.",
    pathExistingButton: "Voir comment faire",
    rightYes: "Vous avez le droit de gérer les services de {server}.",
    engineReady: "Le moteur de conteneurs est prêt.",
    engineNotReady:
      "Le moteur de conteneurs n'est pas prêt : seul le Catalogue et l'aide sont ouverts pour l'instant.",
    comeBack: "Vous pourrez revenir sur votre saisie à tout moment avant de lancer.",
  },
  deploy: {
    open: "Ajouter un serveur de jeu",
    pageTitle: "Installer un programme de votre choix",
    close: "Fermer",
    backToList: "Retour à la liste",
    formLabel: "Formulaire de déploiement",
    counter: "{n} sur {max}",
    limitReached: "La limite est atteinte.",
    // Pourquoi le bouton « Déployer un service » est inactif (BR-ENGINE-014, BR-GRANT-014).
    engineStopped: "Le déploiement est indisponible : le moteur de conteneurs est arrêté.",
    engineDenied:
      "Le déploiement est indisponible : l'agent n'a pas le droit d'utiliser le moteur.",
    engineUnresponsive: "Le déploiement est indisponible : le moteur de conteneurs ne répond pas.",
    engineNotReady:
      "Le déploiement est indisponible tant que le moteur de conteneurs n'est pas prêt.",
    fixFields: "Corrigez les champs signalés pour continuer.",
    // Hors spec : le formulaire est vide, aucun champ n'est encore signalé.
    fillRequired: "Renseignez le nom et l'image pour continuer.",
    goToField: "Aller au premier champ à corriger",
    // Hors spec : les bornes de la machine ne sont pas encore lues.
    capacityPending: "Les limites du serveur sont en cours de lecture.",
    checking: "La vérification est en cours.",
    indicative:
      "Ces vérifications sont indicatives : le serveur les refait au lancement et a le dernier mot.",
    // Section Général
    general: "Général",
    nameLabel: "Nom du service",
    namePlaceholder: "ex. mon-service",
    nameHelp:
      "Lettres, chiffres, tirets et points. Ce nom ne pourra pas être réutilisé par un autre service.",
    nameRequired: "Le nom est requis",
    nameTooShort: "Le nom doit faire au moins 2 caractères",
    nameTooLong: "Le nom ne peut pas dépasser 63 caractères",
    nameFirst: "Le nom doit commencer par une lettre ou un chiffre",
    nameChars: "Le nom ne peut contenir que lettres, chiffres, tirets et points",
    nameTaken: "Ce nom est déjà pris",
    nameTakenNamed:
      "Ce nom est tenu par « {name} », un conteneur créé hors de Hearth. Choisissez un autre nom.",
    nameBeingDeleted:
      "Ce service est en cours de suppression. Attendez la fin de l'effacement de ses données.",
    imageLabel: "Image",
    imagePlaceholder: "ex. nginx",
    imageHelp:
      "Le nom complet s'écrit registre/organisation/nom ; le registre et l'organisation sont facultatifs.",
    imageRequired: "L'image est requise",
    imageFormat: "Le nom de l'image n'est pas valide",
    imageTooLong: "Le nom de l'image ne peut pas dépasser 255 caractères",
    imageDigest: "Les identifiants d'empreinte (@sha256) ne sont pas pris en charge pour l'instant",
    imageMoved: "La version a été déplacée dans le champ Version.",
    tagLabel: "Version",
    tagPlaceholder: "ex. latest",
    tagFormat:
      "La version n'est pas valide (lettres, chiffres, points, tirets et soulignés, 128 caractères au plus)",
    tagConflict:
      "La version est écrite deux fois, avec deux valeurs différentes. Gardez-en une seule.",
    tagLatest:
      "« latest » peut changer d'un jour à l'autre. Choisissez une version précise pour un résultat stable.",
    // Variables d'environnement
    envTitle: "Variables d'environnement",
    envVisible:
      "Les valeurs sont visibles par les comptes qui peuvent gérer les services de ce serveur, et par toute personne qui a accès au moteur sur la machine.",
    envNameLabel: "Nom de la variable",
    envValueLabel: "Valeur",
    envShow: "Afficher la valeur",
    envHide: "Masquer la valeur",
    envRemove: "Retirer la variable {n}",
    envAdd: "Ajouter une variable",
    envNameRequired: "Le nom de la variable est requis",
    envNameFormat:
      "Le nom de la variable ne peut contenir que lettres, chiffres et soulignés, et ne peut pas commencer par un chiffre",
    envNameTooLong: "Le nom de la variable est trop long (255 caractères au plus)",
    envNameDuplicate: "Cette variable est déjà définie",
    envValueTooLong: "La valeur ne peut pas dépasser 8 192 caractères",
    envValueMultiline: "La valeur doit tenir sur une seule ligne",
    envTooMany: "Vous ne pouvez pas ajouter plus de 100 variables",
    // Ports
    portsTitle: "Ports",
    hostPortLabel: "Port du serveur",
    containerPortLabel: "Port du service",
    protocolLabel: "Protocole",
    portRemove: "Retirer la correspondance de ports {n}",
    portAdd: "Ajouter un port",
    portRequired: "Le port du serveur est requis",
    portInteger: "Le port doit être un nombre entier",
    portRange: "Le port doit être compris entre 1 et 65535",
    containerPortRequired: "Le port du service est requis",
    portDuplicate: "Ce port est déjà utilisé plus haut dans le formulaire",
    portAgent: "Ce port est utilisé par Hearth lui-même.",
    portService: "Ce port est pris par le service « {name} »",
    portUnmanaged: "Ce port est tenu par un conteneur créé hors de Hearth.",
    portUnmanagedNamed: "Ce port est tenu par « {name} », un conteneur créé hors de Hearth.",
    portProgram: "Ce port est occupé sur le serveur",
    portProgramBy: "Ce port est occupé sur le serveur par « {program} »",
    portReserved:
      "Ce port est réservé par le service arrêté « {name} ». Vous pouvez continuer, mais ce service ne pourra pas démarrer tant que le vôtre tourne.",
    portReservedAnon:
      "Ce port est réservé par un service arrêté. Vous pouvez continuer, mais ce service ne pourra pas démarrer tant que le vôtre tourne.",
    portPrivileged:
      "Les ports sous 1024 sont réservés aux programmes du système : vérifiez que c'est voulu.",
    portSuggested: "Le port libre le plus proche est le {port}.",
    portUseSuggested: "Utiliser le port {port}",
    portChecking: "Le port est en cours de vérification…",
    portToConfirm: "Vous devrez le confirmer au lancement",
    portExposed: "Ce port sera accessible à tout appareil qui peut joindre votre serveur.",
    // Commande
    commandTitle: "Commande",
    commandLabel: "Commande de lancement",
    commandPlaceholder: "Laissez vide pour utiliser la commande de l'image",
    commandSecret:
      "Ne mettez pas de secret dans la commande : elle est visible de tous les comptes. Utilisez les variables.",
    commandTooLong: "La commande est trop longue (4 096 caractères au plus)",
    commandQuote: "Les guillemets de la commande ne sont pas fermés",
    // Hors spec : l'agent refuse un caractère de contrôle, trop d'arguments ou un argument trop long.
    commandControl: "La commande contient un caractère que le serveur refuse",
    commandArgs: "La commande a trop d'arguments, ou l'un d'eux est trop long",
    // Ressources (BR-DEPLOY-038, BR-RES-037)
    resourcesTitle: "Ressources",
    // Pied du formulaire
    submit: "Déployer",
    // Revalidation au clic (BR-DEPLOY-032)
    refusedPort: "Le port {port} vient d'être pris par {occupant}. Rien n'a été créé.",
    occupantUnmanaged: "un conteneur créé hors de Hearth",
    occupantUnmanagedNamed: "« {name} », un conteneur créé hors de Hearth",
    occupantProgram: "un programme du serveur",
    occupantService: "le service « {name} »",
    occupantUnknown: "un autre programme",
    refusedField: "Le serveur a refusé {field}. Rien n'a été créé.",
    refusedLimits: "Les limites de mémoire et de processeur sont obligatoires. Rien n'a été créé.",
    refusedSetting: "Ce réglage n'est pas permis pour un service créé par Hearth.",
    refusedLimit:
      "Deux déploiements sont déjà en cours sur ce serveur. Attendez la fin de l'un d'eux.",
    refusedEngine: "Le moteur de conteneurs n'est pas accessible ({state}). Rien n'a été créé.",
    refusedEngineBare: "Le moteur de conteneurs n'est pas accessible. Rien n'a été créé.",
    refusedOther: "Le serveur a refusé le déploiement. Rien n'a été créé.",
    refusedBusy: "Une autre confirmation est en cours. Réessayez dans un instant.",
    fieldName: "le nom",
    fieldImage: "l'image",
    fieldTag: "la version",
    fieldEnv: "les variables",
    fieldPorts: "les ports",
    fieldMounts: "les dossiers",
    fieldCommand: "la commande",
    fieldResources: "les ressources",
    fieldSource: "la demande",
    fieldWorld: "le monde à reprendre",
    fieldPack: "le pack de mods",
    // Abandon de saisie (BR-DEPLOY-029)
    abandonTitle: "Abandonner votre saisie ?",
    abandonText: "Ce que vous avez saisi sera effacé.",
    abandon: "Abandonner",
    keepTyping: "Continuer la saisie",
    // Récapitulatif (BR-DEPLOY-015)
    summaryTitle: "Vérifiez avant de lancer",
    summaryName: "Nom",
    summaryImage: "Image et version",
    summaryDefault: "par défaut",
    summaryPorts: "Ports",
    summaryNoPorts: "Aucun port",
    summaryPortRow: "{host} vers {container} ({protocol})",
    summaryEnv: "Variables",
    summaryEnvCount: "{n} variables",
    summaryEnvCountOne: "1 variable",
    summaryNoEnv: "Aucune variable",
    summaryMask: "••••••••",
    summaryCommand: "Commande",
    summaryCommandCustom: "Commande personnalisée",
    summaryCommandImage: "Commande de l'image",
    summaryRestart: "Redémarrage",
    restartText:
      "Le service redémarre tout seul après un redémarrage du serveur, sauf si vous l'avez arrêté.",
    summaryResources: "Ressources",
    summaryResourcesText: "Le service reçoit {memory} de mémoire et {cpu} de processeur.",
    attentionTitle: "Points d'attention",
    attentionReserved: "Continuer malgré le port réservé",
    attentionDisk: "Continuer malgré le manque de place",
    lowDisk:
      "Il reste {space} libres sur le disque du serveur. Une image peut prendre plusieurs gigaoctets : la récupération échoue si le disque se remplit.",
    lowDiskUnknown:
      "Le serveur manque de place pour récupérer l'image. Une image peut prendre plusieurs gigaoctets : la récupération échoue si le disque se remplit.",
    imagePresent: "L'image est déjà présente sur le serveur : elle est utilisée telle quelle.",
    imagePresentLatest: "Si une version plus récente existe, elle n'est pas récupérée.",
    summaryAttentionNeeded: "Validez les points d'attention pour continuer.",
    summaryEdit: "Modifier",
    // La vérification en page du formulaire libre (HRT-246)
    review: {
      intro:
        "Voici ce que Hearth va faire sur {server}. Relisez, puis lancez. Vous pourrez modifier le service plus tard.",
      passwordHelp:
        "Déployer un service est un acte d'administration : Hearth le redemande à chaque fois.",
      reasonBoth: "Cochez les points d'attention et saisissez votre mot de passe pour lancer.",
      reasonAttention: "Cochez les points d'attention pour lancer.",
      reasonPassword: "Saisissez votre mot de passe pour lancer.",
      back: "Modifier",
    },
    summarySubmit: "Déployer le service",
    // Progression (BR-DEPLOY-016)
    progressTitle: "Déploiement de {name}",
    progressSteps: "Étapes du déploiement",
    stepDone: "faite",
    stepNow: "en cours",
    stepLater: "à venir",
    cancel: "Annuler le déploiement",
    keep: "Garder le déploiement",
    cancelTitle: "Annuler le déploiement de {name} ?",
    background: "Continuer en arrière-plan",
    tooLate: "Il est trop tard pour annuler : le service est en cours de création.",
    cancelling: "L'annulation est en cours…",
    cancelled: "Le déploiement a été annulé et rien n'a été créé.",
    cancelNotFound: "Ce déploiement n'existe plus.",
    cancelNotCancellable: "Ce déploiement ne peut plus être annulé.",
    cancelChanged:
      "Le déploiement a changé pendant votre demande. Relisez son état, puis réessayez.",
    cancelOther: "L'annulation n'a pas pu être prise en compte.",
    unknownResult: "Le résultat de cette action n'est pas connu.",
    unknownAfter:
      "Le lien avec le serveur s'est coupé avant sa réponse. L'issue du déploiement sera annoncée dès que le lien reviendra.",
    modify: "Modifier",
    seeLogs: "Voir les journaux",
    success: "Le service {name} est en marche.",
    // Échecs : aucun service n'est créé (BR-DEPLOY-017, 019, 034)
    failImageNotFound: "Cette image est introuvable : vérifiez son nom.",
    failTagNotFound: "Cette version n'existe pas pour cette image.",
    failPrivate:
      "Cette image est privée ou n'existe pas. Les images privées ne sont pas prises en charge pour l'instant.",
    failRegistry:
      "Le serveur n'a pas pu récupérer l'image : il ne joint pas le registre. Vérifiez sa connexion à Internet.",
    failRateLimited: "Le registre limite les téléchargements anonymes. Réessayez plus tard.",
    failPlatform: "Cette image n'existe pas pour l'architecture de votre serveur.",
    failDisk: "Le disque du serveur est plein : l'image n'a pas pu être récupérée.",
    failName: "Ce nom est déjà pris. Rien n'a été créé.",
    failPort: "Un port demandé vient d'être pris sur le serveur. Rien n'a été créé.",
    failEngineRefused: "Le moteur a refusé de créer le service. Rien n'a été créé.",
    failEngineUnavailable: "Le moteur de conteneurs n'est pas accessible. Rien n'a été créé.",
    failTimeout:
      "La récupération de l'image prend trop de temps et a été arrêtée. Rien n'a été créé.",
    failOther: "Le déploiement a échoué. Rien n'a été créé.",
    // La même cause, en un fragment de phrase (« Le déploiement de {nom} a échoué : {cause}. »)
    short: {
      imageNotFound: "image introuvable",
      tagNotFound: "version introuvable",
      private: "image privée ou introuvable",
      registry: "registre injoignable",
      rateLimited: "limite du registre atteinte",
      platform: "architecture incompatible",
      disk: "disque plein",
      name: "nom déjà pris",
      port: "port déjà pris",
      engineRefused: "refusé par le moteur",
      engineUnavailable: "moteur inaccessible",
      timeout: "délai dépassé",
      other: "cause inconnue",
    },
    failedBackground: "Le déploiement de {name} a échoué : {cause}.",
    interrupted:
      "Le résultat du déploiement de {name} n'est pas connu. Vérifiez l'état du service dans la liste.",
    // Après le lancement : le service est conservé (BR-DEPLOY-019, 020)
    crashed: "Le service {name} s'est arrêté juste après son démarrage ({code}).",
    endedAtOnce:
      "Le service {name} s'est terminé juste après son démarrage (code 0). Ce programme n'est peut-être pas fait pour tourner en continu.",
    loops:
      "Le service {name} s'arrête dès qu'il démarre et le moteur le relance sans cesse ({code}). Pour arrêter ces relances, arrêtez le service.",
    crashedBare: "Le service {name} s'est arrêté juste après son démarrage.",
  },
  rights: {
    tag: "Peut gérer les services",
    // Bulle du repère : ce que le droit permet (BR-GRANT-003) et comment il se donne (BR-GRANT-005).
    tagTip:
      "Ce compte peut démarrer, arrêter, redémarrer et déployer des services sur ce serveur. Clique pour voir comment ce droit se donne.",
    permits:
      "Ce droit permet de démarrer, arrêter, redémarrer et déployer des services sur ce serveur.",
    revokeOwnWarning:
      "C'est votre propre compte. Si vous lancez cette commande, vous ne pourrez plus démarrer, arrêter, redémarrer ni déployer de services sur ce serveur.",
    removalBlocked:
      "Ce compte peut gérer les services : seul un compte qui le peut aussi, ou la commande sur le serveur, peut le supprimer.",
    rowLabel: "Gestion des services",
    allowed: "Autorisée",
    notAllowed: "Non autorisée",
    help: "Ce droit se donne et se retire depuis le serveur, pas depuis cet écran.",
    commandLabel: "Commande à lancer sur le serveur",
    copyCommand: "Copier la commande",
    copied: "Copiée",
    copyFailed: "La copie a échoué. Sélectionnez le texte et copiez-le vous-même.",
    reason: "Votre compte ne peut pas gérer les services de ce serveur.",
    adminIntro: "Le droit se donne depuis le serveur. Lancez cette commande sur le serveur :",
    readonlyAsk: "Demandez à la personne qui administre ce serveur.",
    oldAgent: "Ce serveur doit être mis à jour pour gérer les droits sur les services.",
    refused: "Vous n'avez pas le droit de gérer les services de ce serveur.",
    lost: "Vous n'avez plus le droit de gérer les services de ce serveur.",
    readFailed: "Impossible de lire votre droit sur les services. Réessayez.",
    // Hors spec : le nom du bouton qui ouvre le détail d'un compte, et le titre de ce détail.
    detailOf: "Détail du compte {username}",
  },
  errors: {
    store: "Impossible de lire ou d'enregistrer tes réglages.",
    autostart: "Windows n'a pas pris en compte ce changement. Réessaie.",
    logs: "Impossible d'ouvrir le dossier des journaux.",
  },
} as const;

type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** Clé d'un texte, par chemin pointé (`welcome.title`). Une clé inconnue ne compile pas. */
export type MessageKey = Leaves<typeof fr>;
