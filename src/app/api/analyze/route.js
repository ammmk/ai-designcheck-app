import { GoogleGenerativeAI } from "@google/generative-ai";
import * as cheerio from 'cheerio';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { fileData, inputs } = await request.json();

        // APIキーは環境変数から取得（本番環境用）
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json({ error: "APIキーが設定されていません。管理者に連絡してください。" }, { status: 500 });
        }

        // 1. Scrape URLs from inputs
        const scrapedData = await scrapeUrls(inputs);

        // 2. Prepare Gemini Prompt
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-3-pro-preview",
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0, // 一貫性のある評価のため、決定論的な出力に設定
                topP: 1,
                topK: 1,
            }
        });

        const prompt = `
日本の記事LP素材（獲得特化型広告）の添削専門家として、プロ目線で非常に厳しく評価してください。
※「綺麗なデザイン」ではなく「獲得できる広告クリエイティブ」の視点で評価すること。

${inputs.originalMaterialUrl ? `
【重要：Before/After比較モード】
この評価は「再添削」です。以下の2つの画像を比較してください：
- **1枚目の画像**: 元素材（Before） - 前回添削した素材
- **2枚目の画像**: 改善版（After） - 今回評価する素材

**必須タスク**:
1. Before画像と比較して、どのような改善が見られるかを具体的に指摘
2. 改善された点を「良い点」セクションで必ず言及
3. まだ改善の余地がある点を「修正ポイント」で指摘
4. Before → Afterでの変化を評価コメントに含める

元素材URL: ${inputs.originalMaterialUrl}
` : ''}

【評価ルール】
- **最優先（致命的な配置ミス）**: 
  ※明らかに配置位置がおかしいテキスト・要素を最優先で指摘すること
  ※例: 画像の中央に浮いている文字、視線の流れを妨害する配置、情報の優先順位が不明瞭な配置
  ※「視認性が低い」だけでなく、「そもそも配置がおかしい」という根本的な問題を指摘
- **最優先（細かい整列）**: ピクセル単位の配置ズレ、文字の整列ミスは徹底的に指摘
- **余白の評価**: 
  ※Web広告では視認性のため、文字を大きく取り、画像端ギリギリまで使うことも正当
  ※関連要素を意図的に近づけるグルーピング（近接の原則）は良いデザイン
  ※問題なのは「意図が不明瞭な配置ズレ」であり、「意図的な近接配置」ではない
- **スタイル**: 「古臭い」「モダンに」等の指摘は原則禁止（ターゲット層によっては泥臭いデザインが正解のため）
- **光沢/装飾**: ボタンの光沢や強調処理は、視認性が高ければ「古臭い」と評価せず肯定すること
- 8点以上は非常に優れた場合のみ
- 画像に存在する要素のみ指摘（幻覚禁止）

【採点（各10点満点、8点以上は稀）】
1. 視線誘導: Z/F型適合度
2. 情報階層: 見出し・本文の差別化
3. CTA: 配置・色・サイズ（無い場合10点）
4. 余白・バランス: 整列と重心（最重要。要素の偏り、整列のズレは致命的減点）
   ※中央揃えだけでなく、縦に並ぶ要素（見出しとCTAなど）の「左揃え」等のラインが合っているかも厳しくチェック
   ※「なんとなく悪い」ではなく「〇〇と××の左ラインが揃っていない」「全体的に左に重心が偏りすぎている」と物理的な配置ミスを具体的に指摘
   ※ただし、関連要素の意図的なグルーピングは減点しない
5. 商材整合性: ターゲット・訴求の一致度
6. 記事トンマナ: 統一感（洗練さより、記事LPとして違和感がないかを重視）

【判定】S(95点以上&全9点以上)、A(85-94)、B(75-84)、C(65-74)、D(64以下)

【重要】記事LP素材の評価における注意点：
- **セーフエリアは考慮しない**: 記事LPは広告クリエイティブ（Facebook/Instagram広告等）ではないため、画像下部のセーフエリア不足などの指摘は不要
- 記事LP内に配置される素材として、記事コンテンツとの調和を重視
- 広告媒体のオーバーレイやUIは関係ない

【重要】余白・バランスの評価では、以下を必ずチェックしてコメント：
- 要素の整列（左揃え/中央揃え）が統一されているか
- **意図的でない**配置ズレや重心の偏りがないか
- 全体的な配置バランスが取れているか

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
      "impact": "低" | "中" | "高",
      "suggestion": "具体的な改善アクション（例: ボタンを右上に移動、フォントサイズを18pxに拡大）"
    }
  ],
  "goodPoints": [
    "良い点1",
    "良い点2"
  ],
  "improvements": [
    {
      "category": "視線誘導" | "階層構造" | "CTA" | "余白" | "配色" | "レイアウト構造" | "その他",
      "action": "具体的な改善アクション",
      "reason": "なぜこの改善が効果的か",
      "priority": "高" | "中" | "低"
    }
  ]
}

【重要：改善提案について】
- **微調整だけでなく、抜本的な改善案も含めてください**
- 例: 「画像を右に大きく配置し、テキストを左にまとめる（スプリットレイアウト）」
- 例: 「CTAボタンを最下部に移動し、視線の最終到達点にする」
- 構造的な問題がある場合は、category を「レイアウト構造」とし、priority を「高」にしてください

【判定基準（厳密に適用）】
**S判定は非常に厳しく、ほぼ完璧な素材のみに付与してください**
- 必須修正なし & 総合95点以上 & 全項目9点以上 -> grade: S, verdict: "このまま使用OK（プロレベル）"
- 必須修正なし & 総合85-94点 -> grade: A, verdict: "このまま使用OK（微調整推奨）"
- 必須修正なし & 総合75-84点 -> grade: B, verdict: "一部修正して再チェック推奨"
- 必須修正なし & 総合65-74点 -> grade: C, verdict: "要修正"
- 必須修正1件以上あり または 総合64点以下 -> grade: D, verdict: "大幅修正必要"

作成者: ${inputs.creatorName} (${inputs.role})
素材の目的: ${inputs.purpose}
商材LP URL: ${inputs.productUrl}
記事URL: ${inputs.articleUrl}

【追加情報（URLから取得）】
${scrapedData.text}
  `;

        // 3. Prepare Image Parts
        let imageParts = [];

        // Add uploaded file
        if (fileData) {
            if (fileData.imageUrl) {
                // New format: { imageUrl: "https://..." }
                try {
                    const imgPart = await fetchImageAsBase64(fileData.imageUrl);
                    if (imgPart) imageParts.push(imgPart);
                } catch (e) {
                    console.error("Failed to fetch image from URL:", fileData.imageUrl, e);
                }
            } else if (fileData.inlineData) {
                // Already in correct format: { inlineData: { data, mimeType } }
                imageParts.push(fileData);
            } else if (Array.isArray(fileData)) {
                // Array of data URLs
                imageParts = [...imageParts, ...fileData.map(dataUrl => fileToGenerativePart(dataUrl))];
            } else if (typeof fileData === 'string') {
                // Single data URL string
                imageParts.push(fileToGenerativePart(fileData));
            }
        }

        // Add scraped images (e.g. from Gyazo)
        if (scrapedData.images.length > 0) {
            for (const imgUrl of scrapedData.images) {
                try {
                    const imgPart = await fetchImageAsBase64(imgUrl);
                    if (imgPart) imageParts.push(imgPart);
                } catch (e) {
                    console.error("Failed to fetch scraped image:", imgUrl, e);
                }
            }
        }

        // Add Before image for comparison (if originalMaterialUrl is provided)
        if (inputs.originalMaterialUrl) {
            try {
                const beforeImgPart = await fetchImageAsBase64(inputs.originalMaterialUrl);
                if (beforeImgPart) {
                    // Add Before image at the beginning for comparison
                    imageParts.unshift(beforeImgPart);
                }
            } catch (e) {
                console.error("Failed to fetch Before image:", inputs.originalMaterialUrl, e);
            }
        }

        if (imageParts.length === 0) {
            return NextResponse.json({ error: "画像が見つかりません。画像をアップロードするか、画像URL（Gyazo等）を入力してください。" }, { status: 400 });
        }

        // 4. Call Gemini
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ result: text });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}

// --- Helper Functions ---

function fileToGenerativePart(dataUrl) {
    // Ensure dataUrl is a string
    if (typeof dataUrl !== 'string') {
        throw new Error("Invalid data URL: not a string");
    }
    const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        throw new Error("Invalid data URL format");
    }
    return {
        inlineData: {
            mimeType: matches[1],
            data: matches[2]
        }
    };
}

async function fetchImageAsBase64(url) {
    // Handle Gyazo URLs - append /raw to get the actual image
    let imageUrl = url;
    if (url.includes('gyazo.com') && !url.includes('/raw')) {
        imageUrl = url + '/raw';
    }

    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);

    const mimeType = res.headers.get('content-type') || 'image/jpeg';

    // Validate that we got an image, not HTML
    if (mimeType.includes('text/html')) {
        throw new Error(`URL returned HTML instead of an image: ${url}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');

    return {
        inlineData: {
            mimeType: mimeType,
            data: base64
        }
    };
}

async function scrapeUrls(inputs) {
    // 添削対象画像: targetImageUrl から抽出
    const targetImageUrls = extractUrls(inputs.targetImageUrl || '');

    // 参考情報: 商材LP URLと記事URLから抽出
    const referenceUrls = [
        ...extractUrls(inputs.productUrl || ''),
        ...extractUrls(inputs.articleUrl || '')
    ];

    let scrapedText = "";
    let scrapedImages = [];

    // 添削対象画像の処理（targetImageUrl）
    for (const url of targetImageUrls) {
        try {
            if (url.includes('gyazo.com')) {
                const res = await fetch(url);
                const html = await res.text();
                const $ = cheerio.load(html);
                const ogImage = $('meta[property="og:image"]').attr('content');
                if (ogImage) {
                    scrapedImages.push(ogImage);
                    scrapedText += `\n[添削対象画像（URL入力から）]: ${url}\n`;
                }
            }
            // 他の画像URLも対応可能（必要に応じて拡張）
        } catch (e) {
            console.error(`Failed to scrape target image ${url}:`, e);
        }
    }

    // 参考情報の処理（商材LP・記事URL）
    for (const url of referenceUrls) {
        try {
            const res = await fetch(url);
            const html = await res.text();
            const $ = cheerio.load(html);

            const title = $('title').text().trim();
            const description = $('meta[name="description"]').attr('content') || "";
            const h1 = $('h1').text().trim();
            const body = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 1000);

            scrapedText += `\n[参考情報URL: ${url}]\nTitle: ${title}\nDescription: ${description}\nH1: ${h1}\nBody Summary: ${body}...\n`;
        } catch (e) {
            console.error(`Failed to scrape reference URL ${url}:`, e);
            scrapedText += `\n[Failed to scrape URL: ${url}]\n`;
        }
    }

    return { text: scrapedText, images: scrapedImages };
}

function extractUrls(text) {
    // Ensure text is a string
    if (!text || typeof text !== 'string') return [];
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex) || [];
}
