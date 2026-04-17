(function () {
  const appHeadingEl = document.getElementById("app-heading");
  const appSubtitleEl = document.getElementById("app-subtitle");
  const brandMarkEl = document.getElementById("brand-mark");
  const toggle = document.getElementById("toggle");
  const statusEl = document.getElementById("status");
  const resultsEl = document.getElementById("results");
  const narrationEl = document.getElementById("narration");
  const narrationMetaEl = document.getElementById("narration-meta");

  let mediaRecorder = null;
  let chunks = [];
  let recording = false;
  let voiceAudio = null;
  let voiceObjectUrl = null;
  let uiText = {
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
  };

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (cfg.ui && typeof cfg.ui === "object") {
      uiText = { ...uiText, ...cfg.ui };
    }
    if (cfg.htmlLang) {
      document.documentElement.lang = cfg.htmlLang;
    }
    if (cfg.app?.title) {
      document.title = cfg.app.title;
    }
    if (cfg.app?.heading) {
      appHeadingEl.textContent = cfg.app.heading;
    }
    if (cfg.app?.subtitle) {
      appSubtitleEl.textContent = cfg.app.subtitle;
    }
    if (cfg.app?.brand) {
      brandMarkEl.textContent = cfg.app.brand;
    }
    toggle.textContent = recording ? uiText.buttonStop : uiText.buttonStart;
  }

  function setRecordingUi(on) {
    document.body.classList.toggle("is-recording", Boolean(on));
  }

  function stopVoiceover() {
    if (voiceAudio) {
      voiceAudio.pause();
      voiceAudio = null;
    }
    if (voiceObjectUrl) {
      URL.revokeObjectURL(voiceObjectUrl);
      voiceObjectUrl = null;
    }
  }

  function playMp3Base64(base64) {
    stopVoiceover();
    const raw = atob(base64);
    const buf = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
    const blob = new Blob([buf], { type: "audio/mpeg" });
    voiceObjectUrl = URL.createObjectURL(blob);
    voiceAudio = new Audio(voiceObjectUrl);
    voiceAudio.addEventListener("ended", () => {
      if (voiceObjectUrl) URL.revokeObjectURL(voiceObjectUrl);
      voiceObjectUrl = null;
      voiceAudio = null;
    });
    return voiceAudio.play();
  }

  function pickMime() {
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
    ];
    for (const t of candidates) {
      if (MediaRecorder.isTypeSupported(t)) return t;
    }
    return "";
  }

  function setStatus(html, isError) {
    statusEl.innerHTML = html;
    statusEl.className = isError ? "err" : "";
  }

  function clearResults() {
    stopVoiceover();
    resultsEl.innerHTML = "";
    narrationEl.textContent = "";
    narrationMetaEl.textContent = "";
  }

  async function loadConfig() {
    try {
      const resp = await fetch("/config");
      if (!resp.ok) return;
      const cfg = await resp.json();
      applyConfig(cfg);
    } catch (_err) {
      // Keep default English copy when config is unavailable.
    }
  }

  async function start() {
    clearResults();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    const mimeType = pickMime();
    mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    mediaRecorder.start(200);
    recording = true;
    setRecordingUi(true);
    toggle.textContent = uiText.buttonStop;
    setStatus(uiText.statusRecording);
  }

  async function stopAndAnalyze() {
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      recording = false;
      setRecordingUi(false);
      toggle.textContent = uiText.buttonStart;
      return;
    }

    await new Promise((resolve) => {
      mediaRecorder.addEventListener("stop", resolve, { once: true });
      mediaRecorder.stop();
    });

    mediaRecorder.stream.getTracks().forEach((t) => t.stop());
    recording = false;
    setRecordingUi(false);
    toggle.disabled = true;
    toggle.textContent = uiText.buttonStart;
    setStatus(uiText.statusAnalyzing);

    const blobType = mediaRecorder.mimeType || "audio/webm";
    const blob = new Blob(chunks, { type: blobType });
    const ext = blobType.includes("mp4") ? "m4a" : "webm";
    const form = new FormData();
    form.append("audio", blob, `recording.${ext}`);

    try {
      const resp = await fetch("/analyze", { method: "POST", body: form });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setStatus(data.error || uiText.statusRequestError, true);
        return;
      }
      setStatus("");
      if (data.narration) {
        narrationEl.textContent = data.narration;
      }
      const meta = [];
      if (data.narrationSource === "openai") meta.push(uiText.metaTextOpenAI);
      else if (data.narrationSource === "creative") meta.push(uiText.metaTextOffline);
      if (data.voiceoverSource === "openai") meta.push(uiText.metaVoiceOpenAI);
      else if (data.voiceoverSource === "hume") meta.push(uiText.metaVoiceHume);
      narrationMetaEl.textContent = meta.join(" · ");
      (data.items || []).forEach((row) => {
        const li = document.createElement("li");
        li.textContent = row.display || `${row.nameEn}: ${row.percent}%`;
        resultsEl.appendChild(li);
      });
      if (data.voiceover?.base64) {
        playMp3Base64(data.voiceover.base64).catch(() => {
          console.warn("Autoplay was blocked or audio output is muted.");
        });
      }
    } catch (e) {
      setStatus(e.message || uiText.statusNetworkError, true);
    } finally {
      toggle.disabled = false;
    }
  }

  toggle.addEventListener("click", async () => {
    if (!recording) {
      try {
        await start();
      } catch (e) {
        setStatus(e.message || uiText.statusMicError, true);
        recording = false;
        setRecordingUi(false);
        toggle.textContent = uiText.buttonStart;
      }
      return;
    }
    await stopAndAnalyze();
  });

  loadConfig();
})();
