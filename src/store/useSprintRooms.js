// Store local para salas de Planning Poker (sem WebSocket)
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSprintRooms = create(
  persist(
    (set, get) => ({
      rooms: {}, // { [sprintId]: { votes, status, currentStoryId, chat } }
      stories: {}, // { [sprintId]: [stories] }
      estimations: {}, // { [sprintId]: [estimations] }

      // Inicializar sala
      initRoom: (sprintId, storiesList = []) => {
        const currentRoom = get().rooms[sprintId];

        // Se a sala já existe, SEMPRE atualizar as stories para refletir mudanças de status/estimation
        if (currentRoom) {
          set((state) => ({
            stories: {
              ...state.stories,
              [sprintId]: storiesList,
            },
          }));
          return;
        }

        // Criar nova sala
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              votes: {},
              status: "voting",
              currentStoryId: storiesList[0]?.id || null,
              chat: [],
              participants: [],
            },
          },
          stories: {
            ...state.stories,
            [sprintId]: storiesList,
          },
          estimations: {
            ...state.estimations,
            [sprintId]: state.estimations[sprintId] || [],
          },
        }));
      },

      // Definir estado completo da sala (usado pelo Socket.IO)
      setRoomState: (sprintId, state) => {
        set((storeState) => ({
          rooms: {
            ...storeState.rooms,
            [sprintId]: {
              votes: state.votes || {},
              status: state.status || "voting",
              currentStoryId: state.currentStoryId || null,
              chat: state.chat || [],
              participants: state.participants || [],
            },
          },
          // Incluir stories se forem enviadas
          ...(state.stories && {
            stories: {
              ...storeState.stories,
              [sprintId]: state.stories,
            },
          }),
          // Incluir estimations se forem enviadas
          ...(state.estimations && {
            estimations: {
              ...storeState.estimations,
              [sprintId]: state.estimations,
            },
          }),
        }));
      },

      // Atualizar voto individual
      updateVote: (sprintId, userName, value) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              votes: {
                ...state.rooms[sprintId]?.votes,
                [userName]: value,
              },
            },
          },
        }));
      },

      // Atualizar status
      updateStatus: (sprintId, status, votes = null) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              status,
              ...(votes !== null && { votes }),
            },
          },
        }));
      },

      // Atualizar story atual
      updateCurrentStory: (sprintId, storyId) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              currentStoryId: storyId,
            },
          },
        }));
      },

      // Adicionar mensagem de chat local
      addChatMessageLocal: (sprintId, message) => {
        set((state) => {
          const currentChat = state.rooms[sprintId]?.chat || [];

          // Verificar se a mensagem já existe (evitar duplicação)
          const messageExists = currentChat.some(
            (msg) =>
              msg.id === message.id ||
              (msg.name === message.name &&
                msg.text === message.text &&
                Math.abs(msg.timestamp - message.timestamp) < 1000),
          );

          if (messageExists) {
            return state;
          }

          return {
            rooms: {
              ...state.rooms,
              [sprintId]: {
                ...state.rooms[sprintId],
                chat: [...currentChat, message],
              },
            },
          };
        });
      },

      // Adicionar estimativa recebida do servidor
      addEstimation: (sprintId, estimation) => {
        set((state) => ({
          estimations: {
            ...state.estimations,
            [sprintId]: [...(state.estimations[sprintId] || []), estimation],
          },
        }));
      },

      // Remover estimativa de uma story específica
      removeEstimation: (sprintId, storyId) => {
        set((state) => ({
          estimations: {
            ...state.estimations,
            [sprintId]: (state.estimations[sprintId] || []).filter(
              (e) => e.storyId !== storyId,
            ),
          },
        }));
      },

      // Registrar voto
      vote: (sprintId, name, value) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              votes: {
                ...state.rooms[sprintId]?.votes,
                [name]: value,
              },
            },
          },
        }));
      },

      // Revelar votos
      reveal: (sprintId) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              status: "revealed",
            },
          },
        }));
      },

      // Revotar (limpar votos e voltar ao estado voting)
      revote: (sprintId) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              votes: {},
              status: "voting",
            },
          },
        }));
      },

      // Mudar história atual
      setCurrentStory: (sprintId, storyId) => {
        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              currentStoryId: storyId,
              votes: {},
              status: "voting",
            },
          },
        }));
      },

      // Registrar estimativa e avançar
      registerEstimation: (sprintId) => {
        const state = get();
        const room = state.rooms[sprintId];
        const stories = state.stories[sprintId] || [];
        const currentStory = stories.find((s) => s.id === room.currentStoryId);

        if (!currentStory || !room) return;

        // Calcular média dos votos numéricos
        const numericVotes = Object.values(room.votes)
          .filter((v) => !isNaN(parseFloat(v)))
          .map((v) => parseFloat(v));

        const media =
          numericVotes.length > 0
            ? (
                numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length
              ).toFixed(1)
            : null;

        // Adicionar estimativa
        const newEstimation = {
          id: crypto.randomUUID(),
          storyId: currentStory.id,
          storyTitle: currentStory.title,
          media,
          votes: { ...room.votes },
          timestamp: Date.now(),
        };

        const updatedEstimations = [
          ...(state.estimations[sprintId] || []),
          newEstimation,
        ];

        // Avançar para próxima história
        const currentIndex = stories.findIndex(
          (s) => s.id === room.currentStoryId,
        );
        const nextStory = stories[currentIndex + 1];

        set((state) => ({
          estimations: {
            ...state.estimations,
            [sprintId]: updatedEstimations,
          },
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              currentStoryId: nextStory?.id || null,
              votes: {},
              status: "voting",
            },
          },
        }));

        return { media, nextStory };
      },

      // Adicionar mensagem no chat
      addChatMessage: (sprintId, name, text) => {
        const msg = {
          id: crypto.randomUUID(),
          name,
          text,
          timestamp: Date.now(),
        };

        set((state) => ({
          rooms: {
            ...state.rooms,
            [sprintId]: {
              ...state.rooms[sprintId],
              chat: [...(state.rooms[sprintId]?.chat || []), msg],
            },
          },
        }));
      },

      // Obter dados da sala
      getRoomData: (sprintId) => {
        const state = get();
        return {
          room: state.rooms[sprintId] || null,
          stories: state.stories[sprintId] || [],
          estimations: state.estimations[sprintId] || [],
        };
      },

      // Limpar sala
      clearRoom: (sprintId) => {
        set((state) => {
          const { [sprintId]: _, ...remainingRooms } = state.rooms;
          const { [sprintId]: __, ...remainingStories } = state.stories;
          const { [sprintId]: ___, ...remainingEstimations } =
            state.estimations;
          return {
            rooms: remainingRooms,
            stories: remainingStories,
            estimations: remainingEstimations,
          };
        });
      },
    }),
    { name: "sprint-rooms-estimaflow" },
  ),
);
