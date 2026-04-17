"use strict";

const EMOTION_KEYS = [
  "Admiration", "Adoration", "Aesthetic Appreciation", "Amusement", "Anger", "Anxiety", "Awe", "Awkwardness",
  "Boredom", "Calmness", "Concentration", "Contemplation", "Confusion", "Contempt", "Contentment", "Craving",
  "Desire", "Determination", "Disappointment", "Disgust", "Distress", "Doubt", "Ecstasy", "Embarrassment",
  "Empathic Pain", "Entrancement", "Envy", "Excitement", "Fear", "Guilt", "Horror", "Interest",
  "Joy", "Love", "Nostalgia", "Pain", "Pride", "Realization", "Relief", "Romance",
  "Sadness", "Satisfaction", "Shame", "Surprise (negative)", "Surprise (positive)", "Sympathy", "Tiredness", "Triumph",
];

const emotionLabelsRu = {
  Admiration: "Восхищение",
  Adoration: "Обожание",
  "Aesthetic Appreciation": "Эстетическое наслаждение",
  Amusement: "Веселье",
  Anger: "Злость",
  Anxiety: "Тревога",
  Awe: "Трепет",
  Awkwardness: "Неловкость",
  Boredom: "Скука",
  Calmness: "Спокойствие",
  Concentration: "Сосредоточенность",
  Contemplation: "Созерцание",
  Confusion: "Замешательство",
  Contempt: "Презрение",
  Contentment: "Удовлетворённость",
  Craving: "Желание",
  Desire: "Страсть",
  Determination: "Решимость",
  Disappointment: "Разочарование",
  Disgust: "Отвращение",
  Distress: "Дистресс",
  Doubt: "Сомнение",
  Ecstasy: "Экстаз",
  Embarrassment: "Смущение",
  "Empathic Pain": "Сопереживание боли",
  Entrancement: "Очарование",
  Envy: "Зависть",
  Excitement: "Возбуждение",
  Fear: "Страх",
  Guilt: "Вина",
  Horror: "Ужас",
  Interest: "Интерес",
  Joy: "Радость",
  Love: "Любовь",
  Nostalgia: "Ностальгия",
  Pain: "Боль",
  Pride: "Гордость",
  Realization: "Осознание",
  Relief: "Облегчение",
  Romance: "Романтика",
  Sadness: "Грусть",
  Satisfaction: "Удовлетворение",
  Shame: "Стыд",
  "Surprise (negative)": "Удивление (негативное)",
  "Surprise (positive)": "Удивление (позитивное)",
  Sympathy: "Сочувствие",
  Tiredness: "Усталость",
  Triumph: "Торжество",
};

const emotionLabelsEn = EMOTION_KEYS.reduce((acc, key) => {
  acc[key] = key;
  return acc;
}, {});

const CATALOG = {
  en: {
    locale: "en",
    htmlLang: "en",
    app: {
      title: "Voice Emotion Detector",
      heading: "Voice Emotion Detector",
      subtitle: "Tap Start Recording, say one emotional phrase, then tap Stop Recording.",
      brand: "AI · voice · shorts",
    },
    ui: {
      buttonStart: "Start Recording",
      buttonStop: "Stop Recording",
      statusRecording: "Recording…",
      statusAnalyzing: "Analyzing and generating voiceover…",
      statusRequestError: "Request failed",
      statusNetworkError: "Network unavailable",
      statusMicError: "Microphone permission denied",
      metaTextOpenAI: "Text: OpenAI",
      metaTextOffline: "Text: Offline",
      metaVoiceOpenAI: "Voice: OpenAI TTS",
      metaVoiceHume: "Voice: Hume",
    },
    errors: {
      serverMissingHumeKey: "Server is not configured: set HUME_API_KEY in .env",
      noAudioFile: "No audio file provided (form-data field: audio)",
      shortAudio: "Recording is too short — record at least a couple of seconds",
      humeAnalysisFailed: "Hume analysis failed",
      humeAnalysisTimeout: "Timed out while waiting for Hume analysis",
      prosodyEmpty: "Could not extract emotions from response (empty prosody)",
      uploadTooLarge: "Uploaded audio file is too large",
      serverErrorFallback: "Server error",
      humeApiErrorFallback: "Hume API error",
    },
    narration: {
      offlineTemplates: {
        one: [
          "You feel {e1}.",
          "Right now you mostly feel {e1}.",
          "From your voice: you feel {e1}.",
        ],
        two: [
          "You feel {e1} and {e2}.",
          "You feel {e1}, and alongside it — {e2}.",
          "Right now you mostly feel {e1}, plus {e2}.",
        ],
        three: [
          "You feel {e1}, {e2}, and {e3}.",
          "You feel {e1}, and also {e2} and {e3}.",
          "Right now you mostly feel {e1}, and there is also {e2} and {e3}.",
        ],
      },
      openAiSystem: [
        "Write one or two very simple English sentences for a voiceover.",
        "Say directly what the person feels from the emotion data: use plain wording like 'you feel'.",
        "Use only emotion labels from input data. No extra emotions. No invented reasons.",
        "No metaphors, no comparisons, no poetic style, no numbers, no percentages.",
        "Maximum two short sentences and no more than 200 characters total.",
      ].join(" "),
      openAiUserTemplate:
        "Voice emotion data (JSON). Write in plain language what the person feels right now, with one or two short sentences and no metaphors.\n{facts}",
    },
    tts: {
      humeDirectors: [
        "Neutral US English narrator, natural pace, clear pronunciation, friendly and calm.",
        "Warm conversational English voice, straightforward and human, moderate pace.",
      ],
    },
    emotionLabels: emotionLabelsEn,
  },
  ru: {
    locale: "ru",
    htmlLang: "ru",
    app: {
      title: "Эмоции по голосу",
      heading: "Эмоции по голосу",
      subtitle: "Нажми «Начать запись», скажи фразу с эмоцией — затем «Остановить».",
      brand: "AI · voice · shorts",
    },
    ui: {
      buttonStart: "Начать запись",
      buttonStop: "Остановить запись",
      statusRecording: "Идёт запись…",
      statusAnalyzing: "Анализ и озвучка…",
      statusRequestError: "Ошибка запроса",
      statusNetworkError: "Сеть недоступна",
      statusMicError: "Нет доступа к микрофону",
      metaTextOpenAI: "Текст: OpenAI",
      metaTextOffline: "Текст: офлайн",
      metaVoiceOpenAI: "Голос: OpenAI TTS",
      metaVoiceHume: "Голос: Hume",
    },
    errors: {
      serverMissingHumeKey: "Сервер не настроен: задайте HUME_API_KEY в .env",
      noAudioFile: "Нет аудиофайла (поле form-data: audio)",
      shortAudio: "Слишком короткая запись — запишите пару секунд речи",
      humeAnalysisFailed: "Ошибка анализа Hume",
      humeAnalysisTimeout: "Превышено время ожидания ответа Hume",
      prosodyEmpty: "Не удалось извлечь эмоции из ответа (пустой prosody)",
      uploadTooLarge: "Файл слишком большой",
      serverErrorFallback: "Ошибка сервера",
      humeApiErrorFallback: "Ошибка Hume API",
    },
    narration: {
      offlineTemplates: {
        one: [
          "Ты чувствуешь {e1}.",
          "Сейчас ты в основном чувствуешь {e1}.",
          "По голосу: ты чувствуешь {e1}.",
        ],
        two: [
          "Ты чувствуешь {e1} и {e2}.",
          "Ты чувствуешь {e1}, и рядом с этим — {e2}.",
          "Сейчас ты в основном чувствуешь {e1}, плюс {e2}.",
        ],
        three: [
          "Ты чувствуешь {e1}, {e2} и {e3}.",
          "Ты чувствуешь {e1}, а ещё — {e2} и {e3}.",
          "Сейчас ты в основном чувствуешь {e1}, и заметно {e2} и {e3}.",
        ],
      },
      openAiSystem: [
        "Ты пишешь на русском один или два очень простых предложения для озвучки.",
        "Скажи прямо, что человек чувствует по данным эмоций: обращение на «ты», глаголы «чувствуешь», «сейчас ты», «у тебя».",
        "Используй русские названия эмоций из данных.",
        "Без метафор, без сравнений, без чисел и процентов.",
        "Только те эмоции, что переданы в JSON; не добавляй новых чувств.",
        "Максимум два коротких предложения, не больше 200 символов.",
      ].join(" "),
      openAiUserTemplate:
        "Данные по голосу (JSON). Напиши максимально просто, что человек сейчас чувствует — одной-двумя фразами, без метафор.\n{facts}",
    },
    tts: {
      humeDirectors: [
        "Russian YouTube Shorts voice: playful, slightly theatrical, tight rhythm, magnetic hook energy, crisp consonants.",
        "Russian premium trailer voice: velvet lows, sudden sparkle on highs, cinematic pacing, charming eccentricity.",
        "Russian ASMR-adjacent storyteller but punchy and loud enough for phone speakers: intimate, hypnotic, a little unhinged.",
        "Russian fashion-show announcer energy: chic, confident, teasing smile in the voice, short breaths, addictive cadence.",
      ],
    },
    emotionLabels: emotionLabelsRu,
  },
};

module.exports = { CATALOG };
