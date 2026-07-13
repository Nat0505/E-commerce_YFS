import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../controllers/context/AuthContext';
import { IconArrowRight, IconHome } from '@tabler/icons-react';

// IMPORTAMOS LA IMAGEN
import registerBanner from '../../../assets/portadacuenta.png'; 

const Register = () => {
  const { register, loading, error, setError } = useAuth();
  const [form, setForm] = useState({
    nombre: '', apellidos: '', dni: '', telefono: '', correo: '', password: ''
  });
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setError(null);
    if (Object.values(form).some(v => !v)) {
      setFormError('Completa todos los campos');
      return;
    }
    const res = await register(form);
    if (res.success) {
      navigate('/auth/login');
    } else {
      setFormError(res.message || 'Error al registrarse');
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row-reverse bg-[#FDF7F0]">
      
      {/* SECCIÓN DERECHA: IMAGEN (AQUÍ ES DONDE ÚNICAMENTE DEBE ESTAR EL BOTÓN) */}
      <div className="hidden md:block md:w-1/2 relative overflow-hidden bg-[#FDF7F0]">
        
        {/* ESTE ES EL ÚNICO BOTÓN QUE DEBE EXISTIR */}
        <Link 
          to="/" 
          className="absolute top-8 right-8 z-30 flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-[#D1C7BD]/60 px-5 py-2.5 rounded-full text-[#746964] hover:bg-white/40 transition-all text-xs uppercase tracking-[0.2em] font-medium cursor-pointer"
        >
          <IconHome size={16} className="opacity-70" />
          <span>Volver al inicio</span>
        </Link>

        <img 
          src={registerBanner} 
          alt="Registro Mítikas" 
          className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-multiply filter contrast-110" 
        />
        <div className="absolute inset-0 bg-[#FDF7F0]/5"></div>
      </div>

      {/* SECCIÓN IZQUIERDA: FORMULARIO (LIMPIA DE BOTONES) */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-20 bg-[#FDF7F0]/60 relative">
        <div className="max-w-xl w-full">
          
          {/* CABECERA */}
          <div className="text-center mb-4">
            <h2 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.1em] mb-4">
              Crear Cuenta
            </h2>
            <p className="text-[#8D7E78] font-light tracking-widest text-xs italic opacity-80">
              Únete a nuestra tienda virtual
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* CAMPOS DEL FORMULARIO */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">Nombre</label>
                <input 
                  className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                  name="nombre" 
                  placeholder="Nombre"
                  value={form.nombre} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">Apellidos</label>
                <input 
                  className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                  name="apellidos" 
                  placeholder="Apellidos"
                  value={form.apellidos} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">DNI</label>
                <input 
                  className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                  name="dni" 
                  placeholder="DNI"
                  value={form.dni} 
                  onChange={handleChange} 
                  maxLength={8}
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">Teléfono</label>
                <input 
                  className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                  name="telefono" 
                  placeholder="Teléfono"
                  value={form.telefono} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">Correo electrónico</label>
              <input 
                className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                name="correo" 
                type="email" 
                placeholder="tu@email.com"
                value={form.correo} 
                onChange={handleChange} 
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[#746964] font-semibold text-[10px] uppercase tracking-[0.18em] ml-1">Contraseña</label>
              <input 
                className="w-full px-5 py-4 bg-[#FCF9F6] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964]/70 transition-all text-[#4A4441] text-sm shadow-inner" 
                name="password" 
                type="password" 
                placeholder="••••••••"
                value={form.password} 
                onChange={handleChange} 
                required 
              />
            </div>

            {/* MANEJO DE ERRORES */}
            {(formError || error) && (
              <div className="text-red-500 text-[11px] tracking-wider text-center bg-red-50/50 py-2 rounded-lg">
                {formError || error}
              </div>
            )}

            <button 
              className="w-full bg-[#746964] text-white py-4.5 rounded-xl font-medium hover:bg-[#5E5450] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md uppercase tracking-[0.25em] text-xs mt-4 cursor-pointer disabled:cursor-not-allowed" 
              type="submit" 
              disabled={loading}
            >
              {loading ? 'Cargando...' : 'Registrarse'}
              {!loading && <IconArrowRight size={18} />}
            </button>
          </form>

          {/* PIE DE PÁGINA */}
          <div className="mt-10 text-center">
            <p className="text-[#A39690] text-xs tracking-wider">
              ¿Ya tienes cuenta?{' '}
              <Link 
                className="text-[#4A4441] font-bold hover:text-[#746964] transition-colors ml-1.5 no-underline" 
                to="/auth/login"
              >
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Register;