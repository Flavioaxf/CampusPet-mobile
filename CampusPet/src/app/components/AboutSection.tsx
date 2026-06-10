import { Heart, MapPin, Home, Scissors, Radio, BarChart3 } from 'lucide-react';

export function AboutSection() {
  const features = [
    {
      icon: Heart,
      title: 'Gestão Clínica',
      description: 'Acompanhamento veterinário completo com prontuários digitais e histórico de saúde'
    },
    {
      icon: MapPin,
      title: 'Pontos de Alimentação',
      description: 'Estações estratégicas de alimentação e água espalhadas pelo campus'
    },
    {
      icon: Home,
      title: 'Adoção Responsável',
      description: 'Processo cuidadoso de matching entre animais e famílias compatíveis'
    },
    {
      icon: Scissors,
      title: 'Castração',
      description: 'Programa permanente de castração para controle ético da população'
    },
    {
      icon: Radio,
      title: 'Rastreamento',
      description: 'Sistema de identificação por microchip e monitoramento de localização'
    },
    {
      icon: BarChart3,
      title: 'Transparência',
      description: 'Relatórios públicos de atividades, gastos e resultados do programa'
    }
  ];

  return (
    <section id="about" className="py-20 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-blue-400 mb-4">
            Como Cuidamos dos Nossos Animais
          </h2>
          <div className="w-24 h-1 bg-amber-400 mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl border border-slate-700/50 hover:border-blue-500/50 transition-all duration-300 hover:scale-105 will-change-transform"
            >
              <div className="w-16 h-16 bg-blue-900 rounded-full flex items-center justify-center mb-6">
                <feature.icon className="w-8 h-8 text-amber-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}