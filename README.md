# Entre Elas — Mulheres da Bíblia

Site responsivo em português para sortear mulheres da Bíblia. A lista fica no Supabase; cada nome é atribuído uma única vez no banco, mesmo quando várias pessoas sorteiam ao mesmo tempo ou usam aparelhos diferentes.

## Como funciona

A pessoa informa o próprio nome e recebe aleatoriamente um nome bíblico. O banco reserva esse nome para que ele não apareça nos próximos sorteios. Cada navegador mantém sua sessão anônima e recupera o próprio resultado se recarregar a página.

## Projeto Supabase

O projeto `sorteio-mulheres-biblia` já está criado na região `sa-east-1`, e a migração SQL já foi aplicada. O arquivo `config.js` já contém a URL e a chave pública (publishable) desse projeto.

Antes de disponibilizar o site, habilite **Anonymous Sign-Ins** em **Authentication → Sign In / Providers → Anonymous Sign-Ins** no painel Supabase. Não compartilhe chaves `secret` ou `service_role` no navegador.

O arquivo `supabase.sql` contém a estrutura e a lista inicial de 30 mulheres, para referência ou instalação manual em outro projeto.

## Executar localmente

Requer Node.js 22.12 ou superior.

```bash
npm install
npm run dev
```

Para gerar a versão estática:

```bash
npm run build
npm run preview
```

Publique os arquivos em `dist/` em um host estático, como GitHub Pages ou Vercel, após conectar e habilitar o Supabase.

## Lista inicial

Abigail, Ana, Bate-Seba, Débora, Ester, Eva, Febe, Hagar, Isabel, Joquebede, Lia, Lídia, Loide, Marta, Maria, Maria Madalena, Miriã, Noemi, Priscila, Raquel, Rebeca, Rute, Salomé, Sara, Susana, Tabita, Zípora, Eunice, Hulda e Jael.
