export interface Translations {
  // Main UI
  askMe: string;
  askMeAbout: string;
  typeMessage: string;
  sendMessage: string;
  thinking: string;
  askAbout: string;
  frontendDeveloper: string;
  aiOnline: string;
  aiIntroduction: string;

  // Navigation
  home: string;
  about: string;
  projects: string;
  experience: string;
  contact: string;

  // Chat responses
  projectsTitle: string;
  experienceTitle: string;
  skillsTitle: string;
  contactTitle: string;

  // Personal card
  experienceYears: string;
  technologies: string;
  colleagueFeedbackTitle: string;
  colleagueFeedbackAnonymous: string;

  // Buttons
  askMore: string;
  learnMore: string;
  hide: string;
  show: string;
  showMoreCount: string; // {count} is replaced at runtime
  showLess: string;

  // Templates: {title}, {position}, {company} are replaced at runtime.
  tellMeMoreProject: string;
  tellMeMoreExperience: string;
  project: string;
  roleAt: string;
  projectLabel: string;
  experienceLabel: string;
  present: string;
  moreDetailsSoon: string;

  // Contact info
  email: string;
  linkedin: string;
  github: string;
  website: string;
  letsConnect: string;
  linkedinProfile: string;
  githubProfile: string;

  // Skills categories
  programming: string;
  frontend: string;
  backend: string;
  tools: string;
  languages: string;
  softSkills: string;
}

export const translations: Record<string, Translations> = {
  en: {
    askMe: "Ask me anything",
    askMeAbout: "Ask me anything about Sunyoung...",
    typeMessage: "Type your message...",
    sendMessage: "Send message",
    thinking: "Thinking...",
    askAbout: "Ask about",
    frontendDeveloper: "Frontend Developer",
    aiOnline: "AI Online",
    aiIntroduction: "Hi! I'm Sunyoung's AI agent. I've been trained with her personal knowledge and experiences. Ask me anything about her background, skills, projects, or thoughts",

    home: "Home",
    about: "About",
    projects: "Projects",
    experience: "Experience",
    contact: "Contact",

    projectsTitle: "My Projects",
    experienceTitle: "My Experience",
    skillsTitle: "My Skills",
    contactTitle: "Contact Information",

    experienceYears: "experience",
    technologies: "Technologies",
    colleagueFeedbackTitle: "What colleagues say",
    colleagueFeedbackAnonymous: "Shared anonymously",

    askMore: "Ask more",
    learnMore: "Learn more",
    hide: "Hide",
    show: "Show",
    showMoreCount: "Show {count} more",
    showLess: "Show less",

    tellMeMoreProject: "Tell me more details about the {title} project",
    tellMeMoreExperience: "Tell me more details about the {position} role at {company}",
    project: "project",
    roleAt: "role at",
    projectLabel: "Project",
    experienceLabel: "Experience",
    present: "Present",
    moreDetailsSoon: "More details will be available soon.",

    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Website",
    letsConnect: "Let's connect!",
    linkedinProfile: "LinkedIn Profile",
    githubProfile: "GitHub Profile",

    // Skills categories
    programming: "Programming",
    frontend: "Frontend",
    backend: "Backend",
    tools: "Tools",
    languages: "Languages",
    softSkills: "Soft Skills"
  },
  ko: {
    askMe: "저보다 저를 더 잘 아는 Sunny AI에게 무엇이든 물어보세요!",
    askMeAbout: "써니에 대해 무엇이든 물어보세요...",
    typeMessage: "메시지를 입력하세요...",
    sendMessage: "메시지 보내기",
    thinking: "생각 중...",
    askAbout: "질문하기",
    frontendDeveloper: "Frontend Developer",
    aiOnline: "AI 온라인",
    aiIntroduction: "안녕하세요! 저는 써니의 AI 에이전트입니다. 써니의 개인적인 지식과 경험으로 훈련되었습니다. 써니의 배경, 기술, 프로젝트 또는 생각에 대해 무엇이든 물어보세요",



    home: "Home",
    about: "About",
    projects: "Projects",
    experience: "Experience",
    contact: "Contact",

    projectsTitle: "내 프로젝트",
    experienceTitle: "내 경험",
    skillsTitle: "내 기술",
    contactTitle: "연락처 정보",

    experienceYears: "경험",
    technologies: "스킬",
    colleagueFeedbackTitle: "동료들의 이야기",
    colleagueFeedbackAnonymous: "익명으로 공유됨",

    askMore: "더 알아보기",
    learnMore: "자세히 보기",
    hide: "숨기기",
    show: "보기",
    showMoreCount: "{count}개 더 보기",
    showLess: "접기",

    tellMeMoreProject: "{title} 프로젝트에 대해 더 자세히 알려주세요",
    tellMeMoreExperience: "{company}에서의 {position} 업무에 대해 더 자세히 알려주세요",
    project: "프로젝트",
    roleAt: "역할을",
    projectLabel: "프로젝트",
    experienceLabel: "경력",
    present: "현재",
    moreDetailsSoon: "자세한 내용은 곧 업데이트될 예정입니다.",

    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Website",
    letsConnect: "Let's connect!",
    linkedinProfile: "LinkedIn Profile",
    githubProfile: "GitHub Profile",

    programming: "Programming",
    frontend: "Frontend",
    backend: "Backend",
    tools: "Tools",
    languages: "Languages",
    softSkills: "Soft Skills"
  },
  de: {
    askMe: "Fragen Sie mich alles",
    askMeAbout: "Fragen Sie mich alles über Sunyoung...",
    typeMessage: "Ihre Nachricht eingeben...",
    sendMessage: "Nachricht senden",
    thinking: "Denke nach...",
    askAbout: "Fragen über",
    frontendDeveloper: "Frontend-Entwickler",
    aiOnline: "KI Online",
    aiIntroduction: "Hallo! Ich bin Sunyoungs KI-Agent. Ich wurde mit ihrem persönlichen Wissen und ihren Erfahrungen trainiert. Fragen Sie mich alles über ihren Hintergrund, ihre Fähigkeiten, Projekte oder Gedanken",

    home: "Startseite",
    about: "Über mich",
    projects: "Projekte",
    experience: "Erfahrung",
    contact: "Kontakt",

    projectsTitle: "Meine Projekte",
    experienceTitle: "Meine Erfahrung",
    skillsTitle: "Meine Fähigkeiten",
    contactTitle: "Kontaktinformationen",

    experienceYears: "Erfahrung",
    technologies: "Technologien",
    colleagueFeedbackTitle: "Was Kollegen sagen",
    colleagueFeedbackAnonymous: "Anonym geteilt",

    askMore: "Mehr erfahren",
    learnMore: "Mehr lernen",
    hide: "Verstecken",
    show: "Zeigen",
    showMoreCount: "{count} weitere anzeigen",
    showLess: "Weniger anzeigen",

    tellMeMoreProject: "Erzähl mir mehr Details über das Projekt {title}",
    tellMeMoreExperience: "Erzähl mir mehr Details über die Rolle als {position} bei {company}",
    project: "Projekt",
    roleAt: "Rolle bei",
    projectLabel: "Projekt",
    experienceLabel: "Berufserfahrung",
    present: "Heute",
    moreDetailsSoon: "Weitere Details folgen in Kürze.",

    email: "E-Mail",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Website",
    letsConnect: "Lass uns verbinden!",
    linkedinProfile: "LinkedIn-Profil",
    githubProfile: "GitHub-Profil",

    programming: "Programmierung",
    frontend: "Frontend",
    backend: "Backend",
    tools: "Werkzeuge",
    languages: "Sprachen",
    softSkills: "Soft Skills"
  },
  nl: {
    askMe: "Vraag me alles",
    askMeAbout: "Vraag me alles over Sunyoung...",
    typeMessage: "Typ je bericht...",
    sendMessage: "Bericht verzenden",
    thinking: "Aan het denken...",
    askAbout: "Vraag over",
    frontendDeveloper: "Frontend Developer",
    aiOnline: "AI Online",
    aiIntroduction: "Hallo! Ik ben Sunyoung's AI-agent. Ik ben getraind met haar persoonlijke kennis en ervaringen. Vraag me alles over haar achtergrond, vaardigheden, projecten of gedachten",

    home: "Home",
    about: "Over mij",
    projects: "Projecten",
    experience: "Ervaring",
    contact: "Contact",

    projectsTitle: "Mijn Projecten",
    experienceTitle: "Mijn Ervaring",
    skillsTitle: "Mijn Vaardigheden",
    contactTitle: "Contactinformatie",

    experienceYears: "ervaring",
    technologies: "Technologieën",
    colleagueFeedbackTitle: "Wat collega's zeggen",
    colleagueFeedbackAnonymous: "Anoniem gedeeld",

    askMore: "Meer weten",
    learnMore: "Meer leren",
    hide: "Verbergen",
    show: "Tonen",
    showMoreCount: "{count} meer tonen",
    showLess: "Minder tonen",

    tellMeMoreProject: "Vertel me meer details over het project {title}",
    tellMeMoreExperience: "Vertel me meer details over de rol als {position} bij {company}",
    project: "project",
    roleAt: "rol bij",
    projectLabel: "Project",
    experienceLabel: "Werkervaring",
    present: "Heden",
    moreDetailsSoon: "Meer details volgen binnenkort.",

    email: "E-mail",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Website",
    letsConnect: "Laten we verbinden!",
    linkedinProfile: "LinkedIn Profiel",
    githubProfile: "GitHub Profiel",

    programming: "Programmeren",
    frontend: "Frontend",
    backend: "Backend",
    tools: "Tools",
    languages: "Talen",
    softSkills: "Zachte Vaardigheden"
  },
  fr: {
    askMe: "Posez-moi toutes vos questions",
    askMeAbout: "Posez-moi toutes vos questions sur Sunyoung...",
    typeMessage: "Entrez votre message...",
    sendMessage: "Envoyer un message",
    thinking: "Pensée...",
    askAbout: "Vraag over",
    frontendDeveloper: "Frontend Developer",
    aiOnline: "AI Online",
    aiIntroduction: "Bonjour! Je suis l'agent IA de Sunyoung. Je suis formé avec son savoir personnel et ses expériences. Posez-moi toutes vos questions sur son fond, ses compétences, ses projets ou ses pensées",

    home: "Accueil",
    about: "À propos de moi",
    projects: "Projets",
    experience: "Expérience",
    contact: "Contact",

    projectsTitle: "Mes Projets",
    experienceTitle: "Mon Expérience",
    skillsTitle: "Mes Compétences",
    contactTitle: "Informations de contact",

    experienceYears: "Expérience",
    technologies: "Technologies",
    colleagueFeedbackTitle: "Ce que disent mes collègues",
    colleagueFeedbackAnonymous: "Partagé anonymement",

    askMore: "En savoir plus",
    learnMore: "En savoir plus",
    hide: "Masquer",
    show: "Afficher",
    showMoreCount: "Afficher {count} de plus",
    showLess: "Afficher moins",

    tellMeMoreProject: "Racontez-moi plus de détails sur le projet {title}",
    tellMeMoreExperience: "Racontez-moi plus de détails sur le poste de {position} chez {company}",
    project: "projet",
    roleAt: "rôle à",
    projectLabel: "Projet",
    experienceLabel: "Expérience",
    present: "Présent",
    moreDetailsSoon: "Plus de détails seront bientôt disponibles.",

    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Site web",
    letsConnect: "Connectez-vous!",
    linkedinProfile: "Profil LinkedIn",
    githubProfile: "Profil GitHub",

    programming: "Programmation",
    frontend: "Frontend",
    backend: "Backend",
    tools: "Outils",
    languages: "Langues",
    softSkills: "Compétences sociales"
  }
};

export type Language = 'en' | 'ko' | 'de' | 'nl' | 'fr';

export const languages: Record<Language, { name: string; flag: string }> = {
  en: { name: 'English', flag: '🇺🇸' },
  ko: { name: '한국어', flag: '🇰🇷' },
  de: { name: 'Deutsch', flag: '🇩🇪' },
  nl: { name: 'Nederlands', flag: '🇳🇱' },
  fr: { name: 'Français', flag: '🇫🇷' }
};