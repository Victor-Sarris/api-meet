/**
 * @file components/SalaDeConsulta.jsx
 * @description Sala de Consulta — tela principal da videoconferência.
 * Renderiza os feeds de vídeo dos participantes e a barra de controles.
 *
 * Arquitetura:
 *  <LiveKitRoom> → provider que conecta ao servidor e disponibiliza contexto
 *    <RoomAudioRenderer> → renderiza áudio de todos os participantes
 *    <VideoConferencia> → grid de vídeos + barra de controles
 *
 * Props:
 *  - token: string JWT para autenticação na sala
 *  - liveKitUrl: string URL do servidor LiveKit (ex: ws://localhost:7880)
 *  - infoSala: Object informações do participante e da sala
 *  - onEncerrar: Function callback para voltar à sala de espera
 */

import React from "react";
import {
  LiveKitRoom,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  useTracks,
  useParticipants,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { BarraControles } from "./BarraControles.jsx";

/**
 * @component VideoConferencia
 * @desc Componente interno que consome o contexto do LiveKitRoom.
 * Renderiza o grid de vídeos e a barra de controles inferior.
 */
function VideoConferencia({ infoSala, onEncerrar }) {
  // Obtém todas as tracks de câmera e compartilhamento de tela ativas na sala
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  const participantes = useParticipants();
  const totalParticipantes = participantes.length;

  return (
    <div className="relative h-screen bg-gray-900 overflow-hidden">

      {/* === Header discreto com info da sessão === */}
      <div className="absolute top-0 left-0 right-0 z-40 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo e nome da sala */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-therapy-500/90 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3C7 3 3 7.5 3 12s4.5 9 9 9c2 0 4-.5 5.5-1.5" />
              </svg>
            </div>
            <div>
              <p className="text-white font-medium text-sm font-serif">Therapy</p>
              <p className="text-white/50 text-xs">Sessão em andamento</p>
            </div>
          </div>

          {/* Badge de participantes e papel do usuário */}
          <div className="flex items-center gap-2">
            {infoSala?.participante?.ehAdmin && (
              <span className="px-3 py-1 bg-therapy-500/80 text-white text-xs rounded-full font-medium">
                Administrador
              </span>
            )}
            <span className="px-3 py-1 bg-white/10 text-white/70 text-xs rounded-full">
              {totalParticipantes}{" "}
              {totalParticipantes === 1 ? "participante" : "participantes"}
            </span>
          </div>
        </div>
      </div>

      {/* === Grid de vídeos === */}
      {tracks.length > 0 ? (
        <GridLayout
          tracks={tracks}
          style={{ height: "100%", paddingTop: "72px", paddingBottom: "100px" }}
        >
          {/* ParticipantTile renderiza o vídeo + nome de cada participante */}
          <ParticipantTile />
        </GridLayout>
      ) : (
        // Estado vazio: aguardando outros participantes
        <div className="flex items-center justify-center h-full">
          <div className="text-center animate-fade-in">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-slow">
              <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-white/30" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <p className="text-white/60 text-lg font-serif">
              Aguardando o outro participante...
            </p>
            <p className="text-white/30 text-sm mt-2">
              Sua câmera e microfone estão ativos
            </p>
          </div>
        </div>
      )}

      {/* === Renderizador de áudio (invisível, obrigatório) === */}
      <RoomAudioRenderer />

      {/* === Barra de controles inferior === */}
      <BarraControles onEncerrar={onEncerrar} />
    </div>
  );
}

/**
 * @component SalaDeConsulta
 * @desc Componente raiz que inicializa a conexão com o LiveKit.
 */
export function SalaDeConsulta({ token, liveKitUrl, infoSala, onEncerrar }) {
  return (
    <LiveKitRoom
      video={true}   // Ativa câmera ao entrar
      audio={true}   // Ativa microfone ao entrar
      token={token}
      serverUrl={liveKitUrl}
      // Opções do cliente LiveKit
      options={{
        adaptiveStream: true,   // Ajusta qualidade conforme largura de banda
        dynacast: true,         // Otimiza uso de CPU/rede com múltiplos subs
        publishDefaults: {
          simulcast: true,      // Envia múltiplas resoluções para flexibilidade
        },
      }}
      // Callback de desconexão: volta para a sala de espera
      onDisconnected={onEncerrar}
    >
      <VideoConferencia infoSala={infoSala} onEncerrar={onEncerrar} />
    </LiveKitRoom>
  );
}
