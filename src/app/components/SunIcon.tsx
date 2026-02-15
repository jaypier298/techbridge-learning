export function SunIcon() {
  return (
    <svg 
      width="60" 
      height="60" 
      viewBox="0 0 60 60" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="text-orange-500"
    >
      {/* Sun circle */}
      <circle 
        cx="30" 
        cy="30" 
        r="12" 
        fill="currentColor"
        className="opacity-90"
      />
      
      {/* Sun rays */}
      <line x1="30" y1="8" x2="30" y2="14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="30" y1="46" x2="30" y2="52" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="52" y1="30" x2="46" y2="30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="14" y1="30" x2="8" y2="30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      
      <line x1="44" y1="16" x2="40" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="20" y1="40" x2="16" y2="44" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="44" y1="44" x2="40" y2="40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="20" y1="20" x2="16" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}
