"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  Camera,
  MapPin,
  Upload,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  FileText,
  Video,
  Image as ImageIcon,
  Loader2,
  Navigation,
  Info,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import DynamicLocationPicker from "@/components/map/DynamicLocationPicker";

interface UploadedFilePreview {
  file: File;
  previewUrl: string;
  isVideo: boolean;
}

export default function CitizenReportPage() {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [category, setCategory] = useState("pothole");
  const [description, setDescription] = useState("");
  const [addressText, setAddressText] = useState("100ft Road, Indiranagar, Bengaluru");
  const [coordinates, setCoordinates] = useState({ lat: 12.9716, lng: 77.6412 });
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // File Upload State
  const [files, setFiles] = useState<UploadedFilePreview[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    referenceNumber: string;
    clusterCode: string;
    isDuplicate: boolean;
    isNewCluster: boolean;
    matchReason: string;
    mediaCount: number;
  } | null>(null);

  const categories = [
    { id: "pothole", label: "Pothole / Damaged Road", icon: "🕳️", desc: "Craters, bitumen cracks, uneven asphalt" },
    { id: "waterlogging", label: "Waterlogging / Flooding", icon: "🌊", desc: "Underpass overflow, clogged drains, monsoon inundation" },
    { id: "accident", label: "Road Accident", icon: "🚨", desc: "Vehicular collisions, pedestrian hazards, rollover" },
    { id: "streetlight", label: "Broken Streetlight", icon: "💡", desc: "Non-functional poles, dark accident-prone blackspots" },
    { id: "tree", label: "Fallen Tree", icon: "🌳", desc: "Collapsed branches, blocked lanes, power line hazard" },
    { id: "blockage", label: "Road Blockage", icon: "🚧", desc: "Stalled buses, construction debris, unauthorized barricades" },
    { id: "transport", label: "Public Transport Safety", icon: "🚌", desc: "Bus stop hazards, unsafe transit boarding points" },
    { id: "other", label: "Other Civic Issues", icon: "⚠️", desc: "Garbage dumps, open manholes, damaged footpaths" },
  ];

  // GPS Capture
  const handleAutoGPS = () => {
    setIsLocating(true);
    setGpsError(null);

    if (!("geolocation" in navigator)) {
      setGpsError("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoordinates({ lat, lng });
        setAddressText(`Detected GPS: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`);
        setIsLocating(false);
      },
      (error) => {
        console.warn("GPS error:", error);
        setGpsError("GPS permission denied or timed out. Defaulted to Indiranagar corridor. You can manually adjust the pin on the map.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  // File Handling
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    if (!e.target.files) return;

    const newFiles: UploadedFilePreview[] = [];
    const maxFiles = 4;

    if (files.length + e.target.files.length > maxFiles) {
      setFileError(`You can upload a maximum of ${maxFiles} evidence attachments.`);
      return;
    }

    Array.from(e.target.files).forEach((file) => {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");

      if (!isImage && !isVideo) {
        setFileError(`File "${file.name}" has an unsupported format. Please upload JPG, PNG, WEBP, or MP4.`);
        return;
      }

      const maxSize = isVideo ? 25 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        setFileError(`File "${file.name}" exceeds the ${isVideo ? "25MB" : "10MB"} limit.`);
        return;
      }

      newFiles.push({
        file,
        previewUrl: URL.createObjectURL(file),
        isVideo,
      });
    });

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  // Submit to Backend
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("description", description);
      formData.append("latitude", coordinates.lat.toString());
      formData.append("longitude", coordinates.lng.toString());
      formData.append("addressText", addressText);

      files.forEach((f) => {
        formData.append("files", f.file);
      });

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Submission failed");
      }

      const result = await res.json();
      setSubmissionResult(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit report";
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmissionResult(null);
    setCurrentStep(1);
    setDescription("");
    setFiles([]);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-2">
      {/* Step Indicator Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-xs font-semibold text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />
          Zero-Friction Citizen Safety Portal
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Report a Civic Hazard</h1>
        <p className="text-xs text-slate-400">
          Submit photos, GPS coordinates and details. Automatic duplicate detection aggregates identical issues.
        </p>

        {/* Progress Bar */}
        {!submissionResult && (
          <div className="flex items-center justify-between max-w-sm mx-auto pt-3 text-xs">
            {["1. Category", "2. Details", "3. Location", "4. Review"].map((lbl, idx) => (
              <span
                key={lbl}
                className={`font-semibold transition-colors ${
                  currentStep === idx + 1
                    ? "text-cyan-400 font-bold"
                    : currentStep > idx + 1
                    ? "text-emerald-400"
                    : "text-slate-500"
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Submission Success Screen */}
      {submissionResult ? (
        <Card className="p-8 text-center space-y-6 border-emerald-500/40 glow-high">
          <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-500/40 mx-auto flex items-center justify-center text-emerald-400 shadow-xl">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Report Successfully Logged!</h2>
            <p className="text-xs text-slate-300">
              Your submission has been securely written to the CivicShield grid. Save your reference number to track field resolution:
            </p>
            <div className="font-mono text-lg font-black text-cyan-400 bg-surface-300 py-2.5 px-6 rounded-xl inline-block border border-border shadow-inner">
              {submissionResult.referenceNumber}
            </div>
          </div>

          {/* Duplicate Detection Feedback Banner */}
          {submissionResult.isDuplicate ? (
            <div className="p-4 rounded-xl bg-orange-950/40 border border-orange-500/40 text-left space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold text-orange-300 uppercase tracking-wider">
                  AI Spatial Deduplication Activated
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Your report matched existing cluster <strong className="text-cyan-400">#{submissionResult.clusterCode}</strong> ({submissionResult.matchReason}). It has been merged as supporting evidence, elevating the cluster&apos;s priority queue!
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-left space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  New Incident Cluster Created
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                A new incident cluster <strong className="text-cyan-400">#{submissionResult.clusterCode}</strong> has been opened. Our municipal dispatch engine has notified the corresponding department.
              </p>
            </div>
          )}

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={resetForm}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-xs font-semibold text-slate-200 transition-colors"
            >
              Report Another Incident
            </button>
            <Link
              href={`/citizen/track?ref=${submissionResult.referenceNumber}`}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>Track Live Complaint Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* STEP 1: CATEGORY SELECTION */}
          {currentStep === 1 && (
            <Card className="p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Step 1: Select Incident Category
                </h2>
                <p className="text-xs text-slate-400">
                  Pick the category that best describes the civic problem you observed.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                      category === cat.id
                        ? "bg-cyan-600/15 border-cyan-500 text-white shadow-md ring-1 ring-cyan-500"
                        : "bg-surface-200 border-border text-slate-300 hover:bg-surface-50"
                    }`}
                  >
                    <span className="text-2xl shrink-0 p-1 bg-surface-300 rounded-lg border border-border/80">
                      {cat.icon}
                    </span>
                    <div>
                      <span className="text-xs font-bold block text-white">{cat.label}</span>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{cat.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-md"
                >
                  <span>Continue to Description</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          )}

          {/* STEP 2: DESCRIPTION & EVIDENCE */}
          {currentStep === 2 && (
            <Card className="p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Step 2: Incident Details & Evidence
                </h2>
                <p className="text-xs text-slate-400">
                  Provide factual details. Upload photographs or short video clips if available.
                </p>
              </div>

              {/* Text Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Deep crater pothole across Indiranagar 100ft road near junction. 2-wheelers skidding frequently..."
                  className="w-full p-3.5 bg-surface-300 border border-border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 leading-relaxed"
                />
              </div>

              {/* Media Upload Area */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block">
                  Media Evidence (Photographs / Short Videos)
                </label>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border hover:border-cyan-500/60 rounded-xl p-6 text-center space-y-2 cursor-pointer transition-colors bg-surface-300/40"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-full bg-surface-200 mx-auto flex items-center justify-center text-cyan-400">
                    <Camera className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-200 font-medium">Click to select photos or videos</p>
                  <p className="text-[11px] text-slate-500">
                    JPEG, PNG, WEBP (≤10MB) or MP4, WEBM (≤25MB). Max 4 files.
                  </p>
                </div>

                {fileError && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{fileError}</span>
                  </p>
                )}

                {/* Previews Grid */}
                {files.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {files.map((item, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-lg overflow-hidden border border-border group bg-surface-200 aspect-video flex items-center justify-center"
                      >
                        {item.isVideo ? (
                          <div className="flex flex-col items-center gap-1 text-slate-300 p-2">
                            <Video className="w-6 h-6 text-cyan-400" />
                            <span className="text-[10px] font-mono truncate max-w-[80px]">
                              {item.file.name}
                            </span>
                          </div>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.previewUrl}
                            alt="Evidence preview"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(idx);
                          }}
                          className="absolute top-1 right-1 p-1 bg-red-600/90 text-white rounded-full hover:bg-red-500 transition-colors shadow"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 bg-surface-50 hover:bg-surface-300 border border-border text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={!description.trim()}
                  onClick={() => setCurrentStep(3)}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-md"
                >
                  <span>Continue to Location</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          )}

          {/* STEP 3: GPS LOCATION */}
          {currentStep === 3 && (
            <Card className="p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Step 3: Capture Incident Location
                </h2>
                <p className="text-xs text-slate-400">
                  Pinpoint where the hazard exists. Use auto-GPS or drag the interactive map marker.
                </p>
              </div>

              {/* Auto-GPS Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-200 border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                    <Navigation className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Auto-Detect Device GPS</span>
                    <span className="text-[11px] text-slate-400">Captures browser coordinates with high precision</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAutoGPS}
                  disabled={isLocating}
                  className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                >
                  {isLocating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Capture GPS</span>
                    </>
                  )}
                </button>
              </div>

              {gpsError && (
                <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{gpsError}</span>
                </div>
              )}

              {/* Interactive Leaflet Location Picker */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block">
                  Interactive OpenStreetMap Location Pin
                </label>
                <DynamicLocationPicker
                  latitude={coordinates.lat}
                  longitude={coordinates.lng}
                  onLocationSelect={(lat, lng) => {
                    setCoordinates({ lat, lng });
                    setAddressText(`Custom Pin: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`);
                  }}
                  height="260px"
                />
              </div>

              {/* Address / Landmark Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Street Name / Landmark Fallback
                </label>
                <div className="flex items-center gap-2 p-3 bg-surface-300 border border-border rounded-lg text-xs text-white">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <input
                    type="text"
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    placeholder="Enter street, crossing, or landmark..."
                    className="w-full bg-transparent focus:outline-none text-xs text-white"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Coordinates: Lat {coordinates.lat.toFixed(5)}, Lng {coordinates.lng.toFixed(5)}
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 bg-surface-50 hover:bg-surface-300 border border-border text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-md"
                >
                  <span>Review Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          )}

          {/* STEP 4: REVIEW & SUBMIT */}
          {currentStep === 4 && (
            <Card className="p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Step 4: Review & Final Confirmation
                </h2>
                <p className="text-xs text-slate-400">
                  Confirm the incident information before submitting to the municipal grid.
                </p>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-surface-200 border border-border text-xs divide-y divide-border/60">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Category:</span>
                  <span className="font-bold text-white capitalize">{category}</span>
                </div>
                <div className="py-2 space-y-1">
                  <span className="text-slate-400 block">Description:</span>
                  <p className="text-slate-200 italic">&quot;{description}&quot;</p>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Location:</span>
                  <span className="text-cyan-300 font-medium text-right max-w-[280px]">{addressText}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Coordinates:</span>
                  <span className="font-mono text-slate-300">
                    {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Attached Evidence:</span>
                  <span className="font-semibold text-emerald-400">
                    {files.length > 0 ? `${files.length} attachment(s)` : "None uploaded"}
                  </span>
                </div>
              </div>

              {/* Deduplication Notice */}
              <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs flex items-start gap-2.5 text-cyan-200">
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Our backend spatial engine will compare your coordinates against existing reports within 50m to automatically group identical incidents.
                </span>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 bg-surface-50 hover:bg-surface-300 border border-border text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white rounded-lg text-xs font-black flex items-center gap-2 transition-all shadow-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting & Deduplicating...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Confirm & Submit Report</span>
                    </>
                  )}
                </button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
