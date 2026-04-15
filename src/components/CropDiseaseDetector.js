"use client";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { aiAPI } from "@/lib/api";
import { FaCamera, FaSpinner } from "react-icons/fa";

export default function CropDiseaseDetector() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        analyzeDisease(file);
      };
      reader.readAsDataURL(file);
    },
  });

  const analyzeDisease = async (file) => {
    setAnalyzing(true);
    try {
      const res = await aiAPI.detectDisease(file);
      setResult(res.data);
    } catch (error) {
      console.error("Analysis error:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <FaCamera className="text-green-600" />
        AI Crop Disease Detector
      </h3>

      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-green-500"
      >
        <input {...getInputProps()} />
        {image ? (
          <img src={image} alt="Crop" className="max-h-64 mx-auto rounded-lg" />
        ) : (
          <div className="text-gray-500">
            <FaCamera className="text-4xl mx-auto mb-2" />
            <p>Click or drag to upload crop photo</p>
            <p className="text-sm">AI will detect diseases instantly</p>
          </div>
        )}
      </div>

      {analyzing && (
        <div className="mt-4 text-center">
          <FaSpinner className="animate-spin text-3xl text-green-600 mx-auto" />
          <p className="mt-2">AI Analyzing crop health...</p>
        </div>
      )}

      {result && !analyzing && (
        <div className="mt-4 space-y-3">
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex justify-between">
              <span className="font-semibold">Detected:</span>
              <span className="text-red-600 font-bold">{result.disease}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="font-semibold">Confidence:</span>
              <span className="text-green-600">{result.confidence}%</span>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">💊 Treatment:</h4>
            <p className="text-sm">{result.treatment}</p>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">🌱 Prevention:</h4>
            <p className="text-sm">{result.prevention}</p>
          </div>
        </div>
      )}
    </div>
  );
}
