
from time import perf_counter
from back.database.db_connection import conectar

def listar_embalagens(pesquisa=""):

    inicio_total = perf_counter()

    inicio = perf_counter()
    conexao = conectar()
    tempo_conexao = perf_counter() - inicio

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        if pesquisa.strip():
            termo = f"%{pesquisa.strip()}%"

            filtro = """
                WHERE
                    i.referencia LIKE %s
                    OR CAST(p.id AS CHAR) LIKE %s
                    OR CAST(p.dun14 AS CHAR) LIKE %s
                    OR CAST(i.ean13 AS CHAR) LIKE %s
            """

            parametros = (termo, termo, termo, termo)

        else:
            filtro = ""
            parametros = ()

        inicio = perf_counter()

        cursor.execute(
            f"""
            SELECT
                i.id AS id_referencia,
                i.referencia,
                a.tipo_filtro AS tipo_filtro,
                p.id AS pedido,
                p.emb,
                eu.id AS id_embalagem_unitaria,
                eu.comp AS uni_comp,
                eu.larg AS uni_larg,
                eu.alt AS uni_alt,
                eu.modelo AS modelo_unitario,
                eu.ultima_atualizacao,
                ec.id AS id_embalagem_coletiva,
                ec.comp AS col_comp,
                ec.larg AS col_larg,
                ec.alt AS col_alt,
                p.dun14,
                p.quantidade,
                i.ean13,
                i.comp AS comp_item,
                i.alt AS alt_item,
                i.larg AS larg_item,
                i.diam_ext,
                i.diam_int,
                i.rosca,
                i.peso,
                ec.modelo,
                p.idf,
                CASE
                    WHEN p.id IS NOT NULL THEN 'PEDIDO'
                    ELSE 'ITEM'
                END AS origem
            FROM item i
            LEFT JOIN pedido p
                ON p.referencia = i.referencia
            LEFT JOIN embalagem eu
                ON eu.referencia = i.referencia
                AND eu.tipo = 'UNITARIO'
            LEFT JOIN embalagem ec
                ON ec.referencia = i.referencia
                AND ec.tipo = 'COLETIVO'
                AND ec.dun14 = p.dun14
                AND ec.quantidade = p.quantidade
                AND ec.idf = p.idf
            LEFT JOIN (
                SELECT
                    id_referencia,
                    GROUP_CONCAT(
                        DISTINCT tipo_aplicacao
                        ORDER BY tipo_aplicacao
                        SEPARATOR ' / '
                    ) AS tipo_filtro
                FROM aplicacao
                GROUP BY id_referencia
            ) AS a
                ON i.id = a.id_referencia
            {filtro}
            ORDER BY i.referencia, p.id
            """,
            parametros
        )

        tempo_sql = perf_counter() - inicio

        inicio = perf_counter()
        resultados = cursor.fetchall()
        tempo_fetch = perf_counter() - inicio

        inicio = perf_counter()

        for registro in resultados:
            for campo, valor in registro.items():
                if hasattr(valor, "as_tuple"):
                    registro[campo] = float(valor)

        tempo_conversao = perf_counter() - inicio

        tempo_total = perf_counter() - inicio_total

        print(
            f"[PERFORMANCE] Conexão: {tempo_conexao:.3f}s | "
            f"SQL: {tempo_sql:.3f}s | "
            f"Fetch: {tempo_fetch:.3f}s | "
            f"Conversão: {tempo_conversao:.3f}s | "
            f"Total: {tempo_total:.3f}s | "
            f"Registros: {len(resultados)}",
            flush=True
        )

        return resultados

    except Exception as erro:
        print("Erro ao listar embalagens:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()

def listar_pendencias_embalagens():

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT
                i.id AS id_referencia,
                i.referencia,
                a.tipo_filtro AS tipo_filtro,

                p.id AS pedido,
                p.emb,

                eu.id AS id_embalagem_unitaria,
                eu.comp AS uni_comp,
                eu.larg AS uni_larg,
                eu.alt AS uni_alt,
                eu.modelo AS modelo_unitario,
                eu.idf AS idf_unitaria,
                eu.ultima_atualizacao,

                ec.id AS id_embalagem_coletiva,
                ec.comp AS col_comp,
                ec.larg AS col_larg,
                ec.alt AS col_alt,

                p.dun14 AS dun14,
                p.quantidade AS quantidade,

                i.ean13,

                i.comp AS comp_item,
                i.alt AS alt_item,
                i.larg AS larg_item,
                i.diam_ext,
                i.diam_int,
                i.rosca,
                i.peso,

                ec.modelo,
                p.idf,

                'Pedido pendente' AS origem

            FROM pedido AS p

            LEFT JOIN item AS i
                ON p.referencia = i.referencia

           LEFT JOIN (
				SELECT
					id_referencia,
					GROUP_CONCAT(
						DISTINCT tipo_aplicacao
						ORDER BY tipo_aplicacao
						SEPARATOR ' / '
					) AS tipo_filtro
				FROM aplicacao
				GROUP BY id_referencia
			) AS a
				ON i.id = a.id_referencia

            LEFT JOIN embalagem AS eu
                ON p.referencia = eu.referencia
                AND eu.tipo = 'UNITARIO'

            LEFT JOIN embalagem AS ec
                ON p.referencia = ec.referencia
                AND p.idf = ec.idf
                AND p.dun14 = ec.dun14
                AND p.quantidade = ec.quantidade
                AND ec.tipo = 'COLETIVO'

            WHERE p.emb IS NULL

            UNION ALL

            SELECT
                i.id AS id_referencia,
                i.referencia,
                a.tipo_filtro AS tipo_filtro,

                NULL AS pedido,
                NULL AS emb,

                eu.id AS id_embalagem_unitaria,
                eu.comp AS uni_comp,
                eu.larg AS uni_larg,
                eu.alt AS uni_alt,
                eu.modelo AS modelo_unitario,
                eu.idf AS idf_unitaria,
                eu.ultima_atualizacao,

                NULL AS id_embalagem_coletiva,
                NULL AS col_comp,
                NULL AS col_larg,
                NULL AS col_alt,

                NULL AS dun14,
                NULL AS quantidade,

                i.ean13,

                i.comp AS comp_item,
                i.alt AS alt_item,
                i.larg AS larg_item,
                i.diam_ext,
                i.diam_int,
                i.rosca,
                i.peso,

                NULL AS modelo,
                NULL AS idf,

                'Sem embalagem' AS origem

            FROM item AS i

             LEFT JOIN (
				SELECT
					id_referencia,
					GROUP_CONCAT(
						DISTINCT tipo_aplicacao
						ORDER BY tipo_aplicacao
						SEPARATOR ' / '
					) AS tipo_filtro
				FROM aplicacao
				GROUP BY id_referencia
			) AS a
				ON i.id = a.id_referencia

            LEFT JOIN embalagem AS eu
                ON i.referencia = eu.referencia
                AND eu.tipo = 'UNITARIO'

            WHERE i.emb = 0

                AND NOT EXISTS (
                    SELECT 1
                    FROM pedido AS p
                    WHERE p.referencia = i.referencia
                    AND p.emb IS NULL
                )

            ORDER BY
                CASE WHEN pedido IS NULL THEN 2 ELSE 1 END,
                pedido,
                referencia;
            """
        )

        resultados = cursor.fetchall()

        for registro in resultados:
            for campo, valor in registro.items():
                if hasattr(valor, "as_tuple"):
                    registro[campo] = float(valor)

        return resultados

    except Exception as erro:
        print("Erro ao listar pendências de embalagens:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()

def buscar_DUN14(id_item):

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT i.id, em.id As id_embalagem, em.referencia, em.tipo, em.idf, em.comp, em.larg, em.alt, em.quantidade, em.dun14 
            FROM item i
            INNER JOIN embalagem em ON em.referencia = i.referencia
            WHERE em.tipo = 'COLETIVO'

            AND i.id = %s
            """,
            (id_item,)
        )

        resultados = cursor.fetchall()

        for resultado in resultados:
            for campo, valor in resultado.items():
                if hasattr(valor, "as_tuple"):
                    resultado[campo] = float(valor)

        return resultados

    except Exception as erro:
        print("Erro ao buscar dados do item:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()

def salvar_embalagem_unitaria(id_embalagem, comp, larg, alt, modelo):

    conexao = conectar()

    if not conexao:
        return False

    cursor = conexao.cursor()

    try:
        # Localiza a referência da embalagem unitária
        cursor.execute(
            """
            SELECT referencia
            FROM embalagem
            WHERE id = %s
              AND tipo = 'UNITARIO'
            """,
            (id_embalagem,)
        )

        resultado = cursor.fetchone()

        if not resultado:
            return False

        referencia = resultado[0]

        # Atualiza a embalagem unitária
        cursor.execute(
            """
            UPDATE embalagem
            SET
                comp = %s,
                larg = %s,
                alt = %s,
                modelo = %s
            WHERE id = %s
              AND tipo = 'UNITARIO'
            """,
            (comp, larg, alt, modelo, id_embalagem)
        )

        # Atualiza o item somente se emb estiver em 0
        cursor.execute(
            """
            UPDATE item
            SET emb = 1
            WHERE referencia = %s
              AND emb = 0
            """,
            (referencia,)
        )

        conexao.commit()
        return True

    except Exception as erro:
        conexao.rollback()
        print("Erro ao salvar embalagem unitária:", erro)
        return False

    finally:
        cursor.close()
        conexao.close()

def salvar_embalagem_coletiva(
    id_embalagem,
    id_pedido=None,
    comp=None,
    larg=None,
    alt=None,
    selecionada=None
):
    conexao = conectar()
    if not conexao:
        return False

    cursor = conexao.cursor()

    try:
        # Verifica se a embalagem coletiva existe
        cursor.execute(
            """
            SELECT id
            FROM embalagem
            WHERE id = %s
              AND tipo = 'COLETIVO'
            """,
            (id_embalagem,)
        )

        if not cursor.fetchone():
            return False

        # Atualiza as dimensões da embalagem coletiva
        cursor.execute(
            """
            UPDATE embalagem
            SET comp = %s,
                larg = %s,
                alt = %s
            WHERE id = %s
              AND tipo = 'COLETIVO'
            """,
            (comp, larg, alt, id_embalagem)
        )

        # Só atualiza o pedido quando um ID foi informado
        if id_pedido is not None:

            cursor.execute(
                """
                SELECT id
                FROM pedido
                WHERE id = %s
                """,
                (id_pedido,)
            )

            if not cursor.fetchone():
                conexao.rollback()
                return False

            cursor.execute(
                """
                UPDATE pedido
                SET emb = %s
                WHERE id = %s
                """,
                (1 if selecionada else 0, id_pedido)
            )

        conexao.commit()
        return True

    except Exception as erro:
        conexao.rollback()
        print("Erro ao salvar embalagem coletiva:", erro)
        return False

    finally:
        cursor.close()
        conexao.close()