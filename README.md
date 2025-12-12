{
	"servers": {
		"my-fs": {
			"type": "stdio",
			"command": "/opt/homebrew/bin/node",
			"args": [
				"/Users/veerasakkritsanapraphan/Downloads/mcp-codes/filesystem-server.mjs"
			],
			"cwd": "/Users/veerasakkritsanapraphan/Downloads/mcp-codes"
		},
		"my-oracle": {
			"type": "stdio",
			"command": "/opt/homebrew/bin/node",
			"args": [
				"/Users/veerasakkritsanapraphan/Downloads/mcp-codes/oracle-server.mjs"
			],
			"env": {
				"ORACLE_USER": "hr",
				"ORACLE_PASSWORD": "oracle",
				"ORACLE_DSN": "localhost:1521/XEPDB1"
			}
		},
		"my-docker": {
			"type": "stdio",
			"command": "/opt/homebrew/bin/node",
			"args": [
				"/Users/veerasakkritsanapraphan/Downloads/mcp-codes/docker-server.mjs"
			]
		},
		"new-file-system": {
			"type": "stdio",
			"command": "/opt/homebrew/bin/node",
			"args": []
		}
	},
	"inputs": []
}
