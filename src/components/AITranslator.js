"use client";
import { useState } from "react";
import { aiAPI } from "@/lib/api";
import { FaLanguage, FaVolumeUp, FaCopy, FaCheck } from "react-icons/fa";
import toast from "react-hot-toast";

const languages = [
  { code: "ha", name: "Hausa", native: "Hausa", flag: "🇳🇬" },
  { code: "yo", name: "Yoruba", native: "Yorùbá", flag: "🇳🇬" },
  { code: "ig", name: "Igbo", native: "Igbo", flag: "🇳🇬" },
  { code: "sw", name: "Swahili", native: "Kiswahili", flag: "🇹🇿" },
  { code: "en", name: "English", native: "English", flag: "🇬🇧" },
];

export default function AITranslator({ text }) {
  const [targetLang, setTargetLang] = useState("ha");
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const translateText = async () => {
    if (!text || text.trim() === "") {
      toast.error("No text to translate");
      return;
    }

    setLoading(true);
    try {
      const res = await aiAPI.translate(text, targetLang);
      if (res.data && res.data.translated) {
        setTranslated(res.data.translated);
        toast.success(
          `Translated to ${languages.find((l) => l.code === targetLang)?.native}!`,
        );
      } else {
        setTranslated("Translation unavailable");
      }
    } catch (error) {
      console.error("Translation error:", error);
      toast.error("Translation failed. Please try again.");
      setTranslated("Error translating text");
    } finally {
      setLoading(false);
    }
  };

  const speakText = () => {
    const textToSpeak = translated || text;
    if (!textToSpeak) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const langMap = {
      ha: "ha-NG",
      yo: "yo-NG",
      ig: "ig-NG",
      sw: "sw-KE",
      en: "en-US",
    };
    utterance.lang = langMap[targetLang] || "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = () => {
    const textToCopy = translated || text;
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 shadow-sm">
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <FaLanguage className="text-purple-600 text-lg" />
        <select
          value={targetLang}
          onChange={(e) => {
            setTargetLang(e.target.value);
            setTranslated("");
          }}
          className="border rounded-lg px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.flag} {lang.native} ({lang.name})
            </option>
          ))}
        </select>
        <button
          onClick={translateText}
          disabled={loading}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm disabled:opacity-50 transition flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Translating...
            </>
          ) : (
            <>Translate</>
          )}
        </button>
      </div>

      {/* Original Text */}
      {text && (
        <div className="mb-2">
          <div className="text-xs text-gray-500 mb-1">📝 Original:</div>
          <div className="bg-gray-100 rounded-lg p-3 text-gray-700 text-sm">
            {text}
          </div>
        </div>
      )}

      {/* Translated Text */}
      {translated && (
        <div className="mt-3">
          <div className="flex justify-between items-center mb-1">
            <div className="text-xs text-gray-500">
              🌍 {languages.find((l) => l.code === targetLang)?.native}{" "}
              Translation:
            </div>
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="text-gray-400 hover:text-gray-600 text-xs flex items-center gap-1"
                title="Copy translation"
              >
                {copied ? <FaCheck size={12} /> : <FaCopy size={12} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                onClick={speakText}
                className="text-purple-600 hover:text-purple-700 text-xs flex items-center gap-1"
                title="Listen to translation"
              >
                <FaVolumeUp /> Listen
              </button>
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <p className="text-gray-800 text-sm">{translated}</p>
          </div>
        </div>
      )}

      {/* Language Info */}
      <div className="mt-3 text-xs text-gray-400 flex items-center gap-2 flex-wrap">
        <span>🌍 AI translates to:</span>
        <span>🇳🇬 Hausa</span>
        <span>🇳🇬 Yoruba</span>
        <span>🇳🇬 Igbo</span>
        <span>🇹🇿 Swahili</span>
      </div>
    </div>
  );
}
