import React, { useState, useRef } from 'react';
import { Camera, Mic, MapPin, Sparkles, AlertCircle, Send, Check, Compass, Loader2 } from 'lucide-react';
import { SEED_IMAGES } from '../constants';

interface IntakeFormProps {
  onSubmit: (data: {
    citizenName: string;
    citizenEmail: string;
    citizenPhone: string;
    description: string;
    imageUrl: string;
    transcript: string | null;
    coordinates: {
      lat: number;
      lng: number;
      address: string;
    };
  }) => Promise<void>;
  submitting: boolean;
}

const PRESETS = [
  { label: 'Pothole (Vasant Kunj)', url: SEED_IMAGES.pothole_before, cat: 'pothole', addr: 'Sector B Main Road, Vasant Kunj, New Delhi 110070', lat: 28.5398, lng: 77.1512, desc: 'Huge crater near sector B pocket 1 gate. Very hazardous in monsoon rain.' },
  { label: 'Streetlight Blackout (Indiranagar)', url: SEED_IMAGES.lights_before, cat: 'streetlight', addr: '12th Main Road Lane behind BDA Complex, Indiranagar, Bengaluru 560038', lat: 12.9719, lng: 77.6412, desc: 'Street lights are out for a week. The lane is dark after sunset, people feel unsafe.' },
  { label: 'Water Pipe Burst (Bandra)', url: SEED_IMAGES.water_before, cat: 'water_leak', addr: 'Carter Road Promenade pavement, Bandra West, Mumbai 400050', lat: 19.0664, lng: 72.8222, desc: 'Water leaking out on the jogging path. Wasting drinking water.' },
  { label: 'Overflowing Waste (Vasant Kunj)', url: SEED_IMAGES.waste_before, cat: 'waste', addr: 'Main Market Road Pocket 8, Vasant Kunj, New Delhi 110070', lat: 28.5412, lng: 77.1543, desc: 'Garbage dump is overflowing onto the main market pathway. Cows eating plastic, foul smell.' }
];

export default function IntakeForm({ onSubmit, submitting }: IntakeFormProps) {
  const [citizenName, setCitizenName] = useState('Rahul Verma');
  const [citizenEmail, setCitizenEmail] = useState('rahul.verma@rwa.org');
  const [citizenPhone, setCitizenPhone] = useState('+91 98112 34567');
  const [description, setDescription] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customImage, setCustomImage] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);
  const [customAddress, setCustomAddress] = useState(PRESETS[0].addr);
  const [customLat, setCustomLat] = useState(PRESETS[0].lat);
  const [customLng, setCustomLng] = useState(PRESETS[0].lng);
  const [isFetchingGPS, setIsFetchingGPS] = useState(false);
  
  const [activeStep, setActiveStep] = useState<number>(-1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PIPELINE_STEPS = [
    'Triage Agent: Analyzing complaint description & media context...',
    'Google Maps Grounding: Resolving exact municipal ward boundaries...',
    'Authority Engine: Matching responsible government department...',
    'Draft Agent: Writing legally grounded grievance (citing Redress SLAs)...',
    'Dispatch Agent: Transmitting official dossier & activating SLA timers...'
  ];

  const handleSelectPreset = (idx: number) => {
    setSelectedPreset(idx);
    const p = PRESETS[idx];
    setCustomImage('');
    setDescription(p.desc);
    setCustomAddress(p.addr);
    setCustomLat(p.lat);
    setCustomLng(p.lng);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result as string);
        setSelectedPreset(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchGPSLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsFetchingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCustomLat(lat);
        setCustomLng(lng);
        setSelectedPreset(null);

        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await response.json();
          if (data && data.display_name) {
            setCustomAddress(data.display_name);
          } else {
            setCustomAddress('Unknown Location');
          }
        } catch (error) {
          console.error('Error fetching address:', error);
          setCustomAddress('Error fetching address');
        } finally {
          setIsFetchingGPS(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to retrieve your location');
        setIsFetchingGPS(false);
      }
    );
  };

  const startVoiceRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      let trans = "This is a complaint regarding an active sewage water leakage opposite Bandra Carter Road park. Water has been spilling since morning and has created an absolute mess.";
      if (selectedPreset !== null) {
        if (selectedPreset === 1) trans = "The streetlights on twelfth main road behind Indiranagar BDA complex have been completely dead for 4 nights. Pitch black darkness.";
        if (selectedPreset === 0) trans = "A massive asphalt pothole has opened up near the main community center gate of Vasant Kunj. It is extremely deep and dangerous.";
      }
      setVoiceTranscript(trans);
      setDescription(trans);
    } else {
      setIsRecording(true);
      setVoiceTranscript(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    let finalImageUrl = customImage;
    if (selectedPreset !== null) {
      finalImageUrl = PRESETS[selectedPreset].url;
    } else if (!finalImageUrl) {
      finalImageUrl = SEED_IMAGES.pothole_before;
    }

    const runPipelineTimer = async () => {
      for (let i = 0; i < PIPELINE_STEPS.length; i++) {
        setActiveStep(i);
        await new Promise(r => setTimeout(r, 900));
      }
    };

    try {
      const pipelinePromise = runPipelineTimer();
      const submitPromise = onSubmit({
        citizenName,
        citizenEmail,
        citizenPhone,
        description,
        imageUrl: finalImageUrl,
        transcript: voiceTranscript,
        coordinates: {
          lat: customLat,
          lng: customLng,
          address: customAddress
        }
      });

      await Promise.all([pipelinePromise, submitPromise]);
      
      setDescription('');
      setSelectedPreset(null);
      setCustomImage('');
      setVoiceTranscript(null);
      setActiveStep(-1);
    } catch (err) {
      console.error(err);
      setActiveStep(-1);
    }
  };

  return (
    <div id="grievance-intake-card" className="bg-white border border-gray-200 rounded-sm flex flex-col h-full font-sans">
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-5 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-sm font-semibold tracking-wide text-gray-900 uppercase">New Civic Report</h2>
        </div>
        <span className="text-[10px] font-mono bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-sm">
          AI Triage Active
        </span>
      </div>

      {submitting && (
        <div className="p-8 flex flex-col justify-center items-center h-[500px] bg-white text-gray-900 animate-fade-in font-sans">
          <div className="relative mb-6 flex justify-center items-center h-16 w-16">
            <Loader2 className="h-10 w-10 text-black animate-spin" />
          </div>
          
          <h3 className="text-sm font-semibold text-black tracking-widest mb-2 uppercase">Deploying Agent Pipeline</h3>
          <p className="text-xs text-gray-500 mb-8 max-w-sm text-center">
            Structuring dossier and transmitting to authorities...
          </p>

          <div className="w-full max-w-md space-y-4 text-xs p-6 border border-gray-200 bg-gray-50">
            {PIPELINE_STEPS.map((step, idx) => {
              const isPast = activeStep > idx;
              const isActive = activeStep === idx;
              return (
                <div key={idx} className="flex items-start space-x-3">
                  <div className="mt-0.5">
                    {isPast ? (
                      <Check className="h-3 w-3 text-black" />
                    ) : isActive ? (
                      <span className="flex h-2 w-2 relative ml-0.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-black"></span>
                      </span>
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-gray-300 inline-block ml-0.5"></span>
                    )}
                  </div>
                  <span className={`leading-relaxed ${isActive ? 'text-black font-semibold' : isPast ? 'text-gray-400' : 'text-gray-500'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!submitting && (
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Citizen Name</label>
              <input
                type="text"
                value={citizenName}
                onChange={e => setCitizenName(e.target.value)}
                className="w-full border border-gray-200 rounded-sm px-3 py-2 text-sm text-gray-900 bg-white focus:border-black outline-none transition"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Citizen Email</label>
              <input
                type="email"
                value={citizenEmail}
                onChange={e => setCitizenEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-sm px-3 py-2 text-sm text-gray-900 bg-white focus:border-black outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2 border-b border-gray-100 pb-2">
              1. Visual Evidence
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(idx)}
                  className={`relative aspect-square rounded-sm overflow-hidden border-2 text-left group transition-all duration-200 ${
                    selectedPreset === idx ? 'border-black' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="w-full h-full object-cover group-hover:scale-105 transition duration-300 referrerPolicy='no-referrer'" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2 flex flex-col justify-end">
                    <span className="text-[10px] font-medium text-white line-clamp-1 leading-tight">{preset.label}</span>
                  </div>
                  {selectedPreset === idx && (
                    <span className="absolute top-2 right-2 bg-white text-black rounded-sm p-0.5">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[10px] text-gray-500">OR UPLOAD CUSTOM PHOTO:</span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-black hover:bg-gray-50 border border-gray-200 rounded-sm transition"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Upload</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>

            {customImage && (
              <div className="mt-3 relative w-32 aspect-square rounded-sm overflow-hidden border-2 border-black">
                <img src={customImage} alt="Custom upload" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCustomImage('')}
                  className="absolute top-1 right-1 bg-white hover:bg-gray-100 text-black border border-gray-200 p-1 text-[10px] leading-none rounded-sm"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2 border-b border-gray-100 pb-2">
              2. Location Data
            </label>
            <div className="flex items-center space-x-2">
              <div className="bg-white border border-gray-200 px-3 py-2 rounded-sm flex items-center space-x-2 text-xs text-gray-800 flex-grow">
                <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={customAddress}
                  onChange={e => setCustomAddress(e.target.value)}
                  className="bg-transparent border-none outline-none w-full text-gray-900 font-sans text-sm placeholder-gray-400"
                  placeholder="Street Address, Ward"
                  required
                />
              </div>
              <button
                type="button"
                onClick={fetchGPSLocation}
                disabled={isFetchingGPS}
                className="shrink-0 bg-gray-50 hover:bg-gray-100 text-gray-700 p-2 rounded-sm border border-gray-200 transition-colors flex items-center justify-center disabled:opacity-50 h-full px-3"
                title="Use Current GPS Location"
              >
                {isFetchingGPS ? <Loader2 className="h-4 w-4 animate-spin" /> : <Compass className="h-4 w-4" />}
                <span className="ml-1 text-xs font-medium">GPS</span>
              </button>
            </div>
            <div className="flex gap-4 mt-2 text-[10px] text-gray-400 font-mono">
              <span>LAT: {customLat.toFixed(4)}</span>
              <span>LNG: {customLng.toFixed(4)}</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2 border-b border-gray-100 pb-2">
              <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
                3. Issue Description
              </label>
              <button
                type="button"
                onClick={startVoiceRecording}
                className={`flex items-center space-x-1.5 px-3 py-1 text-xs rounded-sm border transition duration-200 ${
                  isRecording 
                    ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' 
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>{isRecording ? 'Transcribing...' : 'Dictate'}</span>
              </button>
            </div>

            {isRecording && (
              <div className="bg-gray-50 p-4 rounded-sm flex flex-col items-center justify-center space-y-2 mb-3 border border-gray-200">
                <div className="flex items-center space-x-1.5 h-6">
                  <span className="w-1 bg-red-400 rounded-sm animate-pulse h-3"></span>
                  <span className="w-1 bg-red-400 rounded-sm animate-pulse h-5 delay-75"></span>
                  <span className="w-1 bg-red-400 rounded-sm animate-pulse h-4 delay-100"></span>
                  <span className="w-1 bg-red-400 rounded-sm animate-pulse h-6 delay-150"></span>
                  <span className="w-1 bg-red-400 rounded-sm animate-pulse h-3 delay-300"></span>
                </div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Listening...</span>
              </div>
            )}

            {voiceTranscript && (
              <div className="bg-gray-50 border border-gray-200 p-3 rounded-sm text-xs text-gray-700 mb-3 flex items-start gap-2">
                <div className="mt-0.5 font-bold text-gray-400">T:</div>
                <div className="italic">
                  "{voiceTranscript}"
                </div>
              </div>
            )}

            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full border border-gray-200 rounded-sm px-4 py-3 text-sm text-gray-900 placeholder-gray-400 min-h-[100px] focus:border-black outline-none transition"
              placeholder="Detail the civic grievance..."
              required
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={!description.trim()}
            className="w-full bg-black hover:bg-gray-800 text-white transition font-medium rounded-sm py-3.5 text-sm flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Submit to Authority Engine</span>
          </button>

          <div className="bg-gray-50 border border-gray-200 rounded-sm p-4 flex items-start space-x-2 text-[11px] text-gray-600">
            <AlertCircle className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Evaluation:</strong> Submitting invokes Gemini Triage to parse coordinates, categorize severity, match department contacts, and draft SLA-compliant escalation protocols.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
