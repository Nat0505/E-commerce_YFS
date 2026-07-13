import { useState, useEffect } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';
import { useAuth } from '../../controllers/context/AuthContext';
import { 
  IconUser, IconMail,
  IconLock, IconCheck, IconAlertCircle, IconArrowRight 
} from '@tabler/icons-react';

export function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    dni: '',
    telefono: '',
    correo: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        nombre: user.nombre || '',
        apellidos: user.apellidos || '',
        dni: user.dni || '',
        telefono: user.telefono || '',
        correo: user.correo || '',
        password: '',
        confirmPassword: '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (showPasswordFields) {
      if (formData.password !== formData.confirmPassword) {
        setError('Las contraseñas no coinciden');
        setLoading(false);
        return;
      }
      if (formData.password && formData.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        setLoading(false);
        return;
      }
    }

    try {
      const dataToSend: any = {
        nombre: formData.nombre,
        apellidos: formData.apellidos,
        dni: formData.dni,
        telefono: formData.telefono,
        correo: formData.correo,
      };

      if (showPasswordFields && formData.password) {
        dataToSend.password = formData.password;
      }

      const res = await authFetch('/api/usuarios/perfil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al actualizar');

      setSuccess('Tu perfil ha sido actualizado con éxito');
      if (updateUser) updateUser(data.usuario);

      if (showPasswordFields) {
        setFormData({ ...formData, password: '', confirmPassword: '' });
        setShowPasswordFields(false);
      }

      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return (
    <div className="flex items-center justify-center min-h-screen bg-[#FDF8F3]">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-t-2 border-[#7C6E65] rounded-full animate-spin mx-auto"></div>
        <p className="text-[#A6998F] text-[10px] uppercase tracking-[0.3em] font-bold">Iniciando Espacio...</p>
      </div>
    </div>
  );

  const inputClass = "w-full pl-5 pr-5 py-4 bg-white border border-[#E8E2DA] rounded-2xl focus:ring-1 focus:ring-[#7C6E65] focus:border-[#7C6E65] outline-none transition-all text-[#4A3F39] text-sm placeholder-[#A6998F]/40 shadow-sm";
  const labelClass = "text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] mb-2 block ml-1";

  return (
    <div className="min-h-screen bg-[#FDF8F3] py-20 px-4">
      <div className="max-w-3xl mx-auto">
        
        {/* Header Minimalista Aura Terra */}
        <div className="text-center mb-12 space-y-3">
          <h1 className="text-5xl font-sans italic text-[#746964]">Reconoce tu perfil</h1>
          <span className="text-[16px] uppercase tracking-[0.4em] font-sans text-[#A6998F]">Cuenta Personal</span>
          <div className="w-50 h-[1px] bg-[#7C6E65] mx-auto mt-6"></div>
        </div>

        <div className="bg-white rounded-[40px] shadow-sm border border-[#E8E2DA] overflow-hidden">
          <form onSubmit={handleSubmit} className="p-10 md:p-16 space-y-10">
            
            {/* Feedback Visual */}
            {(error || success) && (
              <div className={`flex items-center gap-4 px-6 py-4 rounded-2xl animate-fadeIn border ${
                error ? 'bg-red-50 border-red-100 text-red-700' : 'bg-[#E7F3EF] border-[#D1E7DF] text-[#3D7A65]'
              }`}>
                {error ? <IconAlertCircle size={20} /> : <IconCheck size={20} />}
                <p className="text-sm font-medium tracking-wide">{error || success}</p>
              </div>
            )}

            {/* Sección: Identidad */}
            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FDF8F3] rounded-lg text-[#7C6E65]">
                  <IconUser size={18} stroke={1.5} />
                </div>
                <h2 className="text-[16px] uppercase tracking-[0.2em] font-sans text-[#7C6E65]">Información de tu identidad</h2>
              </div>

              <div className="text-[16px] grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
                <div>
                  <label className={labelClass}>Nombres</label>
                  <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required className={inputClass} placeholder="Ej. Mateo" />
                </div>
                <div>
                  <label className={labelClass}>Apellidos</label>
                  <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} required className={inputClass} placeholder="Ej. Silva" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className={labelClass}>Documento (DNI)</label>
                  <input type="text" name="dni" value={formData.dni} onChange={handleChange} required maxLength={8} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Teléfono Móvil</label>
                  <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} required maxLength={9} className={inputClass} />
                </div>
              </div>
            </div>

            {/* Sección: Contacto */}
            <div className="space-y-8 pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FDF8F3] rounded-lg text-[#7C6E65]">
                  <IconMail size={18} stroke={1.5} />
                </div>
                <h2 className="text-[16px] uppercase tracking-[0.2em] font-sans text-[#7C6E65]">Credenciales y Acceso</h2>
              </div>

              <div>
                <label className={labelClass}>Correo Electrónico</label>
                <input type="email" name="correo" value={formData.correo} onChange={handleChange} required className={`${inputClass} bg-[#FCF9F6]/50`} />
              </div>

              {/* Toggle Seguridad */}
              <div className="bg-[#FDF8F3] p-6 rounded-[24px] border border-[#E8E2DA]/60">
                <button
                  type="button"
                  onClick={() => setShowPasswordFields(!showPasswordFields)}
                  className="flex items-center justify-between w-full text-[#7C6E65] hover:text-[#4A3F39] transition-all"
                >
                  <div className="flex items-center gap-3">
                    <IconLock size={20} stroke={1.5} />
                    <span className="text-sm font-sans italic">¿Deseas actualizar tu contraseña?</span>
                  </div>
                  <IconArrowRight size={18} className={`transition-transform duration-300 ${showPasswordFields ? 'rotate-90' : ''}`} />
                </button>

                {showPasswordFields && (
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
                    <div>
                      <label className={labelClass}>Nueva Contraseña</label>
                      <input type="password" name="password" value={formData.password} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                    </div>
                    <div>
                      <label className={labelClass}>Confirmar</label>
                      <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className={inputClass} placeholder="••••••••" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Botón de Guardado */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#7C6E65] text-[#FDF8F3] py-5 rounded-2xl text-[11px] uppercase tracking-[0.3em] 
                font-SANS shadow-lg hover:bg-[#5F544D] hover:shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed 
                  transform active:scale-[0.98] cursor-pointer"
              >
                {loading ? 'Sincronizando...' : 'Guardar Preferencias'}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center mt-12 text-[#A6998F] text-[10px] uppercase tracking-[0.2em]">
          Yanet Fashion &copy; 2026 • Privacidad de Datos Garantizada
        </p>
      </div>
    </div>
  );
}