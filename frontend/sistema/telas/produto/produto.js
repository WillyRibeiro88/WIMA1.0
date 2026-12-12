
export function inicializar(conteudo) {

    if (!conteudo) return;

    // =========================================
    // ELEMENTOS PRINCIPAIS
    // =========================================

    const botaoEditarProduto = conteudo.querySelector("#botao-editar-produto");
    const campoPesquisa = conteudo.querySelector("#pesquisa-produtos");
    const listaSugestoes = conteudo.querySelector("#lista-sugestoes-produtos");

    if (botaoEditarProduto) {
        botaoEditarProduto.style.display = "none";
    }

    let tempoPesquisa;
    let ordemAplicacoes = "asc";

    // =========================================
    // CARREGAR APLICAÇÕES DO PRODUTO
    // =========================================

    async function carregarAplicacoesProduto(idReferencia) {

        const corpo = conteudo.querySelector("#corpo-produto-aplicacoes");
        const total = conteudo.querySelector("#produto-total-aplicacoes");
        const tipoAplicacao = conteudo.querySelector("#produto-tipo-aplicacao");
        const cabecalhoMontadora = conteudo.querySelector(
            ".tabela-produto-aplicacoes th:first-child"
        );

        let aplicacoes = [];

        try {

            const resposta = await fetch(
                `/api/aplicacoes/referencia/${encodeURIComponent(idReferencia)}/veiculos`
            );

            if (!resposta.ok) {
                throw new Error("Erro ao buscar aplicações.");
            }

            const dados = await resposta.json();

            console.table(dados);

            window.aplicacoesProdutoCarregadas = dados;
            aplicacoes = dados;

            corpo.innerHTML = "";
            total.textContent = dados.length;

            // TIPO DE APLICAÇÃO
            if (dados.length) {

                const linha = String(dados[0].linha ?? "").trim();
                const tipo = String(dados[0].tipo_aplicacao ?? "").trim();

                tipoAplicacao.textContent = [tipo, linha]
                    .filter((valor, indice, lista) =>
                        valor && lista.indexOf(valor) === indice
                    )
                    .join(" - ");

            } else {
                tipoAplicacao.textContent = "";
            }

            if (!dados.length) {

                corpo.innerHTML = `
                    <tr>
                        <td colspan="2" class="tabela-vazia">
                            Nenhuma aplicação cadastrada.
                        </td>
                    </tr>
                `;

                return;
            }

            // RENDERIZAR TABELA
            function renderizarAplicacoes() {

                const ordenadas = [...aplicacoes].sort((a, b) => {

                    const montadoraA = String(a.montadora || "");
                    const montadoraB = String(b.montadora || "");

                    const comparacao = montadoraA.localeCompare(
                        montadoraB,
                        "pt-BR",
                        { sensitivity: "base", numeric: true }
                    );

                    return ordemAplicacoes === "asc"
                        ? comparacao
                        : -comparacao;
                });

                corpo.innerHTML = "";

                ordenadas.forEach(item => {

                    const linha = document.createElement("tr");

                    const colunaMontadora = document.createElement("td");
                    colunaMontadora.textContent = item.montadora || "—";

                    const colunaDescricao = document.createElement("td");
                    colunaDescricao.textContent = item.descricao || "—";

                    linha.append(colunaMontadora, colunaDescricao);
                    corpo.appendChild(linha);
                });
            }

            renderizarAplicacoes();

            // ORDENAR AO CLICAR NA MONTADORA
            if (cabecalhoMontadora) {

                cabecalhoMontadora.onclick = () => {

                    ordemAplicacoes = ordemAplicacoes === "asc"
                        ? "desc"
                        : "asc";

                    renderizarAplicacoes();
                };
            }

        } catch (erro) {

            console.error("Erro ao carregar aplicações do produto:", erro);

            total.textContent = "0";
            tipoAplicacao.textContent = "";

            corpo.innerHTML = `
                <tr>
                    <td colspan="2" class="tabela-vazia">
                        Não foi possível carregar as aplicações.
                    </td>
                </tr>
            `;
        }
    }

    // =========================================
    // CARREGAR CONVERSÕES DO PRODUTO
    // =========================================

    async function carregarConversoesProduto(idReferencia) {

        const corpo = conteudo.querySelector("#corpo-produto-conversoes");
        const total = conteudo.querySelector("#produto-total-conversoes");

        try {

            const resposta = await fetch(
                `/api/conversoes/referencia/${encodeURIComponent(idReferencia)}/conversoes`
            );

            if (!resposta.ok) {
                throw new Error("Erro ao buscar conversões.");
            }

            const dados = await resposta.json();

            console.table(dados);

            window.conversoesProdutoCarregadas = dados;

            corpo.innerHTML = "";
            total.textContent = dados.length;

            if (!dados.length) {

                corpo.innerHTML = `
                    <tr>
                        <td colspan="2" class="tabela-vazia">
                            Nenhuma conversão cadastrada.
                        </td>
                    </tr>
                `;

                return;
            }

            dados.forEach(item => {

                const linha = document.createElement("tr");

                const colunaUnidade = document.createElement("td");
                colunaUnidade.textContent = item.conversao || "—";

                const colunaFator = document.createElement("td");
                colunaFator.textContent = item.codigo || "—";

                linha.append(colunaUnidade, colunaFator);
                corpo.appendChild(linha);
            });

        } catch (erro) {

            console.error("Erro ao carregar conversões do produto:", erro);

            total.textContent = "0";

            corpo.innerHTML = `
                <tr>
                    <td colspan="2" class="tabela-vazia">
                        Não foi possível carregar as conversões.
                    </td>
                </tr>
            `;
        }
    }

    // =========================================
    // PREENCHER DADOS DO PRODUTO
    // =========================================

    function preencherDadosProduto(produto) {

        console.table(produto);

        window.produtoSelecionadoEdicao = produto;

        // REFERÊNCIA
        conteudo.querySelector("#produto-titulo-referencia").textContent =
            `${produto.referencia || "—"} - ${produto.tipo_aplicacao || ""}`;

        botaoEditarProduto.style.display = "inline-flex";

        // DIMENSÕES
        const dimensoes = conteudo.querySelector("#produto-dimensoes");

        dimensoes.innerHTML = "";

        const camposDimensoes = [
            { campo: "comp", nome: "Comp." },
            { campo: "larg", nome: "Larg." },
            { campo: "alt", nome: "Alt." },
            { campo: "diam_ext", nome: "Diâm. ext." },
            { campo: "diam_int", nome: "Diâm. int." }
        ];

        camposDimensoes.forEach(({ campo, nome }) => {

            const valor = produto[campo];

            if (
                valor === null ||
                valor === undefined ||
                valor === "" ||
                Number(valor) === 0
            ) {
                return;
            }

            const elemento = document.createElement("div");
            elemento.className = "produto-dado-tecnico";

            const rotulo = document.createElement("span");
            rotulo.textContent = nome;

            const valorElemento = document.createElement("strong");
            valorElemento.textContent = valor;

            elemento.append(rotulo, valorElemento);
            dimensoes.appendChild(elemento);
        });

        // ROSCA
        conteudo.querySelector("#produto-rosca").textContent =
            produto.rosca || "—";

        conteudo.querySelector("#produto-dado-rosca").hidden =
            !produto.rosca || Number(produto.rosca) === 0;

        // EAN-13
        conteudo.querySelector("#produto-ean13").textContent =
            produto.ean13 || "—";

        conteudo.querySelector("#produto-dado-ean13").hidden =
            !produto.ean13;

        // PESO
        conteudo.querySelector("#produto-peso").textContent =
            produto.peso ?? "—";

        conteudo.querySelector("#produto-dado-peso").hidden =
            produto.peso === null ||
            produto.peso === undefined ||
            produto.peso === "" ||
            Number(produto.peso) === 0;

        // OBSERVAÇÕES
        const campoObservacoes = conteudo.querySelector("#produto-observacoes");
        const blocoObservacoes = conteudo.querySelector("#produto-dado-observacoes");

        campoObservacoes.textContent = produto.opcoes || "";

        blocoObservacoes.hidden =
            !produto.opcoes || !produto.opcoes.trim();

        // BANDEIRAS
        const containerBandeiras = conteudo.querySelector("#produto-bandeiras");

        containerBandeiras.innerHTML = "";

        if (produto.paises) {

            const paises = produto.paises
                .split("-")
                .map(pais => pais.trim().toUpperCase())
                .filter(Boolean);

            paises.forEach(pais => {

                const bandeira = document.createElement("img");

                bandeira.src = `/assets/flags/${pais}.png`;
                bandeira.alt = pais;
                bandeira.title = pais;

                containerBandeiras.appendChild(bandeira);
            });
        }

        // APLICAÇÕES E CONVERSÕES
        carregarAplicacoesProduto(produto.id);
        carregarConversoesProduto(produto.id);
    }

    // =========================================
    // AUTOCOMPLETE DE PRODUTOS
    // =========================================

    campoPesquisa.addEventListener("input", () => {

        clearTimeout(tempoPesquisa);

        const termo = campoPesquisa.value.trim();

        listaSugestoes.innerHTML = "";
        listaSugestoes.hidden = true;

        if (termo.length < 2) return;

        tempoPesquisa = setTimeout(async () => {

            try {

                const resposta = await fetch(
                    `/api/produtos/referencias?q=${encodeURIComponent(termo)}`
                );

                if (!resposta.ok) {

                    const erro = await resposta.text();

                    console.error("Status da resposta:", resposta.status);
                    console.error("Resposta do servidor:", erro);

                    throw new Error("Erro ao buscar dados do produto.");
                }

                const referencias = await resposta.json();

                listaSugestoes.innerHTML = "";

                if (!referencias.length) {
                    listaSugestoes.hidden = true;
                    return;
                }

                referencias.forEach(item => {

                    const opcao = document.createElement("div");

                    opcao.className = "sugestao-produto";
                    opcao.textContent = item.referencia;

                    opcao.addEventListener("click", async () => {

                        campoPesquisa.value = item.referencia;
                        listaSugestoes.hidden = true;

                        try {

                            const resposta = await fetch(
                                `/api/produtos/item/${item.id}`
                            );

                            if (!resposta.ok) {

                                const erro = await resposta.text();

                                console.error("Status da rota do item:", resposta.status);
                                console.error("Resposta da rota do item:", erro);

                                throw new Error("Erro ao buscar dados do produto.");
                            }

                            const produto = await resposta.json();

                            preencherDadosProduto(produto);

                        } catch (erro) {
                            console.error("Erro ao carregar produto:", erro);
                        }
                    });

                    listaSugestoes.appendChild(opcao);
                });

                listaSugestoes.hidden = false;

            } catch (erro) {
                console.error("Erro no autocomplete:", erro);
            }

        }, 300);
    });

    // =========================================
    // MODAL DE CADASTRO DE PRODUTO
    // =========================================

    const modal = conteudo.querySelector("#modal-cadastro-produto");

    const botaoCadastroProduto = conteudo.querySelector(
        "#botao-cadastro-produto"
    );

    const botaoFecharModal = conteudo.querySelector(
        "#botao-fechar-modal-cadastro-produto"
    );

    const botaoCancelarModal = conteudo.querySelector(
        "#cancelar-modal"
    );

    // ABRIR MODAL
    function abrirModalCadastroProduto() {

        if (!modal) return;

        modal.classList.remove("fechando");
        modal.classList.add("aberto", "unfolding-embalagem");
        modal.setAttribute("aria-hidden", "false");

        window.WIMA?.atualizarIcones(modal);
    }

    // FECHAR MODAL
    function fecharModalCadastroProduto() {

        if (!modal || !modal.classList.contains("aberto")) return;

        modal.classList.add("fechando");

        modal.addEventListener("animationend", function finalizar(event) {

            if (event.target !== modal) return;

            modal.classList.remove(
                "aberto",
                "unfolding-embalagem",
                "fechando"
            );

            modal.setAttribute("aria-hidden", "true");

        }, { once: true });
    }

    // BOTÃO DE NOVO CADASTRO
    botaoCadastroProduto?.addEventListener(
        "click",
        abrirModalCadastroProduto
    );

    // BOTÃO DE EDIÇÃO
    botaoEditarProduto?.addEventListener("click", () => {

        const produto = window.produtoSelecionadoEdicao;

        if (!produto) return;

        abrirModalCadastroProduto();

        conteudo.querySelector("#referencia").value =
            produto.referencia || "";
    });

    // BOTÕES DE FECHAMENTO
    botaoFecharModal?.addEventListener(
        "click",
        fecharModalCadastroProduto
    );

    botaoCancelarModal?.addEventListener(
        "click",
        fecharModalCadastroProduto
    );

    // =========================================
    // DADOS TEMPORÁRIOS DO CADASTRO
    // =========================================

    window.cadastroProdutoDados = {
        aplicacoes: [],
        conversoes: []
    };

    const corpoAplicacoes = conteudo.querySelector(
        "#corpo-aplicacoes-cadastro"
    );

    const corpoConversoes = conteudo.querySelector(
        "#corpo-conversoes-cadastro"
    );

    // =========================================
    // RENDERIZAR APLICAÇÕES DO CADASTRO
    // =========================================

    function renderizarAplicacoesCadastro() {

        corpoAplicacoes.innerHTML = "";

        if (window.cadastroProdutoDados.aplicacoes.length === 0) {

            corpoAplicacoes.innerHTML = `
                <tr>
                    <td colspan="6" class="tabela-vazia">
                        Nenhuma aplicação adicionada
                    </td>
                </tr>
            `;

            return;
        }

        window.cadastroProdutoDados.aplicacoes.forEach((aplicacao, index) => {

            const tr = document.createElement("tr");

            const tdAcao = document.createElement("td");
            const botaoRemover = document.createElement("button");

            botaoRemover.type = "button";
            botaoRemover.innerHTML = '<i data-feather="edit-2"></i>';
            botaoRemover.title = "Editar aplicação";
            botaoRemover.className = "botao-remover-cadastro";
            botaoRemover.dataset.index = index;

            tdAcao.appendChild(botaoRemover);
            tr.appendChild(tdAcao);

            [
                aplicacao.montadora,
                aplicacao.descricao,
                aplicacao.motor,
                aplicacao.ano,
                aplicacao.pais
            ].forEach(valor => {

                const td = document.createElement("td");
                td.textContent = valor;

                tr.appendChild(td);
            });

            corpoAplicacoes.appendChild(tr);
        });

        window.WIMA?.atualizarIcones(corpoAplicacoes);
    }

    // =========================================
    // ADICIONAR APLICAÇÃO
    // =========================================

    conteudo.querySelector("#botao-adicionar-aplicacao")
        ?.addEventListener("click", () => {

            const montadora = conteudo.querySelector("#cadastro-aplicacao-montadora");
            const descricao = conteudo.querySelector("#cadastro-aplicacao-descricao");
            const ano = conteudo.querySelector("#cadastro-aplicacao-ano");
            const motor = conteudo.querySelector("#cadastro-aplicacao-motor");
            const pais = conteudo.querySelector("#cadastro-aplicacao-pais");

            if (
                !montadora.value.trim() ||
                !descricao.value.trim() ||
                !ano.value.trim() ||
                !motor.value.trim() ||
                !pais.value.trim()
            ) {
                alert("Preencha todos os campos da aplicação.");
                return;
            }

            window.cadastroProdutoDados.aplicacoes.push({
                montadora: montadora.value.trim(),
                descricao: descricao.value.trim(),
                ano: ano.value.trim(),
                motor: motor.value.trim(),
                pais: pais.value.trim()
            });

            renderizarAplicacoesCadastro();

            montadora.value = "";
            descricao.value = "";
            ano.value = "";
            motor.value = "";
            pais.value = "";
        });

    // =========================================
    // REMOVER / RECUPERAR APLICAÇÃO
    // =========================================

    corpoAplicacoes.addEventListener("click", event => {

        const botao = event.target.closest(".botao-remover-cadastro");

        if (!botao) return;

        const index = Number(botao.dataset.index);

        const aplicacao = window.cadastroProdutoDados.aplicacoes[index];

        if (!aplicacao) return;

        conteudo.querySelector("#cadastro-aplicacao-montadora").value =
            aplicacao.montadora;

        conteudo.querySelector("#cadastro-aplicacao-descricao").value =
            aplicacao.descricao;

        conteudo.querySelector("#cadastro-aplicacao-motor").value =
            aplicacao.motor;

        conteudo.querySelector("#cadastro-aplicacao-ano").value =
            aplicacao.ano;

        conteudo.querySelector("#cadastro-aplicacao-pais").value =
            aplicacao.pais;

        window.cadastroProdutoDados.aplicacoes.splice(index, 1);

        renderizarAplicacoesCadastro();
    });

    // =========================================
    // RENDERIZAR CONVERSÕES DO CADASTRO
    // =========================================

    function renderizarConversoesCadastro() {

        corpoConversoes.innerHTML = "";

        if (window.cadastroProdutoDados.conversoes.length === 0) {

            corpoConversoes.innerHTML = `
                <tr>
                    <td colspan="3" class="tabela-vazia">
                        Nenhuma conversão adicionada
                    </td>
                </tr>
            `;

            return;
        }

        window.cadastroProdutoDados.conversoes.forEach((conversao, index) => {

            const tr = document.createElement("tr");

            const tdAcao = document.createElement("td");
            const botaoRemover = document.createElement("button");

            botaoRemover.type = "button";
            botaoRemover.className = "botao-remover-cadastro";
            botaoRemover.dataset.index = index;
            botaoRemover.innerHTML = '<i data-feather="edit-2"></i>';

            tdAcao.appendChild(botaoRemover);
            tr.appendChild(tdAcao);

            [conversao.conversao, conversao.codigo].forEach(valor => {

                const td = document.createElement("td");
                td.textContent = valor;

                tr.appendChild(td);
            });

            corpoConversoes.appendChild(tr);
        });

        window.WIMA?.atualizarIcones(corpoConversoes);
    }

    // =========================================
    // ADICIONAR CONVERSÃO
    // =========================================

    conteudo.querySelector("#botao-adicionar-conversao")
        ?.addEventListener("click", () => {

            const conversao = conteudo.querySelector("#cadastro-conversao");
            const codigo = conteudo.querySelector("#cadastro-conversao-codigo");

            if (!conversao.value.trim() || !codigo.value.trim()) {
                alert("Preencha a conversão e o código.");
                return;
            }

            window.cadastroProdutoDados.conversoes.push({
                conversao: conversao.value.trim(),
                codigo: codigo.value.trim()
            });

            renderizarConversoesCadastro();

            conversao.value = "";
            codigo.value = "";
        });

    // =========================================
    // REMOVER / RECUPERAR CONVERSÃO
    // =========================================

    corpoConversoes.addEventListener("click", event => {

        const botao = event.target.closest(".botao-remover-cadastro");

        if (!botao) return;

        const index = Number(botao.dataset.index);

        const conversao = window.cadastroProdutoDados.conversoes[index];

        if (!conversao) return;

        conteudo.querySelector("#cadastro-conversao").value =
            conversao.conversao;

        conteudo.querySelector("#cadastro-conversao-codigo").value =
            conversao.codigo;

        window.cadastroProdutoDados.conversoes.splice(index, 1);

        renderizarConversoesCadastro();
    });

    // =========================================
    // FINALIZAÇÃO DA INICIALIZAÇÃO
    // =========================================

    window.WIMA?.atualizarIcones(conteudo);

}