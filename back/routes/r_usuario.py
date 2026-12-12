from flask import Blueprint, app, jsonify, request, session

usuario_bp = Blueprint("usuario", __name__)

from back.queries.usuario import (
    buscar_usuario_por_id,
    listar_usuarios,
    criar_usuario,
    editar_usuario,
    excluir_usuario
)

# ==========================================
# API - LISTAR USUÁRIOS
@usuario_bp.route("/api/usuarios", methods=["GET"])
def api_listar_usuarios():

    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "mensagem": "Faça login primeiro."
        }), 401

    operador = buscar_usuario_por_id(usuario_id)

    if not operador or not operador["ativo"]:
        session.clear()

        return jsonify({
            "mensagem": "Sessão inválida ou conta bloqueada."
        }), 401

    if operador["privilegio"] not in ("admin", "master"):
        return jsonify({
            "mensagem": "Acesso não autorizado."
        }), 403

    usuarios = listar_usuarios(operador)

    if usuarios is None:
        return jsonify({
            "mensagem": "Erro ao consultar usuários."
        }), 500

    return jsonify(usuarios)

# ==========================================
# API - CADASTRAR USUÁRIO
@usuario_bp.route("/api/usuarios", methods=["POST"])
def api_cadastrar_usuario():

    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "mensagem": "Faça login primeiro."
        }), 401

    operador = buscar_usuario_por_id(usuario_id)

    if not operador or not operador["ativo"]:
        session.clear()

        return jsonify({
            "mensagem": "Sessão inválida ou conta bloqueada."
        }), 401

    if operador["privilegio"] not in ("admin", "master"):
        return jsonify({
            "mensagem": "Acesso não autorizado."
        }), 403

    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({
            "mensagem": "Dados inválidos."
        }), 400

    usuario = dados.get("usuario")
    senha = dados.get("senha")
    privilegio = dados.get("privilegio", "usuario")
    ativo = dados.get("ativo", True)

    sucesso, mensagem = criar_usuario(
        operador,
        usuario,
        senha,
        privilegio,
        ativo
    )

    if not sucesso:
        return jsonify({
            "mensagem": mensagem
        }), 400

    return jsonify({
        "mensagem": mensagem
    }), 201

# ==========================================
# API - EDITAR USUÁRIO
@usuario_bp.route("/api/usuarios/<int:usuario_id>", methods=["PUT"])
def api_editar_usuario(usuario_id):

    usuario_logado_id = session.get("usuario_id")

    if not usuario_logado_id:
        return jsonify({
            "mensagem": "Faça login primeiro."
        }), 401

    operador = buscar_usuario_por_id(usuario_logado_id)

    if not operador or not operador["ativo"]:
        session.clear()

        return jsonify({
            "mensagem": "Sessão inválida ou conta bloqueada."
        }), 401

    if operador["privilegio"] not in ("admin", "master"):
        return jsonify({
            "mensagem": "Acesso não autorizado."
        }), 403

    dados = request.get_json(silent=True)

    if not isinstance(dados, dict):
        return jsonify({
            "mensagem": "Dados inválidos."
        }), 400

    usuario = dados.get("usuario")
    nova_senha = dados.get("nova_senha")
    privilegio = dados.get("privilegio")
    ativo = dados.get("ativo")

    if not isinstance(usuario, str):
        return jsonify({
            "mensagem": "Nome de usuário inválido."
        }), 400

    if not isinstance(privilegio, str):
        return jsonify({
            "mensagem": "Privilégio inválido."
        }), 400

    if not isinstance(ativo, bool):
        return jsonify({
            "mensagem": "Status da conta inválido."
        }), 400

    if nova_senha == "":
        nova_senha = None

    if nova_senha is not None and not isinstance(nova_senha, str):
        return jsonify({
            "mensagem": "Senha inválida."
        }), 400

    sucesso, mensagem = editar_usuario(
        operador,
        usuario_id,
        novo_nome=usuario,
        nova_senha=nova_senha,
        novo_privilegio=privilegio,
        ativo=ativo
    )

    if not sucesso:
        return jsonify({
            "mensagem": mensagem
        }), 400

    return jsonify({
        "mensagem": mensagem
    }), 200

# ==========================================
# API - EXCLUIR USUÁRIO
@usuario_bp.route("/api/usuarios/<int:usuario_id>", methods=["DELETE"])
def api_excluir_usuario(usuario_id):

    usuario_logado_id = session.get("usuario_id")

    if not usuario_logado_id:
        return jsonify({
            "mensagem": "Faça login primeiro."
        }), 401

    operador = buscar_usuario_por_id(usuario_logado_id)

    if not operador or not operador["ativo"]:
        session.clear()

        return jsonify({
            "mensagem": "Sessão inválida ou conta bloqueada."
        }), 401

    if operador["privilegio"] not in ("admin", "master"):
        return jsonify({
            "mensagem": "Acesso não autorizado."
        }), 403

    sucesso, mensagem = excluir_usuario(
        operador,
        usuario_id
    )

    if not sucesso:
        return jsonify({
            "mensagem": mensagem
        }), 400

    return jsonify({
        "mensagem": mensagem
    }), 200
