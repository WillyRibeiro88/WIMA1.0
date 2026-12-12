
def pode_gerenciar_usuario(operador, acao, usuario_alvo=None,
                           novo_privilegio=None):

    if not operador:
        return False

    privilegio = operador.get("privilegio")

    # MASTER: acesso total ao gerenciamento de usuários
    if privilegio == "master":
        return True

    # ADMIN: pode gerenciar somente usuários comuns
    if privilegio == "admin":

        if acao == "criar":
            return novo_privilegio == "usuario"

            
        if acao == "editar":
            return (
                usuario_alvo is not None
                and usuario_alvo.get("privilegio") == "usuario"
                and novo_privilegio == "usuario"
            )

        if acao in ("bloquear", "desbloquear", "excluir"):
            return (
                usuario_alvo is not None
                and usuario_alvo.get("privilegio") == "usuario"
            )


            return False

    # USUÁRIO COMUM: não pode gerenciar contas
    return False