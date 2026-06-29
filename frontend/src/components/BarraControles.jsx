/**
 * @file components/BarraControles.jsx
 * @description Barra inferior de controles da sala de consulta.
 * Utiliza os hooks do LiveKit para controlar mídias e encerrar a sessão.
 *
 * Controles disponíveis:
 *  - Alternar microfone (mute/unmute)
 *  - Alternar câmera (on/off)
 *  - Encerrar sessão e retornar à tela inicial
 */

import React from "react";
import {
  useLocalParticipant,
  usePersistentUserChoices,
} from "@livekit/components-react";

// === Ícones SVG inline (sem dependência adicional) ===

const IconeMicrofoneAtivo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
  </svg>
);

const IconeMicrofoneDesligado = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.531V19.94a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.506-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
  </svg>
);

const IconeCameraAtiva = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const IconeCameraDesligada = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 01-2.25-2.25V9m12.841 9.091L16.5 19.5m-1.409-1.409c.407-.407.659-.97.659-1.591v-9a2.25 2.25 0 00-2.25-2.25h-9c-.621 0-1.184.252-1.591.659m12.182 12.182L2.909 5.909M1.5 4.5l1.409 1.409" />
  </svg>
);

const IconeEncerrar = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M15.75 3.75a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0V3.75zM9 3.75a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0V3.75zM6 12a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H6.75A.75.75 0 016 12z" />
    <path fillRule="evenodd" d="M5.636 4.575a.75.75 0 010 1.06 9 9 0 000 12.728.75.75 0 11-1.06 1.062A10.5 10.5 0 015.636 4.575zm12.728 0a.75.75 0 011.06 0 10.5 10.5 0 010 14.85.75.75 0 01-1.06-1.06 9 9 0 000-12.728.75.75 0 010-1.062z" clipRule="evenodd" />
  </svg>
);

/**
 * @component BotaoControle
 * @desc Botão reutilizável para a barra de controles.
 */
function BotaoControle({ onClick, ativo = true, perigo = false, titulo, children }) {
  const classeBase =
    "flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-2xl transition-all duration-200 group";

  const classeEstado = perigo
    ? "bg-red-500 hover:bg-red-600 text-white"
    : ativo
    ? "bg-white/10 hover:bg-white/20 text-white"
    : "bg-white/5 hover:bg-white/10 text-white/40";

  return (
    <button
      onClick={onClick}
      title={titulo}
      className={`${classeBase} ${classeEstado}`}
    >
      {children}
      <span className="text-xs font-medium opacity-80 whitespace-nowrap">
        {titulo}
      </span>
    </button>
  );
}

/**
 * @component BarraControles
 * @param {Function} onEncerrar - Callback chamado ao encerrar a sessão
 */
export function BarraControles({ onEncerrar }) {
  // Hook do LiveKit que expõe estado e controles do participante local
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled } =
    useLocalParticipant();

  const alternarMicrofone = () => {
    localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const alternarCamera = () => {
    localParticipant.setCameraEnabled(!isCameraEnabled);
  };

  const handleEncerrar = () => {
    // Confirmação antes de encerrar para evitar acidentes
    if (window.confirm("Deseja encerrar esta sessão?")) {
      localParticipant.disconnect?.();
      onEncerrar();
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 z-50">
      {/* Gradiente sutil para destacar a barra do vídeo */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 to-transparent pointer-events-none" />

      <div className="relative flex items-center justify-center gap-2 px-6 py-5">
        {/* Microfone */}
        <BotaoControle
          onClick={alternarMicrofone}
          ativo={isMicrophoneEnabled}
          titulo={isMicrophoneEnabled ? "Silenciar" : "Ativar Voz"}
        >
          {isMicrophoneEnabled ? (
            <IconeMicrofoneAtivo />
          ) : (
            <IconeMicrofoneDesligado />
          )}
        </BotaoControle>

        {/* Câmera */}
        <BotaoControle
          onClick={alternarCamera}
          ativo={isCameraEnabled}
          titulo={isCameraEnabled ? "Desativar Câmera" : "Ativar Câmera"}
        >
          {isCameraEnabled ? <IconeCameraAtiva /> : <IconeCameraDesligada />}
        </BotaoControle>

        {/* Espaçador */}
        <div className="w-px h-8 bg-white/20 mx-2" />

        {/* Encerrar sessão */}
        <BotaoControle
          onClick={handleEncerrar}
          perigo
          titulo="Encerrar Sessão"
        >
          <IconeEncerrar />
        </BotaoControle>
      </div>
    </div>
  );
}
