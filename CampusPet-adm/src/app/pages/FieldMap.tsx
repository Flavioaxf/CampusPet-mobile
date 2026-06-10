import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { AlertCircle, Navigation, Clock, AlertTriangle, Info, Check, Eye, EyeOff } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// --- COORDENADAS DA UERN NATAL ---
const CENTER_MAP: [number, number] = [-5.75465, -35.23960]; 

const mapData = {
  animals: [
    { id: 1, name: "Rex", type: "Cachorro", position: [-5.75405, -35.24015] as [number, number], tag: "ABC123", lastUpdate: "Há 5 min" },
    { id: 2, name: "Luna", type: "Gato", position: [-5.75510, -35.23910] as [number, number], tag: "DEF456", lastUpdate: "Há 12 min" },
  ],
  points: [
    { id: 1, name: "Ponto Central", type: "Água", position: [-5.75445, -35.23940] as [number, number], status: "Normal", lastInspection: "Hoje, 08:00" },
    { id: 2, name: "Bloco A", type: "Ração", position: [-5.75460, -35.24000] as [number, number], status: "Atenção", lastInspection: "Ontem, 14:00" },
  ],
  occurrences: [
    { id: 1, title: "Animal Ferido", location: "Campus Potengi - Estacionamento", position: [-5.75485, -35.23985] as [number, number], volunteer: "Maria Santos" },
  ]
};

// --- MARCADORES CUSTOMIZADOS ---
const createIcon = (emoji: string, bgColor: string) => {
  return new L.DivIcon({
    className: "bg-transparent",
    html: `<div class="w-8 h-8 ${bgColor} rounded-full flex items-center justify-center text-lg border-2 border-slate-900 shadow-[0_0_15px_rgba(0,0,0,0.5)] transform -translate-x-1/2 -translate-y-full hover:scale-110 transition-transform cursor-pointer">
            ${emoji}
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32], 
    popupAnchor: [0, -32],
  });
};

const icons = {
  animal: createIcon("🐾", "bg-blue-500"),
  water: createIcon("💧", "bg-emerald-500"),
  food: createIcon("🍲", "bg-amber-500"),
  occurrence: createIcon("⚠️", "bg-rose-500"),
};

export function FieldMap() {
  // ESTADO DOS FILTROS (Sua ideia aplicada aqui!)
  const [filters, setFilters] = useState({
    animals: true,
    water: true,
    food: true,
    occurrences: true,
  });

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Mapa de Campo</h1>
        <p className="text-slate-400">Monitoramento em tempo real via satélite na UERN Natal</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUNA 1 E 2: MAPA DE SATÉLITE */}
        <div className="lg:col-span-2 relative h-[600px] rounded-xl overflow-hidden border border-white/10 shadow-2xl z-0">
          <MapContainer 
            center={CENTER_MAP} 
            zoom={19}
            maxZoom={22}
            scrollWheelZoom={true} 
            className="w-full h-full bg-[#14151a]"
          >
            <TileLayer
              attribution='&copy; Satélite Híbrido'
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
              maxNativeZoom={21}
              maxZoom={22}
            />

            {/* Renderização Condicional baseada nos Filtros */}
            {filters.animals && mapData.animals.map((animal) => (
              <Marker key={`animal-${animal.id}`} position={animal.position} icon={icons.animal}>
                <Popup className="custom-popup">
                  <div className="p-1">
                    <h3 className="font-bold text-slate-800 text-base mb-1">{animal.name}</h3>
                    <p className="text-xs text-slate-600 mb-2">{animal.type} • Tag: {animal.tag}</p>
                    <div className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                      <Clock className="w-3 h-3" /> Última posição: {animal.lastUpdate}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {mapData.points.map((point) => {
              // Verifica se o ponto é de Água e o filtro de Água está ativo, OU se é de Comida e o filtro está ativo
              if ((point.type === "Água" && !filters.water) || (point.type === "Ração" && !filters.food)) return null;

              return (
                <Marker key={`point-${point.id}`} position={point.position} icon={point.type === "Água" ? icons.water : icons.food}>
                  <Popup>
                    <div className="p-1">
                      <h3 className="font-bold text-slate-800 text-base mb-1">{point.name}</h3>
                      <p className="text-xs text-slate-600 mb-2">Fornecimento de {point.type}</p>
                      <div className={`flex items-center gap-1 text-xs font-medium mb-3 ${point.status === "Atenção" ? "text-rose-600" : "text-emerald-600"}`}>
                        <Info className="w-3 h-3" /> Última vistoria: {point.lastInspection}
                      </div>
                      <button className="w-full py-1.5 bg-blue-600 text-white text-xs font-bold rounded flex items-center justify-center gap-1 hover:bg-blue-700">
                        <Navigation className="w-3 h-3" /> Rotas (Mapa Externo)
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {filters.occurrences && mapData.occurrences.map((occ) => (
              <Marker key={`occ-${occ.id}`} position={occ.position} icon={icons.occurrence}>
                <Popup>
                  <div className="p-1">
                    <h3 className="font-bold text-rose-600 text-base mb-1">Ocorrência</h3>
                    <p className="text-sm font-medium text-slate-800 mb-1">{occ.title}</p>
                    <p className="text-xs text-slate-600">Por: {occ.volunteer}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* NOVO: Menu de Filtros Flutuante (Substituindo a Legenda Estática) */}
          <div className="absolute bottom-6 right-6 z-[1000] bg-slate-900/90 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-xl w-56">
            <h4 className="text-white font-bold text-sm mb-3 border-b border-white/10 pb-2 flex items-center justify-between">
              Filtros do Mapa
            </h4>
            <div className="space-y-1">
              
              <button 
                onClick={() => toggleFilter('animals')}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.animals ? 'bg-white/5 hover:bg-white/10 text-white' : 'text-slate-500 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.animals ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Animais Rastreados</span>
                </div>
                {filters.animals ? <Eye className="w-3 h-3 text-blue-400" /> : <EyeOff className="w-3 h-3" />}
              </button>

              <button 
                onClick={() => toggleFilter('water')}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.water ? 'bg-white/5 hover:bg-white/10 text-white' : 'text-slate-500 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.water ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Bebedouros</span>
                </div>
                {filters.water ? <Eye className="w-3 h-3 text-emerald-400" /> : <EyeOff className="w-3 h-3" />}
              </button>

              <button 
                onClick={() => toggleFilter('food')}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.food ? 'bg-white/5 hover:bg-white/10 text-white' : 'text-slate-500 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.food ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Comedouros</span>
                </div>
                {filters.food ? <Eye className="w-3 h-3 text-amber-400" /> : <EyeOff className="w-3 h-3" />}
              </button>

              <button 
                onClick={() => toggleFilter('occurrences')}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${filters.occurrences ? 'bg-white/5 hover:bg-white/10 text-white' : 'text-slate-500 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${filters.occurrences ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-slate-700'}`}></div>
                  <span className="text-xs font-medium">Ocorrências Abertas</span>
                </div>
                {filters.occurrences ? <Eye className="w-3 h-3 text-rose-400" /> : <EyeOff className="w-3 h-3" />}
              </button>

            </div>
          </div>
        </div>

        {/* COLUNA 3: PAINEL LATERAL (Permanece igual) */}
        <div className="flex flex-col gap-6"> 
          <GlassCard>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">Ocorrências Abertas</h2>
                <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center text-xs font-bold">
                  {mapData.occurrences.length + 2}
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-slate-800/50 border border-rose-500/30 hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-bold text-white">Animal Ferido</span>
                  </div>
                  <p className="text-xs text-slate-400 pl-6 mb-2">Campus Potengi - Estacionamento</p>
                  <div className="flex items-center justify-between pl-6">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">Por: Maria Santos</span>
                    <button className="text-xs font-medium text-blue-400 hover:text-blue-300">Ir para local</button>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-800/50 border border-white/5 hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-bold text-white">Animal Agressivo</span>
                  </div>
                  <p className="text-xs text-slate-400 pl-6 mb-2">Campus Potengi - Área Verde</p>
                  <div className="flex items-center justify-between pl-6">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">Por: Ana Costa</span>
                    <button className="text-xs font-medium text-blue-400 hover:text-blue-300">Ir para local</button>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          <div className="p-5 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.05)]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-400 mb-1">Atenção Necessária</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  1 ponto de alimentação (Bloco A) sem vistoria há mais de 24 horas. <button className="text-amber-400 hover:text-amber-300 underline underline-offset-2">Destacar no mapa</button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}