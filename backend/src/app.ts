import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/teste", (_req, res) => {
    res.status(200).json({
        status: "200",
        message: "Carteira digital API está funcionando!"
    });
});

export default app;