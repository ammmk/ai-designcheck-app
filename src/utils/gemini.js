export const analyzeMaterial = async (apiKey, fileData, inputs) => {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileData,
        inputs
      }),
    });

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      throw new Error(`APIエラー: ${text.substring(0, 100)}`);
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Analysis failed');
    }

    return data.result;
  } catch (error) {
    console.error("Error calling API:", error);
    // Ensure error message is a string
    const errorMessage = typeof error === 'string'
      ? error
      : error?.message || 'Analysis failed';
    throw new Error(errorMessage);
  }
};
