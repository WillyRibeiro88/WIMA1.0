import bcrypt

from back.database.db_connection import conectar
from functools import wraps
from flask import session, jsonify
from back.queries.usuario import buscar_usuario_por_id


def autenticar(usuario, senha):
    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT id, usuario, senha_hash, privilegio
            FROM usuarios
            WHERE usuario = %s AND ativo = TRUE
            """,
            (usuario,)
        )

        dados = cursor.fetchone()

        if not dados:
            return None

        senha_valida = bcrypt.checkpw(
            senha.encode("utf-8"),
            dados["senha_hash"].encode("utf-8")
        )

        if senha_valida:
            return {
                "id": dados["id"],
                "usuario": dados["usuario"],
                "privilegio": dados["privilegio"]
            }

        return None

    finally:
        cursor.close()
        conexao.close()

def requer_sessao(funcao):

    @wraps(funcao)
    def decorador(*args, **kwargs):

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

        return funcao(*args, **kwargs)

    return decorador