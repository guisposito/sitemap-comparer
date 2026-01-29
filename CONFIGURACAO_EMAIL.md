# Configuração de Envio de Email

O sistema de feedback precisa de uma das seguintes configurações para enviar emails automaticamente:

## Opção 1: Resend API (Recomendado - Mais Simples)

1. Acesse https://resend.com e crie uma conta gratuita
2. Vá em "API Keys" e crie uma nova chave
3. Crie um arquivo `.env.local` na raiz do projeto:

```env
RESEND_API_KEY=re_sua_chave_aqui
```

4. Reinicie o servidor Next.js

**Limite gratuito**: 3.000 emails/mês

## Opção 2: SMTP (Gmail, Outlook, etc.)

1. Crie um arquivo `.env.local` na raiz do projeto:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-senha-de-app
SMTP_FROM=noreply@sitemap-comparer.com
```

**Para Gmail:**
- Você precisa criar uma "Senha de App" em: https://myaccount.google.com/apppasswords
- Não use sua senha normal do Gmail

**Para Outlook:**
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
```

## Status Atual

**Sem configuração**: Os feedbacks são apenas logados no console do servidor, mas não são enviados por email.

**Com configuração**: Os emails são enviados automaticamente para `guilherme@n1.ag`

## Testando

Após configurar, envie um feedback pelo formulário e verifique:
- Se aparecer "Mensagem enviada com sucesso!" = funcionando ✅
- Se aparecer aviso sobre configuração = precisa configurar ⚠️
