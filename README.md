# Entre Elas — Mulheres da Bíblia

Site responsivo em português para sortear mulheres da Bíblia. A lista fica no Supabase; cada nome é atribuído uma única vez no banco, mesmo quando várias pessoas sorteiam ao mesmo tempo ou usam aparelhos diferentes.

## Acessar o site

O repositório está configurado para publicar automaticamente pelo GitHub Pages sempre que houver uma atualização na branch `main`. Após a primeira execução do workflow, o endereço será:

https://emyefp.github.io/sorteio-mulheres-biblia/

## Como funciona

A pessoa informa o próprio nome e recebe aleatoriamente um nome bíblico. O banco reserva esse nome para que ele não apareça nos próximos sorteios. Cada navegador mantém sua sessão anônima e recupera o próprio resultado se recarregar a página.

## Projeto Supabase

O projeto `sorteio-mulheres-biblia` está criado na região `sa-east-1`, com a estrutura SQL aplicada e 30 nomes disponíveis. O arquivo `config.js` já aponta para esse projeto com uma chave publishable pública.

O acesso anônimo precisa estar habilitado em **Authentication → Sign In / Providers → Allow anonymous sign-ins**. Não compartilhe chaves `secret` ou `service_role` no navegador.

O arquivo `supabase.sql` contém a estrutura e lista inicial, para referência ou instalação manual em outro projeto.

## Executar localmente

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev
```

Para gerar a versão estática:

```bash
npm run build
npm run preview
```

## Lista inicial

Abigail, Ana, Bate-Seba, Débora, Ester, Eva, Febe, Hagar, Isabel, Joquebede, Lia, Lídia, Loide, Marta, Maria, Maria Madalena, Miriã, Noemi, Priscila, Raquel, Rebeca, Rute, Salomé, Sara, Susana, Tabita, Zípora, Eunice, Hulda e Jael.
