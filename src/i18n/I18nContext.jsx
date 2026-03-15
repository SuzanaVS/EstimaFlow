import { createContext, useContext, useEffect, useMemo, useState } from "react";

/* util: acessa "a.b.c" em um objeto de forma segura */
function get(obj, path) {
  return path
    .split(".")
    .reduce((acc, k) => (acc && acc[k] != null ? acc[k] : undefined), obj);
}

const dict = {
  pt: {
    nav: {
      home: "Início",
      about: "Sobre",
      features: "Diferenciais",
      dev: "Desenvolvedora",
      language: "Idioma",
      login: "Entrar",
      signup: "Inscreva-se",
      logout: "Sair",
      dark: "Escuro",
      light: "Claro",
      projects: "Projetos",
      sprints: "Sprints",
      sessions: "Sessões",
    },
    lang: { pt: "Português", en: "Inglês", es: "Espanhol" },

    hero: {
      welcome: "Bem-vindo ao EstimaFlow",
      subtitle: "Planning Poker simples e colaborativo.",
      ctaStart: "Começar agora",
      ctaMore: "Saiba mais",
    },

    preview: {
      card1: {
        title: "Voto secreto",
        desc: "Evite viés: todos revelam ao mesmo tempo.",
      },
      card2: {
        title: "Rodadas rápidas",
        desc: "Reinicie, ajuste e evolua em minutos.",
      },
      card3: {
        title: "Link compartilhável",
        desc: "Convite por link — sem cadastro obrigatório.",
      },
    },

    about: {
      title: "O que é o EstimaFlow?",
      text: "Uma ferramenta de estimativa com fluxo claro, visual cuidadoso e foco em colaboração.",
    },
    showcase: {
      estimation: {
        title: "Estimando em equipe",
        desc: "Defina histórias e estimativas de forma visual e divertida.",
      },
      cards: {
        title: "Cartas do baralho",
        desc: "Deck Fibonacci, voto secreto e revelação simultânea.",
      },
      meet: {
        title: "Discussão online",
        desc: "Integra-se ao seu fluxo: reunião em paralelo e decisões rápidas.",
      },
    },

    features: {
      title: "Por que é diferente?",
      c1: "Experiência suave",
      c1d: "Interface pastel com foco na conversa.",
      c2: "Fluxo claro",
      c2d: "Crie sala, vote, revele e gere consenso.",
      c3: "Escalável",
      c3d: "Pronto para realtime e persistência.",
    },

    dev: {
      title: "Quem desenvolveu",
      text: "O projeto foi criado e desenvolvido integralmente por Suzana Vieira de Sá Benício, acadêmica em Ciência da Computação pelo Instituto Federal de São Paulo (IFSP) campus São João da Boa Vista. Responsável por todas as etapas do desenvolvimento, Suzana atuou desde a análise e modelagem do sistema até a implementação completa do back-end, banco de dados e interface do usuário, garantindo a integração entre todas as camadas do projeto. Além da programação, elaborou toda a documentação técnica e de requisitos, aplicando princípios de engenharia de software, usabilidade e design acessível. O resultado é um sistema funcional e coerente, que reflete sua dedicação em unir tecnologia, experiência do usuário e acessibilidade em um produto sólido e bem estruturado.",
    },

    footer: {
      about: "Sobre",
      resources: "Recursos",
      policies: "Políticas",
      brandLine: "Planejamento ágil com clareza e colaboração.",
      madeBy: "— feito com ♥ por Suzana.",
    },

    // Traduções internas do app
    app: {
      loading: "Carregando...",
      save: "Salvar",
      cancel: "Cancelar",
      delete: "Deletar",
      edit: "Editar",
      create: "Criar",
      back: "Voltar",
      search: "Buscar",
      confirm: "Confirmar",
      yes: "Sim",
      no: "Não",

      // Projetos
      projects: "Projetos",
      newProject: "Novo Projeto",
      projectName: "Nome do Projeto",
      projectDescription: "Descrição",
      projectStatus: "Status",
      active: "Ativo",
      inactive: "Inativo",
      manage: "Gerenciar",
      noProjects: "Nenhum projeto.",
      project: "Projeto",
      total: "Total",
      upcoming: "Próximas",
      completed: "Concluídas",
      viewAll: "Ver todas",
      manageUserStories: "Gerenciar User Stories",
      editSprint: "Editar Sprint",
      createFirstSprint: "Criar primeira Sprint",
      editProject: "Editar Projeto",
      projectNameRequired: "Nome do projeto é obrigatório",
      projectNameMinLength: "Nome deve ter no mínimo 3 caracteres",
      projectNamePlaceholder: "Digite o nome do projeto...",
      projectDescriptionPlaceholder:
        "Descreva os objetivos e escopo do projeto...",
      validationError: "Erro de Validação",
      checkFields: "Verifique os campos obrigatórios",
      success: "Sucesso!",
      error: "Erro",
      projectUpdated: "Projeto atualizado com sucesso",
      projectCreated: "Projeto criado com sucesso",
      operationError: "Ocorreu um erro na operação",
      confirmCancel: "Cancelar edição?",
      unsavedChanges: "Todas as alterações não salvas serão perdidas",
      requiredFields: "Campos com * são obrigatórios",
      saving: "Salvando...",

      // Sprints
      sprints: "Sprints",
      newSprint: "Nova Sprint",
      sprintName: "Nome da Sprint",
      startDate: "Data de Início",
      endDate: "Data de Fim",
      noSprints: "Nenhuma sprint.",

      // User Stories
      userStories: "User Stories",
      newUserStory: "Nova User Story",
      title: "Título",
      description: "Descrição",
      acceptanceCriteria: "Critérios de Aceitação",
      noUserStories: "Nenhuma User Story cadastrada ainda.",
      createStories:
        "Crie User Stories para poder iniciar uma sessão de votação.",

      // Votação
      startVoting: "Iniciar Sessão de Votação",
      shareSession: "Compartilhar Sessão",
      shareText:
        "Compartilhe este link com sua equipe para participar da votação:",
      copyLink: "Copiar Link",
      voting: "Votação",
      revealed: "Revelado",
      myVote: "Meu voto",
      allVoted: "Todos votaram!",
      reveal: "Revelar",
      revote: "Revotar",
      registerNext: "Registrar & Próxima",
      skip: "Pular",
      exit: "Sair",
      waitReveal: "Aguarde o PO revelar os votos.",
      exitRoom: "Sair da sala",

      // Histórias e Estimativas
      sprintStories: "Histórias da Sprint",
      current: "Atual",
      savedEstimates: "Estimativas salvas",
      noEstimates: "Nenhuma estimativa registrada ainda.",
      average: "Média",

      // Login
      loginTitle: "Entrar",
      signupTitle: "Criar conta",
      name: "Nome",
      email: "E-mail",
      password: "Senha",
      role: "Papel na equipe",
      roleProductOwner: "Product Owner (PO)",
      roleScrumMaster: "Scrum Master (SM)",
      roleDeveloper: "Desenvolvedor (DEV)",
      roleObserver: "Observador (OBS)",
      goHome: "Ir para a Home",

      // Mensagens
      linkCopied: "Link copiado! Compartilhe com sua equipe.",
      confirmDelete: "Deletar esta User Story?",
      confirmStatusChange: "Confirmar alteração de status",
      confirmStatusMsg: "Deseja realmente alterar o status deste projeto?",
    },
  },

  en: {
    nav: {
      home: "Home",
      about: "About",
      features: "Features",
      dev: "Developer",
      language: "Language",
      login: "Log in",
      signup: "Sign up",
      logout: "Logout",
      dark: "Dark",
      light: "Light",
      projects: "Projects",
      sprints: "Sprints",
      sessions: "Sessions",
    },
    lang: { pt: "Portuguese", en: "English", es: "Spanish" },

    hero: {
      welcome: "Welcome to EstimaFlow",
      subtitle: "Simple, collaborative Planning Poker.",
      ctaStart: "Get started",
      ctaMore: "Learn more",
    },
    preview: {
      card1: { title: "Secret vote", desc: "Avoid bias: reveal all at once." },
      card2: {
        title: "Quick rounds",
        desc: "Restart, adjust and evolve fast.",
      },
      card3: {
        title: "Shareable link",
        desc: "Invite via link — no signup required.",
      },
    },
    about: {
      title: "What is EstimaFlow?",
      text: "An estimation tool with a clear flow, polished visuals and collaboration at the core.",
    },
    showcase: {
      estimation: {
        title: "Estimating as a team",
        desc: "Define stories and estimates in a visual, fun way.",
      },
      cards: {
        title: "Deck of cards",
        desc: "Fibonacci deck, secret vote and simultaneous reveal.",
      },
      meet: {
        title: "Online discussion",
        desc: "Fits your flow: meet in parallel and decide quickly.",
      },
    },
    features: {
      title: "Why is it different?",
      c1: "Smooth experience",
      c1d: "Pastel interface focused on the conversation.",
      c2: "Clear flow",
      c2d: "Create room, vote, reveal and build consensus.",
      c3: "Scalable",
      c3d: "Ready for realtime and persistence.",
    },
    dev: {
      title: "Who built it",
      text: "The project was fully created and developed by Suzana Vieira de Sá Benício, a Computer Science student at IFSP (São João da Boa Vista campus). She handled every step: analysis and modeling, back-end, database, UX and UI, ensuring integration across all layers. She also wrote the technical and requirements documentation, applying software engineering, usability and accessibility principles. The result is a cohesive, functional system focused on user experience and solid structure.",
    },
    footer: {
      about: "About",
      resources: "Resources",
      policies: "Policies",
      brandLine: "Agile planning with clarity and collaboration.",
      madeBy: "— made with ♥ by Suzana.",
    },

    app: {
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      create: "Create",
      back: "Back",
      search: "Search",
      confirm: "Confirm",
      yes: "Yes",
      no: "No",

      projects: "Projects",
      newProject: "New Project",
      projectName: "Project Name",
      projectDescription: "Description",
      projectStatus: "Status",
      active: "Active",
      inactive: "Inactive",
      manage: "Manage",
      noProjects: "No projects.",
      project: "Project",
      total: "Total",
      upcoming: "Upcoming",
      completed: "Completed",
      viewAll: "View all",
      manageUserStories: "Manage User Stories",
      editSprint: "Edit Sprint",
      createFirstSprint: "Create first Sprint",
      editProject: "Edit Project",
      projectNameRequired: "Project name is required",
      projectNameMinLength: "Name must be at least 3 characters",
      projectNamePlaceholder: "Enter project name...",
      projectDescriptionPlaceholder: "Describe project goals and scope...",
      validationError: "Validation Error",
      checkFields: "Check required fields",
      success: "Success!",
      error: "Error",
      projectUpdated: "Project updated successfully",
      projectCreated: "Project created successfully",
      operationError: "An error occurred during operation",
      confirmCancel: "Cancel editing?",
      unsavedChanges: "All unsaved changes will be lost",
      requiredFields: "Fields with * are required",
      saving: "Saving...",

      sprints: "Sprints",
      newSprint: "New Sprint",
      sprintName: "Sprint Name",
      startDate: "Start Date",
      endDate: "End Date",
      noSprints: "No sprints.",

      userStories: "User Stories",
      newUserStory: "New User Story",
      title: "Title",
      description: "Description",
      acceptanceCriteria: "Acceptance Criteria",
      noUserStories: "No User Stories created yet.",
      createStories: "Create User Stories to start a voting session.",

      startVoting: "Start Voting Session",
      shareSession: "Share Session",
      shareText: "Share this link with your team to join the vote:",
      copyLink: "Copy Link",
      voting: "Voting",
      revealed: "Revealed",
      myVote: "My vote",
      allVoted: "Everyone voted!",
      reveal: "Reveal",
      revote: "Revote",
      registerNext: "Register & Next",
      skip: "Skip",
      exit: "Exit",
      waitReveal: "Wait for PO to reveal votes.",
      exitRoom: "Exit room",

      sprintStories: "Sprint Stories",
      current: "Current",
      savedEstimates: "Saved Estimates",
      noEstimates: "No estimates registered yet.",
      average: "Average",

      loginTitle: "Log in",
      signupTitle: "Create account",
      name: "Name",
      email: "Email",
      password: "Password",
      role: "Team Role",
      roleProductOwner: "Product Owner (PO)",
      roleScrumMaster: "Scrum Master (SM)",
      roleDeveloper: "Developer (DEV)",
      roleObserver: "Observer (OBS)",
      goHome: "Go to Home",

      linkCopied: "Link copied! Share with your team.",
      confirmDelete: "Delete this User Story?",
      confirmStatusChange: "Confirm status change",
      confirmStatusMsg: "Do you really want to change this project status?",
    },
  },

  es: {
    nav: {
      home: "Inicio",
      about: "Sobre",
      features: "Diferenciales",
      dev: "Desarrolladora",
      language: "Idioma",
      login: "Entrar",
      signup: "Registrarse",
      logout: "Salir",
      dark: "Oscuro",
      light: "Claro",
      projects: "Proyectos",
      sprints: "Sprints",
      sessions: "Sesiones",
    },
    lang: { pt: "Portugués", en: "Inglés", es: "Español" },

    hero: {
      welcome: "Bienvenido a EstimaFlow",
      subtitle: "Planning Poker simple y colaborativo.",
      ctaStart: "Comenzar",
      ctaMore: "Saber más",
    },
    preview: {
      card1: {
        title: "Voto secreto",
        desc: "Evita sesgos: revela todo a la vez.",
      },
      card2: {
        title: "Rondas rápidas",
        desc: "Reinicia, ajusta y evoluciona en minutos.",
      },
      card3: {
        title: "Enlace compartible",
        desc: "Invita por enlace — sin registro.",
      },
    },
    about: {
      title: "¿Qué es EstimaFlow?",
      text: "Una herramienta de estimación con flujo claro, visual cuidado y enfoque en la colaboración.",
    },
    showcase: {
      estimation: {
        title: "Estimando en equipo",
        desc: "Define historias y estimaciones de forma visual y divertida.",
      },
      cards: {
        title: "Baraja de cartas",
        desc: "Baraja Fibonacci, voto secreto y revelación simultánea.",
      },
      meet: {
        title: "Discusión en línea",
        desc: "Se integra a tu flujo: reunión en paralelo y decisiones rápidas.",
      },
    },
    features: {
      title: "¿Por qué es diferente?",
      c1: "Experiencia suave",
      c1d: "Interfaz pastel centrada en la conversación.",
      c2: "Flujo claro",
      c2d: "Crea sala, vota, revela y genera consenso.",
      c3: "Escalable",
      c3d: "Listo para tiempo real y persistencia.",
    },
    dev: {
      title: "Quién lo desarrolla",
      text: "El proyecto fue creado y desarrollado íntegramente por Suzana Vieira de Sá Benício, estudiante de Ciencias de la Computación en el IFSP (campus São João da Boa Vista). Responsable de todas las etapas, desde el análisis y modelado hasta el back-end, base de datos y la interfaz, garantizando la integración de todas las capas. También preparó la documentación técnica y de requisitos, aplicando principios de ingeniería de software, usabilidad y accesibilidad.",
    },
    footer: {
      about: "Sobre nosotros",
      resources: "Recursos",
      policies: "Políticas",
      brandLine: "Planificación ágil con claridad y colaboración.",
      madeBy: "— hecho con ♥ por Suzana.",
    },

    app: {
      loading: "Cargando...",
      save: "Guardar",
      cancel: "Cancelar",
      delete: "Eliminar",
      edit: "Editar",
      create: "Crear",
      back: "Volver",
      search: "Buscar",
      confirm: "Confirmar",
      yes: "Sí",
      no: "No",

      projects: "Proyectos",
      newProject: "Nuevo Proyecto",
      projectName: "Nombre del Proyecto",
      projectDescription: "Descripción",
      projectStatus: "Estado",
      active: "Activo",
      inactive: "Inactivo",
      manage: "Gestionar",
      noProjects: "Sin proyectos.",
      project: "Proyecto",
      total: "Total",
      upcoming: "Próximas",
      completed: "Completadas",
      viewAll: "Ver todas",
      manageUserStories: "Gestionar User Stories",
      editSprint: "Editar Sprint",
      createFirstSprint: "Crear primera Sprint",
      editProject: "Editar Proyecto",
      projectNameRequired: "El nombre del proyecto es obligatorio",
      projectNameMinLength: "El nombre debe tener al menos 3 caracteres",
      projectNamePlaceholder: "Ingrese el nombre del proyecto...",
      projectDescriptionPlaceholder:
        "Describa los objetivos y alcance del proyecto...",
      validationError: "Error de Validación",
      checkFields: "Verifique los campos obligatorios",
      success: "¡Éxito!",
      error: "Error",
      projectUpdated: "Proyecto actualizado con éxito",
      projectCreated: "Proyecto creado con éxito",
      operationError: "Ocurrió un error en la operación",
      confirmCancel: "¿Cancelar edición?",
      unsavedChanges: "Todos los cambios no guardados se perderán",
      requiredFields: "Los campos con * son obligatorios",
      saving: "Guardando...",

      sprints: "Sprints",
      newSprint: "Nueva Sprint",
      sprintName: "Nombre de Sprint",
      startDate: "Fecha de Inicio",
      endDate: "Fecha de Fin",
      noSprints: "Sin sprints.",

      userStories: "Historias de Usuario",
      newUserStory: "Nueva Historia",
      title: "Título",
      description: "Descripción",
      acceptanceCriteria: "Criterios de Aceptación",
      noUserStories: "Sin Historias de Usuario aún.",
      createStories: "Crea Historias de Usuario para iniciar votación.",

      startVoting: "Iniciar Sesión de Votación",
      shareSession: "Compartir Sesión",
      shareText: "Comparte este enlace con tu equipo para votar:",
      copyLink: "Copiar Enlace",
      voting: "Votación",
      revealed: "Revelado",
      myVote: "Mi voto",
      allVoted: "¡Todos votaron!",
      reveal: "Revelar",
      revote: "Revotar",
      registerNext: "Registrar y Siguiente",
      skip: "Saltar",
      exit: "Salir",
      waitReveal: "Espera a que el PO revele los votos.",
      exitRoom: "Salir de la sala",

      sprintStories: "Historias del Sprint",
      current: "Actual",
      savedEstimates: "Estimaciones Guardadas",
      noEstimates: "Sin estimaciones aún.",
      average: "Promedio",

      loginTitle: "Iniciar sesión",
      signupTitle: "Crear cuenta",
      name: "Nombre",
      email: "Correo",
      password: "Contraseña",
      role: "Rol en el equipo",
      roleProductOwner: "Product Owner (PO)",
      roleScrumMaster: "Scrum Master (SM)",
      roleDeveloper: "Desarrollador (DEV)",
      roleObserver: "Observador (OBS)",
      goHome: "Ir al Inicio",

      linkCopied: "¡Enlace copiado! Comparte con tu equipo.",
      confirmDelete: "¿Eliminar esta Historia?",
      confirmStatusChange: "Confirmar cambio de estado",
      confirmStatusMsg:
        "¿Realmente quieres cambiar el estado de este proyecto?",
    },
  },
};

const I18nCtx = createContext();
export const useI18n = () => useContext(I18nCtx);

export default function I18nProvider({ children }) {
  const [lang, setLang] = useState(
    () => localStorage.getItem("ef-lang") || "pt",
  );

  useEffect(() => {
    localStorage.setItem("ef-lang", lang);
  }, [lang]);

  // função t('a.b.c') com fallback para pt e, por fim, para a própria chave
  const t = useMemo(() => {
    return (key) => {
      const v = get(dict[lang], key);
      if (v != null) return v;
      const fb = get(dict.pt, key);
      return fb != null ? fb : key;
    };
  }, [lang]);

  // também exponho 'tx' (objeto do idioma) para compat com trechos antigos
  const tx = dict[lang];

  return (
    <I18nCtx.Provider value={{ lang, setLang, t, tx }}>
      {children}
    </I18nCtx.Provider>
  );
}
