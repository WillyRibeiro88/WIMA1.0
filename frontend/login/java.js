
const body = document.body;

// Alternância entre os painéis
document.querySelector("#manager").addEventListener("click", () => {
    body.classList.add("manager-mode");
});

document.querySelector("#user").addEventListener("click", () => {
    body.classList.remove("manager-mode");
});


// Função de autenticação
async function realizarLogin(form, tipoAcesso) {

    const usuario = form.querySelector(
        'input[name="usuario"]'
    ).value;

    const senha = form.querySelector(
        'input[name="senha"]'
    ).value;

    const botao = form.querySelector('button[type="submit"]');

    botao.disabled = true;

    try {

        const resposta = await fetch("/login", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                usuario: usuario,
                senha: senha,
                tipo_acesso: tipoAcesso
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível realizar o login.");
            return;
        }

        window.location.href = dados.redirect;

    } catch (erro) {

        alert("Não foi possível conectar ao servidor WIMA.");

        console.error(erro);

    } finally {

        botao.disabled = false;

    }
}

// Login de usuário
document.querySelector("#login-user-form").addEventListener(
    "submit",
    event => {
        event.preventDefault();

        realizarLogin(event.currentTarget, "usuario");
    }
);

// Login de gestor
document.querySelector("#login-manager-form").addEventListener(
    "submit",
    event => {
        event.preventDefault();

        realizarLogin(event.currentTarget, "gestor");
    }
);
