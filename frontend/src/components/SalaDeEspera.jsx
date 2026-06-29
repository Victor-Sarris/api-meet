/**
 * @file components/SalaDeEspera.jsx
 * @description Sala de Espera — primeira tela que o usuário vê antes de entrar
 * na consulta. O design prioriza acolhimento, clareza e redução de ansiedade,
 * características essenciais em plataformas de saúde mental.
 *
 * Props:
 *  - onEntrar: função chamada quando o usuário confirma a entrada
 *  - carregando: boolean indicando se o token está sendo obtido
 *  - erro: string com mensagem de erro (ou null)
 */

import React, { useState } from "react";

// Ícone SVG simples de folha/saúde (sem dependência externa)
const IconeFolha = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className="w-8 h-8"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3C7 3 3 7.5 3 12s4.5 9 9 9c2 0 4-.5 5.5-1.5C19.5 18.5 21 16 21 13c0-5-4-10-9-10z"
    />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v9l4.5 4.5" />
  </svg>
);

const IconeCamera = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const IconeMicrofone = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
  </svg>
);

const IconeSeguranca = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  </svg>
);

/**
 * Configurações de demonstração para facilitar o teste local.
 * Em produção, estes valores viriam da autenticação do sistema.
 */
const USUARIOS_DEMO = [
  { userId: "psi_ana_lima", nome: "Dra. Ana Lima", papel: "Psicóloga", roomId: "sala-joao-dra-ana" },
  { userId: "pac_joao_silva", nome: "João Silva", papel: "Paciente", roomId: "sala-joao-dra-ana" },
];

/**
 * @component SalaDeEspera
 */
export function SalaDeEspera({ onEntrar, carregando, erro }) {
  // Estado local: usuário selecionado para demo
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(USUARIOS_DEMO[0]);

  const handleEntrar = () => {
    onEntrar(usuarioSelecionado.userId, usuarioSelecionado.roomId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-therapy-50 via-sand-50 to-therapy-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">

        {/* === Cabeçalho com logo === */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-therapy-500 rounded-2xl shadow-lg mb-4 text-white">
            <IconeFolha />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-therapy-800 tracking-tight">
            Therapy
          </h1>
          <p className="text-therapy-600 text-sm mt-1 font-light tracking-wide">
            Consulta Online Segura
          </p>
        </div>

        {/* === Card principal === */}
        <div className="bg-white rounded-3xl shadow-xl shadow-therapy-200/50 p-8 border border-therapy-100">

          {/* Saudação acolhedora */}
          <div className="mb-6">
            <h2 className="font-serif text-xl text-gray-800 font-medium">
              Bem-vindo(a) à sua sessão
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Tudo está pronto. Conecte-se quando se sentir confortável.
            </p>
          </div>

          {/* === Seletor de usuário (apenas para demonstração) === */}
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
            <p className="text-xs font-medium text-amber-700 mb-3 uppercase tracking-wider">
              🧪 Modo demonstração — escolha um participante
            </p>
            <div className="space-y-2">
              {USUARIOS_DEMO.map((usuario) => (
                <button
                  key={usuario.userId}
                  onClick={() => setUsuarioSelecionado(usuario)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
                    usuarioSelecionado.userId === usuario.userId
                      ? "border-therapy-400 bg-therapy-50 text-therapy-800"
                      : "border-gray-200 bg-white text-gray-600 hover:border-therapy-200"
                  }`}
                >
                  <p className="font-medium text-sm">{usuario.nome}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{usuario.papel}</p>
                </button>
              ))}
            </div>
          </div>

          {/* === Lista de garantias de segurança === */}
          <div className="space-y-3 mb-6">
            {[
              { icone: <IconeCamera />, texto: "Câmera e microfone sob seu controle" },
              { icone: <IconeSeguranca />, texto: "Sessão criptografada de ponta a ponta" },
              { icone: <IconeMicrofone />, texto: "Áudio de alta qualidade otimizado" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-gray-500">
                <div className="text-therapy-400 flex-shrink-0">{item.icone}</div>
                <span className="text-sm">{item.texto}</span>
              </div>
            ))}
          </div>

          {/* === Mensagem de erro === */}
          {erro && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl">
              <p className="text-sm text-red-700">
                <span className="font-medium">Ops!</span> {erro}
              </p>
            </div>
          )}

          {/* === Botão de entrada === */}
          <button
            onClick={handleEntrar}
            disabled={carregando}
            className={`w-full py-4 px-6 rounded-2xl font-medium text-white text-sm tracking-wide
              transition-all duration-300 shadow-lg shadow-therapy-300/40
              ${
                carregando
                  ? "bg-therapy-300 cursor-not-allowed"
                  : "bg-therapy-500 hover:bg-therapy-600 hover:shadow-therapy-400/50 active:scale-[0.98]"
              }`}
          >
            {carregando ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Conectando com segurança...
              </span>
            ) : (
              "Entrar na Consulta"
            )}
          </button>

          {/* Nota de privacidade */}
          <p className="text-center text-xs text-gray-400 mt-4">
            Ao entrar, você concorda com nossa{" "}
            <a href="#" className="text-therapy-500 hover:underline">
              Política de Privacidade
            </a>
          </p>
        </div>

        {/* Rodapé discreto */}
        <p className="text-center text-xs text-therapy-400 mt-6">
          Therapy Meet • Powered by LiveKit
        </p>
      </div>
    </div>
  );
}
