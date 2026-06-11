import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, Plus, Loader2, Droplet, Wheat, 
  AlertCircle, CheckCircle2, X, Send, 
  Map as MapIcon, History, FileText
} from "lucide-react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { OcorrenciaService } from "@campuspet/core";

// --- COORDENADAS PRECISAS UERN NATAL (CAMPUS POTENGI) ---
const CENTER_MAP: [number, number] = [-5.75465, -35.23960];

// --- MARCADORES PERSONALIZADOS INSTITUCIONAIS ---
const createIcon = (emoji: string, color: string) => new L.DivIcon({
  className: "bg-transparent",
  html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid #0f172a; font-size: 15px; box-shadow: 0 4px 8px rgba(0,0,0,0.5);">
            ${emoji}
         </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const icons = {
  water: createIcon("💧", "#10b981"),
  food: createIcon("🍲", "#f59e0b"),
  occurrence: createIcon("⚠️", "#f43f5e"),
};

interface FeedingPoint {
  id: string;
  name: string;
  description: string;
  type: string; 
  position: [number, number]; // Latitude, Longitude
}

export function Inspection() {
  const navigate = useNavigate();
  const [points, setPoints] = useState<FeedingPoint[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de Interação do Mapa
  const [isAddMode, setIsAddMode] = useState(false);
  const [clickCoords, setClickCoords] = useState<[number, number] | null>(null);

  // Estados dos Modais (Bottom Sheets)
  const [selectedPoint, setSelectedPoint] = useState<FeedingPoint | null>(null);
  const [isAddingPoint, setIsAddingPoint] = useState(false);

  // Estado do Formulário de Solicitação de Novo Ponto
  const [newPointForm, setNewPointForm] = useState({ name: "", type: "Ambos", description: "" });
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [successNew, setSuccessNew] = useState(false);

  // Estado do Formulário de Check-in (Reabastecimento)
  const [refillForm, setRefillForm] = useState({ foodAdded: false, waterAdded: false, note: "" });
  const [isSubmittingRefill, setIsSubmittingRefill] = useState(false);
  const [successRefill, setSuccessRefill] = useState(false);

  // Ocorrências Geolocalizadas
  const [ocorrenciasAtivas, setOcorrenciasAtivas] = useState<any[]>([]);

  useEffect(() => {
    const service = new OcorrenciaService(db);
    const unsubscribe = service.observarOcorrenciasAbertas(
      (ocorrencias) => {
        setOcorrenciasAtivas(ocorrencias);
      },
      (err) => {
        console.error("Erro ao observar ocorrências no mapa geral:", err);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const snap = await getDocs(collection(db, "pontos_alimentacao"));
        const loadedPoints: FeedingPoint[] = [];
        
        snap.forEach((doc) => {
          const data = doc.data();
          loadedPoints.push({
            id: doc.id,
            name: data.name || "Ponto Desconhecido",
            description: data.description || "",
            type: data.type || "Ambos",
            position: data.position || CENTER_MAP, // Lê do array [lat, lng]
          });
        });
        setPoints(loadedPoints);
      } catch (error) {
        console.error("Erro ao carregar pontos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
  }, []);

  // Escutador de toques no mapa (Apenas ativo quando clicam no +)
  function MapClickHandler() {
    useMapEvents({
      click(e) {
        if (isAddMode) {
          setClickCoords([e.latlng.lat, e.latlng.lng]);
          setIsAddingPoint(true); // Abre o BottomSheet
          setIsAddMode(false);    // Sai do modo de clique
        }
      },
    });
    return null;
  }

  // Enviar pedido de NOVO ponto para o Admin (Coleção: aprovacoes)
  const handleRequestNewPoint = async () => {
    if (!newPointForm.name || !clickCoords) return;
    setIsSubmittingNew(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário";

      await addDoc(collection(db, "aprovacoes"), {
        type: "NOVO_PONTO",
        requestedBy: userName,
        requestedAt: new Date().toISOString(),
        status: "Pendente",
        newData: {
          ...newPointForm,
          position: clickCoords,
        }
      });

      setSuccessNew(true);
      setTimeout(() => {
        setSuccessNew(false);
        setIsAddingPoint(false);
        setNewPointForm({ name: "", type: "Ambos", description: "" });
        setClickCoords(null);
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmittingNew(false);
    }
  };

  // Registrar Abastecimento no Ponto Selecionado
  const handleSaveRefill = async () => {
    if (!selectedPoint || (!refillForm.foodAdded && !refillForm.waterAdded && !refillForm.note)) return;
    setIsSubmittingRefill(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário";

      await addDoc(collection(db, "pontos_alimentacao", selectedPoint.id, "registros"), {
        action: "Abastecimento / Verificação",
        foodAdded: refillForm.foodAdded,
        waterAdded: refillForm.waterAdded,
        note: refillForm.note,
        author: userName,
        date: new Date().toISOString()
      });

      setSuccessRefill(true);
      setTimeout(() => {
        setSuccessRefill(false);
        setSelectedPoint(null);
        setRefillForm({ foodAdded: false, waterAdded: false, note: "" });
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmittingRefill(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 flex flex-col relative overflow-hidden">
      
      {/* HEADER FIXED */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-[1000] border-b border-white/[0.03] flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white shadow-lg shadow-emerald-900/20">
            <MapIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">Mapa do Campus</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Satélite em Tempo Real</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAddMode(!isAddMode)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg transition-all active:scale-95 ${isAddMode ? 'bg-rose-600 shadow-rose-600/20' : 'bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-500'}`}
        >
          {isAddMode ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </header>

      {/* ÁREA DO MAPA LEAFLET */}
      <div className="flex-1 relative m-4 rounded-3xl border border-white/5 overflow-hidden shadow-2xl z-0 min-h-[50vh]">
        
        {isAddMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[500] bg-blue-600 text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center gap-2 animate-bounce pointer-events-none">
            📍 Toque no local para mapear
          </div>
        )}

        {/* A MÁGICA ESTÁ NO STYLE ABAIXO */}
        <MapContainer 
          center={CENTER_MAP} 
          zoom={18} 
          maxZoom={22} 
          scrollWheelZoom={true}
          zoomControl={false} 
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} 
          className={isAddMode ? 'cursor-crosshair' : ''}
        >
          <TileLayer
            attribution='&copy; Google Satélite'
            url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            maxNativeZoom={21}
            maxZoom={22}
          />
          
          <MapClickHandler />

          {points.map((point) => (
            <Marker 
              key={point.id} 
              position={point.position} 
              icon={point.type === "Água" ? icons.water : icons.food}
              eventHandlers={{
                click: () => setSelectedPoint(point),
              }}
            />
          ))}

          {/* Ocorrências geolocalizadas */}
          {ocorrenciasAtivas
            .filter(o => o.coordenadas && typeof o.coordenadas.lat === 'number' && typeof o.coordenadas.lng === 'number')
            .map((occ) => (
              <Marker 
                key={occ.id} 
                position={[occ.coordenadas.lat, occ.coordenadas.lng]} 
                icon={icons.occurrence}
              >
                <Popup>
                  <div className="p-2.5 font-sans text-slate-900 w-[240px] flex flex-col gap-2">
                    <div className="flex justify-between items-start border-b border-slate-200 pb-1.5">
                      <h3 className="font-extrabold text-rose-600 text-sm leading-tight max-w-[150px]">
                        🚨 {occ.tipo || occ.title || "Emergência"}
                      </h3>
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                        occ.status === "PENDENTE" || occ.status === "Pendente"
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-blue-100 text-blue-800 border border-blue-200"
                      }`}>
                        {occ.status}
                      </span>
                    </div>
                    
                    <div className="text-xs leading-relaxed text-slate-700">
                      <p className="font-semibold text-slate-800">Descrição:</p>
                      <p className="italic bg-slate-50 p-1.5 rounded border border-slate-100 max-h-[80px] overflow-y-auto mt-0.5">
                        {occ.descricao || occ.description || "Sem descrição adicional."}
                      </p>
                    </div>

                    <div className="text-[10px] text-slate-400 flex flex-col gap-0.5 border-t border-slate-100 pt-1.5">
                      <p><strong>Reportado por:</strong> {occ.author || "Anônimo"}</p>
                      <p><strong>Data:</strong> {occ.data ? new Date(occ.data).toLocaleString("pt-BR") : (occ.date ? new Date(occ.date).toLocaleString("pt-BR") : "—")}</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>
        
        {loading && (
          <div className="absolute inset-0 z-[400] bg-[#020617]/50 flex flex-col items-center justify-center backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
            <p className="text-xs font-bold text-slate-300">Sincronizando satélite...</p>
          </div>
        )}
      </div>

      <div className="px-6 mb-4 z-10">
        <p className="text-[10px] text-center font-bold text-slate-500 uppercase tracking-widest">
          Toque nos ícones para reabastecer suprimentos
        </p>
      </div>

      {/* --- MODAL 1: REGISTAR ABASTECIMENTO (CHECK-IN) --- */}
      <AnimatePresence>
        {selectedPoint && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setSelectedPoint(null)}>
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setSelectedPoint(null)} className="absolute top-4 right-4 w-8 h-8 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>

              {successRefill ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">Check-in Registado!</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">Histórico atualizado. O gestor já consegue visualizar esta ação no mapa de controle.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-6 pr-8">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white leading-tight">{selectedPoint.name}</h3>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Ponto de {selectedPoint.type}</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">O que realizou neste ponto?</p>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setRefillForm(f => ({ ...f, foodAdded: !f.foodAdded }))}
                          className={`py-4 rounded-2xl font-bold text-sm transition-all flex flex-col items-center justify-center gap-2 border ${
                            refillForm.foodAdded ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-400" : "bg-slate-950 border-white/5 text-slate-400 hover:bg-white/5"
                          }`}
                        >
                          <Wheat className="w-6 h-6" />
                          Abasteci Ração
                        </button>
                        <button 
                          onClick={() => setRefillForm(f => ({ ...f, waterAdded: !f.waterAdded }))}
                          className={`py-4 rounded-2xl font-bold text-sm transition-all flex flex-col items-center justify-center gap-2 border ${
                            refillForm.waterAdded ? "bg-blue-600/20 border-blue-500/50 text-blue-400" : "bg-slate-950 border-white/5 text-slate-400 hover:bg-white/5"
                          }`}
                        >
                          <Droplet className="w-6 h-6" />
                          Renovei a Água
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <FileText className="w-3 h-3" /> Relatório de Campo / Observação
                      </label>
                      <textarea 
                        value={refillForm.note} onChange={e => setRefillForm({ ...refillForm, note: e.target.value })}
                        rows={2} placeholder="Ex: Limpeza efetuada, local em bom estado..." 
                        className="w-full bg-slate-950 border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none" 
                      />
                    </div>

                    <button 
                      onClick={handleSaveRefill} 
                      disabled={isSubmittingRefill || (!refillForm.foodAdded && !refillForm.waterAdded && !refillForm.note)}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      {isSubmittingRefill ? <Loader2 className="w-5 h-5 animate-spin" /> : <History className="w-5 h-5" />}
                      Confirmar Verificação
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MODAL 2: SOLICITAR NOVO PONTO --- */}
      <AnimatePresence>
        {isAddingPoint && clickCoords && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setIsAddingPoint(false)}>
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setIsAddingPoint(false)} className="absolute top-4 right-4 w-8 h-8 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>

              {successNew ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">Solicitação Enviada!</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">Ponto de coordenadas gravado. Aguarda validação da coordenação para surgir no mapa oficial.</p>
                </div>
              ) : (
                <>
                  <div className="mb-6 pr-8">
                    <h3 className="text-lg font-black text-white leading-tight">Mapear Novo Ponto</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                      <AlertCircle className="w-3 h-3 text-blue-400" /> Requer Validação
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome da Estação *</label>
                      <input 
                        value={newPointForm.name} onChange={e => setNewPointForm({ ...newPointForm, name: e.target.value })}
                        type="text" placeholder="Ex: Atrás do Bloco de Psicologia" 
                        className="w-full bg-slate-950 border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" 
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tipo de Estrutura *</label>
                      <select 
                        value={newPointForm.type} onChange={e => setNewPointForm({ ...newPointForm, type: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
                      >
                        <option value="Ambos">Comida e Água</option>
                        <option value="Ração">Apenas Cocho de Ração</option>
                        <option value="Água">Apenas Bebedouro</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição / Ponto de Referência</label>
                      <textarea 
                        value={newPointForm.description} onChange={e => setNewPointForm({ ...newPointForm, description: e.target.value })}
                        rows={2} placeholder="Próximo aos aparelhos de ar-condicionado..." 
                        className="w-full bg-slate-950 border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none" 
                      />
                    </div>

                    <button 
                      onClick={handleRequestNewPoint} 
                      disabled={isSubmittingNew || !newPointForm.name}
                      className="w-full mt-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      {isSubmittingNew ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                      Solicitar Inclusão
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}