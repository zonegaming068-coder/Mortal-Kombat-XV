import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
	build: {
		command: "node tools/build-cloudflare.mjs",
	},
	assetsDirectory: "cloudflare/public",
});
