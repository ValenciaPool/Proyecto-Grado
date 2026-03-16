import React from "react";

const Biography = ({ imageUrl }) => {
  return (
    <div className="container biography">
      <div className="banner">
        <img src={imageUrl} alt="About" />
      </div>

      <div className="banner">
        <p>Biografía</p>
        <h3>Sobre el proyecto y la institución</h3>
        <p>
          Este proyecto propone el diseño y desarrollo de un sistema de telemedicina
          orientado a la atención de primer nivel en la IPS Clínica Salud Florida. El
          enfoque principal es ampliar el acceso a servicios básicos de salud, facilitar
          la atención temprana y mejorar la coordinación entre pacientes y profesionales
          de la salud en poblaciones con dificultades de acceso presencial.
        </p>

        <h4>Problema y justificación</h4>
        <p>
          En varias regiones de Colombia existen barreras de acceso a la atención
          primaria: largas listas de espera, distribución desigual de la infraestructura
          y limitaciones logísticas. La telemedicina ofrece una alternativa viable para
          mitigar estas dificultades, permitiendo consultas remotas oportunas y la
          gestión eficiente de citas y controles médicos.
        </p>

        <h4>Objetivos</h4>
        <p>
          General: Desarrollar un sistema de telemedicina para la IPS Clínica Salud
          Florida (nivel I). Específicos: definir requisitos, garantizar calidad según
          estándares pertinentes, diseñar una arquitectura sostenible y establecer un
          plan de pruebas para validar funcionalidad y usabilidad.
        </p>
      </div>
    </div>
  );
};

export default Biography;