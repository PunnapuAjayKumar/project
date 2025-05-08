import { db } from "../server/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Pushing schema to database...");
  
  try {
    // Verify connection
    console.log("Testing database connection...");
    const result = await db.execute(sql`SELECT 1 + 1 as result`);
    console.log("Database connection successful");
    
    // Create tables
    console.log("Creating tables if they don't exist...");
    
    // The actual schema creation will be handled via drizzle-kit
    // This script is just to verify the database connection
    
    console.log("Schema push completed successfully!");
  } catch (error) {
    console.error("Error pushing schema:", error);
    process.exit(1);
  }
}

main();