'use client';

import { useEffect, useState } from 'react';
import { getFlights } from '@/lib/api';
import Link from 'next/link';
import FlightRow from './components/FlightRow';

export default function Home() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadFlights();
    const interval = setInterval(() => {
      loadFlights();
      setCurrentTime(new Date());
    }, 5000); // 5s poll for near real-time updates

    // Independent clock ticker
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(clockInterval);
    };
  }, []);

  const loadFlights = async () => {
    try {
      const result = await getFlights(); // Default: today
      if (result.success) {
        setFlights(result.data);
      }
    } catch (error) {
      console.error('Error loading flights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111] font-mono">
        <p className="text-4xl text-yellow-500 animate-pulse">LOADING FLIGHT DATA...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#111] p-4 md:p-8 font-sans selection:bg-yellow-500 selection:text-black">
      {/* Admin Link (Hidden/Discrete) */}
      <div className="absolute top-4 right-4 z-50 opacity-20 hover:opacity-100 transition-opacity">
        <Link href="/admin" className="text-gray-500 hover:text-white">⚙️</Link>
      </div>

      <div className="max-w-7xl mx-auto border-[10px] border-[#333] bg-[#000] rounded-lg overflow-hidden shadow-2xl relative">
        {/* Screw Decorations */}
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-[#444] border border-[#222]"></div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-[#444] border border-[#222]"></div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-[#444] border border-[#222]"></div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-[#444] border border-[#222]"></div>

        {/* Board Header */}
        <div className="bg-[#222] p-6 border-b-4 border-yellow-600 flex flex-col md:flex-row justify-between items-center text-yellow-500 font-mono">
          <div className="flex flex-col">
            <h1 className="text-4xl md:text-6xl font-black tracking-widest text-white uppercase" style={{ textShadow: "0 0 10px rgba(255,255,255,0.2)" }}>
              DEPARTURES
            </h1>
            <span className="text-xl tracking-[0.5em] text-yellow-600 uppercase">Keberangkatan</span>
          </div>

          <div className="text-right mt-4 md:mt-0">
            <div className="text-4xl md:text-5xl font-bold text-yellow-400 bg-black px-4 py-2 rounded border border-[#333]">
              {currentTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              <span className="animate-blink text-yellow-600">:</span>
              {currentTime.getSeconds().toString().padStart(2, '0')}
            </div>
            <div className="text-gray-400 mt-1 uppercase tracking-wider text-sm">
              {currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Column Headers */}
        <div className="grid grid-cols-12 gap-2 bg-[#1a1a1a] p-4 text-gray-500 font-mono font-bold text-lg uppercase tracking-widest border-b border-gray-800">
          <div className="col-span-2">TIME</div>
          <div className="col-span-4">DESTINATION</div>
          <div className="col-span-3">FLIGHT</div>
          <div className="col-span-1 text-center">GATE</div>
          <div className="col-span-2 text-right">STATUS</div>
        </div>

        {/* Flights List */}
        <div className="min-h-[500px]">
          {flights.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-600 font-mono">
              <p className="text-3xl mb-2">NO FLIGHTS SCHEDULED</p>
              <p className="text-xl">TIDAK ADA PENERBANGAN</p>
            </div>
          ) : (
            flights.map((flight) => (
              <FlightRow key={flight.id} flight={flight} />
            ))
          )}
        </div>

        {/* Scrolling Footer ticker */}
        <div className="bg-yellow-600 text-black p-2 overflow-hidden whitespace-nowrap font-mono font-bold text-lg">
          <div className="animate-marquee inline-block">
            +++ HARAP MEMBAWA BOARDING PASS DAN KARTU IDENTITAS ANDA +++ PLEASE HAVE YOUR BOARDING PASS AND ID READY +++ DILARANG MEMBAWA BENDA TAJAM +++ NO SHARP OBJECTS ALLOWED +++
          </div>
        </div>
      </div>
    </main>
  );
}