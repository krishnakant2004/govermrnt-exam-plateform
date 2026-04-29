import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DB_CONNECTION_STRING,
});

pool.on('connect',() => {
    console.log("Connected to PostgreSQL database");
});

pool.on('error', (err)=> {
    console.error("Unexpected error on database client",err);
    process.exit(-1);
});

export default pool;