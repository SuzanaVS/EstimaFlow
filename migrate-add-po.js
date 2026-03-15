// Script de migração para adicionar PO aos projetos existentes
import mongoose from "mongoose";
import { User } from "./models/User.js";
import { Project } from "./models/Project.js";
import { TeamMember } from "./models/TeamMember.js";

const MONGO_URI = "mongodb://127.0.0.1:27017/estima_flow";

async function migrate() {
  try {
    console.log("🔌 Conectando ao MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ Conectado ao MongoDB");

    const projects = await Project.find();
    console.log(`📋 Encontrados ${projects.length} projetos`);

    let addedCount = 0;
    let skippedCount = 0;
    const errors = [];

    for (const project of projects) {
      try {
        // Verificar se já existe um PO neste projeto
        const existingPO = await TeamMember.findOne({
          projectId: project.id,
          role: "PO",
        });

        if (existingPO) {
          console.log(`⏭️  Projeto "${project.name}" já tem PO`);
          skippedCount++;
          continue;
        }

        // Buscar o criador do projeto
        const creator = await User.findById(project.userId);
        if (creator) {
          const teamMember = new TeamMember({
            projectId: project.id,
            userId: creator._id.toString(),
            userName: creator.name,
            userEmail: creator.email,
            role: "PO",
            addedBy: creator._id.toString(),
          });
          await teamMember.save();
          addedCount++;
          console.log(
            `✅ PO adicionado ao projeto: "${project.name}" (${creator.name})`,
          );
        } else {
          errors.push(`Criador não encontrado para projeto "${project.name}"`);
          console.log(
            `❌ Criador não encontrado para projeto "${project.name}"`,
          );
        }
      } catch (error) {
        errors.push(`Erro no projeto "${project.name}": ${error.message}`);
        console.log(`❌ Erro no projeto "${project.name}": ${error.message}`);
      }
    }

    console.log("\n📊 Resumo da Migração:");
    console.log(`   ✅ POs adicionados: ${addedCount}`);
    console.log(`   ⏭️  Projetos ignorados (já tinham PO): ${skippedCount}`);
    console.log(`   ❌ Erros: ${errors.length}`);

    if (errors.length > 0) {
      console.log("\n❌ Erros encontrados:");
      errors.forEach((err) => console.log(`   - ${err}`));
    }

    await mongoose.disconnect();
    console.log("\n✅ Migração concluída!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Erro na migração:", error);
    process.exit(1);
  }
}

migrate();
