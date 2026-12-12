import bcrypt
from database.db_connection import conectar

def criar_master(usuario, senha):
    conexao = conectar()

    if not conexao:
        return False, "Erro ao conectar ao banco."

    cursor = conexao.cursor()

    try:
        cursor.execute(
            "SELECT COUNT(*) FROM usuarios WHERE privilegio = 'master'"
        )

        if cursor.fetchone()[0] > 0:
            return False, "Já existe um usuário Master cadastrado."

        senha_hash = bcrypt.hashpw(
            senha.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        cursor.execute(
            """
            INSERT INTO usuarios (usuario, senha_hash, privilegio)
            VALUES (%s, %s, 'master')
            """,
            (usuario, senha_hash)
        )

        conexao.commit()

        return True, "Usuário Master criado com sucesso!"

    except Exception as erro:
        conexao.rollback()
        return False, f"Erro ao criar Master: {erro}"

    finally:
        cursor.close()
        conexao.close()