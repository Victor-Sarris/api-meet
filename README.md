# 🌿 Therapy Meet — MVP de Videoconferência

Módulo de videoconferência para a plataforma **Therapy**, construído com LiveKit, React e Node.js.

---

## 📁 Estrutura do Projeto

```
therapy-meet/
├── backend/
│   ├── server.js          # API Express + geração de tokens LiveKit
│   ├── database.json      # Mock de sessões agendadas
│   ├── package.json
│   └── .env.example       # Variáveis de ambiente (copie para .env)
│
└── frontend/
    ├── src/
    │   ├── App.jsx                        # Orquestrador de telas
    │   ├── main.jsx                       # Ponto de entrada React
    │   ├── index.css                      # Estilos globais + Tailwind
    │   ├── components/
    │   │   ├── SalaDeEspera.jsx           # Tela de boas-vindas
    │   │   ├── SalaDeConsulta.jsx         # Sala com LiveKit + grid de vídeos
    │   │   └── BarraControles.jsx         # Controles de mídia (mute, câmera, sair)
    │   ├── hooks/
    │   │   └── useTokenLiveKit.js         # Hook para obter token da API
    │   └── services/
    │       └── meetApi.js                 # Camada HTTP para o backend
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- Node.js 18+
- Docker (para o servidor LiveKit local)

---

### 1. Subir o servidor LiveKit com Docker

```bash
docker run --rm \
  -p 7880:7880 \
  -p 7881:7881 \
  -p 7882:7882/udp \
  -e LIVEKIT_KEYS="devkey: devsecret" \
  livekit/livekit-server \
  --dev \
  --bind 0.0.0.0
```

> As chaves `devkey` / `devsecret` já estão configuradas no `.env.example`.

---

### 2. Backend (Node.js + Express)

```bash
cd backend

# Instalar dependências
npm install

# Copiar e configurar variáveis de ambiente
cp .env.example .env

# Iniciar o servidor (porta 3001)
npm run dev
```

Teste o health check:
```bash
curl http://localhost:3001/api/health
```

Teste a geração de token:
```bash
curl -X POST http://localhost:3001/api/meet/token \
  -H "Content-Type: application/json" \
  -d '{"userId": "psi_ana_lima", "roomId": "sala-joao-dra-ana"}'
```

---

### 3. Frontend (React + Vite)

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento (porta 5173)
npm run dev
```

Acesse: **http://localhost:5173**

---

## 🧪 Testando o Fluxo Completo

Com os três serviços rodando (LiveKit + backend + frontend):

1. Abra **http://localhost:5173** em duas abas do navegador
2. Na primeira aba, selecione **"Dra. Ana Lima"** (psicóloga) e clique em Entrar
3. Na segunda aba, selecione **"João Silva"** (paciente) e clique em Entrar
4. Ambos entrarão na mesma sala (`sala-joao-dra-ana`)

> ⚠️ O paciente entra com publicação **bloqueada** por padrão (sem câmera/microfone).
> Para desbloquear, o psicólogo deve usar a API `updateParticipant` do LiveKit
> (próximo passo de evolução do MVP).

---

## 🔐 Permissões por Papel

| Permissão         | Psicólogo | Paciente |
|-------------------|-----------|----------|
| Publicar câmera   | ✅        | ❌ (bloqueado) |
| Publicar microfone| ✅        | ❌ (bloqueado) |
| Ver/ouvir outros  | ✅        | ✅       |
| Admin da sala     | ✅        | ❌       |
| Criar sala        | ✅        | ❌       |

---

## 📈 Próximos Passos (Pós-MVP)

- [ ] Autenticação real com JWT no backend
- [ ] Substituir `database.json` por banco de dados (PostgreSQL)
- [ ] Botão de "Autorizar paciente" para o psicólogo liberar publicação via LiveKit RPC
- [ ] Chat de texto durante a sessão
- [ ] Gravação da sessão (com consentimento)
- [ ] Sala de espera virtual com fila de atendimento
- [ ] Notificações por e-mail/SMS ao iniciar sessão

---

## 🛠 Tecnologias

| Camada    | Tecnologia                        |
|-----------|-----------------------------------|
| Backend   | Node.js, Express, livekit-server-sdk |
| Frontend  | React 18, Vite, Tailwind CSS      |
| Vídeo     | LiveKit, @livekit/components-react |
| Mock DB   | JSON file (database.json)         |
