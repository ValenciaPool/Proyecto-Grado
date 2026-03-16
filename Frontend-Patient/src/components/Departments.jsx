import React from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

const Departments = () => {
  const servicesArray = [
    { name: "Medicina General", imageUrl: "/services/general.jpg" },
    { name: "Psicologia", imageUrl: "/services/psychology.jpeg" },
    { name: "Nutricion", imageUrl: "/services/nutrition.jpeg" },
  ];

  const responsive = {
    extraLarge: {
      breakpoint: { max: 3000, min: 1324 },
      items: 4,
      slidesToSlide: 1,
    },
    large: {
      breakpoint: { max: 1324, min: 1005 },
      items: 3,
      slidesToSlide: 1,
    },
    medium: {
      breakpoint: { max: 1005, min: 700 },
      items: 2,
      slidesToSlide: 1,
    },
    small: {
      breakpoint: { max: 700, min: 0 },
      items: 1,
      slidesToSlide: 1,
    },
  };

  return (
    <div className="container departments">
      <h2>Servicios de Primer Nivel - IPS Salud Florida</h2>
      <Carousel responsive={responsive}>
        {servicesArray.map((service, index) => {
          return (
            <div className="card" key={index}>
              <div className="depart-name">{service.name}</div>
              <img src={service.imageUrl} alt={service.name} />
            </div>
          );
        })}
      </Carousel>
    </div>
  );
};

export default Departments;