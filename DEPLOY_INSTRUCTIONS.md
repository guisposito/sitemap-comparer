# 🚀 Instruções de Deploy - Sitemap Comparer

## 📋 Passo a Passo Completo

### 1️⃣ Criar Repositório no GitHub

1. Acesse [github.com](https://github.com) e faça login
2. Clique no botão **"+"** no canto superior direito
3. Selecione **"New repository"**
4. Preencha:
   - **Repository name:** `sitemap-comparer`
   - **Description:** `Aplicação para comparar sitemaps entre sites WordPress`
   - **Visibilidade:** Private (recomendado) ou Public
   - ⚠️ **NÃO** marque "Initialize with README" (já temos um)
5. Clique em **"Create repository"**

### 2️⃣ Conectar seu Projeto ao GitHub

Após criar o repositório, o GitHub vai mostrar comandos. Use estes:

```bash
# Adicionar o remote do GitHub (substitua SEU_USUARIO pelo seu usuário)
git remote add origin https://github.com/SEU_USUARIO/sitemap-comparer.git

# Renomear branch para main (opcional, mas recomendado)
git branch -M main

# Fazer push do código
git push -u origin main
```

**Exemplo prático:**
```bash
git remote add origin https://github.com/joaosilva/sitemap-comparer.git
git branch -M main
git push -u origin main
```

### 3️⃣ Deploy no Vercel

#### Opção A: Via Interface Web (Mais Fácil)

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **"Sign Up"** ou **"Login"**
3. Faça login com sua conta do GitHub
4. Clique em **"Add New..."** → **"Project"**
5. Selecione o repositório **`sitemap-comparer`**
6. Clique em **"Import"**
7. Configurações automáticas detectadas:
   - **Framework Preset:** Next.js ✅
   - **Build Command:** `npm run build` ✅
   - **Output Directory:** `.next` ✅
8. Clique em **"Deploy"**
9. Aguarde 2-3 minutos ⏱️
10. Pronto! Sua aplicação está no ar! 🎉

#### Opção B: Via CLI (Avançado)

```bash
# Instalar Vercel CLI
npm install -g vercel

# Fazer login
vercel login

# Deploy
vercel

# Deploy para produção
vercel --prod
```

### 4️⃣ Configurações no Vercel (Opcional)

Após o deploy, você pode configurar:

- **Domínio customizado:** Settings → Domains
- **Variáveis de ambiente:** Settings → Environment Variables
- **Deploy automático:** Já está ativo! Cada push no GitHub = novo deploy

### 5️⃣ Atualizações Futuras

Sempre que fizer mudanças:

```bash
# Adicionar mudanças
git add .

# Commit
git commit -m "descrição da mudança"

# Push
git push
```

O Vercel vai automaticamente fazer o deploy! 🚀

---

## 📝 Comandos Úteis

```bash
# Ver status do Git
git status

# Ver remotes configurados
git remote -v

# Ver histórico de commits
git log --oneline

# Ver URL do deploy no Vercel
vercel ls
```

## ⚠️ Problemas Comuns

### Erro ao fazer push
```bash
# Se der erro de autenticação, use SSH ou configure o Git:
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

### Build falhando no Vercel
- Verifique se todas as dependências estão no `package.json`
- Veja os logs de erro no dashboard do Vercel
- Certifique-se que `npm run build` funciona localmente

---

## 🎯 URLs Importantes

- **GitHub:** https://github.com
- **Vercel:** https://vercel.com
- **Documentação Next.js:** https://nextjs.org/docs
- **Documentação Vercel:** https://vercel.com/docs

---

✅ **Seu projeto já está pronto para o deploy!**

O Git está inicializado, commits feitos, só falta criar o repositório no GitHub e conectar!
