import React from 'react';
import Hero from '../components/Hero';
import Biography from '../components/Biography';
import Departments from '../components/Departments';
import MessageForm from '../components/MessageForm';

const Home = () => {
    return (
        <>
            <Hero
                title={"Clínica Salud Florida — Donde la compasión se encuentra con la excelencia en la atención médica"}
                imageUrl={"/hero.png"}
            />
            <Biography imageUrl={"/about.png"} />
            <Departments />
            <MessageForm />
        </>
    );
}

export default Home;