# Sistema de Sessão de Votação - EstimaFlow

## 📋 Resumo das Implementações

Implementado um sistema completo de gerenciamento de sessões de votação para sprints no Planning Poker, com controle de início, progresso e encerramento das votações.

## 🔧 Mudanças no Backend

### 1. Modelo Sprint (models/Sprint.js)

Adicionado campo `votingSession` com os seguintes subcampos:

- **isActive** (Boolean): Indica se há uma sessão ativa
- **startedAt** (Date): Data/hora de início da sessão
- **endedAt** (Date): Data/hora de encerramento
- **startedBy** (String): ID do usuário que iniciou
- **currentStoryId** (String): ID da user story atual sendo votada
- **votedStories** (Array): IDs das stories já votadas
- **skippedStories** (Array): IDs das stories puladas

### 2. Endpoints da API (routes/api.js)

#### POST /api/sprints/:id/start-voting

- Inicia uma sessão de votação
- Busca a primeira user story não votada
- Retorna a sprint atualizada

#### POST /api/sprints/:id/end-voting

- Encerra a sessão ativa
- Marca data de encerramento
- Retorna a sprint atualizada

#### POST /api/sprints/:id/mark-story-voted

- Marca uma user story como votada
- Salva a estimativa final na user story
- Busca automaticamente a próxima story não votada
- Se não houver mais stories, encerra a sessão automaticamente

#### POST /api/sprints/:id/skip-story

- Marca uma story como pulada (pode ser votada depois)
- Avança para a próxima story disponível
- Retorna a sprint atualizada

#### POST /api/sprints/:id/change-current-story

- Muda manualmente a story atual da sessão
- Útil para voltar a uma story anterior
- Retorna a sprint atualizada

## 🎨 Mudanças no Frontend

### 1. Novo Serviço (src/services/votingSession.js)

Criado serviço com funções para:

- `startVotingSession(sprintId, userId)` - Iniciar sessão
- `endVotingSession(sprintId)` - Encerrar sessão
- `markStoryAsVoted(sprintId, storyId, finalEstimation)` - Marcar como votada
- `skipStory(sprintId, storyId)` - Pular story
- `changeCurrentStory(sprintId, storyId)` - Mudar story atual
- `getVotingSessionStatus(sprintId)` - Buscar status da sessão

### 2. SprintManagePage.jsx

- Mantém o botão "Iniciar Sessão de Votação" (já existente)
- Botão só aparece para Product Owners com user stories cadastradas

### 3. SprintRoomPage.jsx

Modificações principais:

- **Função onRegistrarEst()**: Agora marca a story como votada no backend via `markStoryAsVoted()`
- **Nova função onNextStory()**: Pula a story atual com confirmação via SweetAlert2
- **Nova função onEndSession()**: Encerra a sessão com confirmação e redireciona
- **Novo botão "Encerrar Sessão"**: Disponível nos controles do moderador (cor vermelha)
- **Integração com backend**: Todas as ações atualizam o banco de dados

## 📊 Fluxo de Uso

### Para Product Owner (Moderador):

1. **Criar User Stories** (SprintManagePage)
   - Adicionar todas as user stories da sprint

2. **Iniciar Sessão** (SprintManagePage)
   - Clicar em "Iniciar Sessão de Votação"
   - Sistema redireciona para sala de votação
   - Primeira story é carregada automaticamente

3. **Durante a Votação** (SprintRoomPage)
   - Aguardar todos os participantes votarem
   - Clicar em "Revelar Votos"
   - Analisar as estimativas
   - **Opções:**
     - **"Salvar e Próxima"**: Registra estimativa final e avança automaticamente
     - **"Revotar"**: Reinicia votação da story atual
     - **"Pular"**: Pula a story (pode votar depois)
     - **"Encerrar Sessão"**: Finaliza a sessão (stories não votadas podem ser estimadas em outra sessão)

4. **Encerramento Automático**
   - Quando todas as stories forem votadas, sessão encerra automaticamente
   - Ou moderador pode encerrar manualmente a qualquer momento

### Para Desenvolvedores (Participantes):

1. **Entrar na Sala**
   - Acessar link da sprint
   - Aguardar story atual ser apresentada

2. **Votar**
   - Selecionar carta de estimativa
   - Aguardar revelação dos votos
   - Discutir com o time se houver divergências

3. **Continuar**
   - Aguardar moderador avançar para próxima story
   - Repetir processo até todas as stories serem estimadas

## 🔒 Controle de Progresso

### Stories Votadas

- Armazenadas em `votingSession.votedStories[]`
- Têm estimativa final salva no campo `estimation` da UserStory
- Não aparecem mais na fila de votação

### Stories Puladas

- Armazenadas em `votingSession.skippedStories[]`
- Podem ser votadas em outra sessão
- Não têm estimativa definida

### Encerramento de Sessão

- Marca `isActive = false`
- Registra `endedAt` com timestamp
- Stories não votadas permanecem disponíveis para nova sessão

## 🎯 Benefícios

1. **Persistência**: Todo o progresso é salvo no MongoDB
2. **Retomada**: É possível pausar e retomar votações
3. **Flexibilidade**: Stories podem ser puladas e votadas depois
4. **Rastreabilidade**: Histórico completo de quando sessão foi iniciada/encerrada e por quem
5. **Controle**: Moderador tem total controle sobre o fluxo
6. **Automação**: Sistema avança automaticamente quando story é estimada
7. **Validação**: Confirmações para ações importantes (pular, encerrar)

## 🚀 Status da Implementação

✅ **Backend Completo**

- Modelo Sprint com campos de sessão
- 5 endpoints REST implementados
- Validações e tratamento de erros

✅ **Frontend Completo**

- Serviço de sessão criado
- Integração no SprintRoomPage
- Botões e confirmações implementados
- Feedback visual com SweetAlert2

✅ **Servidor Reiniciado**

- Rodando em http://localhost:3333
- Conectado ao MongoDB Atlas
- Pronto para uso

## 📝 Próximos Passos Sugeridos

1. Adicionar indicador visual de progresso (X de Y stories votadas)
2. Exibir lista de stories votadas/puladas na interface
3. Permitir moderador escolher qual story votar (não apenas sequencial)
4. Adicionar relatório de sessão ao final
5. Implementar histórico de sessões anteriores
6. Notificações quando todos votarem
