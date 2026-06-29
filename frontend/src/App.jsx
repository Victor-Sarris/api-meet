/**
 * @file App.jsx
 * @description Componente raiz da aplicação Therapy Meet.
 * Orquestra o fluxo entre as telas:
 *
 *   [SalaDeEspera] → (token obtido) → [SalaDeConsulta] → (encerrado) → [SalaDeEspera]
 */

import React from "react";
import { SalaDeEspera } from "./components/SalaDeEspera.jsx";
import { SalaDeConsulta } from "./components/SalaDeConsulta.jsx";
import { useTokenLiveKit } from "./hooks/useTokenLiveKit.js";

export default function App() {
  const { token, liveKitUrl, infoSala, carregando, erro, obterToken } =
    useTokenLiveKit();

  // Quando o token está disponível, exibe a sala de consulta
  const estaNaSala = !!token;

  const handleEncerrar = () => {
    // Recarrega a página para limpar todo o estado e voltar ao início
    window.location.reload();
  };

  return (
    <>
      {estaNaSala ? (
        <SalaDeConsulta
          token={token}
          liveKitUrl={liveKitUrl}
          infoSala={infoSala}
          onEncerrar={handleEncerrar}
        />
      ) : (
        <SalaDeEspera
          onEntrar={obterToken}
          carregando={carregando}
          erro={erro}
        />
      )}
    </>
  );
}
