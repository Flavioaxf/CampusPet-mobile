import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, Plus, Loader2, Droplet, Wheat, 
  AlertCircle, CheckCircle2, X, Send, 
  Map as MapIcon, History, FileText, AlertTriangle
} from "lucide-react";
import { collection, getDocs, addDoc, query, where, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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
  position: [number, number];
}

export function Inspection() {
  const navigate = useNavigate();
  const [points, setPoints] = useState<FeedingPoint[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de Interação do Mapa
  const [isAddMode, setIsAddMode] = useState(false);
  const [clickCoords, setClickCoords] = useState<[number, number] | null>(null);

  // Estados dos Modais (Bottom Sheets)
  const [actionChoiceOpen, setActionChoiceOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<FeedingPoint | null>(null);
  const [isAddingPoint, setIsAddingPoint] = useState(false);
  const [isAddingOccurrence, setIsAddingOccurrence] = useState(false);

  // Formulários
  const [newPointForm, setNewPointForm] = useState({ name: "", type: "Ambos", description: "" });
  const [occurrenceForm, setOccurrenceForm] = useState({ tipo: "Ferimento / Doença", descricao: "" });
  const [refillForm, setRefillForm] = useState({ foodAdded: false, waterAdded: false, note: "" });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Ocorrências Geolocalizadas Ativas
  const [ocorrenciasAtivas, setOcorrenciasAtivas] = useState<any[]>([]);

  useEffect(() => {
    // 1. Carregar Pontos Fixos de Alimentação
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
            position: data.position || CENTER_MAP,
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

    // 2. Escutar Ocorrências em Tempo Real (Substitui o OcorrenciaService)
    const qDenuncias = query(collection(db, "denuncias"), where("status", "==", "Pendente"));
    const unsubscribe = onSnapshot(qDenuncias, (snapshot) => {
      const ocorrencias = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOcorrenciasAtivas(ocorrencias);
    });

    return () => unsubscribe();
  }, []);

  // Escutador de toques no mapa
  function MapClickHandler() {
    useMapEvents({
      click(e) {
        if (isAddMode) {
          setClickCoords([e.latlng.lat, e.latlng.lng]);
          setActionChoiceOpen(true); // Abre o menu de escolha (Ponto vs Ocorrência)
          setIsAddMode(false);
        }
      },
    });
    return null;
  }

  // ENVIAR NOVO PONTO
  const handleRequestNewPoint = async () => {
    if (!newPointForm.name || !clickCoords) return;
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário";

      await addDoc(collection(db, "aprovacoes"), {
        type: "NOVO_PONTO",
        requestedBy: userName,
        requestedAt: new Date().toISOString(),
        status: "Pendente",
        newData: { ...newPointForm, position: clickCoords }
      });

      setSuccessMsg("Ponto enviado para aprovação!");
      setTimeout(() => resetForms(), 3000);
    } catch (e) { console.error(e); } finally { setIsSubmitting(false); }
  };

  // ENVIAR NOVA OCORRÊNCIA NO MAPA
  const handleRequestOccurrence = async () => {
    if (!occurrenceForm.descricao || !clickCoords) return;
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário";

      await addDoc(collection(db, "denuncias"), {
        tipo: occurrenceForm.tipo,
        descricao: occurrenceForm.descricao,
        localizacao: "Marcado no Mapa de Campo",
        position: clickCoords, // Coordenadas para o mapa ler
        coordenadas: { lat: clickCoords[0], lng: clickCoords[1] }, // Backup formato objeto
        data: new Date().toISOString(),
        status: "Pendente",
        author: userName
      });

      setSuccessMsg("Alerta registado no mapa!");
      setTimeout(() => resetForms(), 3000);
    } catch (e) { console.error(e); } finally { setIsSubmitting(false); }
  };

  // REGISTAR ABASTECIMENTO
  const handleSaveRefill = async () => {
    if (!selectedPoint) return;
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      await addDoc(collection(db, "pontos_alimentacao", selectedPoint.id, "registros"), {
        action: "Abastecimento / Verificação",
        foodAdded: refillForm.foodAdded,
        waterAdded: refillForm.waterAdded,
        note: refillForm.note,
        author: user?.displayName || user?.email || "Voluntário",
        date: new Date().toISOString()
      });
      setSuccessMsg("Check-in confirmado!");
      setTimeout(() => resetForms(), 3000);
    } catch (e) { console.error(e); } finally { setIsSubmitting(false); }
  };

  const resetForms = () => {
    setSuccessMsg(""); setActionChoiceOpen(false); setIsAddingPoint(false); setIsAddingOccurrence(false); setSelectedPoint(null); setClickCoords(null);
    setNewPointForm({ name: "", type: "Ambos", description: "" });
    setOccurrenceForm({ tipo: "Ferimento / Doença", descricao: "" });
    setRefillForm({ foodAdded: false, waterAdded: false, note: "" });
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
          onClick={() => { setIsAddMode(!isAddMode); resetForms(); }}
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg transition-all active:scale-95 ${isAddMode ? 'bg-rose-600 shadow-rose-600/20' : 'bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-500'}`}
        >
          {isAddMode ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </header>

      {/* ÁREA DO MAPA LEAFLET */}
      <div className="flex-1 relative m-4 rounded-3xl border border-white/5 overflow-hidden shadow-2xl z-0 min-h-[50vh]">
        {isAddMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[500] bg-blue-600 text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center gap-2 animate-bounce pointer-events-none whitespace-nowrap">
            📍 Toque no local desejado
          </div>
        )}

        <MapContainer 
          center={CENTER_MAP} zoom={18} maxZoom={22} scrollWheelZoom={true} zoomControl={false} 
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} 
          className={isAddMode ? 'cursor-crosshair' : ''}
        >
          <TileLayer attribution='&copy; Google Satélite' url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}" maxNativeZoom={21} maxZoom={22} />
          <MapClickHandler />

          {/* RENDERIZA PONTOS DE ALIMENTAÇÃO */}
          {points.map((point) => (
            <Marker key={point.id} position={point.position} icon={point.type === "Água" ? icons.water : icons.food} eventHandlers={{ click: () => setSelectedPoint(point) }} />
          ))}

          {/* RENDERIZA OCORRÊNCIAS (Aceita formato de array 'position' ou objeto 'coordenadas') */}
          {ocorrenciasAtivas.map((occ) => {
            const pos = occ.position || (occ.coordenadas ? [occ.coordenadas.lat, occ.coordenadas.lng] : null);
            if (!pos) return null;
            return (
              <Marker key={occ.id} position={pos} icon={icons.occurrence}>
                <Popup>
                  <div className="p-2.5 font-sans text-slate-900 w-[240px] flex flex-col gap-2">
                    <div className="flex justify-between items-start border-b border-slate-200 pb-1.5">
                      <h3 className="font-extrabold text-rose-600 text-sm leading-tight max-w-[150px]">🚨 {occ.tipo || "Emergência"}</h3>
                    </div>
                    <div className="text-xs leading-relaxed text-slate-700">
                      <p className="italic bg-slate-50 p-1.5 rounded border border-slate-100 max-h-[80px] overflow-y-auto mt-0.5">{occ.descricao}</p>
                    </div>
                    <div className="text-[10px] text-slate-400 flex flex-col gap-0.5 border-t border-slate-100 pt-1.5">
                      <p><strong>Reportado por:</strong> {occ.author}</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        
        {loading && (
          <div className="absolute inset-0 z-[400] bg-[#020617]/50 flex flex-col items-center justify-center backdrop-blur-sm">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
            <p className="text-xs font-bold text-slate-300">Sincronizando satélite...</p>
          </div>
        )}
      </div>

      <div className="px-6 mb-4 z-10">
        <p className="text-[10px] text-center font-bold text-slate-500 uppercase tracking-widest">Toque nos ícones para interagir</p>
      </div>

      {/* MODAL 0: ESCOLHER AÇÃO (Aparece ao clicar no mapa) */}
      <AnimatePresence>
        {actionChoiceOpen && clickCoords && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={resetForms}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-black text-white text-center mb-6">O que deseja registar aqui?</h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => { setActionChoiceOpen(false); setIsAddingPoint(true); }} className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex flex-col items-center gap-3 text-blue-400 hover:bg-blue-600/20 transition-colors">
                  <MapPin className="w-8 h-8" />
                  <span className="text-xs font-bold text-center leading-tight">Sugerir Ponto<br/>de Alimentação</span>
                </button>
                <button onClick={() => { setActionChoiceOpen(false); setIsAddingOccurrence(true); }} className="p-4 bg-rose-600/10 border border-rose-500/20 rounded-2xl flex flex-col items-center gap-3 text-rose-400 hover:bg-rose-600/20 transition-colors">
                  <AlertTriangle className="w-8 h-8" />
                  <span className="text-xs font-bold text-center leading-tight">Registar<br/>Ocorrência / SOS</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 1: REGISTAR OCORRÊNCIA NO MAPA */}
      <AnimatePresence>
        {isAddingOccurrence && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={resetForms}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={resetForms} className="absolute top-4 right-4 w-8 h-8 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full flex items-center justify-center"><X className="w-4 h-4" /></button>
              
              {successMsg ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4"><CheckCircle2 className="w-8 h-8 text-emerald-400" /></div>
                  <h3 className="text-xl font-black text-white">{successMsg}</h3>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-white flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-rose-500" /> Emergência no Local</h3>
                  <select value={occurrenceForm.tipo} onChange={e => setOccurrenceForm({ ...occurrenceForm, tipo: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none">
                    <option value="Ferimento / Doença">Animal Ferido / Doente</option>
                    <option value="Abandono Recente">Abandono Recente</option>
                    <option value="Comportamento Agressivo">Agressividade / Risco</option>
                  </select>
                  <textarea value={occurrenceForm.descricao} onChange={e => setOccurrenceForm({ ...occurrenceForm, descricao: e.target.value })} rows={3} placeholder="Descreva a situação que está a ver..." className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none resize-none" />
                  <button onClick={handleRequestOccurrence} disabled={isSubmitting || !occurrenceForm.descricao} className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} Emitir Alerta Global
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: CHECK-IN DE ABASTECIMENTO */}
      <AnimatePresence>
        {selectedPoint && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={resetForms}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={resetForms} className="absolute top-4 right-4 w-8 h-8 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full flex items-center justify-center"><X className="w-4 h-4" /></button>
              {successMsg ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4"><CheckCircle2 className="w-8 h-8 text-emerald-400" /></div>
                  <h3 className="text-xl font-black text-white">{successMsg}</h3>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-6 pr-8">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0"><MapPin className="w-6 h-6" /></div>
                    <div>
                      <h3 className="text-lg font-black text-white leading-tight">{selectedPoint.name}</h3>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Ponto de {selectedPoint.type}</p>
                    </div>
                  </div>
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setRefillForm(f => ({ ...f, foodAdded: !f.foodAdded }))} className={`py-4 rounded-2xl font-bold text-sm flex flex-col items-center gap-2 border ${refillForm.foodAdded ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-400" : "bg-slate-950 border-white/5 text-slate-400"}`}><Wheat className="w-6 h-6" /> Ração</button>
                      <button onClick={() => setRefillForm(f => ({ ...f, waterAdded: !f.waterAdded }))} className={`py-4 rounded-2xl font-bold text-sm flex flex-col items-center gap-2 border ${refillForm.waterAdded ? "bg-blue-600/20 border-blue-500/50 text-blue-400" : "bg-slate-950 border-white/5 text-slate-400"}`}><Droplet className="w-6 h-6" /> Água</button>
                    </div>
                    <textarea value={refillForm.note} onChange={e => setRefillForm({ ...refillForm, note: e.target.value })} rows={2} placeholder="Relatório (Opcional)" className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none resize-none" />
                    <button onClick={handleSaveRefill} disabled={isSubmitting || (!refillForm.foodAdded && !refillForm.waterAdded && !refillForm.note)} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg">
                      {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <History className="w-5 h-5" />} Confirmar Verificação
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: SOLICITAR NOVO PONTO */}
      <AnimatePresence>
        {isAddingPoint && (
          <div className="fixed inset-0 z-[2000] flex items-end justify-center px-4 pb-4" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={resetForms}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="w-full max-w-[390px] bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={resetForms} className="absolute top-4 right-4 w-8 h-8 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full flex items-center justify-center"><X className="w-4 h-4" /></button>
              {successMsg ? (
                <div className="flex flex-col items-center text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4"><CheckCircle2 className="w-8 h-8 text-emerald-400" /></div>
                  <h3 className="text-xl font-black text-white">{successMsg}</h3>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-white flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-400" /> Solicitar Ponto</h3>
                  <input type="text" placeholder="Nome do Local (Ex: Atrás do Bloco B)" value={newPointForm.name} onChange={e => setNewPointForm({ ...newPointForm, name: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none" />
                  <select value={newPointForm.type} onChange={e => setNewPointForm({ ...newPointForm, type: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none">
                    <option value="Ambos">Comida e Água</option>
                    <option value="Ração">Apenas Ração</option>
                    <option value="Água">Apenas Bebedouro</option>
                  </select>
                  <textarea rows={2} placeholder="Descrição ou ponto de referência..." value={newPointForm.description} onChange={e => setNewPointForm({ ...newPointForm, description: e.target.value })} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none resize-none" />
                  <button onClick={handleRequestNewPoint} disabled={isSubmitting || !newPointForm.name} className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} Enviar Pedido
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}