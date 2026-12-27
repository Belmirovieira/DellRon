import { createClient } from
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://jzmkbecvjwagmaaezvyu.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_c5-FjjqcZ-AB-9bzz0BLWQ_rmCYc6yu';

if (
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY === 'sb_publishable_c5-FjjqcZ-AB-9bzz0BLWQ_rmCYc6yu'
) {
    throw new Error(
        'Configuração do Supabase incompleta. Verifica a chave pública.'
    );
}

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    }
);

export const SUPABASE_STORAGE = 'dellron-media';

export async function testarLigacaoSupabase() {
    try {
        const { data, error } = await supabase
            .from('site_settings')
            .select('*')
            .limit(1);

        if (error) {
            console.error(
                'Erro ao consultar o Supabase:',
                error.message
            );

            return {
                sucesso: false,
                mensagem: error.message
            };
        }

        console.log('Ligação ao Supabase confirmada.');

        return {
            sucesso: true,
            dados: data
        };
    } catch (error) {
        console.error(
            'Falha na comunicação com o Supabase:',
            error
        );

        return {
            sucesso: false,
            mensagem: error.message
        };
    }
}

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

    navigation.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navigation.classList.remove('active');

            menuButton.setAttribute('aria-expanded', 'false');
            menuButton.setAttribute('aria-label', 'Abrir menu');
        });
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
   DELL RON — HOME (SUPABASE)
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

        if (/^https?:\/\//i.test(caminho)) {
            return caminho;
        }

        if (caminho.startsWith('/')) {
            return caminho;
        }

        const { data } = supabase.storage
            .from(SUPABASE_STORAGE)
            .getPublicUrl(caminho);

        return data.publicUrl;
    }

    async function consultarTabela(tabela, configuracao = query =>
        query.select('*')
    ) {
        const { data, error } = await configuracao(
            supabase.from(tabela)
        );

        if (error) {
            console.error(`Erro na tabela ${tabela}:`, error.message);
            return [];
        }

        return data || [];
    }

    async function carregarEmpresa() {
        const dados = await consultarTabela(
            'site_settings',
            query => query.select(`
                company_name,
                logo_url,
                favicon_url,
                email,
                phone,
                address,
                description,
                primary_color,
                secondary_color,
                social_links
            `).limit(1)
        );

        const empresa = dados[0];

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

    async function carregarServicos() {
        if (!elementos.servicos) return;

        const servicos = await consultarTabela(
            'services',
            query => query
                .select('id, title, slug, description, image_url, icon, display_order')
                .eq('is_active', true)
                .order('display_order', { ascending: true })
        );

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

    async function carregarProjectos() {
        if (!elementos.projectos) return;

        const projectos = await consultarTabela(
            'projects',
            query => query
                .select(`
                    id,
                    title,
                    slug,
                    description,
                    location,
                    category,
                    cover_image,
                    is_featured,
                    display_order
                `)
                .eq('is_published', true)
                .eq('is_featured', true)
                .order('display_order', { ascending: true })
        );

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

                        <a href="${escaparHTML(destino)}">
                            Conhecer projecto
                        </a>
                    </div>
                </article>
            `;
        }).join('');
    }

    async function carregarNoticias() {
        if (!elementos.noticias) return;

        const noticias = await consultarTabela(
            'news',
            query => query
                .select(`
                    id,
                    title,
                    slug,
                    excerpt,
                    cover_image,
                    author,
                    published_at
                `)
                .eq('is_published', true)
                .order('published_at', { ascending: false })
                .limit(3)
        );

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

                        <a href="${escaparHTML(destino)}">
                            Ler notícia
                        </a>
                    </div>
                </article>
            `;
        }).join('');
    }

    async function carregarFAQs() {
        if (!elementos.faqs) return;

        const faqs = await consultarTabela(
            'faqs',
            query => query
                .select('id, question, answer, category, display_order')
                .eq('is_active', true)
                .order('display_order', { ascending: true })
        );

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

    async function iniciarPaginaInicial() {
        console.log('A carregar conteúdos do Supabase...');

        await Promise.all([            carregarEmpresa(),            carregarServicos(),            carregarProjectos(),            carregarNoticias(),            carregarFAQs()        ]);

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

        formulario.addEventListener('submit', async (evento) => {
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

        if (/^https?:\/\//i.test(caminho)) {
            return caminho;
        }

        if (caminho.startsWith('/')) {
            return caminho;
        }

        const { data } = supabase.storage
            .from(SUPABASE_STORAGE)
            .getPublicUrl(caminho);

        return data.publicUrl;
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

        const categorias = [            'Todos',            ...new Set(                todosOsProjectos                    .map(projecto => projecto.category)                    .filter(Boolean)            )        ];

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

    async function carregarProjectos() {
        projectosContainer.innerHTML = `<p class="loading-message">A carregar projectos...</p>`;

        const { data, error } = await supabase
            .from('projects')
            .select(`
                id,
                title,
                slug,
                description,
                location,
                client_name,
                category,
                cover_image,
                start_date,
                completion_date,
                is_featured,
                display_order
            `)
            .eq('is_published', true)
            .order('display_order', { ascending: true });

        if (error) {
            console.error('Erro ao carregar projectos:', error.message);
            projectosContainer.innerHTML = `
                <p class="error-message">Não foi possível carregar os projectos neste momento.</p>
            `;
            if (contadorProjectos) contadorProjectos.textContent = 'Projectos indisponíveis';
            return;
        }

        todosOsProjectos = data || [];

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

        if (/^https?:\/\//i.test(caminho)) {
            return caminho;
        }

        if (caminho.startsWith('/')) {
            return caminho;
        }

        const { data } = supabase.storage
            .from(SUPABASE_STORAGE)
            .getPublicUrl(caminho);

        return data.publicUrl;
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

    async function carregarNoticias() {
        noticiasContainer.innerHTML = `<p class="loading-message">A carregar notícias...</p>`;

        const { data, error } = await supabase
            .from('news')
            .select(`
                id,
                title,
                slug,
                excerpt,
                cover_image,
                author,
                published_at
            `)
            .eq('is_published', true)
            .order('published_at', { ascending: false });

        if (error) {
            console.error('Erro ao carregar notícias:', error.message);
            noticiasContainer.innerHTML = `
                <p class="error-message">Não foi possível carregar as notícias.</p>
            `;
            if (contadorNoticias) contadorNoticias.textContent = 'Notícias indisponíveis';
            return;
        }

        todasNoticias = data || [];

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

    async function carregarNoticia() {
        if (!slug) {
            apresentarErro('Não foi indicada nenhuma notícia.');
            return;
        }

        try {
            const { data: noticia, error } = await supabase
                .from('news')
                .select(`
                    title,
                    slug,
                    excerpt,
                    content,
                    cover_image,
                    author,
                    published_at,
                    is_published
                `)
                .eq('slug', slug)
                .eq('is_published', true)
                .maybeSingle();

            if (error) throw error;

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
