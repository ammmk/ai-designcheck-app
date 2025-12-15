import React, { useState } from 'react';
import Header from './components/Header';
import UploadArea from './components/UploadArea';
import InputForm from './components/InputForm';
import ResultDisplay from './components/ResultDisplay';
import { extractFrames } from './utils/videoProcessor';
import { analyzeMaterial } from './utils/gemini';
import { Loader2, Key } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [inputs, setInputs] = useState({
    requirements: '',
    productInfo: '',
    articleInfo: ''
  });
  const [apiKey, setApiKey] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!file) return;
    if (!apiKey) {
      setError("APIキーを入力してください");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let fileData;

      if (file.type.startsWith('video/')) {
        // Process video
        fileData = await extractFrames(file);
      } else {
        // Process image
        fileData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      const analysisResult = await analyzeMaterial(apiKey, fileData, inputs);
      setResult(analysisResult);

    } catch (err) {
      console.error(err);
      setError(err.message || "添削中にエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* API Key Input (Temporary for MVP) */}
        <div className="mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
          <div className="p-2 bg-yellow-100 text-yellow-700 rounded-lg">
            <Key size={20} />
          </div>
          <input
            type="password"
            placeholder="APIキーを入力"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-lg font-semibold mb-4">1. 素材をアップロード</h2>
              <UploadArea file={file} setFile={setFile} />
            </section>

            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-lg font-semibold mb-4">2. 依頼要件</h2>
              <InputForm inputs={inputs} setInputs={setInputs} />
            </section>

            <button
              onClick={handleAnalyze}
              disabled={loading || !file}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  添削中...
                </>
              ) : (
                <>
                  🔍 添削を実行
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            {result ? (
              <ResultDisplay result={result} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Loader2 size={32} className="text-gray-300" />
                </div>
                <p>ここに添削結果が表示されます</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
