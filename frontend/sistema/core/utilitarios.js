/*
 * WIMA - funções compartilhadas da interface.
 * Não contém navegação nem regras específicas de uma tela.
 */
(() => {
    "use strict";

    window.WIMA = window.WIMA || {};

    window.WIMA.escaparHTML = function (valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caractere]);
    };

    window.WIMA.formatarDimensoes = function (comp, larg, alt) {
        if (comp == null || larg == null || alt == null) return "—";
        const formatar = valor => Number(valor).toLocaleString("pt-BR", {
            maximumFractionDigits: 3
        });
        return `${formatar(comp)} × ${formatar(larg)} × ${formatar(alt)} mm`;
    };

   window.WIMA.atualizarIcones = function (raiz = document) {
        if (!window.feather) return;

        window.feather.replace({
            "stroke-width": 2
        });
    };
})();
