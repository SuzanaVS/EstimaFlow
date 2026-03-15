// Servidor Socket.IO para EstimaFlow com MongoDB
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import apiRoutes from "./routes/api.js";
import { Estimation } from "./models/Estimation.js";
import { Sprint } from "./models/Sprint.js";

// Carregar variáveis de ambiente
dotenv.config();

// Conectar ao MongoDB
connectDB();

const app = express();
const httpServer = createServer(app);

// Middleware para parsing JSON
app.use(express.json());

// Configurar CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Rotas da API REST
app.use("/api", apiRoutes);

// Rota de health check
app.get("/", (_req, res) => {
  res.json({ status: "online", message: "EstimaFlow Server Running" });
});

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Armazenar estado das salas em memória
const rooms = new Map();

// Rastrear qual usuário/sala pertence a cada socket
const socketUsers = new Map(); // socketId -> { userName, sprintId }

io.on("connection", (socket) => {
  // Entrar em uma sala
  socket.on("join-room", async ({ sprintId, userName }) => {
    socket.join(sprintId);

    // Rastrear usuário e sala deste socket
    socketUsers.set(socket.id, { userName, sprintId });

    // Carregar sprint do MongoDB para verificar sessão ativa
    let sprintData = null;
    try {
      sprintData = await Sprint.findOne({ id: sprintId }).lean();
    } catch (error) {
      console.error("❌ Erro ao carregar sprint do MongoDB:", error);
    }

    // Inicializar sala se não existir
    if (!rooms.has(sprintId)) {
      rooms.set(sprintId, {
        votes: {},
        status: "voting",
        currentStoryId: null,
        chat: [],
        participants: new Set(),
        estimations: [],
        stories: [],
      });
    }

    const room = rooms.get(sprintId);
    room.participants.add(userName);

    // Se existe sessão ativa no MongoDB, sincronizar estado
    if (sprintData?.votingSession?.isActive) {
      const session = sprintData.votingSession;
      room.currentStoryId = session.currentStoryId || room.currentStoryId;
    }

    // Carregar estimativas do MongoDB se ainda não foram carregadas
    if (room.estimations.length === 0) {
      try {
        const dbEstimations = await Estimation.find({ sprintId }).lean();
        room.estimations = dbEstimations.map((e) => ({
          id: e.id,
          sprintId: e.sprintId,
          storyId: e.storyId,
          storyTitle: e.storyTitle,
          media: e.media,
          votes: Array.isArray(e.votes)
            ? Object.fromEntries(e.votes)
            : e.votes || {},
          timestamp: e.timestamp,
        }));
      } catch (error) {
        console.error("❌ Erro ao carregar estimativas do MongoDB:", error);
      }
    }

    // Enviar estado atual da sala para o usuário
    socket.emit("room-state", {
      votes: room.votes,
      status: room.status,
      currentStoryId: room.currentStoryId,
      chat: room.chat,
      participants: Array.from(room.participants),
      stories: room.stories || [], // Incluir stories no estado
      estimations: room.estimations || [], // Incluir estimativas salvas
    });

    // Notificar outros usuários
    socket.to(sprintId).emit("user-joined", {
      userName,
      participants: Array.from(room.participants),
    });
  });

  // Inicializar sala com stories
  socket.on("init-room", async ({ sprintId, stories }) => {
    // Carregar sprint do MongoDB para verificar sessão ativa
    let sprintData = null;
    try {
      sprintData = await Sprint.findOne({ id: sprintId }).lean();
    } catch (error) {
      console.error("❌ Erro ao carregar sprint:", error);
    }

    if (!rooms.has(sprintId)) {
      // Determinar currentStoryId inicial
      let initialStoryId = stories[0]?.id || null;

      // Se existe sessão ativa, usar currentStoryId da sessão
      if (sprintData?.votingSession?.isActive) {
        const session = sprintData.votingSession;
        initialStoryId = session.currentStoryId || initialStoryId;

        // Se currentStoryId da sessão já foi votado/pulado, buscar próxima pendente
        const votedStories = session.votedStories || [];
        const skippedStories = session.skippedStories || [];
        const processedStories = [...votedStories, ...skippedStories];

        if (!initialStoryId || processedStories.includes(initialStoryId)) {
          const nextPending = stories.find(
            (s) => !processedStories.includes(s.id),
          );
          initialStoryId = nextPending?.id || stories[0]?.id || null;
        }
      }

      rooms.set(sprintId, {
        votes: {},
        status: "voting",
        currentStoryId: initialStoryId,
        chat: [],
        participants: new Set(),
        stories: stories,
        estimations: [],
      });
    } else {
      const room = rooms.get(sprintId);
      room.stories = stories;

      // Se há sessão ativa, sincronizar currentStoryId
      if (sprintData?.votingSession?.isActive) {
        const session = sprintData.votingSession;
        const sessionStoryId = session.currentStoryId;

        if (sessionStoryId) {
          const votedStories = session.votedStories || [];
          const skippedStories = session.skippedStories || [];
          const processedStories = [...votedStories, ...skippedStories];

          // Se story da sessão ainda está pendente, usar ela
          if (!processedStories.includes(sessionStoryId)) {
            room.currentStoryId = sessionStoryId;
          } else {
            // Buscar próxima pendente
            const nextPending = stories.find(
              (s) => !processedStories.includes(s.id),
            );
            room.currentStoryId = nextPending?.id || stories[0]?.id || null;
          }
        }
      } else if (!room.currentStoryId && stories.length > 0) {
        room.currentStoryId = stories[0].id;
      }
    }

    const room = rooms.get(sprintId);

    // Enviar estado completo da sala para todos
    io.to(sprintId).emit("room-state", {
      votes: room.votes,
      status: room.status,
      currentStoryId: room.currentStoryId,
      chat: room.chat,
      participants: Array.from(room.participants),
      stories: room.stories,
      estimations: room.estimations || [],
    });
  });

  // Registrar voto
  socket.on("vote", ({ sprintId, userName, value }) => {
    const room = rooms.get(sprintId);
    if (room && room.status === "voting") {
      room.votes[userName] = value;

      // Broadcast para todos na sala
      io.to(sprintId).emit("vote-updated", {
        userName,
        value,
        votes: room.votes,
      });
    }
  });

  // Revelar votos
  socket.on("reveal", ({ sprintId }) => {
    const room = rooms.get(sprintId);
    if (room) {
      room.status = "revealed";

      io.to(sprintId).emit("votes-revealed", {
        votes: room.votes,
        status: "revealed",
      });
    }
  });

  // Revotar
  socket.on("revote", async ({ sprintId }) => {
    const room = rooms.get(sprintId);
    if (room) {
      room.votes = {};
      room.status = "voting";

      // Remover a story atual de votedStories e skippedStories no MongoDB
      try {
        const sprint = await Sprint.findOne({ id: sprintId });
        if (sprint && sprint.votingSession && room.currentStoryId) {
          const votedIndex = sprint.votingSession.votedStories?.indexOf(
            room.currentStoryId,
          );
          if (votedIndex > -1) {
            sprint.votingSession.votedStories.splice(votedIndex, 1);
          }

          const skippedIndex = sprint.votingSession.skippedStories?.indexOf(
            room.currentStoryId,
          );
          if (skippedIndex > -1) {
            sprint.votingSession.skippedStories.splice(skippedIndex, 1);
          }

          await sprint.save();
        }
      } catch (error) {
        console.error("❌ Erro ao remover story de votadas/puladas:", error);
      }

      io.to(sprintId).emit("revote-started", {
        votes: {},
        status: "voting",
      });
    }
  });

  // Mudar story atual
  socket.on("change-story", ({ sprintId, storyId }) => {
    const room = rooms.get(sprintId);
    if (room) {
      room.currentStoryId = storyId;
      room.votes = {};
      room.status = "voting";

      io.to(sprintId).emit("story-changed", {
        currentStoryId: storyId,
        votes: {},
        status: "voting",
      });
    }
  });

  // Registrar estimativa
  socket.on("register-estimation", async ({ sprintId, estimation }) => {
    console.log("📊 [SOCKET] Registrando estimativa:", {
      sprintId,
      storyId: estimation.storyId,
      media: estimation.media,
    });
    const room = rooms.get(sprintId);
    if (room) {
      try {
        // Salvar estimativa no MongoDB
        const newEstimation = new Estimation({
          id: estimation.id,
          sprintId: estimation.sprintId || sprintId,
          storyId: estimation.storyId,
          storyTitle: estimation.storyTitle,
          media: estimation.media,
          votes: estimation.votes,
          timestamp: estimation.timestamp,
        });
        await newEstimation.save();
        console.log(
          "✅ [SOCKET] Estimativa salva no MongoDB:",
          newEstimation.id,
        );

        // Também salvar em memória para sessão ativa
        room.estimations = room.estimations || [];
        room.estimations.push(estimation);

        // Broadcast para TODOS os clientes da sala (incluindo quem enviou)
        io.to(sprintId).emit("estimation-registered", {
          estimation,
        });
      } catch (error) {
        console.error("❌ Erro ao salvar estimativa no MongoDB:", error);

        // Mesmo com erro no banco, salvar em memória
        room.estimations = room.estimations || [];
        room.estimations.push(estimation);

        io.to(sprintId).emit("estimation-registered", {
          estimation,
        });
      }
    }
  });

  // Mensagem de chat
  socket.on("chat-message", ({ sprintId, userName, text }) => {
    const room = rooms.get(sprintId);
    if (room) {
      const message = {
        id: Date.now().toString(),
        name: userName,
        text,
        timestamp: Date.now(),
      };

      room.chat.push(message);

      // Emitir apenas para outros usuários (não para quem enviou)
      socket.to(sprintId).emit("chat-message-received", message);
    }
  });

  // Quando usuário entra na sala, enviar mensagens existentes
  socket.on("request-chat-history", ({ sprintId }) => {
    const room = rooms.get(sprintId);
    if (room && room.chat) {
      socket.emit("chat-history", { messages: room.chat });
    }
  });

  // Sair da sala
  socket.on("leave-room", ({ sprintId, userName }) => {
    const room = rooms.get(sprintId);
    if (room) {
      room.participants.delete(userName);

      socket.to(sprintId).emit("user-left", {
        userName,
        participants: Array.from(room.participants),
      });
    }
    socket.leave(sprintId);
  });

  // Desconexão
  socket.on("disconnect", () => {
    // Buscar informações do usuário
    const userInfo = socketUsers.get(socket.id);

    if (userInfo) {
      const { userName, sprintId } = userInfo;
      const room = rooms.get(sprintId);

      if (room) {
        // Remover usuário da lista de participantes
        room.participants.delete(userName);

        // Remover voto do usuário se existir
        if (room.votes[userName]) {
          delete room.votes[userName];
        }

        // Notificar outros usuários
        io.to(sprintId).emit("user-left", { userName });

        // Enviar estado atualizado
        io.to(sprintId).emit("room-state", {
          votes: room.votes,
          status: room.status,
          currentStoryId: room.currentStoryId,
          participants: Array.from(room.participants),
        });
      }

      // Remover do rastreamento
      socketUsers.delete(socket.id);
    }
  });
});

const PORT = process.env.PORT || 3333;

httpServer.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   🚀 EstimaFlow Socket.IO Server      ║
  ║   📡 Rodando em: http://localhost:${PORT} ║
  ╚════════════════════════════════════════╝
  `);
});
