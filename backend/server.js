/**
 * @file server.js
 * @description Servidor principal da API de videoconferência Therapy Meet.
 *
 * Responsabilidades:
 *  - Servir endpoints REST para geração de tokens LiveKit
 *  - Validar sessões agendadas via database.json (mock)
 *  - Aplicar permissões granulares baseadas no papel do usuário
 */

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

// Importa as classes necessárias do SDK do LiveKit
const { AccessToken, RoomServiceClient } = require("livekit-server-sdk");

// Carrega as variáveis de ambiente do arquivo .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================================
// Middlewares globais
// ============================================================

// Permite requisições do frontend React (localhost:5173 é a porta padrão do Vite)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);

// Interpreta o corpo das requisições como JSON
app.use(express.json());

// ============================================================
// Utilitários
// ============================================================

/**
 * Lê e retorna os dados do banco de dados mock (database.json).
 * Em produção, isso seria substituído por uma consulta real ao banco de dados.
 * @returns {Object} Dados do arquivo database.json
 */
function lerBancoDeDados() {
  const caminhoDb = path.join(__dirname, "database.json");
  const conteudo = fs.readFileSync(caminhoDb, "utf-8");
  return JSON.parse(conteudo);
}

/**
 * Valida se um usuário tem permissão para entrar em uma determinada sala,
 * verificando se existe uma sessão ativa que contemple ambos.
 *
 * @param {string} userId - ID do usuário solicitante
 * @param {string} roomId - ID da sala de consulta
 * @returns {{ valido: boolean, sessao: Object|null, participante: Object|null }}
 */
function validarAcessoSessao(userId, roomId) {
  const db = lerBancoDeDados();

  // Busca a sessão correspondente à sala informada
  const sessao = db.sessions.find(
    (s) => s.roomId === roomId && s.status === "active"
  );

  if (!sessao) {
    return { valido: false, sessao: null, participante: null };
  }

  // Verifica se o usuário é um participante autorizado desta sessão
  const participante = sessao.participants.find((p) => p.userId === userId);

  if (!participante) {
    return { valido: false, sessao, participante: null };
  }

  return { valido: true, sessao, participante };
}

// ============================================================
// Rotas
// ============================================================

/**
 * @route   GET /api/health
 * @desc    Endpoint de health check para verificar se o servidor está no ar
 * @access  Público
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    servico: "Therapy Meet API",
    timestamp: new Date().toISOString(),
  });
});

/**
 * @route   POST /api/meet/token
 * @desc    Gera um AccessToken do LiveKit para o usuário entrar na sala.
 *
 * Regras de permissão:
 *  - "psicologo": entra como administrador com controle total sobre a sala
 *  - "paciente": entra com microfone e câmera DESATIVADOS por padrão,
 *                 aguardando liberação do psicólogo (simulação de sala de espera)
 *
 * @body    { userId: string, roomId: string }
 * @access  Autenticado (no MVP, apenas validado contra o database.json)
 */
app.post("/api/meet/token", async (req, res) => {
  try {
    const { userId, roomId } = req.body;

    // --- Validação de entrada ---
    if (!userId || !roomId) {
      return res.status(400).json({
        erro: "Parâmetros obrigatórios ausentes: userId e roomId são necessários.",
      });
    }

    // --- Validação de acesso à sessão ---
    const { valido, participante } = validarAcessoSessao(userId, roomId);

    if (!valido) {
      return res.status(403).json({
        erro:
          "Acesso negado. Nenhuma sessão ativa encontrada para este usuário e sala.",
      });
    }

    // --- Configurações de permissão baseadas no papel ---
    const ehPsicologo = participante.role === "psicologo";

    /**
     * Permissões granulares do LiveKit:
     *
     * Psicólogo (Administrador):
     *  - canPublish: true → pode ativar microfone e câmera
     *  - canSubscribe: true → pode ver/ouvir todos os participantes
     *  - canPublishData: true → pode enviar mensagens de dados (chat, controles)
     *  - roomAdmin: true → pode remover participantes, silenciar, etc.
     *  - roomCreate: true → pode criar a sala caso não exista
     *
     * Paciente (Participante aguardando):
     *  - canPublish: false → microfone e câmera BLOQUEADOS até autorização
     *  - canSubscribe: true → pode ver/ouvir o psicólogo
     *  - canPublishData: false → não pode enviar dados arbitrários
     *  - roomAdmin: false → sem poderes administrativos
     */
    const permissoes = ehPsicologo
      ? {
          roomJoin: true,
          room: roomId,
          canPublish: true,
          canSubscribe: true,
          canPublishData: true,
          roomAdmin: true,
          roomCreate: true,
        }
      : {
          roomJoin: true,
          room: roomId,
          canPublish: false, // Bloqueado até o psicólogo autorizar via RPC do LiveKit
          canSubscribe: true,
          canPublishData: false,
          roomAdmin: false,
          roomCreate: false,
        };

    // --- Geração do AccessToken ---
    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: userId,
        name: participante.name, // Nome exibido na interface
        ttl: parseInt(process.env.TOKEN_TTL_SECONDS || "3600"), // Tempo de vida do token
      }
    );

    // Adiciona as permissões ao token
    token.addGrant(permissoes);

    // Serializa o token em formato JWT
    const tokenJwt = await token.toJwt();

    // --- Resposta de sucesso ---
    res.json({
      token: tokenJwt,
      liveKitUrl: process.env.LIVEKIT_HOST,
      sala: {
        id: roomId,
        participante: {
          nome: participante.name,
          papel: participante.role,
          ehAdmin: ehPsicologo,
        },
      },
    });
  } catch (erro) {
    console.error("[Therapy API] Erro ao gerar token:", erro.message);
    res.status(500).json({
      erro: "Erro interno ao gerar o token de acesso. Tente novamente.",
    });
  }
});

// ============================================================
// Inicialização do servidor
// ============================================================

app.listen(PORT, () => {
  console.log(`\n🌿 Therapy Meet API rodando em http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(
    `   LiveKit Host: ${process.env.LIVEKIT_HOST || "não configurado"}\n`
  );
});
