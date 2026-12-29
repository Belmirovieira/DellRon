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

const memoriaFallback = new Map();

function lerLocal(chave, fallback) {
    try {
        const bruto = window.localStorage.getItem(chave);
        if (bruto === null || bruto === undefined) {
            return memoriaFallback.has(chave) ? memoriaFallback.get(chave) : fallback;
        }
        return JSON.parse(bruto);
    } catch {
        return memoriaFallback.has(chave) ? memoriaFallback.get(chave) : fallback;
    }
}

function guardarLocal(chave, valor) {
    memoriaFallback.set(chave, valor);
    try {
        window.localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch {
        return true;
    }
}

function removerLocal(chave) {
    memoriaFallback.delete(chave);
    try {
        window.localStorage.removeItem(chave);
    } catch {
        // Ignora bloqueio de armazenamento
    }
}

function esc(valor = '') {
    return String(valor).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    }[c]));
}

function slugify(texto = '') {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function obterUtilizadores() {
    const authCreds = lerLocal(STORAGE_KEYS.auth, DEFAULT_DATA.auth) || DEFAULT_DATA.auth;
    const adminEmail = String(authCreds.email || DEFAULT_DATA.auth.email).trim().toLowerCase();
    const adminPass = String(authCreds.password || DEFAULT_DATA.auth.password);

    let users = lerLocal(STORAGE_KEYS.users, null);
    if (!Array.isArray(users) || users.length === 0) {
        users = [{
            id: 'usr-admin',
            name: 'Administrador Dell Ron',
            email: adminEmail,
            password: adminPass,
            role: 'admin'
        }];
        guardarLocal(STORAGE_KEYS.users, users);
        return users;
    }

    const idxAdmin = users.findIndex(u => u.role === 'admin' || String(u.email).toLowerCase() === DEFAULT_DATA.auth.email);
    if (idxAdmin >= 0) {
        users[idxAdmin] = {
            ...users[idxAdmin],
            email: adminEmail,
            password: adminPass,
            role: 'admin'
        };
    } else {
        users.unshift({
            id: 'usr-admin',
            name: 'Administrador Dell Ron',
            email: adminEmail,
            password: adminPass,
            role: 'admin'
        });
    }

    return users;
}

function inicializarDados() {
    if (lerLocal(STORAGE_KEYS.settings, null) === null) guardarLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
    if (lerLocal(STORAGE_KEYS.services, null) === null) guardarLocal(STORAGE_KEYS.services, DEFAULT_DATA.services);
    if (lerLocal(STORAGE_KEYS.projects, null) === null) guardarLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects);
    if (lerLocal(STORAGE_KEYS.news, null) === null) guardarLocal(STORAGE_KEYS.news, DEFAULT_DATA.news);
    if (lerLocal(STORAGE_KEYS.faqs, null) === null) guardarLocal(STORAGE_KEYS.faqs, DEFAULT_DATA.faqs);
    if (lerLocal(STORAGE_KEYS.messages, null) === null) guardarLocal(STORAGE_KEYS.messages, []);
    if (lerLocal(STORAGE_KEYS.subscribers, null) === null) guardarLocal(STORAGE_KEYS.subscribers, []);
    if (lerLocal(STORAGE_KEYS.auth, null) === null) guardarLocal(STORAGE_KEYS.auth, DEFAULT_DATA.auth);
    obterUtilizadores();
}

function renderIcones() {
    try {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    } catch {
        // Evita bloquear o painel se o CDN falhar
    }
}

function iniciarAdmin() {
    inicializarDados();

    const adminThemeToggle = document.getElementById('adminThemeToggle');
    function aplicarTema(tema) {
        const t = tema === 'dark' ? 'dark' : 'light';
        document.body.dataset.theme = t;
        guardarLocal(STORAGE_KEYS.theme, t);
    }
    aplicarTema(lerLocal(STORAGE_KEYS.theme, 'light'));
    adminThemeToggle?.addEventListener('click', () => {
        aplicarTema(document.body.dataset.theme === 'dark' ? 'light' : 'dark');
    });

    const loginScreen = document.getElementById('adminLoginScreen');
    const adminShell = document.getElementById('adminShell');
    const loginForm = document.getElementById('adminLoginForm');
    const loginSubmitBtn = document.getElementById('adminLoginSubmit');
    const loginMessage = document.getElementById('adminLoginMessage');
    const sessionEmailEl = document.getElementById('adminSessionEmail');
    const roleBadgeEl = document.getElementById('adminRoleBadge');
    const logoutBtn = document.getElementById('adminLogoutBtn');
    const signupNameGroup = document.getElementById('adminSignupNameGroup');
    const emailInput = document.getElementById('adminLoginEmail');
    const passwordInput = document.getElementById('adminLoginPassword');
    const nameInput = document.getElementById('adminSignupName');
    const authHintEl = document.getElementById('adminAuthHint');
    const authTabs = Array.from(document.querySelectorAll('.admin-auth-tab'));

    let authMode = 'login';

    function definirModoAuth(modo) {
        authMode = modo === 'signup' ? 'signup' : 'login';
        authTabs.forEach(btn => {
            const ativo = btn.dataset.authMode === authMode;
            btn.classList.toggle('active', ativo);
            btn.setAttribute('aria-selected', String(ativo));
        });

        if (signupNameGroup) {
            signupNameGroup.hidden = authMode !== 'signup';
            signupNameGroup.style.display = authMode === 'signup' ? 'flex' : 'none';
        }

        if (authMode === 'signup') {
            if (emailInput && emailInput.value.trim().toLowerCase() === 'admin@dellron.ao') {
                emailInput.value = '';
            }
            if (passwordInput) passwordInput.value = '';
            if (nameInput) nameInput.focus();
        } else if (emailInput && !emailInput.value.trim()) {
            emailInput.value = 'admin@dellron.ao';
        }

        if (loginSubmitBtn) {
            loginSubmitBtn.textContent = authMode === 'signup'
                ? 'Criar conta e entrar'
                : 'Entrar no painel';
        }
        if (authHintEl) {
            authHintEl.innerHTML = authMode === 'signup'
                ? 'Crie a sua conta individual para aceder ao painel.'
                : 'Admin já registada: <strong>admin@dellron.ao</strong> / <strong>DellRon@2026</strong>';
        }
        if (loginMessage) {
            loginMessage.textContent = '';
            loginMessage.className = 'form-message';
        }
    }

    document.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.admin-auth-tab[data-auth-mode]');
        if (!tabBtn) return;
        e.preventDefault();
        definirModoAuth(tabBtn.dataset.authMode);
    });

    function obterSessao() {
        return lerLocal(STORAGE_KEYS.session, null);
    }

    function verificarSessao() {
        const sessao = obterSessao();
        const valida = Boolean(sessao && sessao.email && Number(sessao.expires_at) > Date.now());

        if (loginScreen) {
            loginScreen.hidden = valida;
            loginScreen.style.display = valida ? 'none' : 'grid';
        }
        if (adminShell) {
            adminShell.hidden = !valida;
            adminShell.style.display = valida ? 'grid' : 'none';
        }
        if (valida) {
            const role = sessao.role === 'admin' ? 'ADMIN' : 'CONTA';
            if (roleBadgeEl) roleBadgeEl.textContent = role;
            if (sessionEmailEl) {
                sessionEmailEl.textContent = sessao.name
                    ? `${sessao.name} (${sessao.email})`
                    : `Sessão ativa: ${sessao.email}`;
            }
            renderTudo();
        } else {
            renderIcones();
        }
    }

    function processarAuth(evento) {
        if (evento) evento.preventDefault();

        const nome = (nameInput?.value || '').trim();
        const email = (emailInput?.value || '').trim().toLowerCase();
        const password = (passwordInput?.value || '').trim();
        const users = obterUtilizadores();

        if (!email || !password) {
            if (loginMessage) {
                loginMessage.textContent = 'Preencha o email e a palavra-passe.';
                loginMessage.className = 'form-message error';
            }
            return;
        }

        if (authMode === 'signup') {
            if (users.some(u => String(u.email).toLowerCase() === email)) {
                if (loginMessage) {
                    loginMessage.textContent = 'Já existe uma conta registada com este email.';
                    loginMessage.className = 'form-message error';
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
            verificarSessao();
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
            if (loginMessage) {
                loginMessage.textContent = '';
                loginMessage.className = 'form-message';
            }
            verificarSessao();
        } else if (loginMessage) {
            loginMessage.textContent = 'Email ou palavra-passe inválidos.';
            loginMessage.className = 'form-message error';
        }
    }

    loginForm?.addEventListener('submit', processarAuth);
    loginSubmitBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        processarAuth(e);
    });

    logoutBtn?.addEventListener('click', () => {
        removerLocal(STORAGE_KEYS.session);
        verificarSessao();
    });

    const navButtons = Array.from(document.querySelectorAll('.admin-nav-btn'));
    const panels = Array.from(document.querySelectorAll('.admin-panel'));
    const sectionTitle = document.getElementById('adminSectionTitle');
    const sidebar = document.getElementById('adminSidebar');

    function activarSecao(tab) {
        navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.adminTab === tab));
        panels.forEach(panel => {
            const match = panel.dataset.adminPanel === tab;
            panel.hidden = !match;
            panel.classList.toggle('active', match);
        });
        const activeBtn = navButtons.find(b => b.dataset.adminTab === tab);
        if (activeBtn && sectionTitle) sectionTitle.textContent = activeBtn.textContent.trim();
        sidebar?.classList.remove('open');
    }

    navButtons.forEach(btn => btn.addEventListener('click', () => activarSecao(btn.dataset.adminTab)));
    document.getElementById('adminMenuToggle')?.addEventListener('click', () => sidebar?.classList.toggle('open'));

    function renderDashboard() {
        const services = lerLocal(STORAGE_KEYS.services, []);
        const projects = lerLocal(STORAGE_KEYS.projects, []);
        const news = lerLocal(STORAGE_KEYS.news, []);
        const faqs = lerLocal(STORAGE_KEYS.faqs, []);
        const messages = lerLocal(STORAGE_KEYS.messages, []);
        const subscribers = lerLocal(STORAGE_KEYS.subscribers, []);

        const cards = [
            ['Serviços', services.length],
            ['Projectos', projects.length],
            ['Notícias', news.length],
            ['FAQs', faqs.length],
            ['Mensagens', messages.length],
            ['Subscritores', subscribers.length]
        ];

        const grid = document.getElementById('adminStatsGrid');
        if (grid) {
            grid.innerHTML = cards.map(([label, count]) => `
                <article class="admin-stat-card">
                    <span>${esc(label)}</span>
                    <strong>${count}</strong>
                </article>
            `).join('');
        }
    }

    function renderServices() {
        const items = lerLocal(STORAGE_KEYS.services, []);
        const wrap = document.getElementById('servicesTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Título</th><th>Ordem</th><th>Estado</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(s => `
                        <tr>
                            <td><strong>${esc(s.title)}</strong><br><small>${esc(s.description || '')}</small></td>
                            <td>${s.display_order || 1}</td>
                            <td>${s.is_active !== false ? 'Ativo' : 'Inativo'}</td>
                            <td class="admin-actions-cell">
                                <button type="button" class="admin-btn-mini" data-edit="service" data-id="${esc(s.id)}">Editar</button>
                                <button type="button" class="admin-btn-mini danger" data-del="service" data-id="${esc(s.id)}">Apagar</button>
                            </td>
                        </tr>
                    `).join('') || '<tr><td colspan="4">Sem serviços.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderProjects() {
        const items = lerLocal(STORAGE_KEYS.projects, []);
        const wrap = document.getElementById('projectsTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Título</th><th>Categoria</th><th>Local</th><th>Destaque</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(p => `
                        <tr>
                            <td><strong>${esc(p.title)}</strong></td>
                            <td>${esc(p.category || '')}</td>
                            <td>${esc(p.location || '')}</td>
                            <td>${p.is_featured !== false ? 'Sim' : 'Não'}</td>
                            <td class="admin-actions-cell">
                                <button type="button" class="admin-btn-mini" data-edit="project" data-id="${esc(p.id)}">Editar</button>
                                <button type="button" class="admin-btn-mini danger" data-del="project" data-id="${esc(p.id)}">Apagar</button>
                            </td>
                        </tr>
                    `).join('') || '<tr><td colspan="5">Sem projectos.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderNews() {
        const items = lerLocal(STORAGE_KEYS.news, []);
        const wrap = document.getElementById('newsTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Título</th><th>Autor</th><th>Data</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(n => `
                        <tr>
                            <td><strong>${esc(n.title)}</strong><br><small>${esc(n.excerpt || '')}</small></td>
                            <td>${esc(n.author || 'Dell Ron')}</td>
                            <td>${n.published_at ? new Date(n.published_at).toLocaleDateString('pt-PT') : ''}</td>
                            <td class="admin-actions-cell">
                                <button type="button" class="admin-btn-mini" data-edit="news" data-id="${esc(n.id)}">Editar</button>
                                <button type="button" class="admin-btn-mini danger" data-del="news" data-id="${esc(n.id)}">Apagar</button>
                            </td>
                        </tr>
                    `).join('') || '<tr><td colspan="4">Sem notícias.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderFaqs() {
        const items = lerLocal(STORAGE_KEYS.faqs, []);
        const wrap = document.getElementById('faqsTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Pergunta</th><th>Resposta</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(f => `
                        <tr>
                            <td><strong>${esc(f.question)}</strong></td>
                            <td>${esc(f.answer)}</td>
                            <td class="admin-actions-cell">
                                <button type="button" class="admin-btn-mini" data-edit="faq" data-id="${esc(f.id)}">Editar</button>
                                <button type="button" class="admin-btn-mini danger" data-del="faq" data-id="${esc(f.id)}">Apagar</button>
                            </td>
                        </tr>
                    `).join('') || '<tr><td colspan="3">Sem FAQs.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderMessages() {
        const items = lerLocal(STORAGE_KEYS.messages, []);
        const wrap = document.getElementById('messagesTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Nome</th><th>Email</th><th>Assunto</th><th>Mensagem</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(m => `
                        <tr>
                            <td>${esc(m.full_name)}</td>
                            <td>${esc(m.email)}</td>
                            <td>${esc(m.subject || '-')}</td>
                            <td>${esc(m.message)}</td>
                            <td><button type="button" class="admin-btn-mini danger" data-del="message" data-id="${esc(m.id)}">Apagar</button></td>
                        </tr>
                    `).join('') || '<tr><td colspan="5">Sem mensagens.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderSubscribers() {
        const items = lerLocal(STORAGE_KEYS.subscribers, []);
        const wrap = document.getElementById('subscribersTableWrap');
        if (!wrap) return;
        wrap.innerHTML = `
            <table class="admin-table">
                <thead><tr><th>Email</th><th>Data</th><th>Ações</th></tr></thead>
                <tbody>
                    ${items.map(s => `
                        <tr>
                            <td>${esc(s.email)}</td>
                            <td>${s.subscribed_at ? new Date(s.subscribed_at).toLocaleDateString('pt-PT') : ''}</td>
                            <td><button type="button" class="admin-btn-mini danger" data-del="subscriber" data-id="${esc(s.id)}">Apagar</button></td>
                        </tr>
                    `).join('') || '<tr><td colspan="3">Sem subscritores.</td></tr>'}
                </tbody>
            </table>
        `;
    }

    function renderSettingsForm() {
        const s = lerLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
        const sessao = obterSessao();
        const users = obterUtilizadores();
        const contaAtual = users.find(u => u.id === sessao?.id || String(u.email).toLowerCase() === String(sessao?.email).toLowerCase());
        document.getElementById('cfgCompanyName').value = s.company_name || '';
        document.getElementById('cfgEmail').value = s.email || '';
        document.getElementById('cfgPhone').value = s.phone || '';
        document.getElementById('cfgAddress').value = s.address || '';
        document.getElementById('cfgDescription').value = s.description || '';
        document.getElementById('cfgPrimaryColor').value = s.primary_color || '#c82026';
        document.getElementById('cfgSecondaryColor').value = s.secondary_color || '#171717';
        document.getElementById('cfgAdminEmail').value = contaAtual?.email || sessao?.email || '';
        document.getElementById('cfgAdminPassword').value = '';
    }

    function renderTudo() {
        renderDashboard();
        renderServices();
        renderProjects();
        renderNews();
        renderFaqs();
        renderMessages();
        renderSubscribers();
        renderSettingsForm();
        renderIcones();
    }

    const modalBackdrop = document.getElementById('adminModalBackdrop');
    const modalTitle = document.getElementById('adminModalTitle');
    const modalForm = document.getElementById('adminModalForm');
    let modalState = { tipo: null, id: null };

    function abrirModal(tipo, item = null) {
        modalState = { tipo, id: item?.id || null };
        modalTitle.textContent = item ? `Editar ${tipo}` : `Novo ${tipo}`;

        if (tipo === 'service') {
            modalForm.innerHTML = `
                <div class="form-group admin-col-span"><label>Título</label><input name="title" value="${esc(item?.title || '')}" required></div>
                <div class="form-group"><label>Ícone Lucide</label><input name="icon" value="${esc(item?.icon || 'building-2')}"></div>
                <div class="form-group"><label>Ordem</label><input type="number" name="display_order" value="${item?.display_order || 1}"></div>
                <div class="form-group admin-col-span"><label>Imagem URL</label><input name="image_url" value="${esc(item?.image_url || '')}"></div>
                <div class="form-group admin-col-span"><label>Descrição</label><textarea name="description" rows="3">${esc(item?.description || '')}</textarea></div>
                <label class="admin-checkbox-row admin-col-span"><input type="checkbox" name="is_active" ${item?.is_active !== false ? 'checked' : ''}> Ativo</label>
                <div class="admin-col-span"><button type="submit" class="btn btn-primary">Guardar</button></div>
            `;
        } else if (tipo === 'project') {
            modalForm.innerHTML = `
                <div class="form-group admin-col-span"><label>Título</label><input name="title" value="${esc(item?.title || '')}" required></div>
                <div class="form-group"><label>Categoria</label><input name="category" value="${esc(item?.category || 'Residencial')}"></div>
                <div class="form-group"><label>Localização</label><input name="location" value="${esc(item?.location || 'Luanda')}"></div>
                <div class="form-group admin-col-span"><label>Imagem de capa URL</label><input name="cover_image" value="${esc(item?.cover_image || '')}"></div>
                <div class="form-group admin-col-span"><label>Descrição</label><textarea name="description" rows="3">${esc(item?.description || '')}</textarea></div>
                <label class="admin-checkbox-row"><input type="checkbox" name="is_featured" ${item?.is_featured !== false ? 'checked' : ''}> Em destaque</label>
                <label class="admin-checkbox-row"><input type="checkbox" name="is_published" ${item?.is_published !== false ? 'checked' : ''}> Publicado</label>
                <div class="admin-col-span"><button type="submit" class="btn btn-primary">Guardar</button></div>
            `;
        } else if (tipo === 'news') {
            modalForm.innerHTML = `
                <div class="form-group admin-col-span"><label>Título</label><input name="title" value="${esc(item?.title || '')}" required></div>
                <div class="form-group"><label>Autor</label><input name="author" value="${esc(item?.author || 'Dell Ron')}"></div>
                <div class="form-group"><label>Imagem URL</label><input name="cover_image" value="${esc(item?.cover_image || '')}"></div>
                <div class="form-group admin-col-span"><label>Resumo</label><textarea name="excerpt" rows="2">${esc(item?.excerpt || '')}</textarea></div>
                <div class="form-group admin-col-span"><label>Conteúdo</label><textarea name="content" rows="4">${esc(item?.content || '')}</textarea></div>
                <div class="admin-col-span"><button type="submit" class="btn btn-primary">Guardar</button></div>
            `;
        } else if (tipo === 'faq') {
            modalForm.innerHTML = `
                <div class="form-group admin-col-span"><label>Pergunta</label><input name="question" value="${esc(item?.question || '')}" required></div>
                <div class="form-group admin-col-span"><label>Resposta</label><textarea name="answer" rows="4" required>${esc(item?.answer || '')}</textarea></div>
                <div class="admin-col-span"><button type="submit" class="btn btn-primary">Guardar</button></div>
            `;
        }
        modalBackdrop.hidden = false;
    }

    document.getElementById('adminModalClose')?.addEventListener('click', () => { modalBackdrop.hidden = true; });
    document.getElementById('addServiceBtn')?.addEventListener('click', () => abrirModal('service'));
    document.getElementById('addProjectBtn')?.addEventListener('click', () => abrirModal('project'));
    document.getElementById('addNewsBtn')?.addEventListener('click', () => abrirModal('news'));
    document.getElementById('addFaqBtn')?.addEventListener('click', () => abrirModal('faq'));

    document.querySelectorAll('[data-quick-open]').forEach(btn => {
        btn.addEventListener('click', () => {
            const tipo = btn.dataset.quickOpen;
            const map = { service: 'services', project: 'projects', news: 'news', faq: 'faqs' };
            activarSecao(map[tipo]);
            abrirModal(tipo);
        });
    });

    modalForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(modalForm);
        const { tipo, id } = modalState;
        const chaveMap = {
            service: STORAGE_KEYS.services,
            project: STORAGE_KEYS.projects,
            news: STORAGE_KEYS.news,
            faq: STORAGE_KEYS.faqs
        };
        const chave = chaveMap[tipo];
        const lista = lerLocal(chave, []);

        const novo = {
            id: id || `${tipo}-${Date.now()}`,
            title: fd.get('title')?.trim(),
            slug: slugify(fd.get('title') || ''),
            icon: fd.get('icon')?.trim() || 'building-2',
            display_order: Number(fd.get('display_order') || 1),
            image_url: fd.get('image_url')?.trim() || '',
            cover_image: fd.get('cover_image')?.trim() || '',
            category: fd.get('category')?.trim() || 'Residencial',
            location: fd.get('location')?.trim() || 'Luanda',
            description: fd.get('description')?.trim() || '',
            excerpt: fd.get('excerpt')?.trim() || '',
            content: fd.get('content')?.trim() || '',
            author: fd.get('author')?.trim() || 'Dell Ron',
            question: fd.get('question')?.trim() || '',
            answer: fd.get('answer')?.trim() || '',
            is_active: modalForm.querySelector('[name="is_active"]')?.checked ?? true,
            is_featured: modalForm.querySelector('[name="is_featured"]')?.checked ?? true,
            is_published: modalForm.querySelector('[name="is_published"]')?.checked ?? true,
            published_at: id ? (lista.find(x => x.id === id)?.published_at || new Date().toISOString()) : new Date().toISOString()
        };

        const idx = lista.findIndex(x => x.id === id);
        if (idx >= 0) lista[idx] = { ...lista[idx], ...novo };
        else lista.push(novo);

        guardarLocal(chave, lista);
        modalBackdrop.hidden = true;
        renderTudo();
    });

    document.addEventListener('click', (e) => {
        const editBtn = e.target.closest('[data-edit]');
        if (editBtn) {
            const tipo = editBtn.dataset.edit;
            const id = editBtn.dataset.id;
            const chaveMap = {
                service: STORAGE_KEYS.services,
                project: STORAGE_KEYS.projects,
                news: STORAGE_KEYS.news,
                faq: STORAGE_KEYS.faqs
            };
            const item = lerLocal(chaveMap[tipo], []).find(x => x.id === id);
            if (item) abrirModal(tipo, item);
            return;
        }

        const delBtn = e.target.closest('[data-del]');
        if (delBtn) {
            const tipo = delBtn.dataset.del;
            const id = delBtn.dataset.id;
            const chaveMap = {
                service: STORAGE_KEYS.services,
                project: STORAGE_KEYS.projects,
                news: STORAGE_KEYS.news,
                faq: STORAGE_KEYS.faqs,
                message: STORAGE_KEYS.messages,
                subscriber: STORAGE_KEYS.subscribers
            };
            const chave = chaveMap[tipo];
            guardarLocal(chave, lerLocal(chave, []).filter(x => x.id !== id));
            renderTudo();
        }
    });

    document.getElementById('clearMessagesBtn')?.addEventListener('click', () => {
        guardarLocal(STORAGE_KEYS.messages, []);
        renderTudo();
    });

    document.getElementById('clearSubscribersBtn')?.addEventListener('click', () => {
        guardarLocal(STORAGE_KEYS.subscribers, []);
        renderTudo();
    });

    document.getElementById('settingsForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const settings = {
            ...lerLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings),
            company_name: document.getElementById('cfgCompanyName').value.trim(),
            email: document.getElementById('cfgEmail').value.trim(),
            phone: document.getElementById('cfgPhone').value.trim(),
            address: document.getElementById('cfgAddress').value.trim(),
            description: document.getElementById('cfgDescription').value.trim(),
            primary_color: document.getElementById('cfgPrimaryColor').value,
            secondary_color: document.getElementById('cfgSecondaryColor').value
        };
        guardarLocal(STORAGE_KEYS.settings, settings);

        const sessao = obterSessao();
        const users = obterUtilizadores();
        const novoEmail = document.getElementById('cfgAdminEmail').value.trim().toLowerCase();
        const novaSenha = document.getElementById('cfgAdminPassword').value.trim();

        const idx = users.findIndex(u => u.id === sessao?.id || String(u.email).toLowerCase() === String(sessao?.email).toLowerCase());
        if (idx >= 0) {
            users[idx] = {
                ...users[idx],
                email: novoEmail || users[idx].email,
                password: novaSenha ? novaSenha : users[idx].password
            };
            guardarLocal(STORAGE_KEYS.users, users);
            if (users[idx].role === 'admin') {
                guardarLocal(STORAGE_KEYS.auth, {
                    email: users[idx].email,
                    password: users[idx].password
                });
            }
            guardarLocal(STORAGE_KEYS.session, {
                ...sessao,
                email: users[idx].email
            });
        }

        const fb = document.getElementById('settingsFeedback');
        fb.textContent = 'Definições guardadas com sucesso.';
        fb.className = 'form-message success';
        verificarSessao();
    });

    document.getElementById('adminExportBtn')?.addEventListener('click', () => {
        const payload = {
            settings: lerLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings),
            services: lerLocal(STORAGE_KEYS.services, DEFAULT_DATA.services),
            projects: lerLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects),
            news: lerLocal(STORAGE_KEYS.news, DEFAULT_DATA.news),
            faqs: lerLocal(STORAGE_KEYS.faqs, DEFAULT_DATA.faqs),
            messages: lerLocal(STORAGE_KEYS.messages, []),
            subscribers: lerLocal(STORAGE_KEYS.subscribers, [])
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dellron-backup.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('adminImportInput')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const data = JSON.parse(await file.text());
            if (data.settings) guardarLocal(STORAGE_KEYS.settings, data.settings);
            if (Array.isArray(data.services)) guardarLocal(STORAGE_KEYS.services, data.services);
            if (Array.isArray(data.projects)) guardarLocal(STORAGE_KEYS.projects, data.projects);
            if (Array.isArray(data.news)) guardarLocal(STORAGE_KEYS.news, data.news);
            if (Array.isArray(data.faqs)) guardarLocal(STORAGE_KEYS.faqs, data.faqs);
            if (Array.isArray(data.messages)) guardarLocal(STORAGE_KEYS.messages, data.messages);
            if (Array.isArray(data.subscribers)) guardarLocal(STORAGE_KEYS.subscribers, data.subscribers);
            renderTudo();
        } catch {
            alert('Ficheiro JSON inválido.');
        }
    });

    document.getElementById('adminResetDemoBtn')?.addEventListener('click', () => {
        guardarLocal(STORAGE_KEYS.settings, DEFAULT_DATA.settings);
        guardarLocal(STORAGE_KEYS.services, DEFAULT_DATA.services);
        guardarLocal(STORAGE_KEYS.projects, DEFAULT_DATA.projects);
        guardarLocal(STORAGE_KEYS.news, DEFAULT_DATA.news);
        guardarLocal(STORAGE_KEYS.faqs, DEFAULT_DATA.faqs);
        renderTudo();
    });

    definirModoAuth('login');
    verificarSessao();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarAdmin, { once: true });
} else {
    iniciarAdmin();
}