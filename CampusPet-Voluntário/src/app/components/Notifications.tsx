import { useState } from "react";
import { useNavigate } from "react-router";
import { CheckCircle, XCircle, Bell, ChevronDown, ChevronUp } from "lucide-react";

export function Notifications() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const notifications = [
    {
      id: 1,
      type: "approved",
      icon: CheckCircle,
      iconColor: "text-emerald-400",
      title: "Cadastro aprovado",
      description: "O cadastro do animal 'Rex' foi aprovado pelo gestor",
      timestamp: "2h atrás",
      detail: null,
    },
    {
      id: 2,
      type: "rejected",
      icon: XCircle,
      iconColor: "text-rose-400",
      title: "Alteração rejeitada",
      description: "Sua proposta de alteração de status para 'Luna' foi rejeitada",
      timestamp: "5h atrás",
      detail: "O animal ainda está em tratamento veterinário e não pode ser colocado para adoção neste momento. Por favor, aguarde a conclusão do tratamento.",
    },
    {
      id: 3,
      type: "task",
      icon: Bell,
      iconColor: "text-blue-400",
      title: "Nova tarefa atribuída",
      description: "Você foi designado para vistoria do Ponto Central - Praça",
      timestamp: "1d atrás",
      detail: null,
    },
    {
      id: 4,
      type: "approved",
      icon: CheckCircle,
      iconColor: "text-emerald-400",
      title: "Vistoria aprovada",
      description: "Sua vistoria do Bloco A - Fundos foi aprovada",
      timestamp: "2d atrás",
      detail: null,
    },
  ];

  const isEmpty = notifications.length === 0;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-6 px-4 pb-24">
      <h1 className="text-2xl text-slate-900 dark:text-white mb-6">Notificações</h1>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Bell size={32} className="text-slate-400 dark:text-slate-600" />
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-center">Nenhuma notificação por enquanto</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = notification.icon;
            const isExpanded = expandedId === notification.id;
            const hasDetail = notification.detail !== null;

            return (
              <div
                key={notification.id}
                className="bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => hasDetail && setExpandedId(isExpanded ? null : notification.id)}
                  className="w-full p-4 flex items-start gap-3 text-left hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  <div className={`flex-shrink-0 ${notification.iconColor}`}>
                    <Icon size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-slate-900 dark:text-white mb-1">{notification.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{notification.description}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{notification.timestamp}</p>
                  </div>
                  {hasDetail && (
                    <div className="flex-shrink-0">
                      {isExpanded ? (
                        <ChevronUp size={20} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={20} className="text-slate-400" />
                      )}
                    </div>
                  )}
                </button>

                {hasDetail && isExpanded && (
                  <div className="px-4 pb-4 border-t border-slate-200 dark:border-white/10 pt-4 mt-2">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {notification.detail}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
