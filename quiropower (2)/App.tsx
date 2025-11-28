import React from 'react';
import NavBar from './components/NavBar';
import ChatWidget from './components/ChatWidget';
import { VoiceProvider } from './components/VoiceAssistant'; // Import Provider
import { IMAGES, LOCATION } from './constants';
import { CheckCircle, Clock, MapPin, Phone } from 'lucide-react';

function App() {
  const scrollTo = (id: string) => () => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <VoiceProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
        <NavBar />
        
        {/* Hero Section */}
        <section id="home" className="relative h-[600px] flex items-center justify-center text-white">
          <div className="absolute inset-0 overflow-hidden">
            <img 
              src={IMAGES.HERO} 
              alt="Consultorio Quiropráctico" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-teal-900/70 backdrop-blur-[2px]"></div>
          </div>
          
          <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
              Recupera tu bienestar en <span className="text-teal-300">Quiropower</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 font-light text-slate-100">
              Especialistas en salud de columna y sistema nervioso en {LOCATION}.
              <br/>Tu cuerpo tiene el poder de sanar, nosotros lo activamos.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={scrollTo('contact')} className="px-8 py-4 bg-teal-500 hover:bg-teal-400 text-white rounded-full font-semibold text-lg transition shadow-lg shadow-teal-900/50 cursor-pointer">
                Agendar Cita
              </button>
              <button onClick={scrollTo('services')} className="px-8 py-4 bg-transparent border-2 border-white hover:bg-white/10 text-white rounded-full font-semibold text-lg transition cursor-pointer">
                Nuestros Servicios
              </button>
            </div>
          </div>
        </section>

        {/* Info Bar */}
        <div className="bg-teal-800 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <Clock className="w-8 h-8 text-teal-300" />
              <h3 className="font-semibold">Horarios Flexibles</h3>
              <p className="text-teal-100 text-sm">Lun-Vie: 8am - 6pm<br/>Sáb: 8am - 12pm</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <MapPin className="w-8 h-8 text-teal-300" />
              <h3 className="font-semibold">Ubicación Central</h3>
              <p className="text-teal-100 text-sm">Tocancipá, Cundinamarca<br/>Cerca al parque principal</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Phone className="w-8 h-8 text-teal-300" />
              <h3 className="font-semibold">Contacto Directo</h3>
              <p className="text-teal-100 text-sm">Usa nuestro Asistente de Voz<br/>para agendar ahora mismo.</p>
            </div>
          </div>
        </div>

        {/* Services Section */}
        <section id="services" className="py-20 px-4 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Nuestros Tratamientos</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Utilizamos técnicas avanzadas y seguras para corregir problemas de columna y mejorar tu calidad de vida.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Service 1 */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="h-48 overflow-hidden">
                  <img src={IMAGES.ADJUSTMENT} alt="Ajuste Quiropráctico" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-teal-700 mb-2">Ajuste Quiropráctico</h3>
                <p className="text-slate-600">Corrección de subluxaciones vertebrales para restaurar la comunicación del sistema nervioso.</p>
              </div>
            </div>

            {/* Service 2 */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="h-48 overflow-hidden">
                  <img src={IMAGES.MASSAGE} alt="Masaje Terapéutico" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-teal-700 mb-2">Terapia Muscular</h3>
                <p className="text-slate-600">Masajes especializados para liberar tensión, reducir inflamación y mejorar la movilidad.</p>
              </div>
            </div>

            {/* Service 3 */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition group">
              <div className="h-48 overflow-hidden">
                  <img src={IMAGES.PATIENT} alt="Bienestar General" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-teal-700 mb-2">Bienestar Integral</h3>
                <p className="text-slate-600">Asesoramiento en postura, ergonomía y ejercicios para mantener una columna sana.</p>
              </div>
            </div>
          </div>
        </section>

        {/* About/CTA Section */}
        <section id="about" className="bg-teal-50 py-20">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
            <div className="md:w-1/2">
              <img src={IMAGES.DOCTOR} alt="Doctor Quiropráctico" className="rounded-2xl shadow-2xl w-full max-w-md mx-auto" />
            </div>
            <div className="md:w-1/2 space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-800">Tu salud está en buenas manos</h2>
              <p className="text-lg text-slate-700 leading-relaxed">
                En Quiropower, entendemos que cada paciente es único. Nuestro equipo de profesionales en Tocancipá se dedica a encontrar la causa raíz de tu dolor, no solo a tratar los síntomas.
              </p>
              <ul className="space-y-3">
                {[
                  "Atención personalizada y humana.",
                  "Tecnología moderna de diagnóstico.",
                  "Ambiente relajante y seguro.",
                  "Resultados visibles desde la primera sesión."
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-700">
                    <CheckCircle className="text-teal-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="contact" className="bg-slate-900 text-slate-300 py-12">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">Quiropower</h3>
              <p className="text-sm leading-relaxed">
                Tu centro de confianza para el cuidado de la columna vertebral y el bienestar integral en Tocancipá.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Enlaces</h4>
              <ul className="space-y-2">
                <li><button onClick={scrollTo('home')} className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-300">Inicio</button></li>
                <li><button onClick={scrollTo('services')} className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-300">Servicios</button></li>
                <li><button className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-300">Blog de Salud</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Contacto</h4>
              <ul className="space-y-2 text-sm">
                <li>Tocancipá, Cundinamarca</li>
                <li>Calle Principal #123</li>
                <li>Tel: (300) 123-4567</li>
                <li>info@quiropower.com</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Agenda con IA</h4>
              <p className="text-sm mb-4">
                Usa nuestro botón de chat o asistente de voz para agendar tu cita en segundos.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-sm">
            &copy; {new Date().getFullYear()} Quiropower. Todos los derechos reservados.
          </div>
        </footer>

        {/* AI Chat */}
        <ChatWidget />
      </div>
    </VoiceProvider>
  );
}

export default App;