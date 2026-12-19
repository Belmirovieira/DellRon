
/* ==========================================
   DELL RON — SUPABASE CONNECTION
========================================== */

// Importar a biblioteca oficial do Supabase
import { createClient } from
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';


// 1. CONFIGURAÇÕES DO PROJECTO

const SUPABASE_URL = 'https://jzmkbecvjwagmaaezvyu.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_c5-FjjqcZ-AB-9bzz0BLWQ_rmCYc6yu';


// 2. VERIFICAR CONFIGURAÇÕES

if (
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY ||
    
// 2. VERIFICAR CONFIGURAÇÕES

if (
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_URL.includes('SEU_PROJECTO') ||
    SUPABASE_PUBLISHABLE_KEY.includes('SUA_CHAVE')
) {
    throw new Error(
        'Configuração do Supabase incompleta. Verifica a chave pública.'
    );
}

) {
    throw new Error(
        'Configuração do Supabase incompleta. Verifica a chave pública.'
    );
}


// 3. CRIAR CLIENTE SUPABASE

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


// 4. DISPONIBILIZAR CONFIGURAÇÕES DO PROJECTO

export const SUPABASE_STORAGE = 'dellron-media';


// 5. FUNÇÃO PARA TESTAR A LIGAÇÃO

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
