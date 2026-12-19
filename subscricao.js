
import { supabase } from './supabase.js';

// Elementos do formulário
const formulario = document.getElementById('subscriptionForm');
const emailInput = document.getElementById('subscriberEmail');
const consentimento = document.getElementById('subscriptionConsent');
const botao = document.getElementById('subscriptionButton');
const mensagem = document.getElementById('subscriptionMessage');

// Verificar se os elementos existem
if (formulario && emailInput && consentimento && botao && mensagem) {

    // Apresentar mensagens
    function apresentarMensagem(texto, tipo) {
        mensagem.textContent = texto;
        mensagem.className = `form-message ${tipo}`;
    }

    // Processar subscrição
    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const email = emailInput.value.trim().toLowerCase();

        if (!email) {
            apresentarMensagem('Introduz um endereço de email.', 'error');
            return;
        }

        if (!emailInput.checkValidity()) {
            apresentarMensagem('Introduz um email válido.', 'error');
            return;
        }

        if (!consentimento.checked) {
            apresentarMensagem(
                'Tens de aceitar a utilização dos teus dados para a subscrição.',
                'error'
            );
            return;
        }

        botao.disabled = true;
        botao.textContent = 'A processar...';

        try {
            const { error } = await supabase
                .from('subscribers')
                .insert({
                    id: crypto.randomUUID(),
                    email,
                    is_active: true,
                    subscribed_at: new Date().toISOString()
                });

            if (error) throw error;

            apresentarMensagem(
                'Subscrição realizada com sucesso!',
                'success'
            );

            formulario.reset();

        } catch (error) {
            console.error('Erro na subscrição:', error);

            apresentarMensagem(
                'Não foi possível concluir a subscrição. Tenta novamente mais tarde.',
                'error'
            );

        } finally {
            botao.disabled = false;
            botao.textContent = 'Subscrever';
        }
    });

} else {
    console.error('Não foram encontrados todos os elementos do formulário de subscrição.');
}
