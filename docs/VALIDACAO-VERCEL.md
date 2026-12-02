# Verificação da adaptação — 02/12/2026

Executado localmente:

- `npm run build`: Next.js compilado com sucesso; páginas renderizadas por requisição para compatibilidade com o nonce CSP.
- `npm run typecheck`: aprovado.
- `npm run lint`: sem erros; avisos de tipos `any` existentes e na interface de compatibilidade do banco.
- Testes com `TEST_POSTGRES=1`: 69 casos, 68 aprovados, zero falhas, um ignorado por testar exportação específica do D1 antigo.
- Regressões PostgreSQL: parâmetros contra injeção, rollback integral, proibição de conceder admin/apagar auditorias/criar tabelas pelo usuário da aplicação, bloqueio do schema para usuário sem permissão e recuperação de snapshot PostgreSQL local. Os quatro testes específicos foram repetidos após o ajuste do script de permissões: aprovados.
- A suíte também cobriu preço no servidor, isolamento de clientes, MFA administrativo, CAPTCHA passado ao provedor, cookies, origem, recuperação sem enumeração, webhooks falsos, idempotência, falhas do provedor, reembolso e links de download expirados/de uso único.
- `npm audit` e `npm audit --omit=dev`: zero vulnerabilidades conhecidas no lockfile verificado.
- Verificação visual no navegador: Dom Casmurro na página inicial, catálogo carregado, login e alternância de abas. Conferência em tela pequena identificou necessidade de permitir quebra de texto nas abas; CSS ajustado.
- Seis imagens locais inspecionadas; capas de referência em português. As fontes estão registradas.

Limites da evidência:

- PostgreSQL é executado localmente via PGlite; a conexão real via pooler/TLS ainda não foi homologada.
- Auth e Pix usam respostas controladas nos testes; nenhum pagamento real foi feito. Pix permanece desativado.
- O contrato de arquivos nos testes utiliza R2/Miniflare local, não comprova a configuração do bucket Supabase remoto.
- SMTP, CAPTCHA direto no projeto real, MFA real, scanner externo, alertas, agendador, backup remoto e restauração completa permanecem pendentes.
- `pg_dump/pg_restore` não foram executados neste computador; os novos comandos foram verificados sintaticamente. O teste de snapshot PGlite não substitui um ensaio remoto.
- Build local não é comprovação de deploy na Vercel. É necessário importar o repositório, preencher variáveis, aplicar SQL e testar os fluxos publicados.
- A publicação comercial exige revisão adicional, direitos de distribuição e homologação dos serviços. Não há alegação de segurança total.
