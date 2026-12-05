import { useState } from 'react';
import '../css/pages/fabricacion.css'
import CardDouble from './CardDouble';
import ModalGalery from './ModalGalery';
import imagenesData from '../data/imagenes.json'

const Productos = ({ producto }) => {
  const imagenes = imagenesData[producto] || [];

  const [modalBool,setModalBool] = useState(false);
  const [id, setId] = useState(0);

  return (
    <>
      <ul className='productos'>
          {imagenes.map((item, index) => (
            <li key={index}>
              {item.imageUrl2 ? (
                <>
                  <a className='imagen-producto-a' onClick={() => { setId(index); setModalBool(true)}}>
                    <CardDouble id={index} image1={item.imageUrl} image2={item.imageUrl2} />
                  </a>
                </>
              ) : (
                <>
                  <a className='imagen-producto-a' onClick={() => {setId(index); setModalBool(true)}}>
                    <img id={index}
                    className='imagen-producto-img'
                    src={item.imageUrl}
                    loading='lazy'
                    alt="" />
                  </a>
                </>
              )}
            </li>
          ))}
          </ul>

          <ModalGalery isOpen={modalBool} onClose={() => setModalBool(false)} imagenes={imagenes} id={id}/>
    </>
  )
}

export default Productos
