export function VideoPlaceholder() {
  return (
    <div className="w-full h-full bg-white relative">
      {/* X pattern for wireframe placeholder */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="0" y1="0" x2="100" y2="100" stroke="#9CA3AF" strokeWidth="0.5"/>
        <line x1="100" y1="0" x2="0" y2="100" stroke="#9CA3AF" strokeWidth="0.5"/>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-xs text-gray-600 font-mono bg-white px-2 py-1">VIDEO</div>
      </div>
    </div>
  );
}
