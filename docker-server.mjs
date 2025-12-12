// docker-server.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import Docker from "dockerode";

const docker = new Docker();
const server = new McpServer({
  name: "docker-server",
  version: "1.0.0",
});

// Tool: List containers
server.tool(
  "list_containers",
  z.object({ all: z.boolean().default(true).describe("Include stopped containers?") }),
  async ({ all = true }) => {
    const containers = await docker.listContainers({ all });
    const result = containers.map(c => ({
      id: c.Id.slice(0, 12),
      name: c.Names[0]?.replace(/^\/+/, "") || "",
      image: c.Image,
      status: c.Status,
      ports: c.Ports,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }
);

// Tool: List images
server.tool(
  "list_images",
  z.object({}).describe("No inputs needed"),
  async () => {
    const images = await docker.listImages();
    const result = images.map(img => ({
      id: img.Id.slice(0, 12),
      tags: img.RepoTags || ["<none>"],
      sizeMB: Math.round(img.Size / (1024 * 1024)),
      created: new Date(img.Created * 1000).toISOString(),
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }
);

// Tool: Run container
server.tool(
  "run_container",
  z.object({
    image: z.string().describe("Docker image to run"),
    command: z.string().optional().describe("Command to execute inside container"),
    name: z.string().optional().describe("Container name"),
  }),
  async ({ image, command, name }) => {
    const opts = {
      Image: image,
      Cmd: command ? command.split(/\s+/) : undefined,
      name,
      Detached: true,
      Tty: false,
    };
    const container = await docker.createContainer(opts);
    await container.start();
    return {
      content: [{ type: "text", text: `Container started successfully!\nID: ${container.id.slice(0, 12)}\nName: ${name || 'anonymous'}` }],
    };
  }
);

async function main() {
  // Test connection
  await docker.ping().catch(err => {
    throw new Error(`Docker daemon not accessible: ${err.message}`);
  });
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Docker MCP server running on stdio – ready for Copilot!");
}

main().catch((err) => {
  console.error("MCP server crashed:", err);
  process.exit(1);
});
