// oracle-server.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import oracledb from "oracledb";

const server = new McpServer({
  name: "oracle-read-server",
  version: "1.0.0",
});

let pool = null;

async function ensurePool() {
  if (!pool) {
    pool = await oracledb.createPool({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_DSN,
      poolMin: 1,
      poolMax: 5,
    });
  }
  return pool;
}

// Tool: List tables
server.tool(
  "list_tables",
  z.object({}).describe("No inputs needed"),
  async () => {
    const pool = await ensurePool();
    const conn = await pool.getConnection();
    try {
      const result = await conn.execute("SELECT table_name FROM user_tables ORDER BY table_name");
      const tables = result.rows.map(row => row[0]);
      return {
        content: [{ type: "text", text: JSON.stringify({ tables }, null, 2) }],
      };
    } finally {
      await conn.close();
    }
  }
);

// Tool: Execute SELECT query
server.tool(
  "execute_select",
  z.object({
    sql: z.string().describe("Read-only SELECT SQL query"),
    limit: z.number().default(20).describe("Max rows to return"),
  }),
  async ({ sql, limit = 20 }) => {
    if (!sql.trim().toUpperCase().startsWith("SELECT")) {
      throw new Error("Only read-only SELECT queries allowed");
    }
    const pool = await ensurePool();
    const conn = await pool.getConnection();
    try {
      const fullSql = `${sql} FETCH FIRST ${limit} ROWS ONLY`;
      const result = await conn.execute(fullSql);
      const rows = result.rows.map(row =>
        Object.fromEntries(result.metaData.map((md, i) => [md.name, row[i]]))
      );
      return {
        content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      };
    } finally {
      await conn.close();
    }
  }
);

async function main() {
  await ensurePool();  // Init on startup
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Oracle Read MCP server running on stdio – ready for Copilot!");
}

main().catch((err) => {
  console.error("MCP server crashed:", err);
  process.exit(1);
});
