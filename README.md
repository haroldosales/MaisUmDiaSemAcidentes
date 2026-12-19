# Mais Um Dia Sem Acidentes

Aplicação web para acompanhar dias seguros, registrar ocorrências e compartilhar dicas de prevenção. A interface usa React e Vite; a API usa Node.js e Express.

## Executar localmente

Requer Node.js e npm.

```bash
npm install
npm run dev
```

O frontend abre em `http://localhost:5173` e encaminha as chamadas `/api` para o servidor local.

Para validar a versão de produção:

```bash
npm run build
```

## Publicar na Vercel

Importe o repositório na Vercel e mantenha o `vercel.json` da raiz para publicar o frontend e os endpoints da API. O projeto não requer variáveis de ambiente para a configuração inicial.

As marcações do calendário são salvas no armazenamento local do navegador.
