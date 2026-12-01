import "dotenv/config";
import app from "./app.js";
import pool from "./config/database.js";

const PORT = Number(process.env.PORT) || 3000;

async function iniciarServidor(): Promise<void> {
    try {
        const conexao = await pool.getConnection();

        conexao.release();

        console.log("Conexão com MySQL estabelecida!");

    } catch (erro: unknown) {
        if (erro instanceof Error) {
            console.error("Erro ao conectar com MySQL:", erro.message);
        }

        return;
    }

    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

void iniciarServidor();