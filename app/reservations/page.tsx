import type { Metadata } from "next";
import Image from "next/image";
import SiteMasthead from "@/components/SiteMasthead";
import { ReservationDesk } from "./ReservationDesk";
import "./reservations.css";

export const metadata: Metadata = {
  title: "Reserve a table",
  description: "Make room for a Filipino feast. Request a table at SALOOB in Manila.",
};

function RiceParcels() {
  return (
    <svg className="reservation-puso" viewBox="0 0 140 140" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 61q7-23-1-47 18 15 15 39M35 55q8-27 1-43 17 13 12 40M78 65q11-19 11-43 14 17 2 44M89 67q13-12 20-35 7 19-6 38"/>
        <path d="m9 76 33-27 33 34-31 36zM17 69l34 34m-23-43 34 32m-41 0 33-31m-21 44 33-31M65 84l25-25 35 24-24 39zM74 76l33 33M83 68l32 30m-34 4 24-31m-13 42 23-34"/>
        <path d="m43 119-8 10 13-7 1 10 7-18m45 8 2 10 6-16"/>
      </g>
    </svg>
  );
}

export default function ReservationsPage() {
  return (
    <div className="reservation-page">
      <SiteMasthead current="reservations" />
      <main className="reservation-spread">
        <section className="reservation-invite" aria-labelledby="invitation-title">
          <p className="reservation-eyebrow"><span aria-hidden="true">✳</span> SALOOB / TABLE RESERVATIONS</p>
          <div className="reservation-title-lockup">
            <h1 id="invitation-title"><span><b>Pull up</b></span><span><b>a chair.</b></span></h1>
            <RiceParcels />
          </div>
          <p className="reservation-intro">For the whole barkada or just the two of you.<br />Come hungry. We’ll make room.</p>
          <figure className="reservation-photo">
            <div className="reservation-photo-frame">
              <Image src="/images/dining-room.jpeg" fill sizes="(max-width: 720px) 82vw, 38vw" alt="Sunlight spilling onto SALOOB’s timber tables beneath woven pendant lamps." preload />
            </div>
            <figcaption><span>Sa loob, Manila</span><span aria-hidden="true">♡</span></figcaption>
          </figure>
        </section>
        <ReservationDesk />
      </main>
      <footer className="reservation-colophon"><span>SALOOB · MANILA, PHILIPPINES</span><span>LUTONG MAY PUSO <i aria-hidden="true">✳</i></span></footer>
    </div>
  );
}
