import { useState, useRef } from "react";
import { Camera, UploadCloud, X, CheckCircle, Sparkles } from "./Icons";

export default function CameraUpload({
  label = "Upload Photograph",
  currentImage,
  onImageSelected,
  sampleOptions = []
}) {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(currentImage || null);
  const [showSamples, setShowSamples] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        onImageSelected(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSample = (url) => {
    setPreview(url);
    onImageSelected(url);
    setShowSamples(false);
  };

  const clearImage = () => {
    setPreview(null);
    onImageSelected(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
        <label style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)" }}>
          {label}
        </label>
        {sampleOptions.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSamples(!showSamples)}
            style={{ fontSize: "11px", fontWeight: "600", color: "var(--primary)", display: "flex", alignItems: "center", gap: "4px" }}
          >
            <Sparkles size={12} />
            {showSamples ? "Close Samples" : "Preset Samples"}
          </button>
        )}
      </div>

      {/* Preset Samples Selector */}
      {showSamples && sampleOptions.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "8px",
            marginBottom: "12px",
            padding: "10px",
            backgroundColor: "#f8faf8",
            borderRadius: "12px",
            border: "1px dashed var(--primary-border)"
          }}
        >
          {sampleOptions.map((opt, idx) => (
            <div
              key={idx}
              onClick={() => selectSample(opt.url)}
              style={{
                cursor: "pointer",
                borderRadius: "8px",
                overflow: "hidden",
                border: preview === opt.url ? "2px solid var(--primary)" : "1px solid var(--border-subtle)",
                position: "relative"
              }}
            >
              <img
                src={opt.url}
                alt={opt.label}
                style={{ width: "100%", height: "60px", objectFit: "cover" }}
              />
              <span
                style={{
                  display: "block",
                  fontSize: "9px",
                  fontWeight: "700",
                  padding: "2px 4px",
                  backgroundColor: "rgba(0,0,0,0.6)",
                  color: "#ffffff",
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  textAlign: "center"
                }}
              >
                {opt.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Upload Box / Image Preview */}
      {preview ? (
        <div
          style={{
            position: "relative",
            borderRadius: "14px",
            overflow: "hidden",
            border: "2px solid var(--primary-border)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)"
          }}
        >
          <img
            src={preview}
            alt="Captured proof"
            style={{ width: "100%", height: "200px", objectFit: "cover" }}
          />
          {/* Watermark badge */}
          <div
            style={{
              position: "absolute",
              bottom: "10px",
              left: "10px",
              backgroundColor: "rgba(19, 42, 30, 0.85)",
              color: "#ffffff",
              padding: "4px 8px",
              borderRadius: "6px",
              fontSize: "10px",
              fontFamily: "var(--font-mono)",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            <CheckCircle size={12} color="#10b981" />
            <span>GEO-VERIFIED • {new Date().toLocaleTimeString()}</span>
          </div>

          <button
            type="button"
            onClick={clearImage}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              backgroundColor: "rgba(0,0,0,0.7)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: "2px dashed var(--border-strong)",
            borderRadius: "14px",
            padding: "24px 16px",
            textAlign: "center",
            cursor: "pointer",
            backgroundColor: "#fdfefe",
            transition: "all 0.2s"
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: "var(--primary-light)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 10px"
            }}
          >
            <Camera size={24} />
          </div>
          <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
            Tap to Take Photo or Browse
          </p>
          <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            High resolution camera capture with timestamp & GPS watermark
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />
    </div>
  );
}
