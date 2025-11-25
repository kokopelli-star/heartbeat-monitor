/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { Hono } from 'hono'

// 環境変数の型定義
type Bindings = {
	HEARTBEAT_DB: KVNamespace
	DISCORD_WEBHOOK_URL: string
}

const app = new Hono<{ Bindings: Bindings }>()

// ■ エンドポイント1: EAからの生存報告を受け取る
// POST /beat
app.post('/beat', async (c) => {
	// 現在時刻（Unix Time）をKVに保存
	// キーは一旦固定で "user_001" とします（将来はここでユーザーIDを分けます）
	await c.env.HEARTBEAT_DB.put("user_002", Date.now().toString())

	return c.json({ message: '生存確認しました (Roger that)' })
})

// ■ Cron: 定期的に実行される監視ロジック
// (HonoではなくWorker標準のexport default構文を使う)
export default {
	fetch: app.fetch, // HTTPリクエストはHonoに任せる

	async scheduled(event: ScheduledEvent, env: Bindings, ctx: ExecutionContext) {
		// 1. 最後の生存時刻を取得
		const lastBeatStr = await env.HEARTBEAT_DB.get("user_002")

		// まだ一度も来てないなら何もしない
		if (!lastBeatStr) return

		const lastBeatTime = parseInt(lastBeatStr)
		const currentTime = Date.now()

		// 2. 判定ロジック
		// ここでは「15分(900,000ミリ秒)」以上連絡がなかったらアウトとする
		// const THRESHOLD_MS = 15 * 60 * 1000
		const THRESHOLD_MS = 5 * 60 * 1000

		if (currentTime - lastBeatTime > THRESHOLD_MS) {
			// 3. 異常発生！Discordに警告を飛ばす
			await sendAlert(env.DISCORD_WEBHOOK_URL, "⚠️ 【警告】EAが停止している可能性があります！最後の通信から15分以上経過しました。")
		}
	},
}

// Discord送信用のヘルパー関数
async function sendAlert(webhookUrl: string, message: string) {
	await fetch(webhookUrl, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ content: message }),
	})
}