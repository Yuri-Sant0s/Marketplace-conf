# Pesponto - Análise Completa e Recomendações de Deploy

## Visão Geral do Projeto

O **Pesponto** é um marketplace brasileiro para confecções e cadeia têxtil, permitindo que empresas publiquem serviços e produtos, recebam solicitações de orçamento via WhatsApp e gerenciem suas presenciais online. O projeto é construído com Node.js, Express, SQLite (better-sqlite3) e EJS para templating.

### Tecnologias Principais
- **Node.js 22** (compatível com `engines.node: "22.x"` no package.json)
- **Express 5** - framework web
- **better-sqlite3** - banco de dados SQLite
- **EJS** - templating engine
- **Leaflet** - mapas
- **Leaflet.markercluster** - clustering de markers
- **Sharp** - processamento de imagens
- **Nodemailer** - envio de e-mails
- **Multer** - upload de arquivos
- **Compression** - compressão de resposta
- **Font sources** - bricolage-grotesque e instrument-sans

### Estrutura de Rotas Principais
- `/` - Página inicial com busca e destaque
- `/confeccoes` - Busca de empresas
- `/servicos` - Lista de serviços
- `/produtos` - Lista de produtos
- `/empresa/:slug` - Perfil da empresa
- `/mapa` - Mapa de localizações
- `/freelancers` - Perfis de freelancers
- `/admin/reputação` - Painel administrativo
- `/anunciar` - Cadastro de empresa

## Problema de Deploy Atual

### SyntaxError Já Foi Corrigido
O histórico do git mostra que um `SyntaxError` em `src/routes/public.js:95` já foi corrigido no commit `ac10fdb` ("correção src/routes/public.js"). O memory `deploy-fix` registra a remoção de um `};` extra. O código atual parece válido.

### Variáveis de Ambiente Necessárias
Para deploy em produção, as seguintes variáveis devem ser definidas:

| Variável | Obrigatório? | Descrição |
|----------|-------------|-----------|
| `SECRET` | **Sim** (em produção) | Segredo para tokens CSRF e anti-spam |
| `NODE_ENV` | Não | `production` ou `development` |
| `PORT` | Não | Porta (padrão: 3000) |
| `BASE_URL` | Não | URL base da aplicação |
| `SITE_NAME` | Não | Nome do site |
| `CONTACT_EMAIL` | Não | E-mail de contato |
| `TRUST_PROXY` | Não | `1` atrás de proxy reverso |
| `DATA_DIR` | Não | Diretório para dados (padrão: `data`) |
| `DB_PATH` | Não | Caminho do banco de dados |
| `UPLOAD_DIR` | Não | Diretório para uploads |
| `SMTP_HOST/PORT/USER/PASS` | Não | Para envio de e-mails |
| `BILLING_ENABLED` | Não | `0` no lançamento (já está configurado) |

## Avaliação de Plataformas de Deploy Gratuitas

### 1. **Back4App** (Plataforma Atual do Usuário)
✅ **Vantagens:**
- Já está usando e parece ser a melhor opção mencionada
- Supporta Node.js nativamente
- Possui banco de dados (PostgreSQL) integrado
- SSL/HSSLITE incluso
- Free tier suficiente para projetos iniciais

⚠️ **Considerações:**
- Verificar se o plano free suporta as limitações (connections, storage, bandwidth)
- Configurar variáveis de ambiente no painel

### 2. **Render**
✅ **Vantagens:**
- Free tier com Node.js support
- PostgreSQL ou SQLite persistente
- Domain personalizado gratuito
- HTTPS automático
- Build logs detalhados

⚠️ **Considerações:**
- Dynos free dormem após 15 min de inatividade (frio startup)
- Limite de 750 hours/month no free tier

### 3. **Railway**
✅ **Vantagens:**
- Deploy direto do GitHub
- Variáveis de ambiente fáceis de configurar
- Database integration
- HTTPS automático
- Good free tier initially

⚠️ **Considerações:**
- Créditos gratuitos limitados, depois cobra
- Pode ser mais caro que Render a longo prazo

### 4. **Fly.io**
✅ **Vantagens:**
- Excellent for Node.js
- Persistent volumes available
- Global distribution
- Good free tier

⚠️ **Considerações:**
- Mais complexo de configurar inicialmente
- Cobrança por recursos consumidos

### 5. **Vercel**
✅ **Vantagens:**
- Deploy extremamente rápido a partir do GitHub
- HTTPS automático
- Edge functions para assets estáticos

⚠️ **Considerações:**
- Originalmente focado em Next.js/React
- Pode precisar de configuração customizada para Express puro
- Free tier com limitações de função serverless

### 6. **Netlify**
✅ **Vantagens:**
- Similar ao Vercel
- Deploy via Git
- HTTPS automático
- Forms handling nativo

⚠️ **Considerações:**
- Focado em sites estáticos/Next.js
- Express precisa de configuração speciale (redirects/_headers)

## ✅ Recomendação: Back4App (Continuar)

**Por que continuar com Back4App:**
1. **Já está sendo usado** - já há ambiente configurado
2. **Node.js nativo** - suporte completo
3. **Banco de dados** - PostgreSQL integrado ou usar o SQLite existente
4. **SSL incluso** - HTTPS automático
5. **Free tier** - provavelmente suficiente para estágio inicial
6. **Familiaridade** - já conhece a plataforma

**Passos para migrar/otimizar no Back4App:**
1. Definir `SECRET` na configuração do app
2. Definir `NODE_ENV=production`
3. Configurar `BASE_URL` com o domínio do Back4App
4. Configurar variáveis SMTP se precisar de e-mails transacionais
5. Usar volumes persistentes para o banco de dados e uploads
6. Configurar `TRUST_PROXY=1` se tráfego vier de balanceador

## Melhorias de Design e UX

### 1. **Rounding Skill (Arredondamento)**
O usuário solicitou melhorias de design, especificamente a "skill de arredondamento". No contexto de design de interface, isso se refere a:

- **Borders raduis** consistentes em todos os componentes
- **Border radius values** usando uma escala espacial (0, 4, 8, 12, 16, 24, 32px)
- **Corner consistency** buttons, cards, inputs, modals

**Arquivos de design atuais:**
- O projeto usa EJS sem CSS framework específico (exceto classes genéricas como `btn`, `card`, `chip`)
- Classes CSS estão em arquivos externos (provavelmente em `public/css/`)

### 2. **Sistema de Espaçamento (Spacing Scale)**
Recomendo implementar uma escala de espaçamento consistente:
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
```

### 3. **Tipografia**
As fontes já estão configuradas:
- `@fontsource-variable/bricolage-grotesque` - fonte display
- `@fontsource-variable/instrument-sans` - fonte body

### 4. **Consistência Visual**
Atualmente o projeto tem classes como:
- `pill`, `pill-demo`, `pill-ok`, `pill-warn`, `pill-off`
- `chip`, `tag`
- `co-card`, `co-body`, `co-title`, `co-loc`, `co-foot`, `co-actions`
- `sv-card`, `sv-meta`, `sv-by`, `btn-row`

Essas classes são boas, mas poderiam se beneficiar de um tema consistente.

### 5. **CSS Organização**
O projeto tem `public/css` - verificar se existe um arquivo de estilos global ou se styles estão inline/inline-em-ejs.

## Melhorias Técnicas

### 1. **Performance**
- ✅ Compressão já ativada (`app.use(compression())`)
- ✅ ETags fortes (`app.set('etag', 'strong')`)
- ✅ Cache control em rotas específicas
- ⚠️ Considerar `cache-control` para assets estáticos em produção

### 2. **Segurança**
- ✅ `x-powered-by` desativado
- ✅ Content Security Policy implementada
- ✅ Headers de segurança variados
- ⚠️ `SECRET` precisa ser definido em produção
- ⚠️ Rate limiting existe (`limit` no auth.js) mas poderia ser mais granular

### 3. **Observabilidade**
- ✅ Track de eventos (buscas, views, orçamentos)
- ⚠️ Logs de erro atuais são bons (`console.error(err)`)
- ⚠️ Considerar structured logging em produção

### 4. **Mobile Responsiveness**
- O layout usa classes grid, wrap, hero-grid que sugerem responsividade
- Verificar em dispositivos reais

### 5. **Acessibilidade**
- Algumas labels e aria-labels presentes
- `data-` attributes para JS interação
- Poderia ter mais `alt` text descriptivo e `focus-visible` styles

## Plano de Ação

### Imediato (Próximas 24h)
1. ✅ Definir variável `SECRET` no ambiente do Back4App
2. ✅ Definir `NODE_ENV=production`
3. ✅ Definir `BASE_URL` com URL do deploy
4. ✅ Testar deploy em staging primeiro

### Curto Prazo (Próximas 2 semanas)
1. Implementar sistema de tema CSS consistente
2. Adicionir valores de `border-radius` e `spacing` como variáveis CSS
3. Revisar contraste de cores para accessibility
4. Otimizar imagens com `sharp` no upload
5. Configurar cron job para limpeza de dados antigos

### Médio Prazo (Próximo mês)
1. Considerar migrar para banco PostgreSQL se volume aumentar
2. Implementar CDN para assets estáticos
3. Adicionir testes automatizados
4. Configurar monitoring e alertas
5. Revisar SEO meta tags em todas as páginas

## Conclusão

O projeto **Pesponto** está em bom estado técnico, com o erro de SyntaxError já corrigido. O **Back4App** é a escolha recomendada continuando, dado que já está em uso e atende às necessidades do projeto (gratuitamente, Node.js support, banco de dados).

As melhorias de design focariam em:
1. Sistema consistente de `border-radius` (skill de arredondamento)
2. Escala de espaçamento vertical/horizontal
3. Tipografia e cores consistentes usando as fontes já instaladas
4. Acessibilidade melhorada

Próximo passo: configurar as variáveis de ambiente obrigatórias no Back4App e fazer um teste de deploy.