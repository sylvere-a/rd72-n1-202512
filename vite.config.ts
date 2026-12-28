import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import liveData from "./vite-plugin-live-data.ts";

// https://vite.dev/config/
const wsproxy = "ws://localhost:8001";

export default defineConfig({
	plugins: [vue(), tailwindcss(), liveData({ scoreboard: `${wsproxy}/WS/` })],
	server: {
		host: true,
		proxy: {
			"/WS/": {
				target: wsproxy,
				ws: true,
				changeOrigin: true,
				rewriteWsOrigin: true,
				configure(proxy) {
					// Without wsproxy running, this connection can hang. Browsers open one WebSocket
					// per host at a time, so that would block live updates on the other screens.
					proxy.on("proxyReqWs", (proxyReq, _req, socket) => {
						const timer = setTimeout(() => {
							proxyReq.destroy();
							socket.destroy();
						}, 1000);
						for (const event of ["upgrade", "response", "close"]) {
							proxyReq.once(event, () => clearTimeout(timer));
						}
					});
				},
			},
		},
	},
});
