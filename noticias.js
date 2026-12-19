
import { supabase, SUPABASE_STORAGE } from './supabase.js';

const noticiasContainer = document.getElementById('allNews');
const contador = document.getElementById('newsCount');
const paginacao = document.getElementById('newsPagination');

const noticiasPorPagina = 6;

let todasNoticias = [];
let paginaActual = 1;

// Proteger textos recebidos da base de dados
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

// Formatar data
function formatarData(data) {
    if (!data) return '';

    const resultado = new Date(data);

    if (Number.isNaN(resultado.getTime())) return '';

    return resultado.toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
}

// Criar cartão de notícia
function criarCartao(noticia) {
    const imagem = obterImagem(noticia.cover_image);

    // Ligação para a página individual da notícia
    const destino = noticia.slug
        ? `./noticia.html?slug=${encodeURIComponent(noticia.slug)}`
        : null;

    return `
        <article class="news-card reveal">

            ${imagem ? `
                <img
                    src="${escaparHTML(imagem)}"
                    alt="${escaparHTML(noticia.title)}"
                    loading="lazy"
                >
            ` : `
                <div class="news-image-placeholder">
                    <i data-lucide="newspaper"></i>
                </div>
            `}

            <div class="news-card-content">

                <span class="news-date">
                    ${escaparHTML(formatarData(noticia.published_at))}
                </span>

                <h3>
                    ${escaparHTML(noticia.title)}
                </h3>

                <p>
                    ${escaparHTML(noticia.excerpt || '')}
                </p>

                ${noticia.author ? `
                    <span class="news-author">
                        Por ${escaparHTML(noticia.author)}
                    </span>
                ` : ''}

                ${destino ? `
                    <a href="${escaparHTML(destino)}">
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

// Mostrar notícias da página seleccionada
function apresentarNoticias() {
    if (!noticiasContainer) return;

    const inicio = (paginaActual - 1) * noticiasPorPagina;

    const noticiasPagina = todasNoticias.slice(
        inicio,
        inicio + noticiasPorPagina
    );

    if (!noticiasPagina.length) {
        noticiasContainer.innerHTML = `
            <p class="empty-message">
                Não existem notícias disponíveis.
            </p>
        `;

        return;
    }

    noticiasContainer.innerHTML = noticiasPagina
        .map(criarCartao)
        .join('');

    actualizarIcones();
    activarAnimacoes();
}

// Criar controlos de paginação
function criarPaginacao() {
    if (!paginacao) return;

    const totalPaginas = Math.ceil(
        todasNoticias.length / noticiasPorPagina
    );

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

// Actualizar ícones
function actualizarIcones() {
    if (window.activarIconesDellRon) {
        window.activarIconesDellRon();
    }
}

// Animações dos cartões
function activarAnimacoes() {
    const elementos = noticiasContainer.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window)) {
        elementos.forEach(elemento => {
            elemento.classList.add('visible');
        });

        return;
    }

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

    elementos.forEach(elemento => {
        observador.observe(elemento);
    });
}

// Carregar notícias do Supabase
async function carregarNoticias() {
    if (!noticiasContainer) return;

    noticiasContainer.innerHTML = `
        <p class="loading-message">
            A carregar notícias...
        </p>
    `;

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
            <p class="error-message">
                Não foi possível carregar as notícias.
            </p>
        `;

        if (contador) {
            contador.textContent = 'Notícias indisponíveis';
        }

        return;
    }

    todasNoticias = data || [];

    if (contador) {
        contador.textContent =
            `${todasNoticias.length} ${
                todasNoticias.length === 1 ? 'notícia' : 'notícias'
            }`;
    }

    if (!todasNoticias.length) {
        noticiasContainer.innerHTML = `
            <p class="empty-message">
                Ainda não existem notícias publicadas.
            </p>
        `;

        if (paginacao) {
            paginacao.innerHTML = '';
        }

        return;
    }

    apresentarNoticias();
    criarPaginacao();
}

// Iniciar
carregarNoticias();