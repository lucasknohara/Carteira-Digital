import express from "express";
import cors from "cors";
import usuarioRouter from "./routes/usuarioRouter.js";
import carteiraRouter from "./routes/carteiraRouter.js";
import chavePixRouter from "./routes/chavePixRouter.js";
import transferenciaRouter from "./routes/transferenciaRouter.js";
import legderRouter from "./routes/legderRouter.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", usuarioRouter);
app.use("/api", carteiraRouter);
app.use("/api", chavePixRouter);
app.use("/api", transferenciaRouter);
app.use("/api", legderRouter);

app.get("/api/teste", (_req, res) => {
    res.status(200).json({
        status: "200",
        message: "Carteira digital API está funcionando!"
    });
});

export default app;