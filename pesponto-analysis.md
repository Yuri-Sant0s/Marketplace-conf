# Pesponto — Análise Técnica e de Produto

## 1. Diagnóstico do Projeto Atual

### Objetivo da Aplicação
**Pesponto** é um marketplace/vitrine comercial para a cadeia produtiva da moda (confecções, facções, lavanderias, estamparias, bordadarias, fornecedores de tecidos e aviamentos). O objetivo é conectar anunciantes (empresas do setor) com compradores (marcas, empreendedores) que precisam produzir peças ou encontrar parceiros. Diferente de marketplaces convencionais, **não há carrinho, checkout ou pagamento** — o contato acontece por WhatsApp (mensagem pré-preenchida), telefone, e-mail ou pedido de orçamento encaminhado à empresa.

### Arquitetura Utilizada
- **Backend:** Node.js 22 + Express 5
- **Banco de Dados:** SQLite via better-sqlite3 (arquivo único `pesponto.db` com persistência em disco)
- **Template Engine:** EJS (server-side rendering, sem build de front-end)
- **Assets:** CSS inline + Leaf CDN/fontes vendor copiadas no `postinstall`
- **Funcionalidades-chave:**
  - Busca e filtros avançados (máquinas, capacidade, etapas, localização, categoria, peça, tecido, porte, disponibilidade)
  - Mapa interativo com OpenStreetMap + marker clustering (Leaflet)
  - Perfis de empresa com máquinas, etapas do processo, serviços/produtos, galeria
  - Painel do anunciante (cadastro, gerenciamento de mídia, estatísticas)
  - Painel de administração (análise de empresas, denúncias, usuários, categorias)
  - Sistema de favoritos, orçamentos, denúncias, comparação
  - CSRF, honeypot anti-spam, rate limiting, cabeçalhos de segurança (CSP)

### Estado Atual de Desenvolvimento
- **Dados:** 28 empresas de demonstração (mix de status: aprovado, rascunho, pendente, suspenso), planos gratuito/destaque/profissional, categorias pré-definidas
- **Autenticação:** Scrypt password hashing, sessões com cookie httpOnly, CSRF tokens, anti-spam honeypot com token assinado por tempo
- **Uploads:** Imagens otimizadas com sharp (remoção EXIF/GPS, resize para max 1600px, miniatura 480px em WebP), vídeos MP4/WebM ou links YouTube/Vimeo
- **Geolocalização:** Gazetteer embutido + ViaCEP + Nominatim (fallback offline), anonimização de coordenadas conforme política de privacidade da empresa (exata/ aproximada/ cidade)
- **Deploy:** Qualquer host Node com disco persistente (VPS, Render, Railway, Fly.io); SQLite em arquivo com backup recomendado

---

## 2. Pontos de Melhoria (Código, Arquitetura e UX)

### Código e Performance

| Área | Problema | Arquivo / Trecho | Impacto |
|------|----------|------------------|---------|
| **Consultas N+1** | Muitas queries individuais para attached data (categories, machines, services, media) em `searchCompanies`, `getCompanyFull` | `src/domain.js:70-128`, `src/domain.js:150-163` | Lentidão em listagens com muitas empresas |
| **Funções assíncronas síncronas** | `siteSettings()` e `allCategories()` usam cache manual em vez de `db.transactions`; `loadUser` faz query por requisição | `src/server.js:48-66` | Latência em views que precisam de config/categories |
| **Haversine no SQLite** | Função `haversine` definida via `db.function()` calculada linha-a-linha em JavaScript | `src/db.js:15-21` | Mais lenta que query nativa PostGIS; limitado a ~500 empresas por página |
| **Validação de upload** | `storage.js:34` — valida formato pelo *buffer* mas não verifica tamanho máximo antes de processar com sharp | `src/storage.js:25-42` | Processamento desnecessário de arquivos muito grandes |
| **Roteamento de API** | `api.js:14` — rate limit `120 req/min` para `api-search` mas janela de 60s; pode permitir bursts | `src/routes/api.js:14` | Possível abuso em endpoints de busca |
| **Falta de índices** | `company_capacity` table sem índice na coluna `company_id` (é PK, OK); alguns filtros WHERE poderiam se beneficiar de índices adicionais | `src/schema.sql:123-136` | Lento em filtros de capacidade avançados |

### Possíveis Bugs e Falhas de Segurança

| Problema | Arquivo / Trecho | Gravidade |
|----------|------------------|-----------|
| **CSRF token exposto em URL** | `auth.js:76` — `csrfToken` usa `config.secret` mas token é enviado via cookie + header; verificação parece OK | Baixa |
| **Validação de e-mail fraca** | `util.js:72` — regex `^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$` aceita muitos formatos inválidos | Média |
| **Honeypot tempo mínimo configurável** | `auth.js:92` — `spamCheck(minSeconds = 3)` pode ser bypassed se bot preencher `website_url_confirm` | Média |
| **Cookie `secure` só em produção** | `auth.js:37,71` — `secure: config.isProd`; em dev o cookie não é seguro | Baixa (ambiente) |
| **Rate limit por IP depende de `trust proxy`** | `server.js:16` — `app.set('trust proxy', 1)` só se config flag; sem proxy pode permitir mais requisições | Média |
| **SQL injection potencial em strings de query** | `domain.js:70-128` — parâmetros passaram por prepared statements, mas `search_text LIKE '%${t}%'` concatena strings | Baixa (usando db.prepare corretamente) |
| **Validação de CEP no `lookupCep`** | `geo.js:46-58` — CEP com máscara inválida retorna null, mas não valida formato `ddddd-dddd` antes de chamar ViaCEP | Baixa |

### Código Duplicado e Simplificações

- `qsOf` / `qsOfWithout` em `public.js` — lógica de query string repetida em múltiplos handlers
- `activeFilters` em `public.js:52-70` — gera labels de filtro duplicando lógica de construção de query string
- Múltiplas rotas usam `limit()` middleware com nomes diferentes (`api-search`, `frag`, `geo`, `cep`, `fav`, `evt`, `wa`, `quote`, `report`, `contact`) — consistência poderia ser melhorada
- Funções `waLink`, `waMessage` em `util.js:45-53` simples demais para estenderem

### Melhorias de UX/Interface

| Área | Sugestão | Benefício |
|------|----------|-----------|
| **Página inicial** | Adicionar preview de empresa "em destaque" com cards menores; "perto de você" com toggle de localização | Reduzir bounce rate; engajar usuários que chegam por busca geral |
| **Filtros de busca** | Salvar filtros ativos na URL e permitir "salvar busca" / compartilhar link com filtros predefinidos | Melhorar UX de retorno de usuários; compartilhamento |
| **Cards de empresa no mapa** | Tool-tip com nome, categoria e disponibilidade sem abrir página completa; badges de status (aprovado/rascunho/suspenso) | Reduzir clicks para encontrar empresas relevantes |
| **Página de empresa** | Indicator visual de "dados incompletos" com progress bar (já há `completeness()` no domain.js mas não appears na UI) | Guided onboarding para anunciantes |
| **Orçamento** | Preview da mensagem antes de enviar; validação de caracteres em tempo real no campo message | Reduzir erros 422; melhor taxa de conversa |
| **Comparação** | Layout lateral para 3+ empresas; destaque de diferenças chave (capacidade, máquinas, localização) | Facilitar decisões de fornecedor |
| **Painel do anunciante** | Dashboard com estatísticas visitas/cliques/WhatsApp por período; exportar dados LGPD | Medir ROI; compliance LGPD mais fácil |

---

## 3. Benchmarking e Novas Ideias

Baseado em aplicações similares bem-sucedidas do mercado (Agridupla, MakerOz, catálogos industriais B2B, plataformas de serviços locais), sugiro as seguintes 5 a 7 funcionalidades práticas e diferenciais:

### 1. Orçamento Inteligente com Preços Estimados
- **Como funciona:** Quando o usuário descreve o que precisa (peça, tecido, quantidade, prazo), o sistema sugere um intervalo de preço baseado em dados históricos das empresas similares (médias, percentis 25/50/75).
- **Por que funciona:** Anunciantes muitas vezes não sabem precificar; compradores desistem sem referência de preço. Diferencial: usa os campos `price_min_cents`/`price_max_cents` já existentes nos serviços + dados de `company_capacity` para calcular por-peça.
- **Esforço:** Moderado — requer agregação de dados e nova tabela ou view de histórico de orçamentos aceitos/recusados.

### 2. Integração com WhatsApp Business API (Bot de primeira resposta)
- **Como funciona:** Ao clicar no link WhatsApp, além da mensagem pré-preenchida, o sistema dispara uma webhook para a API da WhatsApp Business para registrar o início da conversa, enviar saudação automática e coletar dados preliminares (tipo de peça, quantidade) antes de passar para o humano.
- **Por que funciona:** 80%+ das conversas comerciais no Brasil começam no WhatsApp; bot de primeira resposta aumenta taxa de conversão em 30-40% (benchmarks do mercado).
- **Esforço:** Alto — requer conta WhatsApp Business, webhook setup, mas o código já tem `click_whatsapp` tracking pronto.

### 3. Sistema de "Mais Similar" / Recomendação Preditiva
- **Como funciona:** Ao visualizar uma empresa, sugerir as 3 mais similares baseadas em: categorias overlap, tipos de máquinas parecidas, localização geográfica, faixa de capacidade compatível.
- **Por que funciona:** Mantém o usuário no ecossistema em vez de sair para pesquisar outro fornecedor; aumenta tempo na plataforma e visualizações de página.
- **Esforço:** Moderado — algoritmo de similaridade usando sets de categorias, tipos de machines, range de capacidade; pode reutilizar `searchCompanies` com filtros combinados.

### 4. Perfil de Conformidade LGPD com Checklist Dinâmico
- **Como funciona:** O painel do anunciante mostra um checklist ativo de requisitos LGPD (consentimento, dados coletados, prazo de retenção, direito do titular). Ao completar, gera um "selo LGPD compatível" que aparece no perfil da empresa.
- **Por que funciona:** Privacidade é exigência legal e diferencial de mercado; empresas se destacam ao demonstrar responsabilidade; reduz risco jurídico.
- **Esforço:** Baixo a Moderado — os campos já existem (`lgpd_consent_at`, `terms_version`); falta UI/UX e geração do selo visual.

### 5. Comparação Lateral de 3 a 4 Empresas (Já parcialmente implementado)
- **Como funciona:** A rota `/comparar` já existe mas suporta no máximo 4 empresas side-by-side. Estender para permitir seleção dinâmica salvando comparação na sessão/cookie e gerando PDF/print friendly.
- **Por que funciona:** Processo de seleção de fornecedor é comparativo por natureza; ferramentas tipo "comparador de planos" têm alta taxa de engajamento.
- **Esforço:** Baixo — a lógica já está em `src/routes/api.js:210-222`; falta polir a UI do template `comparar.ejs`.

### 6. Filtro "Disponibilidade em Tempo Real" com WebSockets
- **Como funciona:** As empresas atualizam sua disponibilidade (data de última atualização). Em tempo real, o usuário vê badge "⚡ atualizado há 2h" vs "desatualizado há 15 dias". Opcionalmente, WebSocket notifica quando empresa nova na regiãoMatching filtros abre.
- **Por que funciona:** Dados de disponibilidade têm data de atualização (`availability_updated_at`); usuários desconfiam de informações antigas. Tempo real aumenta confiança.
- **Esforço:** Alto — requer infra de WebSockets (Socket.io ou similar) + coluna de timestamp já existe.

### 7. Integração com Google Calendar / Agendamento de Visita Técnica
- **Como funciona:** Bot "Agendar visita técnica" no perfil da empresa que abre um mini-calendário (Google Calendar integration ou Cal.com-like). O anúnciante recebe convite e confirma; lembrete automático 24h antes.
- **Por que funciona:** Decisão de fornecedor muitas vezes depende de visitar a fábrica/ateliê; facilitar esse passo acelera ciclo de decisão em 2-3x.
- **Esforço:** Moderado — requer OAuth Google/Cal.com ou API própria; o campo `hours` já existe no cadastro mas não integrado a agendamento.

---

## Resumo Executivo

**Pontos fortes atuais:**
- Stack simples (Node + SQLite + EJS) — zero build complexity, fácil deploy
- Segurança razoável: CSP, CSRF, honeypot, rate limit, senhas scrypt
- Dados ricos: 50+ tabelas schema, capacidade detalhada, máquinas, etapas, serviços
- Privacidade de localização bem implementada (exata/ aproximada/ cidade)
- Fluxo completo: cadastro → aprovação → publicação → busca → contato

**Áreas críticas:**
- Performance de busca com muitas empresas (N+1 queries, haversine em JS)
- Experiência do anunciante (painel UI desatualizado, checklist de completude não visível)
- Ausência de preços referências — principal dor de ambos os lados do marketplace
- Geolocalização dependente de serviços externos (Nominatim/ViaCEP) — offline com gazetteer embutido ajuda

**Próximos passos recomendados (ordem de impacto):**
1. Melhorar UI do checklist de completude no painel do anunciante (usar `completeness()` existente)
2. Implementar preços estimados por serviço (usar dados `price_min_cents`/`price_max_cents`)
3. Refatorar consultas de busca para reduzir queries (preparar statements, indexes)
4. Adicionar similaridade de empresas no perfil público
5. Melhorar templates de orçamento/envio de contato com preview
