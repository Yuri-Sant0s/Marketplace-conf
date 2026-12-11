# Próximos Passos - Sistema de Reputação e Freelancer

## Para Testar o Sistema:

### 1. Iniciar o Servidor
```bash
npm start
```

### 2. Criar um Usuário Freelancer
- Acesse `/entrar` e crie uma conta com role `freelancer`
- Ou diretamente no banco: UPDATE users SET role='freelancer' WHERE email='seu@email.com'

### 3. Preencher o Perfil
- Acesse `/minha-reputacao` para criar o perfil de worker
- Defina: bio, tarifa horária e habilidades

### 4. Testar o Sistema de Avaliação
- Como anunciante, acesse o perfil de um freelancer
- Clique em "Avaliar este Freelancer"
- Deixe de 1 a 5 estrelas com título e comentário

### 5. Testar Demandas
- Como freelancer, acesse `/demandas`
- Veja demandas disponíveis e clique em "Aceitar" ou "Recusar"

## Para o Painel Administrativo:

### 1. Relatório de Reputação
- Acesse `/admin/reputacao`
- Veja estatísticas gerais e lista de freelancers
- Filtre por: todos, top avaliados, baixa reputação, mais ativos

### 2. Migração de Dados Existente
Se houver usuários já cadastrados como freelancer, execute:

```sql
-- Criar perfis para usuários que têm role freelancer
INSERT INTO worker_profiles (user_id, bio, hourly_rate, skills, completed_jobs, average_rating, total_ratings, created_at, updated_at)
SELECT id, '', NULL, '[]', 0, 0, 0, datetime('now'), datetime('now')
FROM users WHERE role='freelancer' AND id NOT IN (SELECT user_id FROM worker_profiles);
```

### 3. Backfill de Avaliações
Para calcular reputações iniciais a partir de dados existentes:

```sql
-- Atualizar ratings médios baseado em avaliações já existentes
UPDATE worker_profiles wp
SET average_rating = (
  SELECT AVG(rating) FROM reviews WHERE reviewee_id = wp.user_id AND type = 'job'
),
total_ratings = (
  SELECT COUNT(*) FROM reviews WHERE reviewee_id = wp.user_id AND type = 'job'
)
WHERE EXISTS (
  SELECT 1 FROM reviews WHERE reviewee_id = wp.user_id AND type = 'job'
);
```

## Features por Fase:

### Fase 1 (Concluída) ✅
- [x] Schema updates (role constraint, reviews, worker_profiles tables)
- [x] Domain functions (reputation calc, profile management, reviews)
- [x] API routes (freelancer listing, profile, demands, reviews)
- [x] Frontend views (list, profile, reputation pages)
- [x] Admin reputation report

### Fase 2 (Opcional)
- [ ] Integração com pagamento (quando BILLING_ENABLED=1)
- [ ] Sistema de mensagens entre freelancer e anunciante
- [ ] Perfil de trabalhador com portfólio de máquinas/serviços
- [ ] Algoritmo de matching (recomendar freelancers por necessidade)

### Fase 3 (Future)
- [ ] Sistema de certificado de conclusão de cursos
- [ ] Histórico de pagamentos e notas fiscais
- [] Aplicativo mobile para receber demandas
- [] Integração com WhatsApp Business API

## Possíveis Melhorias Futuras:

1. **Sistema de Pesos**: Diferentes tipos de avaliações pesam diferente (ex: serviço vs produto)
2. **Anonimato Controlado**: Avaliadores podem optar por ser anônimos
3. **Resposta do Freelancer**: Freelancer pode responder às resenhas
4. **Selo de Verificação**: Perfis verificados com documentos maiores
5. **Rankings por Categoria**: Melhores freelancers por tipo de serviço/peça

## Problemas Conhecidos:

1. **Schema Migration**: O schema.sql usa `IF NOT EXISTS`, então em produção já existente o novo schema só terá efeito após recrear o banco ou migrar dados.
2. **Perfis Órfãos**: Se um usuário for deletado, o worker_profile é deletado em cascata, mas reviews mantêm o reviewee_id (pode ser ajustado com ON DELETE SET NULL).
3. **Rate Limiting**: O spamCheck já prevê 5 submessões por 3 segundos para prevenção de abuso de resenhas.

## Testes Recomendados:

1. Cadastre 3 usuários como freelancer com perfis diferentes
2. Como anunciantes, avalie os freelancers com notas diferentes (1-5 estrelas)
3. Verifique se as pontuações são calculadas corretamente em `/minha-reputacao`
4. Teste o filtro de mínimo de avaliações no `/freelancers`
5. Como admin, verifique o relatório em `/admin/reputacao`
6. Teste aceitar/recusar demandas como freelancer
