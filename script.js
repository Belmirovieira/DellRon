/* ==========================================
   DELL RON — ARMAZENAMENTO LOCAL (localStorage)
   Sem dependência de Supabase / SQL
========================================== */

const STORAGE_KEYS = {
    theme: 'dellron-theme',
    cookies: 'dellron-cookie-consent',
    settings: 'dellron-settings',
    services: 'dellron-services',
    projects: 'dellron-projects',
    news: 'dellron-news',
    faqs: 'dellron-faqs',
    messages: 'dellron-contact-messages',
    subscribers: 'dellron-subscribers',
    auth: 'dellron-auth-credentials',
    users: 'dellron-auth-users',
    session: 'dellron-auth-session'
};

const DEFAULT_DATA = {
    settings: {
        company_name: 'Dell Ron',
        logo_url: '',
        favicon_url: '',
        email: 'geral@dellron.ao',
        phone: '+244 900 000 000',
        address: 'Luanda, Angola',
        description: 'A Dell Ron é uma empresa angolana dedicada à construção civil, engenharia e execução de soluções profissionais.',
        primary_color: '#c82026',
        secondary_color: '#171717',
        social_links: {}
    },
    services: [
        {
            id: 'srv-1',
            title: 'Construção Civil',
            slug: 'construcao-civil',
            description: 'Execução de obras residenciais, comerciais e institucionais.',
            image_url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
            icon: 'building-2',
            is_active: true,
            display_order: 1
        },
        {
            id: 'srv-2',
            title: 'Reabilitação e Acabamentos',
            slug: 'reabilitacao-acabamentos',
            description: 'Remodelação, acabamentos técnicos e manutenção.',
            image_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80',
            icon: 'hammer',
            is_active: true,
            display_order: 2
        }
    ],
    projects: [
        {
            id: 'prj-1',
            title: 'Residência Moderna Kilamba',
            slug: 'residencia-moderna-kilamba',
            description: 'Construção de moradia com acabamentos contemporâneos.',
            location: 'Kilamba, Luanda',
            client_name: 'Cliente Particular',
            category: 'Residencial',
            cover_image: 'https://images.unsplash.com/photo-1590644365607-1c5a519a7a37?auto=format&fit=crop&w=900&q=80',
            start_date: '2026-01-10',
            completion_date: '2026-08-15',
            is_published: true,
            is_featured: true,
            display_order: 1
        }
    ],
    news: [
        {
            id: 'nws-1',
            title: 'Dell Ron expande actuação em Luanda',
            slug: 'dell-ron-expande-actuacao-luanda',
            excerpt: 'Novas equipas técnicas e reforço operacional.',
            content: 'A Dell Ron reforçou a sua capacidade operacional em Luanda com novos equipamentos e profissionais especializados.',
            cover_image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',
            author: 'Dell Ron',
            published_at: '2026-12-01T10:00:00Z',
            is_published: true
        }
    ],
    faqs: [
        {
            id: 'faq-1',
            question: 'Como posso solicitar um orçamento?',
            answer: 'Preencha o formulário na aba Contactos ou fale directamente com a nossa equipa.',
            category: 'Geral',
            is_active: true,
            display_order: 1
        }
    ],
    auth: {
        email: 'admin@dellron.ao',
        password: 'DellRon@2026'
    },
    users: [
        {
            id: 'usr-admin',
            name: 'Administrador Dell Ron',
            email: 'admin@dellron.ao',
            password: 'DellRon@2026',
            role: 'admin'
        }
    ]
};

function lerLocal(chave, fallback) {
    try {
        const bruto = localStorage.getItem(chave);
        return bruto ? JSON.parse(bruto) : fallback;
    } catch (error) {
        console.warn(`Erro ao ler ${chave} do localStorage:`, error);
        return fallback;
    }
}

function guardarLocal(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (error) {
        console.warn(`Erro ao guardar ${chave} no localStorage:`, error);
        return false;
    }
}

function inicializarLocalStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.settings)) {
        guardarLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
    }
    if (!localStorage.getItem(STORAGE_KEYS.services)) {
        guardarLocal(STORAGE_KEYS.services, DEFAULT_DATA.services);
    }
    if (!localStorage.getItem(STORAGE_KEYS.projects)) {
        guardarLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects);
    }
    if (!localStorage.getItem(STORAGE_KEYS.news)) {
        guardarLocal(STORAGE_KEYS.news, DEFAULT_DATA.news);
    }
    if (!localStorage.getItem(STORAGE_KEYS.faqs)) {
        guardarLocal(STORAGE_KEYS.faqs, DEFAULT_DATA.faqs);
    }
    if (!localStorage.getItem(STORAGE_KEYS.messages)) {
        guardarLocal(STORAGE_KEYS.messages, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.subscribers)) {
        guardarLocal(STORAGE_KEYS.subscribers, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.auth)) {
        guardarLocal(STORAGE_KEYS.auth, DEFAULT_DATA.auth);
    }
    if (!localStorage.getItem(STORAGE_KEYS.users)) {
        guardarLocal(STORAGE_KEYS.users, DEFAULT_DATA.users);
    }
}

inicializarLocalStorage();

const SUPABASE_STORAGE = 'dellron-media';

async function testarLigacaoSupabase() {
    const dados = lerLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
    console.log('Modo localStorage activo (sem Supabase).');
    return {
        sucesso: true,
        dados: [dados]
    };
}

/* ==========================================
   DELL RON — ABAS INDIVIDUAIS
========================================== */

const tabPanels = Array.from(document.querySelectorAll('[data-tab-panel]'));
const navLinks = Array.from(document.querySelectorAll('#mainNavigation .nav-link'));

function activarAba(tabId, { atualizarHash = true } = {}) {
    if (!tabPanels.length) return;

    const alvo = tabPanels.some(panel => panel.dataset.tabPanel === tabId)
        ? tabId
        : 'inicio';

    tabPanels.forEach(panel => {
        const isMatch = panel.dataset.tabPanel === alvo;
        panel.hidden = !isMatch;
        panel.classList.toggle('active', isMatch);
    });

    navLinks.forEach(link => {
        const isMatch = link.dataset.tab === alvo;
        link.classList.toggle('active', isMatch);
        link.setAttribute('aria-selected', String(isMatch));
    });

    if (atualizarHash && window.location.hash !== `#${alvo}`) {
        history.replaceState(null, '', `#${alvo}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (evento) => {
    const trigger = evento.target.closest('[data-tab]');
    if (!trigger) return;

    const tabId = trigger.dataset.tab;
    if (!tabId) return;

    evento.preventDefault();
    activarAba(tabId);

    const navigation = document.getElementById('mainNavigation');
    const menuButton = document.getElementById('menuToggle');
    if (navigation && menuButton) {
        navigation.classList.remove('active');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Abrir menu');
    }
});

window.addEventListener('hashchange', () => {
    const hashTab = window.location.hash.replace(/^#/, '');
    if (hashTab) {
        activarAba(hashTab, { atualizarHash: false });
    }
});

const initialHash = window.location.hash.replace(/^#/, '');
activarAba(initialHash || 'inicio', { atualizarHash: false });

/* ==========================================
   DELL RON — FAIXA INFORMATIVA (COOKIES)
========================================== */

(() => {
    const banner = document.getElementById('cookieBanner');
    if (!banner) return;

    const prefPanel = document.getElementById('cookiePreferencesPanel');
    const acceptBtn = document.getElementById('cookieAcceptBtn');
    const rejectBtn = document.getElementById('cookieRejectBtn');
    const prefsBtn = document.getElementById('cookiePreferencesBtn');
    const savePrefsBtn = document.getElementById('cookieSavePrefsBtn');
    const analyticsPref = document.getElementById('cookieAnalyticsPref');

    const consentGuardado = lerLocal(STORAGE_KEYS.cookies, null);
    if (!consentGuardado) {
        banner.hidden = false;
    }

    function guardarConsentimento(estado, analytics) {
        guardarLocal(STORAGE_KEYS.cookies, {
            status: estado,
            essential: true,
            analytics: Boolean(analytics),
            updated_at: new Date().toISOString()
        });
        banner.hidden = true;
        if (prefPanel) prefPanel.hidden = true;
    }

    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => guardarConsentimento('accepted', true));
    }

    if (rejectBtn) {
        rejectBtn.addEventListener('click', () => guardarConsentimento('rejected', false));
    }

    if (prefsBtn && prefPanel) {
        prefsBtn.addEventListener('click', () => {
            prefPanel.hidden = !prefPanel.hidden;
        });
    }

    if (savePrefsBtn) {
        savePrefsBtn.addEventListener('click', () => {
            const analytics = analyticsPref ? analyticsPref.checked : false;
            guardarConsentimento('custom', analytics);
        });
    }
})();

/* ==========================================
   DELL RON — FUNCIONALIDADES GERAIS
========================================== */

const menuButton = document.getElementById('menuToggle');
const navigation = document.getElementById('mainNavigation');
const themeButton = document.getElementById('themeToggle');

if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
        const isOpen = navigation.classList.toggle('active');

        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute(
            'aria-label',
            isOpen ? 'Fechar menu' : 'Abrir menu'
        );
    });
}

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
    temaGuardado = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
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
            localStorage.setItem(STORAGE_KEYS.theme, novoTema);
        } catch (error) {
            console.warn('Não foi possível guardar a preferência de tema.');
        }
    });
}

const faqFloatingButton = document.getElementById('faqFloatingButton');
if (faqFloatingButton) {
    faqFloatingButton.addEventListener('click', () => activarAba('perguntas'));
}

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

const elementoAno = document.getElementById('currentYear');

if (elementoAno) {
    elementoAno.textContent = new Date().getFullYear();
}

function activarIcones() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
}

activarIcones();

window.activarIconesDellRon = activarIcones;

console.log('Funcionalidades gerais do site Dell Ron carregadas.');

/* ==========================================
   DELL RON — HOME (localStorage)
========================================== */

(() => {
    const elementos = {
        empresa: document.getElementById('companyContent'),
        servicos: document.getElementById('servicesContainer'),
        projectos: document.getElementById('featuredProjects'),
        noticias: document.getElementById('latestNews'),
        faqs: document.getElementById('faqContainer'),
        contactos: document.getElementById('contactInformation'),
        imagemHero: document.getElementById('heroImage')
    };

    const temElementosHome = Object.values(elementos).some(Boolean);
    if (!temElementosHome) return;

    function escaparHTML(valor = '') {
        return String(valor).replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    function obterImagem(caminho) {
        if (!caminho) return '';
        return caminho;
    }

    function carregarEmpresa() {
        const empresa = lerLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
        if (!empresa) return;

        if (elementos.empresa && empresa.description) {
            elementos.empresa.textContent = empresa.description;
        }

        if (empresa.primary_color) {
            document.documentElement.style.setProperty(
                '--primary-color',
                empresa.primary_color
            );
        }

        if (empresa.secondary_color) {
            document.documentElement.style.setProperty(
                '--secondary-color',
                empresa.secondary_color
            );
        }

        const logo = document.querySelector('[data-company-logo]');

        if (logo && empresa.logo_url) {
            logo.src = obterImagem(empresa.logo_url);
            logo.alt = `Logótipo ${empresa.company_name || 'Dell Ron'}`;
        }

        if (empresa.favicon_url) {
            let favicon = document.querySelector('link[rel="icon"]');

            if (!favicon) {
                favicon = document.createElement('link');
                favicon.rel = 'icon';
                document.head.appendChild(favicon);
            }

            favicon.href = obterImagem(empresa.favicon_url);
        }

        if (elementos.contactos) {
            const contactos = [];

            if (empresa.phone) {
                contactos.push(`
                    <div class="contact-card">
                        <i data-lucide="phone"></i>
                        <h3>Telefone</h3>
                        <a href="tel:${escaparHTML(empresa.phone)}">
                            ${escaparHTML(empresa.phone)}
                        </a>
                    </div>
                `);
            }

            if (empresa.email) {
                contactos.push(`
                    <div class="contact-card">
                        <i data-lucide="mail"></i>
                        <h3>Email</h3>
                        <a href="mailto:${escaparHTML(empresa.email)}">
                            ${escaparHTML(empresa.email)}
                        </a>
                    </div>
                `);
            }

            if (empresa.address) {
                contactos.push(`
                    <div class="contact-card">
                        <i data-lucide="map-pin"></i>
                        <h3>Morada</h3>
                        <p>${escaparHTML(empresa.address)}</p>
                    </div>
                `);
            }

            elementos.contactos.innerHTML = contactos.join('');
        }
    }

    function carregarServicos() {
        if (!elementos.servicos) return;

        const servicos = lerLocal(STORAGE_KEYS.services, DEFAULT_DATA.services)
            .filter(s => s.is_active !== false)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        if (!servicos.length) {
            elementos.servicos.innerHTML =
                '<p>Não existem serviços disponíveis de momento.</p>';
            return;
        }

        elementos.servicos.innerHTML = servicos.map(servico => {
            const imagem = obterImagem(servico.image_url);

            return `
                <article class="service-card">
                    ${imagem ? `
                        <img
                            src="${escaparHTML(imagem)}"
                            alt="${escaparHTML(servico.title)}"
                            loading="lazy"
                        >
                    ` : ''}

                    <div class="service-card-content">
                        <i data-lucide="${escaparHTML(servico.icon || 'briefcase-business')}"></i>
                        <h3>${escaparHTML(servico.title)}</h3>
                        <p>${escaparHTML(servico.description || '')}</p>
                    </div>
                </article>
            `;
        }).join('');
    }

    function carregarProjectos() {
        if (!elementos.projectos) return;

        const projectos = lerLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects)
            .filter(p => p.is_published !== false && p.is_featured !== false)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        if (!projectos.length) {
            elementos.projectos.innerHTML =
                '<p>Os nossos projectos em destaque serão apresentados aqui.</p>';
            return;
        }

        elementos.projectos.innerHTML = projectos.map(projecto => {
            const imagem = obterImagem(projecto.cover_image);

            const destino = `./projecto.html?slug=${encodeURIComponent(projecto.slug || '')}`;

            return `
                <article class="project-card">
                    ${imagem ? `
                        <img
                            src="${escaparHTML(imagem)}"
                            alt="${escaparHTML(projecto.title)}"
                            loading="lazy"
                        >
                    ` : ''}

                    <div class="project-card-content">
                        <span>${escaparHTML(projecto.category || 'Projecto')}</span>
                        <h3>${escaparHTML(projecto.title)}</h3>
                        <p>${escaparHTML(projecto.description || '')}</p>

                        ${projecto.location ? `
                            <p>${escaparHTML(projecto.location)}</p>
                        ` : ''}

                        <a href="${escaparHTML(destino)}" data-tab="projectos">
                            Conhecer projecto
                        </a>
                    </div>
                </article>
            `;
        }).join('');
    }

    function carregarNoticias() {
        if (!elementos.noticias) return;

        const noticias = lerLocal(STORAGE_KEYS.news, DEFAULT_DATA.news)
            .filter(n => n.is_published !== false)
            .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
            .slice(0, 3);

        if (!noticias.length) {
            elementos.noticias.innerHTML =
                '<p>As notícias da empresa serão apresentadas aqui.</p>';
            return;
        }

        elementos.noticias.innerHTML = noticias.map(noticia => {
            const imagem = obterImagem(noticia.cover_image);

            const data = noticia.published_at
                ? new Date(noticia.published_at).toLocaleDateString('pt-PT')
                : '';

            const destino = `./noticia.html?slug=${encodeURIComponent(noticia.slug || '')}`;

            return `
                <article class="news-card">
                    ${imagem ? `
                        <img
                            src="${escaparHTML(imagem)}"
                            alt="${escaparHTML(noticia.title)}"
                            loading="lazy"
                        >
                    ` : ''}

                    <div class="news-card-content">
                        <span>${escaparHTML(data)}</span>
                        <h3>${escaparHTML(noticia.title)}</h3>
                        <p>${escaparHTML(noticia.excerpt || '')}</p>

                        <a href="${escaparHTML(destino)}" data-tab="noticias">
                            Ler notícia
                        </a>
                    </div>
                </article>
            `;
        }).join('');
    }

    function carregarFAQs() {
        if (!elementos.faqs) return;

        const faqs = lerLocal(STORAGE_KEYS.faqs, DEFAULT_DATA.faqs)
            .filter(f => f.is_active !== false)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        if (!faqs.length) {
            elementos.faqs.innerHTML =
                '<p>Não existem perguntas frequentes disponíveis.</p>';
            return;
        }

        elementos.faqs.innerHTML = faqs.map(faq => `
            <details class="faq-item">
                <summary>${escaparHTML(faq.question)}</summary>
                <p>${escaparHTML(faq.answer)}</p>
            </details>
        `).join('');
    }

    function iniciarPaginaInicial() {
        console.log('A carregar conteúdos do localStorage...');

        carregarEmpresa();
        carregarServicos();
        carregarProjectos();
        carregarNoticias();
        carregarFAQs();

        if (window.activarIconesDellRon) {
            window.activarIconesDellRon();
        }

        console.log('Carregamento da página inicial concluído.');
    }

    iniciarPaginaInicial();
})();

/* ==========================================
   DELL RON — CONTACTOS (FORMULÁRIO)
========================================== */

(() => {
    const formulario = document.getElementById('contactForm');

    const nomeInput = document.getElementById('contactFullName');
    const emailInput = document.getElementById('contactEmail');
    const telefoneInput = document.getElementById('contactPhone');
    const assuntoInput = document.getElementById('contactSubject');
    const mensagemInput = document.getElementById('contactMessage');

    const botao = document.getElementById('contactSubmitButton');
    const mensagemEstado = document.getElementById('contactFormMessage');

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
        function apresentarMensagem(texto, tipo) {
            mensagemEstado.textContent = texto;
            mensagemEstado.className = `form-message ${tipo}`;
            mensagemEstado.setAttribute('role', 'status');
        }

        formulario.addEventListener('submit', (evento) => {
            evento.preventDefault();

            const nome = nomeInput.value.trim();
            const email = emailInput.value.trim().toLowerCase();
            const telefone = telefoneInput.value.trim();
            const assunto = assuntoInput.value.trim();
            const mensagem = mensagemInput.value.trim();

            if (!nome || !email || !mensagem) {
                apresentarMensagem(
                    'Preenche todos os campos obrigatórios.',
                    'error'
                );
                return;
            }

            if (!emailInput.checkValidity()) {
                apresentarMensagem(
                    'Introduz um endereço de email válido.',
                    'error'
                );
                return;
            }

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

            botao.disabled = true;
            botao.textContent = 'A enviar...';

            try {
                const mensagens = lerLocal(STORAGE_KEYS.messages, []);
                mensagens.push({
                    id: crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}`,
                    full_name: nome,
                    email: email,
                    phone: telefone || null,
                    subject: assunto || null,
                    message: mensagem,
                    created_at: new Date().toISOString()
                });

                const ok = guardarLocal(STORAGE_KEYS.messages, mensagens);
                if (!ok) {
                    throw new Error('Falha ao guardar no localStorage.');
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
    }
})();

/* ==========================================
   DELL RON — SUBSCRIÇÃO
========================================== */

(() => {
    const formulario = document.getElementById('subscriptionForm');
    const emailInput = document.getElementById('subscriberEmail');
    const consentimento = document.getElementById('subscriptionConsent');
    const botao = document.getElementById('subscriptionButton');
    const mensagem = document.getElementById('subscriptionMessage');

    if (formulario && emailInput && consentimento && botao && mensagem) {
        function apresentarMensagem(texto, tipo) {
            mensagem.textContent = texto;
            mensagem.className = `form-message ${tipo}`;
        }

        formulario.addEventListener('submit', (evento) => {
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
                const subscricoes = lerLocal(STORAGE_KEYS.subscribers, []);
                subscricoes.push({
                    id: crypto.randomUUID ? crypto.randomUUID() : `sub-${Date.now()}`,
                    email,
                    is_active: true,
                    subscribed_at: new Date().toISOString()
                });

                const ok = guardarLocal(STORAGE_KEYS.subscribers, subscricoes);
                if (!ok) {
                    throw new Error('Falha ao guardar subscrição.');
                }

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
    }
})();

/* ==========================================
   DELL RON — PROJECTOS (LISTA)
========================================== */

(() => {
    const projectosContainer = document.getElementById('allProjects');
    if (!projectosContainer) return;

    const filtrosContainer = document.getElementById('projectsFilters');
    const contadorProjectos = document.getElementById('projectsCount');

    let todosOsProjectos = [];
    let categoriaActual = 'Todos';

    function escaparHTMLProjectos(valor = '') {
        return String(valor).replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    function obterImagemProjectos(caminho) {
        if (!caminho) return '';
        return caminho;
    }

    function formatarDataProjectos(data) {
        if (!data) return '';

        const resultado = new Date(`${data}T00:00:00`);

        if (Number.isNaN(resultado.getTime())) return '';

        return resultado.toLocaleDateString('pt-PT', {
            month: 'long',
            year: 'numeric'
        });
    }

    function criarCartaoProjecto(projecto) {
        const imagem = obterImagemProjectos(projecto.cover_image);

        const destino = projecto.slug
            ? `./projecto.html?slug=${encodeURIComponent(projecto.slug)}`
            : null;

        return `
            <article class="project-card reveal">
                ${imagem ? `
                    <img
                        src="${escaparHTMLProjectos(imagem)}"
                        alt="${escaparHTMLProjectos(projecto.title)}"
                        loading="lazy"
                    >
                ` : `
                    <div class="project-image-placeholder">
                        <i data-lucide="image"></i>
                    </div>
                `}

                <div class="project-card-content">
                    <span class="project-category">
                        ${escaparHTMLProjectos(projecto.category || 'Projecto')}
                    </span>

                    <h3>${escaparHTMLProjectos(projecto.title)}</h3>
                    <p>${escaparHTMLProjectos(projecto.description || '')}</p>

                    ${projecto.location ? `
                        <p class="project-location">
                            <i data-lucide="map-pin"></i>
                            ${escaparHTMLProjectos(projecto.location)}
                        </p>
                    ` : ''}

                    ${projecto.client_name ? `
                        <p>Cliente: ${escaparHTMLProjectos(projecto.client_name)}</p>
                    ` : ''}

                    ${projecto.completion_date ? `
                        <p>Conclusão: ${escaparHTMLProjectos(formatarDataProjectos(projecto.completion_date))}</p>
                    ` : ''}

                    ${destino ? `
                        <a href="${escaparHTMLProjectos(destino)}">Conhecer projecto</a>
                    ` : `
                        <p>Detalhes indisponíveis.</p>
                    `}
                </div>
            </article>
        `;
    }

    function apresentarProjectos(lista) {
        if (!lista.length) {
            projectosContainer.innerHTML = `
                <p class="empty-message">Não existem projectos nesta categoria.</p>
            `;
            if (contadorProjectos) contadorProjectos.textContent = '0 projectos';
            return;
        }

        projectosContainer.innerHTML = lista.map(criarCartaoProjecto).join('');

        if (contadorProjectos) {
            contadorProjectos.textContent =
                `${lista.length} ${lista.length === 1 ? 'projecto' : 'projectos'}`;
        }

        if (window.activarIconesDellRon) {
            window.activarIconesDellRon();
        }
    }

    function criarFiltros() {
        if (!filtrosContainer) return;

        const categorias = [
            'Todos',
            ...new Set(
                todosOsProjectos
                    .map(projecto => projecto.category)
                    .filter(Boolean)
            )
        ];

        filtrosContainer.innerHTML = categorias.map(categoria => `
            <button
                type="button"
                class="project-filter ${categoria === categoriaActual ? 'active' : ''}"
                data-category="${escaparHTMLProjectos(categoria)}"
            >
                ${escaparHTMLProjectos(categoria)}
            </button>
        `).join('');

        filtrosContainer.querySelectorAll('button').forEach(botao => {
            botao.addEventListener('click', () => {
                categoriaActual = botao.dataset.category;

                filtrosContainer.querySelectorAll('button')
                    .forEach(item => {
                        item.classList.toggle(
                            'active',
                            item.dataset.category === categoriaActual
                        );
                    });

                filtrarProjectos();
            });
        });
    }

    function filtrarProjectos() {
        const projectosFiltrados = categoriaActual === 'Todos'
            ? todosOsProjectos
            : todosOsProjectos.filter(projecto =>
                projecto.category === categoriaActual
            );

        apresentarProjectos(projectosFiltrados);
    }

    function carregarProjectos() {
        projectosContainer.innerHTML = `<p class="loading-message">A carregar projectos...</p>`;

        todosOsProjectos = lerLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects)
            .filter(p => p.is_published !== false)
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        if (!todosOsProjectos.length) {
            projectosContainer.innerHTML = `<p class="empty-message">Ainda não existem projectos publicados.</p>`;
            if (contadorProjectos) contadorProjectos.textContent = '0 projectos';
            if (filtrosContainer) filtrosContainer.innerHTML = '';
            return;
        }

        criarFiltros();
        filtrarProjectos();
    }

    carregarProjectos();
})();

/* ==========================================
   DELL RON — NOTÍCIAS (LISTA)
========================================== */

(() => {
    const noticiasContainer = document.getElementById('allNews');
    if (!noticiasContainer) return;

    const contadorNoticias = document.getElementById('newsCount');
    const paginacao = document.getElementById('newsPagination');

    const noticiasPorPagina = 6;
    let todasNoticias = [];
    let paginaActual = 1;

    function escaparHTMLNoticias(valor = '') {
        return String(valor).replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    function obterImagemNoticias(caminho) {
        if (!caminho) return '';
        return caminho;
    }

    function formatarDataNoticias(data) {
        if (!data) return '';

        const resultado = new Date(data);
        if (Number.isNaN(resultado.getTime())) return '';

        return resultado.toLocaleDateString('pt-PT', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    }

    function criarCartaoNoticia(noticia) {
        const imagem = obterImagemNoticias(noticia.cover_image);

        const destino = noticia.slug
            ? `./noticia.html?slug=${encodeURIComponent(noticia.slug)}`
            : null;

        return `
            <article class="news-card reveal">
                ${imagem ? `
                    <img
                        src="${escaparHTMLNoticias(imagem)}"
                        alt="${escaparHTMLNoticias(noticia.title)}"
                        loading="lazy"
                    >
                ` : `
                    <div class="news-image-placeholder">
                        <i data-lucide="newspaper"></i>
                    </div>
                `}

                <div class="news-card-content">
                    <span class="news-date">
                        ${escaparHTMLNoticias(formatarDataNoticias(noticia.published_at))}
                    </span>

                    <h3>${escaparHTMLNoticias(noticia.title)}</h3>
                    <p>${escaparHTMLNoticias(noticia.excerpt || '')}</p>

                    ${noticia.author ? `
                        <span class="news-author">Por ${escaparHTMLNoticias(noticia.author)}</span>
                    ` : ''}

                    ${destino ? `
                        <a href="${escaparHTMLNoticias(destino)}">
                            Ler notícia
                            <i data-lucide="arrow-right"></i>
                        </a>
                    ` : `
                        <span>Detalhes indisponíveis.</span>
                    `}
                </div>
            </article>
        `;
    }

    function apresentarNoticias() {
        const inicio = (paginaActual - 1) * noticiasPorPagina;
        const noticiasPagina = todasNoticias.slice(inicio, inicio + noticiasPorPagina);

        if (!noticiasPagina.length) {
            noticiasContainer.innerHTML = `<p class="empty-message">Não existem notícias disponíveis.</p>`;
            return;
        }

        noticiasContainer.innerHTML = noticiasPagina.map(criarCartaoNoticia).join('');

        if (window.activarIconesDellRon) {
            window.activarIconesDellRon();
        }
    }

    function criarPaginacao() {
        if (!paginacao) return;

        const totalPaginas = Math.ceil(todasNoticias.length / noticiasPorPagina);
        if (totalPaginas <= 1) {
            paginacao.innerHTML = '';
            return;
        }

        let botoes = '';
        for (let pagina = 1; pagina <= totalPaginas; pagina++) {
            botoes += `
                <button
                    type="button"
                    class="pagination-button ${pagina === paginaActual ? 'active' : ''}"
                    data-page="${pagina}"
                    aria-label="Página ${pagina}"
                    ${pagina === paginaActual ? 'aria-current="page"' : ''}
                >
                    ${pagina}
                </button>
            `;
        }

        paginacao.innerHTML = botoes;

        paginacao.querySelectorAll('button').forEach(botao => {
            botao.addEventListener('click', () => {
                paginaActual = Number(botao.dataset.page);
                apresentarNoticias();
                criarPaginacao();
                window.scrollTo({
                    top: noticiasContainer.offsetTop - 100,
                    behavior: 'smooth'
                });
            });
        });
    }

    function carregarNoticias() {
        noticiasContainer.innerHTML = `<p class="loading-message">A carregar notícias...</p>`;

        todasNoticias = lerLocal(STORAGE_KEYS.news, DEFAULT_DATA.news)
            .filter(n => n.is_published !== false)
            .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));

        if (contadorNoticias) {
            contadorNoticias.textContent =
                `${todasNoticias.length} ${todasNoticias.length === 1 ? 'notícia' : 'notícias'}`;
        }

        if (!todasNoticias.length) {
            noticiasContainer.innerHTML = `<p class="empty-message">Ainda não existem notícias publicadas.</p>`;
            if (paginacao) paginacao.innerHTML = '';
            return;
        }

        apresentarNoticias();
        criarPaginacao();
    }

    carregarNoticias();
})();

/* ==========================================
   DELL RON — NOTÍCIA (DETALHE)
========================================== */

(() => {
    const artigo = document.getElementById('newsArticle');
    if (!artigo) return;

    const carregamento = document.getElementById('newsLoading');
    const erro = document.getElementById('newsError');

    const titulo = document.getElementById('newsTitle');
    const autor = document.getElementById('newsAuthor');
    const data = document.getElementById('newsDate');
    const imagem = document.getElementById('newsCover');
    const imagemContainer = document.getElementById('newsCoverContainer');
    const conteudo = document.getElementById('newsContent');

    const parametros = new URLSearchParams(window.location.search);
    const slug = parametros.get('slug');

    function formatarDataDetalhe(dataPublicacao) {
        if (!dataPublicacao) return '';
        const dataFormatada = new Date(dataPublicacao);
        if (Number.isNaN(dataFormatada.getTime())) return '';

        return dataFormatada.toLocaleDateString('pt-PT', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function apresentarErro(texto) {
        if (carregamento) carregamento.hidden = true;
        artigo.hidden = true;

        if (erro) {
            erro.textContent = texto;
            erro.hidden = false;
        }
    }

    function carregarNoticia() {
        if (!slug) {
            apresentarErro('Não foi indicada nenhuma notícia.');
            return;
        }

        try {
            const listaNoticias = lerLocal(STORAGE_KEYS.news, DEFAULT_DATA.news);
            const noticia = listaNoticias.find(
                item => item.slug === slug && item.is_published !== false
            );

            if (!noticia) {
                apresentarErro('Esta notícia não existe ou já não está disponível.');
                return;
            }

            if (titulo) titulo.textContent = noticia.title || 'Sem título';
            if (conteudo) conteudo.textContent = noticia.content || noticia.excerpt || '';
            if (autor) autor.textContent = noticia.author || 'Dell Ron';
            if (data) data.textContent = formatarDataDetalhe(noticia.published_at);

            if (imagemContainer && imagem) {
                if (noticia.cover_image) {
                    imagem.src = noticia.cover_image;
                    imagem.alt = noticia.title || 'Imagem da notícia';
                    imagemContainer.hidden = false;
                } else {
                    imagemContainer.hidden = true;
                }
            }

            document.title = `${noticia.title || 'Notícia'} | Dell Ron`;

            const descricao = noticia.excerpt ||
                noticia.content ||
                'Notícias e actualizações da Dell Ron.';

            const metaDescricao = document.querySelector('meta[name="description"]');
            if (metaDescricao) {
                metaDescricao.setAttribute('content', descricao.substring(0, 160));
            }

            if (carregamento) carregamento.hidden = true;
            if (erro) erro.hidden = true;
            artigo.hidden = false;
        } catch (error) {
            console.error('Erro ao carregar notícia:', error);
            apresentarErro('Não foi possível carregar esta notícia. Tenta novamente mais tarde.');
        }
    }

    carregarNoticia();
})();

/* ==========================================
   DELL RON — LOGIN / SIGN UP RÁPIDO DO SITE
========================================== */

(() => {
    const trigger = document.getElementById('siteAuthTrigger');
    const backdrop = document.getElementById('siteAuthBackdrop');
    const closeBtn = document.getElementById('siteAuthClose');
    const form = document.getElementById('siteAuthForm');
    const msg = document.getElementById('siteAuthMessage');
    const nameGroup = document.getElementById('siteAuthNameGroup');
    const submitBtn = document.getElementById('siteAuthSubmit');
    const tabs = Array.from(document.querySelectorAll('[data-site-auth-mode]'));
    if (!trigger || !backdrop || !form) return;

    let mode = 'login';

    function obterUsers() {
        const creds = lerLocal(STORAGE_KEYS.auth, DEFAULT_DATA.auth) || DEFAULT_DATA.auth;
        let users = lerLocal(STORAGE_KEYS.users, null);
        if (!Array.isArray(users) || users.length === 0) {
            users = [{
                id: 'usr-admin',
                name: 'Administrador Dell Ron',
                email: String(creds.email || DEFAULT_DATA.auth.email).trim().toLowerCase(),
                password: String(creds.password || DEFAULT_DATA.auth.password),
                role: 'admin'
            }];
            guardarLocal(STORAGE_KEYS.users, users);
        }
        return users;
    }

    function definirModo(novoModo) {
        mode = novoModo === 'signup' ? 'signup' : 'login';
        tabs.forEach(btn => {
            const ativo = btn.dataset.siteAuthMode === mode;
            btn.classList.toggle('active', ativo);
            btn.setAttribute('aria-selected', String(ativo));
        });
        if (nameGroup) {
            nameGroup.hidden = mode !== 'signup';
            nameGroup.style.display = mode === 'signup' ? 'flex' : 'none';
        }
        if (submitBtn) {
            submitBtn.textContent = mode === 'signup' ? 'Criar conta e abrir Admin' : 'Entrar e abrir Admin';
        }
        if (msg) {
            msg.textContent = '';
            msg.className = 'form-message';
        }
    }

    document.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('[data-site-auth-mode]');
        if (!tabBtn) return;
        e.preventDefault();
        definirModo(tabBtn.dataset.siteAuthMode);
    });

    function sessaoValida() {
        const sessao = lerLocal(STORAGE_KEYS.session, null);
        return Boolean(sessao && sessao.email && Number(sessao.expires_at) > Date.now());
    }

    function sincronizarBotao() {
        trigger.textContent = sessaoValida() ? 'Painel Admin' : 'Login / Sign up';
    }

    sincronizarBotao();

    trigger.addEventListener('click', () => {
        if (sessaoValida()) {
            window.location.href = './admin.html';
            return;
        }
        definirModo('login');
        backdrop.hidden = false;
    });

    closeBtn?.addEventListener('click', () => { backdrop.hidden = true; });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = (document.getElementById('siteAuthName')?.value || '').trim();
        const email = document.getElementById('siteAuthEmail').value.trim().toLowerCase();
        const password = document.getElementById('siteAuthPassword').value.trim();
        const users = obterUsers();

        if (!email || !password) {
            if (msg) {
                msg.textContent = 'Preencha o email e a palavra-passe.';
                msg.className = 'form-message error';
            }
            return;
        }

        if (mode === 'signup') {
            if (users.some(u => String(u.email).toLowerCase() === email)) {
                if (msg) {
                    msg.textContent = 'Já existe uma conta com este email.';
                    msg.className = 'form-message error';
                }
                return;
            }
            const novoUser = {
                id: `usr-${Date.now()}`,
                name: nome || email.split('@')[0],
                email,
                password,
                role: 'user'
            };
            users.push(novoUser);
            guardarLocal(STORAGE_KEYS.users, users);
            guardarLocal(STORAGE_KEYS.session, {
                id: novoUser.id,
                name: novoUser.name,
                email: novoUser.email,
                role: novoUser.role,
                expires_at: Date.now() + 1000 * 60 * 60 * 24
            });
            window.location.href = './admin.html';
            return;
        }

        const conta = users.find(
            u => String(u.email).trim().toLowerCase() === email && String(u.password).trim() === password
        );

        if (conta) {
            guardarLocal(STORAGE_KEYS.session, {
                id: conta.id,
                name: conta.name,
                email: conta.email,
                role: conta.role || 'user',
                expires_at: Date.now() + 1000 * 60 * 60 * 24
            });
            window.location.href = './admin.html';
        } else if (msg) {
            msg.textContent = 'Credenciais inválidas.';
            msg.className = 'form-message error';
        }
    });
})();