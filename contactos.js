
import { supabase } from './supabase.js';

// ==========================================
// 1. ELEMENTOS DO FORMULÁRIO
// ==========================================

const formulario = document.getElementById('contactForm');

const nomeInput = document.getElementById('contactFullName');
const emailInput = document.getElementById('contactEmail');
const telefoneInput = document.getElementById('contactPhone');
const assuntoInput = document.getElementById('contactSubject');
const mensagemInput = document.getElementById('contactMessage');

const botao = document.getElementById('contactSubmitButton');
const mensagemEstado = document.getElementById('contactFormMessage');

// Verificar se todos os elementos existem
if (
    formulario &&
    nomeInput &&
    emailInput &&
    telefoneInput &&
    assuntoInput &&
    mensagemInput &&
    botao &&
    mensagemEstado
) {

    // ==========================================
    // 2. APRESENTAR MENSAGENS
    // ==========================================

    function apresentarMensagem(texto, tipo) {
        mensagemEstado.textContent = texto;
        mensagemEstado.className = `form-message ${tipo}`;
        mensagemEstado.setAttribute('role', 'status');
    }

    // ==========================================
    // 3. ENVIAR MENSAGEM
    // ==========================================

    formulario.addEventListener('submit', async (evento) => {

        evento.preventDefault();

        const nome = nomeInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const telefone = telefoneInput.value.trim();
        const assunto = assuntoInput.value.trim();
        const mensagem = mensagemInput.value.trim();

        // Validação dos campos obrigatórios
        if (!nome || !email || !mensagem) {
            apresentarMensagem(
                'Preenche todos os campos obrigatórios.',
                'error'
            );
            return;
        }

        // Validar email
        if (!emailInput.checkValidity()) {
            apresentarMensagem(
                'Introduz um endereço de email válido.',
                'error'
            );
            return;
        }

        // Validar limites
        if (
            nome.length > 120 ||
            email.length > 254 ||
            telefone.length > 40 ||
            assunto.length > 200 ||
            mensagem.length > 5000
        ) {
            apresentarMensagem(
                'Alguns campos ultrapassam o limite permitido.',
                'error'
            );
            return;
        }

        // Desactivar botão durante o envio
        botao.disabled = true;
        botao.textContent = 'A enviar...';

        try {

            const { error } = await supabase
                .from('contact_messages')
                .insert({
                    id: crypto.randomUUID(),
                    full_name: nome,
                    email: email,
                    phone: telefone || null,
                    subject: assunto || null,
                    message: mensagem
                });

            if (error) {
                throw error;
            }

            apresentarMensagem(
                'Mensagem enviada com sucesso! Obrigado pelo contacto.',
                'success'
            );

            formulario.reset();

        } catch (erro) {

            console.error('Erro ao enviar mensagem:', erro);

            apresentarMensagem(
                'Não foi possível enviar a mensagem. Tenta novamente mais tarde.',
                'error'
            );

        } finally {

            botao.disabled = false;

            botao.innerHTML =
                'Enviar mensagem <i data-lucide="send"></i>';

            if (window.activarIconesDellRon) {
                window.activarIconesDellRon();
            }

        }

    });

} else {
    console.error(
        'Não foram encontrados todos os elementos do formulário de contacto.'
    );
}
