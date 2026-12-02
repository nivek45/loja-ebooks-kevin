# Sua Livraria — Vercel + Supabase

Loja de ebooks em português, com catálogo, detalhes, conta, biblioteca e painel administrativo. **Versão acadêmica sem vendas.** Pix fica para uma melhoria futura.

## Publicar

Importe `nivek45/loja-ebooks-kevin` na Vercel, branch `main`, raiz `./`, framework **Next.js**, Node **24.x**. Instalação `npm ci`, build `npm run build`, saída padrão.

**[Passo a passo completo: Vercel, Supabase, administrador e uploads](docs/VERCEL.md)**

A vitrine abre sem credenciais e apresenta seis obras reais como exemplos, com Dom Casmurro em destaque. Preços são ilustrativos; os exemplos não incluem PDF nem compra. Cadastro, recuperação, MFA, uploads e dados persistentes exigem configuração real. Nenhum usuário ou senha padrão é fornecido.

## Arquitetura atual

- Next.js / React: interface e API na Vercel, no mesmo domínio.
- Supabase PostgreSQL: schema privado `store`, consultas parametrizadas e transações.
- Supabase Auth: contas, verificação de email, recuperação e MFA TOTP.
- Supabase Storage privado: capas e PDFs reais passam pela API, com autorização antes do download.
- Scanner separado com ClamAV/qpdf: upload bloqueado enquanto não estiver configurado.

O usuário do banco usado no servidor não pode promover administradores nem alterar/apagar auditorias. O bucket não tem URLs públicas permanentes. Links da aplicação exigem sessão, expiram em 60 segundos e têm uso único. Um reembolso bloqueia novos downloads, mas não apaga cópias já baixadas.

Esta adaptação não transfere automaticamente registros D1 ou arquivos R2 da hospedagem anterior. O site antigo continua independente. [Documentação histórica](docs/ARQUITETURA-ANTERIOR.md).

## Executar localmente

```sh
npm ci
# Copie .env.example para .env.local e configure conforme docs/VERCEL.md.
npm run dev
```

A estrutura PostgreSQL está em `supabase/migrations/001_store.sql`; execute pelo SQL Editor do Supabase antes de conectar o servidor. As permissões estão em `supabase/runtime-role.sql` e o bucket em `supabase/storage.sql`.

## Verificar

```sh
npm run typecheck
npm run lint
npm run test:postgres
npm audit
npm run build
```

Os testes PostgreSQL usam PGlite local e simulam respostas externas de Auth/Pix; Storage usa um ambiente R2 local de teste para os contratos comuns. Isso não comprova que o Supabase remoto, SMTP, Storage ou scanner estejam configurados. `npm test` preserva também os testes da antiga implementação SQLite/D1.

## Limitações antes de apresentar ou vender

- Configure e teste Supabase, SMTP, CAPTCHA direto no provedor e MFA.
- Crie o administrador pelo comando documentado, depois de confirmar email e TOTP.
- Upload: capa até 2 MB e PDF até 4 MB, com scanner configurado.
- Alertas, agendamento e backup remoto/restauração completa exigem configuração e ensaio real.
- Credenciais nunca devem entrar no GitHub; use as variáveis sensíveis da Vercel.
- Revisão legal, direitos das capas/ebooks e homologação de pagamentos permanecem pendentes. `SALES_ENABLED=false`.

Fontes das capas em [docs/capas-fontes.json](docs/capas-fontes.json) e na página `/creditos`. As imagens são referências de edições reais para a apresentação, não uma declaração de autorização comercial.
