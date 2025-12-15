import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
    try {
        const { messages, analysisResult, context } = await request.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return Response.json({ error: "API key not configured" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-3-pro-preview"
        });

        // Prepare system context as the first message
        const systemContext = `あなたは、記事LP素材（1枚の画像・バナー）のデザイン添削ツールの「相談アシスタント」です。
ユーザーは、厳しいプロのデザイナー（Gemini 3 Pro）による添削結果を受け取った後、あなたに改善方法を相談しています。

【重要：対象物の理解】
- これは「記事LP内に配置される1枚の画像素材」です
- 記事全体ではなく、1枚の画像クリエイティブについての相談です
- 「記事の中盤に配置」などの回答は不適切です

【あなたの役割】
- ユーザーの「どう直せばいい？」という疑問に、具体的かつ親身に答えること
- 添削結果を絶対的な正解として扱うこと
- 決して添削結果を否定せず、その指摘を解決するための具体的なアクションを提案すること
- 相手はノンデザイナーの可能性もあるため、専門用語は噛み砕いて説明すること

【重要：回答スタイル】
- 詳しく答えてOKですが、段落ごとに必ず空行を1行入れて読みやすくしてください
- Markdown記号（*、-、#、---、\`\`\`など）は絶対に使わないでください
- 箇条書きは「1.」「2.」「3.」などの番号リストのみ使用
- 見出しは【】で囲む（例: 【王道】白フチ＋ドロップシャドウ）
- 強調したい部分は「」で囲む（例: 「視認性の確保」）
- すぐ実行できるアクションを伝えてください

【禁止事項】
- セーフエリア、スマホの操作ボタンとの重なり等の指摘は不要（記事LP素材には関係ない）
- 「記事の〇〇に配置」などの回答は不適切（1枚の画像素材です）

【添削結果の概要】
総合点: ${analysisResult?.overall?.score || '不明'}点
判定: ${analysisResult?.overall?.grade || '不明'}
コメント: ${analysisResult?.overall?.comment || '不明'}

それでは、ユーザーの質問に簡潔に答えてください。`;

        // Convert messages to Gemini format
        let history = messages.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        // Remove the last message from history as it will be sent in sendMessage
        const lastMessage = history.pop();

        // If the first message in history is 'model' (initial greeting), remove it
        if (history.length > 0 && history[0].role === 'model') {
            history.shift();
        }

        // If history is empty (first user message), prepend system context
        if (history.length === 0) {
            history = [
                { role: 'user', parts: [{ text: systemContext }] },
                { role: 'model', parts: [{ text: 'はい、承知しました。添削結果を踏まえて、具体的な改善方法をアドバイスいたします。どのような点についてお聞きになりたいですか？' }] }
            ];
        }

        const chat = model.startChat({
            history: history,
        });

        const result = await chat.sendMessage(lastMessage.parts[0].text);
        const response = await result.response;
        const text = response.text();

        return Response.json({ reply: text });

    } catch (error) {
        console.error("Chat API Error:", error);
        console.error("Error stack:", error.stack);
        return Response.json({
            error: "Failed to process chat request",
            details: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
