import express from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { Sprint } from "../models/Sprint.js";
import { UserStory } from "../models/UserStory.js";
import { Estimation } from "../models/Estimation.js";
import { TeamMember } from "../models/TeamMember.js";

const router = express.Router();

// ==================== USERS ====================

// Criar usuário (registro)
router.post("/users", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Verificar se email já existe
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email já cadastrado" });
    }

    // Validar senha forte (backend validation)
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'\/`~+=]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        error:
          "Senha deve ter no mínimo 8 caracteres, incluindo maiúscula, minúscula, número e caractere especial",
      });
    }

    // Hash da senha com bcrypt (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword, role });
    await user.save();

    res.status(201).json({ user: { id: user._id, name, email, role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post("/users/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("🔐 [LOGIN] Tentativa de login:", { email });

    // Buscar usuário pelo email
    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ [LOGIN] Usuário não encontrado:", email);
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    console.log("✅ [LOGIN] Usuário encontrado:", email);
    console.log("🔑 [LOGIN] Hash no banco:", user.password);
    console.log("🔑 [LOGIN] Senha recebida:", password);

    // Comparar senha com hash usando bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);

    console.log("🔍 [LOGIN] Resultado da comparação:", isPasswordValid);

    if (!isPasswordValid) {
      console.log("❌ [LOGIN] Senha inválida para:", email);
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    console.log("✅ [LOGIN] Login bem-sucedido:", email);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("❌ [LOGIN] Erro:", error);
    res.status(500).json({ error: error.message });
  }
});

// Listar usuários
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PROJECTS ====================

// Criar projeto
router.post("/projects", async (req, res) => {
  try {
    const { id, name, description, userId, status } = req.body;
    const project = new Project({
      id,
      name,
      description,
      userId,
      status: status || "Ativo",
    });
    await project.save();

    // Adicionar automaticamente o criador como PO no time
    try {
      const creator = await User.findById(userId);
      if (creator) {
        const teamMember = new TeamMember({
          projectId: id,
          userId: creator._id.toString(),
          userName: creator.name,
          userEmail: creator.email,
          role: "PO",
          addedBy: creator._id.toString(),
        });
        await teamMember.save();
      } else {
        console.warn(`Usuário não encontrado para adicionar como PO`);
      }
    } catch (teamError) {
      console.error("Erro ao adicionar PO ao time:");
      // Não falhar a criação do projeto se houver erro ao adicionar o PO
    }

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar projetos do usuário
router.get("/projects/:userId", async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.params.userId });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar projeto por ID
router.get("/projects/detail/:id", async (req, res) => {
  try {
    const project = await Project.findOne({ id: req.params.id });
    if (!project) {
      return res.status(404).json({ error: "Projeto não encontrado" });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar projeto
router.put("/projects/:id", async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const updateData = { name, description };
    if (status !== undefined) updateData.status = status;
    const project = await Project.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true },
    );
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar projeto
router.delete("/projects/:id", async (req, res) => {
  try {
    await Project.findOneAndDelete({ id: req.params.id });
    // Deletar sprints e stories associadas
    const sprints = await Sprint.find({ projectId: req.params.id });
    const sprintIds = sprints.map((s) => s.id);
    await Sprint.deleteMany({ projectId: req.params.id });
    await UserStory.deleteMany({ sprintId: { $in: sprintIds } });
    await Estimation.deleteMany({ sprintId: { $in: sprintIds } });
    res.json({ message: "Projeto deletado" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SPRINTS ====================

// Criar sprint
router.post("/sprints", async (req, res) => {
  try {
    // Buscar a maior sprintNumber do projeto para calcular a próxima
    const maxSprint = await Sprint.findOne({ projectId: req.body.projectId })
      .sort({ sprintNumber: -1 })
      .select("sprintNumber");

    const nextSprintNumber = (maxSprint?.sprintNumber || 0) + 1;

    const sprint = new Sprint({
      ...req.body,
      sprintNumber: nextSprintNumber,
    });
    await sprint.save();
    res.status(201).json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar sprints do projeto
router.get("/sprints/project/:projectId", async (req, res) => {
  try {
    const sprints = await Sprint.find({ projectId: req.params.projectId }).sort(
      { sprintNumber: 1 },
    ); // Ordenar por número sequencial (Sprint 1, 2, 3...)
    res.json(sprints);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todas as sprints dos projetos do usuário
router.get("/sprints/user/:userId", async (req, res) => {
  try {
    // Buscar todos os projetos do usuário
    const projects = await Project.find({ userId: req.params.userId });
    const projectIds = projects.map((p) => p.id);

    // Buscar sprints desses projetos
    const sprints = await Sprint.find({ projectId: { $in: projectIds } });
    res.json(sprints);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar sprint por ID
router.get("/sprints/:id", async (req, res) => {
  try {
    const sprint = await Sprint.findOne({ id: req.params.id });
    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar sprint
router.put("/sprints/:id", async (req, res) => {
  try {
    const sprint = await Sprint.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true },
    );
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar sprint
router.delete("/sprints/:id", async (req, res) => {
  try {
    await Sprint.findOneAndDelete({ id: req.params.id });
    await UserStory.deleteMany({ sprintId: req.params.id });
    await Estimation.deleteMany({ sprintId: req.params.id });
    res.json({ message: "Sprint deletada" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== VOTING SESSION ====================

// Iniciar sessão de votação
router.post("/sprints/:id/start-voting", async (req, res) => {
  try {
    const { userId } = req.body;
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (sprint.votingSession?.isActive) {
      return res.status(400).json({
        error: "Sessão de votação já está ativa",
        sprint,
      });
    }

    // Buscar user stories
    const stories = await UserStory.find({ sprintId: req.params.id });

    // Preservar histórico de sessões anteriores se existir
    const previousVoted = sprint.votingSession?.votedStories || [];
    const previousSkipped = sprint.votingSession?.skippedStories || [];

    // Buscar primeira user story não votada e não pulada
    const firstPendingStory = stories.find(
      (s) => !previousVoted.includes(s.id) && !previousSkipped.includes(s.id),
    );

    sprint.votingSession = {
      isActive: true,
      startedAt: new Date(),
      endedAt: null,
      startedBy: userId,
      currentStoryId: firstPendingStory?.id || stories[0]?.id || null,
      votedStories: previousVoted, // Mantém histórico
      skippedStories: previousSkipped, // Mantém histórico
    };

    // Atualizar status da sprint para "Votando"
    sprint.status = "Votando";

    await sprint.save();
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Encerrar sessão de votação
router.post("/sprints/:id/end-voting", async (req, res) => {
  try {
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (!sprint.votingSession?.isActive) {
      return res.status(400).json({ error: "Nenhuma sessão de votação ativa" });
    }

    sprint.votingSession.isActive = false;
    sprint.votingSession.endedAt = new Date();

    // Atualizar status da sprint para "Votada"
    sprint.status = "Votada";

    await sprint.save();
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Marcar story como votada
router.post("/sprints/:id/mark-story-voted", async (req, res) => {
  try {
    const { storyId, finalEstimation } = req.body;
    console.log("📝 [API] Marcando story como votada:", {
      sprintId: req.params.id,
      storyId,
      finalEstimation,
    });
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (!sprint.votingSession?.isActive) {
      return res.status(400).json({ error: "Nenhuma sessão de votação ativa" });
    }

    // Adicionar story às votadas
    if (!sprint.votingSession.votedStories.includes(storyId)) {
      sprint.votingSession.votedStories.push(storyId);
    }

    // Remover das puladas se estava lá
    sprint.votingSession.skippedStories =
      sprint.votingSession.skippedStories.filter((id) => id !== storyId);

    // Atualizar a estimativa final e status na user story
    if (finalEstimation) {
      const updatedStory = await UserStory.findOneAndUpdate(
        { id: storyId },
        { estimation: finalEstimation, votingStatus: "estimated" },
        { new: true },
      );
      console.log("✅ [API] UserStory atualizada:", {
        id: storyId,
        estimation: updatedStory?.estimation,
        status: updatedStory?.votingStatus,
      });
    }

    // Buscar próxima story não votada
    const stories = await UserStory.find({ sprintId: req.params.id });
    const nextStory = stories.find(
      (s) =>
        !sprint.votingSession.votedStories.includes(s.id) &&
        !sprint.votingSession.skippedStories.includes(s.id),
    );

    sprint.votingSession.currentStoryId = nextStory?.id || null;

    await sprint.save();
    console.log(
      "✅ [API] Sprint salva. VotedStories:",
      sprint.votingSession.votedStories.length,
    );
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Pular votação de uma story
router.post("/sprints/:id/skip-story", async (req, res) => {
  try {
    const { storyId } = req.body;
    console.log("⏭️ [API] Pulando story:", {
      sprintId: req.params.id,
      storyId,
    });
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (!sprint.votingSession?.isActive) {
      return res.status(400).json({ error: "Nenhuma sessão de votação ativa" });
    }

    // Remover das votadas se estava lá
    sprint.votingSession.votedStories =
      sprint.votingSession.votedStories.filter((id) => id !== storyId);

    // Adicionar story às puladas
    if (!sprint.votingSession.skippedStories.includes(storyId)) {
      sprint.votingSession.skippedStories.push(storyId);
    }

    // Atualizar status na user story
    const updatedStory = await UserStory.findOneAndUpdate(
      { id: storyId },
      { votingStatus: "skipped", estimation: null },
      { new: true },
    );
    console.log("✅ [API] Story pulada e limpa:", {
      id: storyId,
      status: updatedStory?.votingStatus,
      estimation: updatedStory?.estimation,
    });

    // Buscar próxima story não votada
    const stories = await UserStory.find({ sprintId: req.params.id });
    const nextStory = stories.find(
      (s) =>
        !sprint.votingSession.votedStories.includes(s.id) &&
        !sprint.votingSession.skippedStories.includes(s.id),
    );

    sprint.votingSession.currentStoryId = nextStory?.id || null;

    await sprint.save();
    console.log(
      "✅ [API] Sprint salva. SkippedStories:",
      sprint.votingSession.skippedStories.length,
    );
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Marcar story para reformular
router.post("/sprints/:id/rework-story", async (req, res) => {
  try {
    const { storyId } = req.body;
    console.log("🔄 [API] Marcando story para reformular:", {
      sprintId: req.params.id,
      storyId,
    });
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (!sprint.votingSession?.isActive) {
      return res.status(400).json({ error: "Nenhuma sessão de votação ativa" });
    }

    // Remover das votadas se estava lá
    sprint.votingSession.votedStories =
      sprint.votingSession.votedStories.filter((id) => id !== storyId);

    // Remover das puladas se estava lá
    sprint.votingSession.skippedStories =
      sprint.votingSession.skippedStories.filter((id) => id !== storyId);

    // Atualizar status na user story
    const updatedStory = await UserStory.findOneAndUpdate(
      { id: storyId },
      { votingStatus: "rework", estimation: null },
      { new: true },
    );
    console.log("✅ [API] Story marcada para reformular:", {
      id: storyId,
      status: updatedStory?.votingStatus,
      estimation: updatedStory?.estimation,
    });

    // Buscar próxima story não votada
    const stories = await UserStory.find({ sprintId: req.params.id });
    const nextStory = stories.find(
      (s) =>
        !sprint.votingSession.votedStories.includes(s.id) &&
        !sprint.votingSession.skippedStories.includes(s.id) &&
        s.votingStatus !== "rework",
    );

    sprint.votingSession.currentStoryId = nextStory?.id || null;

    await sprint.save();
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mudar story atual da sessão
router.post("/sprints/:id/change-current-story", async (req, res) => {
  try {
    const { storyId } = req.body;
    const sprint = await Sprint.findOne({ id: req.params.id });

    if (!sprint) {
      return res.status(404).json({ error: "Sprint não encontrada" });
    }

    if (!sprint.votingSession?.isActive) {
      return res.status(400).json({ error: "Nenhuma sessão de votação ativa" });
    }

    sprint.votingSession.currentStoryId = storyId;
    await sprint.save();
    res.json(sprint);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USER STORIES ====================

// Criar user story
router.post("/userstories", async (req, res) => {
  try {
    const userStory = new UserStory(req.body);
    await userStory.save();
    res.status(201).json(userStory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar user stories da sprint
router.get("/userstories/sprint/:sprintId", async (req, res) => {
  try {
    const stories = await UserStory.find({ sprintId: req.params.sprintId });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar user story por ID
router.get("/userstories/:id", async (req, res) => {
  try {
    const story = await UserStory.findOne({ id: req.params.id });
    if (!story) {
      return res.status(404).json({ error: "User Story não encontrada" });
    }
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar user story
router.put("/userstories/:id", async (req, res) => {
  try {
    const story = await UserStory.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true },
    );
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar user story
router.delete("/userstories/:id", async (req, res) => {
  try {
    await UserStory.findOneAndDelete({ id: req.params.id });
    res.json({ message: "User Story deletada" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ESTIMATIONS ====================

// Criar estimativa
router.post("/estimations", async (req, res) => {
  try {
    const estimation = new Estimation(req.body);
    await estimation.save();
    res.status(201).json(estimation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar estimativas da sprint
router.get("/estimations/sprint/:sprintId", async (req, res) => {
  try {
    const estimations = await Estimation.find({
      sprintId: req.params.sprintId,
    });
    res.json(estimations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== TEAM MANAGEMENT ====================

// Listar membros da equipe de um projeto
router.get("/projects/:projectId/team", async (req, res) => {
  try {
    const members = await TeamMember.find({
      projectId: req.params.projectId,
    }).sort({ createdAt: -1 });

    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Adicionar membro à equipe (criar novo usuário ou vincular existente)
router.post("/projects/:projectId/team", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId, name, email, role, addedBy, createUser, password } =
      req.body;

    // Verificar se o projeto existe
    const project = await Project.findOne({ id: projectId });
    if (!project) {
      return res.status(404).json({ error: "Projeto não encontrado" });
    }

    let targetUserId = userId;
    let targetUserName = name;
    let targetUserEmail = email;

    // Se for criar novo usuário
    if (createUser) {
      console.log("🆕 [TEAM] Criando novo usuário:", { name, email, role });
      console.log("🔑 [TEAM] Senha recebida:", password);
      
      // Verificar se email já existe
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ error: "Email já cadastrado" });
      }

      // Validar senha forte (backend validation)
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'\/`~+=]).{8,}$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({
          error:
            "Senha deve ter no mínimo 8 caracteres, incluindo maiúscula, minúscula, número e caractere especial",
        });
      }

      // Hash da senha com bcrypt (salt rounds = 10)
      const hashedPassword = await bcrypt.hash(password, 10);
      console.log("🔐 [TEAM] Senha hasheada:", hashedPassword);

      // Criar novo usuário
      const newUser = new User({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
      });
      await newUser.save();
      
      console.log("✅ [TEAM] Usuário criado com sucesso:", newUser._id);

      targetUserId = newUser._id.toString();
      targetUserName = newUser.name;
      targetUserEmail = newUser.email;
    } else {
      // Vincular usuário existente
      const existingUser = await User.findById(userId);
      if (!existingUser) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }

      targetUserId = existingUser._id.toString();
      targetUserName = existingUser.name;
      targetUserEmail = existingUser.email;
    }

    // Verificar se já existe na equipe
    const existingMember = await TeamMember.findOne({
      projectId,
      userId: targetUserId,
    });

    if (existingMember) {
      return res.status(400).json({ error: "Usuário já faz parte da equipe" });
    }

    // Adicionar à equipe
    const teamMember = new TeamMember({
      projectId,
      userId: targetUserId,
      userName: targetUserName,
      userEmail: targetUserEmail,
      role,
      addedBy,
    });

    await teamMember.save();

    res.status(201).json(teamMember);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar role de um membro
router.put("/projects/:projectId/team/:memberId", async (req, res) => {
  try {
    const { memberId } = req.params;
    const { role } = req.body;

    const member = await TeamMember.findByIdAndUpdate(
      memberId,
      { role },
      { new: true },
    );

    if (!member) {
      return res.status(404).json({ error: "Membro não encontrado" });
    }

    res.json(member);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remover membro da equipe
router.delete("/projects/:projectId/team/:memberId", async (req, res) => {
  try {
    const { memberId } = req.params;

    const member = await TeamMember.findByIdAndDelete(memberId);

    if (!member) {
      return res.status(404).json({ error: "Membro não encontrado" });
    }

    res.json({ message: "Membro removido com sucesso" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar usuários por email (para vincular)
router.get("/users/search", async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: "Email é obrigatório" });
    }

    const users = await User.find({
      email: { $regex: email, $options: "i" },
    })
      .select("_id name email role")
      .limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Migração: Adicionar PO aos projetos existentes que não têm
router.post("/migration/add-po-to-projects", async (req, res) => {
  try {
    const projects = await Project.find();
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
        } else {
          errors.push(`Criador não encontrado para projeto ${project.name}`);
        }
      } catch (error) {
        errors.push(`Erro no projeto ${project.name}: ${error.message}`);
      }
    }

    res.json({
      success: true,
      message: "Migração concluída",
      addedCount,
      skippedCount,
      errors,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RELATÓRIOS ====================

// Buscar relatório completo dos projetos do usuário
router.get("/reports/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Buscar projetos onde o usuário é membro da equipe
    const teamMemberships = await TeamMember.find({ userId });
    const projectIds = teamMemberships.map((tm) => tm.projectId);

    // Buscar detalhes dos projetos
    const projects = await Project.find({ id: { $in: projectIds } });

    // Para cada projeto, buscar sprints e detalhes
    const projectReports = await Promise.all(
      projects.map(async (project) => {
        // Buscar sprints do projeto
        const sprints = await Sprint.find({ projectId: project.id }).sort({
          sprintNumber: 1,
        });

        // Para cada sprint, buscar user stories e votações
        const sprintReports = await Promise.all(
          sprints.map(async (sprint) => {
            // Buscar user stories da sprint
            const stories = await UserStory.find({ sprintId: sprint.id });

            // Buscar votações de cada story
            const storyVotes = await Promise.all(
              stories.map(async (story) => {
                // Buscar estimativas/votações
                const estimations = await Estimation.find({
                  sprintId: sprint.id,
                  storyId: story.id,
                });

                // Extrair votos de cada estimativa
                const allVotes = [];
                estimations.forEach((est) => {
                  if (est.votes) {
                    const votesMap =
                      est.votes instanceof Map
                        ? est.votes
                        : new Map(Object.entries(est.votes));
                    votesMap.forEach((vote, voter) => {
                      allVotes.push({
                        voter,
                        vote,
                      });
                    });
                  }
                });

                return {
                  storyId: story.id,
                  title: story.title,
                  description: story.description,
                  estimation: story.estimation,
                  votingStatus: story.votingStatus,
                  votes: allVotes,
                };
              }),
            );

            return {
              sprintId: sprint.id,
              sprintName: sprint.name,
              sprintNumber: sprint.sprintNumber,
              goal: sprint.goal,
              startDate: sprint.startDate,
              endDate: sprint.endDate,
              status: sprint.status,
              stories: storyVotes,
            };
          }),
        );

        // Buscar membros da equipe do projeto
        const teamMembers = await TeamMember.find({ projectId: project.id });

        return {
          projectId: project.id,
          projectName: project.name,
          description: project.description,
          status: project.status,
          teamMembers: teamMembers.map((tm) => ({
            userId: tm.userId,
            userName: tm.userName,
            userEmail: tm.userEmail,
            role: tm.role,
          })),
          sprints: sprintReports,
        };
      }),
    );

    res.json({
      userId,
      projects: projectReports,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ [REPORTS] Erro ao gerar relatório:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
