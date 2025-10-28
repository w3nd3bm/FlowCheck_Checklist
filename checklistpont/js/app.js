// Dados globais do sistema
let users = JSON.parse(localStorage.getItem('checklist_users')) || {};
let checklists = JSON.parse(localStorage.getItem('checklists')) || [];
let rascunhos = JSON.parse(localStorage.getItem('rascunhos')) || [];
let historico = JSON.parse(localStorage.getItem('historico')) || [];
let authorizationCodes = JSON.parse(localStorage.getItem('auth_codes')) || {
    operador: 'OP123',
    lider: 'LD456',
    gerencia: 'GR789',
    admin: 'AD999'
};
let currentUser = null;

// Sistema de lock para evitar sobrescrita
let systemLock = false;

// Funções seguras para localStorage
function safeSave(key, data) {
    // Esperar até que esteja livre
    while(systemLock) {
        setTimeout(() => {}, 100);
    }
    
    systemLock = true;
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } finally {
        systemLock = false;
    }
}

function safeLoad(key) {
    while(systemLock) {
        setTimeout(() => {}, 100);
    }
    return JSON.parse(localStorage.getItem(key)) || [];
}

// Inicializar data atual
function initializeDate() {
    const dataInput = document.getElementById('data');
    if (dataInput) {
        dataInput.valueAsDate = new Date();
    }
}

// Inicializar usuários padrão
function initializeUsers() {
    if (Object.keys(users).length === 0) {
        users = {
            'admin': {
                password: 'admin123',
                name: 'Administrador',
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            'gerencia': {
                password: '1234',
                name: 'Gerente',
                role: 'gerencia',
                createdAt: new Date().toISOString()
            },
            'lider': {
                password: '1234',
                name: 'Líder',
                role: 'lider',
                createdAt: new Date().toISOString()
            },
            'operador': {
                password: '1234',
                name: 'Operador',
                role: 'operador',
                createdAt: new Date().toISOString()
            }
        };
        safeSave('checklist_users', users);
        safeSave('auth_codes', authorizationCodes);
    }
}

// Configurar abas do login
function setupLoginTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            const container = this.closest('.tab-container');
            
            // Ativar aba
            container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Mostrar conteúdo correspondente
            container.querySelectorAll('.tab-content > div').forEach(content => {
                content.style.display = 'none';
            });
            document.getElementById(`${tabId}-tab`).style.display = 'block';
        });
    });
}

// Função para mostrar/ocultar senha
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = 'Ocultar';
    } else {
        input.type = 'password';
        button.textContent = 'Mostrar';
    }
}

// Função auxiliar para obter o nome da máquina
function getNomeMaquina(codigo) {
    const template = getTemplate(codigo);
    return template ? template.nome : codigo;
}

// Função para carregar checklist baseado na máquina selecionada
function carregarChecklistPorMaquina() {
    const maquinaSelect = document.getElementById('maquina');
    if (!maquinaSelect) return;
    
    maquinaSelect.addEventListener('change', function() {
        const templateId = this.value;
        if (templateId) {
            const template = getTemplate(templateId);
            if (template) {
                renderizarChecklist(template);
            }
        }
    });
}

// Função para renderizar o checklist dinâmico
function renderizarChecklist(template) {
    const itensContainer = document.querySelector('.checklist-itens-container');
    if (!itensContainer) return;
    
    // Limpar itens existentes
    itensContainer.innerHTML = '';
    
    // Adicionar itens do template
    template.itens.forEach((item, index) => {
        const checkItem = document.createElement('div');
        checkItem.className = 'check-item';
        
        if (item.tipo === 'checkbox') {
            checkItem.innerHTML = `
                <input type="checkbox" id="${item.id}" name="${item.id}" value="ok">
                <label for="${item.id}">${item.texto}</label>
            `;
        } else if (item.tipo === 'text') {
            checkItem.innerHTML = `
                <label for="${item.id}">${item.texto}</label>
                <input type="text" id="${item.id}" name="${item.id}" placeholder="Digite aqui...">
            `;
        } else if (item.tipo === 'number') {
            checkItem.innerHTML = `
                <label for="${item.id}">${item.texto}</label>
                <input type="number" id="${item.id}" name="${item.id}" placeholder="0">
            `;
        }
        
        itensContainer.appendChild(checkItem);
    });
    
    // Mostrar/ocultar campo de observações
    const observacoesGroup = document.getElementById('observacoes-group');
    if (observacoesGroup) {
        observacoesGroup.style.display = template.observacoes ? 'block' : 'none';
    }
}

// VERIFICAR SESSÃO AO INICIAR
function verificarSessao() {
    const userData = localStorage.getItem('current_user');
    if (userData) {
        const user = JSON.parse(userData);
        currentUser = user;
        
        // Ocultar tela de login e mostrar a tela do usuário
        document.getElementById('login-screen').style.display = 'none';
        carregarTelaUsuario(user);
    }
}

// FUNÇÃO PARA CARREGAR TELA DO USUÁRIO (reutilizável)
function carregarTelaUsuario(user) {
    if (user.role === 'operador') {
        document.getElementById('operador-app').style.display = 'block';
        document.getElementById('operador-info').textContent = `Usuário: ${user.username}`;
        document.getElementById('operador-welcome').textContent = `Bem-vindo, ${user.name}!`;
        document.getElementById('operador').value = user.name;
        carregarRascunhos();
    } else if (user.role === 'lider') {
        document.getElementById('lider-app').style.display = 'block';
        document.getElementById('lider-info').textContent = `Usuário: ${user.username}`;
        document.getElementById('lider-welcome').textContent = `Bem-vindo, ${user.name}!`;
        document.getElementById('lider').value = user.name;
        carregarChecklistsPendentes();
        carregarHistorico();
    } else if (user.role === 'gerencia') {
        document.getElementById('gerencia-app').style.display = 'block';
        document.getElementById('gerencia-info').textContent = `Usuário: ${user.username}`;
        document.getElementById('gerencia-welcome').textContent = `Bem-vindo, ${user.name}!`;
        document.getElementById('gerencia').value = user.name;
        
        // Pequeno delay para garantir que o DOM esteja pronto
        setTimeout(() => {
            carregarGerencia();
        }, 100);
    } else if (user.role === 'admin') {
        document.getElementById('admin-app').style.display = 'block';
        document.getElementById('admin-info').textContent = `Usuário: ${user.username}`;
        document.getElementById('admin-welcome').textContent = `Bem-vindo, ${user.name}!`;
        carregarAdmin();
    }
}

// Função para logout - ATUALIZADA
function logout() {
    // REMOVER USUÁRIO DA SESSÃO
    localStorage.removeItem('current_user');
    
    currentUser = null;
    document.getElementById('operador-app').style.display = 'none';
    document.getElementById('lider-app').style.display = 'none';
    document.getElementById('gerencia-app').style.display = 'none';
    document.getElementById('admin-app').style.display = 'none';
    document.getElementById('login-screen').style.display = 'block';
    document.getElementById('login-form').reset();
    
    // Resetar também as abas para login
    document.querySelectorAll('.tab').forEach(tab => {
        if (tab.dataset.tab === 'login') {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    document.querySelectorAll('.tab-content > div').forEach(content => {
        if (content.id === 'login-tab') {
            content.style.display = 'block';
        } else {
            content.style.display = 'none';
        }
    });
}

// No app.js - ATUALIZAÇÃO AUTOMÁTICA
function startAutoRefresh() {
    // Atualizar dados a cada 5 segundos
    setInterval(() => {
        if (currentUser) {
            // Usar safeLoad para evitar conflitos
            checklists = safeLoad('checklists');
            historico = safeLoad('historico');
            rascunhos = safeLoad('rascunhos');
            
            // Atualizar a tela atual
            if (currentUser.role === 'operador') {
                carregarRascunhos();
            } else if (currentUser.role === 'lider') {
                carregarChecklistsPendentes();
                carregarHistorico();
            } else if (currentUser.role === 'gerencia') {
                updateGerenciaStats();
                carregarPendentesGerencia();
                carregarHistoricoGerencia();
            } else if (currentUser.role === 'admin') {
                updateAdminStats();
            }
        }
    }, 5000); // 5 segundos
}

// Backup automático do sistema
function setupAutoBackup() {
    setInterval(() => {
        const backup = {
            checklists: safeLoad('checklists'),
            historico: safeLoad('historico'),
            rascunhos: safeLoad('rascunhos'),
            users: safeLoad('checklist_users'),
            templates: safeLoad('checklist_templates'),
            timestamp: new Date().toISOString()
        };
        
        safeSave('system_backup', backup);
    }, 30000); // Backup a cada 30 segundos
}

function restoreBackup() {
    const backup = safeLoad('system_backup');
    if (backup && backup.checklists) {
        safeSave('checklists', backup.checklists);
        safeSave('historico', backup.historico);
        safeSave('rascunhos', backup.rascunhos);
        alert('Sistema restaurado do backup!');
        location.reload();
    } else {
        alert('Nenhum backup encontrado!');
    }
}

// Inicializar o sistema quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    initializeUsers();
    initializeTemplates();
    setupLoginTabs();
    initializeDate();
    carregarChecklistPorMaquina();
    
    // VERIFICAR SE HÁ USUÁRIO LOGADO
    verificarSessao();
    
    // INICIAR SISTEMAS DE CONCORRÊNCIA
    startAutoRefresh();
    setupAutoBackup();
    
    console.log('Sistema inicializado com segurança para múltiplos usuários');
});