import fs from "fs"
import { neon } from "@neondatabase/serverless"
import dotenv from "dotenv"

dotenv.config()

// Get the database URL from environment variables
const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  console.error("DATABASE_URL environment variable is not set")
  process.exit(1)
}

// Create a SQL client
const sql = neon(databaseUrl)

async function executeSqlFile(filePath) {
  try {
    console.log(`Executing SQL file: ${filePath}`)
    const sqlContent = fs.readFileSync(filePath, "utf8")

    // Split the SQL content by semicolons to execute each statement separately
    const statements = sqlContent.split(";").filter((stmt) => stmt.trim() !== "")

    for (const statement of statements) {
      try {
        await sql.query(statement)
        console.log("Statement executed successfully")
      } catch (error) {
        console.error(`Error executing statement: ${statement}`)
        console.error(error)
      }
    }

    console.log(`SQL file ${filePath} executed successfully`)
  } catch (error) {
    console.error(`Error reading or executing SQL file ${filePath}:`, error)
  }
}

async function main() {
  try {
    // Execute the SQL files in order
    await executeSqlFile("./scripts/01-create-tables.sql")
    await executeSqlFile("./scripts/02-seed-data.sql")

    console.log("All SQL files executed successfully")
  } catch (error) {
    console.error("Error executing SQL files:", error)
  }
}

main()
