import { useDocumentTitle } from "../../controllers/hooks/useDocumentTitle";
import { 
  IconMapPin, IconPhone, IconMail, IconHeart, 
  IconPaw, IconSparkles 
} from "@tabler/icons-react";
import artesaniasImg from "../../assets/au.png";
import sedeImg from "../../assets/auremp.png";

const About = () => {
  useDocumentTitle("Yanet Fashion | Nuestra Historia");

  return (
    <div className="min-h-screen bg-[#FDF7F0] font-sans text-[#4A3728]">
      <div className="max-w-6xl mx-auto p-8 space-y-20">
        
        {/* Hero Section - Estilo Editorial */}
        <section className="relative pt-12">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#A89276] font-sans mb-4 block">Desde Lima, Perú</span>
              <h1 className="text-8xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">
                Yanet Fashion <br /> 
                <span className="italic text-[#A89276] lowercase tracking-normal text-4xl">Ropa estetica</span>
              </h1>
              <p className="text-lg text-[#4A3728] leading-relaxed font-light italic">
                Vivimos con mucha pasión la misión de difundir nuestra <span className="text-[#8D775F] font-semibold">moda</span>
              </p>
            </div>
            <div className="order-1 md:order-2 relative">
              <div className="absolute -inset-4 border border-[#E6D5B8] rounded-[3rem] -z-10 translate-x-4 translate-y-4"></div>
              <img 
                src={sedeImg} 
                alt="Aure Terra Sede" 
                className="w-full object-cover aspect-[4/5] rounded-[2.5rem] shadow-sm"
              />
            </div>
          </div>
        </section>

        {/* Nuestra Esencia - Tarjeta Flotante */}
        <section className="bg-white border border-[#E6D5B8] rounded-[3rem] p-10 md:p-16 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FAF3E0] rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
          
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            <IconHeart className="w-10 h-10 text-[#8D775F] mb-6" stroke={1.2} />
            <h2 className="text-3xl font-serif tracking-widest text-[#8D775F] uppercase mb-8">Nuestra Esencia</h2>
            <div className="space-y-6 text-[#4A3728] leading-relaxed tracking-wide">
              <p>
                En <span className="font-SANS text-[#8D775F]">Yanet Fashion</span>, vivimos con pasión la misión de difundir lo nuestro:
                el arte, la tradición y la identidad peruana. Cada producto que elaboramos nace del amor por nuestras raíces
                y la creatividad de manos artesanas que dan vida a piezas únicas, llenas de alma.
              </p>
              <p className="italic text-[#A89276]">
                Con el tiempo, este compromiso nos ha llevado a convertirnos en una marca referente, 
                reconocida por ofrecer calidad, autenticidad y un fuerte vínculo con la cultura nacional.
              </p>
            </div>
          </div>
        </section>

        {/* Galería Visual */}
        <section className="grid md:grid-cols-1 gap-8">
          <div className="group overflow-hidden rounded-[2rem] border border-[#E6D5B8]">
            <img src={artesaniasImg} alt="Artesanías" className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-700" />
          </div>
        </section>

        {/* Llévate un pedacito del Perú */}
        <section className="text-center max-w-2xl mx-auto">
          <div className="inline-block p-3 bg-[#FAF3E0] rounded-full mb-6">
            <IconSparkles className="w-6 h-6 text-[#8D775F]" />
          </div>
          <h2 className="text-3xl font-serif tracking-widest text-[#8D775F] uppercase mb-6">Un pedacito del Perú</h2>
          <p className="text-[#A89276] leading-relaxed italic">
            Desde Lima, te invitamos a llevarte algo más que un regalo: una conexión con nuestra historia. 
            Nuestras decoraciones, souvenirs y detalles para mascotas llevan consigo 
            colores, texturas y símbolos que nos representan.
          </p>
        </section>

        {/* Información de Contacto - Estilo Minimalista */}
        <section className="bg-[#4A3728] rounded-[3rem] p-12 text-[#FDFBF7]">
          <h2 className="text-2xl font-serif tracking-[0.3em] mb-12 text-center uppercase">Encuéntranos</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: IconMapPin, title: "Visítanos", desc: "Pro. Gamarra Nro. 756 Int. St 3 (Galeria Santa Lucia Sotano Stand 3-4)", sub: "-" },
              { icon: IconPhone, title: "Llámanos", desc: "-", sub: "Atención inmediata" },
              { icon: IconMail, title: "Escríbenos", desc: "-", sub: "Consultas personalizadas" }
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center space-y-4">
                <item.icon className="w-8 h-8 text-[#A89276]" stroke={1.5} />
                <h3 className="font-serif uppercase tracking-widest text-sm">{item.title}</h3>
                <div>
                  <p className="text-sm font-light">{item.desc}</p>
                  <p className="text-[10px] opacity-60 mt-1 uppercase tracking-tighter">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ¿Por qué elegirnos? - Grid de Beneficios */}
        <section className="space-y-12 pb-20">
          <div className="flex items-center gap-4">
            <div className="h-px bg-[#E6D5B8] flex-1"></div>
            <h2 className="text-2xl font-sans tracking-widest text-[#8D775F] uppercase">Compromiso Yanet Fashion</h2>
            <div className="h-px bg-[#E6D5B8] flex-1"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 cursor-pointer">
            {[
              "Hecho a mano por artesanos peruanos",
              "Diseños originales con identidad",
              "Atención cercana y personalizada",
              "Productos únicos para regalo",
              "Detalles para tus mascotas"
            ].map((text, i) => (
              <div key={i} className="bg-white border border-[#E6D5B8] p-6 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="w-8 h-8 rounded-full bg-[#FAF3E0] flex items-center justify-center text-[#8D775F] font-serif text-sm">
                  {i === 4 ? <IconPaw size={16}/> : i + 1}
                </div>
                <p className="text-xs uppercase tracking-widest italic text-[#4A3728]">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;