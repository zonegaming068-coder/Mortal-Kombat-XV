import { bindings, defineConfig, exports } from "cf/config";

export default defineConfig({
	worker: {
		name: "mortal",
		compatibilityDate: "2026-12-01",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "cloudflare/worker.mjs",
		assets: {
			runWorkerFirst: [
				"/*.mp4",
			],
		},
		env: {
			ROOMS: bindings.durableObject({
				worker: "mortal",
				exportName: "Rooms",
			}),
			ASSETS: bindings.assets(),
		},
		exports: {
			Rooms: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
