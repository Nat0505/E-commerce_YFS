import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../controllers/context/AuthContext';
// Importamos los iconos necesarios para el diseño visual
import { IconArrowRight, IconHome } from '@tabler/icons-react';

// 1. IMPORTAMOS LA IMAGEN PARA EL BANNER LATERAL
import loginBanner from '../../../assets/portadainicio.png';

const Login = () => {
  // Mantenemos TODA la lógica original del primer código
  const { login, loading, error, setError } = useAuth();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setError(null);
    if (!correo || !password) {
      setFormError('Completa todos los campos');
      return;
    }
    const res = await login({ correo, password });
    if (res.success) {
      const destino = res.user?.rol === 'cliente' ? '/' : '/admin';
      navigate(destino);
    } else {
      setFormError(res.message || 'Error al iniciar sesión');
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-[#FDF7F0]">
      
      {/* SECCIÓN IZQUIERDA: DISEÑO DEL SEGUNDO CÓDIGO */}
      <div className="hidden md:block md:w-1/2 relative overflow-hidden bg-[#FDF7F0]">
        
        {/* Botón de volver al inicio con el estilo elegante */}
        <Link 
          to="/" 
          className="absolute top-8 left-8 z-20 flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-[#D1C7BD]/60 px-5 py-2.5 rounded-full text-[#746964] hover:bg-white/40 transition-all text-xs uppercase tracking-[0.2em] font-medium cursor-pointer"
        >
          <IconHome size={16} className="opacity-70" />
          <span>Volver al inicio</span>
        </Link>

        {/* Imagen con el efecto mix-blend-multiply solicitado */}
        <img 
          src={loginBanner} 
          alt="Mítikas Fashion" 
          className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-multiply filter contrast-110" 
        />
        
        <div className="absolute inset-0 bg-[#FDF7F0]/5"></div>
      </div>

      {/* SECCIÓN DERECHA: EL FORMULARIO CON EL NUEVO ESTILO */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-16 lg:p-24 bg-[#FDF7F0]/60">
        <div className="max-w-md w-full">
          
          {/* Cabecera estilizada */}
          <div className="text-center mb-14">
            <h2 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.1em] mb-4">
              Iniciar Sesión
            </h2>
            <p className="text-[#8D7E78] font-light tracking-widest text-xs md:text-sm italic opacity-80">
              Por favor introduzca su email y contraseña
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-9">
            {/* Input de Correo */}
            <div className="space-y-2.5">
              <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1.5 opacity-90">
                Correo electrónico
              </label>
              <input 
                className="w-full px-6 py-5 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all placeholder:text-[#D1C7BD] text-[#4A4441] text-sm shadow-inner" 
                type="email" 
                placeholder="tu@email.com"
                value={correo} 
                onChange={e => setCorreo(e.target.value)} 
                required 
              />
            </div>

            {/* Input de Contraseña */}
            <div className="space-y-2.5">
              <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1.5 opacity-90">
                Contraseña
              </label>
              <input 
                className="w-full px-6 py-5 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all placeholder:text-[#D1C7BD] text-[#4A4441] text-sm shadow-inner" 
                type="password" 
                placeholder="••••••••"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>

            {/* ALERTAS DE ERROR: Estilizadas para que no rompan el diseño */}
            {(formError || error) && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs tracking-wide text-center">
                {formError || error}
              </div>
            )}

            {/* Botón de acción principal */}
            <button 
              className="w-full bg-[#746964] text-white py-4.5 rounded-xl font-medium hover:bg-[#5E5450] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md uppercase tracking-[0.25em] text-xs mt-10 cursor-pointer disabled:opacity-50" 
              type="submit" 
              disabled={loading}
            >
              {loading ? (
                <span>Cargando...</span>
              ) : (
                <>
                  <span>Entrar</span>
                  <IconArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Enlace de Registro */}
          <div className="mt-14 text-center">
            <p className="text-[#A39690] text-xs tracking-wider">
              ¿No tienes cuenta?{' '}
              <Link 
                className="text-[#4A4441] font-bold hover:text-[#746964] transition-colors ml-1.5 no-underline" 
                to="/auth/register"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;