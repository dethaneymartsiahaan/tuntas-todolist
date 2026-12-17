import { env } from '../config/env.js';
import { taskRepository } from '../repositories/taskRepository.js';

function formatTaskContext(tasks) {
  const activeTasks = tasks.filter((task) => !task.done);
  const lines = activeTasks.slice(0, 30).map((task) => {
    const due = task.dueDate || 'tanpa tanggal';
    const priority = task.priority || 'sedang';
    const category = task.category || 'Pribadi';
    const status = task.done ? 'selesai' : 'aktif';
    return `- ${task.title} | jatuh tempo: ${due} | prioritas: ${priority} | kategori: ${category} | status: ${status}`;
  });
  if (lines.length === 0) {
    return 'Tidak ada tugas aktif saat ini.';
  }
  return ['Daftar tugas aktif user (ringkas):', ...lines].join('\n');
}

function buildGeminiContents(message, history = []) {
  const contents = [];
  for (const item of history) {
    contents.push({
      role: item.role,
      parts: [{ text: item.text }],
    });
  }
  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });
  return contents;
}

export async function chatWithTuntasAsisten({ userId, message, history }) {
  const rawKeys = [
    process.env.GEMINI_API_KEY ?? env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2 ?? env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3 ?? env.GEMINI_API_KEY_3,
  ];
  const apiKeys = rawKeys
    .map((key) => (typeof key === 'string' ? key.trim() : ''))
    .filter(Boolean);
  const model =
    (process.env.GEMINI_MODEL ?? env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite').trim() ||
    'gemini-3.5-flash-lite';
  const tasks = await taskRepository.getAll(userId);
  const taskContext = formatTaskContext(tasks);

  const systemInstruction = {
    parts: [
      {
        text: `Anda adalah Tuntas Asisten, asisten produktivitas untuk aplikasi to-do list Tuntas. Jawab singkat, jelas, dan ramah dalam Bahasa Indonesia. Gunakan konteks tugas user berikut untuk memberi saran praktis:\n${taskContext}`,
      },
    ],
  };

  if (apiKeys.length === 0) {
    return {
      ok: false,
      message: 'Asisten belum siap. API key Gemini belum diatur di server.',
    };
  }

  let sawRateLimit = false;

  for (let i = 0; i < apiKeys.length; i += 1) {
    const apiKey = apiKeys[i];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction,
          contents: buildGeminiContents(message, history || []),
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 500,
          },
        }),
      });

      if (response.status === 429) {
        sawRateLimit = true;
        console.warn(`[Tuntas Asisten] Key #${i + 1} kena rate limit (429) pada model ${model}, mencoba key berikutnya...`);
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        console.error(`[Tuntas Asisten] Key #${i + 1} Gemini error ${response.status} (model: ${model}):`, errorBody);
        continue;
      }

      const payload = await response.json();
      const text =
        payload?.candidates?.[0]?.content?.parts?.map((part) => part.text).join('\n').trim() || '';

      if (!text) {
        return {
          ok: false,
          message: 'Maaf, asisten tidak memberikan jawaban. Coba ulangi pertanyaan Anda.',
        };
      }

      return { ok: true, text };
    } catch (error) {
      console.error(`[Tuntas Asisten] Key #${i + 1} gagal terhubung ke Gemini:`, error);
      continue;
    }
  }

  if (sawRateLimit) {
    return {
      ok: false,
      message: 'Terlalu banyak permintaan ke asisten. Coba lagi beberapa saat.',
    };
  }

  return {
    ok: false,
    message: 'Maaf, asisten sedang tidak bisa merespons. Coba lagi sebentar.',
  };
}