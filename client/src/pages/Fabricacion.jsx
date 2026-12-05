import { useEffect, useState } from 'react';
import '../css/pages/fabricacion.css'
import DetallesModal from '../components/DetallesModal';
import img from '../assets/logo.png'
import Productos from '../components/Productos';
import OffcanvasFabricacion from '../components/OffcanvasFabricacion';
import fabricacionData from '../data/fabricacion.json'

const categorias = [
  { id: 'murales', label: 'Murales' },
  { id: 'bateas', label: 'Bateas' },
  { id: 'exhibidoras', label: 'Exhibidoras' },
  { id: 'congelados', label: 'Congelados' },
  { id: 'camaras', label: 'Cámaras y WIK' },
  { id: 'usadas', label: 'Usadas' },
];

const Fabricacion = () => {
  const murales = fabricacionData[0].murales;
  const bateas = fabricacionData[1].bateas;

  const [muralesModal, setMuralesModal] = useState(false);
  const [bateasModal, setBateasModal] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0)
  }, []);

  return (
    <div className='fabricacion'>
      <OffcanvasFabricacion />

      {/* --- Encabezado de la página --- */}
      <header className='fab-hero'>
        <div className='container-narrow'>
          <span className='eyebrow'>Fabricación</span>
          <h1 className='section-title on-deep'>Equipos de frío hechos a medida</h1>
          <p className='section-lead on-deep'>
            Diseñamos y fabricamos equipamiento de refrigeración comercial para
            almacenes, supermercados y comercios. Explorá nuestras categorías.
          </p>
          <nav className='fab-catnav'>
            {categorias.map((c) => (
              <a key={c.id} href={`#${c.id}`} className='fab-chip'>{c.label}</a>
            ))}
          </nav>
        </div>
      </header>

      {/* --- Categorías --- */}
      <section id="murales" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Murales</h2>
            <button id='detalles-murales' className='fab-detalles' onClick={() => setMuralesModal(true)}>
              <i className="fa-solid fa-circle-info"></i> Ver detalles
            </button>
          </div>
          <DetallesModal isOpen={muralesModal} onClose={() => setMuralesModal(false)} detalles={murales} imagen={img}/>
          <Productos producto="murales" />
        </div>
      </section>

      <section id="bateas" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Bateas</h2>
            <button id='detalles-bateas' className='fab-detalles' onClick={() => setBateasModal(true)}>
              <i className="fa-solid fa-circle-info"></i> Ver detalles
            </button>
          </div>
          <DetallesModal isOpen={bateasModal} onClose={() => setBateasModal(false)} detalles={bateas} imagen={img}/>
          <Productos producto="bateas" />
        </div>
      </section>

      <section id="exhibidoras" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Exhibidoras</h2>
          </div>
          <Productos producto="exhibidoras" />
        </div>
      </section>

      <section id="congelados" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Congelados</h2>
          </div>
          <Productos producto="congelados" />
        </div>
      </section>

      <section id="camaras" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Cámaras y Walk In Cooler</h2>
          </div>
          <Productos producto="camaras" />
        </div>
      </section>

      <section id="usadas" className='fab-cat'>
        <div className='container-narrow'>
          <div className='fab-cat-head'>
            <h2 className="fab-cat-title">Usadas Reacondicionadas</h2>
          </div>
          <p className='fab-nota'>
            <i className="fa-solid fa-snowflake"></i>
            Consultanos por disponibilidad de equipos usados reacondicionados.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Fabricacion
