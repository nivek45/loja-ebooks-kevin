# Publicar na Vercel

Esta versão usa Next.js na Vercel, PostgreSQL + Auth + Storage do Supabase. O Pix continua desativado. A hospedagem anterior não é alterada por este repositório. Não foram transferidos dados do D1 nem arquivos do R2.

## 1. Importar o GitHub

Na Vercel: **Add New → Project → Import** `nivek45/loja-ebooks-kevin`, branch `main`. Diretório raiz: `./`. Framework: **Next.js**. Build: `npm run build`. Instalação: `npm ci`. Node: **24.x**. Deixe a pasta de saída no padrão.

Sem credenciais, a vitrine exibe seis obras reais como demonstração; login, upload e vendas não são anunciados como ativos. Publicar a vitrine não configura o banco automaticamente.

## 2. Criar o banco no Supabase

No projeto correto, abra **SQL Editor** e execute, nesta ordem:

1. `supabase/migrations/001_store.sql`, uma única vez. Cria o schema privado `store`; recusa sobrescrever um schema existente.
2. `supabase/runtime-role.sql`, substituindo a senha de exemplo por uma senha aleatória forte **somente no painel**. Não salve a senha no GitHub. Cria `store_app`, que não pode conceder permissões administrativas ou apagar auditorias.
3. `supabase/storage.sql`. Cria o bucket `ebooks-private` com acesso privado. Não adicione políticas públicas de leitura/escrita.

Não exponha o schema `store` em Data API e não conceda acesso a `anon` ou `authenticated`. O navegador usa a API da loja, que verifica o dono de cada pedido. As tabelas não são acessadas diretamente pela chave pública do Supabase.

Em **Connect**, copie a conexão **Transaction pooler**, porta 6543, com o host mostrado pelo próprio painel. Use `store_app.REFERENCIA_DO_PROJETO` como usuário e a senha criada para esse usuário (codificada para URL). Não use a senha de login do site. O servidor verifica o certificado TLS e usa transações e parâmetros separados; não desative a verificação TLS para resolver erros.

## 3. Variáveis na Vercel

Em **Settings → Environment Variables**, preencha e depois faça **Redeploy**:

| Nome | Valor |
| --- | --- |
| `APP_ORIGIN` | URL HTTPS definitiva da Vercel, sem barra final nem caminho |
| `STORE_NAME` | Nome da sua livraria |
| `DATABASE_URL` | Conexão do pooler com o usuário `store_app` |
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Chave pública/publishable do projeto |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave de servidor service_role para o Storage privado |
| `SUPABASE_STORAGE_BUCKET` | `ebooks-private` |
| `RATE_LIMIT_SECRET` | Segredo aleatório de pelo menos 32 bytes |
| `TURNSTILE_SITE_KEY` | Chave pública do CAPTCHA, após configurá-lo no Supabase |
| `SALES_ENABLED` | `false` |
| `PAYMENT_MODE` | `test` |
| `LEGAL_REVIEWED` | `false` até revisão real |

Marque credenciais como sensíveis. Nunca use prefixo `NEXT_PUBLIC_` para segredos. Para gerar um segredo local: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Não envie o resultado pelo chat. Use projetos/credenciais diferentes para testes e produção; não compartilhe banco de produção com previews.

## 4. Cadastro, recuperação e CAPTCHA

No Supabase Auth: habilite email/senha e confirmação de email; configure Site URL com `APP_ORIGIN` e permita exatamente `APP_ORIGIN/conta/confirmar` como redirecionamento. Configure SMTP com um remetente verificado. O serviço padrão de email do Supabase tem restrições e não substitui homologação do SMTP.

Ative proteção CAPTCHA **no painel Supabase Auth**, com o segredo do Turnstile, além da chave pública na Vercel. Isso protege também os endpoints diretos do provedor. Cadastre o domínio da Vercel no Turnstile. Configure limites no próprio Supabase. Teste cadastro, email recebido, confirmação, login, recuperação e logout com duas contas reais.

## 5. Administrador e apresentação

Não existe usuário/senha padrão. Cadastre sua conta, confirme o email e cadastre/verifique o segundo fator TOTP em Minha conta. Habilite TOTP no Supabase se necessário.

Em sua máquina, crie um arquivo privado `.env.operator` com `DATABASE_URL` de **operador/dono do banco**, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `OPERATOR_ID` identificando o responsável. Execute:

```sh
node --env-file=.env.operator scripts/admin.mjs grant UUID_DA_SUA_CONTA
```

O comando verifica email e MFA no provedor e grava permissão e auditoria na mesma transação. A conexão restrita usada na Vercel não pode executar essa concessão. Para revogar, troque `grant` por `revoke`. Não publique `.env.operator`.

Entre com o segundo fator e abra `/admin`. É possível salvar um rascunho com título, descrição e preço. Para publicar um produto, envie uma capa e um PDF próprios e aprovados pelo scanner. Nesta versão, capa até 2 MB e PDF até 4 MB. O scanner de `scanner/` exige hospedagem separada com ClamAV/qpdf e as variáveis `SCANNER_URL` (HTTPS) e `SCANNER_TOKEN`. Upload falha de forma segura enquanto o scanner não estiver configurado. Não invente uma aprovação do scanner para apresentar.

As seis obras demonstrativas aparecem quando o catálogo está vazio e as vendas estão desativadas. Ao publicar livros reais, eles passam a ocupar a vitrine. Os exemplos não têm arquivos para download. Confira os direitos das capas/edições antes de uso comercial; fontes em `/creditos` e `docs/capas-fontes.json`.

## 6. Operação e backups

Configure `ALERT_URL`, `ALERT_TOKEN` e `CRON_SECRET`; um agendador externo deve chamar `POST /api/internal/maintenance` com `Authorization: Bearer CRON_SECRET`. Não use GET público para manutenção. Agendamento e entrega remota de alertas ainda precisam ser validados.

Com ferramentas PostgreSQL instaladas e `.env.local` contendo uma conexão de operador (direta ou Session pooler): `npm run backup`. O comando exporta apenas o schema `store` para `backups/`. Cifre o arquivo e copie para um destino separado, com retenção e acesso restrito. Também faça backup dos objetos do Storage e configure a recuperação do Auth no provedor: o dump da loja **não contém** esses dados.

Para restaurar em projeto isolado vazio, configure `RESTORE_DATABASE_URL` e `RESTORE_CONFIRM=isolated-empty-database` no arquivo privado e execute `npm run restore -- backups/ARQUIVO.dump`. O script recusa um destino que já tenha `store`. Reaplique as permissões de `runtime-role.sql`, recupere os arquivos e confira contagens, hashes e acessos. O snapshot PostgreSQL local foi coberto por teste; `pg_dump/pg_restore` contra serviço remoto e recuperação completa ainda exigem ensaio real.

## 7. Conferir após publicar

- Home, seis capas, catálogo, detalhes e abas de conta carregam sem erro.
- `/api/config` informa vendas desativadas e autenticação pronta somente com as configurações necessárias.
- Cadastro/recuperação enviam emails reais; MFA é exigido no administrador.
- Dois clientes não acessam pedidos/arquivos um do outro, inclusive por IDs alterados.
- Bucket privado, scanner, alertas e backup/restauração funcionam no ambiente remoto.
- Origem exata, HTTPS, cabeçalhos e limites da Vercel/Supabase estão conferidos.

Sem esses testes, a publicação é uma demonstração, não uma loja comercial homologada. Pix e compra real controlada ficam para a etapa futura pedida pelo usuário.

Referências: [Next.js na Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs), [conexões Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres), [limites Vercel](https://vercel.com/docs/functions/limitations), [cabeçalhos de IP](https://vercel.com/docs/headers/request-headers).
