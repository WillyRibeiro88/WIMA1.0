from back.database.db_connection import conectar

def buscar_dados_pedido(id_pedido):

    conexao = conectar()

    if not conexao:
        return None

    cursor = conexao.cursor(dictionary=True)

    try:
        cursor.execute(
            """
           SELECT
                p.id AS pedido,
                p.emb AS emb,
                p.referencia,
                p.idf AS fornecedor,
                p.quantidade AS quantidade_pedido,

                eu.comp AS uni_comp,
                eu.larg AS uni_larg,
                eu.alt AS uni_alt,
                eu.modelo AS modelo_unitario,

                ec.comp AS col_comp,
                ec.larg AS col_larg,
                ec.alt AS col_alt,
                p.dun14 AS dun14,
                p.quantidade AS quantidade,

                i.ean13,
                i.id AS id_referencia,
                (SELECT GROUP_CONCAT(
                        DISTINCT a.tipo_aplicacao
                        ORDER BY a.tipo_aplicacao
                        SEPARATOR ' / '
                    )
                    FROM aplicacao a
                    WHERE a.id_referencia = i.id
                ) AS tipo_aplicacao,

                i.comp AS comp_item,
                i.alt AS alt_item,
                i.larg AS larg_item,
                i.diam_ext,
                i.diam_int,
                i.rosca,
                i.peso ,

                t.grupo AS tipo_filtro

            FROM pedido AS p

            LEFT JOIN embalagem AS eu
                ON p.referencia = eu.referencia
                AND eu.tipo = 'UNITARIO'

            LEFT JOIN embalagem AS ec
                ON p.referencia = ec.referencia
                AND p.idf = ec.idf
                AND p.quantidade = ec.quantidade
                AND ec.dun14 = p.dun14
                AND ec.tipo = 'COLETIVO'

            LEFT JOIN item AS i
                ON p.referencia = i.referencia
            
            LEFT JOIN tipodefiltro t
                ON UPPER(LEFT(p.referencia, CHAR_LENGTH(t.ref))) = UPPER(t.ref)
                AND SUBSTRING(
                    p.referencia,
                    CHAR_LENGTH(t.ref) + 1,
                    1
                ) REGEXP '^[0-9]$'

            WHERE p.id = %s

            LIMIT 1
            """,
            (id_pedido,)
        )

        resultado = cursor.fetchone()

        if resultado:
            for campo, valor in resultado.items():
                if hasattr(valor, "as_tuple"):
                    resultado[campo] = float(valor)

        return resultado

    except Exception as erro:
        print("Erro ao buscar dados do pedido:", erro)
        return None

    finally:
        cursor.close()
        conexao.close()
