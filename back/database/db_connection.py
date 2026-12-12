import mysql.connector

from mysql.connector import Error
from back.config.config import DB_CONFIG

def conectar():
    try:
        conexao = mysql.connector.connect(**DB_CONFIG)
        return conexao

    except Error as erro:
        print(f"[DB ERRO] Falha ao conectar ao banco: {erro}", flush=True)
        return None

if __name__ == "__main__":
    conexao = conectar()

    if conexao:
        print("[DB OK] Conexão com o banco WIMA realizada com sucesso.")
        conexao.close()
        print("[DB OK] Conexão encerrada.")