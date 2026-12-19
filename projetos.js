
import { supabase, SUPABASE_STORAGE } from './supabase.js';

const projectosContainer = document.getElementById('allProjects');
const filtrosContainer = document.getElementById('projectsFilters');
const contador = document.getElementById('projectsCount');

let todosOsProjectos = [];
let categoriaActual = 'Todos';

// Proteger os conteúdos recebidos da base de dados
function escaparHTML(valor = '') {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[caracter]);
}

// Obter imagem do Supabase Storage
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

// Formatar datas
function formatarData(data) {
    if (!data) return '';

    const resultado = new Date(`${data}T00:00:00`);

    if (Number.isNaN(resultado.getTime())) return '';

    return resultado.toLocaleDateString('pt-PT', {
        month: 'long',
        year: 'numeric'
    });
}

// Criar cartão de projecto
function criarCartao(projecto) {
    const imagem = obterImagem(projecto.cover_image);

    // Endereço da página individual do projecto
    const destino = projecto.slug
        ? `./projecto.html?slug=${encodeURIComponent(projecto.slug)}`
        : null;

    return `
        <article class="project-card reveal">

            ${imagem ? `
                <img
                    src="${escaparHTML(imagem)}"
                    alt="${escaparHTML(projecto.title)}"
                    loading="lazy"
                >
            ` : `
                <div class="project-image-placeholder">
                    <i data-lucide="image"></i>
                </div>
            `}

            <div class="project-card-content">

                <span class="project-category">
                    ${escaparHTML(projecto.category || 'Projecto')}
                </span>

                <h3>
                    ${escaparHTML(projecto.title)}
                </h3>

                <p>
                    ${escaparHTML(projecto.description || '')}
                </p>

                ${projecto.location ? `
                    <p class="project-location">
                        <i data-lucide="map-pin"></i>
                        ${escaparHTML(projecto.location)}
                    </p>
                ` : ''}

                ${projecto.client_name ? `
                    <p>
                        Cliente:
                        ${escaparHTML(projecto.client_name)}
                    </p>
                ` : ''}

                ${projecto.completion_date ? `
                    <p>
                        Conclusão:
                        ${escaparHTML(formatarData(projecto.completion_date))}
                    </p>
                ` : ''}

                ${destino ? `
                    <a href="${escaparHTML(destino)}">
                        Conhecer projecto
                    </a>
                ` : `
                    <p>Detalhes indisponíveis.</p>
                `}

            </div>

        </article>
    `;
}

// Apresentar os projectos seleccionados
function apresentarProjectos(lista) {
    if (!projectosContainer) return;

    if (!lista.length) {
        projectosContainer.innerHTML = `
            <p class="empty-message">
                Não existem projectos nesta categoria.
            </p>
        `;

        if (contador) {
            contador.textContent = '0 projectos';
        }

        return;
    }

    projectosContainer.innerHTML = lista
        .map(criarCartao)
        .join('');

    if (contador) {
        contador.textContent =
            `${lista.length} ${lista.length === 1 ? 'projecto' : 'projectos'}`;
    }

    // Activar os ícones Lucide
    if (window.activarIconesDellRon) {
        window.activarIconesDellRon();
    }

    // Activar animações nos cartões novos
    const novosElementos = projectosContainer.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const observador = new IntersectionObserver((entradas, observer) => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('visible');
                    observer.unobserve(entrada.target);
                }
            });
        }, {
            threshold: 0.1
        });

        novosElementos.forEach(elemento => {
            observador.observe(elemento);
        });
    } else {
        novosElementos.forEach(elemento => {
            elemento.classList.add('visible');
        });
    }
}

// Criar filtros automaticamente a partir das categorias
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
            data-category="${escaparHTML(categoria)}"
        >
            ${escaparHTML(categoria)}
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

// Filtrar por categoria
function filtrarProjectos() {
    const projectosFiltrados = categoriaActual === 'Todos'
        ? todosOsProjectos
        : todosOsProjectos.filter(projecto =>
            projecto.category === categoriaActual
        );

    apresentarProjectos(projectosFiltrados);
}

// Buscar projectos publicados
async function carregarProjectos() {
    if (!projectosContainer) return;

    projectosContainer.innerHTML = `
        <p class="loading-message">
            A carregar projectos...
        </p>
    `;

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
            <p class="error-message">
                Não foi possível carregar os projectos neste momento.
            </p>
        `;

        if (contador) {
            contador.textContent = 'Projectos indisponíveis';
        }

        return;
    }

    todosOsProjectos = data || [];

    if (!todosOsProjectos.length) {
        projectosContainer.innerHTML = `
            <p class="empty-message">
                Ainda não existem projectos publicados.
            </p>
        `;

        if (contador) {
            contador.textContent = '0 projectos';
        }

        if (filtrosContainer) {
            filtrosContainer.innerHTML = '';
        }

        return;
    }

    criarFiltros();
    filtrarProjectos();
}

// Iniciar página
carregarProjectos();
