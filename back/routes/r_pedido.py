from flask import Blueprint, app, jsonify, request, session
from back.secure.auth import requer_sessao

pedido_bp = Blueprint("pedido", __name__)

from back.queries.pedido import (
    buscar_dados_pedido
)

# ==========================================
# API - BUSCAR DADOS DE UM PEDIDO
@pedido_bp.route("/api/pedidos/<int:id_pedido>", methods=["GET"])
@requer_sessao
def api_buscar_dados_pedido(id_pedido):

    dados = buscar_dados_pedido(id_pedido)

    if dados is None:
        return jsonify({
            "mensagem": "Erro ao consultar dados do pedido."
        }), 500

    return jsonify(dados)
