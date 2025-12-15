import { GoogleGenerativeAI } from "@google/generative-ai";

export const analyzeMaterial = async (apiKey, fileData, inputs) => {
    if (!apiKey) {
        throw new Error("API Key is required");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // ユーザーの要望により Gemini 3.0 Pro (Preview) に設定
    const model = genAI.getGenerativeModel({
        model: "gemini-3-pro-preview",
        generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
あなたは日本の記事LP（記事型ランディングページ）素材のデザイン添削の専門家です。
日本のWeb広告業界で10年以上の経験を持ち、特に記事LP広告のクリエイティブに精通しています。

【前提】
- 日本のWeb広告市場の特性を理解している
- 日本人ユーザーの視線パターン（Z型、F型）を考慮
- 日本語の可読性（行間、文字サイズ、フォント選び）を重視
- 日本の広告表現の傾向（信頼性訴求、口コミ重視、限定感）を理解

【評価観点】
1. 視線誘導（10点）
2. 情報の階層構造（10点）
3. CTA配置・視認性（10点）
4. 余白・バランス（10点）
5. 商材との整合性（10点）
6. 記事トンマナとの整合性（10点）

【出力形式】
以下のJSONフォーマットで出力してください。Markdownのコードブロックは不要です。純粋なJSONのみを出力してください。

{
  "overall": {
    "score": 0-100の整数,
    "grade": "S" | "A" | "B" | "C" | "D",
    "verdict": "判定コメント（例: このまま使用OK）",
    "comment": "総合的なコメント（100文字程度）"
  },
  "scores": {
    "visualFlow": 0-10,
    "hierarchy": 0-10,
    "cta": 0-10,
    "whitespace": 0-10,
    "productMatch": 0-10,
    "toneMatch": 0-10
  },
  "issues": [
    {
      "priority": "必須" | "推奨" | "任意",
      "title": "問題のタイトル",
      "description": "具体的な問題点と改善案",
      "location": "画像内の場所（例: 右上のロゴ、中央の赤いボタン）",
      "effort": "低" | "中" | "高",
      "impact": "低" | "中" | "高"
    }
  ],
  "goodPoints": [
    "良い点1",
    "良い点2"
  ]
}

【判定基準】
- 必須修正なし & 90点以上 -> grade: S, verdict: "このまま使用OK"
- 必須修正なし & 80-89点 -> grade: A, verdict: "このまま使用OK（微調整推奨）"
- 必須修正なし & 70-79点 -> grade: B, verdict: "一部修正して再チェック推奨"
- 必須修正あり -> grade: C or D, verdict: "要修正"

依頼要件: ${inputs.requirements}
商材情報: ${inputs.productInfo}
記事情報: ${inputs.articleInfo}
  `;

    // Prepare image parts
    let imageParts = [];
    if (Array.isArray(fileData)) {
        imageParts = fileData.map(dataUrl => fileToGenerativePart(dataUrl));
    } else {
        imageParts = [fileToGenerativePart(fileData)];
    }

    try {
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error calling Gemini:", error);
        throw error;
    }
};

function fileToGenerativePart(dataUrl) {
    const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        throw new Error("Invalid data URL");
    }
    return {
        inlineData: {
            mimeType: matches[1],
            data: matches[2]
        }
    };
}
