import pkg from "pg";
const { Pool } = pkg;

// --- connection ---
const pool = new Pool({
  connectionString: 'postgresql://neondb_owner:npg_sJd5eQNDHl3j@ep-gentle-bird-a10d0vd2-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
});

// --- main function ---
async function showAllData() {
  try {
    const tableName = "users";
    const result = await pool.query(`SELECT * FROM ${tableName}`);
    
    console.log(`✅ Showing all data from table: ${tableName}`);
    console.table(result.rows);
  } catch (err) {
    console.error("❌ Error fetching data:", err.message);
  } finally {
    await pool.end();
  }
}

showAllData();
