/**
 * @file services/meetApi.js
 * @description Camada de serviço para comunicação com a API do Therapy Meet.
 *
 * Centraliza todas as chamadas HTTP para o backend, facilitando:
 *  - Troca da URL base em diferentes ambientes (dev/staging/prod)
 *  - Tratamento de erros padronizado
 *  - Adição futura de autenticação (JWT Bearer token)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

/**
 * Solicita um token de acesso ao LiveKit para o usuário entrar na sala.
 *
 * @param {Object} params - Parâmetros da requisição
 * @param {string} params.userId - ID único do usuário (ex: "psi_ana_lima")
 * @param {string} params.roomId - ID da sala de consulta (ex: "sala-joao-dra-ana")
 * @returns {Promise<{ token: string, liveKitUrl: string, sala: Object }>}
 * @throws {Error} Se a requisição falhar ou o servidor retornar um erro
 */
export async function solicitarToken({ userId, roomId }) {
  const resposta = await fetch(`${API_BASE_URL}/api/meet/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Em produção: adicionar Authorization com JWT do usuário autenticado
      // "Authorization": `Bearer ${getAuthToken()}`
    },
    body: JSON.stringify({ userId, roomId }),
  });

  // Trata erros HTTP (4xx, 5xx)
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => ({}));
    throw new Error(
      corpo.erro || `Erro ${resposta.status}: Falha ao obter token de acesso.`
    );
  }

  return resposta.json();
}
