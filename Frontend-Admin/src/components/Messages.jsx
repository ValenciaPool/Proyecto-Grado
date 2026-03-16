import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { toast } from "react-toastify";
import axios from "axios";
import Loading from "./loading";

import { Navigate } from "react-router-dom";

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useContext(Context);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data } = await axios.get("/api/v1/message/getall");
        setMessages(data.messages);
      } catch (error) {
        console.log("Error al obtener los mensajes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, []);

  if (loading) {
    return <Loading/> 
  }

  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }
  const handleDelete = async (id) => {
    if (!confirm("Eliminar este mensaje?")) return;
    try {
  const res = await axios.delete(`/api/v1/message/delete/${id}`);
      toast.success(res.data.message || 'Mensaje eliminado');
      setMessages(messages.filter(m => m._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Ocurrió un error');
    }
  }

  return (
    <section className="page messages">
      <h1>Mensajes - Clinica Salud Florida</h1>
      <div className="banner">
        {messages && messages.length > 0 ? (
          messages.map((element) => {
            return (
              <div className="card" key={element._id}>
                <div className="details">
                  <p>
                    Nombre: <span>{element.firstName}</span>
                  </p>
                  <p>
                    Apellido: <span>{element.lastName}</span>
                  </p>
                  <p>
                    Correo electrónico: <span>{element.email}</span>
                  </p>
                  <p>
                    Teléfono: <span>{element.phone}</span>
                  </p>
                  <p>
                    Mensaje: <span>{element.message}</span>
                  </p>
                  <div className="actions">
                    <button className="form-button danger" onClick={() => handleDelete(element._id)}>Eliminar</button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <h1>No hay mensajes</h1>
        )}
      </div>
    </section>
  );
};

export default Messages;