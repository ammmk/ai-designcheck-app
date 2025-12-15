import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
    try {
        const { noteText } = await request.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return Response.json({ error: "API key not configured" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash-latest",
            generationConfig: {
                responseMimeType: "application/json"
            }
        });

        const prompt = `
以下のフィードバックテキストを、最も適切なカテゴリに分類してください。

【カテゴリ一覧】
- CTAの配置・視認性
- 視線誘導・導線
- 情報階層・優先順位
- レイアウト・構成
- 余白・スペース
- 配色・コントラスト
- フォント・文字
- 画像・ビジュアル
- ブランド整合性
- 訴求力・メッセージ
- 信頼性・権威性
- 緊急性・限定感
- その他

【フィードバックテキスト】
${noteText}

【出力形式】
以下のJSON形式で出力してください：
{
  "category": "カテゴリ名"
}
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const parsed = JSON.parse(text);

        return Response.json({ category: parsed.category });

    } catch (error) {
        console.error("Categorization error:", error);
        return Response.json({
            error: "Failed to categorize note",
            details: error.message
        }, { status: 500 });
    }
}
