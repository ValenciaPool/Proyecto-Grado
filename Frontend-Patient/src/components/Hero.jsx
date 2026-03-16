import React from 'react';

const Hero = ({ title, imageUrl }) => {
    return (
        <div className='hero container' >
            <div className="banner">
                <h1>{title}</h1>
                <p>
                    Sistema de Telemedicina para la Atención
                    de Nivel I en la IPS Clínica Salud Florida. Nuestro propósito es mejorar el
                    acceso y la calidad de los servicios médicos de primer nivel mediante una
                    plataforma de telemedicina que facilite la atención primaria cuando sea
                    necesaria, reduciendo tiempos de espera y mejorando la continuidad asistencial.
                </p>
            </div>
            <div className="banner">
                <img src={imageUrl} alt="Hero" className='animated-image'/>
                <span>
                    <img src="/Vector.png" alt="Vector" />
                </span>
            </div>
        </div>
    );
}

export default Hero;
