from flask import Blueprint, app, jsonify, request, session
from back.secure.auth import requer_sessao

produto_bp = Blueprint("produto", __name__)

from back.queries.produto import (
    buscar_veiculos_por_referencia,
    buscar_conversao_por_referencia,
    salvar_aplicacoes_conversoes,
    buscar_referencias,
    buscar_dados_item
)

# ==========================================
# BUSCAR REFERÊNCIAS PARA AUTOCOMPLETE
@produto_bp.route("/api/produtos/referencias", methods=["GET"])
@requer_sessao
def rota_buscar_referencias():

    termo = request.args.get("q", "").strip()

    if len(termo) < 2:
        return jsonify([])

    referencias = buscar_referencias(termo)

    return jsonify(referencias), 200

# ==========================================
# BUSCAR DADOS DO ITEM
@produto_bp.route("/api/produtos/item/<int:id_item>", methods=["GET"])
@requer_sessao
def rota_buscar_dados_item(id_item):

    try:
        dados = buscar_dados_item(id_item)

        if dados is None:
            return jsonify({
                "erro": "Item não encontrado."
            }), 404

        return jsonify(dados), 200

    except Exception as erro:
        print("Erro na rota de busca do item:", erro)

        return jsonify({
            "erro": "Erro ao carregar os dados do item."
        }), 500

# ==========================================
# API - BUSCAR VEÍCULOS POR REFERÊNCIA
@produto_bp.route("/api/aplicacoes/referencia/<int:id_referencia>/veiculos", methods=["GET"])
@requer_sessao
def api_veiculos_por_referencia(id_referencia):
    veiculos = buscar_veiculos_por_referencia(id_referencia)

    if veiculos is None:
        return jsonify({
            "mensagem": "Erro ao consultar veículos da referência."
        }), 500

    return jsonify(veiculos)

# ==========================================
# API - BUSCAR CONVERSOES POR REFERÊNCIA
@produto_bp.route("/api/conversoes/referencia/<int:id_referencia>/conversoes", methods=["GET"])
@requer_sessao
def api_conversoes_por_referencia(id_referencia):
    conversoes = buscar_conversao_por_referencia(id_referencia)

    if conversoes is None:
        return jsonify({
            "mensagem": "Erro ao consultar conversões da referência."
        }), 500

    return jsonify(conversoes)

# ==========================================
# API - SALVAR APLICAÇÕES E CONVERSÕES
@produto_bp.route("/api/aplicacoes-conversoes/salvar", methods=["POST"])
@requer_sessao
def api_salvar_aplicacoes_conversoes():
    dados = request.get_json(silent=True) or {}

    id_referencia = dados.get("id_referencia")
    aplicacoes = dados.get("aplicacoes")
    conversoes = dados.get("conversoes")

    if (
        not isinstance(id_referencia, int)
        or isinstance(id_referencia, bool)
        or id_referencia <= 0
        or not isinstance(aplicacoes, list)
        or not isinstance(conversoes, list)
    ):
        return jsonify({
            "mensagem": "Dados inválidos."
        }), 400

    if any(
        not isinstance(valor, int) or isinstance(valor, bool) or valor <= 0
        for valor in aplicacoes + conversoes
    ):
        return jsonify({
            "mensagem": "IDs inválidos."
        }), 400

    sucesso, mensagem = salvar_aplicacoes_conversoes(
        id_referencia,
        aplicacoes,
        conversoes
    )

    if not sucesso:
        return jsonify({
            "mensagem": mensagem
        }), 400

    return jsonify({
        "mensagem": mensagem
    }), 200

