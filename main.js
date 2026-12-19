
// ==========================================
// DELL RON — FUNCIONALIDADES GERAIS
// ==========================================

// Elementos principais
const menuButton = document.getElementById('menuToggle');
const navigation = document.getElementById('mainNavigation');
const themeButton = document.getElementById('themeToggle');

// ==========================================
// 1. MENU DE NAVEGAÇÃO
// ==========================================

if (menuButton && navigation) {

    menuButton.addEventListener('click', () => {
        const isOpen = navigation.classList.toggle('active');

        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute(
            'aria-label',
            isOpen ? 'Fechar menu' : 'Abrir menu'
        );
    });

    navigation.querySelectorAll('a').forEach(link => {

        link.addEventListener('click', () => {
            navigation.classList.remove('active');

            menuButton.setAttribute('aria-expanded', 'false');
            menuButton.setAttribute('aria-label', 'Abrir menu');
        });

    });

}

// ==========================================
// 2. MODO CLARO E ESCURO
// ==========================================

function aplicarTema(tema) {

    const temaValido = tema === 'dark' ? 'dark' : 'light';

    document.body.dataset.theme = temaValido;

    if (themeButton) {
        themeButton.setAttribute(
            'aria-label',
            temaValido === 'dark'
                ? 'Activar modo claro'
                : 'Activar modo escuro'
        );

        themeButton.setAttribute('aria-pressed', String(temaValido === 'dark'));
    }

}

let temaGuardado = 'light';

try {
    temaGuardado = localStorage.getItem('dellron-theme') || 'light';
} catch (error) {
    console.warn('Não foi possível aceder ao armazenamento do tema.');
}

aplicarTema(temaGuardado);

if (themeButton) {

    themeButton.addEventListener('click', () => {

        const novoTema =
            document.body.dataset.theme === 'dark' ? 'light' : 'dark';

        aplicarTema(novoTema);

        try {
            localStorage.setItem('dellron-theme', novoTema);
        } catch (error) {
            console.warn('Não foi possível guardar a preferência de tema.');
        }

    });

}

// ==========================================
// 3. ANIMAÇÕES DURANTE O SCROLL
// ==========================================

const elementosReveal = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {

    const observador = new IntersectionObserver((entradas, observer) => {

        entradas.forEach(entrada => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add('visible');
                observer.unobserve(entrada.target);

            }

        });

    }, {
        threshold: 0.12
    });

    elementosReveal.forEach(elemento => {
        observador.observe(elemento);
    });

} else {

    elementosReveal.forEach(elemento => {
        elemento.classList.add('visible');
    });

}

// ==========================================
// 4. ANO AUTOMÁTICO NO RODAPÉ
// ==========================================

const elementoAno = document.getElementById('currentYear');

if (elementoAno) {
    elementoAno.textContent = new Date().getFullYear();
}

// ==========================================
// 5. ÍCONES LUCIDE
// ==========================================

function activarIcones() {

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }

}

activarIcones();

// Permitir activar ícones em conteúdos dinâmicos
window.activarIconesDellRon = activarIcones;

// ==========================================
// 6. CONFIRMAÇÃO DE INICIALIZAÇÃO
// ==========================================

console.log('Funcionalidades gerais do site Dell Ron carregadas.');
