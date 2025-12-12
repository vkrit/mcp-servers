// fs-server.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import path from "node:path";
import fs from "node:fs/promises";

const server = new McpServer({
  name: "file-system-server",
  version: "1.0.0",
});

// Tool: List directory contents
server.tool(
  "list_directory",
  {
    path: z.string().describe("Directory path (absolute or relative to cwd)"),
  },
  async ({ path: dirPath }) => {
    const resolvedPath = path.resolve(dirPath);
    const entries = await fs.readdir(resolvedPath, { withFileTypes: true });
    const result = entries.map((dirent) => ({
      name: dirent.name,
      type: dirent.isDirectory() ? "directory" : dirent.isFile() ? "file" : "other",
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }
);

// Tool: Read file contents
server.tool(
  "read_file",
  {
    path: z.string().describe("File path (absolute or relative to cwd)"),
  },
  async ({ path: filePath }) => {
    const resolvedPath = path.resolve(filePath);
    let content = await fs.readFile(resolvedPath, "utf-8");
    if (content.length > 10000) {
      content = content.slice(0, 10000) + "\n…(truncated for safety)";
    }
    return {
      content: [{ type: "text", text: content }],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("File System MCP server running on stdio – ready for Copilot!");
}

main().catch((err) => {
  console.error("MCP server crashed:", err);
  process.exit(1);
});
