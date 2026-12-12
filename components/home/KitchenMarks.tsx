/** Two-colour linocut of siling labuyo, drawn in the kitchen poster's ink palette. */
export function SiliMark() {
  return <svg viewBox="0 0 160 110" fill="none" aria-hidden="true">
    <g stroke="#4d532d" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#c83725" d="M114 27C99 27 87 47 67 57S28 68 8 61C26 84 63 85 89 70s39-35 25-43Z"/>
      <path fill="#ee6241" d="M122 35c-17 8-15 32-31 49-8 8-20 14-32 15 30 7 60-13 72-36 8-16 4-29-9-28Z"/>
      <path fill="#768049" d="m105 29 7-5 8 1c4-6 6-12 7-19l5 2c-1 9-4 16-8 20l4 6-6 2-6-5-6 4 1-6Z"/>
      <path fill="#79834d" d="m119 37 4-5 7-1 9-11 4 2-9 13 2 7-6-2-3 6-2-7Z"/>
      <path stroke="#f8eedb" strokeWidth="2.6" d="M22 69q30 10 59-7m-2-3 6-4m16 32q11-7 17-18"/>
      <path strokeWidth="1.25" d="m87 65 8-8m-4 10 9-10m-3 9 8-10m14 12 5-9m-3 11 6-10"/>
    </g>
  </svg>;
}

export function KitchenSeal() {
  return <svg viewBox="0 0 144 144" role="img" aria-label="Lutong may puso — cooked with heart">
    <defs><path id="seal-arc" d="M20 76a52 51 0 0 1 104 0"/><path id="seal-base" d="M18 76a54 49 0 0 0 108 0"/></defs>
    <path fill="#526038" d={Array.from({length:120},(_,i)=>{const a=i*Math.PI/60,r=67+2.2*Math.cos(a*20);return (i?"L":"M")+(72+r*Math.cos(a)).toFixed(2)+" "+(72+r*Math.sin(a)).toFixed(2)}).join(" ")+"Z"}/>
    <circle cx="72" cy="72" r="60" fill="none" stroke="#f8eedb" strokeWidth="1.4" strokeDasharray="2 2"/>
    <g fill="#fff0c9" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="bold" letterSpacing="2.2">
      <text><textPath href="#seal-arc" startOffset="50%">LUTONG MAY PUSO</textPath></text>
      <text><textPath href="#seal-base" startOffset="50%">FILIPINO KITCHEN</textPath></text>
    </g>
    <g fill="none" stroke="#fff0c9" strokeWidth="2.2" strokeLinecap="round"><path d="M46 76q25 8 52-1-6 22-26 22T46 76Z M49 75q21-7 45-1 M64 68c-6-9 7-10 1-19m9 17c-5-8 8-12 2-19m9 19c-2-6 6-8 4-14"/><path d="m40 67 4 2m58-4-4 2m-30 33h11"/></g>
  </svg>;
}
export function SunMark() {
 return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true"><circle cx="24" cy="24" r="7.5"/>{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${i*30} 24 24)`} d={i%2?"M24 12V7":"M24 11V2"}/>)}</svg>;
}
