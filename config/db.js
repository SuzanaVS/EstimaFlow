import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/estimaflow";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      // Opções recomendadas
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    return conn;
  } catch (error) {
    console.error("❌ Erro ao conectar MongoDB:", error.message);
    process.exit(1);
  }
};

// Eventos de conexão
mongoose.connection.on("disconnected", () => {});

mongoose.connection.on("error", (err) => {
  console.error("❌ Erro no MongoDB:", err);
});

export default connectDB;
