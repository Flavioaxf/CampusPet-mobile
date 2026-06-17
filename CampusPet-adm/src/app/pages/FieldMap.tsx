import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { 
  AlertTriangle, Eye, EyeOff, X, Loader2, CheckCircle2, 
  Utensils, Droplets, Plus, Edit2, Trash2, History 
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion, AnimatePresence } from "motion/react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot } from "firebase/firestore";
import { db, auth } from "../../lib/firebase"; 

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
  pending: createIcon("⏳", "#64748b"), // 👇 NOVO ÍCONE PARA PONTOS PENDENTES
};

interface SupplyLog {
  id: string;
  pointName: string;
  action: string;
  foodAdded: boolean;
  waterAdded: boolean;
  note: string;
  photo?: string;
  author: string;
  date: string;
}

export function FieldMap() {
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<any[]>([]);
  const [occurrences, setOccurrences] = useState<any[]>([]); 
  const [pendingPoints, setPendingPoints] = useState<any[]>([]); // 👇 NOVO ESTADO: Pontos Pendentes
  const [supplyLogs, setSupplyLogs] = useState<SupplyLog[]>([]);
  
  // 👇 Adicionado o filtro 'pending'
  const [filters, setFilters] = useState({ water: true, food: true, occurrences: true, pending: true });

  // --- ESTADOS DE CADASTRO, EDIÇÃO E VISUALIZAÇÃO ---
  const [isAddMode, setIsAddMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clickCoords, setClickCoords] = useState<{ lat: number; lng: number } | null>(null);
  
  const [newPoint, setNewPoint] = useState({ name: "", type: "Ração" });
  
  const [editingPoint, setEditingPoint] = useState<{ id: string; name: string; type: string } | null>(null);
  const [deletingPointId, setDeletingPointId] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const fetchMapData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "pontos_alimentacao"));
      const pts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPoints(pts);

      const logsTemp: SupplyLog[] = [];
      for (const pt of pts) {
        const logsSnap = await getDocs(collection(db, "pontos_alimentacao", pt.id, "registros"));
        logsSnap.forEach(docLog => {
          logsTemp.push({ id: docLog.id, pointName: pt.name, ...docLog.data() } as SupplyLog);
        });
      }
      logsTemp.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setSupplyLogs(logsTemp.slice(0, 20));

    } catch (error) {
      console.error("Erro ao sincronizar marcadores do Firebase:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMapData();

    // 1. Escutar Ocorrências (SOS) em Tempo Real
    const qDenuncias = query(collection(db, "denuncias"), where("status", "==", "Pendente"));
    const unsubOccurrences = onSnapshot(qDenuncias, (snapshot) => {
      setOccurrences(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 👇 2. Escutar PONTOS PENDENTES (Solicitações do Voluntário) em Tempo Real
    const qPendentes = query(
      collection(db, "aprovacoes"), 
      where("status", "==", "Pendente"),
      where("type", "==", "NOVO_PONTO")
    );
    const unsubPendentes = onSnapshot(qPendentes, (snapshot) => {
      setPendingPoints(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubOccurrences();
      unsubPendentes();
    };
  }, []);

  function MapClickHandler() {
    useMapEvents({
      click(e) {
        if (isAddMode) {
          setClickCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
          setIsModalOpen(true);
          setIsAddMode(false);
        }
      },
    });
    return null;
  }

  const handleSavePoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clickCoords || !newPoint.name.trim()) return;

    setIsSubmitting(true);
    const gestorLogado = auth.currentUser?.email || "Sistema";

    try {
      await addDoc(collection(db, "pontos_alimentacao"), {
        name: newPoint.name.trim(),
        type: newPoint.type,
        position: [clickCoords.lat, clickCoords.lng],
        status: "Normal",
        lastInspection: "Registrado agora",
        createdBy: gestorLogado 
      });
      setIsModalOpen(false);
      setNewPoint({ name: "", type: "Ração" });
      setClickCoords(null);
      fetchMapData(); 
    } catch (error) {
      console.error("Erro ao gravar ponto:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPoint || !editingPoint.name.trim()) return;

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, "pontos_alimentacao", editingPoint.id), {
        name: editingPoint.name.trim(),
        type: editingPoint.type
      });
      setEditingPoint(null);
      fetchMapData();
    } catch (error) {
      console.error("Erro ao atualizar ponto:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPointId) return;

    setIsSubmitting(true);
    try {
      await deleteDoc(doc(db, "pontos_alimentacao", deletingPointId));
      setDeletingPointId(null);
      fetchMapData();
    } catch (error) {
      console.error("Erro ao remover ponto:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFilter = (key: keyof typeof filters) => setFilters(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Mapa de Campo</h1>
        <p className="text-slate-400">Monitoramento em tempo real via satélite na UERN Natal</p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs font-bold text-blue-400 bg-blue-500/10 w-fit px-3 py-1.5 rounded-lg border border-blue-500/20">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Atualizando coordenadas e logs...
        </div>
      )}

      {/* ESTRUTURA DE FILAS E MAPA */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* COLUNA 1 E 2: MAPA DE SATÉLITE */}
        <div className="xl:col-span-2 relative h-[800px] rounded-xl overflow-hidden border border-white/10 shadow-2xl z-0">
          
          {isAddMode && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[2000] bg-blue-600 text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center gap-3 animate-bounce cursor-pointer" onClick={() => setIsAddMode(false)}>
              📍 Clique no local exato do mapa para fixar o ponto
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs ml-2 hover:bg-white/30">Cancelar</span>
            </div>
          )}

          <MapContainer 
            center={CENTER_MAP} 
            zoom={18} 
            maxZoom={22} 
            scrollWheelZoom={true}
            className={`w-full h-full bg-[#14151a] ${isAddMode ? 'cursor-crosshair' : ''}`}
          >
            <TileLayer
              attribution='&copy; Google Satélite'
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
              maxNativeZoom={21}
              maxZoom={22}
            />
            
            <MapClickHandler />

            {/* RENDERIZAR PONTOS DE ALIMENTAÇÃO FIXOS */}
            {points.map((point) => {
              const isAgua = point.type?.toLowerCase().includes("agua") || point.type?.toLowerCase().includes("água");
              if (isAgua && !filters.water) return null;
              if (!isAgua && !filters.food) return null;

              return (
                <Marker key={point.id} position={point.position} icon={isAgua ? icons.water : icons.food}>
                  <Popup>
                    <div className="p-1 font-sans">
                      <h3 className="font-bold text-slate-900 text-sm mb-0.5">{point.name}</h3>
                      <p className="text-xs text-slate-500">Abastecimento: {point.type}</p>
                      <p className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-200">
                        Registo: {point.createdBy || "Sistema"}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* RENDERIZAR OCORRÊNCIAS */}
            {filters.occurrences && occurrences.map((occ) => {
              const pos = occ.position || (occ.coordenadas ? [occ.coordenadas.lat, occ.coordenadas.lng] : null);
              if (!pos) return null;
              
              return (
                <Marker key={occ.id} position={pos} icon={icons.occurrence}>
                  <Popup>
                    <div className="p-1 font-sans w-[220px]">
                      <h3 className="font-extrabold text-rose-600 text-sm mb-1 leading-tight">🚨 {occ.tipo || "Emergência"}</h3>
                      <p className="text-xs text-slate-700 italic bg-rose-50 p-1.5 rounded border border-rose-100 mb-1 max-h-[80px] overflow-y-auto">{occ.descricao}</p>
                      <p className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-200">
                        Reportado por: {occ.author}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* 👇 RENDERIZAR PONTOS PENDENTES DE APROVAÇÃO */}
            {filters.pending && pendingPoints.map((pt) => {
              const pos = pt.newData?.position;
              if (!pos) return null;
              
              return (
                <Marker key={pt.id} position={pos} icon={icons.pending}>
                  <Popup>
                    <div className="p-1 font-sans w-[200px]">
                      <h3 className="font-extrabold text-slate-600 text-sm mb-1 leading-tight flex items-center gap-1">⏳ Pendente</h3>
                      <p className="text-xs font-bold text-slate-800">{pt.newData.name}</p>
                      <p className="text-[10px] text-slate-500 mb-1">Insumo: {pt.newData.type}</p>
                      <p className="text-xs text-slate-700 italic bg-slate-100 p-1.5 rounded border border-slate-200 mb-2 max-h-[80px] overflow-y-auto">
                        {pt.newData.description || "Nenhuma referência fornecida."}
                      </p>
                      <p className="text-[10px] text-slate-400 border-t border-slate-200 pt-1 mb-2">
                        Sugerido por: {pt.requestedBy}
                      </p>
                      <div className="bg-blue-50 text-blue-600 text-[10px] font-bold text-center p-1.5 rounded-lg border border-blue-100">
                        Aceda à aba "Aprovações" para validar
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          {/* MENU FLUTUANTE DE FILTROS */}
          <div className="absolute bottom-6 right-6 z-[1000] bg-slate-900/95 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-xl w-60">
            <h4 className="text-white font-bold text-sm mb-3 border-b border-white/10 pb-2">Filtros do Mapa</h4>
            <div className="space-y-1">
              <button onClick={() => toggleFilter('water')} className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.water ? 'bg-white/5 text-white' : 'text-slate-500 hover:bg-white/5'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.water ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Bebedouros</span>
                </div>
                {filters.water ? <Eye className="w-3 h-3 text-emerald-400" /> : <EyeOff className="w-3 h-3" />}
              </button>
              <button onClick={() => toggleFilter('food')} className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.food ? 'bg-white/5 text-white' : 'text-slate-500 hover:bg-white/5'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.food ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Comedouros</span>
                </div>
                {filters.food ? <Eye className="w-3 h-3 text-amber-400" /> : <EyeOff className="w-3 h-3" />}
              </button>
              <button onClick={() => toggleFilter('occurrences')} className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.occurrences ? 'bg-white/5 text-white' : 'text-slate-500 hover:bg-white/5'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.occurrences ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Ocorrências / SOS</span>
                </div>
                {filters.occurrences ? <Eye className="w-3 h-3 text-rose-400" /> : <EyeOff className="w-3 h-3" />}
              </button>
              {/* 👇 BOTÃO DE FILTRO DE APROVAÇÕES PENDENTES */}
              <button onClick={() => toggleFilter('pending')} className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.pending ? 'bg-white/5 text-white' : 'text-slate-500 hover:bg-white/5'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.pending ? 'bg-slate-500 shadow-[0_0_8px_rgba(100,116,139,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Novos Pontos (Pendentes)</span>
                </div>
                {filters.pending ? <Eye className="w-3 h-3 text-slate-400" /> : <EyeOff className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* COLUNA 3: PAINEL LATERAL DE MONITORAMENTO */}
        <div className="flex flex-col gap-6"> 
          
          {/* PONTOS CONECTADOS */}
          <GlassCard>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Pontos Conectados</h2>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{points.length} registrados</span>
                </div>
                <button 
                  onClick={() => setIsAddMode(true)}
                  className={`p-2.5 rounded-lg font-bold flex items-center gap-2 transition-all ${isAddMode ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20'}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2 max-h-[250px] overflow-y-auto custom-scrollbar pr-1">
                {points.map((p) => {
                  const isAgua = p.type?.toLowerCase().includes("agua") || p.type?.toLowerCase().includes("água");
                  return (
                    <div key={p.id} className="group p-3 bg-slate-950/40 border border-white/5 hover:bg-white/5 rounded-xl flex items-center justify-between transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isAgua ? <Droplets className="w-4 h-4 text-emerald-400 shrink-0" /> : <Utensils className="w-4 h-4 text-amber-400 shrink-0" />}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-200 leading-tight truncate">{p.name}</p>
                          <p className="text-[9px] text-slate-500 truncate mt-0.5">Por: {p.createdBy || "Sistema"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button onClick={() => setEditingPoint({ id: p.id, name: p.name, type: p.type })} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-colors">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeletingPointId(p.id)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {points.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">Nenhum ponto fixado no mapa.</p>
                )}
              </div>
            </div>
          </GlassCard>

          {/* LOG DE ABASTECIMENTO (AUDITORIA) */}
          <GlassCard className="flex-1 flex flex-col">
            <div className="p-6 flex flex-col h-full">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-400" /> Log de Abastecimento
                </h2>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Histórico de reposição nos pontos físicos</p>
              </div>
              
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[350px] custom-scrollbar pr-1">
                {supplyLogs.map((log) => (
                  <div key={log.id} className="p-3.5 bg-slate-900/50 border border-white/5 rounded-xl flex items-start justify-between gap-3 transition-colors hover:bg-slate-800/50">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-white truncate mb-1">{log.pointName}</h4>
                      <div className="flex gap-1.5 mb-1.5 flex-wrap">
                        {log.foodAdded && <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md flex items-center gap-1"><Utensils className="w-2.5 h-2.5"/> + Ração</span>}
                        {log.waterAdded && <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1"><Droplets className="w-2.5 h-2.5"/> + Água</span>}
                        {(!log.foodAdded && !log.waterAdded) && <span className="text-[9px] font-bold text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-md">Vistoria</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium">Por: <span className="text-slate-300">{log.author}</span> às {new Date(log.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                    {log.photo && (
                      <button 
                        onClick={() => setSelectedPhoto(log.photo!)} 
                        className="px-3 py-2 bg-slate-950 border border-white/10 hover:border-blue-500/50 text-xs font-bold text-blue-400 rounded-lg flex items-center gap-1.5 transition-colors shrink-0 shadow-inner"
                      >
                        <Eye className="w-3.5 h-3.5" /> Ver foto
                      </button>
                    )}
                  </div>
                ))}
                {supplyLogs.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">Nenhum abastecimento registado hoje.</p>
                )}
              </div>
            </div>
          </GlassCard>

        </div>
      </div>

      {/* --- MODAIS EXISTENTES DE CADASTRO E EDIÇÃO --- */}
      <AnimatePresence>
        {isModalOpen && clickCoords && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
                <div>
                  <h2 className="text-xl font-black text-white">📍 Fixar Ponto de Apoio</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Defina o nome do local selecionado.</p>
                </div>
                <button onClick={() => { setIsModalOpen(false); setIsAddMode(false); }} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSavePoint}>
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Ponto / Bloco</label>
                    <input required type="text" value={newPoint.name} onChange={e => setNewPoint({ ...newPoint, name: e.target.value })} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white font-medium outline-none focus:border-blue-500 transition-colors" placeholder="Ex: Entrada do Bloco B" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Insumo Disponível</label>
                    <select value={newPoint.type} onChange={e => setNewPoint({ ...newPoint, type: e.target.value })} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white font-medium outline-none focus:border-blue-500 transition-colors cursor-pointer">
                      <option value="Ração">Comedouro (Ração)</option>
                      <option value="Água">Bebedouro (Água)</option>
                      <option value="Misto">Misto (Água e Ração)</option>
                    </select>
                  </div>
                </div>
                <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50">
                  <button type="button" onClick={() => { setIsModalOpen(false); setIsAddMode(false); }} className="px-5 py-2.5 font-bold text-slate-400 bg-transparent rounded-xl">Cancelar</button>
                  <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Salvar Estação
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingPoint && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
                <div>
                  <h2 className="text-xl font-black text-white flex items-center gap-2"><Edit2 className="w-5 h-5 text-blue-400" /> Editar Ponto</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Atualize as informações do ponto selecionado.</p>
                </div>
                <button onClick={() => setEditingPoint(null)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdatePoint}>
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Ponto / Bloco</label>
                    <input required type="text" value={editingPoint.name} onChange={e => setEditingPoint({ ...editingPoint, name: e.target.value })} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white font-medium outline-none focus:border-blue-500 transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Insumo Disponível</label>
                    <select value={editingPoint.type} onChange={e => setEditingPoint({ ...editingPoint, type: e.target.value })} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white font-medium outline-none focus:border-blue-500 transition-colors cursor-pointer">
                      <option value="Ração">Comedouro (Ração)</option>
                      <option value="Água">Bebedouro (Água)</option>
                      <option value="Misto">Misto (Água e Ração)</option>
                    </select>
                  </div>
                </div>
                <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50">
                  <button type="button" onClick={() => setEditingPoint(null)} className="px-5 py-2.5 font-bold text-slate-400 bg-transparent rounded-xl">Cancelar</button>
                  <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Atualizar Ponto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingPointId && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col text-center p-8">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border bg-rose-500/10 border-rose-500/20 text-rose-500">
                <Trash2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-black text-white mb-2">Remover Ponto?</h2>
              <p className="text-sm font-medium text-slate-400 mb-6 leading-relaxed">
                Tem a certeza que deseja excluir esta estação do mapa? Esta ação não pode ser desfeita.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleConfirmDelete} 
                  disabled={isSubmitting}
                  className="w-full py-3 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sim, Remover Estação"}
                </button>
                <button 
                  onClick={() => setDeletingPointId(null)} 
                  disabled={isSubmitting}
                  className="w-full py-3 bg-transparent hover:bg-white/5 text-slate-400 font-bold rounded-xl transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL GLOBAL PARA VISUALIZAÇÃO DE FOTO DO ABASTECIMENTO */}
      <AnimatePresence>
        {selectedPhoto && (
          <div className="fixed inset-0 z-[4000] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md" onClick={() => setSelectedPhoto(null)}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="relative w-full max-w-lg bg-slate-900 rounded-3xl border border-white/10 overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 inset-x-0 p-4 flex justify-end bg-gradient-to-b from-black/60 to-transparent z-10">
                <button onClick={() => setSelectedPhoto(null)} className="w-10 h-10 bg-black/40 hover:bg-rose-500 border border-white/10 text-white rounded-full flex items-center justify-center transition-all backdrop-blur-md">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <img src={selectedPhoto} alt="Comprovativo do Voluntário" className="w-full h-auto max-h-[80vh] object-contain bg-black" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}