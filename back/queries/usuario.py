from back.secure.permission import pode_gerenciar_usuario
import bcrypt
from back.database.db_connection import conectar

def buscar_usuario_por_id(usuario_id):
    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT id, usuario, privilegio, ativo, criado_em
            FROM usuarios
            WHERE id = %s
            """,
            (usuario_id,)
        )

        return cursor.fetchone()

    finally:
        cursor.close()
        conexao.close()

def listar_usuarios(operador):

    if not operador:
        return None

    privilegio = operador.get("privilegio")

    if privilegio == "master":
        filtro = ""
        parametros = ()

    elif privilegio == "admin":
        filtro = "WHERE privilegio = 'usuario'"
        parametros = ()

    else:
        return None

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            f"""
            SELECT
                id,
                usuario,
                privilegio,
                ativo,
                DATE_FORMAT(criado_em, '%d/%m/%Y %H:%i') AS criado_em
            FROM usuarios
            {filtro}
            ORDER BY id
            """,
            parametros
        )

        return cursor.fetchall()

    finally:
        cursor.close()
        conexao.close()

def criar_usuario(
    operador,
    usuario,
    senha,
    privilegio="usuario",
    ativo=True
    ):

    # Verificar privilégio permitido
    if privilegio not in ("admin", "usuario"):
        return False, "Privilégio inválido."

    # Verificar permissões do operador
    if not pode_gerenciar_usuario(
        operador,
        "criar",
        novo_privilegio=privilegio
    ):
        return False, "Você não tem permissão para criar este usuário."

    # Validar dados
    if not isinstance(usuario, str) or not usuario.strip():
        return False, "Informe um nome de usuário."

    if len(usuario.strip()) > 50:
        return False, "O nome de usuário deve ter no máximo 50 caracteres."

    if not isinstance(senha, str) or not senha:
        return False, "Usuário e senha são obrigatórios."

    if len(senha) < 8:
        return False, "A senha deve ter pelo menos 8 caracteres."

    if not isinstance(ativo, bool):
        return False, "Status da conta inválido."

    usuario = usuario.strip()

    # Gerar hash da senha
    senha_hash = bcrypt.hashpw(
        senha.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    conexao = conectar()

    if not conexao:
        return False, "Erro ao conectar ao banco."

    cursor = conexao.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO usuarios
                (usuario, senha_hash, privilegio, ativo)
            VALUES
                (%s, %s, %s, %s)
            """,
            (usuario, senha_hash, privilegio, ativo)
        )

        conexao.commit()

        return True, "Usuário criado com sucesso!"

    except Exception as erro:

        conexao.rollback()

        if "1062" in str(erro):
            return False, "Este nome de usuário já está cadastrado."

        print("Erro ao criar usuário:", erro)

        return False, "Erro interno ao criar usuário."

    finally:
        cursor.close()
        conexao.close()

def editar_usuario(
    operador,
    usuario_id,
    novo_nome=None,
    nova_senha=None,
    novo_privilegio=None,
    ativo=None
):

    usuario_alvo = buscar_usuario_por_id(usuario_id)

    if not usuario_alvo:
        return False, "Usuário não encontrado."

    # Determinar privilégio final
    privilegio_final = (
        novo_privilegio
        if novo_privilegio is not None
        else usuario_alvo["privilegio"]
    )

    # Verificar permissões
    if not pode_gerenciar_usuario(
        operador,
        "editar",
        usuario_alvo=usuario_alvo,
        novo_privilegio=privilegio_final
    ):
        return False, "Você não tem permissão para editar este usuário."

    # Validar nome
    if novo_nome is not None:

        if not isinstance(novo_nome, str) or not novo_nome.strip():
            return False, "O nome de usuário não pode ficar vazio."

        novo_nome = novo_nome.strip()

        if len(novo_nome) > 50:
            return False, "O nome deve ter no máximo 50 caracteres."

    # Validar senha
    if nova_senha is not None:

        if not isinstance(nova_senha, str) or len(nova_senha) < 8:
            return False, "A senha deve ter pelo menos 8 caracteres."

    # Validar privilégio
    if novo_privilegio is not None:

        if novo_privilegio not in ("master", "admin", "usuario"):
            return False, "Privilégio inválido."

    # Validar status
    if ativo is not None and not isinstance(ativo, bool):
        return False, "Status da conta inválido."

    # Preparar alterações
    alteracoes = []
    parametros = []

    if novo_nome is not None:
        alteracoes.append("usuario = %s")
        parametros.append(novo_nome)

    if nova_senha is not None:

        senha_hash = bcrypt.hashpw(
            nova_senha.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        alteracoes.append("senha_hash = %s")
        parametros.append(senha_hash)

    if novo_privilegio is not None:
        alteracoes.append("privilegio = %s")
        parametros.append(novo_privilegio)

    if ativo is not None:
        alteracoes.append("ativo = %s")
        parametros.append(ativo)

    if not alteracoes:
        return False, "Nenhuma alteração informada."

    parametros.append(usuario_id)

    conexao = conectar()

    if not conexao:
        return False, "Erro ao conectar ao banco."

    cursor = conexao.cursor()

    try:

        cursor.execute(
            f"""
            UPDATE usuarios
            SET {", ".join(alteracoes)}
            WHERE id = %s
            """,
            tuple(parametros)
        )

        conexao.commit()

        return True, "Usuário atualizado com sucesso!"

    except Exception as erro:

        conexao.rollback()

        if "1062" in str(erro):
            return False, "Este nome de usuário já está em uso."

        print("Erro ao editar usuário:", erro)

        return False, "Erro interno ao editar usuário."

    finally:
        cursor.close()
        conexao.close()

def alterar_status_usuario(operador, usuario_id, ativo):

    usuario_alvo = buscar_usuario_por_id(usuario_id)

    if not usuario_alvo:
        return False, "Usuário não encontrado."

    acao = "desbloquear" if ativo else "bloquear"

    if not pode_gerenciar_usuario(
        operador,
        acao,
        usuario_alvo=usuario_alvo
    ):
        return False, "Você não tem permissão para realizar esta ação."

    if usuario_alvo["ativo"] == ativo:
        return False, "A conta já está nesse estado."

    conexao = conectar()

    if not conexao:
        return False, "Erro ao conectar ao banco."

    cursor = conexao.cursor()

    try:
        cursor.execute(
            """
            UPDATE usuarios
            SET ativo = %s
            WHERE id = %s
            """,
            (ativo, usuario_id)
        )

        conexao.commit()

        mensagem = "Usuário desbloqueado com sucesso!" if ativo else "Usuário bloqueado com sucesso!"

        return True, mensagem

    except Exception as erro:
        conexao.rollback()
        return False, f"Erro ao alterar status: {erro}"

    finally:
        cursor.close()
        conexao.close()

def excluir_usuario(operador, usuario_id):

    usuario_alvo = buscar_usuario_por_id(usuario_id)

    if not usuario_alvo:
        return False, "Usuário não encontrado."

    # Verificar permissões
    if not pode_gerenciar_usuario(
        operador,
        "excluir",
        usuario_alvo=usuario_alvo
    ):
        return False, "Você não tem permissão para excluir este usuário."

    conexao = conectar()

    if not conexao:
        return False, "Erro ao conectar ao banco."

    cursor = conexao.cursor()

    try:

        cursor.execute(
            """
            DELETE FROM usuarios
            WHERE id = %s
            """,
            (usuario_id,)
        )

        if cursor.rowcount == 0:
            conexao.rollback()
            return False, "Usuário não encontrado."

        conexao.commit()

        return True, "Usuário excluído com sucesso!"

    except Exception as erro:

        conexao.rollback()

        print("Erro ao excluir usuário:", erro)

        return False, "Erro interno ao excluir usuário."

    finally:
        cursor.close()
        conexao.close()