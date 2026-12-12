
from flask import request, jsonify, session, Blueprint
from back.secure.auth import autenticar
from back.queries.usuario import buscar_usuario_por_id

autenticacao_bp = Blueprint("autenticacao", __name__)

@autenticacao_bp.route("/login", methods=["POST"])
def login():
    dados = request.get_json(silent=True) or {}

    usuario = dados.get("usuario", "")
    senha = dados.get("senha", "")
    tipo_acesso = dados.get("tipo_acesso", "")

    if not isinstance(usuario, str) or not isinstance(senha, str):
        return jsonify({
            "mensagem": "Dados inválidos."
        }), 400

    if tipo_acesso not in ("usuario", "gestor"):
        return jsonify({
            "mensagem": "Tipo de acesso inválido."
        }), 400

    usuario_autenticado = autenticar(usuario, senha)

    if not usuario_autenticado:
        return jsonify({
            "mensagem": "Usuário ou senha incorretos."
        }), 401

    privilegio = usuario_autenticado["privilegio"]

    if tipo_acesso == "gestor":
        if privilegio not in ("admin", "master"):
            return jsonify({
                "mensagem": "Você não tem permissão para acessar a área do gestor."
            }), 403

        destino = "/gestor"
    else:
        destino = "/sistema"

    session.clear()
    session["usuario_id"] = usuario_autenticado["id"]

    return jsonify({
        "mensagem": "Login realizado com sucesso!",
        "redirect": destino
    })

@autenticacao_bp.route("/api/sessao", methods=["GET"])
def api_sessao():
    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "mensagem": "Faça login primeiro."
        }), 401

    usuario = buscar_usuario_por_id(usuario_id)

    if not usuario or not usuario["ativo"]:
        session.clear()

        return jsonify({
            "mensagem": "Sessão inválida ou conta bloqueada."
        }), 401

    return jsonify({
        "id": usuario["id"],
        "usuario": usuario["usuario"],
        "privilegio": usuario["privilegio"]
    })
