
import { supabase, SUPABASE_STORAGE } from './supabase.js';

// Elementos da página inicial
const elementos = {
    empresa: document.getElementById('companyContent'),
    servicos: document.getElementById('servicesContainer'),
    projectos: document.getElementById('featuredProjects'),
    noticias: document.getElementById('latestNews'),
    faqs: document.getElementById('faqContainer'),
    contactos: document.getElementById('contactInformation'),
    imagemHero: document.getElementById('heroImage')
};

// Evita interpretar texto da base de dados como HTML
function escaparHTML(valor = '') {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[caracter]);
}

// Converte um caminho do Storage num endereço público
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

// Consulta independente para cada tabela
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

// Carregar informações da empresa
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

    // Aplicar cores configuradas no painel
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

    // Actualizar logótipo
    const logo = document.querySelector('[data-company-logo]');

    if (logo && empresa.logo_url) {
        logo.src = obterImagem(empresa.logo_url);
        logo.alt = `Logótipo ${empresa.company_name || 'Dell Ron'}`;
    }

    // Actualizar favicon
    if (empresa.favicon_url) {
        let favicon = document.querySelector('link[rel="icon"]');

        if (!favicon) {
            favicon = document.createElement('link');
            favicon.rel = 'icon';
            document.head.appendChild(favicon);
        }

        favicon.href = obterImagem(empresa.favicon_url);
    }

    // Informações de contacto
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

// Carregar serviços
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

// Carregar projectos em destaque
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

        // Ligação para a página individual do projecto
        const destino = `./views/projecto.html?slug=${encodeURIComponent(projecto.slug || '')}`;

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

// Carregar notícias publicadas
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

        // Ligação para a página individual da notícia
        const destino = `./views/noticia.html?slug=${encodeURIComponent(noticia.slug || '')}`;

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

// Carregar perguntas frequentes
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

// Actualizar os ícones depois de inserir conteúdos
function actualizarIcones() {
    if (window.activarIconesDellRon) {
        window.activarIconesDellRon();
    }
}

// Iniciar carregamento da página
async function iniciarPaginaInicial() {
    console.log('A carregar conteúdos do Supabase...');

    await Promise.all([
        carregarEmpresa(),
        carregarServicos(),
        carregarProjectos(),
        carregarNoticias(),
        carregarFAQs()
    ]);

    actualizarIcones();

    console.log('Carregamento da página inicial concluído.');
}

iniciarPaginaInicial();
