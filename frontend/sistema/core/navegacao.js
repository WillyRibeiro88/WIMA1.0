
"use strict";

const conteudo = document.getElementById("conteudo-principal");
const botoesMenu = document.querySelectorAll(".navbar__link");

const telas = {
    inicio: `
        <section class="pagina-simples">
            <h1>Bem-vindo ao WIMA</h1>
            <p>Selecione uma opção no menu lateral.</p>
        </section>
    `,
    pedidos: `
        <section class="pagina-simples">
            <h1>Pedidos</h1>
            <p>Área de gerenciamento de pedidos.</p>
        </section>
    `,
    aplicacoes: `
        <section class="pagina-simples">
            <h1>Aplicações</h1>
            <p>Área de aplicações.</p>
        </section>
    `,
    acompanhamento: `
        <section class="pagina-simples">
            <h1>Acompanhamento</h1>
            <p>Área de acompanhamento da produção.</p>
        </section>
    `
};

async function carregarTela(nome) {
    if (!conteudo) return;

    const telasExternas = {
        cadastro: {
            html: "/sistema/telas/produto/produto.html",
            js: "/sistema/telas/produto/produto.js"
        },
        embalagens: {
            html: "/sistema/telas/embalagem/embalagens.html",
            js: "/sistema/telas/embalagem/embalagens.js"
        }
    };

    try {
        if (telasExternas[nome]) {
            const tela = telasExternas[nome];

            const resposta = await fetch(tela.html);

            if (!resposta.ok) {
                throw new Error(`Erro HTTP ${resposta.status}`);
            }

            conteudo.innerHTML = await resposta.text();

            const modulo = await import(tela.js);

            modulo.inicializar?.(conteudo);

        } else if (telas[nome]) {
            conteudo.innerHTML = telas[nome];
        } else {
            return;
        }

        botoesMenu.forEach(botao => {
            const ativo = botao.dataset.tela === nome;

            botao.setAttribute("aria-current", ativo ? "page" : "false");

            botao.closest(".navbar__item")
                ?.classList.toggle("ativo", ativo);
        });

        window.WIMA?.atualizarIcones();

    } catch (erro) {
        console.error("Erro ao carregar tela:", erro);

        conteudo.innerHTML =
            '<p class="mensagem-erro">Não foi possível carregar esta tela.</p>';
    }
}

// Disponibiliza a navegação globalmente
window.carregarTelaWIMA = carregarTela;

// Eventos do menu
botoesMenu.forEach(botao => {
    botao.addEventListener("click", () => {
        carregarTela(botao.dataset.tela);
    });
});

// TEMA CLARO / ESCURO
const botaoTema = document.getElementById("alternar-tema");

function atualizarBotaoTema() {
    if (!botaoTema) return;

    const escuro = document.body.classList.contains("tema-escuro");

    botaoTema.innerHTML = escuro
        ? '<i data-feather="sun"></i>'
        : '<i data-feather="moon"></i>';

    botaoTema.setAttribute(
        "aria-label",
        escuro ? "Ativar modo claro" : "Ativar modo escuro"
    );

    botaoTema.setAttribute("aria-pressed", String(escuro));

    botaoTema.title = escuro
        ? "Ativar modo claro"
        : "Ativar modo escuro";

    window.WIMA?.atualizarIcones();
}

document.body.classList.toggle(
    "tema-escuro",
    localStorage.getItem("wima-tema") === "escuro"
);

atualizarBotaoTema();

botaoTema?.addEventListener("click", () => {
    document.body.classList.toggle("tema-escuro");

    const escuro = document.body.classList.contains("tema-escuro");

    localStorage.setItem("wima-tema", escuro ? "escuro" : "claro");

    atualizarBotaoTema();
});

// Inicialização
window.WIMA?.atualizarIcones();
carregarTela("inicio");
