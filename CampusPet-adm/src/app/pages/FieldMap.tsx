import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { AlertTriangle, Eye, EyeOff, X, Loader2, CheckCircle2, Utensils, Droplets, Plus, Edit2, Trash2 } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "motion/react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase"; // <-- auth adicionado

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

export function FieldMap() {
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<any[]>([]);
  const [filters, setFilters] = useState({ water: true, food: true, occurrences: true });

  // --- ESTADOS DE CADASTRO E EDIÇÃO ---
  const [isAddMode, setIsAddMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clickCoords, setClickCoords] = useState<{ lat: number; lng: number } | null>(null);
  
  const [newPoint, setNewPoint] = useState({ name: "", type: "Ração" });
  
  // Estados para Edição e Exclusão
  const [editingPoint, setEditingPoint] = useState<{ id: string; name: string; type: string } | null>(null);
  const [deletingPointId, setDeletingPointId] = useState<string | null>(null);

  // Carregar dados
  const fetchMapData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "pontos_alimentacao"));
      setPoints(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Erro ao sincronizar marcadores do Firebase:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMapData();
  }, []);

  // Escutador de cliques no mapa (para criação)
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

  // CREATE: Gravar novo ponto
  const handleSavePoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clickCoords || !newPoint.name.trim()) return;

    setIsSubmitting(true);
    
    // --- AUDITORIA: CAPTURA DO GESTOR LOGADO ---
    const gestorLogado = auth.currentUser?.email || "Sistema";

    try {
      await addDoc(collection(db, "pontos_alimentacao"), {
        name: newPoint.name.trim(),
        type: newPoint.type,
        position: [clickCoords.lat, clickCoords.lng],
        status: "Normal",
        lastInspection: "Registrado agora",
        createdBy: gestorLogado // <-- Injeta quem criou o registo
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

  // UPDATE: Editar ponto existente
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

  // DELETE: Remover ponto existente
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
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Atualizando coordenadas...
        </div>
      )}

      {/* ESTRUTURA DE FILAS E MAPA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUNA 1 E 2: MAPA DE SATÉLITE */}
        <div className="lg:col-span-2 relative h-[600px] rounded-xl overflow-hidden border border-white/10 shadow-2xl z-0">
          
          {isAddMode && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[2000] bg-blue-600 text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center gap-3 animate-bounce cursor-pointer" onClick={() => setIsAddMode(false)}>
              📍 Clique no local exato do mapa para fixar o ponto
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs ml-2 hover:bg-white/30">Cancelar</span>
            </div>
          )}

          <MapContainer 
            center={CENTER_MAP} 
            zoom={19} 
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

            {points.map((point) => {
              if (point.type === "Água" && !filters.water) return null;
              if (point.type === "Ração" && !filters.food) return null;

              return (
                <Marker key={point.id} position={point.position} icon={point.type === "Água" ? icons.water : icons.food}>
                  <Popup>
                    <div className="p-1 font-sans">
                      <h3 className="font-bold text-slate-900 text-sm mb-0.5">{point.name}</h3>
                      <p className="text-xs text-slate-500">Abastecimento: {point.type}</p>
                      {/* EXIBIÇÃO DE QUEM CRIOU NO MAPA */}
                      <p className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-200">
                        Registo: {point.createdBy || "Sistema"}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>

          {/* MENU FLUTUANTE DE FILTROS */}
          <div className="absolute bottom-6 right-6 z-[1000] bg-slate-900/95 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-xl w-56">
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
            </div>
          </div>
        </div>

        {/* COLUNA 3: PAINEL LATERAL DE MONITORAMENTO */}
        <div className="flex flex-col gap-6"> 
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
              
              <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {points.map((p) => (
                  <div key={p.id} className="group p-3 bg-slate-950/40 border border-white/5 hover:bg-white/5 rounded-xl flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {p.type === "Água" ? <Droplets className="w-4 h-4 text-emerald-400 shrink-0" /> : <Utensils className="w-4 h-4 text-amber-400 shrink-0" />}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-200 leading-tight truncate">{p.name}</p>
                        {/* EXIBIÇÃO DE QUEM CRIOU NA LISTA LATERAL */}
                        <p className="text-[9px] text-slate-500 truncate mt-0.5">Por: {p.createdBy || "Sistema"}</p>
                      </div>
                    </div>
                    {/* Botões de Ação (Aparecem no Hover) */}
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button onClick={() => setEditingPoint({ id: p.id, name: p.name, type: p.type })} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeletingPointId(p.id)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {points.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">Nenhum ponto fixado no mapa.</p>
                )}
              </div>
            </div>
          </GlassCard>

          <div className="p-5 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/30">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-400 mb-1">Atenção Necessária</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Lembre-se de abastecer os pontos de água em dias quentes.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* --- MODAL 1: NOVO CADASTRO --- */}
      {isModalOpen && clickCoords && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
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

      {/* --- MODAL 2: EDITAR PONTO EXISTENTE --- */}
      {editingPoint && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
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

      {/* --- MODAL 3: EXCLUIR PONTO --- */}
      {deletingPointId && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col text-center p-8">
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

    </div>
  );
}