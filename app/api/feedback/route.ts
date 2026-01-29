import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    const targetEmail = 'guilherme@n1.ag';
    const emailBody = `
Nova mensagem do Comparador de Sitemaps

Nome: ${name}
Email: ${email}
Assunto: ${subject}

Mensagem:
${message}

---
Enviado em: ${new Date().toLocaleString('pt-BR')}
    `.trim();

    if (process.env.RESEND_API_KEY) {
      try {
        const emailData = {
          from: 'noreply@sitemap-comparer.com',
          to: targetEmail,
          subject: `[Sitemap Comparer] ${subject}`,
          html: emailBody.replace(/\n/g, '<br>'),
          reply_to: email,
        };

        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify(emailData),
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Email enviado com sucesso via Resend:', data);
          return NextResponse.json({
            success: true,
            message: 'Mensagem enviada com sucesso!',
          });
        } else {
          const errorData = await response.json();
          console.error('❌ Erro Resend API:', errorData);
          throw new Error(errorData.message || 'Erro ao enviar email');
        }
      } catch (emailError) {
        console.error('❌ Erro ao enviar email via Resend:', emailError);
        throw emailError;
      }
    }

    console.log('=== FEEDBACK RECEBIDO (SEM ENVIO AUTOMÁTICO) ===');
    console.log('Para:', targetEmail);
    console.log('De:', email);
    console.log('Assunto:', subject);
    console.log('Mensagem:', message);
    console.log('===============================================');
    console.log('\n⚠️  ATENÇÃO: Email não foi enviado automaticamente.');
    console.log('Configure RESEND_API_KEY no arquivo .env.local para envio automático.');
    console.log('Veja CONFIGURACAO_EMAIL.md para instruções.\n');

    return NextResponse.json({
      success: true,
      message: 'Mensagem recebida! Em breve entraremos em contato.',
      note: 'Configure RESEND_API_KEY no .env.local para envio automático de emails',
      warning: true,
    });
  } catch (error) {
    console.error('❌ Erro ao processar feedback:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined,
      },
      { status: 500 }
    );
  }
}
