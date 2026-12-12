
from flask import Flask
from waitress import serve

from back.config.config import SECRET_KEY

from back.routes.r_paginas import paginas_bp
from back.routes.r_autenticacao import autenticacao_bp
from back.routes.r_usuario import usuario_bp
from back.routes.r_produto import produto_bp
from back.routes.r_embalagem import embalagem_bp
from back.routes.r_pedido import pedido_bp


def criar_app():
    app = Flask(__name__)

    # Configurações
    app.config["SECRET_KEY"] = SECRET_KEY
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_SECURE"] = False

    # Registro das rotas
    app.register_blueprint(paginas_bp)
    app.register_blueprint(autenticacao_bp)
    app.register_blueprint(usuario_bp)
    app.register_blueprint(produto_bp)
    app.register_blueprint(embalagem_bp)
    app.register_blueprint(pedido_bp)

    return app


app = criar_app()


if __name__ == "__main__":
    print("WIMA iniciado em http://127.0.0.1:5000")
    serve(app, host="127.0.0.1", port=5000)