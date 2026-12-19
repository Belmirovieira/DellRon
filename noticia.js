
import { supabase } from './supabase.js';

// Elementos da página
const carregamento = document.getElementById('newsLoading');
const artigo = document.getElementById('newsArticle');
const erro = document.getElementById('newsError');

const titulo = document.getElementById('newsTitle');
const autor = document.getElementById('newsAuthor');
const data = document.getElementById('newsDate');
const imagem = document.getElementById('newsCover');
const imagemContainer = document.getElementById('newsCoverContainer');
const conteudo = document.getElementById('newsContent');

// Obter o slug da notícia através do endereço
const parametros = new URLSearchParams(window.location.search);
const slug = parametros.get('slug');

// Formatar a data
function formatarData(dataPublicacao) {
    if (!dataPublicacao) return '';

    const dataFormatada = new Date(dataPublicacao);

    if (Number.isNaN(dataFormatada.getTime())) {
        return '';
    }

    return dataFormatada.toLocaleDateString('pt-PT', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

// Apresentar erro
function apresentarErro(texto) {
    if (carregamento) carregamento.hidden = true;
    if (artigo) artigo.hidden = true;

    if (erro) {
        erro.textContent = texto;
        erro.hidden = false;
    }
}

// Carregar notícia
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

        // Título e conteúdo
        if (titulo) titulo.textContent = noticia.title || 'Sem título';

        if (conteudo) {
            conteudo.textContent = noticia.content || noticia.excerpt || '';
        }

        // Autor
        if (autor) {
            autor.textContent = noticia.author || 'Dell Ron';
        }

        // Data
        if (data) {
            data.textContent = formatarData(noticia.published_at);
        }

        // Imagem de capa
        if (imagemContainer && imagem) {
            if (noticia.cover_image) {
                imagem.src = noticia.cover_image;
                imagem.alt = noticia.title || 'Imagem da notícia';
                imagemContainer.hidden = false;
            } else {
                imagemContainer.hidden = true;
            }
        }

        // SEO
        document.title = `${noticia.title || 'Notícia'} | Dell Ron`;

        const descricao = noticia.excerpt ||
            noticia.content ||
            'Notícias e actualizações da Dell Ron.';

        const metaDescricao = document.querySelector(
            'meta[name="description"]'
        );

        if (metaDescricao) {
            metaDescricao.setAttribute(
                'content',
                descricao.substring(0, 160)
            );
        }

        // Mostrar artigo
        if (carregamento) carregamento.hidden = true;
        if (erro) erro.hidden = true;
        if (artigo) artigo.hidden = false;

    } catch (error) {
        console.error('Erro ao carregar notícia:', error);

        apresentarErro(
            'Não foi possível carregar esta notícia. Tenta novamente mais tarde.'
        );
    }
}

// Iniciar
carregarNoticia();
