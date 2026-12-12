from flask import Blueprint, jsonify, request
from back.secure.auth import requer_sessao

embalagem_bp = Blueprint("embalagem", __name__)

from back.queries.embalagem import (
    listar_embalagens,
    listar_pendencias_embalagens,
    buscar_DUN14,
    salvar_embalagem_unitaria,
    salvar_embalagem_coletiva
)

# ==========================================
# API - LISTAR EMBALAGENS
@embalagem_bp.route("/api/embalagens", methods=["GET"])
@requer_sessao
def api_listar_embalagens():
    pesquisa = request.args.get("pesquisa", "").strip()

    embalagens = listar_embalagens(pesquisa)

    if embalagens is None:
        return jsonify({
            "mensagem": "Erro ao consultar embalagens."
        }), 500

    return jsonify(embalagens)

# ==========================================
# API - LISTAR PENDÊNCIAS DE EMBALAGENS
@embalagem_bp.route("/api/embalagens/pendencias", methods=["GET"])
@requer_sessao
def api_listar_pendencias_embalagens():
    registros = listar_pendencias_embalagens()

    if registros is None:
        return jsonify({
            "mensagem": "Erro ao consultar pendências."
        }), 500

    return jsonify(registros)

@embalagem_bp.route("/api/item/<int:id_item>", methods=["GET"])
@requer_sessao
def api_buscar_dun14(id_item):
    
    dados = buscar_DUN14(id_item)

    if dados is None:
        return jsonify({
            "mensagem": "Erro ao consultar dados do pedido."
        }), 500

    return jsonify(dados)

# ==========================================
# API - SALVAR EMBALAGEM UNITÁRIA
@embalagem_bp.route("/api/embalagens/unitaria/<int:id_embalagem>", methods=["PUT"])
@requer_sessao
def api_salvar_embalagem_unitaria(id_embalagem):
    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({
            "mensagem": "Dados inválidos."
        }), 400

    comp = dados.get("comp")
    larg = dados.get("larg")
    alt = dados.get("alt")
    modelo = dados.get("modelo", "")

    try:
        comp = float(comp)
        larg = float(larg)
        alt = float(alt)
    except (TypeError, ValueError):
        return jsonify({
            "mensagem": "Dimensões inválidas."
        }), 400

    if not isinstance(modelo, str) or len(modelo) > 16:
        return jsonify({
            "mensagem": "Modelo inválido."
        }), 400

    sucesso = salvar_embalagem_unitaria(
        id_embalagem,
        comp,
        larg,
        alt,
        modelo
    )

    if not sucesso:
        return jsonify({
            "mensagem": "Não foi possível salvar a embalagem unitária."
        }), 400

    return jsonify({
        "mensagem": "Embalagem unitária salva com sucesso!"
    }), 200

# ==========================================
# API - SALVAR EMBALAGEM COLETIVA
@embalagem_bp.route("/api/embalagens/coletiva/<int:id_embalagem>", methods=["PUT"])
@requer_sessao
def api_salvar_embalagem_coletiva(id_embalagem):
    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({"mensagem": "Dados inválidos."}), 400

    id_pedido = dados.get("id_pedido")
    comp = dados.get("comp")
    larg = dados.get("larg")
    alt = dados.get("alt")
    selecionada = dados.get("selecionada")

    try:
        comp = float(comp)
        larg = float(larg)
        alt = float(alt)
    except (TypeError, ValueError):
        return jsonify({"mensagem": "Dimensões inválidas."}), 400

    # Se informou pedido, valida também a seleção
    if id_pedido is not None:
        try:
            id_pedido = int(id_pedido)
        except (TypeError, ValueError):
            return jsonify({"mensagem": "Pedido inválido."}), 400

        if id_pedido <= 0:
            return jsonify({"mensagem": "Pedido inválido."}), 400

        if not isinstance(selecionada, bool):
            return jsonify({"mensagem": "Estado da seleção inválido."}), 400

    else:
        # Sem pedido, não altera a seleção
        selecionada = None

    sucesso = salvar_embalagem_coletiva(
        id_embalagem,
        id_pedido,
        comp,
        larg,
        alt,
        selecionada
    )

    if not sucesso:
        return jsonify({
            "mensagem": "Não foi possível salvar a embalagem coletiva."
        }), 400

    return jsonify({
        "mensagem": "Embalagem coletiva salva com sucesso!"
    }), 200
