/**
 * @file hooks/useTokenLiveKit.js
 * @description Hook customizado que encapsula o fluxo de autenticação
 * para entrada na sala de consulta.
 *
 * Gerencia os estados de:
 *  - carregando: enquanto aguarda o token da API
 *  - erro: quando a autenticação falha
 *  - dados: token e URL do LiveKit prontos para uso
 */

import { useState, useCallback } from "react";
import { solicitarToken } from "../services/meetApi.js";

/**
 * @typedef {Object} EstadoToken
 * @property {string|null} token - JWT do LiveKit, pronto para uso
 * @property {string|null} liveKitUrl - URL do servidor LiveKit (ex: ws://localhost:7880)
 * @property {Object|null} infoSala - Informações da sala e do participante
 * @property {boolean} carregando - True enquanto aguarda resposta da API
 * @property {string|null} erro - Mensagem de erro, se houver
 * @property {Function} obterToken - Função para iniciar o fluxo de autenticação
 */

/**
 * @returns {EstadoToken}
 */
export function useTokenLiveKit() {
  const [token, setToken] = useState(null);
  const [liveKitUrl, setLiveKitUrl] = useState(null);
  const [infoSala, setInfoSala] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  /**
   * Inicia o processo de obtenção do token junto à API.
   * Deve ser chamada quando o usuário confirma entrada na sala.
   *
   * @param {string} userId - ID do usuário
   * @param {string} roomId - ID da sala
   */
  const obterToken = useCallback(async (userId, roomId) => {
    setCarregando(true);
    setErro(null);

    try {
      const dados = await solicitarToken({ userId, roomId });

      setToken(dados.token);
      setLiveKitUrl(dados.liveKitUrl);
      setInfoSala(dados.sala);
    } catch (e) {
      setErro(e.message || "Não foi possível conectar à sala. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }, []);

  return { token, liveKitUrl, infoSala, carregando, erro, obterToken };
}
