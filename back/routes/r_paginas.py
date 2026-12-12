from flask import Blueprint, jsonify, session, send_from_directory
from pathlib import Path
from back.secure.auth import requer_sessao
from back.queries.usuario import buscar_usuario_por_id

paginas_bp = Blueprint("paginas", __name__)

# Caminhos do frontend
FRONTEND_DIR = (
    Path(__file__).resolve().parent.parents[1]
    / "frontend"
)

LOGIN_DIR = FRONTEND_DIR / "login"
GESTOR_DIR = FRONTEND_DIR / "gestor"

# Arquivos CSS e JS compartilhados
@paginas_bp.route("/css/<path:arquivo>")
@requer_sessao
def arquivos_css(arquivo):
    return send_from_directory(
        FRONTEND_DIR / "css",
        arquivo
    )


@paginas_bp.route("/js/<path:arquivo>")
@requer_sessao
def arquivos_js(arquivo):
    return send_from_directory(
        FRONTEND_DIR / "js",
        arquivo
    )

@paginas_bp.route("/loginAssets/<path:arquivo>")
@requer_sessao
def arquivos_login_assets(arquivo):
    return send_from_directory(
        LOGIN_DIR / "loginAssets",
        arquivo
    )

@paginas_bp.route("/assets/<path:arquivo>")
@requer_sessao
def arquivos_assets(arquivo):
    return send_from_directory(
        FRONTEND_DIR / "assets",
        arquivo
    )


# ==========================================
# SISTEMA PRINCIPAL
@paginas_bp.route("/sistema")
@requer_sessao
def sistema():
    return send_from_directory(
        FRONTEND_DIR / "sistema",
    "sistema.html"
)

# Arquivos do sistema principal
@paginas_bp.route("/sistema/<path:arquivo>")
@requer_sessao
def arquivos_sistema(arquivo):

    return send_from_directory(
        FRONTEND_DIR / "sistema",
        arquivo
    )

@paginas_bp.route("/gestor")
@requer_sessao
def gestor():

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

    if usuario["privilegio"] not in ("admin", "master"):
        return jsonify({
            "mensagem": "Acesso não autorizado."
        }), 403

    return send_from_directory(
        GESTOR_DIR,
        "gestor.html"
    )

# Arquivos CSS e JS do gestor
@paginas_bp.route("/gestor/<path:arquivo>")
def arquivos_gestor(arquivo):

    return send_from_directory(
        GESTOR_DIR,
        arquivo
    )


@paginas_bp.route("/")
def inicio():
    return send_from_directory(LOGIN_DIR, "index.html")
print("LOGIN_DIR:", LOGIN_DIR)
print("INDEX EXISTE:", (LOGIN_DIR / "index.html").exists())


# Arquivos CSS, JS e imagens do login
@paginas_bp.route("/<path:arquivo>")
def arquivos_login(arquivo):
    return send_from_directory(LOGIN_DIR, arquivo)
