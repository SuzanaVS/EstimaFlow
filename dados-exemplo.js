// Dados de exemplo para testar o EstimaFlow
// Execute este código no console do navegador para popular com dados de exemplo

// Projetos de exemplo
const projetos = [
  {
    id: crypto.randomUUID(),
    name: "Sistema de E-commerce",
    description: "Plataforma completa de vendas online",
    status: "active",
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
  },
  {
    id: crypto.randomUUID(),
    name: "App Mobile de Entregas",
    description: "Aplicativo para delivery de comida",
    status: "active",
    createdAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
  },
];

// Sprints de exemplo
const sprints = [
  {
    id: crypto.randomUUID(),
    name: "Sprint 1 - MVP",
    projectId: projetos[0].id,
    startDate: "2025-01-20",
    endDate: "2025-02-03",
    status: "active",
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
  },
  {
    id: crypto.randomUUID(),
    name: "Sprint 2 - Checkout",
    projectId: projetos[0].id,
    startDate: "2025-02-04",
    endDate: "2025-02-18",
    status: "active",
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
  },
];

// User Stories de exemplo
const userStories = [
  {
    id: crypto.randomUUID(),
    sprintId: sprints[0].id,
    title: "Criar tela de login",
    description: "Como usuário, quero fazer login para acessar minha conta",
    acceptanceCriteria:
      "- Campos de email e senha\n- Validação de formulário\n- Mensagem de erro",
    createdAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
  },
  {
    id: crypto.randomUUID(),
    sprintId: sprints[0].id,
    title: "Listagem de produtos",
    description: "Como cliente, quero visualizar os produtos disponíveis",
    acceptanceCriteria:
      "- Grid responsivo\n- Imagens dos produtos\n- Preço e nome\n- Filtros básicos",
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
  },
  {
    id: crypto.randomUUID(),
    sprintId: sprints[0].id,
    title: "Adicionar ao carrinho",
    description: "Como cliente, quero adicionar produtos ao carrinho",
    acceptanceCriteria:
      "- Botão de adicionar\n- Quantidade selecionável\n- Feedback visual",
    createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000,
  },
  {
    id: crypto.randomUUID(),
    sprintId: sprints[1].id,
    title: "Finalizar compra",
    description: "Como cliente, quero finalizar minha compra",
    acceptanceCriteria:
      "- Resumo do pedido\n- Cálculo de frete\n- Validação de dados",
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
];

// Função para popular localStorage
function popularDadosExemplo() {
  try {
    localStorage.setItem("ef-projects", JSON.stringify(projetos));
    localStorage.setItem("ef-sprints", JSON.stringify(sprints));
    localStorage.setItem("ef-userstories", JSON.stringify(userStories));

    console.log("✅ Dados de exemplo carregados com sucesso!");
    console.log(`📦 ${projetos.length} projetos`);
    console.log(`🏃 ${sprints.length} sprints`);
    console.log(`📝 ${userStories.length} user stories`);
    console.log("\n🔄 Recarregue a página para ver os dados!");

    return true;
  } catch (error) {
    console.error("❌ Erro ao carregar dados:", error);
    return false;
  }
}

// Função para limpar todos os dados
function limparDados() {
  try {
    localStorage.removeItem("ef-projects");
    localStorage.removeItem("ef-sprints");
    localStorage.removeItem("ef-userstories");
    localStorage.removeItem("sprint-rooms-estimaflow");

    console.log("🗑️ Todos os dados foram limpos!");
    console.log("🔄 Recarregue a página!");

    return true;
  } catch (error) {
    console.error("❌ Erro ao limpar dados:", error);
    return false;
  }
}

// Executar automaticamente se este arquivo for carregado
if (typeof window !== "undefined") {
  console.log("📚 Utilitários de dados disponíveis:");
  console.log("- popularDadosExemplo() - Carrega dados de exemplo");
  console.log("- limparDados() - Remove todos os dados");
}
