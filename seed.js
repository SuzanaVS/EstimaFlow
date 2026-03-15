// Script para popular banco de dados inicial
import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./models/User.js";
import { Project } from "./models/Project.js";
import { Sprint } from "./models/Sprint.js";
import { UserStory } from "./models/UserStory.js";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/estimaflow";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Conectado ao MongoDB");

    // Limpar dados existentes (CUIDADO: isso apaga tudo!)
    await User.deleteMany({});
    await Project.deleteMany({});
    await Sprint.deleteMany({});
    await UserStory.deleteMany({});
    console.log("🗑️  Dados antigos removidos");

    // Criar usuário demo
    const demoUser = await User.create({
      name: "Demo User",
      email: "demo@estimaflow.com",
      password: "123456", // Senha simples para demo
      role: "PO",
    });
    console.log("👤 Usuário demo criado:", demoUser.email);

    // Criar projeto demo
    const projectId = crypto.randomUUID();
    const demoProject = await Project.create({
      id: projectId,
      name: "Projeto Demo",
      description: "Projeto de demonstração do EstimaFlow",
      userId: demoUser._id.toString(),
      status: "Ativo",
    });
    console.log("📁 Projeto demo criado:", demoProject.name);

    // Criar sprint demo
    const sprintId = crypto.randomUUID();
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 14); // 2 semanas

    const demoSprint = await Sprint.create({
      id: sprintId,
      name: "Sprint 1",
      goal: "Implementar funcionalidades básicas",
      projectId: projectId,
      startDate,
      endDate,
      status: "planning",
    });
    console.log("🏃 Sprint demo criada:", demoSprint.name);

    // Criar user stories demo
    const stories = [
      {
        id: crypto.randomUUID(),
        title: "Como usuário, quero fazer login no sistema",
        description: "Implementar tela de login com autenticação",
        sprintId: sprintId,
        priority: "high",
        status: "todo",
      },
      {
        id: crypto.randomUUID(),
        title: "Como PO, quero criar projetos",
        description: "Interface para criar e gerenciar projetos",
        sprintId: sprintId,
        priority: "high",
        status: "todo",
      },
      {
        id: crypto.randomUUID(),
        title: "Como membro da equipe, quero votar em user stories",
        description: "Sistema de votação com Planning Poker",
        sprintId: sprintId,
        priority: "medium",
        status: "todo",
      },
    ];

    await UserStory.insertMany(stories);
    console.log(`📝 ${stories.length} User Stories criadas`);

    console.log("\n🎉 Banco de dados populado com sucesso!");
    console.log("\n📋 Credenciais de acesso:");
    console.log("   Email: demo@estimaflow.com");
    console.log("   Senha: 123456");
    console.log("   Role: PO (Product Owner)");

    await mongoose.disconnect();
    console.log("\n✅ Desconectado do MongoDB");
  } catch (error) {
    console.error("❌ Erro ao popular banco:", error);
    process.exit(1);
  }
}

seed();
