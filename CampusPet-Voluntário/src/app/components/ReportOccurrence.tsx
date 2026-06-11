import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, AlertTriangle, Send, Loader2, 
  CheckCircle2, PawPrint, MapPin, FileText 
} from "lucide-react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { OcorrenciaService } from "@campuspet/core";

// --- COORDENADAS PRECISAS UERN NATAL (CAMPUS POTENGI) ---
const CENTER_MAP: [number, number] = [-5.75465, -35.23960];

// Marcador personalizado institucional de emergência
const pinIcon = new L.DivIcon({
  className: "bg-transparent",
  html: `<div style="background-color: #f43f5e; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid #0f172a; font-size: 15px; box-shadow: 0 4px 8px rgba(0,0,0,0.5);">
            🚨
         </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export function ReportOccurrence() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Lista de animais para o Select
  const [animals, setAnimals] = useState<{ id: string; name: string }[]>([]);

  const [formData, setFormData] = useState({
    animalId: "",
    tipo: "Ferimento / Doença",
    localizacao: "",
    descricao: ""
  });

  const [inputMode, setInputMode] = useState<"manual" | "map">("manual");
  const [markerPos, setMarkerPos] = useState<[number, number] | null>(null);

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        const snap = await getDocs(collection(db, "animais"));
        const loaded = snap.docs.map(doc => ({ id: doc.id, name: doc.data().name || "Sem Nome" }));
        loaded.sort((a, b) => a.name.localeCompare(b.name));
        setAnimals(loaded);
      } catch (e) {
        console.error(e);
      }
    };
    fetchAnimals();
  }, []);

  // Escutador de cliques no mapa
  function MapClickHandler() {
    useMapEvents({
      click(e) {
        const coords: [number, number] = [e.latlng.lat, e.latlng.lng];
        setMarkerPos(coords);
        setFormData(prev => ({
          ...prev,
          localizacao: `Lat: ${coords[0].toFixed(6)}, Lng: ${coords[1].toFixed(6)}`
        }));
      },
    });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário em Campo";

      // Obter o nome do animal para facilitar a leitura no back-office
      const animalName = animals.find(a => a.id === formData.animalId)?.name || "Nenhum animal associado";

      const coords = markerPos ? { lat: markerPos[0], lng: markerPos[1] } : null;

      // 1. Grava na coleção "denuncias" (para compatibilidade com dashboards legados)
      await addDoc(collection(db, "denuncias"), {
        localizacao: formData.localizacao,
        descricao: `[${formData.tipo}] - Animal: ${animalName}. ${formData.descricao}`,
        data: new Date().toISOString(),
        status: "Pendente",
        author: userName,
        animalId: formData.animalId || null,
        coordenadas: coords
      });

      // 2. Grava na coleção "ocorrencias" usando o OcorrenciaService
      const service = new OcorrenciaService(db);
      await service.reportarOcorrencia({
        localizacao: formData.localizacao,
        descricao: formData.descricao,
        tipo: formData.tipo,
        data: new Date().toISOString(),
        status: "PENDENTE",
        author: userName,
        animalId: formData.animalId || null,
        coordenadas: coords
      });

      setIsSuccess(true);
      setTimeout(() => {
        navigate("/"); // Volta para o início após 3 segundos
      }, 3000);
    } catch (error) {
      console.error("Erro ao registrar ocorrência:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">Ocorrência Registada!</h2>
        <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">
          A equipa administrativa foi alertada e esta ocorrência já aparece no painel central de controlo do campus.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      {/* Efeito Visual Avermelhado de Alerta */}
      <div className="absolute top-[10dvh] right-[-20vw] w-80 h-80 bg-rose-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* HEADER */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-40 border-b border-white/[0.03] flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Reportar Ocorrência</h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Alerta de Emergência</p>
        </div>
      </header>

      <div className="p-5 max-w-md mx-auto relative z-10 space-y-6">
        
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-300/90 leading-relaxed font-medium">
            Use este formulário para relatar animais feridos, doentes, fugas, situações de agressividade ou infrações no campus.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4">
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 text-rose-500" /> Tipo de Ocorrência *
              </label>
              <select
                required
                value={formData.tipo}
                onChange={e => setFormData({ ...formData, tipo: e.target.value })}
                className="w-full bg-slate-950/50 border border-white/10 focus:border-rose-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
              >
                <option value="Ferimento / Doença">Ferimento / Doença</option>
                <option value="Fuga / Desaparecimento">Fuga / Desaparecimento</option>
                <option value="Abandono Recente">Abandono Recente no Campus</option>
                <option value="Comportamento Agressivo">Comportamento Agressivo</option>
                <option value="Infração (Maus tratos)">Infração (Maus tratos)</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <PawPrint className="w-3 h-3 text-blue-400" /> Animal Envolvido (Se aplicável)
              </label>
              <select
                value={formData.animalId}
                onChange={e => setFormData({ ...formData, animalId: e.target.value })}
                className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
              >
                <option value="">Não sei / Animal não cadastrado</option>
                {animals.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-emerald-400" /> Localização Exata *
                </label>
                
                {/* Selector de inserção */}
                <div className="flex bg-slate-950 p-0.5 rounded-lg border border-white/5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setInputMode("manual")}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                      inputMode === "manual"
                        ? "bg-rose-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Manual
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode("map");
                      if (!markerPos) {
                        setMarkerPos(CENTER_MAP);
                        setFormData(prev => ({
                          ...prev,
                          localizacao: `Lat: ${CENTER_MAP[0].toFixed(6)}, Lng: ${CENTER_MAP[1].toFixed(6)}`
                        }));
                      }
                    }}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                      inputMode === "map"
                        ? "bg-rose-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Mapa
                  </button>
                </div>
              </div>

              {inputMode === "manual" ? (
                <input
                  required
                  type="text"
                  value={formData.localizacao}
                  onChange={e => setFormData({ ...formData, localizacao: e.target.value })}
                  placeholder="Ex: Estacionamento do Bloco F..."
                  className="w-full bg-slate-950/50 border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
                />
              ) : (
                <div className="space-y-2">
                  <input
                    required
                    readOnly
                    type="text"
                    value={formData.localizacao}
                    placeholder="Clique no mapa para marcar a localização..."
                    className="w-full bg-slate-950/30 border border-white/5 rounded-xl px-4 py-3 text-slate-400 text-sm outline-none cursor-default"
                  />
                  <div className="relative w-full h-[220px] rounded-xl border border-white/10 overflow-hidden z-0 shadow-inner">
                    <MapContainer
                      center={CENTER_MAP}
                      zoom={17}
                      scrollWheelZoom={true}
                      style={{ width: "100%", height: "100%" }}
                    >
                      <TileLayer
                        attribution='&copy; Google Satélite'
                        url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                      />
                      <MapClickHandler />
                      {markerPos && (
                        <Marker position={markerPos} icon={pinIcon} />
                      )}
                    </MapContainer>
                  </div>
                  <p className="text-[9px] text-slate-500 italic">
                    Toque no mapa satélite para posicionar o alerta de emergência.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <FileText className="w-3 h-3 text-slate-400" /> Detalhes da Situação *
              </label>
              <textarea
                required
                rows={4}
                value={formData.descricao}
                onChange={e => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Descreva o estado do animal, a gravidade e quaisquer outros detalhes visíveis."
                className="w-full bg-slate-950/50 border border-white/10 focus:border-rose-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none"
              />
            </div>
          </div>

          <button
            type="submit" disabled={isSubmitting}
            className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            Emitir Alerta de Emergência
          </button>
        </form>
      </div>
    </div>
  );
}