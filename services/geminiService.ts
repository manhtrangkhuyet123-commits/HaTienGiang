
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TOPIC_CONFIGS = {
  Math: { prompt: "complex mathematical formulas, famous theorems (Pythagoras, Euler, Riemann), and logic riddles with numbers" },
  Science: { prompt: "physics laws, biological descriptions of DNA/Cells, space exploration facts, and chemistry reactions" },
  IT: { prompt: "clean code snippets in Python, JavaScript, C++, or explanations of data structures like Trees and Graphs" },
  English: { prompt: "advanced English vocabulary, classic literature excerpts, Shakespearean quotes, and complex grammar exercises" },
  General: { prompt: "inspiring zen philosophy and motivational quotes about focus" }
};

export async function generateLevelContent(level: number, forcedTopic?: string): Promise<{text: string, type: string}> {
  const topics = Object.keys(TOPIC_CONFIGS);
  const selectedTopic = forcedTopic || topics[(level - 1) % topics.length];
  const config = TOPIC_CONFIGS[selectedTopic as keyof typeof TOPIC_CONFIGS];
  
  let wordCount = 30 + Math.floor(Math.log10(level + 1) * 40); 
  if (wordCount > 180) wordCount = 180;
  
  const prompt = `Bạn là một giáo sư AI đa năng. Hãy tạo một bài tập gõ phím cho Level ${level}.
    Chủ đề: ${config.prompt}.
    Độ dài: Khoảng ${wordCount} từ.
    Ngôn ngữ: Nếu là Tiếng Anh, hãy dùng 100% tiếng Anh. Với Toán/Tin, hãy dùng thuật ngữ chuyên môn chính xác.
    Chỉ trả về nội dung bài tập, không thêm lời dẫn hay dấu ngoặc kép.`;

  try {
    const response = await ai.models.generateContent({ 
      model: "gemini-3-flash-preview", 
      contents: prompt 
    });
    return { text: response.text?.trim() || "Tập trung vào hơi thở và phím bấm của bạn.", type: selectedTopic };
  } catch { return { text: "Thành công là kết quả của những nỗ lực nhỏ lặp đi lặp lại mỗi ngày.", type: "General" }; }
}

export async function generateNPCDialogue(npc: any, userLevel: number, mood: 'greeting' | 'wisdom' | 'rumor' = 'wisdom'): Promise<string> {
  const prompt = `Bạn đóng vai ${npc.name}, một ${npc.role} (${npc.personality}). Hãy nói một câu với người chơi Level ${userLevel}.
    Dạng câu nói: ${mood}.
    Chủ đề liên quan đến: ${npc.topic}.
    Độ dài: Ngắn gọn (dưới 25 từ). Đừng quá trang trọng, hãy mang tính nhập vai (RPG).`;
  try {
    const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: prompt });
    return response.text?.trim() || "Con đường vạn dặm bắt đầu từ một phím bấm.";
  } catch { return "Chào mừng bạn đến với vùng đất của tri thức."; }
}

export async function generateQuizTask(npc: any, level: number): Promise<{question: string, hiddenAnswer: string}> {
  const prompt = `Tạo một thử thách gõ phím chuyên sâu về ${npc.topic} cho Level ${level}.
    Yêu cầu trả về JSON: {"question": "Đoạn văn dài 20-30 từ chứa kiến thức", "hiddenAnswer": "Một từ khóa quan trọng trong đoạn văn đó"}.
    Nội dung phải mang tính giáo dục cao.`;
  try {
    const response = await ai.models.generateContent({ 
      model: "gemini-3-flash-preview", 
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    const result = JSON.parse(response.text || '{"question": "Error", "hiddenAnswer": "none"}');
    return { question: result.question, hiddenAnswer: result.hiddenAnswer };
  } catch { return { question: "Toán học là ngôn ngữ của vũ trụ. Bạn có sẵn sàng giải mã nó?", hiddenAnswer: "vũ trụ" }; }
}

export async function generateSceneImage(sceneDescription: string): Promise<string | null> {
  const prompt = `Professional RPG landscape background: ${sceneDescription}. 
    Style: High-end digital art, 16:9, volumetric lighting, vibrant colors, clear focus, artistic atmospheric depth.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } },
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch { return null; }
}
