// Funções da Gerência - VERSÃO CORRIGIDA
function carregarGerencia() {
    updateGerenciaStats();
    carregarPendentesGerencia();
    carregarHistoricoGerencia();
}

function updateGerenciaStats() {
    const total = historico.length;
    const aprovados = historico.filter(h => h.status === 'aprovado').length;
    const rejeitados = historico.filter(h => h.status === 'rejeitado').length;
    const pendentes = checklists.filter(c => c.status === 'pendente').length;
    
    document.getElementById('total-checklists').textContent = total;
    document.getElementById('aprovados-count').textContent = aprovados;
    document.getElementById('rejeitados-count').textContent = rejeitados;
    document.getElementById('pendentes-count').textContent = pendentes;
}

// Função para carregar filtros da gerência
function carregarFiltrosGerencia() {
    // Remove filtros existentes para evitar duplicação
    const filtroExistente = document.querySelector('#lista-pendentes-gerencia').previousElementSibling;
    if (filtroExistente && filtroExistente.classList.contains('filtro-container')) {
        filtroExistente.remove();
    }
    
    const filtroContainer = document.createElement('div');
    filtroContainer.className = 'filtro-container';
    filtroContainer.innerHTML = `
        <div class="form-group">
            <label for="filtro-busca-gerencia">Buscar Checklists Pendentes:</label>
            <input type="text" id="filtro-busca-gerencia" placeholder="Digite operador, máquina ou data..." style="margin-bottom: 10px;">
        </div>
        <div class="filtro-botoes">
            <button type="button" class="btn btn-sm" onclick="aplicarFiltroGerencia()">Aplicar Filtro</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="limparFiltroGerencia()">Limpar Filtro</button>
        </div>
    `;
    
    const listaPendentes = document.getElementById('lista-pendentes-gerencia');
    if (listaPendentes) {
        listaPendentes.parentNode.insertBefore(filtroContainer, listaPendentes);
        
        // Adicionar evento de Enter para o input
        const inputBusca = document.getElementById('filtro-busca-gerencia');
        if (inputBusca) {
            inputBusca.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    aplicarFiltroGerencia();
                }
            });
        }
    }
}

// Função para aplicar filtro na gerência - CORRIGIDA
function aplicarFiltroGerencia() {
    const termoBusca = document.getElementById('filtro-busca-gerencia').value.toLowerCase();
    const listaPendentes = document.getElementById('lista-pendentes-gerencia');
    
    if (!listaPendentes) {
        console.error('Elemento lista-pendentes-gerencia não encontrado');
        return;
    }
    
    const pendentes = checklists.filter(c => c.status === 'pendente');
    
    if (pendentes.length === 0) {
        listaPendentes.innerHTML = '<div class="empty-state">Nenhum checklist pendente</div>';
        return;
    }
    
    // Se não há termo de busca, mostrar todos
    if (!termoBusca.trim()) {
        carregarPendentesGerencia();
        return;
    }
    
    listaPendentes.innerHTML = '';
    
    const pendentesFiltrados = pendentes.filter(checklist => {
        const operador = checklist.operador ? checklist.operador.toLowerCase() : '';
        const maquina = getNomeMaquina(checklist.maquina).toLowerCase();
        const data = checklist.data ? checklist.data.toLowerCase() : '';
        
        return operador.includes(termoBusca) || 
               maquina.includes(termoBusca) || 
               data.includes(termoBusca);
    });
    
    if (pendentesFiltrados.length === 0) {
        listaPendentes.innerHTML = '<div class="empty-state">Nenhum checklist encontrado com os filtros aplicados</div>';
        return;
    }
    
    pendentesFiltrados.forEach(checklist => {
        const div = document.createElement('div');
        div.className = 'checklist-item';
        div.innerHTML = `
            <div>
                <strong>${checklist.operador}</strong> - ${getNomeMaquina(checklist.maquina)} - ${checklist.data}
                <br><small>Enviado em: ${checklist.dataEnvio}</small>
            </div>
            <div>
                <button class="btn" onclick="verDetalhesChecklistGerencia(${checklist.id})">Ver Detalhes</button>
            </div>
        `;
        listaPendentes.appendChild(div);
    });
}

// Função para limpar filtro da gerência - CORRIGIDA
function limparFiltroGerencia() {
    const inputBusca = document.getElementById('filtro-busca-gerencia');
    if (inputBusca) {
        inputBusca.value = '';
    }
    carregarPendentesGerencia();
}

// Modifique a função carregarPendentesGerencia para incluir os filtros
function carregarPendentesGerencia() {
    const listaPendentes = document.getElementById('lista-pendentes-gerencia');
    if (!listaPendentes) {
        console.error('Elemento lista-pendentes-gerencia não encontrado');
        return;
    }
    
    // Verificar se já existe o container de filtros, se não, criar
    if (!document.querySelector('.filtro-container')) {
        carregarFiltrosGerencia();
    }
    
    const pendentes = checklists.filter(c => c.status === 'pendente');
    
    if (pendentes.length === 0) {
        listaPendentes.innerHTML = '<div class="empty-state">Nenhum checklist pendente</div>';
        return;
    }
    
    listaPendentes.innerHTML = '';
    
    pendentes.forEach(checklist => {
        const div = document.createElement('div');
        div.className = 'checklist-item';
        div.innerHTML = `
            <div>
                <strong>${checklist.operador}</strong> - ${getNomeMaquina(checklist.maquina)} - ${checklist.data}
                <br><small>Enviado em: ${checklist.dataEnvio}</small>
            </div>
            <div>
                <button class="btn" onclick="verDetalhesChecklistGerencia(${checklist.id})">Ver Detalhes</button>
            </div>
        `;
        listaPendentes.appendChild(div);
    });
}

// Funções para o histórico da gerência
function carregarFiltrosHistoricoGerencia() {
    const historicoGerencia = document.getElementById('historico-gerencia');
    if (!historicoGerencia) return;
    
    // Remove filtros existentes para evitar duplicação
    const filtroExistente = historicoGerencia.previousElementSibling;
    if (filtroExistente && filtroExistente.classList.contains('filtro-container')) {
        filtroExistente.remove();
    }
    
    const filtroContainer = document.createElement('div');
    filtroContainer.className = 'filtro-container';
    filtroContainer.innerHTML = `
        <div class="form-group">
            <label for="filtro-historico-gerencia">Buscar no Histórico:</label>
            <input type="text" id="filtro-historico-gerencia" placeholder="Digite operador, máquina, data ou status..." style="margin-bottom: 10px;">
        </div>
        <div class="filtro-botoes">
            <button type="button" class="btn btn-sm" onclick="aplicarFiltroHistoricoGerencia()">Aplicar Filtro</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="limparFiltroHistoricoGerencia()">Limpar Filtro</button>
        </div>
    `;
    
    historicoGerencia.parentNode.insertBefore(filtroContainer, historicoGerencia);
    
    // Adicionar evento de Enter para o input
    const inputBusca = document.getElementById('filtro-historico-gerencia');
    if (inputBusca) {
        inputBusca.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                aplicarFiltroHistoricoGerencia();
            }
        });
    }
}

function aplicarFiltroHistoricoGerencia() {
    const termoBusca = document.getElementById('filtro-historico-gerencia').value.toLowerCase();
    const historicoGerencia = document.getElementById('historico-gerencia');
    
    if (!historicoGerencia) return;
    
    if (historico.length === 0) {
        historicoGerencia.innerHTML = '<div class="empty-state">Nenhum checklist no histórico</div>';
        return;
    }
    
    // Se não há termo de busca, mostrar todos
    if (!termoBusca.trim()) {
        carregarHistoricoGerencia();
        return;
    }
    
    historicoGerencia.innerHTML = '';
    
    const historicoFiltrado = historico.filter(item => {
        const operador = item.operador ? item.operador.toLowerCase() : '';
        const maquina = getNomeMaquina(item.maquina).toLowerCase();
        const data = item.data ? item.data.toLowerCase() : '';
        const status = item.status ? item.status.toLowerCase() : '';
        const lider = item.lider ? item.lider.toLowerCase() : '';
        
        return operador.includes(termoBusca) || 
               maquina.includes(termoBusca) || 
               data.includes(termoBusca) ||
               status.includes(termoBusca) ||
               lider.includes(termoBusca);
    });
    
    if (historicoFiltrado.length === 0) {
        historicoGerencia.innerHTML = '<div class="empty-state">Nenhum checklist encontrado com os filtros aplicados</div>';
        return;
    }
    
    historicoFiltrado.forEach(item => {
        const div = document.createElement('div');
        div.className = 'checklist-item';
        div.innerHTML = `
            <div>
                <strong>${item.operador}</strong> - ${getNomeMaquina(item.maquina)} - ${item.data}
                <br><small>Aprovado por: ${item.lider} em ${item.dataAprovacao}</small>
                <div class="status status-${item.status === 'aprovado' ? 'aprovado' : 'rejeitado'}">
                    ${item.status === 'aprovado' ? 'APROVADO' : 'REJEITADO'}
                </div>
            </div>
        `;
        historicoGerencia.appendChild(div);
    });
}

function limparFiltroHistoricoGerencia() {
    const inputBusca = document.getElementById('filtro-historico-gerencia');
    if (inputBusca) {
        inputBusca.value = '';
    }
    carregarHistoricoGerencia();
}

function carregarHistoricoGerencia() {
    const historicoGerencia = document.getElementById('historico-gerencia');
    if (!historicoGerencia) return;
    
    // Verificar se já existe o container de filtros, se não, criar
    if (!document.querySelector('#filtro-historico-gerencia')) {
        carregarFiltrosHistoricoGerencia();
    }
    
    if (historico.length === 0) {
        historicoGerencia.innerHTML = '<div class="empty-state">Nenhum checklist no histórico</div>';
        return;
    }
    
    historicoGerencia.innerHTML = '';
    
    historico.forEach(item => {
        const div = document.createElement('div');
        div.className = 'checklist-item';
        div.innerHTML = `
            <div>
                <strong>${item.operador}</strong> - ${getNomeMaquina(item.maquina)} - ${item.data}
                <br><small>Aprovado por: ${item.lider} em ${item.dataAprovacao}</small>
                <div class="status status-${item.status === 'aprovado' ? 'aprovado' : 'rejeitado'}">
                    ${item.status === 'aprovado' ? 'APROVADO' : 'REJEITADO'}
                </div>
            </div>
        `;
        historicoGerencia.appendChild(div);
    });
}

// Funções existentes mantidas abaixo...
function verDetalhesChecklistGerencia(id) {
    const checklist = checklists.find(c => c.id === id);
    if (!checklist) return;
    
    document.getElementById('checklists-pendentes').classList.add('hidden');
    document.getElementById('detalhes-checklist-gerencia').classList.remove('hidden');
    
    const detalhesConteudo = document.getElementById('detalhes-conteudo-gerencia');
    const template = getTemplate(checklist.maquina);
    
    let itensHTML = '';
    if (template) {
        template.itens.forEach(item => {
            const valor = checklist.itens[item.id];
            let valorExibicao = '';
            
            if (item.tipo === 'checkbox') {
                valorExibicao = valor ? '✅ OK' : '❌ NÃO OK';
            } else {
                valorExibicao = valor || 'Não informado';
            }
            
            itensHTML += `
                <div class="${item.tipo === 'checkbox' && valor ? 'checklist-item ok' : 'checklist-item not-ok'}">
                    <span>${item.texto}</span>
                    <span>${valorExibicao}</span>
                </div>
            `;
        });
    }
    
    detalhesConteudo.innerHTML = `
        <div class="checklist-summary">
            <p><strong>Operador:</strong> ${checklist.operador}</p>
            <p><strong>Máquina:</strong> ${getNomeMaquina(checklist.maquina)}</p>
            <p><strong>Data:</strong> ${checklist.data}</p>
            <p><strong>Enviado em:</strong> ${checklist.dataEnvio}</p>
            
            <h4 style="margin-top: 20px;">Itens Verificados:</h4>
            ${itensHTML}
            
            <p style="margin-top: 15px;"><strong>Observações do Operador:</strong> ${checklist.observacoes || 'Nenhuma'}</p>
        </div>
    `;
}

function voltarParaListaGerencia() {
    document.getElementById('checklists-pendentes').classList.remove('hidden');
    document.getElementById('detalhes-checklist-gerencia').classList.add('hidden');
}