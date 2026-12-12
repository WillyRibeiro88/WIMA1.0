from back.database.db_connection import conectar

def buscar_veiculos_por_referencia(id_referencia):

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT DISTINCT
                a.id_aplicacao,
                a.tipo_aplicacao,
                v.montadora,
                v.descricao,
                v.linha,
                a.apkselecionado

            FROM aplicacao a

            INNER JOIN veiculo v
                ON a.id_veiculo = v.id_veiculo

            WHERE a.id_referencia = %s
            ORDER BY v.montadora, v.descricao
            """,
            (id_referencia,)
        )

        return cursor.fetchall()

    except Exception as erro:
        print("Erro ao buscar veículos por referência:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()

def buscar_conversao_por_referencia(id_referencia):
    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT DISTINCT
                c.id_conversao,
                c.id_referencia,
                i.referencia,
                c.conversao,
                c.codigo,
                c.convselecionado

            FROM conversao c

            INNER JOIN item i
                ON i.id = c.id_referencia

            WHERE c.id_referencia = %s

            ORDER BY c.conversao, c.codigo
            """,
            (id_referencia,)
        )

        return cursor.fetchall()

    except Exception as erro:
        print("Erro ao buscar conversões:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()

def salvar_aplicacoes_conversoes(id_referencia, aplicacoes, conversoes):

    conexao = conectar()

    if not conexao:
        return False, "Não foi possível conectar ao banco."

    cursor = conexao.cursor()

    try:
        # Conferir se todas as aplicações pertencem à referência
        if aplicacoes:
            placeholders = ", ".join(["%s"] * len(aplicacoes))

            cursor.execute(
                f"""
                SELECT id_aplicacao
                FROM aplicacao
                WHERE id_referencia = %s
                AND id_aplicacao IN ({placeholders})
                """,
                (id_referencia, *aplicacoes)
            )

            ids_validos = {registro[0] for registro in cursor.fetchall()}

            if ids_validos != set(aplicacoes):
                raise ValueError(
                    "Uma ou mais aplicações não pertencem à referência."
                )

        # Conferir se todas as conversões pertencem à referência
        if conversoes:
            placeholders = ", ".join(["%s"] * len(conversoes))

            cursor.execute(
                f"""
                SELECT id_conversao
                FROM conversao
                WHERE id_referencia = %s
                AND id_conversao IN ({placeholders})
                """,
                (id_referencia, *conversoes)
            )

            ids_validos = {registro[0] for registro in cursor.fetchall()}

            if ids_validos != set(conversoes):
                raise ValueError(
                    "Uma ou mais conversões não pertencem à referência."
                )

        # Zerar seleção anterior das aplicações
        cursor.execute(
            """
            UPDATE aplicacao
            SET apkselecionado = 0
            WHERE id_referencia = %s
            """,
            (id_referencia,)
        )

        # Marcar aplicações selecionadas
        if aplicacoes:
            placeholders = ", ".join(["%s"] * len(aplicacoes))

            cursor.execute(
                f"""
                UPDATE aplicacao
                SET apkselecionado = 1
                WHERE id_referencia = %s
                AND id_aplicacao IN ({placeholders})
                """,
                (id_referencia, *aplicacoes)
            )

        # Zerar seleção anterior das conversões
        cursor.execute(
            """
            UPDATE conversao
            SET convselecionado = 0
            WHERE id_referencia = %s
            """,
            (id_referencia,)
        )

        # Marcar conversões selecionadas
        if conversoes:
            placeholders = ", ".join(["%s"] * len(conversoes))

            cursor.execute(
                f"""
                UPDATE conversao
                SET convselecionado = 1
                WHERE id_referencia = %s
                AND id_conversao IN ({placeholders})
                """,
                (id_referencia, *conversoes)
            )

        conexao.commit()

        return True, "Aplicações e conversões salvas com sucesso."

    except Exception as erro:
        conexao.rollback()
        print("Erro ao salvar aplicações e conversões:", erro)
        return False, str(erro)

    finally:
        cursor.close()
        conexao.close()

def buscar_referencias(termo):

    conexao = conectar()

    if not conexao:
        return []

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT id, referencia
            FROM wima.item
            WHERE referencia LIKE %s
            ORDER BY referencia
            LIMIT 10
            """,
            (f"{termo}%",)
        )

        return cursor.fetchall()

    except Exception as erro:
        print("Erro ao buscar referências:", erro)
        return []

    finally:
        cursor.close()
        conexao.close()
        
def buscar_dados_item(id_item):

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
           SELECT i.id, i.referencia, i.comp, i.larg, i.alt,
                  i.diam_ext, i.diam_int, i.rosca, i.peso,
                  i.paises, i.opcoes, i.ean13,    
                (
                    SELECT a.tipo_aplicacao
                    FROM wima.aplicacao a
                    WHERE a.id_referencia = i.id
                    LIMIT 1
                ) AS tipo_aplicacao
            FROM wima.item i
            WHERE i.id = %s;
            """,
            (id_item,)
        )

        resultado = cursor.fetchone()
        cursor.fetchall()

        if resultado:
            for campo, valor in resultado.items():
                if hasattr(valor, "as_tuple"):
                    resultado[campo] = float(valor)

        return resultado

    except Exception as erro:
        print("Erro ao buscar dados do item:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()