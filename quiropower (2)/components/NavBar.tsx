import React, { useState } from 'react';
import { Menu, X, Phone, Mic, Loader2, Square } from 'lucide-react';
import { APP_NAME, IMAGES } from '../constants';
import { useVoice } from './VoiceAssistant';

const NavBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isActive, isConnecting, toggleVoice } = useVoice();

  const handleNavClick = (targetId: string) => {
    setIsOpen(false);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const VoiceButton = ({ mobile = false }: { mobile?: boolean }) => (
    <button 
        onClick={() => {
            toggleVoice();
            if(mobile) setIsOpen(false);
        }}
        disabled={isConnecting}
        className={`
            flex items-center justify-center gap-2 font-bold transition-all duration-300 shadow-lg border-none cursor-pointer
            ${mobile ? 'w-full py-3 rounded-xl mt-2' : 'px-6 py-2.5 rounded-full'}
            ${isActive 
                ? 'bg-slate-800 text-white hover:bg-slate-900 ring-2 ring-red-500 ring-offset-2' 
                : 'bg-red-600 text-white hover:bg-red-700 hover:scale-105 hover:shadow-red-600/30'
            }
            ${isConnecting ? 'opacity-80 cursor-wait' : ''}
        `}
    >
        {isConnecting ? (
            <Loader2 size={mobile ? 20 : 18} className="animate-spin" />
        ) : isActive ? (
            <Square size={mobile ? 20 : 18} fill="currentColor" />
        ) : (
            <Phone size={mobile ? 20 : 18} className="animate-pulse" />
        )}
        <span>
            {isConnecting ? 'Conectando...' : isActive ? 'Terminar Llamada' : 'Llamar asistente'}
        </span>
    </button>
  );

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <span className="text-2xl font-bold text-teal-600 tracking-tight flex items-center gap-2">
              <img src={IMAGES.LOGO} alt="Quiropower Logo" className="w-10 h-10 object-contain" />
              {APP_NAME}
            </span>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <button onClick={() => handleNavClick('home')} className="text-slate-600 hover:text-teal-600 transition cursor-pointer font-medium bg-transparent border-none">Inicio</button>
            <button onClick={() => handleNavClick('services')} className="text-slate-600 hover:text-teal-600 transition cursor-pointer font-medium bg-transparent border-none">Servicios</button>
            <button onClick={() => handleNavClick('about')} className="text-slate-600 hover:text-teal-600 transition cursor-pointer font-medium bg-transparent border-none">Nosotros</button>
            
            {/* New Prominent Voice Button */}
            <div className="pl-4 border-l border-slate-200">
                <VoiceButton />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-4">
             {/* Show small voice button on mobile header too for easy access */}
             {!isOpen && !isActive && (
                <button onClick={toggleVoice} className="bg-red-600 text-white p-2 rounded-full shadow-md animate-pulse">
                    <Phone size={18} />
                </button>
             )}
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 hover:text-teal-600 p-2 bg-transparent border-none">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-xl">
          <div className="px-4 pt-4 pb-6 space-y-2 flex flex-col items-start">
            <button onClick={() => handleNavClick('home')} className="block w-full text-left px-4 py-3 text-slate-600 hover:text-teal-600 hover:bg-slate-50 rounded-xl cursor-pointer font-medium bg-transparent border-none">Inicio</button>
            <button onClick={() => handleNavClick('services')} className="block w-full text-left px-4 py-3 text-slate-600 hover:text-teal-600 hover:bg-slate-50 rounded-xl cursor-pointer font-medium bg-transparent border-none">Servicios</button>
            <button onClick={() => handleNavClick('about')} className="block w-full text-left px-4 py-3 text-slate-600 hover:text-teal-600 hover:bg-slate-50 rounded-xl cursor-pointer font-medium bg-transparent border-none">Nosotros</button>
            
            <div className="pt-2 w-full border-t border-slate-100 mt-2">
                <VoiceButton mobile />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;