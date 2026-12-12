/*
 * WIMA - módulo da tela Embalagens.
 * Mantém as rotas e os nomes de campos usados pela versão enviada.
 */
(() => {
    "use strict";

    let dadosEmbalagens = [];
    let dadosPendencias = [];
    let pedidoSelecionado = null;
    let referenciaSelecionada = null;
    let tipoLinhaAplicacao = "—";
    let tabelaEmbalagensCarregada = false;
    let coletivasReferencia = [];

    const escaparHTML = valor => window.WIMA.escaparHTML(valor);
    const formatarDimensoes = (...args) => window.WIMA.formatarDimensoes(...args);
    
    const templateEmbalagens = `
        <section class="pagina-embalagens">
            <div class="titulo-pagina">
                <div>
                    <h1>Embalagens</h1>
                    <p>Consulta e gerenciamento de embalagens</p>
                </div>
            </div>

            <section class="painel-embalagem">
                <div class="arquivos-embalagem">
                    <div class="arquivos-navegacao">
                        <button type="button" class="seta-arquivo" id="arquivo-anterior" aria-label="Arquivo anterior">
                            <i data-feather="chevron-left"></i>
                        </button>
                        <span id="arquivo-etapa">Imagem do item</span>
                        <button type="button" class="seta-arquivo" id="arquivo-proximo" aria-label="Próximo arquivo">
                            <i data-feather="chevron-right"></i>
                        </button>
                    </div>

                    <div class="arquivo-etapa ativa" data-etapa="0">
                        <div class="arquivo-visual imagem-item">
                            <i data-feather="image"></i><span>Imagem do item</span>
                        </div>
                        <div class="arquivo-descricao">
                            <strong>Características do item</strong>

                            <div class="tabela-caracteristicas-container">
                                <table class="tabela-caracteristicas">
                                    <tbody id="corpo-caracteristicas-item">
                                        <tr>
                                            <td>Aguardando dados</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <button type="button" class="botao-acessar" data-arquivo-link="" disabled>
                            <i data-feather="folder"></i>Acessar pasta
                        </button>
                    </div>

                    <div class="arquivo-etapa" data-etapa="1">
                        <div class="arquivo-visual">
                            <i data-feather="file-text"></i><span>Arquivo da embalagem</span>
                        </div>
                        <div class="arquivo-descricao">
                            <strong>Arquivo da embalagem</strong>
                            <span id="arquivo-status-embalagem">Aguardando verificação</span>
                        </div>
                        <button type="button" class="botao-acessar" data-arquivo-link="" disabled>
                            <i data-feather="file-text"></i>Abrir PDF
                        </button>
                    </div>

                    <div class="arquivo-etapa" data-etapa="2">
                        <div class="arquivo-visual">
                            <i data-feather="folder"></i><span>Pasta dos planos</span>
                        </div>
                        <div class="arquivo-descricao">
                            <strong>Referência do plano</strong>
                            <span id="arquivo-referencia-plano">Aguardando dados</span>
                        </div>
                        <button type="button" class="botao-acessar" data-arquivo-link="" disabled>
                            <i data-feather="folder"></i>Acessar planos
                        </button>
                    </div>
                </div>
                
                <div class="dados-embalagem">

                    <!-- Cabeçalho: IDFs e fornecedores -->
                    <div class="cabecalho-embalagem">                        
                        <div id="info-fornecedores"></div>
                    </div>

                    <!-- Dados unitários -->
                    <div class="grupo-dados">
                        <table class="tabela-dados-embalagem">
                            <thead>
                                <tr>
                                    <th>Unitário</th>
                                    <th>EAN13</th>
                                    <th>QTD</th>
                                </tr>
                            </thead>
                            <tbody id="dados-unitarios">
                                <tr>
                                    <td colspan="3">Aguardando dados</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Dados coletivos -->
                    <div class="grupo-dados">
                        <table class="tabela-dados-embalagem">
                            <thead>
                                <tr>
                                    <th>Coletiva</th>
                                    <th>DUN14</th>
                                    <th>QTD</th>
                                </tr>
                            </thead>
                            <tbody id="dados-coletivos">
                                <tr>
                                    <td colspan="3">Aguardando dados</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>

                <div class="aplicacoes-embalagem">
                    <div class="aplicacoes-bloco">
                        <div class="tabela-aplicacoes-container">
                            <table class="tabela-aplicacoes">
                                <thead><tr><th id="titulo-aplicacoes">Aplicação</th></tr></thead>
                                <tbody id="corpo-aplicacoes">
                                    <tr><td class="tabela-vazia">Aguardando dados</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="conversoes-bloco">
                        <h2>Conversões</h2>
                        <div id="lista-conversoes"><span class="conversao-vazia">Aguardando dados</span></div>
                    </div>
                </div>
            </section>

            <div class="acoes-embalagem">
                <button type="button" id="botao-abrir-modal-embalagem" disabled>
                    <i data-feather="edit-3"></i>
                    Editar embalagem
                </button>
            </div>

            <div id="modal-embalagem-overlay" aria-hidden="true">
                <div class="modal-embalagem">
                    <div class="modal-embalagem-cabecalho">
                        <div class="modal-identificacao-geral">
                            <strong id="modal-embalagem-identificacao">—</strong>
                        </div>
                        <button type="button" id="botao-fechar-modal-embalagem"
                            aria-label="Fechar modal">
                            <i data-feather="x"></i>
                        </button>
                    </div>
                    <div class="modal-embalagem-conteudo">

                        <!-- EMBALAGEM UNITÁRIA -->
                        <div class="modal-grupo">
                            <div class="modal-grupo-cabecalho">
                                <div class="modal-titulo-grupo">
                                    <button type="button" id="botao-gerar-unitaria">SGV</button>
                                    <h3>Unitária</h3>
                                </div>

                                <span id="modal-uni-atualizacao" class="modal-atualizacao">
                                    Última atualização: —
                                </span>
                            </div>

                            <div class="modal-campos-grid">
                                <div class="modal-campo">
                                    <label>Comprimento (mm)</label>
                                    <input type="number" id="modal-uni-comp" step="0.001">
                                </div>

                                <div class="modal-campo">
                                    <label>Largura (mm)</label>
                                    <input type="number" id="modal-uni-larg" step="0.001">
                                </div>

                                <div class="modal-campo">
                                    <label>Altura (mm)</label>
                                    <input type="number" id="modal-uni-alt" step="0.001">
                                </div>

                                <div class="modal-campo">
                                    <label>EAN13</label>
                                    <input id="modal-uni-ean13" readonly>
                                </div>
                                <div class="modal-campo modal-modelo">
                                    <label aria-hidden="true">Modelo</label>
                                    <input
                                        type="text"
                                        id="modal-uni-modelo"
                                        placeholder="Modelo"
                                        aria-label="Modelo da embalagem unitária"
                                    >
                                </div>
                                <div class="modal-acoes-campo">
                                    <button type="button" id="botao-salvar-unitaria">
                                        Salvar unitária
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- EMBALAGENS COLETIVAS -->
                        <div id="modal-coletivas-container">
                            <!-- Os grupos coletivos serão inseridos aqui pelo JavaScript -->
                        </div>

                        <!-- APLICAÇÕES -->
                        <div class="modal-grupo">
                            <table class="tabela-aplicacoes-modal">
                                <thead><tr><th>Aplicações</th></tr></thead>
                                <tbody id="corpo-aplicacoes-modal">
                                    <tr><td class="tabela-vazia">Aguardando dados</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- CONVERSÕES -->
                        <div class="modal-grupo">
                            <h3>Conversões</h3>
                            <div id="modal-embalagem-conversoes">Aguardando dados</div>
                        </div>

                        <div class="modal-acoes-finais">
                            <button type="button" id="botao-salvar-aplicacoes-conversoes">
                                Salvar aplicações e conversões
                            </button>
                        </div>

                    </div>
          
                </div>
            </div>

            <section class="lista-embalagens">
                <div class="lista-cabecalho">
                    <div><h2>Embalagens cadastradas e pendentes</h2></div>
                    <div class="pesquisa-embalagens">
                        <i data-feather="search"></i>
                        <input type="search" id="pesquisa-embalagens" placeholder="Buscar referência..." autocomplete="off">
                    </div>
                </div>
                <div class="tabela-container">
                    <table class="tabela-embalagens">
                        <thead>
                            <tr>
                                <th>Ação</th><th>Referência</th><th>Pedido</th><th>Unitária</th>
                                <th>Coletiva</th><th>EAN13</th><th>DUN14</th><th>Qtd.</th><th>Origem</th>
                            </tr>
                        </thead>
                        <tbody id="corpo-tabela-embalagens">
                            <tr><td colspan="9" class="tabela-vazia">Nenhum registro carregado.</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </section>
    `;

    function obter(id) {
        return document.getElementById(id);
    }

    function limparPainelEmbalagem() {
        [
            "info-tipo", "info-referencia", "info-fornecedor",
            "info-dimensoes-unitarias", "info-ean13",
            "info-dimensoes-coletivas", "info-dun14",
            "info-quantidade", "arquivo-dimensoes-item"
        ].forEach(id => {
            const elemento = obter(id);
            if (elemento) elemento.textContent = "—";
        });

        pedidoSelecionado = null;
        const botaoModal = obter("botao-abrir-modal-embalagem");
        if (botaoModal) botaoModal.disabled = true;
    }

    function ajustarAlturaTabelaEmbalagens() {
        const container = document.querySelector(".tabela-container");
        const tabela = document.querySelector(".tabela-embalagens");
        if (!container || !tabela) return;
        const cabecalho = tabela.querySelector("thead");
        const linhas = tabela.querySelectorAll("tbody tr");
        if (!cabecalho) return;

        let altura = cabecalho.getBoundingClientRect().height;
        const limite = Math.min(linhas.length, 5);
        for (let i = 0; i < limite; i++) {
            altura += linhas[i].getBoundingClientRect().height;
        }
        container.style.maxHeight = `${Math.ceil(altura)}px`;
    }

    function renderizarTabelaEmbalagens(lista) {
        const corpo = obter("corpo-tabela-embalagens");
        if (!corpo) return;

        if (!lista.length) {
            corpo.innerHTML = '<tr><td colspan="9" class="tabela-vazia">Nenhuma embalagem encontrada.</td></tr>';
            return;
        }

        corpo.innerHTML = lista.map((item, indice) => `
            <tr data-indice="${indice}"
                data-referencia="${escaparHTML(item.referencia)}"
                data-id-referencia="${escaparHTML(item.id_referencia ?? "")}"
                data-pedido="${escaparHTML(item.pedido ?? "")}">
                <td>                    
                    <button type="button"
                        class="botao-selecionar-embalagem"
                        data-pedido="${escaparHTML(item.pedido ?? "")}"
                        data-referencia="${escaparHTML(item.referencia)}"
                        title="${item.pedido ? "Visualizar pedido" : "Sem pedido disponível"}"
                        ${item.pedido == null ? "disabled" : ""}>
                        <i data-feather="eye"></i>
                    </button>
                </td>
                <td><button type="button" class="botao-referencia"
                    data-referencia="${escaparHTML(item.referencia)}">${escaparHTML(item.referencia || "—")}</button></td>
                <td>${escaparHTML(item.pedido ?? "—")}</td>
                <td>${escaparHTML(`${item.uni_comp ?? "—"} × ${item.uni_larg ?? "—"} × ${item.uni_alt ?? "—"}`)}</td>
                <td>${escaparHTML(`${item.col_comp ?? "—"} × ${item.col_larg ?? "—"} × ${item.col_alt ?? "—"}`)}</td>
                <td>${escaparHTML(item.ean13 || "—")}</td>
                <td>${escaparHTML(item.dun14 ?? "—")}</td>
                <td>${escaparHTML(item.quantidade ?? "—")}</td>
                <td>${escaparHTML(item.origem || "—")}</td>
            </tr>
        `).join("");

        window.WIMA.atualizarIcones(corpo);
        requestAnimationFrame(ajustarAlturaTabelaEmbalagens);

        // O clique é delegado ao tbody para continuar funcionando após filtros.
        
        corpo.onclick = evento => {

            const botaoPedido = evento.target.closest(".botao-selecionar-embalagem");
            const botaoReferencia = evento.target.closest(".botao-referencia");

            // Clique na referência
            if (botaoReferencia) {
                const linha = botaoReferencia.closest("tr");
                const idReferencia = linha?.dataset.idReferencia;

                if (!idReferencia) {
                    console.error("ID da referência não encontrado.");
                    return;
                }

            selecionarReferencia(idReferencia);
            return;
        }

        // Clique no olho
        if (botaoPedido) {

            if (botaoPedido.disabled) return;

            const linha = botaoPedido.closest("tr");
            const indice = Number(linha?.dataset.indice);
            const pedido = lista[indice];

            if (!pedido) {
                console.error("Registro do pedido não encontrado na tabela.");
                return;
            }

            selecionarPedido(pedido);

            pedidoSelecionado = {
                ...pedido,
                fornecedor: pedido.fornecedor ?? pedido.idf,
                quantidade_pedido: pedido.quantidade_pedido ?? pedido.quantidade
            };
        }
    };

    }

    function atualizarCaracteristicasItem(item) {

        const corpo = obter("corpo-caracteristicas-item");
        if (!corpo) return;

        const caracteristicas = [
            ["Comprimento", item.comp_item],
            ["Altura", item.alt_item],
            ["Largura", item.larg_item],
            ["Diâmetro externo", item.diam_ext],
            ["Diâmetro interno", item.diam_int],
            ["Rosca", item.rosca],
            ["Peso", item.peso]
        ];

        //Filtra pra não aparecer valores zerados
        const preenchidas = caracteristicas.filter(([titulo, valor]) =>
            valor !== null &&
            valor !== undefined &&
            String(valor).trim() !== "" &&
            Number(valor) !== 0
        );

        if (!preenchidas.length) {
            corpo.innerHTML = `
                <tr>
                    <td>Nenhuma característica cadastrada.</td>
                </tr>
            `;
            return;
        }

        corpo.innerHTML = preenchidas.map(([titulo, valor]) => `
            <tr>
                <th>${escaparHTML(titulo)}</th>
                <td>${escaparHTML(valor)}</td>
            </tr>
        `).join("");
    }

    function bloquearBotoesTabela(bloquear) {
        const botaoModal = obter("botao-abrir-modal-embalagem");

        document.querySelectorAll(
            ".botao-referencia, .botao-selecionar-embalagem"
        ).forEach(botao => {
            botao.disabled = bloquear || (
                botao.classList.contains("botao-selecionar-embalagem") &&
                !botao.dataset.pedido
            );
        });

        if (botaoModal) {
            botaoModal.disabled = bloquear ||
                !tabelaEmbalagensCarregada ||
                (!pedidoSelecionado && !referenciaSelecionada);
        }
    }

    //Quando clicado no pedido
    async function selecionarPedido(pedido) {
        limparPainelEmbalagem();
        bloquearBotoesTabela(true);
       pedido = {
            ...pedido,
            fornecedor: pedido.fornecedor ?? pedido.idf ?? pedido.idf_unitaria,
            quantidade_pedido: pedido.quantidade_pedido ?? pedido.quantidade
        };

        pedidoSelecionado = pedido;

        referenciaSelecionada = null;

        console.log("DADOS DO PEDIDO NO PAINEL:", pedido);
        console.log(
            "COLETIVAS DA REFERÊNCIA:",
            dadosEmbalagens.filter(item =>
                String(item.referencia) === String(pedido.referencia) &&
                String(item.tipo).toUpperCase() === "COLETIVO"
            )
        );

        await Promise.all([
            carregarAplicacoes(pedido.id_referencia),
            carregarConversoes(pedido.id_referencia)
        ]);

            // Cabeçalho do painel
            const idfs = obter("info-idfs");
            if (idfs) {
                idfs.textContent = pedido.referencia || "—";
            }

            const fornecedores = obter("info-fornecedores");
            if (fornecedores) {
                fornecedores.textContent = pedido.fornecedor + "  " + pedido.referencia + " - " + pedido.tipo_filtro
            }

            // Embalagem unitária
            const unitarios = obter("dados-unitarios");

            if (unitarios) {
                unitarios.innerHTML = `
                    <tr>
                        <td>${formatarDimensoes(pedido.uni_comp, pedido.uni_larg, pedido.uni_alt)}</td>
                        <td>${pedido.ean13 || "—"}</td>
                        <td>${
                            pedido.referencia.endsWith("-2") ? "2" :
                            pedido.referencia.toLowerCase().endsWith("k") ? "2" :
                            "1"
                        }</td>
                    </tr>
                `;
            }

            // Embalagem coletiva
            const coletivos = obter("dados-coletivos");

            if (coletivos) {
                coletivos.innerHTML = `
                    <tr>
                        <td>${formatarDimensoes(pedido.col_comp, pedido.col_larg, pedido.col_alt)}</td>
                        <td>${pedido.dun14 || "—"}</td>
                        <td>${pedido.quantidade_pedido ?? "—"}</td>
                    </tr>
                `;
            }
            document.querySelectorAll("#corpo-tabela-embalagens tr").forEach(linha => {
                linha.classList.toggle(
                    "selecionada",
                    linha.dataset.pedido === String(pedido.pedido)
                );
            });

            bloquearBotoesTabela(false);
            
    }

    //Quando clidado na referencia
    async function selecionarReferencia(idReferencia) {
        bloquearBotoesTabela(true);
        const item = dadosPendencias.find(registro =>
            Number(registro.id_referencia) === Number(idReferencia)
        ) || dadosEmbalagens.find(registro =>
            Number(registro.id_referencia) === Number(idReferencia)
        );

        limparPainelEmbalagem();

        try{

            if (!item) {
                console.error("Referência não encontrada:", idReferencia);
                return;
            }

            console.log("PRIMEIRO ITEM DE DADOS EMBALAGENS:", dadosEmbalagens[0]);
            console.log(
                "CAMPOS DISPONÍVEIS:",
                Object.keys(dadosEmbalagens[0] || {})
            );

            // Mantém os dados do item selecionado, mesmo sem pedido
            pedidoSelecionado = null;
            referenciaSelecionada = {
                id_referencia: item.id_referencia,
                referencia: item.referencia,
                ean13: item.ean13,
                comp_item: item.comp_item,
                larg_item: item.larg_item,
                alt_item: item.alt_item,
                uni_comp: item.uni_comp,
                uni_larg: item.uni_larg,
                uni_alt: item.uni_alt,
                modelo_unitario: item.modelo_unitario,
                ultima_atualizacao: item.ultima_atualizacao
            };

            // Características comuns do item
            atualizarCaracteristicasItem(item);

            // Carrega aplicações e conversões da referência
            await Promise.all([
                carregarAplicacoes(item.id_referencia),
                carregarConversoes(item.id_referencia)
            ]);
            const fornecedores = obter("info-fornecedores");
            if (fornecedores) {
                fornecedores.textContent = item.referencia + " - " + item.tipo_filtro || "—"
            }
            
            // Embalagem unitária
            const unitarios = obter("dados-unitarios");

            if (unitarios) {
                unitarios.innerHTML = `
                    <tr>
                        <td>${formatarDimensoes(item.uni_comp, item.uni_larg, item.uni_alt)}</td>
                        <td>${item.ean13 || "—"}</td>
                        <td>${
                            item.referencia.endsWith("-2") ? "2" :
                            item.referencia.toLowerCase().endsWith("k") ? "2" :
                            "1"
                        }</td>
                    </tr>
                `;
            }

            // Embalagem coletiva
            const resposta = await fetch(`/api/item/${item.id_referencia}`);

            if (!resposta.ok) {
                throw new Error("Erro ao buscar embalagens coletivas.");
            }

            coletivasReferencia = await resposta.json();

            const coletivas = coletivasReferencia;
            console.log(
                "ESTRUTURA COMPLETA DAS COLETIVAS:",
                JSON.stringify(coletivasReferencia, null, 2)
            );

            console.log("TODAS AS COLETIVAS DA REFERÊNCIA:", coletivas);

            const corpoColetivos = obter("dados-coletivos");

            if (corpoColetivos) {
                corpoColetivos.innerHTML = coletivas.map(coletiva => `
                    <tr data-id-embalagem="${coletiva.id_embalagem}">
                        <td>${formatarDimensoes(coletiva.comp, coletiva.larg, coletiva.alt)}</td>
                        <td>${coletiva.dun14 || "—"}</td>
                        <td>${coletiva.quantidade ?? "—"}</td>
                    </tr>
                `).join("");
            }

            const valores = {
                "info-referencia": item.referencia || "—",
                "info-ean13": item.ean13 || "—",
                "info-dimensoes-unitarias": formatarDimensoes(
                    item.uni_comp,
                    item.uni_larg,
                    item.uni_alt
                ),
                "info-dimensoes-coletivas": "—",
                "info-dun14": "—",
                "info-quantidade": "—",
                "info-fornecedor": "—",
                "arquivo-dimensoes-item": formatarDimensoes(
                    item.comp_item,
                    item.larg_item,
                    item.alt_item
                )
            };

            Object.entries(valores).forEach(([id, valor]) => {
                const campo = obter(id);
                if (campo) campo.textContent = valor;
            });
        }finally{
            bloquearBotoesTabela(false);
        }
    }

    async function carregarAplicacoes(idReferencia) {
        const corpos = [
            obter("corpo-aplicacoes"),
            obter("corpo-aplicacoes-modal")
        ].filter(Boolean);

        if (!corpos.length) return;

        const tituloAplicacoes = obter("titulo-aplicacoes");

        if (tituloAplicacoes) {
            tituloAplicacoes.textContent = "Aplicação";
        }

        if (!idReferencia) {
            corpos.forEach(corpo => {
                corpo.innerHTML =
                    '<tr><td class="tabela-vazia">Referência sem ID cadastrado.</td></tr>';
            });
            return;
        }

        corpos.forEach(corpo => {
            corpo.innerHTML =
                '<tr><td class="tabela-vazia">Carregando aplicações...</td></tr>';
        });

        try {
            const resposta = await fetch(
                `/api/aplicacoes/referencia/${encodeURIComponent(idReferencia)}/veiculos`
            );

            const dados = await resposta.json();


            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || "Erro ao consultar aplicações."
                );
            }

            if (!Array.isArray(dados) || !dados.length) {
                corpos.forEach(corpo => {
                    corpo.innerHTML =
                        '<tr><td class="tabela-vazia">Nenhuma aplicação cadastrada.</td></tr>';
                });

                tipoLinhaAplicacao = "—";

                const tituloPainel = obter("info-tipo");
                if (tituloPainel) tituloPainel.textContent = "—";

                const tituloModal = obter("modal-col-tipoaplicacao");
                if (tituloModal) tituloModal.textContent = "—";

                return;
            }

            // Atualiza o título da tabela com a linha
            const linha = String(dados[0].linha ?? "").trim();

            if (tituloAplicacoes) {
                tituloAplicacoes.textContent = linha || "Aplicação";
            }

            // Mantém a identificação usada na modal
            const tipo = dados[0].tipo_aplicacao;

            tipoLinhaAplicacao = [tipo, linha]
                .filter((valor, indice, lista) =>
                    valor && lista.indexOf(valor) === indice
                )
                .join(" - ") || "—";

            const tituloPainel = obter("info-tipo");
            if (tituloPainel) {
                tituloPainel.textContent = tipoLinhaAplicacao;
            }

            const tituloModal = obter("modal-col-tipoaplicacao");
            if (tituloModal) {
                tituloModal.textContent = tipoLinhaAplicacao;
            }

            // Filtra somente as aplicações selecionadas
            const selecionadas = dados.filter(
                item => Number(item.apkselecionado) === 1
            );

            // Painel: somente aplicações selecionadas
            const corpoPainel = obter("corpo-aplicacoes");

            if (corpoPainel) {
                corpoPainel.innerHTML = selecionadas.length
                    ? selecionadas.map(item => `
                        <tr>
                            <td>
                                ${escaparHTML(item.montadora)} -
                                ${escaparHTML(item.descricao)}
                            </td>
                        </tr>
                    `).join("")
                    : '<tr><td class="tabela-vazia">Nenhuma aplicação principal selecionada.</td></tr>';
            }

            // Modal: todas as aplicações, com seleção preservada
            const corpoModal = obter("corpo-aplicacoes-modal");

            if (corpoModal) {
                corpoModal.innerHTML = dados.map(item => `
                    <tr>
                        <td>
                            <label class="linha-selecao-modal">
                                <input
                                    type="checkbox"
                                    class="checkbox-aplicacao-principal"
                                    value="${item.id_aplicacao}"
                                    ${Number(item.apkselecionado) === 1 ? "checked" : ""}
                                >
                                <span>
                                    ${escaparHTML(item.montadora)} -
                                    ${escaparHTML(item.descricao)}
                                </span>
                            </label>
                        </td>
                    </tr>
                `).join("");
            }

        } catch (erro) {
            console.error("Erro ao carregar aplicações:", erro);

            corpos.forEach(corpo => {
                corpo.innerHTML =
                    '<tr><td class="tabela-vazia">Não foi possível carregar as aplicações.</td></tr>';
            });
        }
    }
    
    async function carregarConversoes(idReferencia) {
        const listaPainel = obter("lista-conversoes");
        const listaModal = obter("modal-embalagem-conversoes");

        const listas = [listaPainel, listaModal].filter(Boolean);

        if (!listas.length) return;

        if (!idReferencia) {
            listas.forEach(lista => {
                lista.innerHTML =
                    '<span class="conversao-vazia">Referência sem ID cadastrado.</span>';
            });
            return;
        }

        listas.forEach(lista => {
            lista.innerHTML =
                '<span class="conversao-vazia">Carregando conversões...</span>';
        });

        try {
            const resposta = await fetch(
                `/api/conversoes/referencia/${encodeURIComponent(idReferencia)}/conversoes`
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || "Erro ao consultar conversões."
                );
            }

            if (!Array.isArray(dados) || !dados.length) {
                listas.forEach(lista => {
                    lista.innerHTML =
                        '<span class="conversao-vazia">Nenhuma conversão cadastrada.</span>';
                });
                return;
            }

            // Filtra somente as conversões selecionadas
            const selecionadas = dados.filter(
                item => Number(item.convselecionado) === 1
            );

            // Agrupa somente as conversões selecionadas para o painel
            const agrupadas = {};

            selecionadas.forEach(item => {
                if (!agrupadas[item.conversao]) {
                    agrupadas[item.conversao] = [];
                }

                agrupadas[item.conversao].push(item.codigo);
            });

            // Painel: somente conversões selecionadas
            if (listaPainel) {
                listaPainel.innerHTML = Object.entries(agrupadas).length
                    ? Object.entries(agrupadas).map(
                        ([conversao, codigos]) => `
                            <div class="linha-conversao">
                                <span>
                                    ${escaparHTML(conversao)} -
                                    ${codigos.map(codigo => escaparHTML(codigo)).join(" / ")}
                                </span>
                            </div>
                        `
                    ).join("")
                    : '<span class="conversao-vazia">Nenhuma conversão principal selecionada.</span>';
            }

            // Modal: todas as conversões, com seleção preservada
            if (listaModal) {
                listaModal.innerHTML = dados.map(item => `
                    <div class="linha-conversao-modal">
                        <label class="linha-selecao-modal">
                            <input
                                type="checkbox"
                                class="checkbox-conversao-principal"
                                value="${item.id_conversao}"
                                ${Number(item.convselecionado) === 1 ? "checked" : ""}
                            >
                            <span>
                                ${escaparHTML(item.conversao)} -
                                ${escaparHTML(item.codigo)}
                            </span>
                        </label>
                    </div>
                `).join("");
            }

        } catch (erro) {
            console.error("Erro ao carregar conversões:", erro);

            listas.forEach(lista => {
                lista.innerHTML =
                    '<span class="conversao-vazia">Não foi possível carregar as conversões.</span>';
            });
        }
    }

    function criarGrupoColetiva(coletiva, modo = "pedido") {
        const porReferencia = modo === "referencia";

        const idEmbalagem = porReferencia
            ? coletiva.id_embalagem
            : coletiva.id_embalagem_coletiva;

        const fornecedor = porReferencia
            ? coletiva.idFornecedor
            : coletiva.fornecedor;

        const idFornecedor = porReferencia
        ? coletiva.idf
        : coletiva.idf;

        const selecionada =
            coletiva.selecionada === true ||
            coletiva.selecionada === 1 ||
            coletiva.selecionada === "1";

        return `
            <div class="modal-grupo"
                data-id-embalagem="${idEmbalagem}"
                data-idfornecedor="${escaparHTML(idFornecedor ?? "")}"
                ${!porReferencia ? `data-id-pedido="${coletiva.id_pedido}"` : ""}>

                <div class="modal-grupo-cabecalho">
                    <div class="modal-titulo-grupo">
                        <button type="button" class="botao-gerar-coletiva">
                            SGV
                        </button>

                        <h3>
                            Coletiva - ${escaparHTML(fornecedor || "—")}
                            ${porReferencia
                            ? `- ${escaparHTML(idFornecedor || "—")}`
                            : `- ${escaparHTML(coletiva.id_pedido || "—")}`}
                        </h3>
                    </div>

                    ${!porReferencia ? `
                        <label class="modal-col-selecao">
                            <input type="checkbox"
                                data-campo="selecionada"
                                ${selecionada ? "checked" : ""}>
                            Selecionada
                        </label>
                    ` : ""}
                </div>

                <div class="modal-campos-grid">
                    <div class="modal-campo">
                        <label>Comprimento</label>
                        <input type="number" step="0.01"
                            data-campo="comp"
                            value="${escaparHTML(coletiva.comp ?? "")}">
                    </div>

                    <div class="modal-campo">
                        <label>Largura</label>
                        <input type="number" step="0.01"
                            data-campo="larg"
                            value="${escaparHTML(coletiva.larg ?? "")}">
                    </div>

                    <div class="modal-campo">
                        <label>Altura</label>
                        <input type="number" step="0.01"
                            data-campo="alt"
                            value="${escaparHTML(coletiva.alt ?? "")}">
                    </div>

                    <div class="modal-campo">
                        <label>DUN14</label>
                        <input type="text" data-campo="dun14"
                            value="${escaparHTML(coletiva.dun14 ?? "")}" readonly>
                    </div>

                    <div class="modal-campo">
                        <label>Quantidade</label>
                        <input type="number" data-campo="quantidade"
                            value="${escaparHTML(coletiva.quantidade ?? "")}" readonly>
                    </div>
                    <div class="modal-acoes-campo">
                        <button type="button"
                                class="botao-salvar-coletiva"
                                data-id-embalagem="${idEmbalagem}"
                                ${!porReferencia ? `data-id-pedido="${coletiva.id_pedido}"` : ""}>
                            Salvar coletiva
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

   function renderizarColetivas(coletivas, modo = "pedido") {
        const container = obter("modal-coletivas-container");

        if (!container) {
            console.warn("Container de coletivas não encontrado.");
            return;
        }

        container.innerHTML = "";

        if (!coletivas || coletivas.length === 0) return;

        coletivas.forEach(coletiva => {
            console.log("DADOS DA COLETIVA:", coletiva);
            console.log("IDF DA COLETIVA:", coletiva.idf);

            container.insertAdjacentHTML(
                "beforeend",
                criarGrupoColetiva(coletiva, modo)
            );
        });
    }

    function preencherModalEmbalagem(pedido) {
        const identificacao = obter("modal-embalagem-identificacao");
        const campoPedido = obter("modal-col-pedido");
        if (campoPedido) {
            campoPedido.textContent = pedido.pedido || "—";
        }
        const dataAtualizacao = obter("modal-uni-atualizacao");

        if (dataAtualizacao) {
            if (pedido.ultima_atualizacao) {
                const data = new Date(pedido.ultima_atualizacao);

                dataAtualizacao.textContent =
                    "Última atualização: " +
                    data.toLocaleDateString("pt-BR");
            } else {
                dataAtualizacao.textContent = "Última atualização: —";
            }
        }

        const checkboxColetiva = obter("modal-col-selecionada");

        if (checkboxColetiva) {
            checkboxColetiva.checked =
                pedido.emb === true ||
                pedido.emb === 1 ||
                pedido.emb === "1";
        }

        if (identificacao) {
            identificacao.textContent = [
                pedido.referencia,
                pedido.tipo_filtro
            ].filter(Boolean).join(" - ") || "—";
        }

            // Renderiza a coletiva somente quando existir uma
            
            if (pedidoSelecionado) {

                // Modal aberta pelo pedido: mantém o comportamento atual.
                if (pedido.id_embalagem_coletiva) {
                    renderizarColetivas([{
                        id_embalagem_coletiva: pedido.id_embalagem_coletiva,
                        id_pedido: pedido.pedido,
                        fornecedor: pedido.fornecedor,
                        idf: pedido.idf,
                        comp: pedido.col_comp,
                        larg: pedido.col_larg,
                        alt: pedido.col_alt,
                        dun14: pedido.dun14,
                        quantidade: pedido.quantidade,
                        selecionada: pedido.emb
                    }]);
                } else {
                    renderizarColetivas([]);
                }

            } else {

                // Modal aberta pela referência: utiliza todas as coletivas já carregadas.
                renderizarColetivas(coletivasReferencia, "referencia");

            }

        const campos = {
            "modal-col-tipoaplicacao": tipoLinhaAplicacao || "—",
            "modal-uni-comp": pedido.uni_comp,
            "modal-uni-larg": pedido.uni_larg,
            "modal-uni-alt": pedido.uni_alt,
            "modal-uni-ean13": pedido.ean13,
            "modal-uni-modelo": pedido.modelo_unitario,

            "modal-col-fornecedor": pedido.fornecedor,
            "modal-col-comp": pedido.col_comp,
            "modal-col-larg": pedido.col_larg,
            "modal-col-alt": pedido.col_alt,
            "modal-col-dun14": pedido.dun14,
            "modal-col-qtd": pedido.quantidade
        };

        Object.entries(campos).forEach(([id, valor]) => {
            const campo = obter(id);

            if (!campo) return;

            if (campo.value !== undefined) {
                campo.value = valor ?? "";
            } else {
                campo.textContent = valor ?? "—";
            }
        });
    }
    

    function montarDadosEmbalagem(tipo) {
        const pedido = pedidoSelecionado || referenciaSelecionada;

        if (!pedido) {
            console.warn("Nenhum pedido ou referência selecionado.");
            return null;
        }

        // Formata a referência: AKX3540 → AKX-3540
        const referencia = String(pedido.referencia || "")
            .replace(/^([A-Za-z]+)-?(\d.*)$/, "$1-$2");

        const dados = {
            referencia: referencia,
            tipo: tipo
        };

        if (tipo === "INNER") {
            Object.assign(dados, {
                idfornecedor: pedido.idf_unitaria,

                dimensoes: [
                    pedido.uni_comp,
                    pedido.uni_larg,
                    pedido.uni_alt
                ].join("x"),

                quantidade: 1,
                modelo: pedido.modelo_unitario,
                codigo_barras: pedido.ean13
            });

        } else if (tipo === "BOX") {
            Object.assign(dados, {
                idfornecedor: pedido.fornecedor ?? pedido.idfornecedor,

                dimensoes: [
                    pedido.col_comp,
                    pedido.col_larg,
                    pedido.col_alt
                ].join("x"),

                quantidade: pedido.quantidade,
                modelo: pedido.modelo,
                codigo_barras: pedido.dun14
            });
        }

        return dados;
    }

    function abrirModalEmbalagem() {
        const dadosSelecionados = pedidoSelecionado || referenciaSelecionada;

        if (!dadosSelecionados) return;

        preencherModalEmbalagem(dadosSelecionados);

        const modal = obter("modal-embalagem-overlay");
        modal.classList.remove("fechando");
        modal.classList.add("aberto", "unfolding-embalagem");
        modal.setAttribute("aria-hidden", "false");

        window.WIMA.atualizarIcones(modal);

        async function enviarParaAutomacao(tipo, dados) {
            try {
                const resposta = await fetch("/api/automacao/arte", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        tipo: tipo,
                        dados: dados
                    })
                });

                const resultado = await resposta.json();

                if (!resposta.ok || !resultado.sucesso) {
                    throw new Error(resultado.mensagem || "Erro na automação.");
                }

                console.log("[COREL] ", resultado.mensagem);

            } catch (erro) {
                console.error("[COREL] Erro:", erro);
                alert("Erro ao enviar dados para o Corel: " + erro.message);
            }
        }

        const botaoGerarUnitaria = obter("botao-gerar-unitaria");

        if (botaoGerarUnitaria) {
            botaoGerarUnitaria.onclick = async () => {
                const dados = montarDadosEmbalagem("INNER");

                if (dados) {
                    console.log("DADOS PARA O COREL - INNER:");
                    console.table(dados);

                    await enviarParaAutomacao("INNER", dados);
                }
            };
        }

        const containerColetivas = obter("modal-coletivas-container");

        if (containerColetivas && !containerColetivas.dataset.eventoSGV) {

            containerColetivas.addEventListener("click", (event) => {

                const botao = event.target.closest(".botao-gerar-coletiva");

                if (!botao) return;

                const grupo = botao.closest(".modal-grupo");

                if (!grupo) return;

                const pedido = pedidoSelecionado || referenciaSelecionada;

                const obterValor = (campo) => {
                    return grupo.querySelector(`[data-campo="${campo}"]`)?.value ?? "";
                };

                const dados = {
                    referencia: String(pedido.referencia || "")
                        .replace(/^([A-Za-z]+)-?(\d.*)$/, "$1-$2"),

                    tipo: "BOX",

                    idfornecedor: grupo.dataset.idfornecedor,

                    dimensoes: [
                        obterValor("comp"),
                        obterValor("larg"),
                        obterValor("alt")
                    ].join("x"),

                    quantidade: obterValor("quantidade"),

                    codigo_barras: obterValor("dun14"),

                    id_embalagem: grupo.dataset.idEmbalagem
                };

                console.log("DADOS PARA O COREL - BOX:");
                console.table(dados);

                enviarParaAutomacao("BOX", dados);
            });

            containerColetivas.dataset.eventoSGV = "true";
            
        }
    }

    function fecharModalEmbalagem() {
        const modal = obter("modal-embalagem-overlay");
        if (!modal) return;

        modal.classList.add("fechando");

        setTimeout(() => {
            modal.classList.remove("aberto", "unfolding-embalagem", "fechando");
            modal.setAttribute("aria-hidden", "true");
        }, 800);
    }

    function configurarModalEmbalagem() {
        obter("botao-abrir-modal-embalagem")
            ?.addEventListener("click", abrirModalEmbalagem);

        obter("botao-fechar-modal-embalagem")
            ?.addEventListener("click", fecharModalEmbalagem);
        obter("botao-salvar-unitaria")
            ?.addEventListener("click", salvarEmbalagemUnitaria);
       obter("modal-coletivas-container")
            ?.addEventListener("click", evento => {
                const botao = evento.target.closest(".botao-salvar-coletiva");

                if (botao) {
                    salvarEmbalagemColetiva(botao);
                }
            });
    }

    function configurarArquivosEmbalagem() {
        let etapaAtual = 0;
        const etapas = document.querySelectorAll(".arquivo-etapa");
        const titulo = obter("arquivo-etapa");
        const anterior = obter("arquivo-anterior");
        const proximo = obter("arquivo-proximo");
        const nomes = ["Imagem do item", "Embalagem", "Plano"];

        function atualizarEtapa() {
            etapas.forEach((etapa, indice) => etapa.classList.toggle("ativa", indice === etapaAtual));
            if (titulo) titulo.textContent = nomes[etapaAtual];
            if (anterior) anterior.disabled = etapaAtual === 0;
            if (proximo) proximo.disabled = etapaAtual === etapas.length - 1;
            window.WIMA.atualizarIcones();
        }

        anterior?.addEventListener("click", () => {
            if (etapaAtual > 0) { etapaAtual--; atualizarEtapa(); }
        });
        proximo?.addEventListener("click", () => {
            if (etapaAtual < etapas.length - 1) { etapaAtual++; atualizarEtapa(); }
        });

        document.querySelectorAll("[data-arquivo-link]").forEach(botao => {
            botao.addEventListener("click", () => {
                const endereco = botao.dataset.arquivoLink;
                if (endereco) window.open(endereco, "_blank", "noopener,noreferrer");
            });
        });
        atualizarEtapa();
        obter("botao-salvar-aplicacoes-conversoes")
        ?.addEventListener("click", testarSalvarAplicacoesConversoes);
        
    }

    async function salvarEmbalagemUnitaria() {
        if (!pedidoSelecionado || !pedidoSelecionado.id_embalagem_unitaria) {
            alert("Nenhuma embalagem unitária selecionada.");
            return;
        }

        const idEmbalagem = pedidoSelecionado.id_embalagem_unitaria;
        const botaoSalvar = obter("botao-salvar-unitaria");
        const modal = obter("modal-embalagem-overlay");

        if (botaoSalvar.disabled) return;

        botaoSalvar.disabled = true;
        const botaoAbrirModal = obter("botao-abrir-modal-embalagem");

        if (botaoAbrirModal) {
            botaoAbrirModal.disabled = true;
        }

        modal.querySelectorAll("input, button").forEach(elemento => {
            elemento.disabled = true;
        });

        botaoSalvar.textContent = "Salvando...";

        try {
            const resposta = await fetch(
                `/api/embalagens/unitaria/${idEmbalagem}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        comp: obter("modal-uni-comp").value,
                        larg: obter("modal-uni-larg").value,
                        alt: obter("modal-uni-alt").value,
                        modelo: obter("modal-uni-modelo").value.trim()
                    })
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.mensagem || "Erro ao salvar a embalagem unitária."
                );
            }

            alert(resultado.mensagem || "Embalagem unitária salva com sucesso!");

            fecharModalEmbalagem();

            await carregarEmbalagens();

        } catch (erro) {
            console.error("Erro ao salvar embalagem unitária:", erro);
            alert(erro.message || "Não foi possível salvar a embalagem unitária.");

        } finally {
            modal.querySelectorAll("input, button").forEach(elemento => {
                if (elemento.id !== "botao-salvar-unitaria") {
                    elemento.disabled = false;
                }
            });

            botaoSalvar.disabled = !tabelaEmbalagensCarregada;
            botaoSalvar.textContent = "Salvar unitária";
        }
    }

    async function salvarEmbalagemColetiva(botaoSalvar) {
        const grupo = botaoSalvar.closest(".modal-grupo");

    if (!grupo) {
        alert("Grupo da embalagem coletiva não encontrado.");
        return;
    }

    const idEmbalagem = grupo.dataset.idEmbalagem;
    const idPedido = grupo.dataset.idPedido;


        const obterCampo = nome =>
            grupo.querySelector(`[data-campo="${nome}"]`);

        
        const checkbox = obterCampo("selecionada");
        const comp = obterCampo("comp");
        const larg = obterCampo("larg");
        const alt = obterCampo("alt");

        if (!comp || !larg || !alt) {
            alert("Não foi possível localizar todos os campos da coletiva.");
            return;
        }

        // Checkbox só é obrigatório no modo pedido
        if (pedidoSelecionado && !checkbox) {
            alert("Não foi possível localizar o campo de seleção.");
            return;
        }


        if (botaoSalvar.disabled) return;

        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        try {
            const resposta = await fetch(
                `/api/embalagens/coletiva/${idEmbalagem}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                    ...(idPedido ? {
                        id_pedido: Number(idPedido),
                        selecionada: checkbox.checked
                    } : {}),
                    comp: comp.value,
                    larg: larg.value,
                    alt: alt.value
                })
                }
            );

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.mensagem || "Erro ao salvar embalagem coletiva."
                );
            }

            alert(resultado.mensagem || "Embalagem coletiva salva com sucesso!");

            fecharModalEmbalagem();
            await carregarEmbalagens();

        } catch (erro) {
            console.error("Erro ao salvar embalagem coletiva:", erro);
            alert(erro.message || "Erro ao salvar embalagem coletiva.");

        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar coletiva";
        }
    }

    async function testarSalvarAplicacoesConversoes() {
        const selecionado = pedidoSelecionado || referenciaSelecionada;

        if (!selecionado || !selecionado.id_referencia) {
            console.error("Nenhuma referência selecionada.");
            return;
        }

        const idReferencia = selecionado.id_referencia;
        const botaoSalvar = obter("botao-salvar-aplicacoes-conversoes");
        const modal = obter("modal-embalagem-overlay");

        if (!botaoSalvar || botaoSalvar.disabled) return;

        botaoSalvar.disabled = true;

        modal.querySelectorAll("input, button").forEach(elemento => {
            elemento.disabled = true;
        });

        botaoSalvar.textContent = "Salvando...";

        try {
            const aplicacoes = Array.from(
                modal.querySelectorAll(
                    "#corpo-aplicacoes-modal .checkbox-aplicacao-principal:checked"
                )
            ).map(checkbox => Number(checkbox.value));

            const conversoes = Array.from(
                modal.querySelectorAll(
                    "#modal-embalagem-conversoes .checkbox-conversao-principal:checked"
                )
            ).map(checkbox => Number(checkbox.value));

            const resposta = await fetch("/api/aplicacoes-conversoes/salvar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id_referencia: idReferencia,
                    aplicacoes,
                    conversoes
                })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    resultado.erro || "Erro ao salvar aplicações e conversões."
                );
            }

            fecharModalEmbalagem();

            await Promise.all([
                carregarAplicacoes(idReferencia),
                carregarConversoes(idReferencia)
            ]);

        } catch (erro) {
            console.error("Erro ao salvar:", erro);
            alert(erro.message || "Não foi possível salvar.");

        } finally {
            modal.querySelectorAll("input, button").forEach(elemento => {
                elemento.disabled = false;
            });

            botaoSalvar.textContent = "Salvar aplicações e conversões";
        }
    }
 
    async function carregarEmbalagens() {
        const corpo = obter("corpo-tabela-embalagens");
        if (!corpo) return;

        const botaoSalvarUnitario = obter("botao-salvar-unitaria");

        // Bloqueia o botão durante o carregamento
        tabelaEmbalagensCarregada = false;

        if (botaoSalvarUnitario) {
            botaoSalvarUnitario.disabled = true;
        }

        const botaoAbrirModal = obter("botao-abrir-modal-embalagem");

        tabelaEmbalagensCarregada = false;

        if (botaoSalvarUnitario) {
            botaoSalvarUnitario.disabled = true;
        }

        if (botaoAbrirModal) {
            botaoAbrirModal.disabled = true;
        }
        corpo.innerHTML = '<tr><td colspan="9" class="tabela-vazia">Carregando embalagens...</td></tr>';

        try {
            const respostaPendencias = await fetch("/api/embalagens/pendencias");

            if (!respostaPendencias.ok) {
                throw new Error(`Erro nas pendências: HTTP ${respostaPendencias.status}`);
            }

            dadosPendencias = await respostaPendencias.json();

            if (!Array.isArray(dadosPendencias)) {
                throw new Error("Resposta inválida da API de pendências.");
            }

            const respostaEmbalagens = await fetch("/api/embalagens");

            if (!respostaEmbalagens.ok) {
                throw new Error(`Erro nas embalagens: HTTP ${respostaEmbalagens.status}`);
            }

            dadosEmbalagens = await respostaEmbalagens.json();

            if (!Array.isArray(dadosEmbalagens)) {
                throw new Error("Resposta inválida da API de embalagens.");
            }

            // Inicialmente mostra somente as pendências
            renderizarTabelaEmbalagens(dadosPendencias);

            const pesquisa = obter("pesquisa-embalagens");

            if (pesquisa) {
                pesquisa.oninput = () => {
                    const termo = pesquisa.value.trim().toLowerCase();

                    if (!termo) {
                        renderizarTabelaEmbalagens(dadosPendencias);
                        return;
                    }

                    const filtradas = dadosEmbalagens.filter(item =>
                        String(item.referencia || "")
                            .toLowerCase()
                            .includes(termo)
                    );

                    renderizarTabelaEmbalagens(filtradas);
                };
            }

            limparPainelEmbalagem();

            // Tabela carregada com sucesso
            tabelaEmbalagensCarregada = true;

        } catch (erro) {
            console.error("Erro ao carregar embalagens:", erro);

            corpo.innerHTML = '<tr><td colspan="9" class="tabela-vazia">Não foi possível carregar as embalagens.</td></tr>';

        } finally {
            if (botaoSalvarUnitario) {
                botaoSalvarUnitario.disabled = !tabelaEmbalagensCarregada;
            }

            if (botaoAbrirModal) {
                botaoAbrirModal.disabled =
                    !tabelaEmbalagensCarregada || !pedidoSelecionado;
            }
        }
    }
    
    //Insere o html, configura os eventos e inici o carregamento de dados
    window.carregarTelaEmbalagens = function (conteudo) {
        conteudo.innerHTML = templateEmbalagens;
        configurarArquivosEmbalagem();
        configurarModalEmbalagem();
        window.WIMA.atualizarIcones(conteudo);
        carregarEmbalagens();
    };

    window.addEventListener("resize", ajustarAlturaTabelaEmbalagens);
})();